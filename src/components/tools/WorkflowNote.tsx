import { getLocalizedPath, type SupportedLocale } from "@/lib/i18n";
import { localizeTool } from "@/lib/localizedTools";
import { getToolBySlug } from "@/lib/pdfTools";

const nextSteps = {
  "annotate-pdf": ["fill-pdf", "flatten-pdf-form", "sign-pdf"],
  "reorder-pdf-pages": ["word-to-pdf", "jpg-to-pdf", "merge-pdf"],
  "extract-pdf-pages": ["crop-pdf", "pdf-to-jpg"],
};

type Topic = keyof typeof nextSteps;
type Note = [heading: string, explanation: string];
const notes: Record<SupportedLocale, Record<Topic, Note>> = {
  en: {
    "annotate-pdf": ["Returning a form?", "A note on top of a field leaves the field itself empty. Fill in the actual fields first. Keep an editable copy, then flatten the answers if you need a fixed copy. You can add a visible signature to that copy."],
    "reorder-pdf-pages": ["Is a page missing?", "If a missing attachment is a Word file or a phone photo, convert it to PDF first. Merge it with the original, then move its thumbnail into place."],
    "extract-pdf-pages": ["A whole page or just the diagram?", "Extract keeps the whole page. To use a diagram in a slide, crop a copy and export the page as a JPG. Cropping alone leaves hidden content in the PDF."],
  },
  nl: {
    "annotate-pdf": ["Een formulier terugsturen?", "Een notitie boven een invulveld laat het veld zelf leeg. Vul eerst de echte velden in. Bewaar een bewerkbare versie en zet de antwoorden zo nodig vast in een kopie. Daarop kun je een zichtbare handtekening plaatsen."],
    "reorder-pdf-pages": ["Ontbreekt er een pagina?", "Heb je de bijlage als Word-bestand of foto op je telefoon? Zet die eerst om naar PDF. Voeg de bijlage samen met het origineel en verplaats de miniatuur naar de juiste plek."],
    "extract-pdf-pages": ["De hele pagina of alleen de grafiek?", "Bij het extraheren krijg je de hele pagina. Voor een grafiek in een presentatie kun je een kopie bijsnijden en als JPG opslaan. Alleen bijsnijden laat de verborgen inhoud in de PDF staan."],
  },
  de: {
    "annotate-pdf": ["Ein Formular zurückschicken?", "Eine Notiz über einem Feld lässt das Feld selbst leer. Fülle zuerst die Formularfelder aus. Behalte eine bearbeitbare Version und fixiere die Antworten bei Bedarf in einer Kopie. Diese kannst du sichtbar unterschreiben."],
    "reorder-pdf-pages": ["Fehlt eine Seite?", "Liegt die fehlende Anlage als Word-Datei oder Handyfoto vor, wandle sie zuerst in eine PDF um. Füge sie mit dem Original zusammen und verschiebe die Miniatur an die richtige Stelle."],
    "extract-pdf-pages": ["Die ganze Seite oder nur die Grafik?", "Beim Extrahieren bleibt die ganze Seite erhalten. Für eine Grafik auf einer Folie kannst du eine Kopie zuschneiden und als JPG exportieren. Beim Zuschneiden allein bleiben ausgeblendete Inhalte in der PDF."],
  },
  fr: {
    "annotate-pdf": ["Un formulaire à renvoyer ?", "Une note posée sur un champ laisse le champ vide. Remplissez d’abord les champs. Gardez une version modifiable, puis figez les réponses sur une copie si nécessaire. Vous pouvez y ajouter une signature visible."],
    "reorder-pdf-pages": ["Il manque une page ?", "Si la pièce jointe est un document Word ou une photo sur votre téléphone, convertissez-la en PDF. Fusionnez-la avec le document original, puis déplacez sa miniature au bon endroit."],
    "extract-pdf-pages": ["Toute la page ou seulement le graphique ?", "L’extraction conserve la page entière. Pour insérer un graphique dans une diapositive, recadrez une copie puis exportez la page en JPG. Le recadrage seul conserve le contenu masqué dans le PDF."],
  },
  es: {
    "annotate-pdf": ["¿Vas a devolver un formulario?", "Una nota sobre un campo deja el campo vacío. Completa primero los campos. Guarda una versión editable y, si lo necesitas, fija las respuestas en una copia. Puedes añadirle una firma visible."],
    "reorder-pdf-pages": ["¿Falta una página?", "Si tienes el anexo como documento de Word o foto del móvil, conviértelo primero a PDF. Únelo al original y mueve su miniatura al lugar adecuado."],
    "extract-pdf-pages": ["¿Toda la página o solo el gráfico?", "La extracción conserva la página completa. Para usar un gráfico en una diapositiva, recorta una copia y exporta la página a JPG. El recorte por sí solo conserva el contenido oculto en el PDF."],
  },
  it: {
    "annotate-pdf": ["Devi restituire un modulo?", "Una nota sopra un campo lascia il campo vuoto. Compila prima i campi veri e propri. Conserva una versione modificabile e, se serve, fissa le risposte in una copia. Puoi aggiungere una firma visibile alla copia."],
    "reorder-pdf-pages": ["Manca una pagina?", "Se hai l’allegato come documento Word o foto sul telefono, convertilo prima in PDF. Uniscilo all’originale e sposta la miniatura nella posizione corretta."],
    "extract-pdf-pages": ["Tutta la pagina o solo il grafico?", "L’estrazione conserva la pagina intera. Per usare un grafico in una diapositiva, ritaglia una copia ed esporta la pagina in JPG. Il solo ritaglio lascia i contenuti nascosti nel PDF."],
  },
  "pt-BR": {
    "annotate-pdf": ["Vai devolver um formulário?", "Uma anotação sobre o campo deixa o campo vazio. Preencha os campos primeiro. Guarde uma versão editável e, se precisar, fixe as respostas em uma cópia. Você pode adicionar uma assinatura visível a essa cópia."],
    "reorder-pdf-pages": ["Faltou uma página?", "Se o anexo estiver em um arquivo do Word ou em uma foto no celular, converta-o em PDF. Junte o anexo ao original e mova a miniatura para a posição certa."],
    "extract-pdf-pages": ["A página inteira ou só o gráfico?", "A extração mantém a página inteira. Para colocar um gráfico em um slide, corte uma cópia e exporte a página em JPG. Só cortar mantém o conteúdo oculto no PDF."],
  },
  id: {
    "annotate-pdf": ["Perlu mengirim kembali formulir?", "Catatan di atas kolom tidak mengisi kolom tersebut. Isi kolom formulir terlebih dahulu. Simpan versi yang bisa diedit. Jika perlu, jadikan jawaban bagian tetap dari salinan dan tambahkan tanda tangan yang terlihat."],
    "reorder-pdf-pages": ["Ada halaman yang kurang?", "Jika lampiran berupa dokumen Word atau foto di ponsel, ubah ke PDF terlebih dahulu. Gabungkan dengan dokumen asli lalu pindahkan gambar mini ke posisi yang tepat."],
    "extract-pdf-pages": ["Seluruh halaman atau hanya grafiknya?", "Ekstraksi menyimpan halaman utuh. Untuk memakai grafik di slide, potong salinan lalu ekspor halaman ke JPG. Jika hanya dipotong, bagian tersembunyi tetap ada dalam PDF."],
  },
  tr: {
    "annotate-pdf": ["Formu geri mi göndereceksiniz?", "Alanın üstüne yerleştirilen bir not alanın kendisini boş bırakır. Önce form alanlarını doldurun. Düzenlenebilir sürümü saklayın ve gerekirse yanıtları bir kopyada sabitleyin. Bu kopyaya görünür bir imza ekleyebilirsiniz."],
    "reorder-pdf-pages": ["Bir sayfa eksik mi?", "Eksik ek bir Word dosyası veya telefon fotoğrafıysa önce PDF’ye dönüştürün. Asıl belgeyle birleştirin ve küçük resmi doğru yere taşıyın."],
    "extract-pdf-pages": ["Tüm sayfa mı, yalnızca grafik mi?", "Ayıklama sayfanın tamamını korur. Grafiği bir slaytta kullanmak için bir kopyayı kırpıp sayfayı JPG olarak dışa aktarın. Yalnızca kırptığınızda gizlenen içerik PDF’de kalır."],
  },
  pl: {
    "annotate-pdf": ["Odsyłasz formularz?", "Notatka umieszczona nad polem pozostawia je puste. Najpierw wypełnij pola formularza. Zachowaj edytowalną wersję, a w razie potrzeby utrwal odpowiedzi w kopii. Możesz do niej dodać widoczny podpis."],
    "reorder-pdf-pages": ["Brakuje strony?", "Jeśli załącznik jest dokumentem Word lub zdjęciem w telefonie, najpierw zamień go na PDF. Połącz go z oryginałem i przesuń miniaturę na właściwe miejsce."],
    "extract-pdf-pages": ["Cała strona czy tylko wykres?", "Wyodrębnienie zachowuje całą stronę. Aby umieścić wykres na slajdzie, przytnij kopię i wyeksportuj stronę do JPG. Samo przycięcie pozostawia ukrytą treść w PDF."],
  },
  hi: {
    "annotate-pdf": ["फ़ॉर्म वापस भेजना है?", "फ़ील्ड के ऊपर नोट लिखने पर फ़ील्ड खाली ही रहती है। पहले फ़ॉर्म की फ़ील्ड भरें। बदलाव करने के लिए एक कॉपी रखें और ज़रूरत हो तो दूसरी कॉपी में जवाबों को पेज पर स्थिर कर दें। इस कॉपी पर आप हस्ताक्षर भी जोड़ सकते हैं।"],
    "reorder-pdf-pages": ["कोई पेज छूट गया है?", "अगर छूटा हुआ दस्तावेज़ Word फ़ाइल या फ़ोन में फ़ोटो के रूप में है, तो पहले उसे PDF में बदलें। मूल दस्तावेज़ के साथ जोड़ें और थंबनेल को सही जगह पर ले जाएँ।"],
    "extract-pdf-pages": ["पूरा पेज चाहिए या सिर्फ़ ग्राफ़?", "पेज निकालने पर पूरा पेज मिलता है। स्लाइड में ग्राफ़ लगाने के लिए एक कॉपी को क्रॉप करें और पेज को JPG में सहेजें। सिर्फ़ क्रॉप करने पर छिपी सामग्री PDF में रहती है।"],
  },
};

export function WorkflowNote({ slug, locale }: { slug: string; locale: SupportedLocale }) {
  if (!Object.hasOwn(nextSteps, slug)) return null;
  const topic = slug as Topic;
  const [title, body] = notes[locale][topic];
  return (
    <section className="site-wrap mt-8 grid gap-3 border-y border-line py-6 md:grid-cols-[1fr_2fr] md:gap-9" aria-labelledby="workflow-question">
      <h2 className="site-title text-2xl sm:text-3xl" id="workflow-question">{title}</h2>
      <div>
        <p className="max-w-[65ch] leading-relaxed text-muted">{body}</p>
        <ul className="mt-1 flex flex-wrap gap-x-5 text-sm font-medium text-brand-700">
          {nextSteps[topic].map(next => (
            <li key={next}>
              <a href={getLocalizedPath(locale, "/" + next)} className="inline-flex min-h-11 items-center rounded-sm underline underline-offset-4">
                {localizeTool(getToolBySlug(next)!, locale).shortTitle}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
