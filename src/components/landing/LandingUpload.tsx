"use client";

import { useBrowserReady, useFilePicker } from "@/hooks/useFilePicker";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, FileText, Play, Upload } from "lucide-react";
import { useTranslation } from "@/components/i18n/LocaleProvider";
import { useFileDrop } from "@/hooks/useFileDrop";
import type { ReactNode } from "react";
import type { DemoLabels } from "./homeContent";
import { Practice } from "./Practice";
import s from "./home.module.css";
import { useToast } from "@/components/ui/Toaster";
import { storePendingUpload } from "@/lib/editor/uploadHandoff";
import { getLocalizedPath, type SupportedLocale } from "@/lib/localePaths";
import { fetchSamplePdf, getSampleLabels } from "@/lib/samplePdf";
import { fileSizeBucket, trackUsageEvent } from "@/lib/usage/client";

function useOpenPdf(locale: SupportedLocale) {
  const t = useTranslation();
  const { notify } = useToast();
  const [isOpening, setIsOpening] = useState(false);
  const busy = useRef(false);
  const [sampleLabel, sampleError] = getSampleLabels(locale);


  async function openPdf(choice: File | "sample") {
    if (busy.current) return;
    if (choice !== "sample" && choice.type !== "application/pdf" && !choice.name.toLowerCase().endsWith(".pdf")) {
      notify(t("Please choose a valid PDF file."), "error");
      return;
    }

    busy.current = true;
    setIsOpening(true);
    try {
      const file = choice === "sample" ? await fetchSamplePdf() : choice;
      const source = choice === "sample" ? "sample" : "homepage";
      const fileSize = fileSizeBucket(file.size);
      trackUsageEvent("upload_started", { source, fileSizeBucket: fileSize });
      const uploadId = await storePendingUpload(file);
      trackUsageEvent("upload_success", { source, fileSizeBucket: fileSize });
      window.location.assign(getLocalizedPath(locale, `/editor?uploadId=${encodeURIComponent(uploadId)}`));
    } catch {
      busy.current = false;
      setIsOpening(false);
      trackUsageEvent("upload_failed", { source: choice === "sample" ? "sample" : "homepage" });
      notify(choice === "sample" ? sampleError : t("Could not prepare this PDF."), "error");
    }
  }

  return { isOpening, openPdf, sampleLabel };
}

export function SampleButton({ locale }: { locale: SupportedLocale }) {
  const { openPdf, isOpening, sampleLabel } = useOpenPdf(locale);
  const ready = useBrowserReady();
  return (
    <button className={s.primary} type="button" onClick={() => void openPdf("sample")} disabled={isOpening || !ready}>
      <FileText size={17} />{sampleLabel}<ArrowUpRight size={16} />
    </button>
  );
}

export function LandingUpload({ locale, labels, children, checks }: {
  locale: SupportedLocale; labels: DemoLabels; children: ReactNode; checks: ReactNode;
}) {
  const t = useTranslation();
  const { isOpening, openPdf } = useOpenPdf(locale);
  const [expanded, setExpanded] = useState(false);
  const picker = useFilePicker(files => void openPdf(files[0]));
  const { dragging, dropProps } = useFileDrop(files => void openPdf(files[0]), isOpening);

  useEffect(() => {
    trackUsageEvent("landing_view", { page: "home", locale });
  }, [locale]);

  return (
    <section className={s.hero} aria-busy={isOpening} {...dropProps}>
      <div className={s.lead}>
        <div className={s.intro}>
          {children}
          <div className={s.actions}>
            <input ref={picker.ref} type="file" accept="application/pdf,.pdf" aria-label={t("Choose PDF")}
              className="hidden" disabled={isOpening} onChange={picker.onChange} />
            <button type="button" className={s.primary} disabled={isOpening || !picker.ready}
              onClick={() => {
                trackUsageEvent("upload_clicked", { source: "homepage", locale });
                picker.ref.current?.click();
              }}>
              <Upload size={19} />{isOpening ? t("Opening PDF…") : t("Choose PDF")}
            </button>
            <button type="button" className={s.secondary} disabled={isOpening || !picker.ready}
              aria-haspopup="dialog" onClick={() => setExpanded(true)}>
              <Play size={17} />{labels[0]}
            </button>
          </div>
          {checks}
        </div>
        <div className={s.preview}>
          <Practice labels={labels} expanded={expanded} onExpand={() => setExpanded(true)} onClose={() => setExpanded(false)} />
        </div>
      </div>
      <h2 className={dragging ? s.drop : "sr-only"}>{t("Drop your PDF here")}</h2>
    </section>
  );
}
