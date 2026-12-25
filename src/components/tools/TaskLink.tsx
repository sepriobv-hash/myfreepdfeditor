import { getLocalizedPath, type SupportedLocale } from "@/lib/localePaths";

// These decisions come up before file selection, so leave a plain link in
// the initial HTML even when the interactive workspace has not yet loaded.
type Prompt = [question: string, action: string];
type Choices = { words: Prompt; pages: Prompt; scans: Prompt };
const choices: Record<SupportedLocale, Choices> = {
  en: {
    words: ["Only need the words on a page?", "Copy text from a PDF"],
    pages: ["Only sending part of the file?", "Extract the pages you need first"],
    scans: ["More than 20 pages and need OCR?", "Extract up to 20 pages at a time"],
  },
  nl: {
    words: ["Heb je alleen de tekst nodig?", "Tekst uit een PDF kopiëren"],
    pages: ["Stuur je maar een deel van het document op?", "Haal eerst de juiste pagina’s uit de PDF"],
    scans: ["Meer dan 20 pagina’s en OCR nodig?", "Sla eerst maximaal 20 pagina’s per PDF op"],
  },
  de: {
    words: ["Brauchst du nur den Text?", "Text aus einer PDF kopieren"],
    pages: ["Möchtest du nur einen Teil verschicken?", "Zuerst die benötigten Seiten extrahieren"],
    scans: ["OCR für mehr als 20 Seiten?", "Jeweils bis zu 20 Seiten als PDF speichern"],
  },
  fr: {
    words: ["Seul le texte vous intéresse ?", "Copier le texte du PDF"],
    pages: ["Vous envoyez une partie du fichier ?", "Extraire d’abord les pages utiles"],
    scans: ["Besoin de l’OCR sur plus de 20 pages ?", "Extraire les pages par groupes de 20 maximum"],
  },
  es: {
    words: ["¿Solo necesitas el texto?", "Copiar texto del PDF"],
    pages: ["¿Solo enviarás parte del archivo?", "Extraer primero las páginas necesarias"],
    scans: ["¿Necesitas OCR para más de 20 páginas?", "Extraer hasta 20 páginas por archivo"],
  },
  it: {
    words: ["Ti serve solo il testo?", "Copia il testo dal PDF"],
    pages: ["Devi inviare solo una parte del file?", "Estrai prima le pagine che ti servono"],
    scans: ["Ti serve l’OCR per più di 20 pagine?", "Estrai fino a 20 pagine per file"],
  },
  "pt-BR": {
    words: ["Precisa só do texto?", "Copiar o texto do PDF"],
    pages: ["Vai enviar só parte do arquivo?", "Extrair primeiro as páginas necessárias"],
    scans: ["Precisa de OCR em um PDF com mais de 20 páginas?", "Extrair até 20 páginas por arquivo"],
  },
  id: {
    words: ["Hanya perlu teksnya?", "Salin teks dari PDF"],
    pages: ["Hanya ingin mengirim sebagian dokumen?", "Ekstrak halaman yang diperlukan terlebih dahulu"],
    scans: ["Perlu OCR untuk lebih dari 20 halaman?", "Ekstrak hingga 20 halaman per berkas"],
  },
  tr: {
    words: ["Yalnızca metin mi gerekiyor?", "PDF’deki metni kopyala"],
    pages: ["Dosyanın bir kısmını mı göndereceksiniz?", "Önce gereken sayfaları ayıklayın"],
    scans: ["20 sayfadan uzun bir PDF için OCR mı gerekiyor?", "Her dosyaya en fazla 20 sayfa ayıklayın"],
  },
  pl: {
    words: ["Potrzebujesz tylko tekstu?", "Skopiuj tekst z PDF"],
    pages: ["Wysyłasz tylko część dokumentu?", "Najpierw wyodrębnij potrzebne strony"],
    scans: ["Potrzebujesz OCR dla ponad 20 stron?", "Wyodrębnij do 20 stron na plik"],
  },
  hi: {
    words: ["सिर्फ़ टेक्स्ट चाहिए?", "PDF से टेक्स्ट कॉपी करें"],
    pages: ["दस्तावेज़ का सिर्फ़ एक हिस्सा भेजना है?", "पहले ज़रूरी पेज निकालें"],
    scans: ["20 से ज़्यादा पेजों के लिए OCR चाहिए?", "एक बार में 20 तक पेज निकालें"],
  },
};

export function TaskLink({ slug, locale }: { slug: string; locale: SupportedLocale }) {
  const decision = slug === "extract-pdf-pages" ? "words"
    : slug === "compress-pdf" ? "pages"
    : slug === "pdf-to-text" ? "scans" : null;
  if (!decision) return null;
  const [question, action] = choices[locale][decision];
  const destination = decision === "words" ? "/pdf-to-text" : "/extract-pdf-pages";
  return (
    <p className="mt-4 text-sm leading-6 text-muted">
      {question}{" "}
      <a href={getLocalizedPath(locale, destination)} className="font-medium text-brand-700 underline underline-offset-4 hover:text-ink">
        {action}
      </a>
    </p>
  );
}
