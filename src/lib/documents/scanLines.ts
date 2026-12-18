import type { Block, Word } from "tesseract.js";
import type { DocumentText } from "./text";

// OCR can split a table into column blocks. Recover horizontal runs before
// inferring cells. No OCR objects or bitmaps are stored in the editor.
export function readScanLines(
  blocks: Block[],
  width: number,
  height: number,
): DocumentText[number] {
  const words = blocks
    .flatMap((b) =>
      b.paragraphs.flatMap((p) => p.lines.flatMap((l) => l.words)),
    )
    .filter((w) => w.text.trim())
    .sort((a, b) => a.bbox.y0 - b.bbox.y0);
  const rows: { mid: number; size: number; words: Word[] }[] = [];
  for (const word of words) {
    const { y0, y1 } = word.bbox;
    const mid = (y0 + y1) / 2;
    const size = Math.max(1, y1 - y0);
    const last = rows.at(-1);
    if (last && Math.abs(mid - last.mid) < 0.5 * Math.max(size, last.size)) {
      last.mid += (mid - last.mid) / (last.words.length + 1);
      last.words.push(word);
      last.size = Math.max(last.size, size);
    } else rows.push({ mid, size, words: [word] });
  }
  return rows.map((row) => {
    const cells: string[] = [];
    let end = -Infinity;
    for (const { text, bbox } of row.words.sort(
      (a, b) => a.bbox.x0 - b.bbox.x0,
    )) {
      if (bbox.x0 - end > Math.max(row.size * 1.5, width * 0.018))
        cells.push(text.trim());
      else cells[cells.length - 1] += " " + text.trim();
      end = bbox.x1;
    }
    return {
      text: cells.join(" "),
      cells,
      size: row.size * 0.6,
      y: row.mid / height,
      recognized: true,
    };
  });
}
