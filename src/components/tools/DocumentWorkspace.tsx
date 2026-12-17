"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { FileUp, RotateCcw } from "lucide-react";
import { useFilePicker } from "@/hooks/useFilePicker";
import { useFileDrop } from "@/hooks/useFileDrop";
import { usePendingToolUpload } from "@/hooks/usePendingToolUpload";
import { useLocale, useTranslation } from "@/components/i18n/LocaleProvider";
import { getLocalizedPath, localeOptions } from "@/lib/localePaths";
import type { Labels } from "@/lib/documents/labels";
import { taskSlugs, type Task, type Sheet } from "@/lib/documents/tasks";
import type { DocumentText } from "@/lib/documents/text";
import { trackUsageEvent } from "@/lib/usage/client";
import { errorKey, type Job, type Output } from "@/lib/pdf/toolkit/core";
import { downloadBlob } from "@/lib/utils";
import { PasteScreenshot } from "./PasteScreenshot";
import type { ScreenCopy } from "@/lib/documents/screenCopy";
import {
  documentAccept,
  isScreenshot,
  isPdf,
} from "@/lib/documents/screenshots";
import { SampleFiles } from "./SampleFiles";
import s from "./documents.module.css";

const PaperEditor = dynamic(() => import("./PaperEditor"));
const TextEditor = dynamic(() => import("./TextEditor"));

export function DocumentWorkspace({
  task,
  l,
  screen,
}: {
  task: Task;
  l: Labels;
  screen: ScreenCopy;
}) {
  const slug = taskSlugs[task];
  const t = useTranslation(),
    locale = useLocale();
  const [scanMode, setScanMode] = useState<"off" | "mixed" | "all">("off");
  const [language, setLanguage] = useState(locale);
  const [retry, setRetry] = useState<File>();
  const [files, setFiles] = useState<File[]>([]);
  const [sheets, setSheets] = useState<Sheet[]>([]);
  const [docs, setDocs] = useState<DocumentText[]>([]);
  const [loading, setLoading] = useState<number | null>(null);
  const [error, setError] = useState("");
  const controller = useRef<AbortController | null>(null);
  const sample = useRef(false);
  const pair = task === "compare";
  const text = pair || task === "markdown";
  const complete = !!(sheets.length || docs.length);
  useEffect(() => {
    trackUsageEvent("landing_view", { page: slug });
    return () => {
      controller.current?.abort();
      controller.current = null;
    };
  }, [slug]);

  function reset() {
    controller.current?.abort();
    controller.current = null;
    setLoading(null);
    setFiles([]);
    setRetry(undefined);
    setSheets([]);
    setDocs([]);
    setError("");
    sample.current = false;
  }
  async function run(
    kind: "upload" | "export",
    work: (job: Job) => Promise<void>,
  ) {
    if (controller.current) return;
    const control = new AbortController();
    controller.current = control;
    const signal = control.signal;
    setError("");
    setLoading(0);
    const meta = { source: sample.current ? "sample" : slug, page: slug };
    trackUsageEvent(
      kind === "upload" ? "upload_started" : "export_started",
      meta,
    );
    try {
      await work({
        signal,
        progress: (n) => {
          if (!signal.aborted) setLoading(n);
        },
      });
      if (!signal.aborted)
        trackUsageEvent(
          kind === "upload" ? "upload_success" : "export_success",
          meta,
        );
    } catch (e) {
      if (!signal.aborted) {
        setError(errorKey(e));
        trackUsageEvent(
          kind === "upload" ? "upload_failed" : "export_failed",
          meta,
        );
      }
    } finally {
      if (controller.current === control) {
        controller.current = null;
        setLoading(null);
      }
    }
  }
  function open(next: File[], practice = false) {
    if (controller.current || complete || !next.length) return;
    const batch = practice ? next : [...files, ...next];
    const screenshots = !text && batch.every(isScreenshot);
    if (
      batch.length >
        (screenshots ? (task === "label" ? 40 : 50) : pair ? 2 : 1) ||
      (!screenshots && !batch.every(isPdf))
    ) {
      setError(
        !text
          ? screen.batch
          : pair && batch.length > 2
            ? l.chooseTwo
            : "Please choose a valid PDF file.",
      );
      return;
    }
    if (batch.reduce((n, f) => n + f.size, 0) > 100 * 1024 * 1024 && !pair) {
      setError("This file exceeds the browser processing limits.");
      return;
    }
    setError("");
    setRetry(undefined);
    if (pair && batch.length === 1) {
      setFiles(batch);
      return;
    }
    sample.current = practice;
    void run("upload", async (job) => {
      if (text) {
        const { readDocument } = await import("@/lib/documents/text");
        const parsed: DocumentText[] = [];
        for (const [i, file] of batch.entries()) {
          const options =
            !pair && scanMode !== "off"
              ? { language, all: scanMode === "all" }
              : undefined;
          try {
            parsed.push(
              await readDocument(
                file,
                {
                  signal: job.signal,
                  progress: (n) =>
                    job.progress(Math.round((100 * i + n) / batch.length)),
                },
                options,
              ),
            );
          } catch (e) {
            if (
              !pair &&
              !job.signal.aborted &&
              e instanceof Error &&
              ["NO_SELECTABLE_TEXT", "NO_OCR_TEXT"].includes(e.message)
            ) {
              setRetry(file);
              if (!options) setScanMode("mixed");
            }
            throw e;
          }
        }
        if (!job.signal.aborted) setDocs(parsed);
      } else if (screenshots && task === "label") {
        const { inspectImages } = await import("@/lib/documents/labelImages");
        const result = await inspectImages(batch, job);
        if (!job.signal.aborted) setSheets(result);
      } else {
        const { inspect } = await import("@/lib/documents/pages");
        const source = screenshots
          ? await (
              await import("@/lib/documents/imagePages")
            ).imageDocument(batch, {
              ...job,
              progress: (n) => job.progress(Math.round(n * 0.55)),
            })
          : batch[0];
        const result = await inspect(
          source,
          task,
          screenshots
            ? {
                ...job,
                progress: (n) => job.progress(55 + Math.round(0.45 * n)),
              }
            : job,
        );
        if (!job.signal.aborted) {
          setSheets(result);
          setFiles([source]);
        }
        return;
      }
      if (!job.signal.aborted) setFiles(batch);
    });
  }
  function save(create: (job: Job) => Promise<Output>) {
    void run("export", async (job) => {
      const result = await create(job);
      if (!job.signal.aborted) downloadBlob(result.blob, result.name);
    });
  }
  const picker = useFilePicker(open);
  const recognize = task === "markdown" && scanMode !== "off";
  const { dragging, dropProps } = useFileDrop(open, loading !== null);
  usePendingToolUpload(
    (file) => open([file]),
    () =>
      setError("The temporary file is no longer available. Choose it again."),
  );
  const scan =
    error ===
    "These pages have no selectable text. Use scan-to-text for page images.";
  return (
    <div
      id="workspace"
      tabIndex={-1}
      className={s.panel}
      aria-busy={loading !== null}
    >
      {!complete && loading === null && (
        <div {...dropProps} className={s.drop} data-active={dragging}>
          <FileUp size={32} color="#b93629" aria-hidden />
          {files.length > 0 && (
            <div>
              {l.older} · {files[0].name}{" "}
              <button type="button" className={s.link} onClick={reset}>
                {t("Remove")}
              </button>
            </div>
          )}
          <strong>
            {pair
              ? files.length
                ? l.newer
                : l.chooseTwo
              : text
                ? t("Drop your PDF here")
                : screen.choose}
          </strong>
          {task === "markdown" && (
            <div className={s.scanOptions}>
              <label>
                <input
                  type="checkbox"
                  checked={recognize}
                  onChange={(e) =>
                    setScanMode(e.target.checked ? "mixed" : "off")
                  }
                />
                {t("Use OCR on pages without selectable text")}
              </label>
              {recognize && (
                <>
                  <label>
                    {t("Document language")}
                    <select
                      value={language}
                      onChange={(e) =>
                        setLanguage(e.target.value as typeof locale)
                      }
                    >
                      {localeOptions.map(({ code, nativeLabel }) => (
                        <option key={code} value={code}>
                          {nativeLabel}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={scanMode === "all"}
                      onChange={(e) =>
                        setScanMode(e.target.checked ? "all" : "mixed")
                      }
                    />
                    {l.allOcr}
                  </label>
                  <small>
                    {t(
                      "Up to 20 pages. The language engine is downloaded from this site when needed. Recognition runs in a worker on your device.",
                    )}
                  </small>
                  {retry && (
                    <button
                      className={s.btn}
                      data-ocr-retry
                      onClick={() => open([retry], sample.current)}
                    >
                      OCR · {retry.name}
                    </button>
                  )}
                </>
              )}
            </div>
          )}
          <label className={s.primary}>
            {t(
              !text || (pair && !files.length) ? "Choose files" : "Choose PDF",
            )}
            <input
              type="file"
              accept={text ? ".pdf,application/pdf" : documentAccept}
              multiple={!text || (pair && !files.length)}
              ref={picker.ref}
              onChange={picker.onChange}
            />
          </label>
          <small>
            {text ? "PDF" : "PDF · PNG · JPG · WebP"} · 100 MB · {l.pages} ≤{" "}
            {task === "label" ? 40 : recognize ? 20 : 100}
            {!text && task !== "label" && " · " + t("Images") + " ≤ 50"}
          </small>
          {!text && <PasteScreenshot copy={screen} onFiles={open} />}
          {!files.length && (
            <SampleFiles
              scanExample={task === "markdown" && recognize}
              folded={task === "label" ? screen.fold : undefined}
              screenshot={task === "label" ? screen.sample : undefined}
              slug={slug}
              onReady={(batch) => open(batch, true)}
            />
          )}
        </div>
      )}
      {complete && (
        <div className={s.toolbar}>
          <strong>
            {!text && files.length > 1
              ? t("Images") + " (" + files.length + ")"
              : files.map((f) => f.name).join(" → ")}
          </strong>
          <button className={s.btn} disabled={loading !== null} onClick={reset}>
            <RotateCcw size={15} aria-hidden />
            {l.start}
          </button>
        </div>
      )}
      {complete && (
        <fieldset disabled={loading !== null} className={s.field}>
          {text ? (
            <TextEditor
              l={l}
              files={files}
              docs={docs}
              save={save}
              prepareOcr={
                task === "markdown" && !recognize
                  ? () => {
                      setRetry(files[0]);
                      setFiles([]);
                      setDocs([]);
                      setScanMode("mixed");
                      setError("");
                    }
                  : undefined
              }
            />
          ) : (
            <PaperEditor
              file={files[0]}
              task={task}
              screen={screen}
              sheets={sheets}
              l={l}
              save={save}
            />
          )}
        </fieldset>
      )}
      {loading !== null && (
        <div role="status" className={s.row}>
          {complete ? t("Create file") : t("Reading document…")}{" "}
          <progress value={loading} max={100} />
          {loading}%
          <button
            className={s.btn}
            onClick={() => {
              controller.current?.abort();
              controller.current = null;
              setLoading(null);
            }}
          >
            {t("Cancel")}
          </button>
        </div>
      )}
      {error && (
        <p role="alert" className={s.warning}>
          {error === l.chooseTwo ||
          error === l.missing ||
          error === screen.batch
            ? error
            : t(error)}{" "}
          {scan && (
            <a href={getLocalizedPath(locale, "/scanned-pdf-to-text")}>OCR →</a>
          )}
        </p>
      )}
    </div>
  );
}
export type Save = (create: (job: Job) => Promise<Output>) => void;
