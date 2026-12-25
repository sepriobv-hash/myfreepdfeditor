import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { PDFDocument } from 'pdf-lib';
import { createDigitalPdf } from './fixtures';
import { supportedLocales } from '../../src/lib/routeRegistry';
import { localizeTool } from '../../src/lib/localizedTools';
import { getToolBySlug } from '../../src/lib/pdfTools';
import { getLanguageAlternates, getLocalizedPath } from '../../src/lib/i18n';

test('all focused language pages expose matching copy, canonical, reciprocal alternates and FAQs without JavaScript', async ({ request }) => {
 for (const locale of supportedLocales) for (const slug of ['redact-pdf','ocr-pdf','extract-pdf-pages','scanned-pdf-to-text','compress-pdf','pdf-to-text']) {
  const response=await request.get(getLocalizedPath(locale,`/${slug}`));
  expect(response.status()).toBe(200);
  const html=await response.text();
  const tool=localizeTool(getToolBySlug(slug)!,locale);
  const scripts=[...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map(m=>JSON.parse(m[1]));
  const faq=scripts.find(s=>s['@type']==='FAQPage');
  expect(faq.mainEntity[0].name).toBe(tool.faqs[0].question);
  expect(scripts.find(s=>s['@type']==='SoftwareApplication').description).toBe(tool.description);
  expect(html).toContain('<h1');
  for (const [language,url] of Object.entries(getLanguageAlternates(`/${slug}`))) expect(html).toContain(`rel="alternate" hrefLang="${language}" href="${url}"`);
 }
});

test('extracted pages continue to merge and compress without uploading again', async ({page}) => {
 await page.setViewportSize({width:390,height:844});
 await page.goto('/extract-pdf-pages');
 await page.locator('input[type=file]').setInputFiles({name:'report.pdf',mimeType:'application/pdf',buffer:await createDigitalPdf(3)});
 await page.getByLabel('Pages to process').fill('3,1');
 await page.getByRole('button',{name:'Create file',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Ready to download'})).toBeVisible();
 await page.getByLabel('Continue with another tool').selectOption('/merge-pdf');
 await page.getByRole('button',{name:'Continue',exact:true}).click();
 await expect(page.getByText('report-extracted.pdf',{exact:true})).toBeVisible();
 await page.locator('input[type=file]').setInputFiles({name:'extra.pdf',mimeType:'application/pdf',buffer:await createDigitalPdf(1)});
 const pending=page.waitForEvent('download');
 await page.getByRole('button',{name:'Merge PDFs',exact:true}).click();
 const merged=await pending;
 expect((await PDFDocument.load(await readFile((await merged.path())!))).getPageCount()).toBe(3);
 await page.getByRole('button',{name:'Continue → Compress PDF',exact:true}).click();
 await expect(page.getByText('merged-pdf.pdf',{exact:true})).toBeVisible();
 await expect(page).not.toHaveURL(/uploadId/);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.getByLabel('Preserve selectable text and forms (lossless only)').check();
 const compressed=page.waitForEvent('download');
 await page.getByRole('button',{name:'Compress PDF',exact:true}).click();
 expect((await PDFDocument.load(await readFile((await (await compressed).path())!))).getPageCount()).toBe(3);
});

test('compression sample is a real PDF and uses understandable file sizes', async ({page,request}) => {
 const response=await request.get('/examples/compression-sample.pdf');
 expect((await PDFDocument.load(await response.body())).getPageCount()).toBe(1);
 await page.goto('/compress-pdf');
 await expect(page.getByRole('table')).toContainText('1.2 MB → 44.5 KB');
 await expect(page.getByRole('link',{name:'Download sample PDF'})).toHaveAttribute('download','');
});

test('priority SEO guides provide unique localized help and crawlable related-tool links', async ({ request }) => {
 const priorities = [
  { locale: 'pt-BR', slug: 'split-pdf', heading: 'Como dividir um PDF em arquivos de uma página', next: 'extract-pdf-pages' },
  { locale: 'pt-BR', slug: 'extract-pdf-pages', heading: 'Como extrair páginas específicas de um PDF', next: 'split-pdf' },
  { locale: 'pt-BR', slug: 'scanned-pdf-to-text', heading: 'Como extrair texto de um PDF digitalizado', next: 'ocr-pdf' },
  { locale: 'nl', slug: 'ocr-pdf', heading: 'Een gescande PDF doorzoekbaar maken met OCR', next: 'rotate-pdf' },
  { locale: 'nl', slug: 'redact-pdf', heading: 'Gevoelige informatie veilig uit een PDF verwijderen', next: 'annotate-pdf' },
  { locale: 'fr', slug: 'reorder-pdf-pages', heading: "Comment réorganiser les pages d'un PDF sans modifier leur contenu", next: 'extract-pdf-pages' },
  { locale: 'de', slug: 'reorder-pdf-pages', heading: 'PDF-Seiten neu sortieren: Reihenfolge ändern', next: 'rotate-pdf' },
 ] as const;
 for (const { locale, slug, heading, next } of priorities) {
  const response = await request.get(getLocalizedPath(locale, `/${slug}`));
  expect(response.status()).toBe(200);
  const html = await response.text();
  expect(html).toContain('id="tool-guide-heading"');
  expect(html).toContain(heading.replaceAll("'", '&#x27;'));
  expect(html).toContain(`href="${getLocalizedPath(locale, `/${next}`)}"`);
 }
});

test('tool decisions link directly to the right localized task in the initial response', async ({ request }) => {
  for (const locale of supportedLocales) {
    for (const [source, target] of [
      ['compress-pdf', 'extract-pdf-pages'],
      ['pdf-to-text', 'extract-pdf-pages'],
      ['extract-pdf-pages', 'pdf-to-text'],
    ]) {
      const url = getLocalizedPath(locale, '/' + source);
      const html = await (await request.get(url)).text();
      const limits = html.split('data-use-case="' + source + '"')[1]?.split('</section>')[0];
      expect(limits, url).toContain('href="' + getLocalizedPath(locale, '/' + target) + '"');
    }
  }
});

test('lossless compression removes irrelevant quality controls and keeps the size check', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/compress-pdf');
  await page.locator('[data-example="compress-pdf"]').click();
  const target = page.getByLabel('Target file size');
  const lossless = page.getByLabel('Preserve selectable text and forms (lossless only)');
  const slider = page.getByRole('slider');
  const hint = page.getByText(/The tool tries progressively stronger compression/);
  await target.selectOption('500000');
  await expect(hint).toBeVisible();
  await lossless.check();
  await expect(slider).toBeDisabled();
  await expect(hint).toHaveCount(0);
  await expect(target).toHaveValue('500000');
  await lossless.uncheck();
  await expect(slider).toBeEnabled();
  await expect(hint).toBeVisible();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Compress PDF', exact: true }).click();
  const bytes = await readFile((await (await download).path())!);
  expect(bytes.length).toBeLessThanOrEqual(500000);
  expect((await PDFDocument.load(bytes)).getPageCount()).toBe(1);
  await expect(page.getByRole('status').filter({ hasText: 'Target reached' })).toBeVisible();
});
