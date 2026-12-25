import type { SupportedLocale } from "./i18n";
import type { PdfTool } from "./pdfTools";

// One source for rendered copy, metadata and FAQ structured data.
const copy: Record<SupportedLocale, Record<string, readonly [title: string, intro: string, question: string, answer: string, step?: string]>> = {
  "en": {
    "crop-pdf": [
      "Crop PDF online and remove white margins",
      "Crop a PDF file page by page or trim white margins automatically across multiple pages. Keep a margin in millimeters and check the result before saving.",
      "How can I crop several PDF pages with different margins?",
      "Enter a range such as 2-5. Automatic cropping finds a separate frame on each page. Check faint notes and page numbers. Blank pages keep their size. Cropping hides content that can still be recovered.",
      "Choose how much margin to keep and remove white margins, or draw one frame for the whole selection."
    ],
    "redact-pdf": [
      "Redact PDF Online Free — Remove Sensitive Information",
      "Remove personal details from a PDF for free. Mark private areas, review each page and download a flattened copy without an account.",
      "How do I remove personal information from a PDF?",
      "Open your PDF, mark names, addresses or account numbers and review every mask. Create the redacted PDF, then inspect the downloaded copy. All pages become images; original text layers and attachments are excluded."
    ],
    "ocr-pdf": [
      "OCR PDF Online Free — Make Scans Searchable",
      "Make scanned PDFs searchable and download recognized text for free. Choose the document language and process pages on your device.",
      "How do I make a scanned PDF searchable?",
      "Choose your scanned PDF, select its language and the pages to recognize, then create the file. Download the searchable PDF or the recognized text. Check names and numbers against the scan."
    ],
    "extract-pdf-pages": [
      "Extract PDF Pages Online Free",
      "Save one page or combine selected pages into a new PDF. Pick thumbnails or combine page numbers and ranges in your preferred order. No sign-up or watermark.",
      "How do I save just one page of a PDF?",
      "Enter its number under Pages to process, then choose Create file and download the PDF. Count the cover as page 1. To save the final page without counting, choose Last page.",
      "Enter 3 for one page, 2-4 for a range or 5,1-2 for pages 5, 1 and 2 in that order. Check the preview."
    ],
    "scanned-pdf-to-text": [
      "Convert Scanned PDF to Text Free",
      "Read a scanned PDF with OCR in your browser. Check the text against each page, fix mistakes and copy or download the result as TXT or Word.",
      "How do I copy text from a scanned PDF?",
      "Choose your scan, select the document language and run recognition. Open Compare with PDF and correct the text. Copy it or save it as TXT or DOCX. Both files contain the words without the page images. For a searchable PDF that keeps the page images, use OCR PDF."
    ],
    "split-pdf": [
      "Split PDF Online by Page or Range",
      "Split a PDF into multiple files for free. Save one PDF per page, group every few pages or set custom ranges. Download the files together in a ZIP.",
      "How do I split a PDF every two pages?",
      "Choose Fixed number of pages, enter 2 and leave the page selection empty. A five-page PDF produces three files containing pages 1–2, 3–4 and 5. Download the ZIP and open it to find the three PDFs."
    ],
    "merge-pdf": [
      "Merge PDF Files Online for Free",
      "Combine 2 to 30 PDFs in your browser. Drag files into order, choose which pages to keep from each one and download a single PDF without a watermark.",
      "Can I merge selected pages from different PDFs?",
      "Yes. Add both files and put the first one at the top. Enter 1,3 for the first file and 2-4 for the second. The merged PDF contains five pages in that order. Leave a field blank to include the whole file."
    ],
    "pdf-to-text": [
      "PDF to Text Online Free – TXT or Word",
      "Extract text from a PDF, correct it and copy it or download a TXT or Word file. Select pages, keep page numbers and use OCR for scans.",
      "How do I copy text from selected PDF pages in a different order?",
      "Enter page numbers in the order you want, for example 3,1. Choose Create file and check that page 3 comes first. You can edit the text before copying it or saving it as TXT or DOCX.",
      "Select the pages you need. For image-only pages, turn on OCR and choose the language printed on the page."
    ],
    "pdf-to-word": [
      "Convert PDF to Word Online for Free",
      "Turn a PDF into a DOCX file. Choose editable text for rewriting or page images to keep the appearance of the original pages.",
      "Which PDF to Word format should I choose?",
      "Use editable text for paragraphs you want to rewrite. Select page images to preserve the appearance of a form or table in Word. Text inside these images stays part of the picture. For an editable scan, run OCR first."
    ],
    "word-to-pdf": [
      "Convert Word to PDF Online – DOCX to PDF",
      "Convert a DOCX document to a PDF in your browser. Check the page layout before you download a copy. No account or watermark.",
      "Can I convert an older .doc file?",
      "Open the file in your word processor and save a copy as .docx first. Choose that copy here. If the document uses headers, footers or floating images, compare each page with the original before sharing."
    ],
    "compress-pdf": [
      "Compress PDF Online Free – Reduce File Size",
      "Reduce a PDF for an upload or email. Try a target of 100 KB, 500 KB, 1 MB, 2 MB or 5 MB. Choose lossless compression to keep selectable text and forms.",
      "Can I compress a PDF to 500 KB without losing selectable text?",
      "Choose 500 KB under Target file size and tick Preserve selectable text and forms. Compress the file and check the reported size. If it is still too large, try saving just the pages you need. A specific size cannot be guaranteed.",
      "Choose a size target or leave it open. For a fillable form, select lossless compression. For a photo scan, start with Balanced."
    ],
    "rotate-pdf": [
      "Rotate PDF Pages Online for Free",
      "Turn one sideways PDF page or fix several pages at once. Choose the pages and rotation angle, then save a new PDF.",
      "Can I rotate just one page of a PDF?",
      "Yes. Enter the page number, choose the angle and create the file. Check the preview before downloading. Pages outside your selection keep their original orientation."
    ],
    "jpg-to-pdf": [
      "JPG to PDF – Combine Photos Online",
      "Turn JPG and PNG images into one PDF, with one photo per page. Put up to 50 images in order and choose A4 or a page fitted to each image.",
      "How do I put several photos into one PDF?",
      "Choose the photos together and move them into reading order. Choose A4 for pages of the same size or Fit image to match the proportions of each photo. Create the file and check the first and last pages."
    ],
    "png-to-pdf": [
      "PNG to PDF – Combine Screenshots Online",
      "Combine PNG screenshots into one PDF. Reorder up to 50 images, choose a page size and save one screenshot per page.",
      "What happens to transparent areas in my PNG?",
      "Transparent areas appear white in the PDF. Check pale labels and white lettering on the preview before sharing. For a sequence of screenshots, put the first step at the top."
    ],
    "pdf-to-jpg": [
      "PDF to JPG – Convert Selected Pages",
      "Convert one PDF page or a range to JPG images. Choose a resolution, then download one JPG or a ZIP containing several images.",
      "How do I save just one PDF page as a JPG?",
      "Enter that page number in Pages to process, choose JPG and create the file. The result is a picture of the whole page. To use a diagram without the margins, crop a copy first."
    ],
    "pdf-to-png": [
      "PDF to PNG – Export Pages as Images",
      "Convert PDF pages to PNG for diagrams, slides or screenshots. Choose a resolution and download one PNG or a ZIP of separate images.",
      "Should I choose PNG or JPG for a diagram?",
      "Try PNG for sharp lines, labels and small text. JPG often takes less space for photographs. Compare the output at the size you plan to use. The longest side is limited to 3,000 pixels."
    ],
    "fill-pdf": [
      "Fill Out a PDF Form Online for Free",
      "Fill PDF text fields, checkboxes and supported choices in your browser. Keep fields interactive or save a flattened copy.",
      "Why are there no fields to fill in on my form?",
      "A scanned form may only contain a picture of the fields. Open it in the PDF editor and add visible text over the blank spaces. Interactive fields in standard AcroForms can be completed here."
    ],
    "flatten-pdf-form": [
      "Flatten PDF Form Fields Online",
      "Turn completed form fields into fixed page content. Check each answer, then save a flattened PDF copy for sharing.",
      "Can I change a form field after flattening it?",
      "The field value becomes part of the page and the form control disappears. Keep the original form for later changes. Flattening alone does not prevent someone from editing the PDF with other software."
    ],
    "duplicate-pdf-pages": [
      "Duplicate PDF Pages Online for Free",
      "Copy a page inside your PDF. Keep the duplicate next to the original or move it to another position before exporting.",
      "How do I repeat a page without making another file?",
      "Find the page in the sidebar and choose Duplicate page under its thumbnail. The copy appears immediately after the original. Move it with the arrows and export the entire PDF."
    ],
    "add-shapes-to-pdf": [
      "Add Shapes to PDF Online",
      "Draw a rectangle, circle or line on a PDF. Position each shape on the page and adjust its appearance before downloading.",
      "Can I use a solid rectangle to hide sensitive information?",
      "A rectangle covers an area visually. The underlying content can remain in the PDF. Use Redact PDF for information that needs to be removed before you share the file."
    ]
  },
  "nl": {
    "crop-pdf": [
      "Pdf bijsnijden en witte randen verwijderen",
      "Snijd één of meerdere pdf-pagina’s bij. Laat de tool per pagina de witte randen bepalen of teken zelf een kader. Bepaal de marge in millimeters.",
      "Hoe snijd ik meerdere pdf-pagina’s met verschillende marges bij?",
      "Vul bijvoorbeeld 2-5 in. Laat de witte randen automatisch verwijderen en bekijk elk kader. Let op lichte aantekeningen en paginanummers. Lege pagina’s houden hun formaat. Verborgen tekst blijft terug te halen.",
      "Kies de gewenste marge en verwijder witte randen, of teken één kader voor alle gekozen pagina’s."
    ],
    "edit-pdf-text": [
      "Tekst in een PDF bewerken – gratis online",
      "Pas bestaande tekst in je PDF visueel aan. Corrigeer een typefout, wijzig lettergrootte of kleur en download je PDF zonder watermerk.",
      "Hoe bewerk ik bestaande tekst in een PDF?",
      "Open je PDF, klik op de tekst die de editor herkent en typ de vervanging. Pas de vormgeving aan en controleer het resultaat vóór je downloadt. Voor het veilig verwijderen van persoonsgegevens gebruik je de anonimiseertool."
    ],
    "redact-pdf": [
      "PDF anonimiseren – gratis online zwartlakken",
      "Lak namen, adressen en rekeningnummers zwart in je PDF. Controleer de gemarkeerde gebieden en download gratis een nieuwe kopie zonder account.",
      "Hoe kan ik een PDF online anonimiseren?",
      "Open je PDF en trek een kader om elk gegeven dat je wilt zwartlakken. Controleer de gemarkeerde gebieden, kies Geanonimiseerde PDF maken en bekijk de download voordat je het bestand deelt. De tool maakt van alle pagina’s afbeeldingen waarin de zwarte vlakken zijn verwerkt."
    ],
    "ocr-pdf": [
      "OCR PDF gratis online – PDF-tekst herkennen",
      "Herken tekst in een gescande PDF met gratis OCR. Kies de documenttaal en download een doorzoekbare PDF of de herkende tekst als TXT.",
      "Hoe herken ik tekst in een gescande PDF?",
      "Open je scan, kies de taal van de tekst en selecteer de pagina’s. Start de herkenning en download een PDF waarin je kunt zoeken en tekst kunt selecteren, of sla de herkende tekst op als TXT. Controleer namen en getallen aan de hand van de scan."
    ],
    "compress-pdf": [
      "PDF verkleinen – gratis online comprimeren",
      "Maak je PDF kleiner voor een bijlage of upload. Kies 100 KB, 500 KB, 1 MB, 2 MB of 5 MB als doel. Je kunt selecteerbare tekst en invulvelden behouden.",
      "Hoe verklein ik een PDF tot maximaal 1 MB?",
      "Kies bij Gewenste bestandsgrootte voor 1 MB. Vink bij een invulbaar formulier de optie aan om tekst en velden te behouden. Klik op PDF verkleinen en controleer de grootte. Soms blijft het bestand groter dan 1 MB.",
      "Kies de gewenste bestandsgrootte. Vink voor een invulbare PDF de optie aan om tekst en formulieren te behouden."
    ],
    "extract-pdf-pages": [
      "Pagina’s uit een PDF halen – gratis online",
      "Sla één pagina uit je PDF apart op of zet meerdere pagina’s in één nieuw bestand. Kies ze in de voorvertoning of vul paginanummers in. Zonder watermerk.",
      "Hoe sla ik alleen de laatste pagina van een PDF op?",
      "Open je PDF en kies Laatste pagina. Klik op Bestand maken en download de nieuwe PDF. Je origineel blijft intact. Voor een andere losse pagina vul je alleen het paginanummer in.",
      "Typ 3 voor één pagina, 2-4 voor een reeks of 5,1-2 voor pagina 5, 1 en 2 in die volgorde. Tel het voorblad mee."
    ],
    "scanned-pdf-to-text": [
      "Gescande PDF naar Tekst Omzetten Gratis",
      "Haal tekst uit een gescande PDF en download een TXT-bestand. Herken gedrukte tekst op je eigen apparaat, zonder account of watermerk.",
      "Hoe kopieer ik tekst uit een gescande PDF?",
      "Kies je scan en de documenttaal en start de tekstherkenning. Controleer de herkende tekst en download het TXT-bestand. Wil je de pagina-afbeeldingen behouden in een doorzoekbare PDF? Gebruik dan OCR PDF."
    ],
    "merge-pdf": [
      "PDF’s samenvoegen – gratis online",
      "Voeg 2 tot 30 PDF’s samen tot één bestand. Versleep de documenten en kies per bestand welke pagina’s je wilt bewaren. Je hebt geen account nodig.",
      "Hoe voeg ik een aantal pagina’s uit twee PDF’s samen?",
      "Kies beide PDF’s. Vul bij het eerste bestand 1,3 in en bij het tweede 2-4. Je krijgt één PDF met vijf pagina’s in die volgorde. Laat een veld leeg om het hele bestand mee te nemen."
    ],
    "split-pdf": [
      "PDF splitsen per pagina of bereik",
      "Splits je PDF in losse pagina’s, groepen van gelijke grootte of zelfgekozen paginabereiken. Download één PDF of meerdere bestanden in een ZIP.",
      "Hoe splits ik een PDF om de twee pagina’s?",
      "Kies een vast aantal pagina’s en vul 2 in. Laat de paginaselectie leeg. Bij een PDF van vijf pagina’s krijg je drie bestanden met pagina’s 1–2, 3–4 en 5. Je downloadt ze samen in een ZIP."
    ],
    "pdf-to-text": [
      "PDF naar tekst omzetten – gratis online",
      "Haal tekst uit je PDF, verbeter die en kopieer de tekst of download een TXT- of Word-bestand. Kies zelf de pagina’s en gebruik OCR voor scans.",
      "Hoe neem ik de paginanummers mee bij het kopiëren van tekst?",
      "Kies Probeer een voorbeeld-PDF voor het bestand van vijf pagina’s. Vul 5,1-2 in, vink de oorspronkelijke paginanummers aan en klik op Bestand maken. De tekst begint met pagina 5, gevolgd door pagina 1 en 2.",
      "Kies de pagina’s die je wilt omzetten. Voor gescande pagina’s zonder selecteerbare tekst schakel je OCR in en kies je de taal van de tekst."
    ]
  },
  "de": {
    "crop-pdf": [
      "PDF zuschneiden und weiße Ränder entfernen",
      "Eine PDF online zuschneiden, auch bei unterschiedlichen Seitenrändern. Weiße Ränder automatisch erkennen oder den Ausschnitt selbst festlegen.",
      "Wie schneide ich mehrere PDF-Seiten auf einmal zu?",
      "Gib zum Beispiel 2-5 ein. Die Automatik setzt für jede Seite einen eigenen Rahmen. Prüfe blasse Notizen und Seitenzahlen. Leere Seiten behalten ihre Größe. Ausgeblendete Inhalte lassen sich wiederherstellen.",
      "Lege den Rand in Millimetern fest und entferne weiße Ränder oder ziehe einen gemeinsamen Rahmen auf."
    ],
    "reorder-pdf-pages": [
      "PDF-Seiten sortieren – kostenlos online",
      "Sortiere deine PDF-Seiten kostenlos im Browser. Verschiebe einzelne Seiten, prüfe die Reihenfolge und lade die neu sortierte PDF herunter.",
      "Wie kann ich PDF-Seiten in eine andere Reihenfolge bringen?",
      "Öffne die PDF, verschiebe Seiten über die Seitenleiste und prüfe die Reihenfolge vor dem Export. Für eine Auswahl nutze PDF-Seiten extrahieren."
    ],
    "redact-pdf": [
      "PDF Schwärzen Kostenlos — Daten Entfernen",
      "Schwärze persönliche Daten in einer PDF kostenlos. Markiere private Bereiche, prüfe jede Seite und lade eine reduzierte Kopie ohne Konto herunter.",
      "Wie entferne ich persönliche Daten aus einer PDF?",
      "Öffne die PDF, markiere Namen, Adressen oder Kontonummern und prüfe alle Masken. Erstelle die geschwärzte PDF und kontrolliere den Download. Alle Seiten werden zu Bildern; ursprüngliche Textebenen und Anhänge werden nicht übernommen."
    ],
    "ocr-pdf": [
      "OCR PDF Kostenlos — Scans Durchsuchbar Machen",
      "Mache gescannte PDFs durchsuchbar und lade erkannten Text kostenlos herunter. Wähle die Dokumentsprache; die Verarbeitung erfolgt auf deinem Gerät.",
      "Wie mache ich eine gescannte PDF durchsuchbar?",
      "Wähle die gescannte PDF, ihre Sprache und die zu erkennenden Seiten. Starte die Erkennung und lade die durchsuchbare PDF oder den Text herunter. Prüfe Namen und Zahlen anhand des Scans."
    ],
    "extract-pdf-pages": [
      "PDF Seiten Extrahieren Kostenlos",
      "Speichere ausgewählte Seiten als eine neue PDF. Gib einzelne Seiten oder Bereiche ein und bestimme die Reihenfolge, ohne Wasserzeichen.",
      "Wie extrahiere ich eine Seite oder einen Bereich?",
      "Gib 3 für Seite 3, 2-5 für einen Bereich oder 5,1-3 für eine eigene Reihenfolge ein. Extrahieren erstellt eine PDF; PDF teilen erstellt einzelne Dateien. Das Original bleibt unverändert."
    ],
    "scanned-pdf-to-text": [
      "Gescannte PDF in Text Umwandeln Kostenlos",
      "Erkenne gedruckten Text aus einer gescannten PDF und lade eine TXT-Datei herunter. Lokal auf deinem Gerät, ohne Konto oder Wasserzeichen.",
      "Wie kopiere ich Text aus einer gescannten PDF?",
      "Wähle den Scan und die Dokumentsprache und starte die Erkennung. Prüfe den Text und lade die TXT-Datei herunter. Für eine durchsuchbare PDF mit den Seitenbildern nutze OCR PDF."
    ],
    "split-pdf": [
      "PDF teilen – einzelne Seiten oder Bereiche",
      "Teile eine PDF in Einzelseiten, feste Gruppen oder eigene Seitenbereiche. Lade eine PDF oder mehrere Dateien in einem ZIP-Archiv herunter.",
      "Wie teile ich eine PDF alle zwei Seiten?",
      "Wähle die feste Seitenzahl und trage 2 ein. Lasse die Seitenauswahl leer. Bei fünf Seiten erhältst du drei PDFs mit den Seiten 1–2, 3–4 und 5 in einer ZIP-Datei."
    ],
    "merge-pdf": [
      "PDF zusammenfügen – kostenlos online",
      "Verbinde 2 bis 30 PDF-Dateien im Browser. Sortiere die Dateien, wähle einzelne Seiten aus und speichere eine gemeinsame PDF.",
      "Wie füge ich nur bestimmte Seiten aus mehreren PDFs zusammen?",
      "Lade zwei Dateien in das Werkzeug. Trage bei der ersten Datei 1,3 und bei der zweiten 2-4 ein. So erhältst du fünf Seiten in dieser Reihenfolge. Ein leeres Feld übernimmt alle Seiten einer Datei."
    ],
  },
  "fr": {
    "crop-pdf": [
      "Recadrer un PDF et rogner les marges blanches",
      "Recadrez une ou plusieurs pages PDF en ligne. Détectez les marges blanches de chaque page ou tracez un cadre commun. Réglez la marge en millimètres.",
      "Comment recadrer plusieurs pages aux marges différentes ?",
      "Saisissez par exemple 2-5. Le recadrage automatique crée un cadre par page. Vérifiez les notes pâles et les numéros de page. Les pages vides gardent leur taille. Le contenu masqué reste récupérable.",
      "Choisissez la marge à garder et retirez les bords blancs ou tracez le même cadre pour toute la sélection."
    ],
    "reorder-pdf-pages": [
      "Réorganiser les Pages d’un PDF Gratuitement",
      "Changez l’ordre des pages PDF en ligne, vérifiez les miniatures et téléchargez une nouvelle copie sans modifier l’original.",
      "Comment changer l’ordre des pages d’un PDF ?",
      "Ouvrez le document, déplacez les pages dans la barre latérale et vérifiez le résultat avant l’export. Pour ne garder que certaines pages, utilisez Extraire des pages PDF."
    ],
    "redact-pdf": [
      "Caviarder un PDF Gratuitement — Masquer des Données",
      "Supprimez des données personnelles de votre PDF. Marquez les zones privées, vérifiez chaque page et téléchargez une copie aplatie sans compte.",
      "Comment supprimer des données personnelles d’un PDF ?",
      "Ouvrez le PDF, marquez les noms, adresses ou numéros de compte et vérifiez tous les masques. Créez le PDF caviardé et contrôlez le téléchargement. Les pages deviennent des images ; les calques de texte et pièces jointes d’origine sont exclus."
    ],
    "ocr-pdf": [
      "OCR PDF Gratuit — Rendre un Scan Consultable",
      "Rendez un PDF scanné consultable et téléchargez le texte reconnu gratuitement. Choisissez la langue du document ; le traitement reste sur votre appareil.",
      "Comment rendre un PDF scanné consultable ?",
      "Choisissez le scan, sa langue et les pages à reconnaître. Lancez la reconnaissance et téléchargez le PDF consultable ou le texte. Vérifiez les noms et les chiffres à partir du scan."
    ],
    "extract-pdf-pages": [
      "Extraire des Pages PDF Gratuitement",
      "Enregistrez les pages choisies dans un nouveau PDF. Indiquez des pages ou des plages et conservez l’ordre souhaité, sans compte ni filigrane.",
      "Comment extraire une page ou une plage d’un PDF ?",
      "Saisissez 3 pour la page 3, 2-5 pour une plage ou 5,1-3 pour un ordre personnalisé. Extraire crée un seul PDF ; Diviser PDF crée des fichiers séparés. L’original reste inchangé."
    ],
    "scanned-pdf-to-text": [
      "Convertir un PDF Scanné en Texte Gratuitement",
      "Extrayez le texte imprimé d’un PDF scanné et téléchargez un fichier TXT. Reconnaissance locale, sans compte ni filigrane.",
      "Comment copier le texte d’un PDF scanné ?",
      "Choisissez le scan et sa langue, puis lancez la reconnaissance. Relisez le texte et téléchargez le fichier TXT. Pour un PDF consultable conservant les images des pages, utilisez OCR PDF."
    ]
  },
  "es": {
    "crop-pdf": [
      "Recortar PDF y quitar márgenes blancos",
      "Recorta una o varias páginas de un PDF. Detecta los bordes blancos de cada página o dibuja un marco común. Elige el margen en milímetros.",
      "¿Cómo recortar varias páginas con márgenes distintos?",
      "Escribe, por ejemplo, 2-5. El recorte automático ajusta un marco a cada página. Revisa las notas tenues y los números de página. Las páginas en blanco conservan su tamaño. Se puede recuperar el contenido oculto.",
      "Elige cuánto margen conservar y quita los bordes blancos o dibuja un marco para toda la selección."
    ],
    "redact-pdf": [
      "Censurar PDF Gratis — Eliminar Datos Personales",
      "Elimina datos personales de tu PDF gratis. Marca las zonas privadas, revisa cada página y descarga una copia aplanada sin crear una cuenta.",
      "¿Cómo elimino datos personales de un PDF?",
      "Abre el PDF, marca nombres, direcciones o números de cuenta y revisa todas las máscaras. Crea el PDF censurado y comprueba la descarga. Las páginas se convierten en imágenes; se excluyen las capas de texto y los adjuntos originales."
    ],
    "ocr-pdf": [
      "OCR PDF Gratis — Hacer Buscable un Escaneo",
      "Haz que un PDF escaneado permita buscar texto y descarga el texto reconocido gratis. Elige el idioma del documento y procésalo en tu dispositivo.",
      "¿Cómo hago que un PDF escaneado permita buscar texto?",
      "Elige el PDF escaneado, su idioma y las páginas. Inicia el reconocimiento y descarga el PDF con búsqueda o el texto. Comprueba los nombres y los números con el escaneo."
    ],
    "extract-pdf-pages": [
      "Extraer Páginas de PDF Gratis",
      "Guarda las páginas elegidas en un nuevo PDF. Introduce páginas o intervalos y conserva el orden que quieras, sin cuenta ni marca de agua.",
      "¿Cómo extraigo una página o un intervalo de un PDF?",
      "Escribe 3 para la página 3, 2-5 para un intervalo o 5,1-3 para un orden personalizado. Extraer crea un PDF; Dividir PDF crea archivos separados. El original no cambia."
    ],
    "scanned-pdf-to-text": [
      "Convertir PDF Escaneado a Texto Gratis",
      "Extrae texto impreso de un PDF escaneado y descarga un archivo TXT. Reconocimiento en tu dispositivo, sin cuenta ni marca de agua.",
      "¿Cómo copio texto de un PDF escaneado?",
      "Elige el escaneo y su idioma e inicia el reconocimiento. Revisa el texto y descarga el TXT. Para obtener un PDF con búsqueda que conserve las imágenes de las páginas, usa OCR PDF."
    ]
  },
  "it": {
    "crop-pdf": [
      "Ritagliare PDF ed eliminare i margini bianchi",
      "Ritaglia una o più pagine PDF online. Rileva i bordi bianchi di ogni pagina o traccia un riquadro comune. Imposta il margine in millimetri.",
      "Come ritagliare insieme più pagine con margini diversi?",
      "Inserisci ad esempio 2-5. Il ritaglio automatico crea un riquadro per ogni pagina. Controlla le note sbiadite e i numeri di pagina. Le pagine vuote mantengono le dimensioni originali. I contenuti nascosti restano recuperabili.",
      "Scegli il margine da mantenere e rimuovi i bordi bianchi oppure disegna un riquadro per tutta la selezione."
    ],
    "redact-pdf": [
      "Oscurare PDF Gratis — Rimuovere Dati Personali",
      "Rimuovi dati personali dal PDF gratis. Segna le aree private, controlla ogni pagina e scarica una copia appiattita senza account.",
      "Come rimuovo i dati personali da un PDF?",
      "Apri il PDF, segna nomi, indirizzi o numeri di conto e controlla tutte le maschere. Crea il PDF oscurato e verifica il download. Le pagine diventano immagini; i livelli di testo e gli allegati originali sono esclusi."
    ],
    "ocr-pdf": [
      "OCR PDF Gratis — Rendere Ricercabile una Scansione",
      "Rendi ricercabile un PDF scansionato e scarica il testo riconosciuto gratis. Scegli la lingua del documento ed elaboralo sul tuo dispositivo.",
      "Come rendo ricercabile un PDF scansionato?",
      "Scegli la scansione, la lingua e le pagine da riconoscere. Avvia il riconoscimento e scarica il PDF ricercabile o il testo. Controlla nomi e numeri confrontandoli con la scansione."
    ],
    "extract-pdf-pages": [
      "Estrarre Pagine PDF Gratis",
      "Salva le pagine scelte in un nuovo PDF. Indica pagine singole o intervalli nell’ordine desiderato, senza account né filigrana.",
      "Come estraggo una pagina o un intervallo da un PDF?",
      "Inserisci 3 per pagina 3, 2-5 per un intervallo o 5,1-3 per un ordine personalizzato. Estrai crea un PDF; Dividi PDF crea file separati. L’originale non cambia."
    ],
    "scanned-pdf-to-text": [
      "Convertire PDF Scansionato in Testo Gratis",
      "Estrai testo stampato da un PDF scansionato e scarica un file TXT. Riconoscimento sul tuo dispositivo, senza account né filigrana.",
      "Come copio il testo da un PDF scansionato?",
      "Scegli la scansione e la lingua e avvia il riconoscimento. Controlla il testo e scarica il TXT. Per un PDF ricercabile che conservi le immagini delle pagine, usa OCR PDF."
    ],
    "split-pdf": [
      "Dividere PDF per pagina o intervallo",
      "Dividi un PDF in pagine singole, gruppi di dimensione fissa o intervalli personalizzati. Scarica un PDF oppure più file in un archivio ZIP.",
      "Come dividere un PDF ogni due pagine?",
      "Scegli un numero fisso di pagine e inserisci 2. Lascia vuota la selezione delle pagine. Con cinque pagine ottieni tre PDF con le pagine 1–2, 3–4 e 5 in un file ZIP."
    ],
    "merge-pdf": [
      "Unire PDF online gratis",
      "Unisci da 2 a 30 PDF nel browser. Ordina i documenti e scegli le pagine da conservare per ciascun file. Scarica un unico PDF.",
      "Come posso unire solo alcune pagine di due PDF?",
      "Scegli entrambi i documenti. Inserisci 1,3 per il primo e 2-4 per il secondo. Il PDF finale conterrà cinque pagine in questo ordine. Lascia vuoto il campo per includere un file intero."
    ]
  },
  "pt-BR": {
    "crop-pdf": [
      "Recortar PDF e remover margens brancas",
      "Recorte uma ou várias páginas de um PDF. Detecte as bordas brancas de cada página ou desenhe um único quadro. Ajuste a margem em milímetros.",
      "Como recortar várias páginas com margens diferentes?",
      "Digite, por exemplo, 2-5. O recorte automático cria um quadro por página. Confira as anotações claras e a numeração. Páginas em branco mantêm o tamanho. O conteúdo oculto ainda pode ser recuperado.",
      "Escolha a margem a manter e remova as bordas brancas ou desenhe um quadro para toda a seleção."
    ],
    "split-pdf": [
      "Dividir PDF online grátis",
      "Separe um PDF por página, a cada duas ou mais páginas ou por intervalos personalizados. Baixe um PDF ou vários arquivos em um ZIP, sem cadastro.",
      "Como separar um PDF por página?",
      "Selecione Um PDF por página. Deixe o campo de páginas em branco para separar todas ou digite 1-3,5 para obter quatro PDFs. Um arquivo é baixado diretamente como PDF. Vários arquivos vêm juntos em um ZIP."
    ],
    "reorder-pdf-pages": [
      "Organizar páginas de PDF online grátis",
      "Mude a ordem das páginas do PDF com as setas nas miniaturas. Confira a sequência e baixe uma nova cópia direto do navegador, sem cadastro.",
      "Como organizar as páginas de um PDF online?",
      "Abra o arquivo e use as setas abaixo das miniaturas para mover cada página para cima ou para baixo. Confira a sequência no painel Páginas e use Salvar / Exportar PDF para baixar o documento organizado."
    ],
    "redact-pdf": [
      "Tarjar PDF Grátis — Remover Dados Pessoais",
      "Remova dados pessoais do PDF grátis. Marque as áreas privadas, revise cada página e baixe uma cópia achatada sem criar conta.",
      "Como remover dados pessoais de um PDF?",
      "Abra o PDF, marque nomes, endereços ou números de conta e revise todas as máscaras. Crie o PDF tarjado e confira o arquivo baixado. As páginas viram imagens; camadas de texto e anexos originais são excluídos."
    ],
    "ocr-pdf": [
      "OCR de PDF em português online grátis",
      "Reconheça texto em português e torne seu PDF digitalizado pesquisável. Escolha as páginas e baixe o PDF ou o texto no navegador.",
      "Como deixar um PDF digitalizado em português pesquisável?",
      "Abra o PDF, selecione Português como idioma do documento e escolha as páginas. Clique em Criar arquivo e baixe o PDF pesquisável. Confira nomes e números com a digitalização."
    ],
    "compress-pdf": [
      "Comprimir PDF online grátis",
      "Reduza o PDF para enviar por e-mail ou anexar a um formulário. Tente atingir 100 KB, 500 KB, 1 MB, 2 MB ou 5 MB e confira o tamanho final.",
      "Como reduzir um PDF para 500 KB sem perder os campos do formulário?",
      "Em Tamanho de arquivo desejado, escolha 500 KB. Marque a opção para preservar texto selecionável e formulários. Clique em Comprimir PDF e confira o tamanho final. Se o arquivo ainda passar do limite, salve só as páginas necessárias.",
      "Escolha o tamanho desejado. Para manter os campos editáveis, marque a opção de compressão sem perdas."
    ],
    "extract-pdf-pages": [
      "Extrator de PDF gratuito – Extrair páginas de um PDF",
      "Salve uma página do PDF ou reúna várias em um só arquivo. Selecione as miniaturas ou digite os números na ordem desejada. Sem cadastro nem marca-d’água.",
      "Como salvar só uma página de um PDF?",
      "Em Páginas a processar, digite apenas o número da página. Conte a capa como página 1. Clique em Criar arquivo e baixe o novo PDF. Para salvar a última folha, escolha Última página.",
      "Digite 3 para uma página, 2-4 para um intervalo ou 5,1-2 para extrair as páginas 5, 1 e 2 nessa ordem."
    ],
    "scanned-pdf-to-text": [
      "Converter PDF digitalizado em texto grátis",
      "Transcreva um PDF digitalizado com OCR em português. Compare o texto com a imagem, corrija erros e copie ou baixe o resultado em TXT ou Word.",
      "Como converter um PDF digitalizado em texto em português?",
      "Abra o PDF e escolha Português como idioma do documento. Selecione as páginas, clique em Criar arquivo e revise o texto reconhecido. Use Comparar com o PDF para conferir nomes e valores. Corrija o texto e copie ou baixe em TXT ou Word. Para pesquisar dentro do próprio PDF, use a ferramenta OCR PDF."
    ],
    "pdf-to-text": [
      "Converter PDF em texto editável grátis",
      "Extraia texto de um PDF e revise o resultado antes de copiar ou baixar em TXT ou Word. Use OCR para transcrever páginas digitalizadas sem texto selecionável.",
      "Como converter PDF em texto editável com os números das páginas?",
      "Clique em Testar com um PDF de exemplo para abrir o arquivo de cinco páginas. Digite 5,1-2 e marque a opção de incluir os números das páginas originais. Clique em Criar arquivo. O texto começa na página 5, seguida das páginas 1 e 2.",
      "Selecione as páginas. Para transcrever páginas sem texto selecionável, ative o OCR e escolha o idioma do documento."
    ],
    "merge-pdf": [
      "Juntar PDF online grátis",
      "Junte de 2 a 30 PDFs em um único arquivo. Arraste os documentos para definir a ordem e escolha as páginas de cada um no navegador.",
      "Como juntar apenas algumas páginas de dois PDFs?",
      "Escolha os dois arquivos. Digite 1,3 no campo do primeiro e 2-4 no do segundo. O PDF final terá cinco páginas na ordem indicada. Deixe o campo em branco para incluir o arquivo inteiro."
    ]
  },
  "id": {
    "crop-pdf": [
      "Crop PDF dan hapus margin putih",
      "Potong satu atau beberapa halaman PDF secara online. Deteksi tepi putih tiap halaman secara otomatis atau buat satu bingkai. Atur margin dalam milimeter.",
      "Bagaimana cara memotong beberapa halaman dengan margin berbeda?",
      "Masukkan rentang seperti 2-5. Pemotongan otomatis membuat bingkai untuk tiap halaman. Periksa catatan samar dan nomor halaman. Ukuran halaman kosong tetap sama. Isi yang tersembunyi masih bisa dipulihkan.",
      "Pilih lebar margin yang ingin dipertahankan lalu hapus tepi putih, atau gambar satu bingkai untuk semua halaman yang dipilih."
    ],
    "redact-pdf": [
      "Sensor PDF Gratis — Hapus Data Pribadi",
      "Hapus data pribadi dari PDF gratis. Tandai bagian rahasia, periksa setiap halaman, lalu unduh salinan yang diratakan tanpa akun.",
      "Bagaimana cara menghapus data pribadi dari PDF?",
      "Buka PDF, tandai nama, alamat atau nomor rekening, lalu periksa semua penutup. Buat PDF yang disensor dan periksa hasil unduhan. Halaman menjadi gambar; lapisan teks dan lampiran asli tidak disertakan."
    ],
    "ocr-pdf": [
      "OCR PDF Gratis — Jadikan Pindaian Bisa Dicari",
      "Jadikan PDF hasil pindai dapat dicari dan unduh teks yang dikenali. Pilih bahasa yang tersedia; pemrosesan berlangsung di perangkat Anda.",
      "Bagaimana cara membuat PDF hasil pindai dapat dicari?",
      "Pilih PDF, salah satu bahasa yang tersedia dan halaman yang akan dikenali. Jalankan pengenalan lalu unduh PDF atau teks. Periksa nama dan angka pada pindaian. Pilih Bahasa Indonesia untuk teks berbahasa Indonesia."
    ],
    "extract-pdf-pages": [
      "Ekstrak Halaman PDF Gratis",
      "Simpan halaman pilihan sebagai satu PDF baru. Masukkan nomor atau rentang halaman dalam urutan yang diinginkan, tanpa akun atau tanda air.",
      "Bagaimana cara mengambil satu halaman atau rentang dari PDF?",
      "Masukkan 3 untuk halaman 3, 2-5 untuk rentang, atau 5,1-3 untuk urutan khusus. Ekstrak menghasilkan satu PDF; Pisahkan PDF menghasilkan file terpisah. File asli tidak berubah."
    ],
    "scanned-pdf-to-text": [
      "Ubah PDF Hasil Pindai ke Teks Gratis",
      "Kenali teks cetak dalam PDF hasil pindai dan unduh file TXT. Pemrosesan lokal dengan bahasa yang tersedia, tanpa akun.",
      "Bagaimana cara menyalin teks dari PDF hasil pindai?",
      "Pilih pindaian dan bahasa yang tersedia lalu jalankan pengenalan. Periksa teks dan unduh TXT. Untuk PDF yang dapat dicari dengan gambar halaman tetap utuh, gunakan OCR PDF. Pilih Bahasa Indonesia untuk teks berbahasa Indonesia."
    ]
  },
  "tr": {
    "crop-pdf": [
      "PDF kırpma ve beyaz kenarları kaldırma",
      "Tek bir PDF sayfasını veya birden çok sayfayı kırpın. Beyaz kenarları sayfa bazında algılayın ya da ortak bir çerçeve çizin. Payı milimetre olarak ayarlayın.",
      "Kenar boşlukları farklı olan sayfaları birlikte nasıl kırparım?",
      "Örneğin 2-5 yazın. Otomatik kırpma her sayfaya ayrı bir çerçeve yerleştirir. Silik notları ve sayfa numaralarını kontrol edin. Boş sayfaların boyutu değişmez. Gizlenen içerik geri alınabilir.",
      "Bırakılacak payı seçip beyaz kenarları kaldırın veya seçili sayfaların tümü için tek bir çerçeve çizin."
    ],
    "redact-pdf": [
      "PDF Karartma Ücretsiz — Kişisel Verileri Kaldırın",
      "PDF dosyanızdaki kişisel verileri ücretsiz kaldırın. Özel alanları işaretleyin, sayfaları kontrol edin ve hesapsız birleştirilmiş kopyayı indirin.",
      "PDF dosyasından kişisel verileri nasıl kaldırırım?",
      "PDF dosyasını açın; ad, adres veya hesap numaralarını işaretleyip tüm maskeleri inceleyin. Karartılmış PDF dosyasını oluşturup indirmeyi kontrol edin. Sayfalar resme dönüşür; özgün metin katmanları ve ekler dahil edilmez."
    ],
    "ocr-pdf": [
      "Ücretsiz PDF OCR — Taranmış PDF’de Arama",
      "Taranmış PDF dosyasını aranabilir yapın ve tanınan metni indirin. Desteklenen bir dil seçin; işlem cihazınızda gerçekleşir.",
      "Taranmış PDF dosyasını nasıl aranabilir yaparım?",
      "PDF dosyasını, desteklenen bir dili ve sayfaları seçin. Tanımayı başlatıp PDF veya metni indirin. Adları ve sayıları taramayla karşılaştırın. Türkçe belgeler için dil olarak Türkçeyi seçin."
    ],
    "extract-pdf-pages": [
      "Ücretsiz PDF Sayfa Ayıklama",
      "Seçtiğiniz sayfaları tek bir yeni PDF olarak kaydedin. Sayfa numaralarını veya aralıkları istediğiniz sırada girin; hesap ve filigran yok.",
      "PDF dosyasından tek sayfa veya aralık nasıl çıkarılır?",
      "Sayfa 3 için 3, aralık için 2-5 veya özel sıra için 5,1-3 girin. Ayıklama tek PDF oluşturur; PDF bölme ayrı dosyalar oluşturur. Özgün dosya değişmez."
    ],
    "scanned-pdf-to-text": [
      "Taranmış PDF’yi Metne Çevirme Ücretsiz",
      "Taranmış PDF içindeki basılı metni tanıyıp TXT dosyası indirin. Desteklenen dillerde, cihazınızda ve hesapsız çalışır.",
      "Taranmış PDF’den nasıl metin kopyalarım?",
      "Taramayı ve desteklenen bir dili seçip tanımayı başlatın. Metni kontrol edip TXT dosyasını indirin. Sayfa resimleriyle aranabilir PDF için OCR PDF kullanın. Türkçe belgeler için dil olarak Türkçeyi seçin."
    ]
  },
  "pl": {
    "crop-pdf": [
      "Przycinanie PDF i usuwanie białych marginesów",
      "Przytnij jedną lub kilka stron PDF. Wykryj białe marginesy osobno na każdej stronie lub narysuj wspólną ramkę. Ustaw margines w milimetrach.",
      "Jak przyciąć jednocześnie strony z różnymi marginesami?",
      "Wpisz na przykład 2-5. Narzędzie automatycznie ustawi osobną ramkę na każdej stronie. Sprawdź blade dopiski i numery stron. Puste strony zachowają rozmiar. Ukrytą treść można odzyskać.",
      "Wybierz szerokość marginesu i usuń białe brzegi lub narysuj jedną ramkę dla wszystkich wybranych stron."
    ],
    "redact-pdf": [
      "Zaczernianie PDF Za Darmo — Usuń Dane Osobowe",
      "Usuń dane osobowe z PDF za darmo. Zaznacz prywatne obszary, sprawdź każdą stronę i pobierz spłaszczoną kopię bez konta.",
      "Jak usunąć dane osobowe z PDF?",
      "Otwórz PDF, zaznacz nazwiska, adresy lub numery kont i sprawdź wszystkie maski. Utwórz zaczerniony PDF i sprawdź pobrany plik. Strony stają się obrazami; oryginalne warstwy tekstowe i załączniki są pomijane."
    ],
    "ocr-pdf": [
      "OCR PDF Za Darmo — Przeszukiwalne Skany",
      "Utwórz przeszukiwalny PDF ze skanu i pobierz rozpoznany tekst. Wybierz obsługiwany język; przetwarzanie odbywa się na Twoim urządzeniu.",
      "Jak utworzyć przeszukiwalny PDF ze skanu?",
      "Wybierz PDF, jeden z obsługiwanych języków i strony. Uruchom rozpoznawanie i pobierz PDF lub tekst. Sprawdź nazwiska i liczby na skanie. Dla tekstu po polsku wybierz język polski."
    ],
    "extract-pdf-pages": [
      "Wyodrębnij Strony PDF Za Darmo",
      "Zapisz wybrane strony jako jeden nowy PDF. Wpisz numery lub zakresy stron w wybranej kolejności, bez konta i znaku wodnego.",
      "Jak wyodrębnić jedną stronę lub zakres z PDF?",
      "Wpisz 3 dla strony 3, 2-5 dla zakresu lub 5,1-3 dla własnej kolejności. Wyodrębnianie tworzy jeden PDF; podział PDF tworzy osobne pliki. Oryginał pozostaje bez zmian."
    ],
    "scanned-pdf-to-text": [
      "Zamień Skan PDF na Tekst Za Darmo",
      "Rozpoznaj drukowany tekst w skanie PDF i pobierz plik TXT. Lokalnie, w obsługiwanych językach, bez zakładania konta.",
      "Jak skopiować tekst ze skanu PDF?",
      "Wybierz skan i obsługiwany język, a potem uruchom rozpoznawanie. Sprawdź tekst i pobierz TXT. Aby zachować obrazy stron w przeszukiwalnym PDF, użyj OCR PDF. Dla tekstu po polsku wybierz język polski."
    ]
  },
  "hi": {
    "crop-pdf": [
      "PDF क्रॉप करें और सफ़ेद किनारे हटाएँ",
      "PDF का एक पेज या कई पेज एक साथ काटें। हर पेज के सफ़ेद किनारे अपने आप पहचानें या एक ही फ़्रेम बनाएँ। मार्जिन मिलीमीटर में चुनें।",
      "अलग-अलग मार्जिन वाले कई पेज एक साथ कैसे क्रॉप करें?",
      "उदाहरण के लिए 2-5 लिखें। हर पेज पर अपने आप अलग फ़्रेम बनेगा। हल्के लिखे नोट और पेज नंबर जाँचें। खाली पेज का आकार वही रहता है। छिपी सामग्री वापस पाई जा सकती है।",
      "जितना मार्जिन रखना है उसे चुनें और सफ़ेद किनारे हटाएँ या सभी चुने हुए पेज के लिए एक फ़्रेम बनाएँ।"
    ],
    "redact-pdf": [
      "PDF में निजी जानकारी हटाएँ — मुफ़्त",
      "PDF में निजी जानकारी मुफ़्त हटाएँ। गोपनीय हिस्से चिह्नित करें, हर पेज जाँचें और बिना खाते के फ़्लैट की गई कॉपी डाउनलोड करें।",
      "PDF से निजी जानकारी कैसे हटाऊँ?",
      "PDF खोलें, नाम, पते या खाता नंबर चिह्नित करें और सभी मास्क जाँचें। जानकारी हटाई गई PDF बनाएँ और डाउनलोड की जाँच करें। पेज चित्र बन जाते हैं; मूल टेक्स्ट लेयर और अटैचमेंट शामिल नहीं होते।"
    ],
    "ocr-pdf": [
      "मुफ़्त PDF OCR — स्कैन में टेक्स्ट खोजें",
      "स्कैन की गई PDF को खोजने योग्य बनाएँ और पहचाना गया टेक्स्ट डाउनलोड करें। उपलब्ध भाषा चुनें; प्रोसेसिंग आपके डिवाइस पर होती है।",
      "स्कैन की गई PDF को खोजने योग्य कैसे बनाएँ?",
      "PDF, उपलब्ध भाषा और पेज चुनें। पहचान शुरू करें और PDF या टेक्स्ट डाउनलोड करें। नाम और अंक स्कैन से मिलाकर जाँचें। हिंदी दस्तावेज़ के लिए हिन्दी चुनें।"
    ],
    "extract-pdf-pages": [
      "PDF पेज निकालें — मुफ़्त",
      "चुने हुए पेज एक नई PDF में सहेजें। पेज नंबर या रेंज अपनी पसंद के क्रम में दर्ज करें। खाते या वॉटरमार्क की ज़रूरत नहीं।",
      "PDF से एक पेज या पेज रेंज कैसे निकालें?",
      "पेज 3 के लिए 3, रेंज के लिए 2-5 या अपने क्रम के लिए 5,1-3 लिखें। पेज निकालने से एक PDF बनती है; PDF विभाजित करने से अलग फ़ाइलें बनती हैं। मूल फ़ाइल नहीं बदलती।"
    ],
    "scanned-pdf-to-text": [
      "स्कैन की गई PDF को टेक्स्ट में बदलें — मुफ़्त",
      "स्कैन की गई PDF में छपा टेक्स्ट पहचानें और TXT डाउनलोड करें। उपलब्ध भाषाओं में आपके डिवाइस पर, बिना खाते के काम करता है।",
      "स्कैन की गई PDF से टेक्स्ट कैसे कॉपी करें?",
      "स्कैन और उपलब्ध भाषा चुनकर पहचान शुरू करें। टेक्स्ट जाँचें और TXT डाउनलोड करें। पेज चित्रों वाली खोजने योग्य PDF के लिए OCR PDF इस्तेमाल करें। हिंदी दस्तावेज़ के लिए हिन्दी चुनें।"
    ]
  }
};

export function applySearchCopy(tool: PdfTool, locale: SupportedLocale): PdfTool {
 const entry = copy[locale][tool.slug];
 if (!entry) return tool;
 const [title, intro, question, answer, step] = entry;
 // Keep the familiar localized merge heading and use the longer title for search.
 const h1 = tool.workflow === "merge" && locale !== "en" ? tool.h1 : title;
 return { ...tool, title, h1, intro, description: intro,
  ...(step ? { steps: [tool.steps[0], step, tool.steps[2]], uploadDescription: intro } : {}),
  faqs: [{ question, answer }, ...tool.faqs],
 };
}
