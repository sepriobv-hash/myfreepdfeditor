import { screenCopy } from "./screenCopy";
import type { PdfTool } from "../pdfTools";
import type { SupportedLocale } from "../localePaths";
import { copy } from "./copy";
import { labels } from "./labels";
import { tasks, taskSlugs, type Task } from "./tasks";

// Shared by the new pages and the contextual links back from their neighbours.
export const related: Record<Task, string[]> = {
  blank: [
    "delete-pdf-pages",
    "reorder-pdf-pages",
    "ocr-pdf",
    "resize-pdf-pages",
    "split-pdf",
    "compress-pdf",
  ],
  resize: [
    "merge-pdf",
    "rotate-pdf",
    "crop-pdf",
    "compress-pdf",
    "crop-shipping-label",
    "remove-blank-pdf-pages",
  ],
  label: [
    "crop-pdf",
    "rotate-pdf",
    "resize-pdf-pages",
    "extract-pdf-pages",
    "split-pdf",
    "merge-pdf",
  ],
  compare: [
    "pdf-to-text",
    "ocr-pdf",
    "highlight-pdf",
    "annotate-pdf",
    "edit-pdf-text",
    "pdf-to-markdown",
  ],
  markdown: [
    "pdf-to-text",
    "scanned-pdf-to-text",
    "ocr-pdf",
    "pdf-to-word",
    "compare-pdf",
    "extract-pdf-pages",
  ],
};

export function documentTool(
  task: Task,
  locale: SupportedLocale,
  t = (message: string) => message,
): PdfTool {
  const {
    title,
    shortTitle,
    description,
    useCase,
    action,
    limitation,
    question,
    answer,
  } = copy[locale][task];
  const l = labels[locale];
  return {
    title,
    shortTitle,
    description,
    useCase,
    limitation,
    h1: title,
    intro: description,
    slug: taskSlugs[task],
    category:
      task === "compare"
        ? "Annotate"
        : task === "markdown"
          ? "Convert"
          : "Organize",
    uploadTitle: title,
    uploadDescription: description,
    priority: "0.8",
    related: related[task],
    steps: [
      task === "compare"
        ? l.chooseTwo
        : task === "markdown"
          ? t("Open your PDF on this device.")
          : screenCopy[locale].choose,
      action,
      task === "label"
        ? l.print
        : task === "compare"
          ? l.diffCheck
          : task === "markdown"
            ? l.mdCheck
            : t("Check the result and download your PDF."),
    ],
    faqs: [
      { question, answer },
      ...(task === "label"
        ? [
            {
              question: copy[locale].label.screenQuestion,
              answer: copy[locale].label.screenAnswer,
            },
          ]
        : []),
      {
        question: t("Is this tool free?"),
        answer: t(
          "Yes. No account is needed and no watermark is added to your PDF.",
        ),
      },
      {
        question: t("Are my PDF files uploaded to a server?"),
        answer: t(
          "PDF processing happens on your device. Temporary browser storage may be used to open a selected PDF in the editor.",
        ),
      },
    ],
  };
}
export const englishDocumentTools = tasks.map((task) =>
  documentTool(task, "en"),
);
