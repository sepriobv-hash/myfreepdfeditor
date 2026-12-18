"use client";

import { useBrowserReady } from "@/hooks/useFilePicker";

import { useEffect, useRef, useState } from "react";
import { FileText, Loader2, ScanText } from "lucide-react";
import { useLocale, useTranslation } from "@/components/i18n/LocaleProvider";
import { useToast } from "@/components/ui/Toaster";
import { filePractice, practiceCopy } from "@/lib/practiceCopy";
import { fetchSample, getSampleLabels, type SampleName } from "@/lib/samplePdf";

const examples: Record<string, SampleName[]> = {
  "remove-blank-pdf-pages": ["blanks"],
  "resize-pdf-pages": ["sizes"],
  "crop-shipping-label": ["labels"],
  "compare-pdf": ["old", "new"],
  "pdf-to-markdown": ["notes"],
  "edit-pdf": ["editing"],
  "edit-pdf-text": ["editing"],
  "add-text-to-pdf": ["editing"],
  "add-image-to-pdf": ["editing"],
  "add-shapes-to-pdf": ["editing"],
  "sign-pdf": ["editing"],
  "annotate-pdf": ["editing"],
  "highlight-pdf": ["editing"],
  "draw-on-pdf": ["editing"],
  "reorder-pdf-pages": ["pages"],
  "delete-pdf-pages": ["pages"],
  "duplicate-pdf-pages": ["pages"],
  "fill-pdf": ["form"],
  "flatten-pdf-form": ["form"],
  "redact-pdf": ["editing"],
  "jpg-to-pdf": ["chart-1.jpg", "chart-2.jpg"],
  "png-to-pdf": ["chart-1.png", "chart-2.png"],
  "word-to-pdf": ["document-sample.docx"],
  "merge-pdf": ["editing", "pages"],
  "split-pdf": ["pages"],
  "extract-pdf-pages": ["pages"],
  "rotate-pdf": ["pages"],
  "crop-pdf": ["margins"],
  "pdf-to-png": ["pages"],
  "pdf-to-jpg": ["pages"],
  "pdf-to-text": ["pages"],
  "ocr-pdf": ["mixed"],
  "scanned-pdf-to-text": ["mixed"],
  "pdf-to-word": ["editing"],
  "compress-pdf": ["compression"],
};

export function SampleFiles({
  slug,
  onReady,
  screenshot,
  folded,
  scanExample,
}: {
  scanExample?: boolean;
  folded?: string;
  screenshot?: string;
  slug: string;
  onReady: (files: File[]) => void;
}) {
  const locale = useLocale();
  const [label, error] = getSampleLabels(locale);
  const [images, word, fileError] = filePractice[locale];
  const formatLabel =
    slug === "word-to-pdf"
      ? word
      : slug === "jpg-to-pdf" || slug === "png-to-pdf"
        ? images
        : undefined;
  const t = useTranslation();
  const ready = useBrowserReady();
  const { notify } = useToast();
  const controller = useRef<AbortController | null>(null);
  const [loading, setLoading] = useState<SampleName | null>(null);
  useEffect(() => () => controller.current?.abort(), []);
  const samples = examples[slug];
  if (!samples) return null;

  async function load(names: SampleName[]) {
    if (controller.current) return;
    const task = new AbortController();
    controller.current = task;
    setLoading(names[0]);
    try {
      const files = await Promise.all(
        names.map((name) => fetchSample(name, task.signal, locale)),
      );
      if (!task.signal.aborted) onReady(files);
    } catch {
      if (!task.signal.aborted)
        notify(formatLabel ? fileError : error, "error");
    } finally {
      if (!task.signal.aborted) setLoading(null);
      controller.current = null;
    }
  }

  function option(names: SampleName[], primary: boolean) {
    const scan = names[0] === "mixed";
    const screen = names[0] === "label-screen.png";
    const fold = names[0] === "fold-screen.png";
    const Icon = scan ? ScanText : FileText;
    return (
      <button
        type="button"
        disabled={!!loading || !ready}
        onClick={() => void load(names)}
        data-fold-sample={fold ? slug : undefined}
        data-screen-sample={screen ? slug : undefined}
        data-example={primary ? slug : undefined}
        data-scan-sample={scan ? slug : undefined}
        className="inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-medium text-muted hover:text-brand-700 hover:underline"
      >
        {loading === names[0] ? (
          <Loader2
            aria-hidden="true"
            size={16}
            className="shrink-0 animate-spin"
          />
        ) : (
          <Icon aria-hidden="true" size={16} className="shrink-0" />
        )}
        {fold
          ? folded
          : screen
            ? screenshot
            : (formatLabel ??
              (scan
                ? practiceCopy[locale].scan
                : names.length > 1
                  ? t("Try two sample PDFs")
                  : label))}
      </button>
    );
  }

  return (
    <div className="mt-1 flex min-w-0 max-w-full flex-col items-center">
      {screenshot && option(["label-screen.png"], false)}
      {folded && option(["fold-screen.png"], false)}
      {option(samples, true)}
      {(slug === "pdf-to-text" || scanExample) && option(["mixed"], false)}
    </div>
  );
}
