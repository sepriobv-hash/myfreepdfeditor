import { documentTool } from "./documents/catalog";
import { taskFor } from "./documents/tasks";
import { reviewCopy } from "./textReviewCopy";
import { applySearchCopy } from "./toolSearchCopy";
import { additionalToolContent } from "./additionalPdfTools";
import { extraToolCopy } from "./extraToolCopy";
import type { AddedLocale } from "./extraLocalePacks";
import { toolEducation } from "./toolEducation";
import type { PdfTool } from "./pdfTools";
import type { SupportedLocale } from "./i18n";
import { translators } from "./translations";
import names from "./translations/toolNames.json";
const instructions: Record<string, string> = {
  "edit-pdf": "Edit text, images, signatures and pages directly in your browser.",
  "edit-pdf-text": "Select detected text and adjust its visual replacement in Properties.",
  "sign-pdf": "Draw or upload your signature, place it on the PDF and download the result.",
  "merge-pdf": "Combine PDFs in the order you choose. Keep every page or select a different range from each file.",
  "compress-pdf": "Choose a quality level and let the browser compare lossless optimization with a smaller image-based copy before downloading the best result.",
  "add-text-to-pdf": "Choose the Text tool, click on the page and type your text in Properties.",
  "add-image-to-pdf": "Add a PNG, JPEG or WebP image, then resize and position it on the page.",
  "annotate-pdf": "Add text notes, shapes, drawings and highlights to your PDF.",
  "highlight-pdf": "Choose Highlight and drag over an area. Adjust color and opacity in Properties.",
  "reorder-pdf-pages": "Use the page sidebar to move pages up or down before downloading.",
  "delete-pdf-pages": "Remove unwanted pages in the sidebar and check the remaining pages before downloading.",
  "draw-on-pdf": "Choose Draw, drag on the page and adjust the stroke color and width.",
};

function toolLimit(tool: PdfTool) {
  return tool.workflow === "merge"
    ? "Combine 2 to 30 PDFs up to 250 MB in total. Unlock protected files first."
    : tool.workflow === "compress"
      ? "Compression supports up to 100 MB and 100 pages. Image-based compression can remove selectable text, links and form fields; lossless optimization preserves page content."
      : tool.slug === "sign-pdf"
        ? "A drawn or uploaded signature is a visual signature. This tool does not provide identity verification or a qualified electronic signature."
        : tool.slug === "delete-pdf-pages" ? "Keep at least one page in the document. Review the remaining thumbnails and export a new copy after deleting unwanted pages."
        : tool.slug === "reorder-pdf-pages" ? "The exported PDF follows the order shown in the sidebar. Inspect the thumbnails and final download; your original local file is not overwritten."
        : ["annotate-pdf", "draw-on-pdf", "highlight-pdf"].includes(tool.slug) ? "Notes, shapes and drawings are visual additions to the exported page. They are not a collaborative comment thread, OCR or secure redaction."
        : tool.slug === "add-image-to-pdf" ? "Add a PNG, JPEG or WebP image, then resize and position it on the page."
        : "Text replacement is visual, not secure redaction. Scanned documents do not have editable text without OCR. Keep your original file and check the downloaded copy.";
}

const compressionPractice: Partial<Record<SupportedLocale, string>> = {
  en: "Choose Try a sample PDF to open a 1.2 MB image. Set the target to 500 KB and start with Balanced. Compare the downloaded size with the target, then zoom in to check the image.",
  nl: "Kies Probeer een voorbeeld-PDF. Stel bij het bestand van 1,2 MB de gewenste grootte in op 500 KB. Klik op PDF verkleinen. Controleer de nieuwe bestandsgrootte en zoom in op de afbeelding.",
  "pt-BR": "Clique em Testar com um PDF de exemplo. Escolha 500 KB para a imagem de 1,2 MB e clique em Comprimir PDF. Confira o tamanho do arquivo baixado e amplie a imagem para verificar a qualidade.",
};

export function localizeTool(tool: PdfTool, locale: SupportedLocale): PdfTool {
  const t = translators[locale];
  const task = taskFor(tool.slug);
  if (task) return documentTool(task, locale, t);
  const entry = extraToolCopy[locale as AddedLocale]?.[tool.slug];
  const added = additionalToolContent.find(item => item.slug === tool.slug);
  const title = entry?.title ?? (added ? t(added.name) :
    locale === "en" ? tool.title : (names[locale as keyof typeof names] as Record<string, string>)[tool.slug]);
  if (!title || (!added && !instructions[tool.slug])) throw new Error(`Missing localized tool: ${locale}/${tool.slug}`);

  // Tool-specific steps and real output formats are shared across all locales.
  // Some pages have a more detailed, locally written introduction or walkthrough.
  const action = added ? t(added.action) : t(instructions[tool.slug]);
  const intro = added && (tool.workflow === "split" || tool.workflow === "pdf-to-text")
    ? t(added.intro)
    : tool.workflow === "merge" ? action
    : entry?.description ?? (added ? t(added.intro) : locale === "en" ? tool.intro : action);
  const limitation = entry?.limitation ?? t(added ? added.limit : toolLimit(tool));
  const education = toolEducation[tool.slug];
  let steps = entry?.steps ?? (added
    ? [t("Choose files"), action, t("Review the result and download your file.")]
    : tool.workflow === "merge"
      ? [t("Choose two or more PDFs."), t(education.answer), t("Check the result and download your PDF.")]
      : tool.workflow === "compress"
        ? [t("Choose a PDF to compress"), t("Choose Strong, Balanced or High quality, then start compression."), t("Check the result and download your PDF.")]
        : [t("Open your PDF on this device."), action, t("Check the result and download your PDF.")]);

  if (tool.slug === "pdf-to-text" || tool.slug === "scanned-pdf-to-text") {
    steps = [...steps.slice(0, 2), reviewCopy[locale].hint];
  }

  const faqs: PdfTool["faqs"] = [];
  if (added && "faq" in added) faqs.push({ question: t(added.faq.question), answer: t(added.faq.answer) });
  if (education) faqs.push({ question: t(education.question), answer: t(education.answer) });
  faqs.push(
    { question: t("Is this tool free?"), answer: t("Yes. No account is needed and no watermark is added to your PDF.") },
    { question: t("Are my PDF files uploaded to a server?"), answer: t("PDF processing happens on your device. Temporary browser storage may be used to open a selected PDF in the editor.") },
  );
  if (!added) faqs.push({ question: t("What should I know before using this tool?"), answer: limitation });

  return applySearchCopy({
    ...tool, title, h1: title, shortTitle: locale === "en" ? tool.shortTitle : title,
    description: locale === "en" && !added && tool.workflow !== "merge" ? tool.description : intro,
    intro, steps, limitation, faqs,
    uploadTitle: added || entry ? title : t("Drop your PDF here"),
    uploadDescription: intro,
    useCase: (tool.workflow === "compress" ? compressionPractice[locale] : undefined)
      ?? t(added ? added.example : education.useCase),
  }, locale);
}
