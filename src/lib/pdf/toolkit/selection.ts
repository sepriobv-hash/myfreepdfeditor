/** Selection text uses 1-based inclusive ranges. PDF engines use 0-based indexes. */
export type SplitMode = "pages" | "ranges" | "fixed";
export type SplitOptions = { mode: SplitMode; size: string };

export const defaultSplit: SplitOptions = { mode: "pages", size: "2" };

function invalid(): never {
  throw new Error("INVALID_PAGES");
}

function parseRanges(input: string, count: number): number[][] {
  if (!Number.isSafeInteger(count) || count < 1) invalid();
  if (!input.trim()) return [Array.from({ length: count }, (_, i) => i)];

  const seen = new Set<number>();
  return input.split(",").map(part => {
    const match = part.trim().match(/^(\d+)(?:\s*[-–—]\s*(\d+))?$/);
    if (!match) invalid();
    const first = Number(match[1]);
    const last = Number(match[2] ?? match[1]);
    if (first < 1 || last > count || last < first) invalid();
    const range: number[] = [];
    for (let i = first; i <= last; i++) {
      if (seen.has(i)) invalid();
      seen.add(i);
      range.push(i - 1);
    }
    return range;
  });
}

export function parsePages(input: string, count: number): number[] {
  return parseRanges(input, count).flat();
}

/** The live preview and the export must agree on every page and file boundary. */
export function planSplit(input: string, count: number, options: SplitOptions): number[][] {
  if (options.mode === "ranges" && !input.trim()) throw new Error("MISSING_RANGES");
  const ranges = parseRanges(input, count);
  if (options.mode === "ranges") return ranges;
  const pages = ranges.flat();
  if (options.mode === "pages") return pages.map(page => [page]);

  const size = Number(options.size);
  if (!/^\d+$/.test(options.size) || size < 1 || size > count) throw new Error("INVALID_SIZE");
  const groups: number[][] = [];
  for (let i = 0; i < pages.length; i += size) groups.push(pages.slice(i, i + size));
  return groups;
}

/** Preserve the entered order, compacting only adjacent ascending page numbers. */
export function formatPages(pages: number[]): string {
  const ranges: string[] = [];
  for (let i = 0; i < pages.length; i++) {
    const start = pages[i];
    while (i + 1 < pages.length && pages[i + 1] === pages[i] + 1) i++;
    ranges.push(start === pages[i] ? String(start + 1) : `${start + 1}-${pages[i] + 1}`);
  }
  return ranges.join(", ");
}

export function selectionError(error: unknown): string {
  if (error instanceof Error && error.message === "MISSING_RANGES")
    return "Enter one range per PDF, separated by commas.";
  if (error instanceof Error && error.message === "INVALID_SIZE")
    return "Enter a whole number from 1 to the page count.";
  return "Enter valid page numbers, for example 1-3, 5. Pages cannot be repeated.";
}
