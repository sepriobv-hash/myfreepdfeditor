import { test, expect, type Page } from "@playwright/test";
import sharp from "sharp";
import { readFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { PDFDocument } from "pdf-lib";
import { detectLabel } from "../../src/lib/documents/labelDetection";

const folded = "public/examples/fold-screen.png";
async function getPdf(page: Page) {
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    page.locator("[data-export]").click(),
  ]);
  const path = (await file.path())!;
  return { path, pdf: await PDFDocument.load(await readFile(path)) };
}

test("a second sheet with a sideways label excludes the page counter, previous sheet and fold instructions", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto("/nl/crop-shipping-label");
  await page.locator("[data-fold-sample]").click();
  await expect(page.locator("[data-detection]")).toHaveAttribute(
    "data-detection",
    "automatic",
  );
  await expect(page.locator("[data-choice]")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Draaien/ })).toContainText(
    "90°",
  );
  const edges = await page
    .locator("#workspace input[type=range]")
    .evaluateAll((items) =>
      items.map((el) => Number((el as HTMLInputElement).value)),
    );
  expect(edges).toEqual([2, 25, 98, 57]);
  await expect(page.locator("[data-resolution]")).toBeVisible();
  await expect(page.locator("[data-margin-300]")).toBeVisible();
  await page.locator("[data-margin-300]").click();
  await expect(page.locator("[data-margin-300]")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.locator("[data-margin-300]").click();
  await expect(page.locator("#workspace select").last()).toHaveValue("0");
  await page.getByRole("button", { name: /Draaien/ }).click();
  await page.locator("[data-restore-frame]").click();
  await expect(page.getByRole("button", { name: /Draaien/ })).toContainText(
    "90°",
  );
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
  const { path, pdf } = await getPdf(page);
  expect(pdf.getPage(0).getWidth()).toBeCloseTo((100 * 72) / 25.4);
  const img = execFileSync("pdftoppm", [
    "-singlefile",
    "-scale-to",
    "820",
    "-png",
    path,
  ]);
  const { data, info } = await sharp(img)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  let red = 0,
    groups = 0,
    inside = false;
  for (let y = 0; y < info.height; y++) {
    let transitions = 0;
    for (let x = 0; x < info.width; x++) {
      const i = (y * info.width + x) * 3;
      if (data[i] - data[i + 1] > 45) red++;
      if (x && data[i] < 125 && data[i - 3] >= 125) transitions++;
    }
    if (transitions >= 19 && !inside) groups++;
    inside = transitions >= 19;
  }
  expect(red).toBe(0);
  expect(groups).toBe(3);
});

function finder(x: number, y: number) {
  return [0, 1, 2]
    .map(
      (n) =>
        '<rect x="' +
        (x + 6 * n) +
        '" y="' +
        (y + 6 * n) +
        '" width="' +
        (42 - 12 * n) +
        '" height="' +
        (42 - 12 * n) +
        '" fill="' +
        (n === 1 ? "white" : "black") +
        '"/>',
    )
    .join("");
}
async function sheet(rows: number, qr = false) {
  const w = 840,
    h = 600 * rows;
  const marks = [...Array(rows * 2)]
    .map((_, i) => {
      const bars = Array.from(
        { length: 44 },
        (_, n) =>
          '<rect x="' + (70 + n * 6) + '" y="350" width="3" height="90"/>',
      ).join("");
      return (
        '<g transform="translate(' +
        (i % 2) * 420 +
        " " +
        Math.floor(i / 2) * 600 +
        ')"><path d="M56 60H294M56 112H344M56 170H270" stroke="black" stroke-width="10"/>' +
        (qr ? finder(85, 290) + finder(169, 290) + finder(85, 374) : bars) +
        "</g>"
      );
    })
    .join("");
  return sharp(
    Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg" width="' +
        w +
        '" height="' +
        h +
        '"><rect width="100%" height="100%" fill="white"/>' +
        marks +
        '<path d="M420 5V' +
        (h - 5) +
        (rows === 2 ? "M8 600H832" : "") +
        '" stroke="black" stroke-width="2"/></svg>',
    ),
  )
    .png()
    .toBuffer();
}
async function detect(img: Buffer) {
  const { data, info } = await sharp(img)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return detectLabel(new Uint8ClampedArray(data), info.width, info.height);
}
test("symbols separated by cut lines produce two or four choices, not one choice per barcode", async () => {
  for (const rows of [1, 2]) {
    for (const qr of [false, true]) {
      const result = await detect(await sheet(rows, qr));
      expect(result?.choices.length, JSON.stringify({ rows, qr })).toBe(
        rows * 2,
      );
      for (const [i, p] of result!.choices.entries()) {
        expect(p.box.x).toBeCloseTo((i % 2) * 0.5, 1);
        expect(p.box.y).toBeCloseTo(Math.floor(i / 2) / rows, 1);
        expect(p.box.w).toBeCloseTo(0.5, 1);
        expect(p.box.h).toBeCloseTo(1 / rows, 1);
      }
    }
  }
  for (const rotation of [0, 180]) {
    const application = await sharp(folded)
      .rotate(rotation)
      .resize({ width: 545 })
      .webp()
      .toBuffer();
    const result = await detect(application);
    expect(result?.choices.length).toBe(1);
    expect(result?.angle).toBe(rotation ? 270 : 90);
    expect(result?.box.y).toBeCloseTo(rotation ? 0.43 : 0.25, 1);
  }
});

test("independent frame edits survive switching and all selected labels export from their original PDF page", async ({
  page,
}) => {
  const sourcePdf = await PDFDocument.create();
  const duo = await sourcePdf.embedPng(await sheet(1));
  sourcePdf.addPage([840, 600]).drawImage(duo);
  const screen = await sourcePdf.embedPng(await readFile(folded));
  sourcePdf.addPage([760, 1600]).drawImage(screen);
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/crop-shipping-label");
  await page
    .locator("main input[type=file]")
    .first()
    .setInputFiles({
      name: "sheet.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from(await sourcePdf.save()),
    });
  await expect(page.locator("[data-choice]")).toHaveCount(2);
  await page.locator('[data-choice="1"]').click();
  const left = page.locator("#workspace input[type=range]").first();
  await expect(left).toHaveValue("50");
  await left.press("ArrowRight");
  await page.locator('[data-choice="0"]').click();
  await expect(left).toHaveValue("0");
  await page.locator('[data-choice="1"]').click();
  await expect(left).toHaveValue("51");
  await page.locator("[data-restore-frame]").click();
  await expect(left).toHaveValue("50");
  await expect(page.locator("[data-print-all]")).not.toBeChecked();
  await page.locator("[data-print-all]").check();
  await expect(page.locator("[data-label-count]")).toHaveAttribute(
    "data-label-count",
    "3",
  );
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    360,
  );
  const { pdf } = await getPdf(page);
  expect(pdf.getPageCount()).toBe(3);
  for (const p of pdf.getPages())
    expect(p.getSize()).toEqual({ width: 288, height: 432 });
  await page.locator("[data-print-all]").uncheck();
  await page.locator("[data-excluded] input").first().check();
  expect((await getPdf(page)).pdf.getPageCount()).toBe(1);
});
