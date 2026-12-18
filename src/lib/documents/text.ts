import type { PDFPageProxy } from "pdfjs-dist";
import { diffArrays } from "diff";
import {
  checkCancelled,
  openPdf,
  pdfBytes,
  type Job,
  type Rect,
} from "../pdf/toolkit/core";

type Line = {
  text: string;
  size: number;
  y: number;
  cells: string[];
  edge?: boolean;
  area?: Rect;
  recognized?: boolean;
};
export type DocumentText = Line[][];
type Fragment = {
  text: string;
  size: number;
  x: number;
  y: number;
  width: number;
};

async function readLines(page: PDFPageProxy) {
  const viewport = page.getViewport({ scale: 1, rotation: 0 });
  const visible = page.getViewport({ scale: 1 });
  const { items } = await page.getTextContent();
  const rows: Fragment[][] = [];
  // Keep content-stream order across columns. Merge runs on a shared baseline.
  for (const item of items) {
    if (!("str" in item) || !item.str.trim()) continue;
    const [, , c, d, e, f] = item.transform;
    const size = Math.max(1, Math.hypot(c, d));
    const [x, y] = viewport.convertToViewportPoint(e, f);
    const part = {
      text: item.str.trim().normalize("NFC"),
      size,
      x,
      y,
      width: item.width,
    };
    const row = rows.at(-1);
    if (row && Math.abs(y - row[0].y) < size * 0.28) row.push(part);
    else rows.push([part]);
  }
  return rows.map((row) => {
    row.sort((a, b) => a.x - b.x);
    const cells: string[] = [];
    let end = -Infinity;
    for (const f of row) {
      const gap = f.x - end;
      if (gap > f.size * 1.6) cells.push(f.text);
      else cells[cells.length - 1] += (gap > f.size * 0.1 ? " " : "") + f.text;
      end = f.x + f.width;
    }
    const size = row.reduce((max, f) => Math.max(max, f.size), 0);
    // Keep an approximate line box in the displayed orientation. The text
    // diff below identifies individual changed words even in a long line.
    const corners = [
      viewport.convertToPdfPoint(row[0].x, row[0].y - size),
      viewport.convertToPdfPoint(end, row[0].y + size * 0.3),
    ].map(([x, y]) => visible.convertToViewportPoint(x, y));
    const [[x1, y1], [x2, y2]] = corners;
    const area = {
      x: Math.min(x1, x2) / visible.width,
      y: Math.min(y1, y2) / visible.height,
      width: Math.abs(x2 - x1) / visible.width,
      height: Math.abs(y2 - y1) / visible.height,
    };
    return {
      area,
      text: cells.join(" "),
      cells,
      y: row[0].y / viewport.height,
      size,
    };
  });
}

function edgeKey(line: Line, page: number, total: number) {
  // Do not collapse dates or changing totals in running headers.
  if (line.y > 0.12 && line.y < 0.88) return "";
  const numberOnly =
    line.text === String(page) ||
    line.text.replace(/\s/g, "") === page + "/" + total;
  return (line.y <= 0.12 ? "top:" : "bottom:") + (numberOnly ? "#" : line.text);
}
export type ScanOptions = {
  language: import("../pdf/toolkit/ocr").OcrLanguage;
  all: boolean;
};
export async function readDocument(file: File, job: Job, scan?: ScanOptions) {
  const bytes = await pdfBytes(file);
  const doc = await openPdf(bytes, scan ? 20 : 100);
  let length = 0;
  const pages: DocumentText = [];
  const seen = new Map<string, number>();
  try {
    for (let i = 1; i <= doc.numPages; i++) {
      checkCancelled(job.signal);
      const page = await doc.getPage(i);
      const lines = scan?.all ? [] : await readLines(page);
      page.cleanup();
      length += lines.reduce((n, l) => n + l.text.length, 0);
      if (length > 500000) throw new Error("LIMIT");
      pages.push(lines);
      job.progress(Math.round(((scan ? 15 : 100) * i) / doc.numPages));
    }
  } finally {
    await doc.destroy();
  }
  const missing = pages.flatMap((lines, i) => (lines.length ? [] : [i]));
  if (scan && missing.length) {
    checkCancelled(job.signal);
    const { recognizePdf } = await import("../pdf/toolkit/ocr");
    const { readScanLines } = await import("./scanLines");
    const { pageTexts } = await recognizePdf(
      bytes,
      file.name,
      scan.language,
      missing.map((i) => i + 1).join(","),
      {
        signal: job.signal,
        progress: (n) => job.progress(Math.round(15 + n * 0.85)),
      },
      true,
      (i, blocks, w, h) => {
        pages[i] = readScanLines(blocks, w, h);
      },
    );
    checkCancelled(job.signal);
    for (const [n, index] of missing.entries()) {
      if (!pages[index].length) {
        const lines = pageTexts[n]
          .split(/\n/)
          .map((x) => x.trim())
          .filter(Boolean);
        pages[index] = lines.map((text, i) => ({
          text,
          cells: [text],
          y: (i + 1) / (lines.length + 1),
          size: 12,
          recognized: true,
        }));
      }
      length += pages[index].reduce((sum, line) => sum + line.text.length, 0);
      if (length > 500000) throw new Error("LIMIT");
    }
  }
  if (!length) throw new Error(scan ? "NO_OCR_TEXT" : "NO_SELECTABLE_TEXT");
  for (const [i, lines] of pages.entries()) {
    for (const key of new Set(
      lines.map((l) => edgeKey(l, i + 1, pages.length)),
    ))
      if (key) seen.set(key, (seen.get(key) ?? 0) + 1);
  }
  job.progress(100);
  for (const [n, lines] of pages.entries())
    for (const l of lines) {
      l.edge =
        (seen.get(edgeKey(l, n + 1, pages.length)) ?? 0) >=
        Math.max(2, Math.ceil(pages.length * 0.6));
    }
  return pages;
}

const escape = (s: string) =>
  s
    .replace(/\\/g, "\\\\")
    .replace(/([*_`\[\]|])/g, "\\$1")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/^([#>+-])(?=\s)/, "\\$1");

export type NoteMode = "md" | "ai" | "obsidian";
export function markdown(
  pages: DocumentText,
  strip: boolean,
  mode: NoteMode = "md",
  tables = true,
  pageLabel = "",
) {
  const sizes = new Map<number, number>();
  for (const lines of pages)
    for (const line of lines) {
      if (line.edge) continue;
      const k = Math.round(line.size);
      sizes.set(k, (sizes.get(k) || 0) + Math.min(120, line.text.length));
    }
  const body =
    [...sizes.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0]?.[0] ??
    12;
  const headings = [...sizes.keys()]
    .filter((k) => k >= body * 1.18)
    .sort((a, b) => b - a);
  const links: string[] = [];
  const bodyText = pages
    .map((lines, pageIndex) => {
      const rows = lines.filter((line) => !(strip && line.edge));
      if (!rows.length) return "";
      const result: string[] = [];
      if (mode !== "md") {
        const heading = pageLabel + " " + (pageIndex + 1);
        result.push("## " + heading, "");
        if (mode === "obsidian")
          links.push("[[#" + heading + "|" + (pageIndex + 1) + "]]");
      }
      for (let i = 0; i < rows.length; i++) {
        const { text, size, cells } = rows[i];
        if (
          tables &&
          cells.length >= 2 &&
          cells.length <= 12 &&
          rows[i + 1]?.cells.length === cells.length
        ) {
          result.push(
            "",
            "| " + cells.map(escape).join(" | ") + " |",
            "| " + cells.map(() => "---").join(" | ") + " |",
          );
          while (rows[i + 1]?.cells.length === cells.length)
            result.push("| " + rows[++i].cells.map(escape).join(" | ") + " |");
          result.push("");
          continue;
        }
        const depth = headings.indexOf(Math.round(size));
        const bullet = text.match(/^([•●▪◦‣*–-]|\d{1,4}[.)])\s+(.+)/u);
        if (bullet)
          result.push(
            (/^\d/.test(bullet[1]) ? bullet[1] : "-") + " " + escape(bullet[2]),
          );
        else if (depth >= 0 && text.length < 140)
          result.push(
            "",
            "#".repeat(Math.min(5, depth + (mode === "md" ? 1 : 3))) +
              " " +
              escape(text),
            "",
          );
        else {
          if (i && rows[i - 1].y + 0.031 < rows[i].y) result.push("");
          result.push(
            !tables && cells.length > 1
              ? cells.map(escape).join(" \t ")
              : escape(text),
          );
        }
      }
      if (mode === "obsidian") result.push("", "^pdf-" + (pageIndex + 1));
      return result
        .join("\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
    })
    .filter(Boolean)
    .join(mode === "ai" ? "\n\n---\n\n" : "\n\n");
  return links.length
    ? pageLabel + " · " + links.join(" · ") + "\n\n" + bodyText
    : bodyText;
}

type Token = { value: string; page: number; area?: Rect };
export type Difference = {
  left: string;
  right: string;
  from: number;
  to: number;
  olderAreas: { page: number; rect: Rect }[];
  newerAreas: { page: number; rect: Rect }[];
  before: string;
  after: string;
};
function tokens(doc: DocumentText, strip: boolean) {
  const result: Token[] = [];
  doc.forEach((lines, i) => {
    for (const line of lines) {
      if (strip && line.edge) continue;
      for (const value of line.text.split(/\s+/u)) {
        result.push({ value, page: i + 1, area: line.area });
        if (result.length > 60000) throw new Error("LIMIT");
      }
    }
  });
  return result;
}
function regions(tokens: Token[]) {
  return tokens.flatMap(({ page, area }, index) =>
    area && area !== tokens[index - 1]?.area ? [{ page, rect: area }] : [],
  );
}
const join = (list: Token[]) => list.map((t) => t.value).join(" ");
export function compare(
  first: DocumentText,
  second: DocumentText,
  strip: boolean,
): Difference[] {
  const old = tokens(first, strip),
    next = tokens(second, strip);
  if (!old.length || !next.length) throw new Error("NO_SELECTABLE_TEXT");
  const changes = diffArrays(
    old.map((t) => t.value),
    next.map((t) => t.value),
    { maxEditLength: 2500, timeout: 1400 },
  );
  if (!changes) throw new Error("LIMIT");
  let a = 0,
    b = 0;
  const out: Difference[] = [];
  for (let i = 0; i < changes.length;) {
    const piece = changes[i];
    if (!piece.added && !piece.removed) {
      a += piece.count;
      b += piece.count;
      i++;
      continue;
    }
    const start = a,
      other = b;
    const context = Math.min(6, changes[i - 1]?.count ?? 0);
    while (changes[i]?.added || changes[i]?.removed) {
      if (changes[i].removed) a += changes[i].count;
      else b += changes[i].count;
      i++;
    }
    out.push({
      olderAreas: regions(old.slice(start, a)),
      newerAreas: regions(next.slice(other, b)),
      left: join(old.slice(start, a)),
      right: join(next.slice(other, b)),
      from: old[Math.min(start, old.length - 1)].page,
      to: next[Math.min(other, next.length - 1)].page,
      before: join(old.slice(start - context, start)),
      after: join(old.slice(a, a + Math.min(6, changes[i]?.count ?? 0))),
    });
  }
  return out;
}
