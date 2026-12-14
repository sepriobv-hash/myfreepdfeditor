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
      title: "Compare two PDF files for text changes",
      description:
        "Find words and numbers added or removed between two PDF versions. Review changes in context with page references and download a text report.",
      useCase:
        "A contractor sends a revised estimate. Check whether a line item rose from $120 to $145 and whether the delivery window changed too.",
      action:
        "Choose the original first, then the revision. Read the marked passages and save the TXT report.",
      limitation:
        "Only selectable text is compared. Image changes, handwritten notes and layout changes are outside the comparison.",
      question: "Will an extra line break count as a change?",
      answer:
        "Spacing between words is ignored. Spelling, case and punctuation still count. Check column order in the original for complex layouts.",
    },
    markdown: {
      shortTitle: "PDF to Markdown",
      title: "Convert PDF to Markdown (.md)",
      description:
        "Turn selectable PDF text into editable Markdown. Check inferred headings, lists and simple tables, then copy the result or download a .md file.",
      useCase:
        "A campus lab manual repeats the department name on each page. Hide the repeated lines and check the numbered steps before pasting them into a project README.",
      action:
        "Check the heading levels and table separators. Edit the text in the preview before downloading.",
      limitation:
        "Images and equations are not reconstructed. Image-only scans need OCR first.",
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
      title: "Twee pdf’s vergelijken op tekstverschillen",
      description:
        "Vergelijk de tekst van twee pdf-bestanden. Zie welke woorden en bedragen zijn gewijzigd en download de verschillen met paginanummers.",
      useCase:
        "De aannemer stuurt een nieuwe offerte voor je uitbouw. Kijk of de stelpost is verhoogd en of de regel over afvoer van puin nog in de prijs zit.",
      action:
        "Kies eerst de oude en daarna de nieuwe versie. Lees de gemarkeerde verschillen in hun context en bewaar het tekstverslag.",
      limitation:
        "Alleen selecteerbare tekst telt mee. Foto’s, handgeschreven opmerkingen en de opmaak worden overgeslagen.",
      question: "Telt een nieuwe regel als verschil?",
      answer:
        "Witruimte tussen woorden wordt genegeerd. Een extra komma in een bedrag of een andere schrijfwijze valt wel op.",
    },
    markdown: {
      shortTitle: "Pdf naar Markdown",
      title: "Pdf omzetten naar Markdown (.md)",
      description:
        "Maak bewerkbare Markdown van een pdf met selecteerbare tekst. Controleer koppen, lijsten en eenvoudige tabellen en download een md-bestand.",
      useCase:
        "In de notulen van je VvE staat op elke pagina dezelfde adresregel. Verberg de terugkerende kop en controleer de actiepunten voordat je ze in je notities plakt.",
      action:
        "Bekijk de kopniveaus en de kolommen, pas de tekst aan en kopieer of download het resultaat.",
      limitation:
        "Afbeeldingen en formules worden niet gereconstrueerd. Een scan zonder tekstlaag heeft eerst tekstherkenning nodig.",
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
      title: "Zwei PDF-Dateien auf Textänderungen vergleichen",
      description:
        "Geänderte Wörter, Beträge und gestrichene Passagen mit Seitenangaben finden. Den Textvergleich als TXT-Datei herunterladen.",
      useCase:
        "Das neue Handwerkerangebot enthält eine andere Anfahrtspauschale. Prüfe auch, ob die Entsorgung noch unter den enthaltenen Leistungen steht.",
      action:
        "Wähle zuerst die alte und dann die neue Fassung. Lies die markierten Stellen im Zusammenhang und sichere den Bericht.",
      limitation:
        "Nur auswählbarer Text wird verglichen. Bilder, Unterschriften als Grafik und das Layout bleiben außen vor.",
      question: "Wird ein neuer Zeilenumbruch markiert?",
      answer:
        "Abstände zwischen Wörtern werden vereinheitlicht. Großschreibung, Satzzeichen und geänderte Zahlen bleiben sichtbar.",
    },
    markdown: {
      shortTitle: "PDF in Markdown",
      title: "PDF in Markdown umwandeln und als .md speichern",
      description:
        "Auswählbaren PDF-Text mit Überschriften, Listen und einfachen Tabellen als Markdown bearbeiten, kopieren oder als MD-Datei sichern.",
      useCase:
        "Die Sitzungsprotokolle deines Vereins enthalten auf jeder Seite den Vereinsnamen. Blende wiederkehrende Kopfzeilen aus und prüfe die Nummern der Beschlüsse fürs Vereinswiki.",
      action:
        "Prüfe die Gliederung und die Tabellenspalten im Textfeld. Korrigiere das Ergebnis vor dem Download.",
      limitation:
        "Bilder und Formeln werden nicht rekonstruiert. Reine Bildscans brauchen zuerst eine Texterkennung.",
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
      title: "Comparer deux fichiers PDF et repérer les différences",
      description:
        "Retrouvez les ajouts, suppressions et changements de montant dans deux PDF. Téléchargez un rapport texte avec les numéros de page.",
      useCase:
        "Sur un devis de rénovation, le total TTC change après une révision. Retrouvez la ligne concernée et vérifiez si la dépose est toujours comprise.",
      action:
        "Ouvrez d’abord le devis initial puis la nouvelle version. Relisez les passages signalés et enregistrez le rapport TXT.",
      limitation:
        "La comparaison porte sur le texte sélectionnable. Images, annotations manuscrites et mise en page sont exclues.",
      question: "Un retour à la ligne crée-t-il une différence ?",
      answer:
        "Les espaces entre les mots sont uniformisés. Les majuscules, la ponctuation et les chiffres restent pris en compte.",
    },
    markdown: {
      shortTitle: "PDF en Markdown",
      title: "Convertir un PDF en Markdown (.md)",
      description:
        "Transformez le texte sélectionnable en Markdown modifiable. Relisez les titres, listes et tableaux simples puis copiez ou téléchargez le fichier .md.",
      useCase:
        "Le compte rendu du conseil municipal répète le nom de la commune en haut de chaque feuille. Masquez ces lignes et vérifiez les listes avant de publier vos notes.",
      action:
        "Corrigez les niveaux de titre et les colonnes dans la zone de texte avant l’export.",
      limitation:
        "Les images et formules ne sont pas reconstituées. Un scan sans texte nécessite une reconnaissance optique préalable.",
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
      title: "Comparar dos PDF y ver los cambios de texto",
      description:
        "Encuentra palabras y cifras añadidas o eliminadas entre dos versiones. Descarga un informe de diferencias con las páginas de referencia.",
      useCase:
        "En un presupuesto de reforma ha cambiado el importe con IVA. Localiza la partida modificada y comprueba si aún incluye la retirada de escombros.",
      action:
        "Elige primero el original y luego la revisión. Lee los fragmentos marcados y descarga el informe TXT.",
      limitation:
        "Solo se compara el texto seleccionable. Los cambios de diseño, las imágenes y las notas manuscritas quedan fuera.",
      question: "¿Se marcan los saltos de línea?",
      answer:
        "Se unifican los espacios entre palabras. Las mayúsculas, los signos de puntuación y los cambios de cifras sí cuentan.",
    },
    markdown: {
      shortTitle: "PDF a Markdown",
      title: "Convertir un PDF a Markdown (.md)",
      description:
        "Pasa el texto seleccionable de un PDF a Markdown editable. Revisa los títulos, listas y tablas sencillas y copia o descarga el archivo .md.",
      useCase:
        "Tus apuntes de la UNED repiten el nombre de la asignatura en cada página. Oculta las cabeceras repetidas y conserva la numeración de los temas en tus notas.",
      action:
        "Corrige los niveles de título y los separadores de las tablas en el editor antes de descargar.",
      limitation:
        "No se reconstruyen imágenes ni fórmulas. Los escaneos sin capa de texto necesitan OCR previo.",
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
      title: "Confrontare due PDF e trovare le differenze di testo",
      description:
        "Individua parole e importi aggiunti o rimossi tra due versioni di un PDF. Scarica il confronto con i numeri delle pagine.",
      useCase:
        "Nel nuovo preventivo condominiale è aumentato il totale. Verifica se è cambiata la voce del ponteggio e se lo smontaggio è ancora incluso.",
      action:
        "Apri prima il documento originale e poi la revisione. Leggi i passaggi evidenziati e scarica il rapporto TXT.",
      limitation:
        "Si confronta solo il testo selezionabile. Immagini, note scritte a mano e impaginazione sono escluse.",
      question: "Gli a capo contano come modifiche?",
      answer:
        "Gli spazi fra le parole vengono uniformati. Maiuscole, segni di punteggiatura e cifre restano significativi.",
    },
    markdown: {
      shortTitle: "PDF in Markdown",
      title: "Convertire PDF in Markdown (.md)",
      description:
        "Trasforma il testo selezionabile in Markdown modificabile. Controlla titoli, elenchi e tabelle semplici, poi copia o scarica il file .md.",
      useCase:
        "Una dispensa del corso di laurea ripete il nome del docente su ogni foglio. Nascondi le intestazioni ricorrenti e verifica i punti dell’elenco per i tuoi appunti.",
      action:
        "Correggi i livelli dei titoli e le colonne delle tabelle nel riquadro prima di esportare.",
      limitation:
        "Immagini e formule non vengono ricostruite. Le scansioni senza testo richiedono prima il riconoscimento OCR.",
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
      title: "Comparar dois arquivos PDF e ver diferenças no texto",
      description:
        "Identifique alterações em palavras, valores e trechos de duas versões do PDF. Baixe um relatório em texto com as páginas de referência.",
      useCase:
        "O fornecedor mudou o orçamento de R$ 120 para R$ 145. Confira em qual item houve reajuste e se o prazo para pagamento via Pix também mudou.",
      action:
        "Abra o orçamento original e depois a revisão. Leia as alterações destacadas e baixe o relatório TXT.",
      limitation:
        "A comparação usa apenas texto selecionável. Imagens, anotações à mão e mudanças no layout ficam de fora.",
      question: "Quebras de linha aparecem como alterações?",
      answer:
        "Os espaços entre as palavras são normalizados. Pontuação, letras maiúsculas e números diferentes continuam aparecendo.",
    },
    markdown: {
      shortTitle: "PDF para Markdown",
      title: "Converter PDF em Markdown (.md)",
      description:
        "Transforme texto selecionável em Markdown editável. Confira títulos, listas e tabelas simples e copie o resultado ou baixe o arquivo .md.",
      useCase:
        "Uma apostila para concurso repete o nome do cursinho em cada página. Oculte os cabeçalhos repetidos e confira os tópicos antes de levar o resumo para o Obsidian.",
      action:
        "Ajuste os níveis dos títulos e os separadores de coluna no editor antes de exportar.",
      limitation:
        "Imagens e fórmulas não são reconstruídas. Uma digitalização sem camada de texto precisa de OCR primeiro.",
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
      title: "Bandingkan dua PDF untuk melihat perbedaan teks",
      description:
        "Temukan perubahan kata, harga, dan bagian yang dihapus di dua versi PDF. Unduh laporan teks dengan nomor halaman.",
      useCase:
        "Pemasok mengirim revisi penawaran dalam rupiah. Periksa perubahan ongkir antarpulau dan apakah harga satuan masih termasuk biaya kemasan.",
      action:
        "Pilih berkas awal lalu versi revisi. Baca bagian yang ditandai dan simpan laporan TXT.",
      limitation:
        "Hanya teks yang dapat dipilih yang dibandingkan. Gambar, catatan tangan, dan tata letak tidak diperiksa.",
      question: "Apakah pindah baris dihitung sebagai perubahan?",
      answer:
        "Spasi antar kata diseragamkan. Perbedaan huruf kapital, tanda baca, dan angka tetap ditampilkan.",
    },
    markdown: {
      shortTitle: "PDF ke Markdown",
      title: "Ubah PDF ke Markdown (.md)",
      description:
        "Ubah teks PDF yang bisa dipilih menjadi Markdown yang dapat diedit. Periksa judul, daftar, dan tabel sederhana lalu salin atau unduh berkas .md.",
      useCase:
        "Modul kuliah mengulang nama program studi di atas setiap halaman. Sembunyikan baris berulang dan periksa urutan langkah praktikum sebelum menyalin ke catatan.",
      action:
        "Sunting tingkat judul dan pemisah kolom di pratinjau sebelum mengunduh.",
      limitation:
        "Gambar dan rumus tidak dibuat ulang. Hasil pindai tanpa lapisan teks memerlukan OCR terlebih dahulu.",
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
      title: "İki PDF dosyasındaki metin farklarını karşılaştırın",
      description:
        "İki sürüm arasında değişen kelime ve tutarları bulun. Eklenen ve silinen bölümleri sayfa numaralarıyla birlikte TXT olarak indirin.",
      useCase:
        "Tedarikçiniz yeni bir fiyat teklifi gönderdi. TL cinsinden birim fiyatın yanında KDV dahil ifadesinin ve teslim süresinin değişip değişmediğine bakın.",
      action:
        "Önce eski dosyayı, sonra yeni sürümü seçin. İşaretli bölümleri okuyup raporu indirin.",
      limitation:
        "Yalnızca seçilebilir metin karşılaştırılır. Görseller, el yazısı ve sayfa düzeni kapsam dışındadır.",
      question: "Satır sonları fark olarak görünür mü?",
      answer:
        "Kelimeler arasındaki boşluklar eşitlenir. Büyük harfler, noktalama işaretleri ve sayılar dikkate alınır.",
    },
    markdown: {
      shortTitle: "PDF’den Markdown’a",
      title: "PDF dosyasını Markdown’a (.md) dönüştürün",
      description:
        "Seçilebilir metni düzenlenebilir Markdown’a aktarın. Başlıkları, listeleri ve basit tabloları inceleyip sonucu kopyalayın veya .md olarak indirin.",
      useCase:
        "Açıköğretim ders notlarının her sayfasında aynı ünite adı var. Tekrarlanan üst bilgileri gizleyin ve çalışma notlarına taşımadan önce konu sırasını kontrol edin.",
      action:
        "Başlık düzeylerini ve tablo sütunlarını metin alanında düzeltip dosyayı indirin.",
      limitation:
        "Görseller ve formüller yeniden oluşturulmaz. Metin katmanı olmayan taramalarda önce OCR gerekir.",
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
      title: "Porównaj dwa pliki PDF i znajdź różnice w tekście",
      description:
        "Znajdź zmienione słowa, kwoty i usunięte fragmenty w dwóch wersjach PDF. Pobierz raport tekstowy z numerami stron.",
      useCase:
        "W nowym kosztorysie remontu zmieniła się cena brutto w złotych. Sprawdź stawkę za metr i zobacz, czy nadal uwzględniono wywóz gruzu.",
      action:
        "Otwórz najpierw oryginał, a potem nową wersję. Przeczytaj wyróżnione fragmenty i pobierz raport TXT.",
      limitation:
        "Porównanie obejmuje tekst, który można zaznaczyć. Pomija obrazy, odręczne uwagi i układ graficzny.",
      question: "Czy zmiana wiersza jest różnicą?",
      answer:
        "Odstępy między słowami są ujednolicane. Wielkość liter, interpunkcja i liczby mają znaczenie.",
    },
    markdown: {
      shortTitle: "PDF na Markdown",
      title: "Konwertuj PDF na Markdown (.md)",
      description:
        "Zamień zaznaczalny tekst z PDF na edytowalny Markdown. Sprawdź nagłówki, listy i proste tabele, a potem skopiuj treść lub pobierz plik .md.",
      useCase:
        "W skrypcie z politechniki na każdej stronie powtarza się nazwa wydziału. Ukryj stałe nagłówki i sprawdź kolejność ćwiczeń przed wklejeniem do notatek.",
      action:
        "Popraw poziomy nagłówków i separatory kolumn w polu tekstowym przed zapisaniem.",
      limitation:
        "Obrazy i wzory nie są odtwarzane. Skany bez warstwy tekstowej wymagają wcześniejszego użycia OCR.",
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
      title: "दो PDF फ़ाइलों के टेक्स्ट में अंतर खोजें",
      description:
        "दो संस्करणों में बदले शब्द, रकम और हटाई गई पंक्तियाँ खोजें। पेज नंबर के साथ अंतर की टेक्स्ट रिपोर्ट डाउनलोड करें।",
      useCase:
        "सप्लायर ने नया कोटेशन भेजा है। रुपये में यूनिट की कीमत के साथ यह भी जाँचें कि GST और डिलीवरी का खर्च पहले की तरह शामिल हैं या नहीं।",
      action:
        "पहले पुरानी और फिर नई फ़ाइल चुनें। हाइलाइट किए गए अंश पढ़ें और TXT रिपोर्ट सहेजें।",
      limitation:
        "केवल चुने जा सकने वाले टेक्स्ट की तुलना होती है। चित्र, हाथ से लिखे नोट और पेज की बनावट इसमें शामिल नहीं हैं।",
      question: "क्या लाइन बदलने पर भी अंतर दिखेगा?",
      answer:
        "शब्दों के बीच की खाली जगह एक जैसी मानी जाती है। अंकों, विराम चिह्नों और अंग्रेज़ी के बड़े या छोटे अक्षरों का अंतर दिखता है।",
    },
    markdown: {
      shortTitle: "PDF से Markdown",
      title: "PDF को Markdown (.md) में बदलें",
      description:
        "PDF के चुने जा सकने वाले टेक्स्ट को Markdown में बदलें। शीर्षक, सूची और सरल टेबल जाँचें, फिर कॉपी करें या .md फ़ाइल डाउनलोड करें।",
      useCase:
        "UPSC की तैयारी के नोट्स में हर पन्ने पर कोचिंग संस्थान का नाम है। बार-बार आने वाला शीर्षक छिपाकर विषयों और बिंदुओं का क्रम जाँचें।",
      action:
        "डाउनलोड करने से पहले टेक्स्ट बॉक्स में शीर्षक का स्तर और टेबल के कॉलम ठीक करें।",
      limitation:
        "चित्र और गणित के सूत्र दोबारा नहीं बनाए जाते। केवल चित्र वाले स्कैन के लिए पहले OCR चलाएँ।",
      question: "शीर्षक की पहचान कैसे होती है?",
      answer:
        "सामान्य टेक्स्ट से बड़े अक्षर शीर्षक का संकेत देते हैं। स्तर बदलने के लिए # चिह्न जोड़ें या हटाएँ।",
    },
  },
} satisfies Record<SupportedLocale, Record<Task, Copy>>;
