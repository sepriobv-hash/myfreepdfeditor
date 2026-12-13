import { checkCancelled, fileBase, openPdf, parsePages, type Job, type Output } from "./core";
import { formatPages } from "./selection";
import type { OcrLanguage } from "./ocr";

type TextOptions = { ocrLanguage?: OcrLanguage; pageLabel?: string };

export async function pdfToText(
  bytes: ArrayBuffer,
  name: string,
  selection: string,
  job: Job,
  options: TextOptions = {},
): Promise<Output> {
  checkCancelled(job.signal);
  const pdf = await openPdf(bytes, options.ocrLanguage ? 20 : 100);
  const entries: { index: number; text: string }[] = [];
  try {
    const pages = parsePages(selection, pdf.numPages);
    for (const [index, pageNumber] of pages.entries()) {
      checkCancelled(job.signal);
      const page = await pdf.getPage(pageNumber + 1);
      const { items } = await page.getTextContent();
      checkCancelled(job.signal);
      const lines = items.flatMap(item => "str" in item ? [item.str, item.hasEOL ? "\n" : ""] : []);
      entries.push({ index: pageNumber, text: lines.join("").replace(/[ \t]+(?=\n|$)/g, "").trim() });
      page.cleanup();
      job.progress(((index + 1) / pages.length) * (options.ocrLanguage ? 20 : 100));
    }
  } finally {
    await pdf.destroy();
  }

  // Never send existing digital text through OCR. Preserve the user's order, even
  // if only non-consecutive pages in the middle of the selection are scans.
  const scans = entries.filter(entry => !entry.text);
  const ocrPages = options.ocrLanguage ? scans.map(entry => entry.index) : [];
  if (options.ocrLanguage && scans.length) {
    checkCancelled(job.signal);
    const { recognizePdf } = await import("./ocr");
    const result = await recognizePdf(bytes, name, options.ocrLanguage, formatPages(ocrPages), {
      signal: job.signal,
      progress: value => job.progress(20 + value * 0.8),
    }, true);
    result.pageTexts.forEach((value, i) => { scans[i].text = value.trim(); });
  }

  checkCancelled(job.signal);
  if (!entries.some(entry => entry.text)) {
    throw new Error(ocrPages.length ? "NO_OCR_TEXT" : "NO_SELECTABLE_TEXT");
  }
  const empty = entries.filter(entry => !entry.text).map(entry => entry.index);
  const text = entries.map(entry => options.pageLabel
    ? `[${options.pageLabel} ${entry.index + 1}]\n${entry.text}`
    : entry.text).join("\n\n").trim() + "\n";
  job.progress(100);
  return {
    blob: new Blob([text], { type: "text/plain;charset=utf-8" }),
    name: `${fileBase(name)}.txt`,
    text,
    ocrPages: formatPages(ocrPages),
    emptyPages: formatPages(empty),
    message: ocrPages.length
      ? "OCR can misread letters and digits. Compare names and numbers with your scan before using the text."
      : empty.length
        ? "Some selected pages have no selectable text. Use scan-to-text if they are scans."
        : undefined,
  };
}

// Export the reviewed text, including OCR corrections. Re-reading the source
// PDF here would lose edits, page selection, labels and image-only content.
export async function reviewedWord(text: string) {
  // Bound the number of XML objects on memory-constrained devices. TXT and
  // clipboard export stay available for larger documents.
  if (text.length > 2_000_000 || /[\u0000-\u0008\u000b-\u001f\ufffe\uffff]/u.test(text)) {
    throw new Error("INVALID_WORD_TEXT");
  }
  const lines = text.split("\n");
  if (lines.length > 30_000 || (text.match(/\t/g)?.length ?? 0) > 50_000) {
    throw new Error("LIMIT");
  }
  const { Document, Paragraph, TextRun, Tab, Packer } = await import("docx");
  const children = lines.map(line => new Paragraph({
    spacing: { after: 0 },
    children: [new TextRun({
      children: line.split("\t").flatMap((part, i) => i ? [new Tab(), part] : [part]),
    })],
  }));
  return Packer.toBlob(new Document({ creator: "", title: "", sections: [{ children }] }));
}
