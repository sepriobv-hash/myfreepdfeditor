import { test } from "./usage-capture";
import { expect, type Page } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import JSZip from "jszip";
import { PDFDocument } from "pdf-lib";
import { createDigitalPdf } from "./fixtures";
import { formatPages, parsePages, planSplit } from "../../src/lib/pdf/toolkit/selection";

test("group boundaries, pasted dashes, gaps and invalid selections", () => {
  expect(planSplit("4–5,1, 2—3", 5, { mode: "ranges", size: "" })).toEqual([[3,4], [0], [1,2]]);
  expect(planSplit("", 5, { mode: "fixed", size: "2" })).toEqual([[0,1], [2,3], [4]]);
  expect(planSplit("5, 1-3", 5, { mode: "fixed", size: "3" })).toEqual([[4,0,1], [2]]);
  expect(planSplit("2-3, 1", 3, { mode: "pages", size: "2" })).toEqual([[1], [2], [0]]);
  expect(planSplit("", 1, { mode: "pages", size: "2" })).toEqual([[0]]);
  for (const bad of ["0", "0-2", "3-1", "3,,4", "1-3,2", "2-6", "-1", "1e2", "2.5", "1-", " , ", "5-5,5"]) {
    expect(() => parsePages(bad, 5), bad).toThrow("INVALID_PAGES");
  }
  expect(() => planSplit(" ", 5, { mode: "ranges", size: "2" })).toThrow("MISSING_RANGES");
  for (const size of ["", "0", "1.5", "6", "1e2", "-2", "NaN"]) {
    expect(() => planSplit("", 5, { mode: "fixed", size })).toThrow("INVALID_SIZE");
  }
  for (let count = 1; count <= 100; count++) {
    const ordered = Array.from({length: count}, (_, i) => (i + Math.floor(count / 2)) % count);
    expect(parsePages(formatPages(ordered), count)).toEqual(ordered);
  }
});

async function load(page: Page, path: string, count: number) {
  await page.goto(path);
  await page.locator("input[type=file]").setInputFiles({
    name: "issue.pdf", mimeType: "application/pdf", buffer: await createDigitalPdf(count),
  });
  await expect(page.getByRole("button", { name: "Change file", exact: true })).toBeVisible();
}

function numbers(data: Buffer) {
  const text = execFileSync("pdftotext", ["-", "-"], { input: data }).toString();
  return [...text.matchAll(/invoice page (\d+)/g)].map(m => Number(m[1]));
}

async function createAndSave(page: Page) {
  await page.getByRole("button", { name: "Create file", exact: true }).click();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download file", exact: true }).click();
  return readFile((await (await download).path())!);
}

test("fixed and custom splits produce real ordered parts and invalidate stale results", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 760 });
  await load(page, "/split-pdf", 5);
  const mode = page.getByLabel("Split by");
  await mode.selectOption("fixed");
  await expect(page.getByRole("status").filter({hasText: "ZIP"})).toContainText("Pages 3-4");
  let zip = await JSZip.loadAsync(await createAndSave(page));
  expect(Object.keys(zip.files)).toEqual(["issue-part-1.pdf", "issue-part-2.pdf", "issue-part-3.pdf"]);
  expect(numbers(await zip.file("issue-part-3.pdf")!.async("nodebuffer"))).toEqual([5]);
  await page.getByLabel("Pages per file").fill("0");
  await expect(page.getByRole("heading", { name: "Ready to download" })).toHaveCount(0);
  await expect(page.getByText("Enter a whole number", { exact: false })).toBeVisible();
  await mode.selectOption("ranges");
  const ranges = page.getByLabel("Page ranges", { exact: true });
  await ranges.fill("4-5,1-2,3");
  zip = await JSZip.loadAsync(await createAndSave(page));
  const parts = await Promise.all(Object.values(zip.files).map(async part => numbers(await part.async("nodebuffer"))));
  expect(parts).toEqual([[4,5], [1,2], [3]]);
  await ranges.fill("3-4");
  const single = await createAndSave(page);
  expect((await PDFDocument.load(single)).getPageCount()).toBe(2);
  expect(numbers(single)).toEqual([3,4]);
  await ranges.fill("1-4,4-5");
  await page.getByRole("button", { name: "Create file", exact: true }).click();
  await expect(page.locator("main").getByRole("alert")).toContainText("Pages cannot be repeated");
  await expect(page.getByRole("button", { name: "Download file" })).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("thumbnail selection follows clicks across batches and resets with a new PDF", async ({ page }) => {
  await load(page, "/extract-pdf-pages", 10);
  const field = page.getByLabel("Pages to process");
  await page.getByRole("button", { name: "Odd pages" }).click();
  await expect(field).toHaveValue("1, 3, 5, 7, 9");
  await page.getByRole("button", { name: "Even pages" }).click();
  await expect(field).toHaveValue("2, 4, 6, 8, 10");
  await page.getByRole("button", { name: "All pages", exact: true }).click();
  await page.getByRole("button", { name: "Select from thumbnails" }).click();
  await expect(page.locator("canvas")).toHaveCount(6);
  await expect.poll(() => page.locator("canvas").first().evaluate(c => (c as HTMLCanvasElement).height)).toBe(240);
  await page.getByRole("button", { name: "Next pages" }).click();
  await page.getByRole("button", { name: "Page 8", exact: true }).click();
  await page.getByRole("button", { name: "Previous pages" }).click();
  for (const i of [1,2,4,4]) await page.getByRole("button", { name: "Page " + i, exact: true }).click();
  await expect(field).toHaveValue("8, 1-2");
  expect(numbers(await createAndSave(page))).toEqual([8,1,2]);
  await page.getByRole("button", { name: "Change file" }).click();
  await page.locator("input[type=file]").setInputFiles({
    name: "second.pdf", mimeType: "application/pdf", buffer: await createDigitalPdf(1),
  });
  await expect(field).toHaveValue("");
  await expect(page.getByRole("button", { name: "Even pages" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Download file" })).toHaveCount(0);
});
