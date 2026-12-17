import { test, captureUsage } from "./usage-capture";
import { expect, type Page, type Locator } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { PDFDocument, degrees, rgb } from "pdf-lib";
import { getLocalizedPath, supportedLocales } from "../../src/lib/localePaths";
import { labels } from "../../src/lib/documents/labels";
import { noteParts } from "../../src/lib/documents/notes";
import { changeReport } from "../../src/lib/documents/report";

async function download(page: Page, button: Locator) {
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    button.click(),
  ]);
  expect(await file.failure()).toBeNull();
  return (await file.path())!;
}

async function fits(page: Page) {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    ),
  ).toBeLessThanOrEqual(1);
}

test("trim a range independently, preserving rotations, empty and excluded pages", async ({
  page,
}) => {
  const doc = await PDFDocument.create();
  const first = doc.addPage([600, 800]);
  first.drawRectangle({
    x: 90,
    y: 200,
    width: 300,
    height: 280,
    color: rgb(0, 0, 0),
  });
  first.drawText("KEEP 101", { x: 117, y: 310, size: 20, color: rgb(1, 1, 1) });
  const second = doc.addPage([600, 800]);
  second.setCropBox(35, 90, 500, 680);
  second.setRotation(degrees(90));
  second.drawRectangle({
    x: 150,
    y: 240,
    width: 150,
    height: 400,
    color: rgb(0, 0, 0),
  });
  second.drawText("KEEP 202", {
    x: 165,
    y: 360,
    size: 16,
    color: rgb(1, 1, 1),
  });
  doc.addPage([600, 800]);
  doc.addPage([600, 800]).drawText("KEEP 404", { x: 50, y: 500, size: 18 });
  await page.goto("/crop-pdf");
  await page.locator("input[type=file]").setInputFiles({
    name: "margins.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from(await doc.save()),
  });
  const selection = page.getByLabel("Pages to process");
  await selection.fill("1-3");
  await page.locator("[data-trim]").click();
  const manual = page.getByRole("button", { name: "Use one manual frame" });
  await expect(manual).toBeVisible({ timeout: 15000 });
  await page.getByLabel("Preview page").selectOption("2");
  await fits(page);
  await selection.fill("1,2");
  await expect(manual).toHaveCount(0);
  await selection.fill("1-3");
  await page.locator("[data-trim]").click();
  await expect(manual).toBeVisible({ timeout: 15000 });
  await page.getByRole("button", { name: "Create file", exact: true }).click();
  const path = await download(
    page,
    page.getByRole("button", { name: "Download file", exact: true }),
  );
  const pdf = await PDFDocument.load(await readFile(path));
  const [a, b, c, d] = pdf.getPages().map((p) => p.getCropBox());
  const pad = (3 * 72) / 25.4;
  for (const [box, x, y, w, h] of [
    [a, 90, 200, 300, 280],
    [b, 150, 240, 150, 400],
  ] as const) {
    expect(Math.abs(box.x - (x - pad))).toBeLessThan(2);
    expect(Math.abs(box.y - (y - pad))).toBeLessThan(2);
    expect(Math.abs(box.width - (w + 2 * pad))).toBeLessThan(3);
    expect(Math.abs(box.height - (h + 2 * pad))).toBeLessThan(3);
  }
  expect(pdf.getPage(1).getRotation().angle).toBe(90);
  expect(c).toEqual({ x: 0, y: 0, width: 600, height: 800 });
  expect(d).toEqual(c);
  const text = execFileSync("pdftotext", ["-cropbox", path, "-"], {
    encoding: "utf8",
  });
  for (const id of [101, 202, 404]) expect(text).toContain("KEEP " + id);
});

test("comparison marks both sources, moves between changes and prints an escaped report", async ({
  page,
}) => {
  await page.goto("/compare-pdf");
  await page.locator("button[data-example]").click();
  const source = page.locator("[data-sources]");
  await expect(source.locator("canvas")).toHaveCount(2, { timeout: 20000 });
  for (const role of ["older", "newer"])
    await expect(
      source.locator('[data-highlight="' + role + '"]').first(),
    ).toBeVisible();
  await expect(source).toContainText("145");
  await page.getByRole("button", { name: "Next change" }).click();
  await expect(
    page.locator('#workspace li[aria-current="true"] ins'),
  ).toHaveText("5");
  await fits(page);
  const html = await readFile(
    await download(page, page.locator("[data-html-report]")),
    "utf8",
  );
  expect(html).toContain("<del>120</del>");
  expect(html).toContain("<ins>145</ins>");
  expect(html).toContain("<ins>5</ins>");
  expect(html).toContain("default-src 'none'");
  const escaped = changeReport([], "en", labels.en, ["<script>1</script> & 2"]);
  expect(escaped).toContain("&lt;script&gt;1&lt;/script&gt; &amp; 2");
  expect(escaped).not.toContain("<script>");
});

test("Markdown tables, AI sections and Obsidian page links respect local edits", async ({
  page,
}) => {
  const events = await captureUsage(page);
  await page.goto("/pdf-to-markdown");
  await page.locator("button[data-example]").click();
  const out = page.locator("#markdown-output");
  await expect(out).toHaveValue(/\| --- /, { timeout: 20000 });
  await page.getByRole("button", { name: /Extracted tables/ }).click();
  await expect(page.locator("#workspace table th").first()).toBeVisible();
  await page.getByRole("button", { name: "Markdown → Plain text" }).click();
  await expect(out).not.toHaveValue(/\| --- /);
  await page.getByRole("button", { name: "Plain text → Markdown" }).click();
  await page.getByRole("button", { name: "ChatGPT / Claude" }).click();
  await expect(out).toHaveValue(/## Page 2/);
  const extended =
    (await out.inputValue()) + "\n\n" + "Sample 🔎 ".repeat(1200);
  await out.fill(extended);
  await expect(page.getByRole("button", { name: "Obsidian" })).toBeDisabled();
  const parts = noteParts(extended);
  expect(parts.join("")).toEqual(extended);
  expect(
    parts.every(
      (v) => v.length <= 6000 && !/^[\uDC00-\uDFFF]|[\uD800-\uDBFF]$/.test(v),
    ),
  ).toBe(true);
  await page
    .getByRole("combobox", { name: "Copy in sections" })
    .selectOption("1");
  expect(await page.locator("#workspace pre").textContent()).toBe(parts[1]);
  await page.getByRole("button", { name: "Restore text" }).click();
  await page.getByRole("button", { name: "Obsidian" }).click();
  await expect(out).toHaveValue(/\[\[#Page 2\|2\]\]/);
  await fits(page);
  const md = await readFile(
    await download(page, page.locator("[data-export]")),
    "utf8",
  );
  expect(md).toEqual(await out.inputValue());
  expect(md).toContain("^pdf-2");
  expect((await events()).join("")).not.toMatch(/pdf-2|Sample 🔎|## Page/);
});

test("Markdown reads only the missing page of a mixed PDF with local OCR", async ({
  page,
}) => {
  const events = await captureUsage(page);
  const models: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("traineddata")) models.push(r.url());
  });
  await page.goto("/pdf-to-markdown");
  await page.getByLabel("Use OCR on pages without selectable text").check();
  await page.locator("button[data-scan-sample]").click();
  await expect(page.locator("[data-recognized]")).toContainText("Pages 2.", {
    timeout: 55000,
  });
  const md = await readFile(
    await download(page, page.locator("[data-export]")),
    "utf8",
  );
  expect(md).toMatch(/PDF\s+104/);
  expect(md).toMatch(/PDF\s+205/);
  expect(models.length).toBeGreaterThan(0);
  expect(
    models.every((u) => new URL(u).origin === new URL(page.url()).origin),
  ).toBeTruthy();
  expect((await events()).join("")).not.toMatch(/PDF 104|PDF 205|mixed\.pdf/);
});

test("every locale links to the six shipping guides and local crop workflow", async ({
  request,
  page,
}) => {
  for (const locale of supportedLocales) {
    const res = await request.get(
      getLocalizedPath(locale, "/crop-shipping-label"),
    );
    const html = (await res.text()).split("</main>")[0];
    for (const id of ["bol", "amazon", "ebay", "postnl", "dhl", "dpd"]) {
      expect(html).toContain('href="#' + id + '"');
      expect(html).toContain('id="' + id + '"');
    }
    expect(html.match(/href="#workspace"/g)).toHaveLength(6);
    const home = await (
      await request.get(getLocalizedPath(locale, "/"))
    ).text();
    expect(home.split('id="tools"')[1].split("</section>")[0]).toContain(
      'href="' + getLocalizedPath(locale, "/crop-pdf") + '"',
    );
  }
  await page.goto("/nl/crop-shipping-label");
  await page.locator('a[href="#postnl"]').click();
  await expect(page).toHaveURL(/#postnl$/);
  await page.locator('#postnl a[href="#workspace"]').click();
  await expect(page).toHaveURL(/#workspace$/);
  await fits(page);
  await page.goto("/nl/all-tools");
  for (const [q, slug] of [
    ["witte randen", "crop-pdf"],
    ["PostNL", "crop-shipping-label"],
    ["ChatGPT", "pdf-to-markdown"],
  ]) {
    await page.getByRole("searchbox").fill(q);
    await expect(
      page.locator('a[data-tool-slug="' + slug + '"]'),
    ).toBeVisible();
  }
});

test("the crop example supports resetting a single page without losing other frames", async ({
  page,
}) => {
  await page.goto("/crop-pdf");
  await page.locator("button[data-example]").click();
  await page.locator("[data-trim]").click();
  await expect(
    page.getByRole("button", { name: "Use one manual frame" }),
  ).toBeVisible({ timeout: 20000 });
  await page.getByLabel("Preview page").selectOption("2");
  await page.getByRole("button", { name: "Clear page selection" }).click();
  await page.getByRole("button", { name: "Create file", exact: true }).click();
  const path = await download(
    page,
    page.getByRole("button", { name: "Download file", exact: true }),
  );
  const pdf = await PDFDocument.load(await readFile(path));
  const [a, b, c] = pdf.getPages().map((p) => p.getCropBox());
  expect(a.width).toBeLessThan(440);
  expect(b).toEqual({ x: 0, y: 0, width: 595, height: 842 });
  expect(c.width).toBeGreaterThan(a.width);
  expect(c.width).toBeLessThan(520);
  const check = execFileSync("pdftotext", ["-cropbox", path, "-"], {
    encoding: "utf8",
  });
  expect(check.match(/MyFreePDFEditor/g)).toHaveLength(3);
});

test("a missing Markdown page offers OCR on the same document without losing edits", async ({
  page,
}) => {
  await page.goto("/pdf-to-markdown");
  await page
    .locator("#workspace input[type=file]")
    .setInputFiles("public/examples/mixed-sample.pdf");
  const out = page.locator("#markdown-output");
  await expect(out).toHaveValue(/PDF\s+104/, { timeout: 15000 });
  const reopen = page.getByRole("button", {
    name: "Use OCR on pages without selectable text",
  });
  await out.fill("Local change");
  await expect(reopen).toBeDisabled();
  await page.getByRole("button", { name: "Restore text" }).click();
  await reopen.click();
  await page.getByLabel("Read all pages with OCR").check();
  await page.locator("[data-ocr-retry]").click();
  await expect(page.locator("[data-recognized]")).toContainText("Pages 1, 2.", {
    timeout: 55000,
  });
  await expect(out).toHaveValue(/PDF\s+205/);
});
