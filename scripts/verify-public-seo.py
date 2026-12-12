"""Audit the live site or check a production build with --origin http://127.0.0.1:3000."""
import argparse
import concurrent.futures
from collections import Counter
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
class Page(HTMLParser):
    def __init__(self):
        super().__init__(); self.lang=None; self.canonical=None; self.alternates={}; self.robots=''; self.h1=0; self.title=''; self.description=''; self.in_title=False; self.tools=[]
        self.links=set(); self.cards={}; self.schemas=[]; self.ld=False
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='a' and 'hreflang' not in a:
            self.links.add(a.get('href',''))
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
    segments=url[len(BASE):].strip('/').split('/')
    locale=segments.pop(0) if segments[0] in LOCALES[1:] else 'en'
    suffix='/'+'/'.join(segments) if any(segments) else ''
    expected={lang:BASE+('' if lang=='en' else '/'+lang)+suffix for lang in (EDITORIAL_LOCALES if suffix.lstrip('/') in LIMITED else LOCALES)}
    expected['x-default']=expected['en']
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
        if suffix and 'BreadcrumbList' not in schemas:
            errors.append('breadcrumbs')
    return {'url':url,'status':status,'lang':p.lang,'canonical':p.canonical,'h1':p.h1,'robots':p.robots,'alternates':p.alternates,'title':p.title,'description':p.description,'errors':errors,'tool_links':p.tools,'links':p.links}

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
    urls=[n.text for n in ET.fromstring(xml).findall('{*}url/{*}loc')]
    print(f'Checking {len(urls)} published URLs',flush=True)
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as executor:pages=list(executor.map(inspect,urls))
    for page in pages:
        if page['url'].endswith('/all-tools'):
            prefix='' if page['lang']=='en' else '/'+str(page['lang'])
            if sorted(page['tool_links'])!=sorted(prefix+'/'+slug for slug in slugs):
                page['errors'].append('directory tool links')
    for lang in locales:
        prefix='' if lang=='en' else '/'+lang
        paths={prefix+'/'+slug for slug in slugs}
        tool_pages=[p for p in pages if p['url'][len(BASE):] in paths]
        linked={href for p in tool_pages for href in p['links'] if BASE+href!=p['url']}
        for p in tool_pages:
            if p['url'][len(BASE):] not in linked:
                p['errors'].append('no incoming link from another tool')
    index=fetch(BASE+'/sitemap.xml');robots=fetch(BASE+'/robots.txt')
    invalid={p:fetch(BASE+p)[0] for p in ['/nl/not-a-tool','/zz','/zz/merge-pdf']}
    result={'sitemap_status':status,'sitemap_count':len(urls),'lastmod_present':'<lastmod>' in xml,'sitemap_index_status':index[0],'robots_status':robots[0],'robots_body':robots[1],'invalid_routes':invalid,'pages':[{k:v for k,v in page.items() if k not in ['title','description','alternates','tool_links','links']} | {'alternate_count':len(page['alternates'])} for page in pages]}
    result['duplicate_metadata']={field:[{'locale':lang,'value':value,'count':count} for (lang,value),count in Counter((page['lang'],page[field]) for page in pages).items() if count>1] for field in ['title','description']}
    result['missing_urls']=sorted(expected-set(urls))
    result['unexpected_urls']=sorted(set(urls)-expected)
    out=args.output;out.parent.mkdir(parents=True,exist_ok=True);out.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    failed=[p for p in pages if p['errors']]
    print(json.dumps({'pages':len(pages),'failed':[{'url':p['url'],'errors':p['errors']} for p in failed],'invalid_routes':invalid,'sitemap_status':status,'robots_status':robots[0]}))
    if (failed or len(urls)!=len(expected) or set(urls)!=expected or any(result['duplicate_metadata'].values())
        or any(v!=404 for v in invalid.values()) or (status,index[0],robots[0])!=(200,200,200)):
        raise SystemExit(1)

if __name__=='__main__':main()
