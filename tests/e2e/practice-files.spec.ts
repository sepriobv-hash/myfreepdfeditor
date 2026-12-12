import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { PDFDocument } from "pdf-lib";
import JSZip from "jszip";
import { captureUsage } from "./usage-capture";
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
