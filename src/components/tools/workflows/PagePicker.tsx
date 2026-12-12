"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronLeft, ChevronRight, File } from "lucide-react";
import { useTranslation } from "@/components/i18n/LocaleProvider";
import { openPdf, releaseCanvas, renderPage } from "@/lib/pdf/toolkit/core";
import { formatPages } from "@/lib/pdf/toolkit/selection";

// Bound the number of canvases and reuse one PDF.js document for the open picker.
const batchSize = 6;
type DocumentProxy = Awaited<ReturnType<typeof openPdf>>;

function Thumbnail({ pdf, number }: { pdf: DocumentProxy; number: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    async function draw() {
      const page = await pdf.getPage(number);
      if (!active) return;
      const view = page.getViewport({ scale: 1 });
      const scale = 240 / Math.max(view.width, view.height);
      const { canvas } = await renderPage(page, scale);
      try {
        if (!active || !ref.current) return;
        ref.current.width = canvas.width;
        ref.current.height = canvas.height;
        ref.current.getContext("2d")?.drawImage(canvas, 0, 0);
      } finally {
        releaseCanvas(canvas);
        page.cleanup();
      }
    }
    void draw().catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [number, pdf]);
  return failed ? <File aria-hidden="true" size={18} /> : (
    <canvas aria-hidden="true" ref={ref} className="max-h-full max-w-full shadow-sm" />
  );
}

export function PagePicker({ bytes, count, pages, onChange }: {
  bytes: ArrayBuffer;
  count: number;
  pages: number[];
  onChange: (selection: string) => void;
}) {
  const t = useTranslation();
  const [first, setFirst] = useState(0);
  const [pdf, setPdf] = useState<DocumentProxy>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    const source = openPdf(bytes);
    void source.then(doc => {
      if (active) setPdf(doc);
    }).catch(() => { if (active) setFailed(true); });
    return () => {
      active = false;
      void source.then(doc => doc.destroy()).catch(() => {});
    };
  }, [bytes]);

  const last = Math.min(count, first + batchSize);
  if (failed) return <p className="text-sm text-muted">{t("Preview unavailable. Enter page numbers instead.")}</p>;
  if (!pdf) return <p role="status" className="text-sm text-muted">{t("Reading document…")}</p>;

  return (
    <div className="mt-2 space-y-2">
      <p className="text-sm leading-5 text-muted">{t("Select pages in the order you want. An empty selection includes every page.")}</p>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 md:grid-cols-3 lg:grid-cols-6">
        {Array.from({ length: last - first }, (_, i) => {
          const index = first + i;
          const selected = pages.includes(index);
          return (
            <button type="button" key={index} aria-label={`${t("Page")} ${index + 1}`}
              aria-pressed={selected}
              onClick={() => onChange(formatPages(selected ? pages.filter(p => p !== index) : [...pages, index]))}
              className="relative min-w-0 overflow-hidden rounded-md border border-line bg-paper px-1 pt-1 text-xs font-medium hover:border-brand-500 aria-pressed:border-brand-700 aria-pressed:bg-brand-50 aria-pressed:text-brand-700"
            >
              <span className="grid h-20 place-items-center overflow-hidden">
                <Thumbnail pdf={pdf} number={index + 1} />
              </span>
              <span className="flex h-6 items-center justify-center gap-1">
                {selected && <Check size={14} aria-hidden="true" />}
                {index + 1}
              </span>
            </button>
          );
        })}
      </div>
      {count > batchSize && (
        <div className="flex items-center justify-between gap-2 text-sm">
          <button type="button" className="grid size-11 place-items-center rounded-md border border-line disabled:opacity-40"
            disabled={!first} aria-label={t("Previous pages")} onClick={() => setFirst(first - batchSize)}>
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <span aria-live="polite">{first + 1}–{last} / {count}</span>
          <button type="button" className="grid size-11 place-items-center rounded-md border border-line disabled:opacity-40"
            disabled={last >= count} aria-label={t("Next pages")} onClick={() => setFirst(first + batchSize)}>
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
