import type { Box } from "./tasks";

// All coordinates are relative to the original page. Never discard the borders
// at import time. The visitor can still adjust the crop or use the full image.
type Span = { start: number; end: number };
type Region = { x: number; y: number; w: number; h: number };
const lengthOf = (r: Span) => r.end - r.start;
function spans(n: number, active: (i: number) => boolean, gap = 0) {
  const found: Span[] = [];
  for (let i = 0; i < n; i++)
    if (active(i)) {
      const last = found.at(-1);
      if (last && i - last.end <= gap) last.end = i + 1;
      else found.push({ start: i, end: i + 1 });
    }
  return found;
}
function paperBand(profile: Uint32Array, other: number) {
  const n = profile.length;
  const light = spans(
    n,
    (i) => profile[i] > 0.57 * other,
    Math.ceil(n * 0.012),
  ).sort((a, b) => lengthOf(b) - lengthOf(a))[0];
  if (!light || lengthOf(light) < n * 0.14) return { start: 0, end: n };
  return light;
}
function paperArea(rgba: Uint8ClampedArray, w: number, h: number): Region {
  // Find the light document on a dark phone viewer. Use the rows of the
  // document itself when looking for side borders on very tall screens.
  const rows = new Uint32Array(h);
  const light = (i: number) =>
    Math.min(rgba[4 * i], rgba[4 * i + 1], rgba[4 * i + 2]) >= 224;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) if (light(y * w + x)) rows[y]++;
  const row = paperBand(rows, w);
  const cols = new Uint32Array(w);
  for (let y = row.start; y < row.end; y++)
    for (let x = 0; x < w; x++) if (light(y * w + x)) cols[x]++;
  const col = paperBand(cols, lengthOf(row));
  // Move a pixel inside detected phone borders to avoid grey resampling fringes.
  const x = col.start + (col.start > 0 ? 1 : 0),
    y = row.start + (row.start > 0 ? 1 : 0);
  return {
    x,
    y,
    w: col.end - x - (col.end < w ? 1 : 0),
    h: row.end - y - (row.end < h ? 1 : 0),
  };
}

type Stripe = { x: number; y: number; score: number };
function strongestBars(
  ink: Uint8Array,
  w: number,
  h: number,
  vertical: boolean,
): Stripe | undefined {
  // A linear barcode repeats the same thin vertical runs on many adjacent
  // scan lines. Words and instruction blocks can have high contrast too, but
  // their edges change from one row to the next. Check both orientations.
  const width = vertical ? h : w,
    height = vertical ? w : h;
  const step = vertical ? w : 1,
    stride = vertical ? 1 : w;
  const distance = Math.max(5, Math.round(Math.min(w, h) * 0.019));
  let best: Stripe | undefined;
  for (let y = 0; y < height - distance; y += 2) {
    const top = y * stride,
      bottom = (y + distance) * stride;
    let start = 0,
      last = 0,
      edges = 0,
      sum = 0;
    function finish() {
      const span = last - start;
      if (
        edges < 26 ||
        span < Math.min(w, h) * 0.1 ||
        span / edges > width * 0.011
      )
        return;
      // A square QR matrix has few transitions per row and irregular spacing
      // between rows. Favor long 1-D symbols where the lines stay aligned.
      const score = edges * Math.sqrt(span);
      if (!best || score > best.score) {
        const mid = sum / edges,
          center = y + distance / 2;
        best = {
          x: vertical ? center : mid,
          y: vertical ? mid : center,
          score,
        };
      }
    }
    for (let x = 1; x < width; x++) {
      const a = top + x * step,
        b = bottom + x * step;
      if (
        ink[a] === ink[a - step] ||
        ink[a] !== ink[b] ||
        ink[a - step] !== ink[b - step]
      )
        continue;
      if (x - last > Math.max(9, width * 0.028)) {
        finish();
        edges = 0;
        sum = 0;
      }
      if (!edges) start = x;
      last = x;
      edges++;
      sum += x;
    }
    finish();
  }
  return best;
}

// A perforated line, a continuous rule or a clear gutter between two halves.
// Restrict this split to a paired sheet, never to the middle of a single label.
function division(profile: Uint32Array, other: number, anchor: number) {
  const n = profile.length,
    low = Math.floor(n * 0.41),
    high = Math.ceil(n * 0.59);
  if (anchor > n * 0.34 && anchor < n * 0.66) return;
  const candidates = spans(
    n,
    (i) => i >= low && i <= high && profile[i] > 0.14 * other,
  );
  const isolated = candidates.filter((r) => {
    if (lengthOf(r) > n * 0.013) return false;
    const gap = Math.max(2, Math.round(n * 0.006));
    for (let i = 1; i <= gap; i++)
      if (
        profile[r.start - i] > other * 0.065 ||
        profile[r.end - 1 + i] > other * 0.065
      )
        return false;
    return true;
  });
  const both = (i: number) => {
    let a = 0,
      b = 0;
    for (let j = 0; j < n; j++)
      if (profile[j] > other * 0.01) {
        if (j < i - 0.045 * n) a++;
        if (j > i + 0.045 * n) b++;
      }
    return Math.min(a, b) > 0.08 * n;
  };
  if (isolated.length) {
    const rule = anchor < n / 2 ? isolated[0] : isolated[isolated.length - 1];
    if (both(rule.start)) return anchor < n / 2 ? rule.start - 1 : rule.end + 1;
  }
  const gutter = spans(n, (i) => i >= low && i <= high && profile[i] === 0)
    .filter((r) => lengthOf(r) > 0.032 * n && r.start > low && r.end < high)
    .sort((a, b) => lengthOf(b) - lengthOf(a))[0];
  if (gutter && both(n / 2)) return (gutter.start + gutter.end) / 2;
}

export function detectLabel(
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
) {
  const paper = paperArea(pixels, width, height);
  const { x, y, w, h } = paper;
  if (w < 55 || h < 55) return;
  const ink = new Uint8Array(w * h),
    rows = new Uint32Array(h),
    cols = new Uint32Array(w);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const k = ((y + j) * width + x + i) * 4;
      if (
        pixels[k] * 0.299 + pixels[k + 1] * 0.587 + pixels[k + 2] * 0.114 <
        196
      ) {
        ink[j * w + i] = 1;
        cols[i]++;
        rows[j]++;
      }
    }
  const bars = [strongestBars(ink, w, h, false), strongestBars(ink, w, h, true)]
    .filter((a): a is Stripe => !!a)
    .sort((a, b) => b.score - a.score)[0];
  if (!bars) return;
  const normal = (r: Region): Box => ({
    x: r.x / width,
    y: r.y / height,
    w: r.w / width,
    h: r.h / height,
  });
  const result = (
    left: number,
    top: number,
    right: number,
    bottom: number,
  ) => ({
    paper: normal(paper),
    box: normal({ x: x + left, y: y + top, w: right - left, h: bottom - top }),
  });
  // Prefer a complete panel over a dense block of text under a barcode.
  const splitX = w > h * 1.1 ? division(cols, h, bars.x) : undefined;
  if (splitX !== undefined)
    return bars.x < splitX ? result(0, 0, splitX, h) : result(splitX, 0, w, h);
  const splitY = h > w * 1.1 ? division(rows, w, bars.y) : undefined;
  if (splitY !== undefined)
    return bars.y < splitY ? result(0, 0, w, splitY) : result(0, splitY, w, h);
  // Framed labels, e.g. a label in a corner of a larger printout.
  function panel(profile: Uint32Array, anchor: number) {
    return spans(
      profile.length,
      (i) => profile[i] >= 2,
      Math.max(9, Math.round(profile.length * 0.045)),
    ).find((b) => anchor >= b.start && anchor < b.end);
  }
  const col = panel(cols, bars.x),
    row = panel(rows, bars.y);
  if (col && row && lengthOf(col) >= 0.22 * w && lengthOf(row) >= 0.22 * h) {
    const cw = lengthOf(col),
      ch = lengthOf(row);
    // Do not crop to just the barcode or to a narrow strip of address text.
    if (
      Math.min(cw, ch) / Math.max(cw, ch) > 0.4 &&
      Math.max(...cols.slice(col.start, col.end)) > ch * 0.65 &&
      Math.max(...rows.slice(row.start, row.end)) > cw * 0.6
    ) {
      const pad = Math.ceil(Math.max(w, h) * 0.018);
      return result(
        Math.max(0, col.start - pad),
        Math.max(0, row.start - pad),
        Math.min(w, col.end + pad),
        Math.min(h, row.end + pad),
      );
    }
  }
  if (w * h < 0.96 * width * height) return result(0, 0, w, h);
  return;
}
