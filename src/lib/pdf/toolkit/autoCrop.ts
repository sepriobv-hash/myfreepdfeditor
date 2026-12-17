import {
  checkCancelled,
  openPdf,
  parsePages,
  releaseCanvas,
  renderPage,
  type Job,
  type Rect,
} from "./core";

// Display coordinates, like the manual preview. Each PDF page may have a
// different CropBox, rotation and size. Margin is physical, not a pixel count.
export type PageFrames = Record<number, Rect>;
export const entirePage: Rect = { x: 0, y: 0, width: 1, height: 1 };

function visibleBounds(
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
  pageWidth: number,
  pageHeight: number,
  padding: number,
): Rect {
  let left = width,
    top = height,
    right = -1,
    bottom = -1,
    marks = 0;
  for (let y = 0, i = 0; y < height; y++) {
    for (let x = 0; x < width; x++, i += 4) {
      // Include light pencil strokes and colored rules. A speck can retain
      // extra margin, which is safer than silently hiding a small footnote.
      if (Math.min(pixels[i], pixels[i + 1], pixels[i + 2]) >= 248) continue;
      marks++;
      if (x < left) left = x;
      if (x > right) right = x;
      if (y < top) top = y;
      if (y > bottom) bottom = y;
    }
  }
  if (marks < 15 || right - left < 3 || bottom - top < 3) return entirePage;
  const pad = (padding * 72) / 25.4;
  const x = Math.max(0, (left - 1) / width - pad / pageWidth);
  const y = Math.max(0, (top - 1) / height - pad / pageHeight);
  const w = Math.min(1, (right + 2) / width + pad / pageWidth) - x;
  const h = Math.min(1, (bottom + 2) / height + pad / pageHeight) - y;
  if (w < 0.01 || h < 0.01) return entirePage;
  return { x, y, width: w, height: h };
}

export async function detectPageFrames(
  bytes: ArrayBuffer,
  selection: string,
  padding: number,
  job: Job,
) {
  const source = await openPdf(bytes);
  const frames: PageFrames = {};
  try {
    const pages = parsePages(selection, source.numPages);
    for (const [i, index] of pages.entries()) {
      checkCancelled(job.signal);
      const page = await source.getPage(index + 1);
      const { width, height } = page.getViewport({ scale: 1 });
      const rendered = await renderPage(page, 1600 / Math.max(width, height));
      try {
        checkCancelled(job.signal);
        const { canvas, context } = rendered;
        frames[index + 1] = visibleBounds(
          context.getImageData(0, 0, canvas.width, canvas.height).data,
          canvas.width,
          canvas.height,
          width,
          height,
          padding,
        );
      } finally {
        releaseCanvas(rendered.canvas);
        page.cleanup();
      }
      job.progress(Math.round((100 * (i + 1)) / pages.length));
    }
    return { frames, first: pages[0] + 1 };
  } finally {
    await source.destroy();
  }
}
