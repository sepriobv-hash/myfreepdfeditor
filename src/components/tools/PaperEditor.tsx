"use client";
import { useRef, useState, type PointerEvent } from "react";
import type { ScreenCopy } from "@/lib/documents/screenCopy";
import { Download, RotateCw } from "lucide-react";
import { useTranslation, useLocale } from "@/components/i18n/LocaleProvider";
import type { Labels } from "@/lib/documents/labels";
import {
  fit,
  full,
  mm,
  paperSize,
  turn,
  type Options,
  type Paper,
  type Box,
  type Task,
  type Sheet,
} from "@/lib/documents/tasks";
import { exportPages } from "@/lib/documents/pages";
import type { Save } from "./DocumentWorkspace";
import s from "./documents.module.css";

const size = (w: number, h: number) =>
  [w, h].map((v) => Math.round((v / mm) * 10) / 10).join(" × ") + " mm";
const pct = (v: number) => v * 100 + "%";
const image = (sheet: Sheet) => ({
  backgroundImage: "url(" + sheet.image + ")",
});
function Preview({
  sheet,
  width,
  height,
  margin,
  fill,
}: {
  sheet: Sheet;
  width: number;
  height: number;
  margin: number;
  fill?: boolean;
}) {
  const { box, angle } = sheet;
  const [w, h] = turn(angle, box.w * sheet.width, box.h * sheet.height);
  const pos = fit(w, h, width, height, margin * mm, fill);
  const [dw, dh] = turn(angle, pos.width, pos.height);
  return (
    <div
      className={s.paper}
      style={{
        aspectRatio: width / height,
        width: "min(100%," + (310 * width) / height + "px)",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: pct(dw / width),
          height: pct(dh / height),
          overflow: "hidden",
          transform: "translate(-50%,-50%) rotate(" + angle + "deg)",
        }}
      >
        <div
          className={s.bitmap}
          style={{
            ...image(sheet),
            position: "absolute",
            width: pct(1 / box.w),
            height: pct(1 / box.h),
            left: pct(-box.x / box.w),
            top: pct(-box.y / box.h),
          }}
        />
      </div>
    </div>
  );
}
function Frame({
  screen,
  sheet,
  update,
  l,
}: {
  sheet: Sheet;
  screen: ScreenCopy;
  update: (p: Partial<Sheet>) => void;
  l: Labels;
}) {
  const anchor = useRef<{ x: number; y: number } | null>(null);
  const [drag, setDrag] = useState<Box | null>(null);
  const candidate = sheet.suggestion;
  const frame = sheet.box;
  const proposed = candidate?.box;
  const auto = proposed === frame;
  const paper = candidate?.paper ?? full;
  const within =
    frame.x >= paper.x &&
    frame.y >= paper.y &&
    frame.x + frame.w <= paper.x + paper.w + 0.00001 &&
    frame.y + frame.h <= paper.y + paper.h + 0.00001;
  // Enlarge a document inside phone chrome for touch input. Keep crop
  // coordinates in source pixels even if the visitor expands to full view.
  const view = within && paper.w * paper.h < 0.85 ? paper : full;
  const aspect = (sheet.width * view.w) / (sheet.height * view.h);
  function point(e: PointerEvent<HTMLDivElement>) {
    const b = e.currentTarget.getBoundingClientRect();
    const clamp = (n: number) => Math.min(1, Math.max(0, n));
    return {
      x: view.x + view.w * clamp((e.clientX - b.left) / b.width),
      y: view.y + view.h * clamp((e.clientY - b.top) / b.height),
    };
  }
  function area(e: PointerEvent<HTMLDivElement>) {
    const a = anchor.current!,
      p = point(e);
    return {
      x: Math.min(a.x, p.x),
      y: Math.min(a.y, p.y),
      w: Math.abs(a.x - p.x),
      h: Math.abs(a.y - p.y),
    };
  }
  const b = drag || sheet.box;
  const edges = [b.x, b.y, b.x + b.w, b.y + b.h];
  const names = l.corners.split(/\s*[/／]\s*/);
  return (
    <>
      <p
        role="status"
        data-detection={
          auto
            ? "automatic"
            : !candidate && frame === full
              ? "manual"
              : "adjusted"
        }
        className={
          auto
            ? s.suggested
            : !candidate && frame === full
              ? s.warning
              : undefined
        }
      >
        {auto
          ? screen.auto
          : !candidate && frame === full
            ? screen.manual
            : l.draw}
      </p>
      <div
        data-frame
        className={s.paper + " " + s.frame}
        style={{
          aspectRatio: aspect,
          width: "min(100%," + 450 * aspect + "px)",
        }}
        onPointerDown={(e) => {
          if (e.isPrimary && e.button === 0) {
            anchor.current = point(e);
            e.currentTarget.setPointerCapture(e.pointerId);
          }
        }}
        onPointerMove={(e) => {
          if (e.isPrimary && anchor.current) setDrag(area(e));
        }}
        onPointerCancel={() => {
          anchor.current = null;
          setDrag(null);
        }}
        onPointerUp={(e) => {
          if (!e.isPrimary || !anchor.current) return;
          const box = area(e);
          if (box.w > 0.02 && box.h > 0.02) update({ box });
          anchor.current = null;
          setDrag(null);
        }}
      >
        <div
          className={s.bitmap}
          style={{
            ...image(sheet),
            position: "absolute",
            pointerEvents: "none",
            width: pct(1 / view.w),
            height: pct(1 / view.h),
            left: pct(-view.x / view.w),
            top: pct(-view.y / view.h),
          }}
        />
        <div
          className={s.frameBox}
          style={{
            left: pct((b.x - view.x) / view.w),
            top: pct((b.y - view.y) / view.h),
            width: pct(b.w / view.w),
            height: pct(b.h / view.h),
          }}
        />
      </div>
      <div className={s.adjust}>{screen.adjust}</div>
      <div className={s.edges}>
        {edges.map((v, i) => (
          <label key={i}>
            {names[i] ?? i + 1} {Math.round(v * 100)}%
            <input
              type="range"
              min={i < 2 ? 0 : Math.ceil(edges[i - 2] * 100) + 2}
              max={i < 2 ? Math.floor(edges[i + 2] * 100) - 2 : 100}
              step={1}
              value={Math.round(v * 100)}
              onChange={(e) => {
                edges[i] = Number(e.target.value) / 100;
                const [x, y, r, d] = edges;
                update({ box: { x, y, w: r - x, h: d - y } });
              }}
            />
          </label>
        ))}
      </div>
      <div className={s.row}>
        <button
          className={s.btn}
          onClick={() => update({ angle: (sheet.angle + 90) % 360 })}
        >
          <RotateCw size={15} aria-hidden />
          {l.rotate} · {sheet.angle}°
        </button>
        <button
          className={s.btn}
          onClick={() => update({ box: full, angle: 0 })}
        >
          {l.full}
        </button>
        {proposed && (
          <button
            type="button"
            className={s.btn}
            data-restore-frame
            onClick={() =>
              update({
                box: proposed,
                angle:
                  proposed.w * sheet.width > proposed.h * sheet.height ? 90 : 0,
              })
            }
          >
            {screen.restore}
          </button>
        )}
      </div>
    </>
  );
}
export default function PaperEditor({
  screen,
  file,
  task,
  l,
  sheets,
  save,
}: {
  screen: ScreenCopy;
  file: File;
  task: Task;
  l: Labels;
  sheets: Sheet[];
  save: Save;
}) {
  const t = useTranslation(),
    locale = useLocale();
  const blank = task === "blank",
    label = task === "label";
  const [list, setList] = useState(sheets);
  const [index, setIndex] = useState(0);
  const strip = useRef<HTMLDivElement>(null);
  function show(i: number) {
    setIndex(i);
    const item = strip.current?.children[i] as HTMLElement | undefined;
    if (item && strip.current)
      strip.current.scrollLeft +=
        item.getBoundingClientRect().left -
        strip.current.getBoundingClientRect().left -
        8;
  }
  const [confirmed, confirm] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [opts, setOpts] = useState<Options>({
    paper: label ? (locale === "en" ? "4 × 6 in" : "100 × 150 mm") : "A4",
    landscape: false,
    margin: 0,
  });
  const [W, H] = paperSize(list[0], opts);
  const page = list[index];
  const differs = (p: Sheet) =>
    Math.abs(p.width - W) > 1 || Math.abs(p.height - H) > 1;
  const reviews = list.flatMap((p, i) => (p.status === "review" ? [i] : []));
  const removed = list.filter((p) => p.excluded).length;
  const empty = list.filter((p) => p.status === "empty").length;
  const disabled =
    removed === list.length || (blank && (!removed || !confirmed));
  function update(partial: Partial<Sheet>, i = index) {
    confirm(false);
    setList(list.map((p, n) => (n === i ? { ...p, ...partial } : p)));
  }
  const sizes: Paper[] = label
    ? ["100 × 150 mm", "4 × 6 in", "A6", "A4", "Letter"]
    : ["A4", "Letter", "A3", "A5", "A6", "first"];
  const marginMax = Math.min(30, Math.floor(Math.min(W, H) / mm / 2.1));
  return (
    <>
      {blank && (
        <div className={s.row}>
          {empty ? (
            <button
              className={s.btn}
              data-select-empty
              onClick={() => {
                confirm(false);
                setList(
                  list.map((p) => ({ ...p, excluded: p.status === "empty" })),
                );
              }}
            >
              {l.select} ({empty})
            </button>
          ) : (
            <span>{l.none}</span>
          )}
          {removed > 0 && (
            <button
              className={s.btn}
              onClick={() => {
                confirm(false);
                setList(sheets);
              }}
            >
              {t("Clear")}
            </button>
          )}
          {reviews.length > 0 && (
            <button
              className={s.btn}
              onClick={() => show(reviews.find((i) => i > index) ?? reviews[0])}
            >
              {l.review} ({reviews.length})
            </button>
          )}
          {l.tip}
        </div>
      )}
      {task === "resize" && (
        <p>
          {l.different} · {list.filter(differs).length} / {list.length}
        </p>
      )}
      <div ref={strip} className={s.strip} aria-label={l.pages}>
        {list.map((p, i) => (
          <div className={s.tile} key={i} data-excluded={p.excluded}>
            <button
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
              aria-label={t("Page") + " " + (i + 1)}
            >
              <span style={image(p)} />
              {i + 1}
              <small>
                {blank
                  ? l[p.status]
                  : p.original
                    ? p.width + " × " + p.height + " px"
                    : size(p.width, p.height)}
              </small>
              {task === "resize" && (
                <small>{differs(p) ? l.different : l.match}</small>
              )}
            </button>
            {(blank || label) && (
              <label>
                <input
                  type="checkbox"
                  checked={p.excluded}
                  onChange={() => {
                    update({ excluded: !p.excluded }, i);
                    setIndex(i);
                  }}
                />
                {blank ? t("Remove") : l.skip}
              </label>
            )}
          </div>
        ))}
      </div>
      <div className={s.cols}>
        <div>
          <h3>
            {t("Page")} {index + 1} / {list.length} ·{" "}
            {page.original
              ? page.width + " × " + page.height + " px"
              : size(page.width, page.height)}
          </h3>
          {label ? (
            <Frame
              key={index}
              screen={screen}
              sheet={page}
              update={update}
              l={l}
            />
          ) : (
            <div className={s.viewport}>
              <div
                className={s.paper + " " + s.bitmap}
                style={{
                  ...image(page),
                  aspectRatio: page.width / page.height,
                  width: zoom
                    ? "min(210%,1000px)"
                    : "min(100%," + (390 * page.width) / page.height + "px)",
                }}
              />
            </div>
          )}
          {blank && (
            <button
              className={s.btn}
              aria-pressed={zoom}
              onClick={() => setZoom(!zoom)}
            >
              {t("Zoom")}
            </button>
          )}
        </div>
        <div>
          {blank ? (
            <>
              <h3>
                {l.pages} · {list.length} → {list.length - removed}
              </h3>
              {page.detail && (
                <div>
                  {l.review} · {l.detail}
                  <div
                    className={s.detail}
                    style={{ backgroundImage: "url(" + page.detail + ")" }}
                  />
                </div>
              )}
              <label className={s.check}>
                <input
                  type="checkbox"
                  checked={page.excluded}
                  onChange={() => update({ excluded: !page.excluded })}
                />
                {t("Remove")} · {t("Page")} {index + 1}
              </label>
              {removed > 0 && (
                <p className={s.warning}>
                  {t("Remove")} ·{" "}
                  {list
                    .flatMap((p, i) => (p.excluded ? [i + 1] : []))
                    .join(", ")}
                </p>
              )}
              {removed > 0 && removed < list.length && (
                <label className={s.check}>
                  <input
                    type="checkbox"
                    data-confirm
                    checked={confirmed}
                    onChange={() => confirm(!confirmed)}
                  />
                  {l.confirm}
                </label>
              )}
            </>
          ) : (
            <>
              <h3>
                {t("Preview output")} · {size(W, H)}
              </h3>
              <div className={s.row}>
                <label>
                  {t("Page size")}
                  <select
                    value={opts.paper}
                    onChange={(e) =>
                      setOpts({
                        ...opts,
                        paper: e.target.value as Paper,
                        landscape: false,
                        margin: 0,
                      })
                    }
                  >
                    {sizes.map((k) => (
                      <option key={k} value={k}>
                        {k === "first" ? l.first : k}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  {l.margin} (mm)
                  <select
                    disabled={opts.fill}
                    value={opts.margin}
                    onChange={(e) =>
                      setOpts({ ...opts, margin: Number(e.target.value) })
                    }
                  >
                    {Array.from({ length: marginMax + 1 }, (_, i) => (
                      <option key={i}>{i}</option>
                    ))}
                  </select>
                </label>
                {!label && opts.paper !== "first" && (
                  <label className={s.check}>
                    <input
                      type="checkbox"
                      checked={opts.landscape}
                      onChange={() =>
                        setOpts({ ...opts, landscape: !opts.landscape })
                      }
                    />
                    {l.landscape}
                  </label>
                )}
              </div>
              {!label && (
                <label className={s.check}>
                  <input
                    type="checkbox"
                    checked={!!opts.fill}
                    onChange={() =>
                      setOpts({ ...opts, fill: !opts.fill, margin: 0 })
                    }
                  />
                  {l.fill}
                </label>
              )}
              {opts.fill && <p className={s.warning}>{l.clipping}</p>}
              {page.excluded ? (
                <p className={s.warning}>{l.skip}</p>
              ) : (
                <Preview
                  sheet={page}
                  width={W}
                  height={H}
                  margin={opts.margin}
                  fill={opts.fill}
                />
              )}
              {label && (
                <>
                  <p>{l.print}</p>
                  {list.length > 1 && (
                    <button
                      className={s.btn}
                      onClick={() =>
                        setList(
                          list.map((p) => ({
                            ...p,
                            box: page.box,
                            angle: page.angle,
                          })),
                        )
                      }
                    >
                      {l.same}
                    </button>
                  )}
                </>
              )}
            </>
          )}
          {removed === list.length && (
            <p role="alert" className={s.warning}>
              {l.keep}
            </p>
          )}
          <div className={s.row}>
            <button
              data-export
              className={s.primary}
              disabled={disabled}
              onClick={() =>
                save((job) =>
                  exportPages(
                    file,
                    task,
                    list,
                    {
                      ...opts,
                      landscape: opts.paper !== "first" && opts.landscape,
                    },
                    job,
                  ),
                )
              }
            >
              <Download size={17} aria-hidden />
              {blank
                ? l.remove + " (" + removed + ")"
                : t("Download file") + " · PDF"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
