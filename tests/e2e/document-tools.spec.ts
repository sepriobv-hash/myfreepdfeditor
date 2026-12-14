import { test, captureUsage } from "./usage-capture";
import { expect, type Page } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { PDFDocument, degrees, rgb } from "pdf-lib";
import sharp from "sharp";
import { taskSlugs, type Task } from "../../src/lib/documents/tasks";
import { getLocalizedPath, supportedLocales } from "../../src/lib/localePaths";
import { copy } from "../../src/lib/documents/copy";
import { labels } from "../../src/lib/documents/labels";

async function practice(page: Page, task: Task, prefix = "") {
  await page.goto(prefix + "/" + taskSlugs[task]);
  await page.locator("button[data-example]").click();
  await expect(page.locator("[data-export]")).toBeVisible({ timeout: 25000 });
}
async function result(page: Page) {
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    page.locator("[data-export]").click(),
  ]);
  expect(await file.failure()).toBeNull();
  return (await file.path())!;
}
const text = (path: string) =>
  execFileSync("pdftotext", ["-layout", path, "-"], { encoding: "utf8" });
const info = (path: string) =>
  execFileSync("pdfinfo", [path], { encoding: "utf8" });
async function pixels(path: string) {
  const png = execFileSync(
    "pdftoppm",
    ["-singlefile", "-scale-to", "500", "-png", path],
    { maxBuffer: 3000000 },
  );
  return sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
}
test("blank backs require review and a faint mark is kept", async ({
  page,
}) => {
  await practice(page, "blank", "/nl");
  const panel = page.locator("#workspace");
  await expect(panel.getByText("Goed bekijken", { exact: true })).toHaveCount(
    1,
  );
  await expect(panel.locator("[data-export]")).toBeDisabled();
  await panel.locator("[data-select-empty]").click();
  await expect(panel.locator("[data-excluded=true]")).toHaveCount(1);
  await expect(panel.locator("[data-export]")).toBeDisabled();
  await panel.locator("[data-confirm]").check();
  const path = await result(page);
  expect(info(path)).toMatch(/Pages:\s+3/);
  expect(text(path)).toMatch(/PDF\s*\/\s*01[\s\S]+PDF\s*\/\s*03/);
  await panel.locator("[data-excluded=false] input").first().check();
  await expect(panel.locator("[data-confirm]")).not.toBeChecked();
  for (let i = 0; i < 2; i++)
    await panel.locator("[data-excluded=false] input").first().check();
  await expect(panel.locator("[data-export]")).toBeDisabled();
});
test("resize exports equal A4 pages with readable vector text", async ({
  page,
}) => {
  await practice(page, "resize");
  await page.locator("#workspace select").nth(1).selectOption("8");
  const path = await result(page);
  const sizes = execFileSync("pdfinfo", ["-f", "1", "-l", "3", path], {
    encoding: "utf8",
  });
  expect(sizes.match(/595\.2\d* x 841\.8\d*/g)).toHaveLength(3);
  expect(text(path)).toMatch(/Letter[\s\S]+A4[\s\S]+A5/);
});
test("rotated source with an offset crop box stays visible and in bounds", async ({
  page,
}) => {
  const d = await PDFDocument.create();
  for (const angle of [90, 180, 270, 0]) {
    const p = d.addPage([600, 800]);
    p.setCropBox(35, 90, 500, 680);
    p.setRotation(degrees(angle));
    p.drawText("TEST" + angle, { x: 65, y: 130, size: 27 });
    p.drawText("EDGE" + angle, { x: 382, y: 721, size: 23 });
  }
  await page.goto("/resize-pdf-pages");
  await page.locator("#workspace input[type=file]").setInputFiles({
    name: "angles.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from(await d.save()),
  });
  await page.locator("#workspace select").first().selectOption("Letter");
  const output = await result(page);
  expect(info(output)).toMatch(/612 x 792/);
  const words = text(output).replace(/\s/g, "");
  for (const n of [90, 180, 270, 0]) {
    expect(words).toContain("TEST" + n);
    expect(words).toContain("EDGE" + n);
  }
});
test("label export crops the receipt, renders the bars and matches the roll", async ({
  page,
}) => {
  await practice(page, "label", "/nl");
  const panel = page.locator("#workspace");
  await expect(panel.locator("select").first()).toHaveValue("100 × 150 mm");
  await panel.getByRole("button", { name: labels.nl.same }).click();
  await panel.locator("[data-excluded] input").last().check();
  await panel.getByRole("button", { name: "Pagina 1", exact: true }).click();
  const path = await result(page);
  expect(info(path)).toMatch(/Pages:\s+1/);
  expect(info(path)).toMatch(/283\.46\d* x 425\.19\d*/);
  expect(text(path).trim()).toBe("");
  const { data, info: meta } = await pixels(path);
  let black = 0,
    red = 0;
  for (let i = 0; i < data.length; i += meta.channels) {
    if (data[i] < 80) black++;
    if (data[i] - data[i + 1] > 60) red++;
  }
  expect(black).toBeGreaterThan(5000);
  expect(red).toBeLessThan(12);
  await panel.locator("select").first().selectOption("4 × 6 in");
  await panel.getByRole("button", { name: /Draaien/ }).click();
  const rotated = await result(page);
  expect(info(rotated)).toMatch(/288 x 432/);
  expect(
    (await pixels(rotated)).data.filter((c) => c < 80).length,
  ).toBeGreaterThan(2000);
});
test("localized comparison downloads both changes without reporting private contents", async ({
  page,
}) => {
  const events = await captureUsage(page);
  await practice(page, "compare", "/pt-BR");
  const panel = page.locator("#workspace");
  await expect(panel.locator("del")).toHaveText(["120", "3"]);
  await expect(panel.locator("ins")).toHaveText(["145", "5"]);
  const report = await readFile(await result(page), "utf8");
  expect(report).toContain("Valor");
  expect(report).toContain("− 120");
  expect(report).toContain("+ 145");
  const bodies = await events();
  expect(bodies.some((b) => b.includes('"source":"sample"'))).toBeTruthy();
  expect(bodies.join("")).not.toMatch(/Orçamento|Valor|sample\.pdf|DEMO/);
});
test("two separate picks, identical text and OCR recovery", async ({
  page,
}) => {
  await page.goto("/compare-pdf");
  const input = page.locator("#workspace input[type=file]");
  await input.setInputFiles("public/examples/en-old-sample.pdf");
  await expect(page.locator("#workspace")).toContainText("en-old-sample.pdf");
  await input.setInputFiles("public/examples/en-old-sample.pdf");
  await expect(page.getByText(labels.en.equal, { exact: true })).toBeVisible();
  await page.goto("/pdf-to-markdown");
  const pdf = await PDFDocument.create();
  pdf.addPage().drawRectangle({
    x: 10,
    y: 10,
    width: 100,
    height: 100,
    color: rgb(1, 0, 0),
  });
  await input.setInputFiles({
    name: "drawing.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from(await pdf.save()),
  });
  await expect(page.locator("#workspace [role=alert] a")).toHaveAttribute(
    "href",
    "/scanned-pdf-to-text",
  );
  await expect(page.locator("[data-export]")).toHaveCount(0);
  await input.setInputFiles("public/examples/nl-notes-sample.pdf");
  await expect(page.locator("textarea")).toHaveValue(/Controle/);
});
test("Markdown preserves lists and tables, strips repeated headers and exports edits", async ({
  page,
}) => {
  await practice(page, "markdown", "/de");
  const input = page.locator("#workspace textarea");
  await expect(input).toHaveValue(/DEMO/);
  const strip = page.locator("#workspace input[type=checkbox]");
  await strip.check();
  const value = await input.inputValue();
  expect(value).not.toContain("DEMO");
  expect(value).toContain("# Prüfung 1");
  expect(value).toContain("- Liefertermin bestätigen");
  expect(value).toContain("| Artikel | Preis |");
  expect(value).toContain("| --- | --- |");
  await input.fill(value + "\n\n## Ergänzung");
  await expect(strip).toBeDisabled();
  expect(await readFile(await result(page), "utf8")).toContain("## Ergänzung");
  await page.getByRole("button", { name: labels.de.restore }).click();
  await expect(input).toHaveValue(value);
});
test("all editions offer five localized examples with contextual links and matching headings", async ({
  request,
}) => {
  for (const locale of supportedLocales) {
    const path = (slug: string) => getLocalizedPath(locale, "/" + slug);
    const html = await (await request.get(path(""))).text();
    const section = html.split('id="examples"')[1].split("</section>")[0];
    for (const [task, slug] of Object.entries(taskSlugs)) {
      const local = copy[locale][task as Task];
      expect(section).toContain('href="' + path(slug) + '"');
      expect(section).toContain(local.useCase);
      const body = await (await request.get(path(slug))).text();
      expect(body).toContain(local.title);
      expect(body).toContain(local.useCase);
      for (const name of Object.values(taskSlugs))
        expect(body).toContain('href="' + path(name) + '"');
    }
  }
});

test("scan review protects small numbers and enlarges specks without preselection", async ({
  page,
}) => {
  const d = await PDFDocument.create();
  d.addPage([600, 800]).drawText("1", { x: 288, y: 12, size: 7 });
  d.addPage([600, 800]).drawCircle({
    x: 567,
    y: 456,
    size: 1.75,
    color: rgb(0.9, 0.9, 0.9),
  });
  d.addPage([600, 800]);
  await page.goto("/remove-blank-pdf-pages");
  await page.locator("#workspace input[type=file]").setInputFiles({
    name: "marks.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from(await d.save()),
  });
  await expect(page.locator("[data-excluded=true]")).toHaveCount(0);
  await page.getByRole("button", { name: "Check closely (1)" }).click();
  await expect(page.getByText(/Enlarged detail/)).toBeVisible();
  await page.locator("[data-select-empty]").click();
  await expect(page.locator("[data-excluded=true]")).toHaveCount(1);
  await expect(page.locator("[data-excluded=true] button")).toHaveAttribute(
    "aria-label",
    "Page 3",
  );
});
test("added paragraphs do not shift unrelated text, mixed scans are flagged", async ({
  page,
}) => {
  async function file(revised: boolean) {
    const d = await PDFDocument.create();
    const p = d.addPage();
    p.drawText("Keep this paragraph.", { x: 70, y: 720 });
    if (revised) p.drawText("New charge applies.", { x: 70, y: 640 });
    d.addPage();
    d.addPage().drawText("The final amount stays the same.", { x: 70, y: 720 });
    return {
      name: revised ? "revision.pdf" : "first.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from(await d.save()),
    };
  }
  await page.goto("/compare-pdf");
  await page
    .locator("#workspace input[type=file]")
    .setInputFiles([await file(false), await file(true)]);
  await expect(page.locator("#workspace ins")).toHaveText(
    "New charge applies.",
  );
  await expect(page.locator("#workspace del")).toHaveCount(0);
  await expect(
    page.locator("#workspace a[href='/scanned-pdf-to-text']"),
  ).toHaveCount(2);
});
test("Markdown source preview turns pages and the strip option is reversible", async ({
  page,
}) => {
  await practice(page, "markdown");
  const panel = page.locator("#workspace");
  await expect(panel.locator("canvas")).toBeVisible();
  await expect(panel.locator("select")).toHaveValue("1");
  await panel.getByRole("button", { name: "Next page" }).click();
  await expect(panel.locator("select")).toHaveValue("2");
  const text = panel.locator("textarea");
  await panel.locator("details summary").click();
  await expect(panel.locator("mark").first()).toHaveText("DEMO / 104");
  await panel.locator("input[type=checkbox]").check();
  await expect(text).not.toHaveValue(/DEMO/);
  await panel.locator("input[type=checkbox]").uncheck();
  await expect(text).toHaveValue(/DEMO/);
});
test("changing a label frame with the keyboard updates the preview and can be reset", async ({
  page,
}) => {
  await practice(page, "label");
  const range = page.locator("#workspace input[type=range]").first();
  const previous = Number(await range.inputValue());
  await range.press("ArrowRight");
  await expect(range).toHaveValue(String(previous + 1));
  await page.getByRole("button", { name: labels.en.full }).click();
  await expect(range).toHaveValue("0");
  await page.locator("#workspace select").first().selectOption("A6");
  expect(info(await result(page))).toMatch(/297\.63\d* x 419\.52\d*/);
});
