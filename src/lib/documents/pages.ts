import type { PDFPageProxy } from "pdfjs-dist";
import {
  checkCancelled,
  openPdf,
  pdfBytes,
  renderPage,
  releaseCanvas,
  canvasBytes,
  pdfOutput,
  fileBase,
  type Job,
} from "../pdf/toolkit/core";
import {
  fit,
  full,
  mm,
  paperSize,
  turn,
  type Options,
  type Box,
  type Sheet,
} from "./tasks";

// Split the ink profile at long bands of white. Prefer a block with many
// barcode-like transitions, never silently throw away other visible content.
function bands(profile: Uint32Array) {
  const result: [number, number][] = [];
  const gap = Math.max(9, Math.round(profile.length * 0.045));
  for (let i = 0; i < profile.length; i++)
    if (profile[i] >= 2) {
      const last = result.at(-1);
      if (last && i - last[1] < gap) last[1] = i;
      else result.push([i, i]);
    }
  return result;
}
function detect(ink: Uint8Array, w: number, h: number): Box {
  const rows = new Uint32Array(h),
    cols = new Uint32Array(w);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (ink[y * w + x]) {
        rows[y]++;
        cols[x]++;
      }
  let score = 0,
    box = full;
  for (const [top, bottom] of bands(rows))
    for (const [left, right] of bands(cols)) {
      // Do not propose a lone strip of bars when the enclosing label is unclear.
      if (right - left < 0.2 * w || bottom - top < 0.2 * h) continue;
      let area = 0,
        stripes = 0;
      for (let y = top; y <= bottom; y++) {
        let edges = 0;
        for (let x = left; x <= right; x++) {
          const i = y * w + x;
          area += ink[i];
          if (x > left && ink[i] !== ink[i - 1]) edges++;
        }
        if (edges > 28) stripes += edges;
      }
      for (let x = left; x <= right; x++) {
        let edges = 0;
        for (let y = top + 1; y <= bottom; y++)
          if (ink[y * w + x] !== ink[(y - 1) * w + x]) edges++;
        if (edges > 28) stripes += edges;
      }
      if (stripes < 300 || area + stripes * 3 <= score) continue;
      score = area + stripes * 3;
      const pad = 0.018 * Math.max(w, h);
      const x = Math.max(0, (left - pad) / w),
        y = Math.max(0, (top - pad) / h);
      box = {
        x,
        y,
        w: Math.min(1, (right + pad + 1) / w) - x,
        h: Math.min(1, (bottom + pad + 1) / h) - y,
      };
    }
  return box;
}

async function inspectPage(page: PDFPageProxy, task: string): Promise<Sheet> {
  const view = page.getViewport({ scale: 1 });
  const { width, height } = view;
  if (
    !Number.isFinite(width + height) ||
    Math.min(width, height) < 1 ||
    Math.max(width, height) / Math.min(width, height) > 50
  )
    throw new Error("LIMIT");
  const annotations = (await page.getAnnotations()).length > 0;
  const { canvas, context } = await renderPage(
    page,
    (task === "resize" ? 440 : 1000) / Math.max(width, height),
  );
  try {
    let detail: string | undefined;
    let status: Sheet["status"] = "content",
      box = full;
    const w = canvas.width,
      h = canvas.height;
    if (task !== "resize") {
      const pixels = context.getImageData(0, 0, w, h).data;
      let faint = 0,
        dark = 0;
      const blocks = Math.ceil(w / 40);
      const intensity = new Uint32Array(blocks * Math.ceil(h / 40));
      const ink = new Uint8Array(w * h);
      for (let p = 0; p < ink.length; p++) {
        const i = p * 4,
          level = Math.min(pixels[i], pixels[i + 1], pixels[i + 2]);
        if (level < 255) {
          faint++;
          intensity[
            Math.floor(Math.floor(p / w) / 40) * blocks +
              Math.floor((p % w) / 40)
          ] += 255 - level;
        }
        if (level < 205) {
          dark++;
          ink[p] = 1;
        }
      }
      if (task === "label") box = detect(ink, w, h);
      else if (!annotations && dark < ink.length * 0.008) {
        const hasText = (await page.getTextContent()).items.some(
          (t) => "str" in t && t.str.trim(),
        );
        if (!hasText) status = faint === 0 ? "empty" : "review";
        if (status === "review") {
          // Magnify the densest patch without darkening or modifying the source.
          const idx = intensity.indexOf(Math.max(...intensity));
          const sample = document.createElement("canvas");
          sample.width = Math.min(w, 192);
          sample.height = Math.min(h, 108);
          const sx = Math.max(
            0,
            Math.min(w - sample.width, (idx % blocks) * 40 - 76),
          );
          const sy = Math.max(
            0,
            Math.min(h - sample.height, Math.floor(idx / blocks) * 40 - 34),
          );
          sample.getContext("2d")?.drawImage(canvas, -sx, -sy);
          detail = sample.toDataURL();
          releaseCanvas(sample);
        }
      }
    }
    // Only blank previews are suggested, and only after explicit user action.
    const image =
      status === "review"
        ? canvas.toDataURL("image/png")
        : canvas.toDataURL("image/jpeg", 0.88);
    return {
      width,
      height,
      image,
      detail,
      status,
      box,
      annotations,
      excluded: false,
      angle: task === "label" && box.w * width > box.h * height ? 90 : 0,
    };
  } finally {
    releaseCanvas(canvas);
  }
}

export async function inspect(file: File, task: string, job: Job) {
  const doc = await openPdf(await pdfBytes(file), task === "label" ? 40 : 100);
  const sheets: Sheet[] = [];
  try {
    for (let i = 1; i <= doc.numPages; i++) {
      checkCancelled(job.signal);
      const page = await doc.getPage(i);
      sheets.push(await inspectPage(page, task));
      page.cleanup();
      job.progress(Math.round((100 * i) / doc.numPages));
    }
    return sheets;
  } finally {
    await doc.destroy();
  }
}

// Render a new bitmap of only the selected rectangle. No invisible text,
// original attachments or off-label pixels are copied into the print file.
async function labelImage(page: PDFPageProxy, s: Sheet) {
  const { box, angle, width, height } = s;
  const sw = box.w * width,
    sh = box.h * height;
  const scale = Math.min(
    1900 / Math.max(sw, sh),
    10000 / Math.max(width, height),
  );
  const canvas = document.createElement("canvas");
  const [cw, ch] = turn(angle, sw, sh);
  canvas.width = Math.max(1, Math.ceil(cw * scale));
  canvas.height = Math.max(1, Math.ceil(ch * scale));
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) throw new Error("Canvas");
  try {
    context.fillStyle = "white";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.translate(canvas.width / 2, canvas.height / 2);
    context.rotate((angle * Math.PI) / 180);
    context.translate(
      -(box.x + box.w / 2) * width * scale,
      -(box.y + box.h / 2) * height * scale,
    );
    context.beginPath();
    context.rect(
      box.x * width * scale,
      box.y * height * scale,
      sw * scale,
      sh * scale,
    );
    context.clip();
    await page.render({
      canvasContext: context,
      viewport: page.getViewport({ scale }),
      background: "white",
    }).promise;
    return await canvasBytes(canvas);
  } finally {
    releaseCanvas(canvas);
  }
}

export async function exportPages(
  file: File,
  task: string,
  sheets: Sheet[],
  options: Options,
  job: Job,
) {
  const { PDFDocument, degrees } = await import("pdf-lib");
  const out = await PDFDocument.create();
  const selected = sheets
    .map((s, i) => (s.excluded ? -1 : i))
    .filter((i) => i >= 0);
  if (!selected.length) throw new Error("INVALID_PAGES");
  const bytes = await pdfBytes(file);
  const [W, H] = paperSize(sheets[0], options);
  const source = task === "label" ? null : await PDFDocument.load(bytes);
  const render =
    task === "label" || (task === "resize" && sheets.some((s) => s.annotations))
      ? await openPdf(bytes)
      : null;
  try {
    if (task === "blank" && source) {
      const kept = await out.copyPages(source, selected);
      for (const p of kept) out.addPage(p);
    } else
      for (const [n, i] of selected.entries()) {
        checkCancelled(job.signal);
        const s = sheets[i];
        const target = out.addPage([W, H]);
        const pad = options.margin * mm;
        if (task === "label" && render) {
          const page = await render.getPage(i + 1);
          const image = await out.embedPng(await labelImage(page, s));
          target.drawImage(image, fit(image.width, image.height, W, H, pad));
          page.cleanup();
        } else if (source) {
          const src = source.getPage(i);
          const { width, height, x, y } = src.getCropBox();
          const rot = ((src.getRotation().angle % 360) + 360) % 360;
          const place = fit(s.width, s.height, W, H, pad, options.fill);
          if (s.annotations && render) {
            // A PDF form XObject omits widgets. Preserve their visible appearance.
            const page = await render.getPage(i + 1);
            const { canvas } = await renderPage(page, 2.5);
            try {
              target.drawImage(
                await out.embedPng(await canvasBytes(canvas)),
                place,
              );
            } finally {
              releaseCanvas(canvas);
              page.cleanup();
            }
          } else if (src.node.Contents()) {
            const vector = await out.embedPage(src, {
              left: x,
              bottom: y,
              right: x + width,
              top: y + height,
            });
            const [dw, dh] = turn(rot, place.width, place.height);
            target.drawPage(vector, {
              width: dw,
              height: dh,
              rotate: degrees(-rot),
              x: place.x + (rot === 180 || rot === 270 ? place.width : 0),
              y: place.y + (rot === 90 || rot === 180 ? place.height : 0),
            });
          }
        }
        job.progress(Math.round(((n + 1) * 95) / selected.length));
      }
    checkCancelled(job.signal);
    const suffix =
      task === "blank" ? "cleaned" : task === "resize" ? "resized" : "labels";
    return pdfOutput(
      await out.save(),
      fileBase(file.name) + "-" + suffix + ".pdf",
    );
  } finally {
    await render?.destroy();
  }
}
