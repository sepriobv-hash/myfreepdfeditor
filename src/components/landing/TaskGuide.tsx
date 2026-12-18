import { ChevronDown } from "lucide-react";
import { getLocalizedPath, type SupportedLocale } from "@/lib/i18n";
import { localizeTool } from "@/lib/localizedTools";
import { getToolBySlug } from "@/lib/pdfTools";

const groups = {
  pages: ["reorder-pdf-pages", "rotate-pdf", "delete-pdf-pages", "duplicate-pdf-pages", "crop-pdf"],
  forms: ["fill-pdf", "add-text-to-pdf", "add-image-to-pdf", "flatten-pdf-form"],
  review: ["annotate-pdf", "highlight-pdf", "draw-on-pdf", "add-shapes-to-pdf"],
  documents: ["edit-pdf", "word-to-pdf", "pdf-to-word", "scanned-pdf-to-text"],
  images: ["jpg-to-pdf", "png-to-pdf", "pdf-to-jpg", "pdf-to-png"],
};

type Guide = { title: string } & Record<keyof typeof groups, [label: string, tip: string]>;

const guide: Record<SupportedLocale, Guide> = {
  en: {
    title: "What else do you need to do?",
    pages: ["Fix a stack of scanned pages", "Put the pages in order, turn sideways scans upright and remove blank sheets. Cropping hides the edges but leaves the content in the file."],
    forms: ["Complete a form", "Fill in the fields you can click. For a blank line without a field, add text. Keep an editable copy before flattening the answers."],
    review: ["Review a draft", "Highlight a passage, circle a detail or add a note. These marks will be visible on the exported pages."],
    documents: ["Work with text or Word files", "For a small change, edit the PDF. For a rewrite, convert to Word. If you can’t select the text in a scan, use OCR to get a text file."],
    images: ["Turn photos into pages or save a page as an image", "Choose JPG for photos or PNG for sharp lines and screenshots. Exporting several pages as images gives you a ZIP file."],
  },
  nl: {
    title: "Wat wil je nog meer doen?",
    pages: ["Gescande pagina’s op orde brengen", "Zet de pagina’s in de juiste volgorde, draai liggende scans rechtop en verwijder lege vellen. Bijsnijden verbergt de randen. De inhoud blijft in het bestand."],
    forms: ["Een formulier invullen", "Vul de aanklikbare velden in. Voeg zelf tekst toe op een lege regel zonder veld. Bewaar een bewerkbare kopie voordat je de antwoorden vastzet."],
    review: ["Een concept nakijken", "Markeer een passage, omcirkel een detail of schrijf een opmerking. De markeringen blijven zichtbaar in de gedownloade PDF."],
    documents: ["Tekst aanpassen of met Word werken", "Bewerk de PDF voor een kleine wijziging. Zet hem om naar Word als je veel wilt herschrijven. Kun je de tekst in een scan niet selecteren? Haal hem er met OCR uit."],
    images: ["Foto’s in een PDF zetten of pagina’s als afbeelding opslaan", "Kies JPG voor foto’s of PNG voor scherpe lijnen en schermafbeeldingen. Meerdere pagina’s download je samen in een ZIP-bestand."],
  },
  de: {
    title: "Was möchtest du noch tun?",
    pages: ["Eingescannte Seiten sortieren", "Ändere die Reihenfolge, drehe quer liegende Scans und entferne leere Seiten. Beim Zuschneiden bleiben die ausgeblendeten Ränder in der Datei."],
    forms: ["Ein Formular ausfüllen", "Fülle die anklickbaren Felder aus. Auf leeren Linien ohne Feld kannst du Text einfügen. Speichere eine bearbeitbare Kopie, bevor du die Antworten fixierst."],
    review: ["Einen Entwurf prüfen", "Hebe eine Textstelle hervor, kreise ein Detail ein oder ergänze eine Notiz. Die Markierungen sind im exportierten PDF sichtbar."],
    documents: ["Text bearbeiten oder mit Word arbeiten", "Für kleine Änderungen kannst du die PDF direkt bearbeiten. Zum Umschreiben eignet sich Word. Lässt sich der Text eines Scans nicht auswählen, kannst du ihn mit OCR auslesen."],
    images: ["Fotos in PDF oder Seiten in Bilder umwandeln", "Wähle JPG für Fotos oder PNG für scharfe Linien und Screenshots. Mehrere Seiten erhältst du als Bilder in einer ZIP-Datei."],
  },
  fr: {
    title: "Que souhaitez-vous faire d’autre ?",
    pages: ["Remettre des pages numérisées en ordre", "Réorganisez les pages, redressez celles qui sont de côté et retirez les feuilles blanches. Le recadrage masque les marges sans effacer leur contenu."],
    forms: ["Remplir un formulaire", "Remplissez les champs cliquables. Sur une ligne sans champ, ajoutez du texte. Conservez une copie modifiable avant de figer vos réponses."],
    review: ["Relire un brouillon", "Surlignez un passage, entourez un détail ou ajoutez une note. Les annotations restent visibles sur les pages exportées."],
    documents: ["Modifier du texte ou utiliser Word", "Pour une petite correction, modifiez le PDF. Pour réécrire le document, convertissez-le en Word. Si le texte d’un scan ne peut pas être sélectionné, extrayez-le par OCR."],
    images: ["Créer un PDF à partir de photos ou exporter des pages en images", "Choisissez JPG pour les photos ou PNG pour les tracés nets et les captures d’écran. Plusieurs images sont regroupées dans un fichier ZIP."],
  },
  es: {
    title: "¿Qué más quieres hacer?",
    pages: ["Ordenar páginas escaneadas", "Cambia el orden, gira las páginas que estén de lado y quita las hojas en blanco. Al recortar, los bordes se ocultan y su contenido permanece en el archivo."],
    forms: ["Rellenar un formulario", "Completa los campos en los que puedas hacer clic. En las líneas sin campo, añade texto. Guarda una copia editable antes de fijar las respuestas."],
    review: ["Revisar un borrador", "Resalta un pasaje, rodea un detalle o añade una nota. Las marcas se verán en las páginas exportadas."],
    documents: ["Editar texto o trabajar con Word", "Edita el PDF para hacer pequeños cambios. Para reescribirlo, conviértelo a Word. Si no puedes seleccionar el texto de un escaneo, extráelo con OCR."],
    images: ["Convertir fotos a PDF o guardar páginas como imágenes", "Elige JPG para fotos o PNG para líneas nítidas y capturas de pantalla. Si exportas varias páginas como imágenes, recibirás un archivo ZIP."],
  },
  it: {
    title: "Cos’altro vuoi fare?",
    pages: ["Riordinare le pagine di una scansione", "Cambia l’ordine, ruota le pagine di lato ed elimina i fogli bianchi. Il ritaglio nasconde i margini ma ne conserva il contenuto nel file."],
    forms: ["Compilare un modulo", "Compila i campi su cui puoi fare clic. Per le righe senza campi, aggiungi del testo. Salva una copia modificabile prima di rendere fisse le risposte."],
    review: ["Rivedere una bozza", "Evidenzia un passaggio, cerchia un dettaglio o aggiungi una nota. I segni saranno visibili sulle pagine esportate."],
    documents: ["Modificare il testo o lavorare con Word", "Per piccole correzioni, modifica il PDF. Per riscriverlo, convertilo in Word. Se non riesci a selezionare il testo di una scansione, estrailo con l’OCR."],
    images: ["Creare un PDF da foto o salvare le pagine come immagini", "Scegli JPG per le foto o PNG per linee nitide e schermate. Se esporti più pagine come immagini, otterrai un file ZIP."],
  },
  "pt-BR": {
    title: "O que mais você quer fazer?",
    pages: ["Organizar as páginas de uma digitalização", "Mude a ordem, gire as páginas de lado e exclua as folhas em branco. O corte oculta as bordas, mas o conteúdo continua no arquivo."],
    forms: ["Preencher um formulário", "Preencha os campos clicáveis. Em uma linha sem campo, adicione texto. Guarde uma cópia editável antes de fixar as respostas."],
    review: ["Revisar um rascunho", "Destaque um trecho, circule um detalhe ou acrescente uma nota. As marcações ficam visíveis nas páginas exportadas."],
    documents: ["Editar texto ou trabalhar com o Word", "Para correções pequenas, edite o PDF. Para reescrever o documento, converta-o em Word. Se não der para selecionar o texto de uma digitalização, use OCR para transcrevê-lo."],
    images: ["Juntar fotos em PDF ou salvar páginas como imagens", "Escolha JPG para fotos ou PNG para linhas nítidas e capturas de tela. Se exportar várias páginas como imagens, você receberá um arquivo ZIP."],
  },
  id: {
    title: "Apa lagi yang ingin Anda lakukan?",
    pages: ["Merapikan halaman hasil pindai", "Urutkan halaman, putar hasil pindai yang miring dan hapus lembar kosong. Pemotongan menyembunyikan tepi halaman, tetapi isinya tetap ada di berkas."],
    forms: ["Mengisi formulir", "Isi kolom yang bisa diklik. Tambahkan teks pada baris tanpa kolom. Simpan salinan yang bisa diedit sebelum menjadikan jawaban permanen di halaman."],
    review: ["Meninjau draf", "Sorot teks, lingkari bagian penting atau tambahkan catatan. Tanda akan terlihat pada halaman yang diekspor."],
    documents: ["Mengedit teks atau menggunakan Word", "Untuk perubahan kecil, edit PDF langsung. Untuk menulis ulang, ubah ke Word. Jika teks hasil pindai tidak bisa dipilih, gunakan OCR untuk menyalinnya."],
    images: ["Membuat PDF dari foto atau menyimpan halaman sebagai gambar", "Pilih JPG untuk foto atau PNG untuk garis tajam dan tangkapan layar. Beberapa halaman yang diekspor sebagai gambar dikemas dalam berkas ZIP."],
  },
  tr: {
    title: "Başka ne yapmak istiyorsunuz?",
    pages: ["Taranan sayfaları düzenlemek", "Sayfaları sıralayın, yan duran taramaları döndürün ve boş sayfaları silin. Kırpma kenarları gizler ancak içerik dosyada kalır."],
    forms: ["Form doldurmak", "Tıklayabildiğiniz alanları doldurun. Alanı olmayan satırlara metin ekleyin. Yanıtları sabitlemeden önce düzenlenebilir bir kopya saklayın."],
    review: ["Taslağı gözden geçirmek", "Bir bölümü vurgulayın, bir ayrıntıyı daire içine alın veya not ekleyin. İşaretler dışa aktarılan sayfalarda görünür."],
    documents: ["Metni düzenlemek veya Word ile çalışmak", "Küçük değişiklikler için PDF’yi düzenleyin. Yeniden yazmak için Word’e dönüştürün. Taramadaki metni seçemiyorsanız OCR ile çıkarın."],
    images: ["Fotoğrafları PDF’ye veya sayfaları görsele dönüştürmek", "Fotoğraflar için JPG, keskin çizgiler ve ekran görüntüleri için PNG seçin. Birden çok sayfayı görsel olarak dışa aktardığınızda bir ZIP dosyası alırsınız."],
  },
  pl: {
    title: "Co jeszcze chcesz zrobić?",
    pages: ["Uporządkować zeskanowane strony", "Zmień kolejność stron, obróć skany ułożone bokiem i usuń puste kartki. Przycięcie ukrywa marginesy, ale ich zawartość pozostaje w pliku."],
    forms: ["Wypełnić formularz", "Wypełnij pola, które można kliknąć. W wierszu bez pola dodaj tekst. Zachowaj edytowalną kopię przed utrwaleniem odpowiedzi."],
    review: ["Sprawdzić wersję roboczą", "Wyróżnij fragment, zakreśl szczegół lub dodaj uwagę. Oznaczenia będą widoczne na wyeksportowanych stronach."],
    documents: ["Edytować tekst lub pracować w programie Word", "Drobne zmiany wprowadź w PDF. Aby przeredagować dokument, przekonwertuj go do formatu Word. Jeśli tekstu skanu nie można zaznaczyć, odczytaj go za pomocą OCR."],
    images: ["Zamienić zdjęcia na PDF lub zapisać strony jako obrazy", "Wybierz JPG do zdjęć lub PNG do ostrych linii i zrzutów ekranu. Obrazy z wielu stron pobierzesz w jednym pliku ZIP."],
  },
  hi: {
    title: "आप और क्या करना चाहते हैं?",
    pages: ["स्कैन किए हुए पेज व्यवस्थित करें", "पेजों का क्रम बदलें, आड़े पेज घुमाएँ और खाली पेज हटाएँ। किनारे काटने पर उनका हिस्सा दिखना बंद हो जाता है, लेकिन फ़ाइल में बना रहता है।"],
    forms: ["फ़ॉर्म भरें", "जिन फ़ील्ड पर क्लिक कर सकते हैं, उन्हें भरें। फ़ील्ड के बिना खाली लाइन पर टेक्स्ट जोड़ें। जवाबों को पेज पर स्थिर करने से पहले ऐसी कॉपी सहेजें जिसमें बदलाव कर सकें।"],
    review: ["ड्राफ़्ट की समीक्षा करें", "किसी अंश को हाइलाइट करें, किसी जानकारी के चारों ओर गोला बनाएँ या नोट जोड़ें। ये निशान डाउनलोड किए गए पेजों पर दिखेंगे।"],
    documents: ["टेक्स्ट बदलें या Word में काम करें", "छोटे बदलाव के लिए PDF संपादित करें। दोबारा लिखने के लिए इसे Word में बदलें। अगर स्कैन का टेक्स्ट चुन नहीं पा रहे हैं, तो उसे OCR से निकालें।"],
    images: ["फ़ोटो से PDF बनाएँ या पेजों को इमेज में सहेजें", "फ़ोटो के लिए JPG और स्पष्ट रेखाओं या स्क्रीनशॉट के लिए PNG चुनें। कई पेजों की इमेज एक ZIP फ़ाइल में मिलेंगी।"],
  },
};

export function TaskGuide({ locale }: { locale: SupportedLocale }) {
  const copy = guide[locale];
  return (
    <section aria-labelledby="task-guide" className="site-wrap grid gap-4 py-9 sm:py-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
      <h2 id="task-guide" className="site-title max-w-[19ch] text-3xl sm:text-4xl">{copy.title}</h2>
      <div className="divide-y divide-line border-y border-line">
        {(Object.keys(groups) as (keyof typeof groups)[]).map(key => (
          <div key={key}>
            <details className="group">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-3.5 font-medium [&::-webkit-details-marker]:hidden">
                {copy[key][0]}
                <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-muted group-open:rotate-180" />
              </summary>
              <p className="max-w-[65ch] text-sm leading-6 text-muted">{copy[key][1]}</p>
            </details>
            <ul className="flex flex-wrap gap-x-5 pb-3">
              {groups[key].map(slug => (
                <li className="max-w-full" key={slug}>
                  <a className="inline-flex max-w-full min-h-11 items-center rounded-sm text-sm font-medium [overflow-wrap:anywhere] text-brand-700 underline decoration-brand-700/35 underline-offset-4 hover:decoration-current"
                    href={getLocalizedPath(locale, "/" + slug)}>
                    {localizeTool(getToolBySlug(slug)!, locale).shortTitle}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
