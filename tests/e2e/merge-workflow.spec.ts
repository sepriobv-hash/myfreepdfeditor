import { expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { test, captureUsage } from "./usage-capture";
import { createDigitalPdf } from "./fixtures";

async function file(name: string, count: number) {
  return { name, mimeType: "application/pdf", buffer: await createDigitalPdf(count) };
}

async function download(page: Page) {
  const wait = page.waitForEvent("download");
  await page.getByRole("button", { name: "Merge PDFs", exact: true }).click();
  const data = await readFile((await (await wait).path())!);
  const text = execFileSync("pdftotext", ["-", "-"], { input: data }).toString();
  return [...text.matchAll(/invoice page (\d+)/g)].map(m => Number(m[1]));
}

test("per-file selections survive natural sorting, reversing and moving rows", async ({ page }) => {
  const usage = await captureUsage(page);
  const traffic: string[] = [];
  page.on("request", req => {
    if (req.method() === "POST") traffic.push(req.postData() ?? "");
  });
  await page.setViewportSize({ width: 360, height: 760 });
  await page.goto("/merge-pdf");
  await page.locator("input[type=file]").setInputFiles([
    await file("private10.pdf", 5), await file("private2.pdf", 3),
  ]);
  const ten = page.getByRole("textbox", { name: "Pages: private10.pdf" });
  await ten.fill("5, 4");
  await page.getByRole("textbox", { name: "Pages: private2.pdf" }).fill("1-2");
  await page.getByRole("button", { name: "Sort by name" }).click();
  await expect(page.getByRole("textbox").first()).toHaveValue("1-2");
  await page.getByRole("button", { name: "Reverse order" }).click();
  await expect(page.getByRole("textbox").first()).toHaveValue("5, 4");
  await page.getByRole("button", { name: "Move up: private2.pdf" }).click();
  await expect(page.getByRole("status").filter({hasText: "Output"})).toContainText("4 Pages");
  expect(await download(page)).toEqual([1, 2, 5, 4]);
  await ten.fill("6");
  await expect(page.getByRole("button", { name: "Download merged PDF again" })).toHaveCount(0);
  await expect(ten).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByRole("button", { name: "Merge PDFs", exact: true })).toBeDisabled();
  await ten.fill("3");
  expect(await download(page)).toEqual([1, 2, 3]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const beacons = await usage();
  expect(beacons.some(body => JSON.parse(body).name === "export_success")).toBe(true);
  expect([...traffic, ...beacons].join("")).not.toMatch(/private(10|2)\.pdf|%PDF-|5, 4|invoice page/);
});

test("identical names are independent and a broken file blocks partial output", async ({ page }) => {
  await page.goto("/merge-pdf");
  const input = page.locator("input[type=file]");
  const a = await file("scan.pdf", 2);
  await input.setInputFiles([a, a, { name: "broken.pdf", mimeType: "application/pdf", buffer: Buffer.from("oops") }]);
  await expect(page.getByRole("textbox", { name: "Pages: scan.pdf" })).toHaveCount(2);
  await expect(page.locator("li [role=alert]")).toContainText("could not be processed");
  await expect(page.getByRole("button", { name: "Merge PDFs", exact: true })).toBeDisabled();
  await page.getByRole("button", { name: "Remove: broken.pdf" }).click();
  await page.getByRole("textbox").first().fill("2");
  expect(await download(page)).toEqual([2, 1, 2]);
  await page.getByRole("button", { name: "Remove: scan.pdf" }).first().click();
  await expect(page.getByRole("button", { name: "Merge PDFs", exact: true })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Download merged PDF again" })).toHaveCount(0);
});

test("dragging moves the source and its selection together", async ({ page }) => {
  test.skip(test.info().project.name === "mobile-safari", "Touch devices use the tested move buttons.");
  await page.goto("/merge-pdf");
  await page.locator("input[type=file]").setInputFiles([await file("a.pdf", 2), await file("b.pdf", 3)]);
  await page.getByRole("textbox", { name: "Pages: a.pdf" }).fill("2");
  const rows = page.locator("fieldset ol li");
  await rows.first().locator("[draggable=true]").dragTo(rows.last());
  await expect(page.getByRole("textbox").last()).toHaveValue("2");
  expect(await download(page)).toEqual([1,2,3,2]);
});

test("too many files are rejected instead of exporting a truncated list", async ({ page }) => {
  await page.goto("/merge-pdf");
  const sample = await file("sample.pdf", 1);
  await page.locator("input[type=file]").setInputFiles(Array.from({ length: 31 }, (_, i) => ({...sample, name: i + ".pdf"})));
  await expect(page.getByText("You can merge up to 30 PDFs at once.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Merge PDFs", exact: true })).toHaveCount(0);
});
