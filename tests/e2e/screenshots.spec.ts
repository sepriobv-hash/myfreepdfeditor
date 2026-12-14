import { test, captureUsage } from "./usage-capture";
import { expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import sharp from "sharp";
import { PDFDocument } from "pdf-lib";
import { screenCopy } from "../../src/lib/documents/screenCopy";
import { supportedLocales, getLocalizedPath } from "../../src/lib/localePaths";

const sample = "public/examples/label-screen.png";
const input = (page: Page) => page.locator("main input[type=file]").first();
const edgeValues = (page: Page) =>
  page
    .locator("#workspace input[type=range]")
    .evaluateAll((els) =>
      els.map((e) => Number((e as HTMLInputElement).value)),
    );
async function exportFile(page: Page) {
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    page.locator("[data-export]").click(),
  ]);
  expect(await file.failure()).toBeNull();
  return (await file.path())!;
}

test("the screenshot example selects the shipping panel, not the viewer or the instructions", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 780 });
  const requests: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("/examples/")) requests.push(r.url());
  });
  await page.goto("/nl/crop-shipping-label");
  const sampleButton = page.locator("[data-screen-sample]");
  await expect(sampleButton).toBeEnabled();
  expect(requests).toEqual([]);
  await sampleButton.click();
  await expect(page.locator("[data-detection]")).toHaveAttribute(
    "data-detection",
    "automatic",
  );
  expect(requests).toEqual([
    new URL("/examples/label-screen.png", page.url()).href,
  ]);
  const edges = await edgeValues(page);
  expect(edges[0]).toBeLessThan(3);
  expect(edges[1]).toBeCloseTo(30, 0);
  expect(edges[2]).toBeGreaterThan(48);
  expect(edges[2]).toBeLessThan(53);
  expect(edges[3]).toBeCloseTo(65, 0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
  await page.locator("#workspace input[type=range]").nth(2).press("ArrowLeft");
  await expect(page.locator("[data-detection]")).toHaveAttribute(
    "data-detection",
    "adjusted",
  );
  await page.locator("[data-restore-frame]").click();
  expect(await edgeValues(page)).toEqual(edges);
  const path = await exportFile(page);
  const info = execFileSync("pdfinfo", [path], { encoding: "utf8" });
  expect(info).toMatch(/283\.46\d* x 425\.19\d*/);
  const image = execFileSync("pdftoppm", [
    "-singlefile",
    "-scale-to",
    "595",
    "-png",
    path,
  ]);
  const { data, info: rgb } = await sharp(image)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  let red = 0,
    edge = 0;
  const transitions = new Array(rgb.height).fill(0);
  for (let y = 0; y < rgb.height; y++)
    for (let x = 0; x < rgb.width; x++) {
      const i = (y * rgb.width + x) * 3;
      if (data[i] - data[i + 1] > 45) red++;
      if (
        (x < 2 || y < 2 || x >= rgb.width - 2 || y >= rgb.height - 2) &&
        data[i] < 70
      )
        edge++;
      if (x > 0 && data[i] < 130 && data[i - 3] >= 130) transitions[y]++;
    }
  expect(red).toBe(0);
  expect(edge).toBe(0);
  expect(
    transitions.slice(0, 480).filter((v) => v >= 20).length,
  ).toBeGreaterThan(35);
  expect(transitions.slice(480).filter((v) => v >= 20).length).toBeGreaterThan(
    12,
  );
});
test("independent left and right auto-selection for PNG, JPEG and WebP files in a single batch", async ({
  page,
}) => {
  const usage = await captureUsage(page);
  const posted: string[] = [];
  page.on("request", (req) => {
    if (req.method() === "POST" && !req.url().endsWith("/api/usage"))
      posted.push(req.url());
  });
  const data = await readFile(sample);
  await page.goto("/crop-shipping-label");
  await input(page).setInputFiles([
    { name: "synthetic-a.png", mimeType: "image/png", buffer: data },
    {
      name: "synthetic-b.jpg",
      mimeType: "image/jpeg",
      buffer: await sharp(data).flop().jpeg({ quality: 92 }).toBuffer(),
    },
    {
      name: "synthetic-c.webp",
      mimeType: "image/webp",
      buffer: await sharp(data).webp({ lossless: true }).toBuffer(),
    },
  ]);
  const panel = page.locator("#workspace");
  await expect(panel.locator("[data-excluded]")).toHaveCount(3);
  expect((await edgeValues(page))[2]).toBeLessThan(53);
  await panel.getByRole("button", { name: "Page 2", exact: true }).click();
  expect((await edgeValues(page))[0]).toBeGreaterThan(47);
  await panel.getByRole("button", { name: "Page 3", exact: true }).click();
  expect((await edgeValues(page))[2]).toBeLessThan(53);
  const pdf = await PDFDocument.load(await readFile(await exportFile(page)));
  expect(pdf.getPageCount()).toBe(3);
  expect(posted).toEqual([]);
  expect((await usage()).join("")).not.toMatch(/synthetic-|data:image/);
});
test("paste imports an image on demand and a page without bars stays editable", async ({
  page,
}) => {
  await page.goto("/nl/crop-shipping-label");
  await expect(page.locator("button[data-example]")).toBeEnabled();
  await page.evaluate(async () => {
    const blob = await (await fetch("/examples/chart-1.png")).blob();
    const event = new Event("paste", { bubbles: true, cancelable: true });
    Object.defineProperty(event, "clipboardData", {
      value: { files: [new File([blob], "pasted.png", { type: "image/png" })] },
    });
    document.dispatchEvent(event);
  });
  await expect(page.locator("[data-detection]")).toHaveAttribute(
    "data-detection",
    "manual",
  );
  expect(await edgeValues(page)).toEqual([0, 0, 100, 100]);
  await page
    .locator("#workspace input[type=range]")
    .first()
    .press("ArrowRight");
  expect((await edgeValues(page))[0]).toBe(1);
});
test("a screenshot can be resized, cropped, rotated, redacted, reviewed or sent through OCR locally", async ({
  page,
}) => {
  test.setTimeout(120000);
  for (const slug of [
    "resize-pdf-pages",
    "remove-blank-pdf-pages",
    "crop-pdf",
    "rotate-pdf",
    "redact-pdf",
    "ocr-pdf",
    "scanned-pdf-to-text",
    "pdf-to-text",
  ]) {
    await page.goto("/" + slug);
    await expect(input(page)).toHaveAttribute("accept", /image\/png/);
    await input(page).setInputFiles("public/examples/chart-1.png");
    await expect(page.locator("main fieldset").first(), slug).toBeVisible();
    if (slug === "resize-pdf-pages") {
      const file = await exportFile(page);
      expect(execFileSync("pdfinfo", [file], { encoding: "utf8" })).toContain(
        "A4",
      );
    }
    if (slug === "pdf-to-text")
      await expect(page.locator("fieldset select").first()).toBeVisible();
  }
  for (const slug of ["compare-pdf", "pdf-to-markdown"]) {
    await page.goto("/" + slug);
    await expect(input(page)).not.toHaveAttribute("accept", /image\/png/);
  }
});
test("visitors can find the screenshot workflows by their local names", async ({
  page,
}) => {
  for (const [locale, term] of [
    ["nl", "schermafbeelding"],
    ["fr", "capture d’écran"],
    ["es", "captura de pantalla"],
    ["pl", "zrzut ekranu"],
  ]) {
    await page.goto("/" + locale + "/all-tools");
    await page.getByRole("searchbox").fill(term);
    const cards = page.locator("a[data-tool-slug]");
    await expect(cards.first()).toBeVisible();
    const found = await cards.evaluateAll((items) =>
      items.map((item) => item.getAttribute("data-tool-slug")),
    );
    expect(found).toEqual(
      expect.arrayContaining([
        "crop-shipping-label",
        "resize-pdf-pages",
        "remove-blank-pdf-pages",
        "rotate-pdf",
        "crop-pdf",
        "redact-pdf",
        "ocr-pdf",
        "scanned-pdf-to-text",
        "pdf-to-text",
      ]),
    );
    expect(found).not.toContain("pdf-to-markdown");
  }
});
test("all eleven editions announce screenshot support before hydration", async ({
  request,
}) => {
  for (const locale of supportedLocales) {
    const html = await (
      await request.get(getLocalizedPath(locale, "/crop-shipping-label"))
    ).text();
    const body = html.split("<main")[1].split("</main>")[0];
    expect(body).toContain(screenCopy[locale].choose);
    expect(body).toContain(screenCopy[locale].sample);
    expect(body).toContain('data-screen-sample="crop-shipping-label"');
    expect(body).toContain("image/webp");
  }
});

test("batch screenshot workflows preserve image order and reject mixed PDF selections", async ({
  page,
}) => {
  const files = ["public/examples/chart-1.png", "public/examples/chart-2.jpg"];
  for (const slug of [
    "rotate-pdf",
    "redact-pdf",
    "crop-pdf",
    "ocr-pdf",
    "scanned-pdf-to-text",
    "pdf-to-text",
    "remove-blank-pdf-pages",
    "resize-pdf-pages",
  ]) {
    await page.goto("/" + slug);
    await expect(input(page)).toHaveAttribute("multiple", "");
    await input(page).setInputFiles(files);
    await expect(page.locator("main fieldset").first(), slug).toBeVisible();
    if (slug === "rotate-pdf") {
      await page
        .getByRole("button", { name: "Create file", exact: true })
        .click();
      const [file] = await Promise.all([
        page.waitForEvent("download"),
        page
          .getByRole("button", { name: "Download file", exact: true })
          .click(),
      ]);
      const doc = await PDFDocument.load(await readFile((await file.path())!));
      expect(doc.getPageCount()).toBe(2);
      for (const [i, p] of doc.getPages().entries()) {
        const { width, height } = await sharp(files[i]).metadata();
        expect(p.getRotation().angle).toBe(90);
        expect(p.getSize()).toEqual({
          width: width! * 0.75,
          height: height! * 0.75,
        });
      }
    }
  }
  await page.goto("/nl/rotate-pdf");
  await input(page).setInputFiles([
    files[0],
    "public/examples/pages-sample.pdf",
  ]);
  await expect(
    page.getByText(screenCopy.nl.batch, { exact: true }),
  ).toBeVisible();
  await expect(page.locator("main fieldset")).toHaveCount(0);
});
