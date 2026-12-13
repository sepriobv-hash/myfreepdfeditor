import { expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import JSZip from "jszip";
import { captureUsage, test } from "./usage-capture";
import { supportedLocales, getLocalizedPath } from "../../src/lib/localePaths";
import { reviewCopy } from "../../src/lib/textReviewCopy";

async function download(page: Page, name: string) {
  const pending = page.waitForEvent("download");
  await page.getByRole("button", { name, exact: true }).click();
  const file = await pending;
  return { name: file.suggestedFilename(), data: await readFile(await file.path()) };
}

test("all text tools explain the editable result before scripts load", async ({ request }) => {
  for (const locale of supportedLocales) {
    for (const path of ["/pdf-to-text", "/scanned-pdf-to-text"]) {
      const response = await request.get(getLocalizedPath(locale, path));
      expect((await response.text()).split("</main>")[0]).toContain(reviewCopy[locale].hint);
    }
  }
});

test("review selected pages and use corrections in clipboard, TXT and editable Word", async ({ page }) => {
  const events = await captureUsage(page);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", { value: {
      writeText: async (value: string) => Object.assign(window, { copied: value }),
    } });
  });
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto("/pt-BR/pdf-to-text");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await button("Testar com um PDF de exemplo").click();
  await page.getByLabel("Páginas a processar").fill("5,1-2");
  await button("Criar arquivo").click();
  const field = page.getByRole("textbox", { name: "Texto extraído" });
  await expect(field).toBeEditable();
  const original = await field.inputValue();
  await button("Comparar com o PDF").click();
  const select = page.locator("select");
  expect(await select.locator("option").evaluateAll(nodes => nodes.map(n => n.getAttribute("value")))).toEqual(["5", "1", "2"]);
  await expect(page.locator("canvas")).toBeVisible();
  await select.selectOption("2");
  await expect(page.locator("canvas")).toBeVisible();
  const edited = "Revisão 715\t€ 8,25\n\nAção & Zoë <teste> हिंदी";
  await field.fill(edited);
  await button("Copiar texto").click();
  expect(await page.evaluate(() => Reflect.get(window, "copied"))).toBe(edited);
  await expect(page.getByText(`pages-sample.txt · ${Buffer.byteLength(edited)} B`, { exact: true })).toBeVisible();
  const txt = await download(page, "Baixar arquivo");
  expect(txt.data.toString()).toBe(edited);
  const word = await download(page, "Word (.docx)");
  expect(word.name).toBe("pages-sample.docx");
  const zip = await JSZip.loadAsync(word.data);
  const xml = await zip.file("word/document.xml")!.async("string");
  const paragraphs = await page.evaluate(source => {
    const doc = new DOMParser().parseFromString(source, "application/xml");
    return Array.from(doc.getElementsByTagNameNS("*", "p"), p =>
      Array.from(p.getElementsByTagName("*"), n => n.localName === "tab" ? "\t" : n.localName === "t" ? n.textContent : "").join(""));
  }, xml);
  expect(paragraphs.join("\n")).toBe(edited);
  expect((await events()).join("")).not.toMatch(/715|Revisão|Zoë|pages-sample/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  page.once("dialog", dialog => dialog.dismiss());
  await button("Criar arquivo").click();
  await expect(field).toHaveValue(edited);
  await field.fill("   ");
  await expect(button("Baixar arquivo")).toBeDisabled();
  await expect(button("Word (.docx)")).toBeDisabled();
  page.once("dialog", dialog => dialog.accept());
  await button("Restaurar texto original").click();
  await expect(field).toHaveValue(original);
  await page.getByLabel("Páginas a processar").fill("1");
  await expect(field).toHaveCount(0);
  await button("Criar arquivo").click();
  await expect(field).not.toHaveValue(original);
  await expect(field).toBeEditable();
});

test("full-page OCR corrections survive export and a blank scan yields no empty download", async ({ page }) => {
  await page.goto("/scanned-pdf-to-text");
  const file = page.locator("input[type=file]");
  const run = page.getByRole("button", { name: "Create file", exact: true });
  const sample = await page.request.get("/examples/mixed-sample.pdf");
  await file.setInputFiles({ name: "scan.pdf", mimeType: "application/pdf", buffer: await sample.body() });
  await page.getByLabel("Pages to process").fill("2");
  await run.click();
  const text = page.getByRole("textbox", { name: "Recognized text", exact: true });
  await expect(text).toHaveValue(/205/, { timeout: 45000 });
  await text.fill("Invoice 206");
  expect((await download(page, "Download file")).data.toString()).toBe("Invoice 206");
  page.once("dialog", dialog => dialog.accept());
  await page.getByRole("button", { name: "Change file" }).click();
  const { PDFDocument } = await import("pdf-lib");
  const blank = await PDFDocument.create();
  blank.addPage();
  await file.setInputFiles({ name: "empty.pdf", mimeType: "application/pdf", buffer: Buffer.from(await blank.save()) });
  await run.click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText("No text was recognized", { timeout: 45000 });
  await expect(page.getByRole("button", { name: "Download file" })).toHaveCount(0);
});
