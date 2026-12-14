export const taskSlugs = {
  blank: "remove-blank-pdf-pages",
  resize: "resize-pdf-pages",
  label: "crop-shipping-label",
  compare: "compare-pdf",
  markdown: "pdf-to-markdown",
} as const;
export type Task = keyof typeof taskSlugs;
export const tasks = Object.keys(taskSlugs) as Task[];
export const taskFor = (slug: string) =>
  tasks.find((key) => taskSlugs[key] === slug);

export type Box = { x: number; y: number; w: number; h: number };
export type Sheet = {
  width: number;
  height: number;
  image: string;
  status: "empty" | "review" | "content";
  box: Box;
  angle: number;
  excluded: boolean;
  annotations: boolean;
  detail?: string;
  original?: File;
  suggestion?: {box:Box;paper:Box};
};
export const mm = 72 / 25.4;
export const papers = {
  A4: [210 * mm, 297 * mm],
  Letter: [612, 792],
  A3: [297 * mm, 420 * mm],
  A5: [148 * mm, 210 * mm],
  "100 × 150 mm": [100 * mm, 150 * mm],
  "4 × 6 in": [288, 432],
  A6: [105 * mm, 148 * mm],
} as const;
export type Paper = keyof typeof papers | "first";
export type Options = {
  paper: Paper;
  landscape: boolean;
  margin: number;
  fill?: boolean;
};
export function paperSize(first: Sheet, { paper, landscape }: Options) {
  const [w, h] =
    paper === "first" ? [first.width, first.height] : papers[paper];
  return landscape ? [h, w] : [w, h];
}
export const full: Box = { x: 0, y: 0, w: 1, h: 1 };
export function turn(angle: number, w: number, h: number) {
  return angle % 180 ? [h, w] : [w, h];
}
export function fit(
  w: number,
  h: number,
  W: number,
  H: number,
  pad: number,
  fill = false,
) {
  const scale = (fill ? Math.max : Math.min)(
    (W - 2 * pad) / w,
    (H - 2 * pad) / h,
  );
  if (!Number.isFinite(scale) || scale <= 0) throw new Error("LIMIT");
  return {
    width: w * scale,
    height: h * scale,
    x: (W - w * scale) / 2,
    y: (H - h * scale) / 2,
  };
}
