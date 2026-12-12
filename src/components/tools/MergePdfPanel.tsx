"use client";

import { useEffect, useRef, useState } from "react";
import { Download, FilePlus2, Files, Loader2 } from "lucide-react";
import { useFileDrop } from "@/hooks/useFileDrop";
import { usePendingToolUpload } from "@/hooks/usePendingToolUpload";
import { getLocalizedPath } from "@/lib/localePaths";
import { storePendingUpload } from "@/lib/editor/uploadHandoff";
import { useLocale, useTranslation } from "@/components/i18n/LocaleProvider";
import { useToast } from "@/components/ui/Toaster";
import { cn, downloadBlob } from "@/lib/utils";
import { fileCountBucket, fileSizeBucket, pageCountBucket, trackUsageEvent } from "@/lib/usage/client";
import { inspectInput, mergePdfs, selectionStatus, type MergeInput } from "@/lib/pdf/toolkit/merge";
import { SampleFiles } from "./SampleFiles";
import { MergeQueue } from "./MergeQueue";

const MAX_FILES = 30;
const MAX_TOTAL_BYTES = 250 * 1024 * 1024;
const primary = "inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50";
const secondary = "mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md border border-line bg-white px-4 py-3 text-sm font-semibold text-ink hover:bg-paper disabled:opacity-50";

export function MergePdfPanel() {
  const t = useTranslation();
  const locale = useLocale();
  const [continuing, setContinuing] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const nextId = useRef(0);
  const abort = useRef<AbortController | null>(null);
  const [files, setFiles] = useState<MergeInput[]>([]);
  const [isMerging, setIsMerging] = useState(false);
  const [completed, setCompleted] = useState(0);
  const [result, setResult] = useState<{ blob: Blob; name: string } | null>(null);
  const { notify } = useToast();
  const disabled = isMerging || continuing;
  const { dragging, dropProps } = useFileDrop(addFiles, disabled);
  usePendingToolUpload(file => addFiles([file]), () => notify(t("The temporary file is no longer available. Choose it again."), "error"));
  useEffect(() => () => abort.current?.abort(), []);

  // Inspect one PDF at a time. A removed row must never receive a late response.
  const pending = files.find(item => !item.count && !item.error);
  useEffect(() => {
    if (!pending) return;
    let active = true;
    void inspectInput(pending.file).then(info => {
      if (!active) return;
      setFiles(current => current.map(item => item.id === pending.id ? { ...item, ...info } : item));
      trackUsageEvent(info.count ? "upload_success" : "upload_failed", {
        source: "merge-pdf", fileSizeBucket: fileSizeBucket(pending.file.size),
      });
    });
    return () => { active = false; };
  }, [pending]);

  function update(next: MergeInput[]) {
    setFiles(next);
    setResult(null);
  }

  function addFiles(selectedFiles: File[], source = "merge-pdf") {
    if (disabled || !selectedFiles.length) return;
    if (selectedFiles.some(file => file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf"))) {
      notify(t("Only PDF files can be merged."), "error");
      return;
    }
    if (files.length + selectedFiles.length > MAX_FILES) {
      notify(t("You can merge up to 30 PDFs at once."), "error");
      return;
    }
    const next = [...files, ...selectedFiles.map(file => ({ id: ++nextId.current, file, selection: "" }))];
    const totalBytes = next.reduce((total, item) => total + item.file.size, 0);
    if (totalBytes > MAX_TOTAL_BYTES) {
      notify(t("Choose PDFs with a combined size below 250 MB."), "error");
      return;
    }
    update(next);
    trackUsageEvent("upload_started", {
      source,
      fileCountBucket: fileCountBucket(next.length),
      fileSizeBucket: fileSizeBucket(totalBytes),
    });
  }

  const counts = files.map(file => selectionStatus(file).count);
  const ready = files.length >= 2 && counts.every(n => n > 0) && !disabled;
  async function mergeFiles() {
    if (!ready || abort.current) return;
    const controller = new AbortController();
    abort.current = controller;
    setIsMerging(true);
    setCompleted(0);
    setResult(null);
    const metadata = {
      source: "merge-pdf",
      fileCountBucket: fileCountBucket(files.length),
      pageCountBucket: pageCountBucket(counts.reduce((sum, n) => sum + n, 0)),
    };
    try {
      trackUsageEvent("export_started", metadata);
      const blob = await mergePdfs(files, controller.signal, setCompleted);
      controller.signal.throwIfAborted();
      const name = "merged-pdf.pdf";
      setResult({ blob, name });
      downloadBlob(blob, name);
      trackUsageEvent("export_success", { ...metadata, outputSizeBucket: fileSizeBucket(blob.size) });
      notify(t("Your merged PDF is ready."), "success");
    } catch (error) {
      if (controller.signal.aborted) {
        notify(t("Processing cancelled. Your original file is unchanged."), "info");
      } else {
        trackUsageEvent("export_failed", { source: "merge-pdf" });
        notify(error instanceof Error && /encrypt|password/i.test(error.message)
          ? t("One of these PDFs is password protected and cannot be merged.")
          : t("These PDF files could not be merged."), "error");
      }
    } finally {
      abort.current = null;
      setIsMerging(false);
    }
  }

  async function compressResult() {
    if (!result || continuing) return;
    setContinuing(true);
    try {
      const file = new File([result.blob], result.name, { type: "application/pdf" });
      const id = await storePendingUpload(file);
      window.location.assign(getLocalizedPath(locale, `/compress-pdf?uploadId=${encodeURIComponent(id)}`));
    } catch {
      notify(t("Could not prepare this PDF."), "error");
      setContinuing(false);
    }
  }

  return (
    <div className="p-1.5 sm:p-3">
      <div
        className={cn(
          "flex items-center justify-center rounded-lg border border-dashed text-center transition-colors",
          files.length ? "px-3 py-2" : "min-h-52 flex-col px-4 py-6 sm:px-6 sm:py-8",
          dragging ? "border-brand-500 bg-brand-50" : "border-[#b8ab9d] bg-paper",
        )}
        {...dropProps}
      >
        {!files.length && (
          <>
            <div className="flex size-12 items-center justify-center rounded-md bg-brand-50 text-brand-700">
              <Files aria-hidden="true" size={24} />
            </div>
            <h2 className="mt-4 text-xl font-semibold text-ink">{t("Choose PDF files to merge")}</h2>
            <p className="mt-2 text-sm leading-6 text-muted">2–{MAX_FILES} {t("files")} · 250 MB</p>
          </>
        )}
        <button type="button" className={files.length ? "inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-brand-700" : primary + " mt-5"}
          disabled={disabled}
          onClick={() => {
            trackUsageEvent("upload_clicked", { source: "merge-pdf" });
            inputRef.current?.click();
          }}>
          <FilePlus2 aria-hidden="true" size={16} /> {t(files.length ? "Add PDFs" : "Choose PDFs")}
        </button>
        {!files.length && <SampleFiles slug="merge-pdf" onReady={samples => addFiles(samples, "sample")} />}
        <input ref={inputRef} className="hidden" type="file" accept="application/pdf,.pdf" multiple disabled={disabled}
          onChange={event => {
            addFiles(Array.from(event.target.files ?? []));
            event.currentTarget.value = "";
          }} />
      </div>
      {files.length > 0 && (
        <div className="mt-4">
          <MergeQueue files={files} disabled={disabled} update={update} />
          <button type="button" disabled={!ready} className={primary + " mt-3 w-full"} onClick={mergeFiles}>
            {isMerging
              ? <><Loader2 aria-hidden="true" className="size-4 animate-spin" />{t("Merging PDFs...")} {completed}/{files.length}</>
              : <><Files aria-hidden="true" size={16} />{t("Merge PDFs")}</>}
          </button>
          {isMerging && <button className={secondary} type="button" onClick={() => abort.current?.abort()}>{t("Cancel")}</button>}
        </div>
      )}
      {result && (
        <>
          <button type="button" className={secondary} onClick={() => downloadBlob(result.blob, result.name)}>
            <Download aria-hidden="true" size={16} /> {t("Download merged PDF again")}
          </button>
          <button type="button" disabled={continuing} className={secondary} onClick={compressResult}>
            {t("Continue")} → {t("Compress PDF")}
          </button>
        </>
      )}
    </div>
  );
}
