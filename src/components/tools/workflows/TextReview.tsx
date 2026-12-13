"use client";

import { useRef, useState } from "react";
import { Copy, Download, Loader2, RotateCcw } from "lucide-react";
import { useLocale, useTranslation } from "@/components/i18n/LocaleProvider";
import { useToast } from "@/components/ui/Toaster";
import { displayFileSize } from "@/lib/fileSize";
import { parsePages } from "@/lib/pdf/toolkit/selection";
import { reviewCopy } from "@/lib/textReviewCopy";
import { downloadBlob } from "@/lib/utils";
import { PdfPreview } from "./PdfPreview";

const action = "inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-line bg-white px-3 py-2 text-sm font-semibold text-ink hover:bg-slate-50 disabled:opacity-50";

type Props = {
  original: string;
  name: string;
  label: string;
  bytes: ArrayBuffer;
  selection: string;
  count: number;
  onDirty: (dirty: boolean) => void;
};

export function TextReview({ original, name, label, bytes, selection, count, onDirty }: Props) {
  const locale = useLocale();
  const t = useTranslation();
  const copy = reviewCopy[locale];
  const { notify } = useToast();
  const field = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState(original);
  const [compare, setCompare] = useState(false);
  const [pages] = useState(() => parsePages(selection, count).map(i => i + 1));
  const [page, setPage] = useState(pages[0]);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const empty = !text.trim();
  const txt = new Blob([text], { type: "text/plain;charset=utf-8" });

  function change(value: string) {
    setText(value);
    onDirty(value !== original);
    setFailed(false);
  }

  async function copyText() {
    try {
      await navigator.clipboard.writeText(text);
      notify(t("Text copied."), "success");
    } catch {
      field.current?.focus();
      field.current?.select();
      notify(t("Select and copy the text manually."), "info");
    }
  }

  async function saveWord() {
    setSaving(true);
    setFailed(false);
    try {
      const { reviewedWord } = await import("@/lib/pdf/toolkit/text");
      const blob = await reviewedWord(text);
      // A new extraction may have replaced this result while Word was loading.
      if (field.current) downloadBlob(blob, name.replace(/\.txt$/i, ".docx"));
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-3 text-sm text-emerald-950">
      <p className="leading-5">{copy.hint}</p>
      <button type="button" className="min-h-11 font-semibold underline underline-offset-4"
        aria-expanded={compare} onClick={() => setCompare(!compare)}>
        {copy.compare}
      </button>
      {compare && (
        <div className="space-y-2">
          <select aria-label={t("Preview page")} className="min-h-11 w-full rounded-md border border-line bg-white px-3"
            value={page} onChange={event => setPage(Number(event.target.value))}>
            {pages.map(number => <option key={number} value={number}>{t("Page")} {number}</option>)}
          </select>
          <div className="max-h-[36vh] overflow-auto">
            <PdfPreview bytes={bytes} page={page} />
          </div>
        </div>
      )}
      <label className="block font-semibold">
        {label}
        <textarea ref={field} rows={8} spellCheck={false} autoCorrect="off" autoCapitalize="off"
          className="mt-1 block w-full resize-y rounded-md border border-emerald-300 bg-white p-3 text-base font-normal leading-6 text-ink focus:outline-brand-600"
          readOnly={saving} value={text} onChange={event => change(event.target.value)} />
      </label>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={action} disabled={empty} onClick={copyText}>
          <Copy aria-hidden="true" size={16} />{t("Copy text")}
        </button>
        {text !== original && (
          <button type="button" className={action} disabled={saving}
            onClick={() => {
              if (window.confirm(copy.discard)) {
                change(original);
                field.current?.focus();
              }
            }}>
            <RotateCcw aria-hidden="true" size={16} />{copy.reset}
          </button>
        )}
      </div>
      <p className="break-all">{name} · {displayFileSize(txt.size, locale)}</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={action + " flex-auto"} disabled={empty} onClick={() => downloadBlob(txt, name)}>
          <Download aria-hidden="true" size={16} />{t("Download file")}
        </button>
        <button type="button" className={action + " flex-auto"} disabled={empty || saving} onClick={saveWord}>
          {saving ? <Loader2 className="animate-spin" aria-hidden="true" size={16} /> : <Download aria-hidden="true" size={16} />}
          Word (.docx)
        </button>
      </div>
      {failed && <p role="alert">{copy.wordError}</p>}
    </div>
  );
}
