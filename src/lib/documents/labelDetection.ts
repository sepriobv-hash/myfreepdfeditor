import type { Box, LabelMatch } from "./tasks";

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
  // A separator or an address bar can span the whole page. If both edges
  // are already white, keep all content, including text above the bar.
  if (profile[0] > other * 0.66 && profile[n - 1] > other * 0.66)
    return { start: 0, end: n };
  const light = spans(
    n,
    (i) => profile[i] > 0.4 * other,
    Math.ceil(n * 0.012),
  ).sort((a, b) => lengthOf(b) - lengthOf(a))[0];
  if (!light || lengthOf(light) < n * 0.14) return { start: 0, end: n };
  return light;
}
function sheets(rgba: Uint8ClampedArray, w: number, h: number): Region[] {
  // A phone can show the bottom of the previous PDF page, a black gutter,
  // then the current page. Cut only at dark runs that reach both screen edges.
  const rows = new Uint32Array(h);
  const dark = new Uint32Array(h);
  const light = (i: number) =>
    Math.min(rgba[4 * i], rgba[4 * i + 1], rgba[4 * i + 2]) >= 224;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (light(i)) rows[y]++;
      else if (Math.max(rgba[4 * i], rgba[4 * i + 1], rgba[4 * i + 2]) < 88)
        dark[y]++;
    }
  const separators = spans(h, (y) => dark[y] >= w * 0.992).filter(
    (r) => lengthOf(r) >= Math.max(2, h * 0.002),
  );
  const result: Region[] = [];
  let start = 0;
  for (const band of [...separators, { start: h, end: h }]) {
    const limit = band.start;
    const origin = start;
    start = band.end;
    if (limit - origin < Math.max(50, h * 0.095)) continue;
    const range = paperBand(rows.subarray(origin, limit), w);
    const top = origin + range.start,
      bottom = origin + range.end;
    const cols = new Uint32Array(w);
    for (let j = top; j < bottom; j++)
      for (let i = 0; i < w; i++) if (light(j * w + i)) cols[i]++;
    const col = paperBand(cols, bottom - top);
    const x = col.start + Number(col.start > 0),
      y = top + Number(top > 0);
    const width = col.end - x - Number(col.end < w),
      height = bottom - y - Number(bottom < h);
    if (width >= 55 && height >= 55) result.push({ x, y, w: width, h: height });
  }
  return result;
}

type Stripe = {
  x: number;
  y: number;
  score: number;
  vertical: boolean;
  start: number;
  end: number;
};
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
  const distance = Math.max(5, Math.round(Math.min(w, h) * 0.036));
  let best: Stripe | undefined;
  for (let y = 0; y < height - distance; y += 2) {
    const top = y * stride,
      bottom = (y + distance) * stride,
      third = Math.round(distance / 3) * stride;
    let start = 0,
      last = 0,
      edges = 0,
      sum = 0;
    function finish() {
      const span = last - start;
      if (
        edges < 22 ||
        span < Math.min(w, h) * 0.1 ||
        span / edges > Math.max(4, width * 0.014)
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
          vertical,
          start,
          end: last,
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
        ink[a - step] !== ink[b - step] ||
        ink[a + third] !== ink[a] ||
        ink[a + third - step] !== ink[a - step] ||
        ink[b - third] !== ink[a] ||
        ink[b - third - step] !== ink[a - step]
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

// Three nested QR finder squares. Only locate their common panel. No payload,
// tracking number or address is read. Cross-check both axes to reject type.
function qrCenter(ink: Uint8Array, w: number, h: number) {
  const points: { x: number; y: number; size: number; hits: number }[] = [];
  function finder(i: number, stride: number, lo: number, hi: number) {
    let a = 0,
      b = 0,
      c = 0,
      d = 0,
      e = 0,
      f = 0;
    while (a < lo && ink[i - a * stride]) a++;
    while (b < hi && ink[i + b * stride]) b++;
    const unit = (a + b - 1) / 3;
    if (unit < 0.8 || unit > Math.min(w, h) / 14) return;
    while (a + c < lo && !ink[i - (a + c) * stride]) c++;
    while (b + d < hi && !ink[i + (b + d) * stride]) d++;
    while (a + c + e < lo && ink[i - (a + c + e) * stride]) e++;
    while (b + d + f < hi && ink[i + (b + d + f) * stride]) f++;
    if (
      [c, d, e, f].every(
        (v) => v > 0 && Math.abs(v - unit) <= 0.52 * unit + 0.35,
      )
    )
      return unit;
  }
  for (let y = 1; y < h - 1; y += 2) {
    const k = y * w;
    for (let x = 1; x < w - 1; x++) {
      if (!ink[k + x] || ink[k + x - 1]) continue;
      const left = x;
      while (x < w && ink[k + x]) x++;
      if (x - left < 3 || x - left > Math.min(w, h) * 0.2) continue;
      const cx = (left + x) >> 1;
      const size = finder(k + cx, 1, cx + 1, w - cx);
      if (!size) continue;
      const v = finder(k + cx, w, y + 1, h - y);
      if (!v || Math.abs(size - v) > 0.5 * size) continue;
      const p = points.find(
        (p) => Math.abs(p.x - cx) < size * 2 && Math.abs(p.y - y) < size * 3.5,
      );
      if (p) {
        p.hits++;
        p.y += (y - p.y) / p.hits;
      } else if (points.length < 45) points.push({ x: cx, y, size, hits: 1 });
    }
  }
  for (const a of points) {
    const peers = points.filter(
      (p) => Math.abs(a.size - p.size) < a.size * 0.5,
    );
    for (const b of peers) {
      const dx = Math.abs(b.x - a.x);
      if (Math.abs(b.y - a.y) > a.size * 2 || dx < 11 * a.size) continue;
      const c = peers.find(
        (p) =>
          Math.abs(p.x - a.x) < a.size * 2 &&
          Math.abs(Math.abs(p.y - a.y) - dx) < 0.12 * dx,
      );
      if (c) return { x: (b.x + a.x) / 2, y: (c.y + a.y) / 2 };
    }
  }
}
type Point = { x: number; y: number };
type Analysis = {
  region: Region;
  rows: Uint32Array;
  cols: Uint32Array;
  bars?: Stripe;
  qr?: Point;
};

function analyze(
  pixels: Uint8ClampedArray,
  width: number,
  region: Region,
): Analysis {
  const { x, y, w, h } = region;
  const ink = new Uint8Array(w * h),
    symbol = new Uint8Array(w * h),
    rows = new Uint32Array(h),
    cols = new Uint32Array(w);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const k = ((y + j) * width + x + i) * 4;
      const gray =
        pixels[k] * 0.299 + pixels[k + 1] * 0.587 + pixels[k + 2] * 0.114;
      if (gray < 143) symbol[j * w + i] = 1;
      if (gray < 196) {
        ink[j * w + i] = 1;
        cols[i]++;
        rows[j]++;
      }
    }
  const bars = [
    strongestBars(symbol, w, h, false),
    strongestBars(symbol, w, h, true),
  ]
    .filter((a): a is Stripe => !!a)
    .sort((a, b) => b.score - a.score)[0];
  return {
    region,
    rows,
    cols,
    bars,
    qr: bars ? undefined : qrCenter(ink, w, h),
  };
}

// Distinguish a fold rule (often followed immediately by fine print) from
// internal borders in an address table. Give paired dashed cut lines a margin.
function divider(profile: Uint32Array, other: number, anchor: number) {
  const n = profile.length,
    low = Math.floor(n * 0.28),
    high = Math.ceil(n * 0.72);
  if (n < 135) return;

  const rules = spans(
    n,
    (i) => i >= low && i <= high && profile[i] > 0.14 * other,
  )
    .filter((r) => lengthOf(r) <= n * 0.017)
    .map((r) => {
      const peak = Math.max(...profile.subarray(r.start, r.end)) / other;
      const radius = Math.max(2, Math.round(n * 0.007));
      const quiet = (i: number) => profile[i] < other * 0.07;
      let a = 0,
        b = 0;
      while (a < radius && quiet(r.start - a - 1)) a++;
      while (b < radius && quiet(r.end + b)) b++;
      const solid = peak > 0.67;
      const center = (r.start + r.end) / 2 / n;
      const score =
        Number(solid) * 2 + Math.min(1, peak) - Math.abs(0.5 - center) * 3;
      return {
        ...r,
        solid,
        score,
        valid: solid
          ? Math.max(a, b) >= radius
          : a === radius && b === radius && Math.abs(0.5 - center) < 0.1,
      };
    })
    .filter((r) => r.valid && Math.abs(r.start - anchor) > n * 0.065)
    .sort((a, b) => b.score - a.score);
  if (rules.length) {
    const rule = rules[0];
    const pair = rules.filter(
      (r) =>
        r.solid === rule.solid && Math.abs(rule.start - r.start) < n * 0.05,
    );
    const start = Math.min(...pair.map((r) => r.start)) - 1,
      end = Math.max(...pair.map((r) => r.end)) + 1;
    return { start, end, solid: rule.solid, score: rule.score };
  }
  const gutter = spans(n, (i) => i >= low && i <= high && !profile[i])
    .filter(
      (r) =>
        lengthOf(r) > 0.032 * n &&
        r.start > low &&
        r.end < high &&
        Math.abs((r.start + r.end) / 2 - n * 0.5) < n * 0.095,
    )
    .sort((a, b) => lengthOf(b) - lengthOf(a))[0];
  if (!gutter) return;
  const mid = Math.round((gutter.start + gutter.end) / 2);
  return { start: mid, end: mid, solid: false, score: 0 };
}
function framed({ region, cols, rows, bars, qr }: Analysis) {
  const point = bars ?? qr;
  if (!point) return;
  const { w, h, x, y } = region;
  function panel(profile: Uint32Array, anchor: number) {
    return spans(
      profile.length,
      (i) => profile[i] >= 2,
      Math.max(9, Math.round(profile.length * 0.045)),
    ).find((b) => anchor >= b.start && anchor < b.end);
  }
  const col = panel(cols, point.x),
    row = panel(rows, point.y);
  if (!col || !row) return;
  const cw = lengthOf(col),
    ch = lengthOf(row);
  if (
    cw < 0.22 * w ||
    ch < 0.22 * h ||
    Math.min(cw, ch) / Math.max(cw, ch) < 0.4 ||
    Math.max(...cols.subarray(col.start, col.end)) < ch * 0.65 ||
    Math.max(...rows.subarray(row.start, row.end)) < cw * 0.6
  )
    return;
  const pad = Math.ceil(Math.max(w, h) * 0.018);
  const a = Math.max(0, col.start - pad),
    b = Math.max(0, row.start - pad);
  return {
    x: x + a,
    y: y + b,
    w: Math.min(w, col.end + pad) - a,
    h: Math.min(h, row.end + pad) - b,
  };
}

export function detectLabel(
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
) {
  const normal = (r: Region): Box => ({
    x: r.x / width,
    y: r.y / height,
    w: r.w / width,
    h: r.h / height,
  });
  const choices: LabelMatch[] = [];
  const scan = (r: Region) => analyze(pixels, width, r);
  for (const page of sheets(pixels, width, height)) {
    function add(r: Region, bars?: Stripe) {
      const angle =
        r.w > r.h * 1.06
          ? bars?.vertical && bars.x < r.w * 0.42
            ? 270
            : 90
          : 0;
      choices.push({ box: normal(r), paper: normal(page), angle });
    }
    function visit(data: Analysis, depth = 0) {
      const { region, rows, cols, bars, qr } = data;
      const { x, y, w, h } = region;
      const point = bars ?? qr;
      if (!point) return;
      // Split only at a physical panel boundary. Multiple symbols on the same
      // shipping label must stay together, even when they are far apart.
      if (depth < 2)
        for (const across of w > h ? [true, false] : [false, true]) {
          const cut = across
            ? divider(cols, h, point.x)
            : divider(rows, w, point.y);
          if (!cut) continue;
          const { start, end, solid } = cut;
          // The bars themselves can look like many parallel cutting rules.
          if (
            bars &&
            bars.vertical !== across &&
            start < bars.end &&
            end > bars.start
          )
            continue;
          const one = across ? { x, y, w: start, h } : { x, y, w, h: start };
          const two = across
            ? { x: x + end, y, w: w - end, h }
            : { x, y: y + end, w, h: h - end };
          if (Math.min(one.w, one.h, two.w, two.h) < 50) continue;
          const along = across ? w : h,
            other = across ? h : w;
          if (along < other * 0.82 || (!solid && along < other * 1.05))
            continue;
          const a = scan(one),
            b = scan(two);
          const first = !!a.bars,
            second = !!b.bars;
          if ((first && second) || (!first && !second && a.qr && b.qr)) {
            if (!solid && cut.score === 0 && along < other * 1.12) continue;
            if (
              !solid &&
              bars &&
              bars.vertical === across &&
              along < other * 1.8
            )
              continue;
            visit(a, depth + 1);
            visit(b, depth + 1);
            return;
          }
          if (depth || along < other * 1.08) continue;
          const picked = first ? a : second ? b : a.qr ? a : b.qr ? b : null;
          if (!picked || (bars && !picked.bars)) continue;
          const companion = picked === a ? b : a;
          const content = companion.rows.reduce(
            (n, v) => n + Number(v > companion.region.w * 0.01),
            0,
          );
          const plausible = content > companion.region.h * 0.035;
          const matchingOrientation = !bars || bars.vertical !== across;
          if (!plausible || (!solid && !matchingOrientation)) continue;
          if (!matchingOrientation && Math.abs(start / along - 0.5) > 0.08)
            continue;
          // A full-size upright thermal label often has a line above its barcode.
          if (!across && bars && !bars.vertical && along < other * 1.85)
            continue;
          const box = picked.region;
          add(box, picked.bars);
          return;
        }
      const box = framed(data);
      if (box) add(box, bars);
      else add(region, bars);
    }
    visit(scan(page));
  }
  if (!choices.length) return;
  choices.sort((a, b) =>
    Math.abs(a.box.y - b.box.y) < 0.045 ? a.box.x - b.box.x : a.box.y - b.box.y,
  );
  return { ...choices[0], choices };
}
