import { execFileSync } from "node:child_process";
import { getLocalizedPath, supportedLocales } from "../../src/lib/i18n";
import { practiceCopy } from "../../src/lib/practiceCopy";
import { expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { PDFDocument } from "pdf-lib";
import JSZip from "jszip";
import { test, captureUsage } from "./usage-capture";
import { createDigitalPdf } from "./fixtures";

test("the five-page example is fetched on demand and reproduces the 2 / 2 / 1 split", async ({ page }) => {
  const requests: string[] = [];
  const usage = await captureUsage(page);
  page.on("request", req => {
    if (req.url().includes("/examples/")) requests.push(req.url());
  });
  await page.goto("/split-pdf");
  const sample = page.getByRole("button", { name: "Try a sample PDF" });
  await expect(sample).toBeVisible();
  expect(requests).toEqual([]);
  await sample.click();
  await page.getByLabel("Split by").selectOption("fixed");
  expect(requests).toEqual([new URL("/examples/pages-sample.pdf", page.url()).href]);
  await page.getByRole("button", { name: "Create file", exact: true }).click();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download file" }).click();
  const zip = await JSZip.loadAsync(await readFile((await (await download).path())!));
  const lengths = await Promise.all(Object.values(zip.files).map(async entry =>
    (await PDFDocument.load(await entry.async("nodebuffer"))).getPageCount()));
  expect(lengths).toEqual([2, 2, 1]);
  const starts = (await usage()).map(body => JSON.parse(body)).filter(event => event.name === "upload_started");
  expect(starts.map(event => event.metadata.source)).toEqual(["sample"]);
});

test("merge practice combines the same two sample documents a user can download", async ({ page }) => {
  await page.goto("/nl/merge-pdf");
  await page.getByRole("button", { name: "Probeer twee voorbeeld-PDF’s" }).click();
  await expect(page.getByText("Resultaat · 1 PDF · 7 Pagina’s", { exact: true })).toBeVisible();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "PDF’s samenvoegen", exact: true }).click();
  const data = await readFile((await (await download).path())!);
  expect((await PDFDocument.load(data)).getPageCount()).toBe(7);
});

test("a delayed practice file never replaces a document the visitor just selected", async ({ page }) => {
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  await page.route("**/examples/pages-sample.pdf", async route => {
    await gate;
    await route.continue().catch(() => {});
  });
  await page.goto("/extract-pdf-pages");
  const request = page.waitForRequest("**/examples/pages-sample.pdf");
  await page.getByRole("button", { name: "Try a sample PDF" }).click();
  await request;
  try {
    await page.locator("input[type=file]").setInputFiles({
      name: "own-file.pdf", mimeType: "application/pdf", buffer: await createDigitalPdf(3),
    });
    await expect(page.getByText("own-file.pdf", { exact: true })).toBeVisible();
  } finally {
    release();
  }
  await page.waitForLoadState("networkidle");
  await expect(page.getByText("own-file.pdf", { exact: true })).toBeVisible();
  await expect(page.getByText("pages-sample.pdf", { exact: true })).toHaveCount(0);
});

test("practice PDFs are downloadable and excluded from search independently of their tool pages", async ({ request }) => {
  for (const [file, count] of [["editing", 2], ["pages", 5], ["compression", 1], ["mixed", 2], ["form", 1]] as const) {
    const response = await request.get("/examples/" + file + "-sample.pdf");
    expect(response.status()).toBe(200);
    expect(response.headers()["x-robots-tag"]).toBe("noindex");
    const bytes = await response.body();
    expect((await PDFDocument.load(bytes)).getPageCount()).toBe(count);
    if (file === "mixed") {
      const pages = execFileSync("pdftotext", ["-", "-"], { input: bytes }).toString().split("\f");
      expect(pages.map(text => text.trim()).slice(0, 2)).toEqual(["PDF 104", ""]);
    }
  }
  for (const locale of supportedLocales) {
    const url = getLocalizedPath(locale, "/pdf-to-text");
    const response = await request.get(url);
    const html = await response.text();
    expect(html, url).toContain('href="/examples/mixed-sample.pdf"');
    expect(html, url).toContain("PDF 205");
    expect(html, url).toContain(practiceCopy[locale].scan.replaceAll("'", "&#x27;"));
    expect(response.headers()["x-robots-tag"]).toBeUndefined();
  }
});

test("a missing scan can be recovered in place, keeping digital text and page order", async ({ page }) => {
  const events = await captureUsage(page);
  const assets: string[] = [];
  page.on("request", request => {
    const path = new URL(request.url()).pathname;
    if (path.startsWith("/tool-assets/ocr/") || path.startsWith("/examples/")) assets.push(path);
  });
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/pt-BR/pdf-to-text");
  const copy = practiceCopy["pt-BR"];
  const scan = page.getByRole("button", { name: copy.scan, exact: true });
  await expect(scan).toBeEnabled();
  expect(assets).toEqual([]);
  await scan.click();
  const order = page.getByLabel("Páginas a processar");
  const run = page.getByRole("button", { name: "Criar arquivo", exact: true });
  const result = page.locator("textarea");
  await order.fill("2,1");
  await run.click();
  await expect(result).toHaveValue("PDF 104\n");
  await expect(page.getByText("mixed-sample.txt · 8 B", { exact: true })).toBeVisible();
  await expect(page.getByText("Páginas sem texto · 2")).toBeVisible();
  await page.getByRole("button", { name: copy.configureOcr }).click();
  const language = page.getByLabel("Idioma do documento");
  await expect(language).toBeFocused();
  await expect(language).toHaveValue("pt-BR");
  await expect(result).toHaveCount(0);
  await expect(order).toHaveValue("2,1");
  expect(assets).toEqual(["/examples/mixed-sample.pdf"]);
  await run.click();
  await expect(result).toHaveValue(/^PDF\s*205\s+PDF 104\n$/, { timeout: 45_000 });
  await expect(page.getByText("OCR · Páginas 2", { exact: true })).toBeVisible();
  expect(assets.filter(path => path.endsWith("traineddata.gz"))).toEqual(["/tool-assets/ocr/por.traineddata.gz"]);
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Baixar arquivo", exact: true }).click();
  const text = await readFile((await (await download).path())!, "utf8");
  expect(text).toBe(await result.inputValue());
  expect((await events()).join("")).not.toMatch(/PDF 104|PDF 205|mixed-sample/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test("extract shortcuts use the actual last page and match the five-page example", async ({ page }) => {
  const create = page.getByRole("button", { name: "Create file", exact: true });
  const order = page.getByLabel("Pages to process");
  async function exported() {
    await create.click();
    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download file", exact: true }).click();
    const bytes = await readFile((await (await download).path())!);
    return execFileSync("pdftotext", ["-", "-"], { input: bytes }).toString().trim().split("\f");
  }
  await page.goto("/extract-pdf-pages");
  await page.getByRole("button", { name: "Try a sample PDF" }).click();
  await page.getByRole("button", { name: "Example · 5,1-2" }).click();
  await expect(order).toHaveValue("5,1-2");
  const pages = await exported();
  expect(pages).toHaveLength(3);
  for (const [i, num] of ["05", "01", "02"].entries()) expect(pages[i]).toMatch(new RegExp("PDF\\s*/\\s*" + num));
  await page.goto("/extract-pdf-pages");
  await page.locator("input[type=file]").setInputFiles({
    name: "own-file.pdf", mimeType: "application/pdf", buffer: await createDigitalPdf(7),
  });
  await expect(page.getByRole("button", { name: "Example · 5,1-2" })).toHaveCount(0);
  await page.getByRole("button", { name: "First page", exact: true }).click();
  await expect(order).toHaveValue("1");
  await page.getByRole("button", { name: "Last page", exact: true }).click();
  await expect(order).toHaveValue("7");
  expect(await exported()).toEqual([expect.stringContaining("page 7")]);
});

test("reorder opens a numbered sample in the editor and exports the new sequence", async ({ page }) => {
  await page.goto("/reorder-pdf-pages");
  await page.getByRole("button", { name: "Try a sample PDF", exact: true }).click();
  await expect(page).toHaveURL(/\/editor$/, { timeout: 20_000 });
  await expect(page.locator("#editor-pages")).toBeVisible();
  await page.getByTitle("Move page up", { exact: true }).nth(2).click();
  await page.getByTitle("Move page up", { exact: true }).nth(1).click();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download", exact: true }).click();
  const bytes = await readFile((await (await download).path())!);
  const pages = execFileSync("pdftotext", ["-", "-"], { input: bytes }).toString().trim().split("\f");
  expect(pages).toHaveLength(5);
  for (const [i, num] of ["03", "01", "02", "04", "05"].entries()) expect(pages[i]).toMatch(new RegExp("PDF\\s*/\\s*" + num));
});

test("convert Word and image examples and compare editable and fixed form output", async ({ page }) => {
  test.setTimeout(120_000);
  async function example(slug: string, button = "Create file") {
    await page.goto("/" + slug);
    await page.locator("button[data-example]").click();
    if (slug === "fill-pdf") await page.getByRole("textbox", { name: "ID", exact: true }).fill("ABC-725");
    await page.getByRole("button", { name: button, exact: true }).click();
    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download file", exact: true }).click();
    const bytes = await readFile((await (await download).path())!);
    return {
      pdf: await PDFDocument.load(bytes),
      text: execFileSync("pdftotext", ["-", "-"], { input: bytes }).toString(),
    };
  }
  expect((await example("word-to-pdf")).text).toContain("ABC-104");
  for (const slug of ["jpg-to-pdf", "png-to-pdf"]) expect((await example(slug)).pdf.getPageCount(), slug).toBe(2);
  const filled = await example("fill-pdf");
  expect(filled.pdf.getForm().getTextField("ID").getText()).toBe("ABC-725");
  expect(filled.pdf.getForm().getCheckBox("OK").isChecked()).toBe(true);
  const fixed = await example("flatten-pdf-form", "Flatten PDF form fields");
  expect(fixed.pdf.getForm().getFields()).toHaveLength(0);
  expect(fixed.text).toContain("ABC-104");
});
