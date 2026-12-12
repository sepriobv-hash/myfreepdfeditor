import type { SupportedLocale } from "./localePaths";

// Only the active language is sent to the directory. Search terms are matched
// locally and never included in the labels or in structured data.
const intents = {
  "merge-pdf": ["join combine append concatenate", "samenvoegen combineren bundelen plakken", "verbinden zusammenführen zusammenfügen vereinen", "assembler joindre fusionner combiner", "unir combinar juntar", "unire combinare riunire", "unir combinar juntar mesclar", "gabung gabungkan satukan", "birleştir birleştirme", "połącz scal scalić łączyć", "जोड़ें मिलाएं मिलाएँ"],
  "split-pdf": ["separate divide cut multiple files", "splitsen verdelen opsplitsen losse pagina’s", "trennen aufteilen teilen zerlegen", "séparer découper diviser", "separar dividir cortar", "separare dividere suddividere", "separar dividir cortar desmembrar", "pisah potong bagi", "ayır böl bölme", "podziel rozdziel dzielenie", "विभाजित बाँटें अलग"],
  "compress-pdf": ["shrink smaller reduce size", "kleiner maken verkleinen inpakken", "verkleinern reduzieren kleiner machen", "réduire taille alléger", "reducir tamaño disminuir peso", "ridurre dimensione alleggerire", "reduzir tamanho diminuir compactar", "perkecil ukuran kompres", "küçült boyut sıkıştır", "zmniejszyć rozmiar kompresuj", "आकार छोटा करें घटाएं"],
  "pdf-to-text": ["copy plain text txt transcribe", "tekst kopiëren omzetten naar txt", "in text umwandeln kopieren txt", "copier texte convertir txt", "copiar texto convertir txt", "copiare testo convertire txt", "extrair converter transcrever copiar texto editável txt", "salin teks ubah txt", "metin kopyala dönüştür txt", "tekst kopiuj konwertuj txt", "टेक्स्ट कॉपी बदलें txt"],
  "ocr-pdf": ["searchable scan recognition", "doorzoekbaar scan tekstherkenning", "durchsuchbar scan texterkennung", "recherche numérisé reconnaissance", "buscable escaneado reconocer", "ricercabile scansione riconoscimento", "pesquisável digitalizado reconhecer imagem", "pindai kenali cari", "taranmış aranabilir tanıma", "skan rozpoznawanie wyszukiwanie", "स्कैन खोज पहचान"],
  "redact-pdf": ["black out hide censor remove sensitive information", "zwart maken zwartlakken anonimiseren weglakken", "schwärzen anonymisieren", "masquer anonymiser caviarder", "ocultar censurar anonimizar", "oscurare censurare anonimizzare", "ocultar censurar tarjar anonimizar", "sensor samarkan", "karart gizle", "zaczernij ukryj anonimizuj", "छिपाएँ हटाएँ काला"],
} satisfies Record<string, string[]>;

const columns: Record<SupportedLocale, number> = {
  en: 0, nl: 1, de: 2, fr: 3, es: 4, it: 5, "pt-BR": 6, id: 7, tr: 8, pl: 9, hi: 10,
};

export function directoryTerms(slug: string, locale: SupportedLocale) {
  const values = (intents as Record<string, string[]>)[slug];
  if (values) return values[columns[locale]];
  if (slug.includes("jpg")) return "jpeg";
  if (slug.includes("word")) return "docx";
  return "";
}
