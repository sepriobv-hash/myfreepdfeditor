import { test } from "./usage-capture";
import { expect } from "@playwright/test";
import { activePdfTools, getToolBySlug } from "../../src/lib/pdfTools";
import { getAbsoluteLocalizedUrl, getLocalizedPath, supportedLocales } from "../../src/lib/i18n";
import { localizeTool } from "../../src/lib/localizedTools";
import { siteUrl } from "../../src/lib/site";

function schemas(html: string) {
  return [...html.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g)]
    .map(match => JSON.parse(match[1]));
}

test("all tools have localized HTML links from another tool and consistent metadata", async ({ request }) => {
  test.setTimeout(180_000);
  for (const locale of supportedLocales) {
    const path = (slug: string) => getLocalizedPath(locale, "/" + slug);
    const home = await (await request.get(path(""))).text();
    const directory = await (await request.get(path("all-tools"))).text();
    const items = schemas(directory).find(s => s["@type"] === "ItemList");
    const links = [...directory.matchAll(/<a [^>]*data-tool-slug="([^"]+)"[^>]*>/g)].map(m => m[1]);
    expect(links).toHaveLength(activePdfTools.length);
    expect(items.itemListElement).toEqual(links.map((slug, index) => ({
      "@type": "ListItem", position: index + 1,
      name: localizeTool(getToolBySlug(slug)!, locale).shortTitle,
      url: siteUrl + path(slug),
    })));
    const homeLinks = [...home.matchAll(/<a [^>]*?href="([^"]+)"[^>]*>/g)].map(match => match[1]);
    expect(links.filter(slug => !homeLinks.includes(path(slug))), locale).toEqual([]);
    expect(home).toContain('rel="icon" href="/brand/icon-192.png"');

    const remaining = new Set(links.map(path));
    for (const original of activePdfTools) {
      const slug = original.slug;
      const tool = localizeTool(original, locale);
      const response = await request.get(path(slug));
      expect(response.status(), path(slug)).toBe(200);
      const html = await response.text();
      const ld = schemas(html);
      const app = ld.find(s => s["@type"] === "SoftwareApplication");
      const faq = ld.find(s => s["@type"] === "FAQPage");
      expect(app, path(slug)).toMatchObject({
        url: getAbsoluteLocalizedUrl(locale, "/" + slug), name: tool.h1,
        description: tool.description, inLanguage: locale,
      });
      expect(faq.mainEntity[0].acceptedAnswer.text).toBe(tool.faqs[0].answer);
      expect(html).toContain('property="og:image" content="' + siteUrl + '/brand/og-free-pdf-editor.jpg"');
      expect(html).toContain('name="twitter:image" content="' + siteUrl + '/brand/og-free-pdf-editor.jpg"');
      for (const match of html.matchAll(/<a [^>]*?href="([^"]+)"[^>]*>/g)) {
        if (match[1] !== path(slug) && !/hreflang=/i.test(match[0])) remaining.delete(match[1]);
      }
    }
    expect([...remaining], locale).toEqual([]);
  }
});

test("discovery files match the public catalog, example results and limits", async ({ request }) => {
  const full = await (await request.get("/llms-full.txt")).text();
  const concise = await (await request.get("/llms.txt")).text();
  for (const original of activePdfTools) {
    const tool = localizeTool(original, "en");
    const link = "[" + tool.title + "](" + siteUrl + "/" + tool.slug + ")";
    expect(concise.split(link)).toHaveLength(2);
    expect(full.split(link)).toHaveLength(2);
    expect(full).toContain(tool.limitation!);
    expect(concise).toContain(tool.intro);
  }
  expect(full).toContain("1,2-3,4-5");
  expect(full).toContain("20 pages with OCR");
  expect(full + concise).not.toMatch(/\/admin|\/api\/|uploadId|Notes For AI Assistants/);
  const old = await request.get("/llm.txt", { maxRedirects: 0 });
  expect(old.status()).toBe(308);
  expect(old.headers().location).toMatch(/\/llms\.txt$/);
});

test("the tool directory finds everyday phrasing and accents in the visitor's language", async ({ page }) => {
  for (const [locale, term, slug] of [
    ["en", "join pdf", "merge-pdf"], ["en", "smaller pdf", "compress-pdf"],
    ["en", "jpeg", "jpg-to-pdf"], ["nl", "losse pagina's", "split-pdf"],
    ["de", "zusammenfugen", "merge-pdf"], ["pt-BR", "transcrever pdf", "pdf-to-text"],
    ["pt-BR", "unir pdf", "merge-pdf"], ["tr", "kucult", "compress-pdf"],
  ] as const) {
    await page.goto(getLocalizedPath(locale, "/all-tools"));
    await page.getByRole("searchbox").fill(term);
    const card = page.locator('a[data-tool-slug="' + slug + '"]');
    await expect(card).toHaveAttribute("href", getLocalizedPath(locale, "/" + slug));
    await expect(page.locator("a[data-tool-slug]").first()).toBeVisible();
    expect(await page.locator("a[data-tool-slug]").count()).toBeLessThan(6);
  }
});

test("the Brazilian text example can be reproduced without running OCR", async ({ page }) => {
  await page.goto("/pt-BR/pdf-to-text");
  await expect(page.locator("h1")).toHaveText("Converter PDF em texto editável grátis");
  await page.getByRole("button", { name: "Testar com um PDF de exemplo" }).click();
  await page.getByLabel("Páginas a processar").fill("5,1-2");
  await page.getByLabel("Incluir os números das páginas originais no texto").check();
  await page.getByRole("button", { name: "Criar arquivo", exact: true }).click();
  const output = page.locator("textarea");
  await expect(output).toHaveValue(/\[Página 5\][\s\S]*\[Página 1\][\s\S]*\[Página 2\]/);
  expect(await output.inputValue()).not.toContain("[Página 3]");
});

test("long headings and localized examples fit a narrow phone screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  for (const route of ["/nl/compress-pdf", "/de/compress-pdf", "/de/merge-pdf", "/split-pdf", "/pt-BR/pdf-to-text"]) {
    await page.goto(route);
    // Reproduce the wider Linux fallback that can push the PT-BR menu off screen.
    if (route.startsWith("/pt-BR/")) {
      await page.addStyleTag({ content: 'body { font-family: "DejaVu Sans", sans-serif }' });
    }
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator("h1")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth), route).toBe(320);
    await page.locator("button[data-example]").click();
    await expect(page.locator(route.endsWith("compress-pdf") ? "#compression-level" : "fieldset").first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth), route).toBe(320);
  }
});

test("language, homepage links and scrollable examples have usable keyboard targets", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/nl");
  const language = page.locator("header summary");
  await expect(language).toHaveAccessibleName(/Taal.*NL/);
  const links = page.locator("nav");
  const labels = await links.evaluateAll(items => items.map(item => item.getAttribute("aria-label")));
  expect(labels.every(Boolean)).toBe(true);
  expect(new Set(labels).size).toBe(labels.length);
  const merge = page.getByRole("link", { name: "PDF samenvoegen", exact: true });
  await expect(merge).toHaveAccessibleDescription(/PDF/);
  await merge.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/nl\/merge-pdf$/);
  await page.goto("/nl/compress-pdf");
  const examples = page.getByRole("region", { name: "Gemeten compressievoorbeelden" });
  await examples.focus();
  await expect(examples).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => examples.evaluate(node => node.scrollLeft)).toBeGreaterThan(0);
});

test("home task guidance works without scripts on a narrow phone in every language", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 720 } });
  try {
    for (const locale of supportedLocales) {
      await page.goto(getLocalizedPath(locale));
      const guide = page.locator('section[aria-labelledby="task-guide"]');
      const visibleTools = await page.locator('main > section a:visible').evaluateAll(anchors => anchors.map(a => a.getAttribute("href")));
      const missing = activePdfTools.filter(tool => !visibleTools.includes(getLocalizedPath(locale, "/" + tool.slug)));
      expect(missing.map(tool => tool.slug), locale).toEqual([]);
      const groups = guide.locator("summary");
      await expect(groups).toHaveCount(5);
      for (const summary of await groups.all()) {
        await summary.focus();
        await page.keyboard.press("Enter");
      }
      const paths = await guide.getByRole("link").evaluateAll(anchors => anchors.map(a => a.getAttribute("href")));
      expect(new Set(paths).size, locale).toBe(21);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), locale).toBe(320);
      await guide.locator('a[href$="/reorder-pdf-pages"]').click();
      await expect(page).toHaveURL(getLocalizedPath(locale, "/reorder-pdf-pages"));
    }
  } finally {
    await page.close();
  }
});
