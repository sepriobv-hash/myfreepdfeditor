"use client";

import { useBrowserReady } from "@/hooks/useFilePicker";

import { useEffect, useRef, useState } from "react";
import { FileText, Loader2 } from "lucide-react";
import { useLocale, useTranslation } from "@/components/i18n/LocaleProvider";
import { useToast } from "@/components/ui/Toaster";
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
  "pdf-to-word": ["editing"],
  "compress-pdf": ["compression"],
};

export function SampleFiles({ slug, onReady }: { slug: string; onReady: (files: File[]) => void }) {
  const [label, error] = getSampleLabels(useLocale());
  const t = useTranslation();
  const ready = useBrowserReady();
  const { notify } = useToast();
  const controller = useRef<AbortController | null>(null);
  const [loading, setLoading] = useState(false);
  useEffect(() => () => controller.current?.abort(), []);
  const samples = examples[slug];
  if (!samples) return null;

  async function load() {
    if (controller.current) return;
    const task = new AbortController();
    controller.current = task;
    setLoading(true);
    try {
      const files = await Promise.all(samples.map(name => fetchSamplePdf(name, task.signal)));
      if (!task.signal.aborted) onReady(files);
    } catch {
      if (!task.signal.aborted) notify(error, "error");
    } finally {
      if (!task.signal.aborted) setLoading(false);
      controller.current = null;
    }
  }

  return (
    <button type="button" disabled={loading || !ready} onClick={load} data-example={slug}
      className="mt-1 inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-medium text-muted hover:text-brand-700 hover:underline">
      {loading ? <Loader2 aria-hidden="true" size={16} className="animate-spin" /> : <FileText aria-hidden="true" size={16} />}
      {samples.length > 1 ? t("Try two sample PDFs") : label}
    </button>
  );
}
