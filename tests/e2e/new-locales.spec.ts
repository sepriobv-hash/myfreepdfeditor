import { expect, test } from "@playwright/test";
import { informationPages } from "../../src/lib/informationContent";
import { getLanguageAlternates } from "../../src/lib/i18n";
import { extraToolCopy } from "../../src/lib/extraToolCopy";
import { extraLocalePacks } from "../../src/lib/extraLocalePacks";
import { dictionaries } from "../../src/lib/translations";
import { localizeTool } from "../../src/lib/localizedTools";
import { supportedLocales } from "../../src/lib/localePaths";
import { screenCopy } from "../../src/lib/documents/screenCopy";
import { activePdfTools } from "../../src/lib/pdfTools";
const locales = ["pt-BR", "id", "tr", "pl", "hi"] as const;

test("all published editions have task-specific examples and complete guidance", () => {
  for (const locale of supportedLocales) {
    const tools = activePdfTools.map(tool => localizeTool(tool,locale));
    const examples = tools.map(tool => tool.useCase?.trim() ?? "");
    expect(examples.filter(text => text.length < 10), locale).toEqual([]);
    expect(new Set(examples).size, locale).toBe(tools.length);
    if (locale === "en") continue;
    const dict = dictionaries[locale];
    const untranslated = Object.entries(dict).filter(([key, text]) => key.length > 10 && text === key);
    expect(untranslated, locale).toEqual([]);
    expect(Object.keys(screenCopy[locale]).sort()).toEqual(Object.keys(screenCopy.en).sort());
    for (const key of Object.keys(screenCopy.en) as (keyof typeof screenCopy.en)[]) {
      expect(screenCopy[locale][key].trim(), locale).not.toBe("");
      expect(screenCopy[locale][key], locale).not.toBe(screenCopy.en[key]);
    }
    for (const [i,tool] of tools.entries()) {
      const english = localizeTool(activePdfTools[i], "en");
      expect(tool.useCase, locale + "/" + tool.slug).not.toBe(english.useCase);
      expect(tool.intro, locale + "/" + tool.slug).not.toBe(english.intro);
      expect(tool.faqs.flatMap(f => [f.question,f.answer]).filter(v=>!v?.trim()), tool.slug).toEqual([]);
    }
  }
});

test("all five languages have tool metadata, complete keys and non-English homepage copy", async ({request}) => {
  const keys = Object.keys(dictionaries.nl).sort();
  for (const locale of locales) {
    expect(Object.keys(dictionaries[locale]).sort()).toEqual(keys);
    expect(Object.values(dictionaries[locale]).every(value => value.trim().length > 0)).toBe(true);
    expect(Object.keys(extraToolCopy[locale]).sort()).toEqual(activePdfTools.map(tool => tool.slug).sort());
    const home = await request.get(`/${locale}`);
    expect(home.status()).toBe(200);
    const html = await home.text();
    expect(html).toContain(`<html lang="${locale}"`);
    expect(html).toContain(extraLocalePacks[locale].hero[1]);
    expect(html).toContain(`rel="canonical" href="https://www.myfreepdfeditor.com/${locale}"`);
    expect(html).toContain(`hrefLang="${locale}"`);
    for (const slug of ["edit-pdf", "merge-pdf", "compress-pdf", "redact-pdf", "pdf-to-word"]) {
      const res = await request.get(`/${locale}/${slug}`);
      expect(res.status()).toBe(200);
      const body = await res.text();
      expect(body).toContain(extraToolCopy[locale][slug].title);
      expect(body).toContain(`rel="canonical" href="https://www.myfreepdfeditor.com/${locale}/${slug}"`);
    }
    const editor = await request.get(`/${locale}/editor`);
    expect(editor.status()).toBe(200);
    expect(await editor.text()).toContain('content="noindex, nofollow"');
    for (const page of ["about", "privacy", "terms"]) {
      const res = await request.get(`/${locale}/${page}`);
      expect(res.status()).toBe(200);
      expect(await res.text()).toContain('content="index, follow"');
    }
  }
  expect(Object.keys(getLanguageAlternates("/merge-pdf")).length).toBe(11 + 1);
});

test("all translated legal pages and tools are included in the sitemap", async ({request}) => {
  const xml = await (await request.get("/sitemaps/pages.xml")).text();
  for (const locale of locales) {
    expect(xml).toContain(`<loc>https://www.myfreepdfeditor.com/${locale}/merge-pdf</loc>`);
    expect(xml).toContain(`hreflang="${locale}" href="https://www.myfreepdfeditor.com/${locale}/merge-pdf"`);
    expect(xml).toContain(`<loc>https://www.myfreepdfeditor.com/${locale}/privacy</loc>`);
  }
});

test("every information page and footer stays in the requested language", async ({ request }) => {
  const xml = await (await request.get("/sitemaps/pages.xml")).text();
  for (const locale of locales) {
    for (const slug of ["security", "how-it-works", "privacy", "terms", "about"]) {
      const content = informationPages[slug];
      const url = "/" + locale + "/" + slug;
      expect(xml).toContain("<loc>https://www.myfreepdfeditor.com" + url + "</loc>");
      const response = await request.get(url);
      expect(response.status()).toBe(200);
      const html = await response.text();
      expect(html).toContain('content="index, follow"');
      if (slug === "security" || slug === "how-it-works")
        expect(html).toContain('href="/' + locale + '/' + (slug === "security" ? "redact-pdf" : "edit-pdf") + '"');
      for (const key of [content.title, content.intro, ...content.sections.flat()]) {
        const text = dictionaries[locale][key];
        expect(text, url).toBeTruthy();
        expect(text, url).not.toBe(key);
        expect(html, url).toContain(text.replaceAll("&", "&amp;").replaceAll("'", "&#x27;"));
      }
    }
    const home = await (await request.get("/" + locale)).text();
    const footer = home.match(/<footer[\s\S]*?<\/footer>/)?.[0] ?? "";
    expect(footer).not.toContain("(EN)");
    for (const slug of ["about", "privacy", "terms"]) {
      expect(footer).not.toContain('href="/' + slug + '" hrefLang="en"');
      expect(footer).toContain('href="/' + locale + '/' + slug + '"');
      const original = await (await request.get("/" + slug)).text();
      expect(original).toContain('href="/' + locale + '/' + slug + '"');
    }
  }
});
