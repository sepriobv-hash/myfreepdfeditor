import type { SupportedLocale } from "../localePaths";
import type { Task } from "./tasks";
type Copy = Record<
  | "shortTitle"
  | "title"
  | "description"
  | "useCase"
  | "action"
  | "limitation"
  | "question"
  | "answer",
  string
> & { screenQuestion?: string; screenAnswer?: string };
export const copy = {
  en: {
    blank: {
      shortTitle: "Remove blank pages",
      title: "Remove blank pages from a scanned PDF",
      description:
        "Find blank backs after duplex scanning. See pages with faint marks separately, review each thumbnail and save a clean copy in your browser.",
      useCase:
        "A US mortgage packet includes one-sided exhibits. A blank back can look just like a page with a pale notary stamp at thumbnail size. Open the larger preview before removing it.",
      action:
        "Select the detected blanks, check the page numbers and confirm the removal.",
      limitation:
        "Keep the original. Dust, paper shadows and pale ink can affect detection.",
      question: "Will a nearly blank page disappear?",
      answer:
        "A small mark can trigger a review flag. Nothing is selected on opening, and you must confirm the pages before saving.",
    },
    resize: {
      shortTitle: "Resize PDF pages",
      title: "Resize PDF pages to A4 or US Letter",
      description:
        "Make mixed PDF pages the same size for printing. Fit each page proportionally, choose the paper orientation and set a margin in millimeters.",
      useCase:
        "An A4 transcript and a US Letter application print at different scales. Choose Letter for the packet and check the bottom row of the transcript in the preview.",
      action:
        "Choose a paper size or match the first sheet. Compare the preview with the original before exporting.",
      limitation:
        "Designed for printing. Pages with annotations become images. Interactive fields, links and digital signatures may be lost.",
      question: "Does resizing make the PDF smaller in MB?",
      answer:
        "It changes the physical paper size. To meet a file upload limit, compress a copy after checking the print layout.",
    },
    label: {
      shortTitle: "Crop shipping labels",
      title: "Crop a shipping label from a PDF or screenshot",
      description:
        "Open a PDF, PNG, JPG or WebP. Check the suggested crop and save a shipping label for 4 × 6 inch, 100 × 150 mm or A6 paper.",
      useCase:
        "A USPS return sheet has a label above the receipt. Leave a white border around the barcode and keep the receipt on the original sheet for your records.",
      action:
        "Check the frame and orientation. If several labels are detected, choose one or print each on a separate page.",
      limitation:
        "The tool looks for barcodes, QR patterns, fold lines and page edges. It can miss a label or group codes incorrectly. Check each crop before you print.",
      question: "Are 4 × 6 inches and 100 × 150 mm identical?",
      answer:
        "A 4 × 6 inch roll is 101.6 × 152.4 mm. Match both the PDF size and the print driver to the stock in your printer.",
      screenQuestion: "Can I use a screenshot from my phone?",
      screenAnswer:
        "Yes. Include the whole label and a white border around each barcode. Keep the original PDF if available for sharper printing.",
    },
    compare: {
      shortTitle: "Compare PDFs",
      title: "Compare PDF files side by side",
      description:
        "Compare two PDF files online. Jump to highlighted lines, check changed words or amounts and download a printable HTML report or a TXT file.",
      useCase:
        "A contractor sends a revised estimate. Check whether a line item rose from $120 to $145 and whether the delivery window changed too.",
      action:
        "Choose the original first. Step through the changes and check both pages before saving the report.",
      limitation:
        "Only selectable text is compared. Image changes, handwritten notes and layout changes are outside the comparison.",
      question: "Will an extra line break count as a change?",
      answer:
        "Spacing between words is ignored. Spelling, case and punctuation still count. Check column order in the original for complex layouts.",
    },
    markdown: {
      shortTitle: "PDF to Markdown",
      title: "PDF to Markdown with OCR and tables",
      description:
        "Convert a PDF or scan to Markdown. Review tables, copy sections for ChatGPT or Claude, or save a linked .md note for Obsidian.",
      useCase:
        "A campus lab manual repeats the department name on each page. Hide the repeated lines and check the numbered steps before pasting them into a project README.",
      action:
        "For scans, enable OCR and choose the document language. Select an output format and check the table cells before editing.",
      limitation:
        "OCR can misread numbers and columns. Check the original. Images and equations are not reconstructed.",
      question: "How are headings identified?",
      answer:
        "Larger type relative to the body suggests a heading. Add or remove # symbols where an emphasized line was misread.",
    },
  },
  nl: {
    blank: {
      shortTitle: "Lege pagina’s verwijderen",
      title: "Lege pagina’s uit een gescande pdf verwijderen",
      description:
        "Spoor lege achterkanten op na dubbelzijdig scannen. Bekijk pagina’s met lichte markeringen apart en sla de gecontroleerde pdf op.",
      useCase:
        "Bij de scan van een huurcontract met bijlagen wisselen enkelzijdige en dubbelzijdige vellen elkaar af. Vergroot de achterkant met de vage paraaf voordat je de lege vellen selecteert.",
      action:
        "Selecteer de gevonden lege pagina’s, loop de paginanummers na en bevestig je keuze.",
      limitation:
        "Een papierrand, stofje of lichte potloodstreep kan de herkenning beïnvloeden. Bewaar het origineel.",
      question: "Wat gebeurt er met een bijna lege pagina?",
      answer:
        "Een klein spoor kan een controlemarkering krijgen. Bij het openen is nog niets aangevinkt. Je bepaalt zelf welke pagina’s vervallen.",
    },
    resize: {
      shortTitle: "Pdf op één formaat",
      title: "Alle pdf-pagina’s even groot maken op A4",
      description:
        "Zet verschillende paginaformaten om naar A4, Letter of het formaat van de eerste pagina. Bekijk de marges en verhoudingen voor je afdrukt.",
      useCase:
        "Je declareert een NS-reis met een los vervoerbewijs en een A4-formulier van je werkgever. Zet beide op A4 en controleer of het totaalbedrag leesbaar blijft.",
      action:
        "Kies het papierformaat en stel de witruimte in millimeters in. Vergelijk het afdrukvoorbeeld met het origineel.",
      limitation:
        "Bedoeld voor afdrukken. Pagina’s met annotaties worden afbeeldingen. Invulvelden, links en digitale handtekeningen kunnen verloren gaan.",
      question: "Wordt het bestand hierdoor ook kleiner in MB?",
      answer:
        "Je verandert het papierformaat. Heeft een uploadformulier een limiet in MB, comprimeer dan een kopie na het aanpassen.",
    },
    label: {
      shortTitle: "Verzendlabel uitsnijden",
      title: "Verzendlabel uit een pdf of screenshot knippen",
      description:
        "Open een pdf, PNG, JPG of WebP. Controleer het automatisch geselecteerde label en sla het op voor je labelprinter op 100 × 150 mm, 4 × 6 inch of A6.",
      useCase:
        "Je PostNL-retourlabel staat samen met de retourinstructies op één A4. Laat de instructies buiten het kader en neem de witte ruimte rond de barcode mee.",
      action:
        "Controleer het kader en de draairichting. Bij meerdere herkende labels kun je er één kiezen of elk label op een eigen pagina afdrukken.",
      limitation:
        "De tool zoekt streepjescodes, QR-patronen, vouwlijnen en paginaranden. Hij kan een label missen of codes verkeerd groeperen. Controleer elke uitsnede voor het afdrukken.",
      question: "Is A6 hetzelfde als 10 bij 15 cm?",
      answer:
        "A6 meet 105 × 148 mm. Voor een rol van 10 bij 15 cm kies je 100 × 150 mm in de tool én in het afdrukvenster.",
      screenQuestion: "Kan ik een screenshot van mijn telefoon gebruiken?",
      screenAnswer:
        "Ja. Zorg dat het volledige label in beeld staat met witruimte rondom elke streepjescode. Met de oorspronkelijke pdf krijg je meestal een scherpere afdruk.",
    },
    compare: {
      shortTitle: "Pdf’s vergelijken",
      title: "Pdf’s vergelijken en verschillen naast elkaar zien",
      description:
        "Vergelijk twee pdf-bestanden online. Spring naar de gemarkeerde regels, controleer bedragen en tekst en download een rapport als HTML of TXT.",
      useCase:
        "De aannemer stuurt een nieuwe offerte voor je uitbouw. Kijk of de stelpost is verhoogd en of de regel over afvoer van puin nog in de prijs zit.",
      action:
        "Kies eerst het origineel. Loop de wijzigingen langs en controleer beide pagina’s voordat je het rapport opslaat.",
      limitation:
        "Alleen selecteerbare tekst telt mee. Foto’s, handgeschreven opmerkingen en de opmaak worden overgeslagen.",
      question: "Telt een nieuwe regel als verschil?",
      answer:
        "Witruimte tussen woorden wordt genegeerd. Een extra komma in een bedrag of een andere schrijfwijze valt wel op.",
    },
    markdown: {
      shortTitle: "Pdf naar Markdown",
      title: "Pdf naar Markdown met OCR en tabellen",
      description:
        "Zet een pdf of scan om naar Markdown. Controleer tabellen, kopieer tekst voor ChatGPT of Claude of bewaar een .md-bestand met paginalinks voor Obsidian.",
      useCase:
        "In de notulen van je VvE staat op elke pagina dezelfde adresregel. Verberg de terugkerende kop en controleer de actiepunten voordat je ze in je notities plakt.",
      action:
        "Zet bij scans OCR aan en kies de documenttaal. Kies de uitvoer en controleer de tabelcellen voordat je de tekst bewerkt.",
      limitation:
        "OCR kan cijfers en kolommen verkeerd lezen. Vergelijk met het origineel. Afbeeldingen en formules worden niet gereconstrueerd.",
      question: "Hoe herkent de tool tussenkoppen?",
      answer:
        "Grotere letters dan de lopende tekst wijzen op een kop. Voeg zelf een # toe of haal er een weg als de indeling afwijkt.",
    },
  },
  de: {
    blank: {
      shortTitle: "Leerseiten entfernen",
      title: "Leere Seiten aus gescannten PDFs entfernen",
      description:
        "Leere Rückseiten nach dem Duplexscan finden, blasse Markierungen prüfen und ausgewählte Seiten aus einer PDF-Kopie entfernen.",
      useCase:
        "Beim Einscannen der Nebenkostenabrechnung kommen einseitige Belege zwischen doppelseitige Anlagen. Auf der Rückseite kann ein blasser Eingangsstempel stehen. Prüfe sie in der Großansicht.",
      action:
        "Wähle die erkannten Leerseiten aus, prüfe die Seitenzahlen und bestätige die Auswahl.",
      limitation:
        "Staub, Schatten am Rand und blasse Tinte können die Erkennung beeinflussen. Hebe das Original auf.",
      question: "Werden fast leere Seiten automatisch gelöscht?",
      answer:
        "Nein. Kleine Spuren können einen Prüfhinweis auslösen. Du entscheidest vor dem Speichern über jede Seite.",
    },
    resize: {
      shortTitle: "PDF-Seitengröße ändern",
      title: "PDF-Seiten einheitlich auf DIN A4 bringen",
      description:
        "Gemischte Seitenformate auf DIN A4, Letter oder die Größe der ersten Seite skalieren. Ausrichtung und Rand vor dem Druck prüfen.",
      useCase:
        "Eine Bewerbungsmappe enthält ein US-Zeugnis im Letter-Format und einen Lebenslauf auf DIN A4. Prüfe nach dem Skalieren die letzte Zeile und den Platz zum Abheften.",
      action:
        "Wähle das Papierformat, stelle den Rand in Millimetern ein und prüfe die Vorschau.",
      limitation:
        "Für den Druck gedacht. Kommentierte Seiten werden zu Bildern. Formularfunktionen, Links und digitale Signaturen können verloren gehen.",
      question: "Sinkt dadurch die Dateigröße in MB?",
      answer:
        "Die Einstellung ändert das Papierformat. Für ein Bewerbungsportal mit MB-Grenze kannst du die fertige Kopie zusätzlich komprimieren.",
    },
    label: {
      shortTitle: "Versandetikett zuschneiden",
      title: "Versandetikett aus PDF oder Screenshot zuschneiden",
      description:
        "Öffne eine A4-PDF, PNG, JPG oder WebP. Prüfe den erkannten Ausschnitt und speichere das Label für 100 × 150 mm, 4 × 6 Zoll oder DIN A6.",
      useCase:
        "Auf dem DHL-Retourenschein steht unter dem Etikett ein Abschnitt für deine Unterlagen. Rahme das komplette Label ein und lasse rund um den Strichcode etwas Weißraum.",
      action:
        "Prüfe Ausschnitt und Ausrichtung. Bei mehreren erkannten Etiketten kannst du eines auswählen oder jedes auf einer eigenen Seite drucken.",
      limitation:
        "Die Erkennung nutzt Barcodes, QR-Muster, Falzlinien und Seitenränder. Sie kann Etiketten übersehen oder Codes falsch zuordnen. Prüfe jeden Ausschnitt vor dem Druck.",
      question: "Passt DIN A6 auf eine Rolle mit 100 × 150 mm?",
      answer:
        "DIN A6 misst 105 × 148 mm. Wähle die tatsächliche Etikettengröße auch im Druckertreiber.",
      screenQuestion: "Kann ich einen Screenshot vom Handy verwenden?",
      screenAnswer:
        "Ja. Zeige das ganze Etikett mit weißem Rand um jeden Barcode. Mit der Original-PDF wird der Druck meist schärfer.",
    },
    compare: {
      shortTitle: "PDFs vergleichen",
      title: "PDF vergleichen und Änderungen nebeneinander sehen",
      description:
        "Zwei PDF-Dateien online vergleichen. Springe zu den markierten Zeilen, prüfe Beträge und Text und lade den Bericht als HTML oder TXT herunter.",
      useCase:
        "Das neue Handwerkerangebot enthält eine andere Anfahrtspauschale. Prüfe auch, ob die Entsorgung noch unter den enthaltenen Leistungen steht.",
      action:
        "Wähle zuerst das Original. Gehe die Änderungen der Reihe nach durch und prüfe beide Seiten vor dem Speichern.",
      limitation:
        "Nur auswählbarer Text wird verglichen. Bilder, Unterschriften als Grafik und das Layout bleiben außen vor.",
      question: "Wird ein neuer Zeilenumbruch markiert?",
      answer:
        "Abstände zwischen Wörtern werden vereinheitlicht. Großschreibung, Satzzeichen und geänderte Zahlen bleiben sichtbar.",
    },
    markdown: {
      shortTitle: "PDF in Markdown",
      title: "PDF in Markdown umwandeln mit OCR und Tabellen",
      description:
        "PDF oder Scan in Markdown umwandeln. Tabellen prüfen, Abschnitte für ChatGPT oder Claude kopieren oder eine verlinkte .md-Notiz für Obsidian speichern.",
      useCase:
        "Die Sitzungsprotokolle deines Vereins enthalten auf jeder Seite den Vereinsnamen. Blende wiederkehrende Kopfzeilen aus und prüfe die Nummern der Beschlüsse fürs Vereinswiki.",
      action:
        "Aktiviere für Scans die OCR und wähle die Dokumentsprache. Wähle das Ausgabeformat und kontrolliere vor dem Bearbeiten die Tabellenzellen.",
      limitation:
        "Die OCR kann Ziffern und Spalten verwechseln. Vergleiche sie mit dem Original. Bilder und Formeln werden nicht rekonstruiert.",
      question: "Wie entstehen die Überschriften?",
      answer:
        "Größere Schrift als im Fließtext deutet auf eine Überschrift hin. Mit # kannst du die Ebene im Textfeld anpassen.",
    },
  },
  fr: {
    blank: {
      shortTitle: "Supprimer les pages blanches",
      title: "Supprimer les pages blanches d’un PDF scanné",
      description:
        "Repérez les versos vierges après une numérisation recto verso. Vérifiez les traces pâles avant de retirer les pages de votre copie PDF.",
      useCase:
        "Dans un dossier de location, les quittances de loyer se mêlent aux justificatifs imprimés recto verso. Agrandissez le verso qui pourrait porter un tampon peu visible.",
      action:
        "Sélectionnez les pages détectées, vérifiez leurs numéros puis confirmez la suppression.",
      limitation:
        "Une ombre en bordure, de la poussière ou un trait léger peuvent perturber la détection. Gardez le fichier original.",
      question: "Une page presque vide sera-t-elle supprimée ?",
      answer:
        "Une petite trace peut déclencher une invitation à vérifier. Aucune page n’est cochée au départ et la suppression demande votre confirmation.",
    },
    resize: {
      shortTitle: "Redimensionner les pages",
      title: "Mettre toutes les pages d’un PDF au format A4",
      description:
        "Uniformisez les formats A4 et Letter sans déformer le contenu. Réglez les marges et vérifiez le résultat avant impression.",
      useCase:
        "Pour un dossier de mobilité, un relevé de notes canadien au format Letter dépasse du reste des annexes A4. Vérifiez que le bas du tableau reste lisible sur la copie.",
      action:
        "Choisissez le format de sortie et la marge en millimètres. Comparez les deux aperçus.",
      limitation:
        "Copie destinée à l’impression. Les pages annotées deviennent des images. Les champs actifs, liens et signatures numériques peuvent être perdus.",
      question: "Le poids du PDF va-t-il diminuer ?",
      answer:
        "Le réglage modifie les dimensions du papier. Si le portail limite le nombre de Mo, compressez ensuite la copie.",
    },
    label: {
      shortTitle: "Découper une étiquette",
      title: "Recadrer une étiquette depuis un PDF ou une capture",
      description:
        "Ouvrez un PDF A4, PNG, JPG ou WebP. Vérifiez le cadre proposé et enregistrez l’étiquette au format 100 × 150 mm, 4 × 6 pouces ou A6.",
      useCase:
        "Votre bordereau Colissimo inclut un justificatif à conserver. Encadrez uniquement la partie à coller sur le colis, avec une zone blanche autour du code-barres.",
      action:
        "Vérifiez le cadre et le sens de lecture. Si plusieurs étiquettes sont détectées, sélectionnez-en une ou imprimez chacune sur une page distincte.",
      limitation:
        "La détection utilise les codes-barres, les motifs QR, les plis et les bords de page. Elle peut oublier une étiquette ou mal regrouper les codes. Vérifiez le cadrage avant impression.",
      question: "Le format A6 correspond-il à 10 × 15 cm ?",
      answer:
        "Le format A6 mesure 105 × 148 mm. Pour un rouleau de 10 × 15 cm, réglez également le pilote sur 100 × 150 mm.",
      screenQuestion: "Puis-je utiliser une capture d’écran de téléphone ?",
      screenAnswer:
        "Oui. Cadrez l’étiquette entière avec du blanc autour de chaque code-barres. Le PDF d’origine donne souvent une impression plus nette.",
    },
    compare: {
      shortTitle: "Comparer deux PDF",
      title: "Comparer deux PDF côte à côte",
      description:
        "Comparez deux fichiers PDF en ligne. Passez aux lignes surlignées, vérifiez les mots et les montants modifiés et téléchargez le rapport en HTML ou TXT.",
      useCase:
        "Sur un devis de rénovation, le total TTC change après une révision. Retrouvez la ligne concernée et vérifiez si la dépose est toujours comprise.",
      action:
        "Ouvrez d’abord la version originale. Parcourez les modifications et vérifiez les deux pages avant d’enregistrer le rapport.",
      limitation:
        "La comparaison porte sur le texte sélectionnable. Images, annotations manuscrites et mise en page sont exclues.",
      question: "Un retour à la ligne crée-t-il une différence ?",
      answer:
        "Les espaces entre les mots sont uniformisés. Les majuscules, la ponctuation et les chiffres restent pris en compte.",
    },
    markdown: {
      shortTitle: "PDF en Markdown",
      title: "Convertir un PDF en Markdown avec OCR et tableaux",
      description:
        "Convertissez un PDF ou un scan en Markdown. Vérifiez les tableaux, copiez des extraits pour ChatGPT ou Claude ou créez une note .md avec des liens pour Obsidian.",
      useCase:
        "Le compte rendu du conseil municipal répète le nom de la commune en haut de chaque feuille. Masquez ces lignes et vérifiez les listes avant de publier vos notes.",
      action:
        "Pour un scan, activez l’OCR et choisissez la langue du document. Sélectionnez le format puis vérifiez les cellules avant toute correction.",
      limitation:
        "L’OCR peut confondre des chiffres ou des colonnes. Comparez avec l’original. Les images et les équations ne sont pas reconstituées.",
      question: "Comment les titres sont-ils repérés ?",
      answer:
        "Une police plus grande que celle du corps du texte suggère un titre. Ajustez son niveau avec les signes #.",
    },
  },
  es: {
    blank: {
      shortTitle: "Quitar páginas en blanco",
      title: "Eliminar páginas en blanco de un PDF escaneado",
      description:
        "Detecta los reversos en blanco de un escaneo a doble cara. Revisa las marcas tenues y guarda una copia sin las páginas que elijas.",
      useCase:
        "Al digitalizar un expediente para una oposición se mezclan certificados a una cara con anexos a doble cara. Amplía el reverso para comprobar si lleva un sello de registro.",
      action:
        "Selecciona las páginas detectadas, revisa los números y confirma cuáles quieres quitar.",
      limitation:
        "El polvo, las sombras del borde o una marca de lápiz pueden afectar a la detección. Conserva el original.",
      question: "¿Se elimina una hoja con una firma tenue?",
      answer:
        "Las marcas pequeñas pueden quedar señaladas para revisión. Ninguna página aparece seleccionada al abrir el archivo y tú confirmas la eliminación.",
    },
    resize: {
      shortTitle: "Ajustar páginas a A4",
      title: "Poner todas las páginas de un PDF al mismo tamaño",
      description:
        "Ajusta hojas A4 y Carta a un formato común sin deformarlas. Elige la orientación y comprueba los márgenes antes de imprimir.",
      useCase:
        "Una solicitud de homologación incluye un título en tamaño Carta y anexos en A4. Comprueba en la vista previa que se lea la nota al pie del título.",
      action:
        "Elige A4, Carta o el tamaño de la primera hoja. Ajusta el margen en milímetros y revisa el resultado.",
      limitation:
        "La copia se prepara para imprimir. Las páginas anotadas pasan a imagen y se pueden perder campos interactivos, enlaces y firmas digitales.",
      question: "¿Se reduce también el peso en MB?",
      answer:
        "El formato indica las dimensiones del papel. Si la sede electrónica limita el peso, comprime después una copia.",
    },
    label: {
      shortTitle: "Recortar etiquetas de envío",
      title: "Recortar una etiqueta de un PDF o captura de pantalla",
      description:
        "Abre un PDF A4, PNG, JPG o WebP. Revisa la selección automática y guarda la etiqueta para imprimir en 100 × 150 mm, 4 × 6 pulgadas o A6.",
      useCase:
        "Tu devolución de Correos incluye instrucciones debajo de la etiqueta. Conserva el justificante aparte y deja un margen blanco alrededor del código de barras.",
      action:
        "Comprueba el recorte y la orientación. Si se detectan varias etiquetas, elige una o imprime cada una en una página aparte.",
      limitation:
        "La herramienta busca códigos de barras, patrones QR, pliegues y bordes de página. Puede omitir una etiqueta o agrupar mal los códigos. Revisa cada recorte antes de imprimir.",
      question: "¿Es igual A6 que 10 × 15 cm?",
      answer:
        "A6 mide 105 × 148 mm. Si el rollo es de 10 × 15 cm, selecciona 100 × 150 mm también en el controlador.",
      screenQuestion: "¿Puedo usar una captura del móvil?",
      screenAnswer:
        "Sí. Incluye la etiqueta completa y deja espacio blanco alrededor de cada código de barras. El PDF original suele imprimirse con más nitidez.",
    },
    compare: {
      shortTitle: "Comparar PDF",
      title: "Comparar PDF y ver los cambios en paralelo",
      description:
        "Compara dos archivos PDF en línea. Salta a las líneas resaltadas, revisa palabras e importes y descarga un informe en HTML o TXT.",
      useCase:
        "En un presupuesto de reforma ha cambiado el importe con IVA. Localiza la partida modificada y comprueba si aún incluye la retirada de escombros.",
      action:
        "Elige primero el original. Recorre los cambios y comprueba ambas páginas antes de guardar el informe.",
      limitation:
        "Solo se compara el texto seleccionable. Los cambios de diseño, las imágenes y las notas manuscritas quedan fuera.",
      question: "¿Se marcan los saltos de línea?",
      answer:
        "Se unifican los espacios entre palabras. Las mayúsculas, los signos de puntuación y los cambios de cifras sí cuentan.",
    },
    markdown: {
      shortTitle: "PDF a Markdown",
      title: "Convertir PDF a Markdown con OCR y tablas",
      description:
        "Pasa un PDF o un escaneo a Markdown. Revisa las tablas, copia secciones para ChatGPT o Claude o guarda una nota .md con enlaces para Obsidian.",
      useCase:
        "Tus apuntes de la UNED repiten el nombre de la asignatura en cada página. Oculta las cabeceras repetidas y conserva la numeración de los temas en tus notas.",
      action:
        "Si es un escaneo, activa el OCR y elige el idioma del documento. Selecciona el formato y revisa las celdas antes de editar.",
      limitation:
        "El OCR puede confundir cifras y columnas. Comprueba el original. Las imágenes y las ecuaciones no se reconstruyen.",
      question: "¿Cómo se reconocen los títulos?",
      answer:
        "Un tamaño de letra mayor que el del cuerpo sugiere un título. Ajusta el nivel añadiendo o quitando signos #.",
    },
  },
  it: {
    blank: {
      shortTitle: "Elimina pagine bianche",
      title: "Eliminare le pagine bianche da un PDF scansionato",
      description:
        "Trova i retro vuoti dopo una scansione fronte-retro. Controlla i segni sbiaditi e salva una copia senza le pagine selezionate.",
      useCase:
        "Tra gli allegati per il CAF ci sono ricevute stampate solo sul fronte. Ingrandisci il retro prima di escluderlo, perché potrebbe contenere un timbro poco visibile.",
      action:
        "Seleziona le pagine rilevate, verifica i numeri e conferma la rimozione.",
      limitation:
        "Polvere, ombre lungo il bordo e tratti a matita possono influire sul rilevamento. Conserva il file originale.",
      question: "Una pagina quasi vuota viene eliminata da sola?",
      answer:
        "Un piccolo segno può generare un avviso di verifica. All’apertura nessuna pagina è selezionata e la conferma spetta a te.",
    },
    resize: {
      shortTitle: "Ridimensiona pagine PDF",
      title: "Uniformare le pagine di un PDF al formato A4",
      description:
        "Porta fogli Letter e A4 allo stesso formato mantenendo le proporzioni. Scegli orientamento e margini con anteprima di stampa.",
      useCase:
        "Un fascicolo per l’università include un certificato estero in formato Letter. Imposta A4 e controlla che la tabella dei voti resti leggibile anche vicino alla rilegatura.",
      action:
        "Scegli il formato o usa quello della prima pagina. Regola il margine in millimetri e confronta le anteprime.",
      limitation:
        "Copia per la stampa. Le pagine annotate diventano immagini. Campi interattivi, link e firme digitali possono andare persi.",
      question: "Si riduce anche il peso in MB?",
      answer:
        "Cambia il formato della carta. Se il portale impone un limite in MB, puoi comprimere la copia dopo il controllo.",
    },
    label: {
      shortTitle: "Ritaglia etichette",
      title: "Ritagliare un’etichetta da PDF o screenshot",
      description:
        "Apri un PDF A4, PNG, JPG o WebP. Verifica la selezione automatica e salva l’etichetta per 100 × 150 mm, 4 × 6 pollici o A6.",
      useCase:
        "Un reso con Poste Italiane include una sezione da conservare. Racchiudi nel riquadro solo la parte da incollare sul pacco, lasciando spazio bianco attorno al codice a barre.",
      action:
        "Controlla il riquadro e l’orientamento. Se vengono rilevate più etichette, scegline una o stampale su pagine separate.",
      limitation:
        "Il riconoscimento usa codici a barre, motivi QR, pieghe e bordi della pagina. Può saltare un’etichetta o raggruppare male i codici. Verifica ogni ritaglio prima di stampare.",
      question: "A6 equivale a 10 × 15 cm?",
      answer:
        "Il formato A6 misura 105 × 148 mm. Per un rotolo da 10 × 15 cm scegli 100 × 150 mm anche nel driver.",
      screenQuestion: "Posso usare uno screenshot del telefono?",
      screenAnswer:
        "Sì. Includi tutta l’etichetta e lo spazio bianco intorno a ciascun codice a barre. Il PDF originale di solito offre una stampa più nitida.",
    },
    compare: {
      shortTitle: "Confronta PDF",
      title: "Confrontare due PDF affiancati",
      description:
        "Confronta due file PDF online. Passa alle righe evidenziate, verifica le parole e gli importi modificati e scarica il rapporto in HTML o TXT.",
      useCase:
        "Nel nuovo preventivo condominiale è aumentato il totale. Verifica se è cambiata la voce del ponteggio e se lo smontaggio è ancora incluso.",
      action:
        "Scegli prima il documento originale. Scorri le modifiche e controlla entrambe le pagine prima di salvare il rapporto.",
      limitation:
        "Si confronta solo il testo selezionabile. Immagini, note scritte a mano e impaginazione sono escluse.",
      question: "Gli a capo contano come modifiche?",
      answer:
        "Gli spazi fra le parole vengono uniformati. Maiuscole, segni di punteggiatura e cifre restano significativi.",
    },
    markdown: {
      shortTitle: "PDF in Markdown",
      title: "Convertire PDF in Markdown con OCR e tabelle",
      description:
        "Converti un PDF o una scansione in Markdown. Controlla le tabelle, copia sezioni per ChatGPT o Claude o salva una nota .md con link per Obsidian.",
      useCase:
        "Una dispensa del corso di laurea ripete il nome del docente su ogni foglio. Nascondi le intestazioni ricorrenti e verifica i punti dell’elenco per i tuoi appunti.",
      action:
        "Per le scansioni attiva l’OCR e scegli la lingua del documento. Seleziona il formato e controlla le celle prima di modificare il testo.",
      limitation:
        "L’OCR può confondere cifre e colonne. Verifica l’originale. Immagini ed equazioni non vengono ricostruite.",
      question: "Come vengono individuati i titoli?",
      answer:
        "Un carattere più grande del testo normale suggerisce un titolo. Puoi regolare il livello con i simboli #.",
    },
  },
  "pt-BR": {
    blank: {
      shortTitle: "Remover páginas em branco",
      title: "Remover páginas em branco de um PDF digitalizado",
      description:
        "Encontre versos em branco em digitalizações frente e verso. Confira marcas claras antes de excluir páginas e salvar outra cópia do PDF.",
      useCase:
        "Ao juntar comprovantes para a declaração do IR, recibos de uma face ficam entre extratos frente e verso. Amplie cada verso para conferir se há uma anotação a lápis.",
      action:
        "Selecione as páginas detectadas, confira a numeração e confirme a exclusão.",
      limitation:
        "Poeira, sombras nas bordas e tinta fraca podem afetar a detecção. Guarde o original.",
      question: "Uma folha quase vazia será apagada automaticamente?",
      answer:
        "Um pequeno traço pode gerar um aviso de revisão. Nenhuma página começa marcada e você confirma a seleção antes de salvar.",
    },
    resize: {
      shortTitle: "Redimensionar páginas",
      title: "Deixar todas as páginas do PDF no mesmo tamanho",
      description:
        "Ajuste páginas Carta e A4 ao mesmo formato, mantendo a proporção. Defina margens e orientação e confira a prévia de impressão.",
      useCase:
        "O histórico escolar enviado do exterior veio em papel Carta. Ao montar o pedido de equivalência com anexos A4, confira a última coluna de notas e a margem da encadernação.",
      action:
        "Escolha o papel ou use o formato da primeira página. Ajuste a margem em milímetros e confira a prévia.",
      limitation:
        "Cópia para impressão. Páginas com anotações viram imagens. Campos interativos, links e assinaturas digitais podem ser perdidos.",
      question: "O arquivo também fica menor em MB?",
      answer:
        "A ferramenta altera as dimensões do papel. Para atender a um limite de envio em MB, comprima a cópia depois de conferir o resultado.",
    },
    label: {
      shortTitle: "Recortar etiqueta de envio",
      title: "Recortar etiqueta de envio de um PDF ou print",
      description:
        "Abra um PDF A4, PNG, JPG ou WebP. Confira o recorte automático e salve a etiqueta para impressora térmica em 100 × 150 mm, 4 × 6 polegadas ou A6.",
      useCase:
        "A folha da sua loja traz a etiqueta dos Correios junto com a declaração de conteúdo. Guarde a declaração separadamente e preserve a borda branca ao redor do código de barras.",
      action:
        "Confira o recorte e a orientação. Se houver várias etiquetas detectadas, escolha uma ou imprima cada uma em uma página separada.",
      limitation:
        "A ferramenta procura códigos de barras, padrões de QR Code, dobras e bordas da página. Pode ignorar uma etiqueta ou agrupar códigos de forma incorreta. Confira os recortes antes de imprimir.",
      question: "A6 é igual a 10 × 15 cm?",
      answer:
        "O papel A6 mede 105 × 148 mm. Para uma etiqueta de 10 × 15 cm, selecione 100 × 150 mm também no driver.",
      screenQuestion: "Posso usar um print do celular?",
      screenAnswer:
        "Sim. Inclua a etiqueta inteira com espaço branco ao redor dos códigos de barras. O PDF original costuma dar uma impressão mais nítida.",
    },
    compare: {
      shortTitle: "Comparar PDFs",
      title: "Comparar PDF lado a lado e ver diferenças",
      description:
        "Compare dois arquivos PDF online. Vá direto às linhas destacadas, confira palavras e valores alterados e baixe o relatório em HTML ou TXT.",
      useCase:
        "O fornecedor mudou o orçamento de R$ 120 para R$ 145. Confira em qual item houve reajuste e se o prazo para pagamento via Pix também mudou.",
      action:
        "Escolha o original primeiro. Percorra as alterações e confira as duas páginas antes de salvar o relatório.",
      limitation:
        "A comparação usa apenas texto selecionável. Imagens, anotações à mão e mudanças no layout ficam de fora.",
      question: "Quebras de linha aparecem como alterações?",
      answer:
        "Os espaços entre as palavras são normalizados. Pontuação, letras maiúsculas e números diferentes continuam aparecendo.",
    },
    markdown: {
      shortTitle: "PDF para Markdown",
      title: "Converter PDF em Markdown com OCR e tabelas",
      description:
        "Converta um PDF ou uma digitalização em Markdown. Revise tabelas, copie trechos para o ChatGPT ou Claude ou salve uma nota .md com links para o Obsidian.",
      useCase:
        "Uma apostila para concurso repete o nome do cursinho em cada página. Oculte os cabeçalhos repetidos e confira os tópicos antes de levar o resumo para o Obsidian.",
      action:
        "Para digitalizações, ative o OCR e escolha o idioma do documento. Selecione o formato e confira as células antes de editar.",
      limitation:
        "O OCR pode confundir números e colunas. Confira o original. Imagens e equações não são reconstruídas.",
      question: "Como os títulos são identificados?",
      answer:
        "Letras maiores que as do corpo do texto sugerem um título. Adicione ou remova sinais de # para corrigir o nível.",
    },
  },
  id: {
    blank: {
      shortTitle: "Hapus halaman kosong",
      title: "Hapus halaman kosong dari PDF hasil pindai",
      description:
        "Temukan sisi belakang yang kosong pada hasil pindai bolak-balik. Periksa tanda samar sebelum menyimpan salinan PDF yang sudah dirapikan.",
      useCase:
        "Berkas lamaran kerja berisi ijazah satu sisi dan transkrip bolak-balik. Perbesar bagian belakang ijazah untuk memastikan cap legalisasi yang tipis tetap tersimpan.",
      action:
        "Pilih halaman kosong yang terdeteksi, periksa nomornya, lalu konfirmasikan penghapusan.",
      limitation:
        "Debu, bayangan tepi kertas, dan tinta tipis dapat memengaruhi deteksi. Simpan dokumen asli.",
      question: "Apakah halaman yang hampir kosong langsung terhapus?",
      answer:
        "Goresan kecil bisa memicu tanda untuk diperiksa. Saat berkas dibuka belum ada halaman yang dipilih. Anda menentukan halaman yang dihapus.",
    },
    resize: {
      shortTitle: "Samakan ukuran PDF",
      title: "Samakan ukuran semua halaman PDF menjadi A4",
      description:
        "Ubah halaman campuran menjadi A4, Letter, atau ukuran halaman pertama tanpa mengubah proporsi. Atur margin dan lihat pratinjau cetak.",
      useCase:
        "Lampiran surat dari kantor kelurahan dipindai dari kertas F4 yang lebih panjang daripada formulir A4. Periksa bagian tanda tangan setelah seluruh halaman dipaskan ke A4.",
      action:
        "Pilih ukuran kertas, atur margin dalam milimeter, lalu bandingkan pratinjau dengan halaman asli.",
      limitation:
        "Salinan ini untuk dicetak. Halaman beranotasi menjadi gambar. Kolom interaktif, tautan, dan tanda tangan digital bisa hilang.",
      question: "Apakah ukuran berkas dalam MB ikut mengecil?",
      answer:
        "Yang berubah adalah dimensi kertas. Jika portal membatasi ukuran unggahan, kompres salinan setelah memeriksa tata letaknya.",
    },
    label: {
      shortTitle: "Potong label pengiriman",
      title: "Potong resi dari PDF atau tangkapan layar",
      description:
        "Buka PDF A4, PNG, JPG, atau WebP. Periksa bingkai otomatis dan simpan label untuk printer termal ukuran 100 × 150 mm, 4 × 6 inci, atau A6.",
      useCase:
        "Hasil cetak pesanan Shopee memuat resi dan daftar barang dalam satu lembar. Sisakan ruang putih di sekeliling kode batang dan simpan daftar barang untuk pengepakan.",
      action:
        "Periksa bingkai dan arah label. Jika ada beberapa label yang terdeteksi, pilih satu atau cetak masing-masing di halaman terpisah.",
      limitation:
        "Alat ini mencari kode batang, pola QR, garis lipatan, dan tepi halaman. Ada label yang mungkin terlewat atau kode yang salah dikelompokkan. Periksa hasil potongan sebelum mencetak.",
      question: "Apakah A6 sama dengan 10 × 15 cm?",
      answer:
        "A6 berukuran 105 × 148 mm. Untuk gulungan 10 × 15 cm, pilih 100 × 150 mm juga di pengaturan printer.",
      screenQuestion: "Bisakah saya memakai tangkapan layar ponsel?",
      screenAnswer:
        "Bisa. Sertakan seluruh label dan ruang putih di sekeliling kode batang. PDF asli biasanya menghasilkan cetakan yang lebih tajam.",
    },
    compare: {
      shortTitle: "Bandingkan PDF",
      title: "Bandingkan dua PDF secara berdampingan",
      description:
        "Bandingkan dua file PDF online. Langsung buka baris yang disorot, periksa perubahan kata dan angka, lalu unduh laporan HTML atau TXT.",
      useCase:
        "Pemasok mengirim revisi penawaran dalam rupiah. Periksa perubahan ongkir antarpulau dan apakah harga satuan masih termasuk biaya kemasan.",
      action:
        "Pilih dokumen asli terlebih dahulu. Telusuri perubahan dan periksa kedua halaman sebelum menyimpan laporan.",
      limitation:
        "Hanya teks yang dapat dipilih yang dibandingkan. Gambar, catatan tangan, dan tata letak tidak diperiksa.",
      question: "Apakah pindah baris dihitung sebagai perubahan?",
      answer:
        "Spasi antar kata diseragamkan. Perbedaan huruf kapital, tanda baca, dan angka tetap ditampilkan.",
    },
    markdown: {
      shortTitle: "PDF ke Markdown",
      title: "Ubah PDF ke Markdown dengan OCR dan tabel",
      description:
        "Ubah PDF atau hasil pindai ke Markdown. Periksa tabel, salin bagian untuk ChatGPT atau Claude, atau simpan catatan .md dengan tautan untuk Obsidian.",
      useCase:
        "Modul kuliah mengulang nama program studi di atas setiap halaman. Sembunyikan baris berulang dan periksa urutan langkah praktikum sebelum menyalin ke catatan.",
      action:
        "Untuk hasil pindai, aktifkan OCR dan pilih bahasa dokumen. Pilih format dan periksa sel tabel sebelum menyunting teks.",
      limitation:
        "OCR bisa salah membaca angka dan kolom. Cocokkan dengan dokumen asli. Gambar dan persamaan tidak dibuat ulang.",
      question: "Bagaimana judul dikenali?",
      answer:
        "Huruf yang lebih besar dari teks utama dianggap sebagai calon judul. Sesuaikan tingkatnya dengan menambah atau mengurangi tanda #.",
    },
  },
  tr: {
    blank: {
      shortTitle: "Boş sayfaları sil",
      title: "Taranmış PDF dosyasından boş sayfaları silin",
      description:
        "Çift taraflı taramada boş kalan arka yüzleri bulun. Silik izleri kontrol edin ve seçtiğiniz sayfaları çıkartarak yeni bir PDF kaydedin.",
      useCase:
        "İşe giriş dosyasında tek yüzlü diploma ile çift taraflı not dökümü bir arada olabilir. Arka yüzdeki silik onay mührünü atlamamak için önizlemeyi büyütün.",
      action:
        "Boş olarak algılanan sayfaları seçin, sayfa numaralarını inceleyin ve silme işlemini onaylayın.",
      limitation:
        "Toz, kenar gölgesi ve silik mürekkep sonucu etkileyebilir. Asıl belgeyi saklayın.",
      question: "Neredeyse boş bir sayfa kendiliğinden silinir mi?",
      answer:
        "Küçük izler için kontrol uyarısı çıkabilir. Dosya açıldığında hiçbir sayfa seçili değildir. Silinecek sayfaları siz onaylarsınız.",
    },
    resize: {
      shortTitle: "PDF sayfa boyutunu değiştir",
      title: "PDF sayfalarını aynı boyuta ve A4’e getirin",
      description:
        "Farklı boyuttaki sayfaları oranlarını koruyarak A4 veya Letter kâğıda sığdırın. Kenar boşluklarını ve baskı önizlemesini kontrol edin.",
      useCase:
        "Yurt dışından gelen Letter boyutundaki transkripti A4 denklik başvurusuna eklerken en alttaki ders satırının ve kaşenin okunabildiğini kontrol edin.",
      action:
        "Kâğıt boyutunu seçin, kenar boşluğunu milimetre olarak ayarlayın ve önizlemeyi aslıyla karşılaştırın.",
      limitation:
        "Baskı kopyasında açıklama içeren sayfalar resme dönüşür. Etkileşimli alanlar, bağlantılar ve dijital imzalar kaybolabilir.",
      question: "Dosya boyutu da küçülür mü?",
      answer:
        "Bu ayar kâğıt ölçüsünü değiştirir. Yükleme sınırı MB cinsindense düzenlenen kopyayı ayrıca sıkıştırabilirsiniz.",
    },
    label: {
      shortTitle: "Kargo etiketi kırp",
      title: "PDF veya ekran görüntüsünden kargo etiketi kırpın",
      description:
        "A4 PDF, PNG, JPG veya WebP açın. Otomatik seçimi kontrol edin ve etiketi 100 × 150 mm, 4 × 6 inç veya A6 olarak kaydedin.",
      useCase:
        "Trendyol sipariş çıktısında ürün listesiyle kargo barkodu aynı sayfadaysa listeyi paketleme için saklayın. Barkodun çevresinde beyaz pay bırakın.",
      action:
        "Çerçeveyi ve yönü kontrol edin. Birden fazla etiket algılanırsa birini seçin veya her birini ayrı bir sayfaya yazdırın.",
      limitation:
        "Araç barkodları, QR desenlerini, katlama çizgilerini ve sayfa kenarlarını arar. Bazı etiketleri atlayabilir veya kodları yanlış gruplandırabilir. Yazdırmadan önce her kesiti kontrol edin.",
      question: "A6 ile 10 × 15 cm aynı mı?",
      answer:
        "A6 ölçüsü 105 × 148 mm’dir. Rulo 10 × 15 cm ise yazıcı ayarlarında da 100 × 150 mm seçin.",
      screenQuestion: "Telefonumun ekran görüntüsünü kullanabilir miyim?",
      screenAnswer:
        "Evet. Etiketin tamamını ve her barkodun çevresindeki beyaz alanı koruyun. Orijinal PDF ile genellikle daha net baskı alırsınız.",
    },
    compare: {
      shortTitle: "PDF karşılaştır",
      title: "İki PDF dosyasını yan yana karşılaştırın",
      description:
        "İki PDF dosyasını çevrimiçi karşılaştırın. Vurgulanan satırlara gidin, değişen kelime ve tutarları inceleyin. Raporu HTML veya TXT olarak indirin.",
      useCase:
        "Tedarikçiniz yeni bir fiyat teklifi gönderdi. TL cinsinden birim fiyatın yanında KDV dahil ifadesinin ve teslim süresinin değişip değişmediğine bakın.",
      action:
        "Önce özgün dosyayı seçin. Değişiklikleri sırayla inceleyin ve raporu kaydetmeden önce her iki sayfayı da kontrol edin.",
      limitation:
        "Yalnızca seçilebilir metin karşılaştırılır. Görseller, el yazısı ve sayfa düzeni kapsam dışındadır.",
      question: "Satır sonları fark olarak görünür mü?",
      answer:
        "Kelimeler arasındaki boşluklar eşitlenir. Büyük harfler, noktalama işaretleri ve sayılar dikkate alınır.",
    },
    markdown: {
      shortTitle: "PDF’den Markdown’a",
      title: "OCR ve tablo desteğiyle PDF’yi Markdown’a çevirin",
      description:
        "PDF veya taramayı Markdown’a çevirin. Tabloları kontrol edin, ChatGPT veya Claude için bölümleri kopyalayın ya da Obsidian için bağlantılı bir .md notu kaydedin.",
      useCase:
        "Açıköğretim ders notlarının her sayfasında aynı ünite adı var. Tekrarlanan üst bilgileri gizleyin ve çalışma notlarına taşımadan önce konu sırasını kontrol edin.",
      action:
        "Taramalarda OCR’ı açıp belge dilini seçin. Çıktı biçimini seçin ve düzenlemeden önce tablo hücrelerini kontrol edin.",
      limitation:
        "OCR sayıları ve sütunları karıştırabilir. Asıl belgeyle karşılaştırın. Görseller ve denklemler yeniden oluşturulmaz.",
      question: "Başlıklar nasıl bulunur?",
      answer:
        "Gövde metninden daha büyük yazılar başlık olarak yorumlanabilir. Düzeyi # işareti ekleyip çıkararak ayarlayın.",
    },
  },
  pl: {
    blank: {
      shortTitle: "Usuń puste strony",
      title: "Usuń puste strony z zeskanowanego pliku PDF",
      description:
        "Znajdź puste odwroty po skanowaniu dwustronnym. Sprawdź blade ślady i zapisz kopię PDF bez wybranych stron.",
      useCase:
        "W dokumentach do rozliczenia PIT są jednostronne rachunki i dwustronne załączniki. Powiększ odwrotną stronę rachunku, żeby sprawdzić, czy nie ma na niej bladej pieczątki.",
      action:
        "Zaznacz wykryte puste strony, sprawdź ich numery i potwierdź usunięcie.",
      limitation:
        "Kurz, cienie przy krawędzi i jasny tusz mogą wpływać na wynik. Zachowaj oryginał.",
      question: "Czy prawie pusta strona zniknie automatycznie?",
      answer:
        "Drobny ślad może spowodować oznaczenie strony do sprawdzenia. Na początku nic nie jest zaznaczone. To Ty potwierdzasz usunięcie.",
    },
    resize: {
      shortTitle: "Zmień format stron PDF",
      title: "Dopasuj wszystkie strony PDF do formatu A4",
      description:
        "Dopasuj różne strony PDF do A4, Letter lub wymiarów pierwszej strony. Ustaw margines i sprawdź proporcje na podglądzie wydruku.",
      useCase:
        "Do wniosku na uczelnię dołączasz zagraniczny wykaz ocen w formacie Letter. Po dopasowaniu do A4 sprawdź ostatni wiersz i miejsce na wpięcie do segregatora.",
      action:
        "Wybierz format papieru, ustaw margines w milimetrach i porównaj podgląd z oryginałem.",
      limitation:
        "Kopia służy do druku. Strony z adnotacjami stają się obrazami. Aktywne pola, linki i podpisy cyfrowe mogą zostać utracone.",
      question: "Czy plik będzie zajmował mniej MB?",
      answer:
        "Zmieniają się wymiary papieru. Jeśli formularz ma limit w MB, po sprawdzeniu układu możesz skompresować kopię.",
    },
    label: {
      shortTitle: "Przytnij etykietę",
      title: "Wytnij etykietę z PDF lub zrzutu ekranu",
      description:
        "Otwórz PDF A4, PNG, JPG lub WebP. Sprawdź automatycznie wybrany obszar i zapisz etykietę na papier 100 × 150 mm, 4 × 6 cali lub A6.",
      useCase:
        "Na wydruku z Allegro etykiecie InPost towarzyszą dane zamówienia. Zachowaj je do pakowania, a wokół kodu kreskowego zostaw biały margines.",
      action:
        "Sprawdź ramkę i orientację. Jeśli narzędzie wykryje kilka etykiet, wybierz jedną lub wydrukuj każdą na osobnej stronie.",
      limitation:
        "Narzędzie szuka kodów kreskowych, wzorów QR, linii zgięcia i krawędzi stron. Może pominąć etykietę lub błędnie połączyć kody. Sprawdź każdy wycinek przed wydrukiem.",
      question: "Czy A6 to dokładnie 10 × 15 cm?",
      answer:
        "A6 ma wymiary 105 × 148 mm. Do rolki 10 × 15 cm wybierz 100 × 150 mm również w sterowniku drukarki.",
      screenQuestion: "Czy mogę użyć zrzutu ekranu z telefonu?",
      screenAnswer:
        "Tak. Zachowaj całą etykietę i białe marginesy wokół kodów kreskowych. Oryginalny PDF zwykle zapewnia ostrzejszy wydruk.",
    },
    compare: {
      shortTitle: "Porównaj PDF",
      title: "Porównaj dwa pliki PDF obok siebie",
      description:
        "Porównaj pliki PDF online. Przejdź do wyróżnionych wierszy, sprawdź zmienione słowa i kwoty, a następnie pobierz raport HTML lub TXT.",
      useCase:
        "W nowym kosztorysie remontu zmieniła się cena brutto w złotych. Sprawdź stawkę za metr i zobacz, czy nadal uwzględniono wywóz gruzu.",
      action:
        "Najpierw wybierz oryginał. Przejrzyj kolejne zmiany i sprawdź obie strony przed zapisaniem raportu.",
      limitation:
        "Porównanie obejmuje tekst, który można zaznaczyć. Pomija obrazy, odręczne uwagi i układ graficzny.",
      question: "Czy zmiana wiersza jest różnicą?",
      answer:
        "Odstępy między słowami są ujednolicane. Wielkość liter, interpunkcja i liczby mają znaczenie.",
    },
    markdown: {
      shortTitle: "PDF na Markdown",
      title: "Konwertuj PDF na Markdown z OCR i tabelami",
      description:
        "Zamień PDF lub skan na Markdown. Sprawdź tabele, skopiuj fragmenty do ChatGPT lub Claude albo zapisz notatkę .md z odnośnikami do programu Obsidian.",
      useCase:
        "W skrypcie z politechniki na każdej stronie powtarza się nazwa wydziału. Ukryj stałe nagłówki i sprawdź kolejność ćwiczeń przed wklejeniem do notatek.",
      action:
        "W przypadku skanu włącz OCR i wybierz język dokumentu. Wybierz format i sprawdź komórki tabeli przed edycją.",
      limitation:
        "OCR może pomylić cyfry i kolumny. Porównaj je z oryginałem. Obrazy i równania nie są odtwarzane.",
      question: "Jak narzędzie rozpoznaje nagłówki?",
      answer:
        "Większa czcionka niż w tekście głównym sugeruje nagłówek. Zmień jego poziom, dodając lub usuwając znaki #.",
    },
  },
  hi: {
    blank: {
      shortTitle: "खाली पन्ने हटाएँ",
      title: "स्कैन की गई PDF से खाली पन्ने हटाएँ",
      description:
        "दोनों तरफ़ स्कैन करने पर आए खाली पन्ने खोजें। हल्के निशान जाँचें और चुने हुए पन्ने हटाकर PDF की नई कॉपी बनाएँ।",
      useCase:
        "कॉलेज के दाखिले के लिए अंकतालिका और एक तरफ़ छपे प्रमाणपत्र साथ स्कैन किए हैं। पीछे लगी हल्की मुहर बचाने के लिए पन्ना बड़ा करके देखें।",
      action:
        "खाली पाए गए पन्ने चुनें, उनके नंबर जाँचें और हटाने की पुष्टि करें।",
      limitation:
        "धूल, किनारे की छाया और हल्की स्याही पहचान पर असर डाल सकते हैं। मूल फ़ाइल सँभालकर रखें।",
      question: "क्या लगभग खाली पन्ना अपने आप हट जाएगा?",
      answer:
        "हल्का निशान मिलने पर पन्ना जाँच के लिए दिख सकता है। शुरुआत में कोई पन्ना चुना नहीं होता। हटाने से पहले आप पुष्टि करते हैं।",
    },
    resize: {
      shortTitle: "PDF का पेज साइज़ बदलें",
      title: "PDF के सभी पन्ने एक ही A4 आकार में करें",
      description:
        "अलग-अलग आकार के पन्नों को अनुपात बनाए रखते हुए A4 या Letter में ढालें। मार्जिन बदलें और प्रिंट से पहले नतीजा देखें।",
      useCase:
        "छात्रवृत्ति के आवेदन में मोबाइल से स्कैन की गई फ़ीस रसीद और A4 फ़ॉर्म साथ हैं। दोनों को A4 में ढालकर देख लें कि रसीद की आखिरी रकम साफ़ दिख रही है।",
      action:
        "कागज़ का आकार चुनें, मिलीमीटर में मार्जिन तय करें और मूल पन्ने से मिलाएँ।",
      limitation:
        "यह कॉपी प्रिंट के लिए है। टिप्पणियों वाले पन्ने चित्र बन जाते हैं। फ़ॉर्म के सक्रिय खाने, लिंक और डिजिटल हस्ताक्षर खो सकते हैं।",
      question: "क्या PDF का साइज़ KB में घटेगा?",
      answer:
        "यहाँ कागज़ का आकार बदलता है। अगर पोर्टल पर सीमा KB या MB में है तो तैयार कॉपी को अलग से कंप्रेस करें।",
    },
    label: {
      shortTitle: "शिपिंग लेबल काटें",
      title: "PDF या स्क्रीनशॉट से शिपिंग लेबल काटें",
      description:
        "A4 PDF, PNG, JPG या WebP खोलें। चुना गया लेबल जाँचें और 4 × 6 इंच, 100 × 150 मिमी या A6 में प्रिंट के लिए सहेजें।",
      useCase:
        "Meesho के ऑर्डर में एक ही शीट पर लेबल और इनवॉइस हैं। इनवॉइस अलग रखें और बारकोड के चारों तरफ़ सफ़ेद जगह छोड़कर लेबल चुनें।",
      action:
        "फ़्रेम और दिशा जाँचें। कई लेबल मिलने पर कोई एक चुनें या हर लेबल अलग पेज पर प्रिंट करें।",
      limitation:
        "यह टूल बारकोड, QR पैटर्न, मोड़ की रेखाएँ और पेज के किनारे ढूँढता है। कोई लेबल छूट सकता है या अलग-अलग लेबल के कोड एक साथ चुने जा सकते हैं। प्रिंट करने से पहले हर कटाव जाँचें।",
      question: "क्या 4 × 6 इंच और 100 × 150 मिमी बराबर हैं?",
      answer:
        "4 × 6 इंच का माप 101.6 × 152.4 मिमी है। प्रिंटर की सेटिंग में भी अपने रोल का सही आकार चुनें।",
      screenQuestion: "क्या मैं मोबाइल का स्क्रीनशॉट इस्तेमाल कर सकता हूँ?",
      screenAnswer:
        "हाँ। पूरा लेबल और हर बारकोड के चारों तरफ़ सफ़ेद जगह रखें। मूल PDF से अक्सर ज़्यादा साफ़ प्रिंट मिलता है।",
    },
    compare: {
      shortTitle: "दो PDF की तुलना करें",
      title: "दो PDF फ़ाइलों की साथ-साथ तुलना करें",
      description:
        "दो PDF की ऑनलाइन तुलना करें। हाइलाइट की गई पंक्तियों पर जाएँ, बदले हुए शब्द और रकम जाँचें और HTML या TXT रिपोर्ट डाउनलोड करें।",
      useCase:
        "सप्लायर ने नया कोटेशन भेजा है। रुपये में यूनिट की कीमत के साथ यह भी जाँचें कि GST और डिलीवरी का खर्च पहले की तरह शामिल हैं या नहीं।",
      action:
        "पहले मूल फ़ाइल चुनें। हर बदलाव को देखें और रिपोर्ट सहेजने से पहले दोनों पेज जाँचें।",
      limitation:
        "केवल चुने जा सकने वाले टेक्स्ट की तुलना होती है। चित्र, हाथ से लिखे नोट और पेज की बनावट इसमें शामिल नहीं हैं।",
      question: "क्या लाइन बदलने पर भी अंतर दिखेगा?",
      answer:
        "शब्दों के बीच की खाली जगह एक जैसी मानी जाती है। अंकों, विराम चिह्नों और अंग्रेज़ी के बड़े या छोटे अक्षरों का अंतर दिखता है।",
    },
    markdown: {
      shortTitle: "PDF से Markdown",
      title: "OCR और तालिकाओं के साथ PDF को Markdown में बदलें",
      description:
        "PDF या स्कैन को Markdown में बदलें। तालिकाएँ जाँचें, ChatGPT या Claude के लिए अंश कॉपी करें या Obsidian के लिए लिंक वाला .md नोट सहेजें।",
      useCase:
        "UPSC की तैयारी के नोट्स में हर पन्ने पर कोचिंग संस्थान का नाम है। बार-बार आने वाला शीर्षक छिपाकर विषयों और बिंदुओं का क्रम जाँचें।",
      action:
        "स्कैन के लिए OCR चालू करके दस्तावेज़ की भाषा चुनें। आउटपुट फ़ॉर्मैट चुनें और बदलाव से पहले तालिका के सेल जाँचें।",
      limitation:
        "OCR अंक और कॉलम गलत पढ़ सकता है। मूल दस्तावेज़ से मिलान करें। चित्र और समीकरण दोबारा नहीं बनाए जाते।",
      question: "शीर्षक की पहचान कैसे होती है?",
      answer:
        "सामान्य टेक्स्ट से बड़े अक्षर शीर्षक का संकेत देते हैं। स्तर बदलने के लिए # चिह्न जोड़ें या हटाएँ।",
    },
  },
} satisfies Record<SupportedLocale, Record<Task, Copy>>;
