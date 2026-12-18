import type { SupportedLocale } from "@/lib/i18n";

const sampleLabels: Record<SupportedLocale, readonly [button: string, error: string]> = {
  en: ["Try a sample PDF", "The sample PDF could not be opened."],
  nl: ["Probeer een voorbeeld-PDF", "De voorbeeld-PDF kon niet worden geopend."],
  de: ["Beispiel-PDF ausprobieren", "Die Beispiel-PDF konnte nicht geöffnet werden."],
  fr: ["Essayer avec un PDF d’exemple", "Impossible d’ouvrir le PDF d’exemple."],
  es: ["Probar con un PDF de ejemplo", "No se pudo abrir el PDF de ejemplo."],
  it: ["Prova con un PDF di esempio", "Impossibile aprire il PDF di esempio."],
  "pt-BR": ["Testar com um PDF de exemplo", "Não foi possível abrir o PDF de exemplo."],
  id: ["Coba dengan PDF contoh", "PDF contoh tidak dapat dibuka."],
  tr: ["Örnek PDF ile dene", "Örnek PDF açılamadı."],
  pl: ["Wypróbuj przykładowy PDF", "Nie udało się otworzyć przykładowego PDF-a."],
  hi: ["नमूना PDF आज़माएँ", "नमूना PDF नहीं खुल सकी।"],
};

export function getSampleLabels(locale: SupportedLocale) {
  return sampleLabels[locale];
}

const formats = {
  "fold-screen.png": "image/png",
  "label-screen.png": "image/png",
  "chart-1.jpg": "image/jpeg",
  "chart-2.jpg": "image/jpeg",
  "chart-1.png": "image/png",
  "chart-2.png": "image/png",
  "document-sample.docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
} as const;

type PdfExample = "margins" | "blanks" | "sizes" | "labels" | "old" | "new" | "notes" | "editing" | "pages" | "compression" | "mixed" | "form";
export type SampleName = PdfExample | keyof typeof formats;

export async function fetchSample(sample: SampleName, signal?: AbortSignal, locale: SupportedLocale = "en") {
  const externalFormat = Object.hasOwn(formats, sample);
  const prefix = ["old", "new", "notes"].includes(sample) ? locale + "-" : "";
  const name = externalFormat ? sample : `${prefix}${sample}-sample.pdf`;
  const type = externalFormat ? formats[sample as keyof typeof formats] : "application/pdf";
  const response = await fetch(`/examples/${name}`, { signal });
  if (!response.ok) throw new Error("Sample file unavailable");
  return new File([await response.blob()], name, { type });
}

export function fetchSamplePdf() {
  return fetchSample("editing");
}
