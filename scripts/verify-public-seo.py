"""Audit the live site or check a production build with --origin http://127.0.0.1:3000."""
import argparse
import concurrent.futures
from collections import Counter
from datetime import datetime, timezone
from html.parser import HTMLParser
import json
from pathlib import Path
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET

BASE = 'https://www.myfreepdfeditor.com'
ORIGIN = BASE
LOCALES = ['en','nl','de','fr','es','it','pt-BR','id','tr','pl','hi']
EDITORIAL_LOCALES = LOCALES[:6]
LIMITED = {'about','privacy','terms'}
INFORMATION = LIMITED | {'security','how-it-works'}
def expected_alternates(url):
    segments = url[len(BASE):].strip('/').split('/')
    locale = segments.pop(0) if segments[0] in LOCALES[1:] else 'en'
    suffix = '/' + '/'.join(segments) if any(segments) else ''
    editions = EDITORIAL_LOCALES if suffix.lstrip('/') in LIMITED else LOCALES
    targets = {lang: BASE + ('' if lang == 'en' else '/' + lang) + suffix for lang in editions}
    targets['x-default'] = targets['en']
    return locale, suffix, targets


def check_sitemap(index, root):
    errors = []
    child = index.findall('{*}sitemap')
    if len(child) != 1 or child[0].findtext('{*}loc') != BASE + '/sitemaps/pages.xml':
        errors.append('sitemap index target')

    def check_date(entry, label):
        values = entry.findall('{*}lastmod')
        if not values:
            return None
        stamp = values[0].text or ''
        try:
            date = datetime.strptime(stamp, '%Y-%m-%d').date()
            if len(values) != 1 or date.isoformat() != stamp or date > datetime.now(timezone.utc).date():
                raise ValueError
            return date
        except ValueError:
            errors.append(f'invalid change date for {label}')
            return None

    child_date = check_date(child[0], 'pages.xml') if child else None
    dated = 0
    for entry in root.findall('{*}url'):
        url = entry.findtext('{*}loc') or ''
        links = entry.findall('{http://www.w3.org/1999/xhtml}link')
        actual = {link.get('hreflang'): link.get('href') for link in links if link.get('rel') == 'alternate'}
        if len(links) != len(actual) or actual != expected_alternates(url)[2]:
            errors.append(f'XML alternates for {url}')
        date = check_date(entry, url)
        if date:
            dated += 1
            if child_date and date > child_date:
                errors.append(f'sitemap file date precedes {url}')
    if not child_date or not dated:
        errors.append('missing published change dates')
    return dated, errors


class Page(HTMLParser):
    def __init__(self):
        super().__init__(); self.lang=None; self.canonical=None; self.alternates={}; self.robots=''; self.h1=0; self.title=''; self.description=''; self.in_title=False; self.tools=[]
        self.links=set(); self.cards={}; self.schemas=[]; self.ld=False
        self.all_targets=set(); self.inside_main=False; self.navigation=0
        self.file_inputs=0; self.samples=[]
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag == 'main':
            self.inside_main = True
        if tag in ('header', 'footer', 'nav'):
            self.navigation += 1
        if tag == 'a':
            href = a.get('href', '')
            if href.startswith('/') and 'download' not in a:
                self.all_targets.add(BASE + ('' if href == '/' else href))
            if self.inside_main and not self.navigation and 'hreflang' not in a:
                self.links.add(href)
        if self.inside_main and tag == 'input' and a.get('type') == 'file':
            self.file_inputs += 1
        if self.inside_main and tag == 'button' and 'data-example' in a:
            self.samples.append(a['data-example'])
        if tag=='script':
            self.ld=a.get('type')=='application/ld+json'
        if tag=='meta':
            prop=a.get('property',a.get('name',''))
            if prop in ('og:image','twitter:image'):
                self.cards[prop]=a.get('content')
        if tag=='a' and 'data-tool-slug' in a: self.tools.append(a.get('href'))
        if tag=='html': self.lang=a.get('lang')
        if tag=='h1': self.h1+=1
        if tag=='title': self.in_title=True
        if tag=='meta' and a.get('name')=='robots': self.robots=a.get('content','')
        if tag=='meta' and a.get('name')=='description': self.description=a.get('content','')
        if tag=='link' and a.get('rel')=='canonical': self.canonical=a.get('href')
        if tag=='link' and a.get('rel')=='alternate': self.alternates[a.get('hreflang')]=a.get('href')
    def handle_endtag(self,tag):
        if tag == 'main':
            self.inside_main = False
        if tag in ('header', 'footer', 'nav'):
            self.navigation -= 1
        if tag=='script': self.ld=False
        if tag=='title': self.in_title=False
    def handle_data(self,data):
        if self.in_title:self.title+=data
        if self.ld:
            self.schemas.append(json.loads(data))

def fetch(url):
    if url != BASE and not url.startswith(BASE+'/'):
        raise ValueError(f'Unexpected sitemap origin {url}')
    target = ORIGIN + (url[len(BASE):] or '/')
    try:
        with urllib.request.urlopen(target,timeout=35) as response:
            final = url if response.url == target else response.url
            return response.status,response.read().decode(),dict(response.headers),final
    except urllib.error.HTTPError as error:
        return error.code,error.read().decode(),dict(error.headers),error.url

def inspect(url):
    status,html,headers,final=fetch(url);p=Page();p.feed(html)
    errors=[]
    locale, suffix, expected = expected_alternates(url)
    if p.lang!=locale:errors.append('html lang')
    if p.alternates!=expected:errors.append('alternate destinations')
    if status!=200:errors.append(f'HTTP {status}')
    if final!=url:errors.append('redirect')
    if p.canonical!=url:errors.append('canonical')
    if p.h1!=1:errors.append('H1')
    if 'noindex' in p.robots.lower() or any(k.lower()=='x-robots-tag' and 'noindex' in v.lower() for k,v in headers.items()):errors.append('noindex')
    if set(p.alternates)!=set(expected):errors.append('alternates')
    if not p.title or not p.description:errors.append('metadata')
    if not all(p.cards.get(k,'').startswith(BASE+'/') for k in ('og:image','twitter:image')):
        errors.append('share image')
    schemas = {row.get('@type'):row for row in p.schemas}
    if suffix=='/all-tools':
        listed=schemas.get('ItemList',{}).get('itemListElement',[])
        if [(i.get('position'), i.get('url')) for i in listed] != list(enumerate((BASE+path for path in p.tools),1)):
            errors.append('structured tool list')
    elif suffix.lstrip('/') not in INFORMATION:
        app=schemas.get('SoftwareApplication',{})
        if app.get('url')!=url or app.get('description')!=p.description or app.get('inLanguage')!=locale:
            errors.append('software metadata')
        if not schemas.get('FAQPage',{}).get('mainEntity'):
            errors.append('FAQ')
        if suffix:
            trail = schemas.get('BreadcrumbList', {}).get('itemListElement', [])
            home = BASE + ('' if locale == 'en' else '/' + locale)
            if [(item.get('position'), item.get('item')) for item in trail] != [
                (1, home), (2, home + '/all-tools'), (3, url)
            ]:
                errors.append('breadcrumb order or destination')
            if not p.file_inputs or p.samples != [suffix[1:]]:
                errors.append('file picker or practice action missing from initial main content')
    return {'url':url,'status':status,'lang':p.lang,'canonical':p.canonical,'h1':p.h1,'robots':p.robots,'alternates':p.alternates,'title':p.title,'description':p.description,'errors':errors,'tool_links':p.tools,'links':p.links,'targets':p.all_targets,'practice':p.samples}

def main():
    global ORIGIN
    parser=argparse.ArgumentParser()
    parser.add_argument('--origin',default=BASE,help='HTTP origin to fetch. Canonicals must still point to production.')
    parser.add_argument('--output',type=Path,default=Path('docs/validation/production-seo.json'))
    args=parser.parse_args()
    ORIGIN=args.origin.rstrip('/')
    tool_dir=Path(__file__).resolve().parents[1]/'src/app/(tools)'
    slugs={file.parent.name for file in tool_dir.glob('*/page.tsx')}
    assert slugs, 'Expected tool routes in source checkout'
    locales=LOCALES
    paths=slugs | {'','all-tools','about','security','how-it-works','privacy','terms'}
    expected={BASE+('' if lang=='en' else '/'+lang)+('/'+path if path else '') for lang in locales for path in paths if path not in LIMITED or lang in EDITORIAL_LOCALES}
    status,xml,_,_=fetch(BASE+'/sitemaps/pages.xml')
    root = ET.fromstring(xml)
    urls=[n.text for n in root.findall('{*}url/{*}loc')]
    index = fetch(BASE + '/sitemap.xml')
    dated, sitemap_errors = check_sitemap(ET.fromstring(index[1]), root)
    print(f'Checking {len(urls)} published URLs',flush=True)
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as executor:pages=list(executor.map(inspect,urls))
    for page in pages:
        for missing in sorted(page['targets'] - expected):
            page['errors'].append('link outside published catalog ' + missing)
        if page['url'].endswith('/all-tools'):
            prefix='' if page['lang']=='en' else '/'+str(page['lang'])
            if sorted(page['tool_links'])!=sorted(prefix+'/'+slug for slug in slugs):
                page['errors'].append('directory tool links')
    for lang in locales:
        prefix='' if lang=='en' else '/'+lang
        paths={prefix+'/'+slug for slug in slugs}
        tool_pages=[p for p in pages if p['url'][len(BASE):] in paths]
        home = next((p for p in pages if p['url'] == BASE + prefix), None)
        if home is not None:
            home['direct_tools'] = len(paths & home['links'])
            if not paths.issubset(home['links']):
                home['errors'].append('home missing direct localized tool links')
        linked = Counter(href for p in tool_pages for href in p['links'] if BASE + href != p['url'])
        for p in tool_pages:
            p['incoming_tools'] = linked[p['url'][len(BASE):]]
            if not p['incoming_tools']:
                p['errors'].append('no incoming contextual link from another tool')
    robots = fetch(BASE + '/robots.txt')
    if 'Sitemap: ' + BASE + '/sitemap.xml' not in robots[1]:
        sitemap_errors.append('robots sitemap declaration')
    invalid={p:fetch(BASE+p)[0] for p in ['/nl/not-a-tool','/zz','/zz/merge-pdf']}
    result={'sitemap_status':status,'sitemap_count':len(urls),'dated_count':dated,'sitemap_errors':sitemap_errors,'sitemap_index_status':index[0],'robots_status':robots[0],'robots_body':robots[1],'invalid_routes':invalid,'pages':[{k:v for k,v in page.items() if k not in ['title','description','alternates','tool_links','links','targets','practice']} | {'alternate_count':len(page['alternates'])} for page in pages]}
    result['duplicate_metadata']={field:[{'locale':lang,'value':value,'count':count} for (lang,value),count in Counter((page['lang'],page[field]) for page in pages).items() if count>1] for field in ['title','description']}
    result['practice_pages'] = sum(bool(page['practice']) for page in pages)
    result['missing_urls']=sorted(expected-set(urls))
    result['unexpected_urls']=sorted(set(urls)-expected)
    out=args.output;out.parent.mkdir(parents=True,exist_ok=True);out.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    failed=[p for p in pages if p['errors']]
    print(json.dumps({'pages':len(pages),'practice':result['practice_pages'],'dates':dated,'sitemap_errors':sitemap_errors,'failed':[{'url':p['url'],'errors':p['errors']} for p in failed],'invalid_routes':invalid,'sitemap_status':status,'robots_status':robots[0]}))
    if (failed or sitemap_errors or len(urls)!=len(expected) or set(urls)!=expected or any(result['duplicate_metadata'].values())
        or any(v!=404 for v in invalid.values()) or (status,index[0],robots[0])!=(200,200,200)):
        raise SystemExit(1)

if __name__=='__main__':main()
