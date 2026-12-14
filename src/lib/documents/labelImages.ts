import {
  checkCancelled,
  canvasBytes,
  releaseCanvas,
  type Job,
} from "../pdf/toolkit/core";
import { full, turn, type Sheet } from "./tasks";
import { detectLabel } from "./labelDetection";
import { readBitmap } from "./screenshots";

export async function inspectImages(files: File[], job: Job): Promise<Sheet[]> {
  const list: Sheet[] = [];
  for (const [i, file] of files.entries()) {
    checkCancelled(job.signal);
    const img = await readBitmap(file);
    const canvas = document.createElement("canvas");
    try {
      const { width, height } = img;
      const scale = Math.min(1, 1800 / Math.max(width, height));
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      const ctx = canvas.getContext("2d", { alpha: false });
      if (!ctx) throw new Error("Canvas");
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const guess = detectLabel(
        ctx.getImageData(0, 0, canvas.width, canvas.height).data,
        canvas.width,
        canvas.height,
      );
      const box = guess?.box ?? full;
      list.push({
        width,
        height,
        image: canvas.toDataURL("image/jpeg", 0.92),
        box,
        suggestion: guess,
        original: file,
        status: "content",
        annotations: false,
        excluded: false,
        angle: guess && box.w * width > box.h * height ? 90 : 0,
      });
      job.progress(Math.round(((i + 1) * 100) / files.length));
    } finally {
      img.close();
      releaseCanvas(canvas);
    }
  }
  return list;
}

// Embed only selected pixels. Reading the original again keeps previews small
// and keeps the address and barcode out of an intermediate JPEG round trip.
export async function croppedBitmap(file: File, sheet: Sheet) {
  const { box, angle } = sheet;
  const img = await readBitmap(file);
  const canvas = document.createElement("canvas");
  try {
    const x = Math.floor(box.x * img.width),
      y = Math.floor(box.y * img.height);
    const w = Math.min(img.width, Math.ceil((box.x + box.w) * img.width)) - x;
    const h = Math.min(img.height, Math.ceil((box.y + box.h) * img.height)) - y;
    const scale = Math.min(
      1,
      3600 / Math.max(w, h),
      Math.sqrt(8_000_000 / (w * h)),
    );
    const dw = Math.max(1, Math.round(w * scale)),
      dh = Math.max(1, Math.round(h * scale));
    [canvas.width, canvas.height] = turn(angle, dw, dh);
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) throw new Error("Canvas");
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((angle * Math.PI) / 180);
    ctx.drawImage(img, x, y, w, h, -dw / 2, -dh / 2, dw, dh);
    return await canvasBytes(canvas);
  } finally {
    img.close();
    releaseCanvas(canvas);
  }
}
