"use client";

import { useBrowserReady } from "@/hooks/useFilePicker";

import { useEffect, useRef, useState } from "react";
import { FileText, Loader2, ScanText } from "lucide-react";
import { useLocale, useTranslation } from "@/components/i18n/LocaleProvider";
import { useToast } from "@/components/ui/Toaster";
import { practiceCopy } from "@/lib/practiceCopy";
import { fetchSamplePdf, getSampleLabels, type SampleName } from "@/lib/samplePdf";

const examples: Record<string, SampleName[]> = {
  "merge-pdf": ["editing", "pages"],
  "split-pdf": ["pages"],
  "extract-pdf-pages": ["pages"],
  "rotate-pdf": ["pages"],
  "crop-pdf": ["pages"],
  "pdf-to-png": ["pages"],
  "pdf-to-jpg": ["pages"],
  "pdf-to-text": ["pages"],
  "ocr-pdf": ["mixed"],
  "scanned-pdf-to-text": ["mixed"],
  "pdf-to-word": ["editing"],
  "compress-pdf": ["compression"],
};

export function SampleFiles({ slug, onReady }: { slug: string; onReady: (files: File[]) => void }) {
  const locale = useLocale();
  const [label, error] = getSampleLabels(locale);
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
      const files = await Promise.all(names.map(name => fetchSamplePdf(name, task.signal)));
      if (!task.signal.aborted) onReady(files);
    } catch {
      if (!task.signal.aborted) notify(error, "error");
    } finally {
      if (!task.signal.aborted) setLoading(null);
      controller.current = null;
    }
  }

  function option(names: SampleName[], primary: boolean) {
    const scan = names[0] === "mixed";
    const Icon = scan ? ScanText : FileText;
    return (
      <button type="button" disabled={!!loading || !ready} onClick={() => void load(names)}
        data-example={primary ? slug : undefined} data-scan-sample={scan ? slug : undefined}
        className="inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-medium text-muted hover:text-brand-700 hover:underline">
        {loading === names[0]
          ? <Loader2 aria-hidden="true" size={16} className="shrink-0 animate-spin" />
          : <Icon aria-hidden="true" size={16} className="shrink-0" />}
        {scan ? practiceCopy[locale].scan : names.length > 1 ? t("Try two sample PDFs") : label}
      </button>
    );
  }

  return (
    <div className="mt-1 flex min-w-0 max-w-full flex-col items-center">
      {option(samples, true)}
      {slug === "pdf-to-text" && option(["mixed"], false)}
    </div>
  );
}
