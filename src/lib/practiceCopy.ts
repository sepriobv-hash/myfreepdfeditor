import type { SupportedLocale } from "./localePaths";

type Options = {
  scan: string;
  configureOcr: string;
  first: string;
  last: string;
};

export const practiceCopy: Record<SupportedLocale, Options> = {
  en: {
    scan: "Try a PDF with a scanned page",
    configureOcr: "Set up OCR for missing text",
    first: "First page", last: "Last page",
  },
  nl: {
    scan: "Probeer een PDF met een gescande pagina",
    configureOcr: "OCR instellen voor ontbrekende tekst",
    first: "Eerste pagina", last: "Laatste pagina",
  },
  de: {
    scan: "PDF mit gescannter Seite ausprobieren",
    configureOcr: "OCR für fehlenden Text einrichten",
    first: "Erste Seite", last: "Letzte Seite",
  },
  fr: {
    scan: "Essayer un PDF avec une page numérisée",
    configureOcr: "Configurer l’OCR pour le texte manquant",
    first: "Première page", last: "Dernière page",
  },
  es: {
    scan: "Probar un PDF con una página escaneada",
    configureOcr: "Configurar el OCR para el texto que falta",
    first: "Primera página", last: "Última página",
  },
  it: {
    scan: "Prova un PDF con una pagina scansionata",
    configureOcr: "Configura l’OCR per il testo mancante",
    first: "Prima pagina", last: "Ultima pagina",
  },
  "pt-BR": {
    scan: "Testar um PDF com uma página digitalizada",
    configureOcr: "Configurar OCR para o texto que falta",
    first: "Primeira página", last: "Última página",
  },
  id: {
    scan: "Coba PDF dengan halaman hasil pindai",
    configureOcr: "Atur OCR untuk teks yang belum terbaca",
    first: "Halaman pertama", last: "Halaman terakhir",
  },
  tr: {
    scan: "Taranmış sayfa içeren bir PDF deneyin",
    configureOcr: "Eksik metin için OCR’yi ayarlayın",
    first: "İlk sayfa", last: "Son sayfa",
  },
  pl: {
    scan: "Wypróbuj PDF z zeskanowaną stroną",
    configureOcr: "Skonfiguruj OCR dla brakującego tekstu",
    first: "Pierwsza strona", last: "Ostatnia strona",
  },
  hi: {
    scan: "स्कैन किए हुए पेज वाली PDF आज़माएँ",
    configureOcr: "छूटे हुए टेक्स्ट के लिए OCR सेट करें",
    first: "पहला पेज", last: "आखिरी पेज",
  },
};
