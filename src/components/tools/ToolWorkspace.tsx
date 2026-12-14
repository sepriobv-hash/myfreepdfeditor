"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { SampleFiles } from "./SampleFiles";
import { UploadDropzone } from "@/components/editor/UploadDropzone";
import { useLocale, useTranslation } from "@/components/i18n/LocaleProvider";
import { useToast } from "@/components/ui/Toaster";
import { storePendingUpload } from "@/lib/editor/uploadHandoff";
import { getLocalizedPath } from "@/lib/localePaths";
import type { PdfTool } from "@/lib/pdfTools";
import { fileSizeBucket, trackUsageEvent } from "@/lib/usage/client";

// Render the file picker in the initial document. PDF engines and OCR assets
// remain behind user actions in each panel.
const MergePdfPanel = dynamic(
  () => import("./MergePdfPanel").then(module => module.MergePdfPanel),
);
const CompressPdfPanel = dynamic(
  () => import("./CompressPdfPanel").then(module => module.CompressPdfPanel),
);
const ToolkitPanel = dynamic(
  () => import("./workflows/ToolkitPanel").then(module => module.ToolkitPanel),
);

export function ToolWorkspace({ slug, workflow, uploadTitle, screen }: Pick<PdfTool, "slug" | "workflow" | "uploadTitle"> & {screen:import("@/lib/documents/screenCopy").ScreenCopy}) {
  const t = useTranslation();
  const locale = useLocale();
  const { notify } = useToast();
  const [isOpening, setIsOpening] = useState(false);
  const busy = useRef(false);

  useEffect(() => {
    trackUsageEvent("landing_view", { page: slug });
  }, [slug]);

  async function openEditor(file: File, source = slug) {
    if (busy.current) return;
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      notify(t("Please choose a valid PDF file."), "error");
      return;
    }
    busy.current = true;
    setIsOpening(true);
    try {
      const fileSize = fileSizeBucket(file.size);
      trackUsageEvent("upload_started", { source, fileSizeBucket: fileSize });
      const uploadId = await storePendingUpload(file);
      trackUsageEvent("upload_success", { source, fileSizeBucket: fileSize });
      window.location.assign(getLocalizedPath(locale, `/editor?uploadId=${encodeURIComponent(uploadId)}&tool=${slug}`));
    } catch {
      busy.current = false;
      setIsOpening(false);
      trackUsageEvent("upload_failed", { source });
      notify(t("Could not prepare this PDF."), "error");
    }
  }

  return (
    <div className="min-w-0 rounded-xl border border-[#d6cbbd] bg-white p-2.5 shadow-panel sm:p-3">
      {workflow === "merge" ? <MergePdfPanel />
        : workflow === "compress" ? <CompressPdfPanel />
        : workflow && workflow !== "editor" ? <ToolkitPanel workflow={workflow} slug={slug} screen={screen} />
        : (
          <>
            <UploadDropzone
              onFile={openEditor}
              isLoading={isOpening}
              onChoose={() => trackUsageEvent("upload_clicked", { source: slug })}
              wide
              copy={{ title: uploadTitle, button: "Choose PDF" }}
            />
            {!isOpening && <SampleFiles slug={slug} onReady={files => void openEditor(files[0], "sample")} />}
          </>
        )}
    </div>
  );
}
