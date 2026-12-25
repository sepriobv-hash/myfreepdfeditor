import type { SupportedLocale } from "@/lib/i18n";
import { getSampleLabels } from "@/lib/samplePdf";
import { practiceCopy } from "@/lib/practiceCopy";
import { translators } from "@/lib/translations";

type Guide = {
  title: string;
  direct: string;
  scan: string;
  order: string;
};

const copy: Record<SupportedLocale, Guide> = {
  en: {
    title: "Why is a page missing from the text?",
    direct: "Create a TXT file from the two-page example with OCR off. Page 1 contains selectable text. Page 2 is a picture, so its reference is missing.",
    scan: "Enable OCR and create the file again. Compare the second reference with the image. If a scan already has a selectable header, use the full-page scan tool to read the rest.",
    order: "To save a single page, choose the first or last page, or enter its number. On the five-page sample, choose 5,1-2 to put the last page first and keep all three in one PDF.",
  },
  nl: {
    title: "Waarom ontbreekt een pagina in de tekst?",
    direct: "Maak van het voorbeeld met twee pagina’s een TXT-bestand zonder OCR. Op pagina 1 kun je de tekst selecteren. Pagina 2 is een afbeelding, waardoor de tweede code ontbreekt.",
    scan: "Schakel OCR in en maak het bestand opnieuw. Vergelijk de tweede code met de afbeelding. Staat er al een selecteerbare kop boven een scan? Gebruik dan de tool voor gescande PDF’s om de hele pagina te lezen.",
    order: "Kies de eerste of laatste pagina of typ één paginanummer om een losse pagina op te slaan. Kies in het voorbeeld met vijf pagina’s 5,1-2 om de laatste pagina vooraan te zetten en alle drie samen op te slaan.",
  },
  de: {
    title: "Warum fehlt eine Seite im Text?",
    direct: "Erstelle aus dem zweiseitigen Beispiel eine TXT-Datei ohne OCR. Auf Seite 1 ist der Text auswählbar. Seite 2 ist ein Bild, daher fehlt die zweite Kennung.",
    scan: "Aktiviere OCR und erstelle die Datei erneut. Vergleiche die zweite Kennung mit dem Bild. Hat der Scan bereits eine auswählbare Kopfzeile, nutze die Texterkennung für ganze Seiten.",
    order: "Wähle die erste oder letzte Seite oder gib eine Seitenzahl ein, um eine einzelne Seite zu speichern. Wähle im fünfseitigen Beispiel 5,1-2. So steht die letzte Seite vorne und alle drei bleiben in einer PDF.",
  },
  fr: {
    title: "Pourquoi une page manque-t-elle dans le texte ?",
    direct: "Créez un fichier TXT sans OCR avec l’exemple de deux pages. Le texte de la première page est sélectionnable. La seconde est une image, sa référence est donc absente.",
    scan: "Activez l’OCR et recréez le fichier. Comparez la seconde référence à l’image. Si le scan contient déjà un en-tête sélectionnable, utilisez l’outil de reconnaissance de pages entières.",
    order: "Choisissez la première ou la dernière page, ou saisissez un numéro pour enregistrer une seule page. Sur l’exemple de cinq pages, choisissez 5,1-2 pour placer la dernière en tête et réunir les trois dans un PDF.",
  },
  es: {
    title: "¿Por qué falta una página en el texto?",
    direct: "Crea un TXT del ejemplo de dos páginas sin OCR. La primera tiene texto seleccionable. La segunda es una imagen, por lo que su referencia no aparece.",
    scan: "Activa el OCR y crea el archivo de nuevo. Compara la segunda referencia con la imagen. Si el escaneo ya tiene un encabezado seleccionable, utiliza la herramienta para leer la página completa.",
    order: "Elige la primera o la última página o escribe un número para guardar solo esa página. En el ejemplo de cinco páginas, elige 5,1-2 para poner la última al principio y guardar las tres en un PDF.",
  },
  it: {
    title: "Perché manca una pagina nel testo?",
    direct: "Crea un file TXT dall’esempio di due pagine senza OCR. La prima contiene testo selezionabile. La seconda è un’immagine, quindi manca il suo codice.",
    scan: "Attiva l’OCR e crea di nuovo il file. Confronta il secondo codice con l’immagine. Se la scansione ha già un’intestazione selezionabile, usa lo strumento che legge l’intera pagina.",
    order: "Scegli la prima o l’ultima pagina o digita un numero per salvare una sola pagina. Nell’esempio di cinque pagine, scegli 5,1-2 per mettere l’ultima all’inizio e salvare le tre pagine in un PDF.",
  },
  "pt-BR": {
    title: "Por que uma página ficou sem texto na transcrição?",
    direct: "Crie um TXT com o exemplo de duas páginas e deixe o OCR desativado. A primeira página tem texto selecionável. A segunda é uma imagem, por isso o código dela não aparece no texto.",
    scan: "Ative o OCR e crie o arquivo de novo. Compare o segundo código com a imagem. Se a digitalização já tiver um cabeçalho selecionável, use a ferramenta para transcrever a página inteira.",
    order: "Para salvar uma página só, escolha a primeira ou a última ou digite o número da página. No exemplo de cinco páginas, escolha 5,1-2 para colocar a última no início e salvar as três em um PDF.",
  },
  id: {
    title: "Mengapa ada halaman yang tidak muncul dalam teks?",
    direct: "Buat berkas TXT dari contoh dua halaman tanpa OCR. Teks halaman pertama bisa dipilih. Halaman kedua berupa gambar sehingga kodenya tidak muncul dalam teks.",
    scan: "Aktifkan OCR dan buat ulang berkas. Bandingkan kode kedua dengan gambar. Jika judul pada hasil pindai sudah bisa dipilih, gunakan alat pemindai teks untuk membaca seluruh halaman.",
    order: "Pilih halaman pertama atau terakhir, atau ketik nomornya untuk menyimpan satu halaman. Pada contoh lima halaman, pilih 5,1-2 agar halaman terakhir berada di awal dan ketiganya tersimpan dalam satu PDF.",
  },
  tr: {
    title: "Metinde neden bir sayfa eksik?",
    direct: "İki sayfalık örnekten OCR kapalıyken bir TXT dosyası oluşturun. İlk sayfada seçilebilir metin vardır. İkinci sayfa bir görsel olduğu için kodu metinde görünmez.",
    scan: "OCR’yi açıp dosyayı yeniden oluşturun. İkinci kodu görselle karşılaştırın. Taramada zaten seçilebilir bir başlık varsa tüm sayfayı okuyan taranmış PDF aracını kullanın.",
    order: "Tek sayfa kaydetmek için ilk veya son sayfayı seçin ya da numara girin. Beş sayfalık örnekte 5,1-2 seçeneği son sayfayı başa alır ve üç sayfayı tek PDF olarak kaydeder.",
  },
  pl: {
    title: "Dlaczego w tekście brakuje strony?",
    direct: "Utwórz plik TXT z dwustronicowego przykładu bez OCR. Na pierwszej stronie można zaznaczyć tekst. Druga jest obrazem, więc jej kodu brakuje w tekście.",
    scan: "Włącz OCR i utwórz plik ponownie. Porównaj drugi kod z obrazem. Jeśli skan ma już nagłówek, który można zaznaczyć, użyj narzędzia do odczytu całej strony.",
    order: "Aby zapisać jedną stronę, wybierz pierwszą lub ostatnią albo wpisz jej numer. W przykładzie z pięcioma stronami wybierz 5,1-2, aby ostatnia znalazła się na początku, a wszystkie trzy trafiły do jednego PDF.",
  },
  hi: {
    title: "टेक्स्ट में एक पेज क्यों छूट गया?",
    direct: "दो पेज के उदाहरण से OCR बंद रखकर TXT फ़ाइल बनाएँ। पहले पेज का टेक्स्ट चुना जा सकता है। दूसरा पेज एक इमेज है, इसलिए उसका कोड टेक्स्ट में नहीं दिखता।",
    scan: "OCR चालू करके फ़ाइल दोबारा बनाएँ। दूसरे कोड को इमेज से मिलाएँ। अगर स्कैन में पहले से ऐसा हेडर है जिसे चुन सकते हैं, तो पूरा पेज पढ़ने के लिए स्कैन वाली PDF का टूल इस्तेमाल करें।",
    order: "एक पेज सहेजने के लिए पहला या आखिरी पेज चुनें या पेज नंबर लिखें। पाँच पेज के उदाहरण में 5,1-2 चुनें। आखिरी पेज सबसे पहले आएगा और तीनों पेज एक ही PDF में सहेजे जाएँगे।",
  },
};

export function orderTip(locale: SupportedLocale) {
  return copy[locale].order;
}

export function TextExample({ locale }: { locale: SupportedLocale }) {
  const guide = copy[locale];
  const t = translators[locale];
  return (
    <section className="site-wrap border-b border-line py-8 sm:py-11" aria-labelledby="text-sample">
      <h2 id="text-sample" className="site-title text-3xl">{guide.title}</h2>
      <ul className="mt-3 space-y-1 text-sm leading-6 text-muted">
        <li>{getSampleLabels(locale)[0]} · 5 {t("Pages")} · TXT</li>
        <li>{practiceCopy[locale].scan} · 2 {t("Pages")} · TXT + OCR</li>
      </ul>
      <ol className="mt-4 grid gap-4 sm:grid-cols-2">
        {[guide.direct, guide.scan].map((step, index) => (
          <li key={step} className="flex flex-col items-start rounded-lg border border-line bg-white p-4 sm:p-5">
            <h3 className="font-semibold">{index + 1}. {index === 0 ? "TXT" : "TXT + OCR"}</h3>
            <p className="mb-4 mt-2 max-w-[60ch] text-sm leading-6 text-muted">{step}</p>
            <samp className="mt-auto rounded border border-line bg-paper px-3 py-1.5 text-sm">
              PDF 104{index === 1 && <><br />PDF 205</>}
            </samp>
          </li>
        ))}
      </ol>
      <a href="/examples/mixed-sample.pdf" download className="mt-2 inline-flex min-h-11 items-center text-sm font-medium text-brand-700 hover:underline">
        {t("Download sample PDF")}
      </a>
    </section>
  );
}
