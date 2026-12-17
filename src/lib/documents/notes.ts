// Split by paragraph or line where possible, and never split a surrogate pair.
// The parts reassemble exactly, including whitespace and user corrections.
export function noteParts(value: string, limit = 6000) {
  const parts: string[] = [];
  let start = 0;
  while (value.length - start > limit) {
    const cap = start + limit;
    let end = cap;
    for (const separator of ["\n\n", "\n", " "]) {
      const split = value.lastIndexOf(separator, cap - separator.length);
      if (split > start + limit * 0.5) {
        end = split + separator.length;
        break;
      }
    }
    if (/[\uD800-\uDBFF]/.test(value[end - 1])) end--;
    parts.push(value.slice(start, end));
    start = end;
  }
  if (start < value.length) parts.push(value.slice(start));
  return parts;
}

// Render only table cells, as text. Never interpret HTML or external assets
// embedded in a document or in the visitor's edits.
export function noteTables(value: string) {
  const tables: string[][][] = [];
  let active: string[][] = [];
  function flush() {
    if (active.length >= 3 && active[1].every((c) => /^:?-{3,}:?$/.test(c)))
      tables.push([active[0], ...active.slice(2)]);
    active = [];
  }
  for (const row of value.split("\n")) {
    const trimmed = row.trim();
    if (
      trimmed.length < 3 ||
      !trimmed.startsWith("|") ||
      !trimmed.endsWith("|")
    ) {
      flush();
      continue;
    }
    const cells = trimmed
      .slice(1, -1)
      .split(/(?<!\\)\|/)
      .map((x) => x.trim().replace(/\\([\\|_*])/g, "$1"));
    if ((active[0] && active[0].length !== cells.length) || cells.length > 12)
      flush();
    if (cells.length <= 12) active.push(cells);
  }
  flush();
  return tables;
}
