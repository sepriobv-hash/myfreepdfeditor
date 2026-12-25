import type { SupportedLocale } from "./localePaths";

type Release = {
  date: string;
  locales: readonly SupportedLocale[];
  paths: readonly string[];
};

// A release covers only the named editions as they existed on its publication
// day. A future route or language must not inherit an older edition's date.
// Append a dated entry for substantial visible changes. Omit unknown dates.
const releases: readonly Release[] = [
  {
    date: "2026-12-25",
    locales: ["en", "nl", "de", "fr", "es", "it", "pt-BR", "id", "tr", "pl", "hi"],
    paths: ["/extract-pdf-pages", "/compress-pdf", "/pdf-to-text"],
  },
  {
    // The margin, comparison, label and Markdown changes went live on December 18.
    date: "2026-12-18",
    locales: ["en", "nl", "de", "fr", "es", "it", "pt-BR", "id", "tr", "pl", "hi"],
    paths: ["/", "/all-tools", "/crop-pdf", "/pdf-to-markdown", "/compare-pdf", "/crop-shipping-label"],
  },
  {
    date: "2026-12-14",
    locales: ["pt-BR", "id", "tr", "pl", "hi"],
    paths: [
      "/about", "/terms", "/privacy", "/add-image-to-pdf", "/add-shapes-to-pdf", "/add-text-to-pdf",
      "/annotate-pdf", "/compress-pdf", "/crop-pdf", "/delete-pdf-pages", "/draw-on-pdf",
      "/duplicate-pdf-pages", "/edit-pdf", "/edit-pdf-text", "/extract-pdf-pages", "/fill-pdf",
      "/flatten-pdf-form", "/highlight-pdf", "/jpg-to-pdf", "/merge-pdf", "/ocr-pdf",
      "/pdf-to-jpg", "/pdf-to-png", "/pdf-to-word", "/png-to-pdf", "/redact-pdf", "/reorder-pdf-pages",
      "/rotate-pdf", "/scanned-pdf-to-text", "/sign-pdf", "/split-pdf", "/word-to-pdf",
    ],
  },
  {
    date: "2026-12-14",
    locales: ["en", "nl", "de", "fr", "es", "it", "pt-BR", "id", "tr", "pl", "hi"],
    paths: ["/", "/all-tools", "/remove-blank-pdf-pages", "/resize-pdf-pages", "/crop-shipping-label", "/compare-pdf", "/pdf-to-markdown", "/crop-pdf", "/rotate-pdf", "/redact-pdf", "/ocr-pdf", "/scanned-pdf-to-text", "/pdf-to-text"],
  },
  {
    date: "2026-12-13",
    locales: ["en", "nl", "de", "fr", "es", "it", "pt-BR", "id", "tr", "pl", "hi"],
    paths: ["/pdf-to-text", "/scanned-pdf-to-text"],
  },
  {
    // Split/merge ranges and OCR workflows (#16), then the task guide, mixed
    // example, single-page actions and contextual workflows on the same day.
    date: "2026-12-12",
    locales: ["en", "nl", "de", "fr", "es", "it", "pt-BR", "id", "tr", "pl", "hi"],
    paths: [
      "/", "/all-tools", "/split-pdf", "/merge-pdf", "/compress-pdf",
      "/extract-pdf-pages", "/pdf-to-text", "/ocr-pdf", "/scanned-pdf-to-text",
      "/reorder-pdf-pages", "/annotate-pdf", "/word-to-pdf", "/pdf-to-word",
      "/fill-pdf", "/flatten-pdf-form", "/jpg-to-pdf", "/png-to-pdf",
    ],
  },
  {
    // First complete processing and storage guidance in these editions.
    date: "2026-12-12",
    locales: ["pt-BR", "id", "tr", "pl", "hi"],
    paths: ["/security", "/how-it-works"],
  },
];

export function contentLastModified(path: string, locale: SupportedLocale) {
  let latest: string | undefined;
  for (const entry of releases) {
    if (entry.paths.includes(path) && entry.locales.includes(locale) && (!latest || latest < entry.date)) {
      latest = entry.date;
    }
  }
  return latest;
}
