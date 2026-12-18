import type { SupportedLocale } from "./localePaths";

// Only the active language is sent to the directory. Search terms are matched
// locally and never included in the labels or in structured data.
const intents = {
  "crop-pdf": ["crop trim remove white margins borders", "bijsnijden witte randen marges wegsnijden", "zuschneiden weiße ränder seitenränder entfernen", "recadrer rogner marges blanches", "recortar quitar márgenes blancos", "ritagliare togliere margini bianchi", "recortar remover margens brancas", "crop potong hapus margin putih", "kırpma kırp beyaz kenar boşlukları", "przycinanie przytnij usuń białe marginesy", "क्रॉप काटें सफेद किनारे हटाएँ"],
  "remove-blank-pdf-pages": ["blank empty duplex scan", "lege blanco paginas dubbelzijdig scan", "leerseiten leer duplex scan", "vierges blanches recto verso", "blanco vacías escaneo", "vuote bianche scansione", "branco vazias frente verso", "kosong pindai", "boş tarama", "puste skan", "खाली स्कैन"],
  "resize-pdf-pages": ["resize same size paper letter", "formaat gelijk even groot afdrukken", "größe einheitlich din skalieren", "taille format papier redimensionner", "tamaño carta ajustar", "dimensioni formato uniformare", "tamanho redimensionar carta", "ukuran kertas f4", "boyut eşitle kağıt", "rozmiar dopasuj format", "आकार पेज साइज़"],
  "crop-shipping-label": ["shipping label usps ups thermal", "verzendlabel retourlabel postnl dhl vinted bol", "versandlabel etikett dhl retoure", "étiquette envoi colissimo retour", "etiqueta correos envío", "etichetta spedizione poste", "etiqueta correios envio", "resi shopee pengiriman", "kargo barkod trendyol", "etykieta inpost allegro", "शिपिंग लेबल meesho"],
  "compare-pdf": ["compare difference text diff side by side report", "verschillen vergelijken wijzigingen", "vergleichen unterschiede änderungen", "comparaison différences comparer", "comparar diferencias", "confronto differenze", "comparar diferenças", "bandingkan perbedaan", "karşılaştır fark bul", "porównaj różnice", "तुलना अंतर"],
  "pdf-to-markdown": ["notes headings", "notities koppen", "notizen überschriften", "notes titres", "apuntes títulos", "appunti titoli", "notas títulos", "catatan judul", "notlar başlık", "notatki nagłówki", "नोट्स शीर्षक"],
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
  // Keep generic image format queries focused on the image converters.
  const screenshot = [
    "remove-blank-pdf-pages", "resize-pdf-pages", "crop-shipping-label",
    "rotate-pdf", "redact-pdf", "crop-pdf", "ocr-pdf", "scanned-pdf-to-text", "pdf-to-text",
  ].includes(slug)
    ? " screenshot " + [
        "screen capture", "schermafbeelding schermafdruk", "bildschirmfoto", "capture d’écran",
        "captura de pantalla", "cattura schermata", "print captura de tela", "tangkapan layar",
        "ekran görüntüsü", "zrzut ekranu", "स्क्रीनशॉट",
      ][columns[locale]]
    : "";
  if (values) {
    const formats = slug === "resize-pdf-pages" ? " a4 a3 a5 letter" : slug === "crop-shipping-label" ? " a4 4x6 10x15 100x150 a6 bol.com amazon ebay postnl dhl dpd" : slug === "pdf-to-markdown" ? " md markdown obsidian chatgpt claude ai ocr" : "";
    return values[columns[locale]] + formats + screenshot;
  }
  if (screenshot) return screenshot;
  if (slug.includes("jpg")) return "jpeg";
  if (slug.includes("word")) return "docx";
  return "";
}
