import { expect } from "@playwright/test";
import { test, captureUsage } from "./usage-capture";
import { createDigitalPdf } from "./fixtures";
import { activePdfTools } from "../../src/lib/pdfTools";
import { supportedLocales, getLocalizedPath } from "../../src/lib/i18n";

test("the initial response includes each tool's file input outside hidden streaming boundaries", async ({ request }) => {
  test.setTimeout(180_000);
  for (const locale of supportedLocales) {
    for (const tool of activePdfTools) {
      const path = getLocalizedPath(locale, "/" + tool.slug);
      const html = await (await request.get(path)).text();
      // A late streamed fragment can be in the response but outside main and hidden until scripts load.
      const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? "";
      expect(main, path).toMatch(/<input\b[^>]*type="file"/);
      expect(main, path).toContain("<noscript>");
      expect(main.match(/<button\b[^>]*\bdata-example="/g), path).toHaveLength(1);
      expect(main, path).toContain('data-example="' + tool.slug + '"');
      expect(main, path).not.toContain('data-dgst="BAILOUT_TO_CLIENT_SIDE_RENDERING"');
    }
  }
});

test("visitors can read the workflow and see the picker before scripts run", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false });
  try {
    for (const path of ["/split-pdf", "/nl/merge-pdf", "/pt-BR/pdf-to-text", "/compress-pdf"]) {
      await page.goto(path);
      await expect(page.locator("main noscript p")).toBeVisible();
      await expect(page.locator("main button[data-example]")).toBeVisible();
      await expect(page.locator("main button[data-example]")).toBeDisabled();
      await expect(page.locator("main ol").first()).toBeVisible();
    }
  } finally {
    await page.close();
  }
});

for (const path of ["/split-pdf", "/merge-pdf", "/compress-pdf", "/id/scanned-pdf-to-text"]) {
  test(`an early file selection on ${path} survives delayed scripts exactly once`, async ({ page }) => {
    const usage = await captureUsage(page);
    const input = { name: "early.pdf", mimeType: "application/pdf", buffer: await createDigitalPdf(2) };
    let release!: () => void;
    const gate = new Promise<void>(resolve => { release = resolve; });
    await page.route("**/_next/static/**/*.js*", async route => {
      await gate;
      await route.continue().catch(() => {});
    });
    try {
      await page.goto(path, { waitUntil: "commit" });
      await page.locator("main input[type=file]").first().setInputFiles(input);
    } finally {
      release();
    }
    await expect(page.getByText("early.pdf", { exact: true }).first()).toBeVisible({ timeout: 15_000 });
    await expect.poll(async () => (await usage()).filter(body => JSON.parse(body).name === "upload_success").length).toBe(1);
    expect((await usage()).filter(body => JSON.parse(body).name === "upload_started")).toHaveLength(1);
    expect((await usage()).join("")).not.toContain("early.pdf");
  });
}
