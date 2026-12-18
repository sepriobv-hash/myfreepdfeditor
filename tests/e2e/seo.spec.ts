import { test, expect } from '@playwright/test';
import { contentLastModified } from '../../src/lib/contentChanges';
import { publicRoutes, supportedLocales } from '../../src/lib/routeRegistry';
import { getAbsoluteLocalizedUrl, getLanguageAlternates } from '../../src/lib/i18n';
import { clientMessages, homeMessages } from '../../src/lib/translations/clientMessages';
import { dictionaries } from '../../src/lib/translations';
import { informationPages } from '../../src/lib/informationContent';
import { toolEducation } from '../../src/lib/toolEducation';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

test('visible translation keys exist in every completed catalog', () => {
 const keys = new Set<string>();
 const clientKeys = new Set<string>();
 const homeKeys = new Set<string>();
 function scan(dir: string) { for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
  const file = path.join(dir, entry.name);
  if (entry.isDirectory()) scan(file);
  else if (/\.tsx?$/.test(file)) {
   const source = ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
   const client = source.text.includes('"use client"') || source.text.includes("'use client'")
     || file.includes(path.join('lib', 'pdf', 'toolkit'));
   function visit(node: ts.Node) {
    if (client && ts.isStringLiteral(node) && node.text in dictionaries.nl) clientKeys.add(node.text);
    if (ts.isCallExpression(node) && node.expression.getText(source) === 't'
        && node.arguments[0] && ts.isStringLiteral(node.arguments[0])) {
      const key = node.arguments[0].text;
      keys.add(key);
      if (client && (file.includes(path.join('components', 'landing')) || file.endsWith('GoogleAnalytics.tsx'))) homeKeys.add(key);
    }
    ts.forEachChild(node, visit);
   }
   visit(source);
  }
 }}
 scan('src');
 for (const locale of Object.keys(dictionaries) as (keyof typeof dictionaries)[]) {
  const messages = clientMessages(locale);
  const home = homeMessages(locale);
  expect([...homeKeys].filter(key => !home[key]), locale).toEqual([]);
  expect(JSON.stringify(home).length).toBeLessThan(JSON.stringify(messages).length / 4);
  expect([...clientKeys].filter(key => !messages[key]), locale).toEqual([]);
  const untranslated = [...clientKeys].filter(key => key.split(" ").length >= 4 && messages[key] === key);
  expect(untranslated, locale).toEqual([]);
 }
 for (const page of Object.values(informationPages)) { keys.add(page.title); keys.add(page.intro); for (const section of page.sections) section.forEach(s => keys.add(s)); }
 for (const row of Object.values(toolEducation)) Object.values(row).forEach(s => keys.add(s));
 for (const [locale, dictionary] of Object.entries(dictionaries)) expect([...keys].filter(key => !dictionary[key]), locale).toEqual([]);
});

test('sitemap exactly matches published routes with no private URLs or invented dates', async ({request}) => {
 const response = await request.get('/sitemap.xml');
 expect(response.status()).toBe(200);
 expect(response.headers()['content-type']).toContain('xml');
 const xml = await response.text();
 const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
 const expected = publicRoutes.filter(r=>r.indexable).flatMap(r=>r.locales.map(l=>getAbsoluteLocalizedUrl(l,r.path)));
 expect(urls.sort()).toEqual(expected.sort());
 expect(new Set(urls).size).toBe(urls.length);
 const dated = new Map([...xml.matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)].map(m => [m[1], m[2]]));
 expect(dated.size).toBeGreaterThan(0);
 expect(dated.size).toBeLessThan(urls.length);
 expect(dated.size).toBe(xml.match(/<lastmod>/g)?.length);
 for (const route of publicRoutes.filter(entry => entry.indexable)) {
  for (const locale of route.locales) {
   const url = getAbsoluteLocalizedUrl(locale, route.path);
   const date = dated.get(url);
   expect(date, url).toBe(contentLastModified(route.path, locale));
   if (date) {
    expect(new Date(date).toISOString().slice(0, 10), url).toBe(date);
    expect(date <= new Date().toISOString().slice(0, 10), url).toBe(true);
   }
  }
 }
 expect(contentLastModified('/new-content', 'en')).toBeUndefined();
 expect(dated.get(getAbsoluteLocalizedUrl('pt-BR', '/security'))).toBe('2026-12-12');
 expect(dated.has(getAbsoluteLocalizedUrl('en', '/terms'))).toBe(false);
 expect(xml).toContain('<urlset ');
 const legacy = await request.get('/sitemaps/pages.xml', { maxRedirects: 0 });
 expect(legacy.status()).toBe(200);
 expect(legacy.headers()['content-type']).toContain('xml');
 expect(await legacy.text()).toBe(xml);
 expect(xml).not.toMatch(/uploadId|\/editor|\/pricing/);
 const robots = await request.get('/robots.txt');
 expect(await robots.text()).toContain('https://www.myfreepdfeditor.com/sitemap.xml');
});

test('equivalent tools have reciprocal alternates and private routes remain excluded', async ({page, request})=>{
 for (const locale of supportedLocales) {
  await page.goto(new URL(getAbsoluteLocalizedUrl(locale, '/merge-pdf')).pathname);
  await expect(page.locator('h1')).toHaveCount(1);
  for(const [lang,url] of Object.entries(getLanguageAlternates('/merge-pdf'))) await expect(page.locator(`link[rel="alternate"][hreflang="${lang}"]`)).toHaveAttribute('href',url);
  for (const slug of ['editor','pricing']) {
   const res=await request.get(new URL(getAbsoluteLocalizedUrl(locale,`/${slug}`)).pathname);
   expect(await res.text()).toMatch(/name="robots" content="noindex/);
  }
 }
 for (const url of ['/zz','/zz/merge-pdf','/nl/not-a-tool','/not-a-tool']) expect((await request.get(url)).status()).toBe(404);
});

test("each language directory links directly to every published tool without JavaScript", async ({ browser }) => {
 const context = await browser.newContext({ javaScriptEnabled: false, baseURL: test.info().project.use.baseURL });
 try {
  const page = await context.newPage();
  const routes = publicRoutes.filter(route => route.kind === "tool");
  for (const locale of supportedLocales) {
   const routePath = (path: string) => new URL(getAbsoluteLocalizedUrl(locale, path)).pathname;
   await page.goto(routePath("/all-tools"));
   await expect(page.locator('section h2 a[href="' + routePath("/") + '"]')).toBeVisible();
   const links = await page.locator("a[data-tool-slug]").evaluateAll(links => links.map(a => a.getAttribute("href")));
   expect(links.sort()).toEqual(routes.map(route => routePath(route.path)).sort());
  }
 } finally { await context.close(); }
});

test("Dutch mobile directory fits the viewport, filters and keeps the selected language", async ({ page }) => {
 await page.setViewportSize({ width: 390, height: 844 });
 await page.goto("/nl/all-tools");
 const firstCard = page.locator("a[data-tool-slug]").first();
 expect((await firstCard.boundingBox())!.y).toBeLessThan(350);
 expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
 await page.getByRole("searchbox").fill("onvindbaar123");
 await expect(page.locator("a[data-tool-slug]")).toHaveCount(0);
 await page.getByRole("button", { name: "Filters wissen" }).click();
 await page.getByRole("combobox").selectOption("Convert");
 await page.getByRole("searchbox").fill("PNG");
 await page.reload();
 await expect(page.getByRole("searchbox")).toHaveValue("PNG");
 await expect(page.getByRole("combobox")).toHaveValue("Convert");
 await expect(page.locator('a[data-tool-slug="sign-pdf"]')).toHaveCount(0);
 await page.locator('a[data-tool-slug="pdf-to-png"]').click();
 await expect(page).toHaveURL(/\/nl\/pdf-to-png$/);
 await page.locator("header summary").click();
 await page.locator('header a[hreflang="fr"]').click();
 await expect(page).toHaveURL(/\/fr\/pdf-to-png$/);
 await expect(page.locator("html")).toHaveAttribute("lang", "fr");
});
