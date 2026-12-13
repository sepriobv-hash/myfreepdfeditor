import type { SupportedLocale } from "./i18n";

/**
 * Human-written, task-specific guidance for pages that already appear in
 * Search Console. Avoid generic keyword-filled paragraphs: each guide must
 * describe the actual workflow, limits, and adjacent tools accurately.
 */
export type ToolGuide = {
  heading: string;
  paragraphs: string[];
  exampleHeading: string;
  example: string;
  tipsHeading: string;
  tips: string[];
  relatedHeading: string;
  links: { slug: string; label: string; description: string }[];
};

const guides: Partial<Record<SupportedLocale, Record<string, ToolGuide>>> = {
  "en": {
    "split-pdf": {
      heading: "How to split a PDF into multiple files",
      paragraphs: [
        "For one receipt per page, leave the selection empty and choose One PDF per page. For two-page invoices, choose Fixed number of pages and enter 2. If the documents have different lengths, choose Custom ranges.",
        "With custom ranges, each comma starts another file. If you need pages from different parts of a document together in a single PDF, use Extract PDF Pages instead."
      ],
      exampleHeading: "Separate a cover sheet and two reports",
      example: "On the five-page sample, enter 1,2-3,4-5 in Custom ranges. The ZIP contains the cover sheet, a two-page report and a second two-page report. Enter just 2-3 to download that report directly as one PDF.",
      tipsHeading: "Check the page boundaries",
      tips: [
        "Use the page position in the file. A printed page number may skip the cover.",
        "Each page can appear once. Change 1-3,3-5 to 1-3,4-5 to avoid repeating page 3.",
        "For every other page, choose Odd pages or Even pages in the one-page mode."
      ],
      relatedHeading: "Other ways to organize pages",
      links: [
        { slug: "extract-pdf-pages", label: "Extract PDF pages", description: "Save selected pages together as one PDF." },
        { slug: "merge-pdf", label: "Merge PDF files", description: "Combine parts from different PDFs." },
        { slug: "reorder-pdf-pages", label: "Reorder PDF pages", description: "Move individual pages and keep a single document." }
      ]
    },
    "merge-pdf": {
      heading: "How to combine parts of several PDFs",
      paragraphs: [
        "Each file has its own page selection. Page numbering starts at 1 for each file. A blank selection includes that entire document.",
        "Drag a file or move it with the arrows. Sorting by file name puts chapter 2 before chapter 10. Check the sequence and the total page count before merging."
      ],
      exampleHeading: "Combine a cover and an appendix",
      example: "Try the two sample PDFs. Keep only page 1 of the two-page checklist and enter 2-4 for the five-page file. The result is a four-page PDF. Clear both fields to include all seven pages.",
      tipsHeading: "Before sharing",
      tips: [
        "Unlock password-protected inputs in a trusted PDF reader before selecting them.",
        "For completed forms, consider flattening a copy first and check the values after merging.",
        "If you need to alternate pages from different files, reorder the combined document after merging."
      ],
      relatedHeading: "Prepare or finish the document",
      links: [
        { slug: "flatten-pdf-form", label: "Flatten form fields", description: "Fix completed fields onto the page before combining copies." },
        { slug: "reorder-pdf-pages", label: "Reorder pages", description: "Move individual pages in the combined file." },
        { slug: "compress-pdf", label: "Compress the merged PDF", description: "Try a smaller file for email or an upload limit." },
        { slug: "split-pdf", label: "Split a PDF", description: "Save separate reports from the combined file." }
      ]
    },
    "extract-pdf-pages": {
      heading: "Save selected pages together in one PDF",
      paragraphs: [
        "Use the thumbnail picker to identify pages by their contents. The number under each thumbnail is its position in the file. A cover or introduction can make the printed numbers different.",
        "Enter the order you want in the finished document. Consecutive pages can be written as a range. You can combine a range with a single page."
      ],
      exampleHeading: "Put a summary before its source pages",
      example: "On the five-page sample, enter 5,1-2. The exported PDF starts with page 5 and continues with pages 1 and 2. Check the three pages in the downloaded file before sharing.",
      tipsHeading: "Choose the right output",
      tips: [
        "Odd pages keeps 1, 3 and 5 together in the sample.",
        "To create a separate PDF for each page, use Split PDF.",
        "To include a page twice, duplicate it in the editor after extraction."
      ],
      relatedHeading: "More page tools",
      links: [
        { slug: "split-pdf", label: "Split PDF", description: "Create separate PDFs from one document." },
        { slug: "duplicate-pdf-pages", label: "Duplicate PDF pages", description: "Repeat a page in the same file." },
        { slug: "merge-pdf", label: "Merge PDF", description: "Add a selection from another document." },
        { slug: "reorder-pdf-pages", label: "Reorder PDF pages", description: "Move individual pages into place." },
        { slug: "compress-pdf", label: "Compress PDF", description: "Reduce the size of the selected pages." }
      ]
    },
    "pdf-to-text": {
      heading: "Select text or recognize a scan?",
      paragraphs: [
        "Try selecting a word in your PDF reader. If you can select the words you need, extract the text directly. If a whole page behaves like a single picture, enable OCR and choose the language printed on the page.",
        "A digital page number or header can make a scanned page count as selectable. Use the dedicated scanned PDF tool when the same page contains both a text layer and an image of the words you need."
      ],
      exampleHeading: "Keep page references for a quotation",
      example: "Use the five-page sample and enter 5,1-2. Include original page numbers and create the file. The first label is page 5, followed by pages 1 and 2. These are positions in the PDF, independent of printed page numbers.",
      tipsHeading: "Check the text before reusing it",
      tips: [
        "Open Compare with PDF and pick a page. Correct the text in the box. Both TXT and Word use your corrections and line breaks. Neither recreates the page layout.",
        "For OCR on a larger document, extract up to 20 pages into a smaller PDF first.",
        "Compare names, dates and amounts with the page image, especially in faint scans."
      ],
      relatedHeading: "Choose a different output",
      links: [
        { slug: "scanned-pdf-to-text", label: "Read a scanned PDF", description: "Run recognition on entire page images." },
        { slug: "ocr-pdf", label: "Make a PDF searchable", description: "Keep the page images with a searchable layer." },
        { slug: "pdf-to-word", label: "Convert PDF to Word", description: "Rebuild digital text or keep page images in Word." },
        { slug: "extract-pdf-pages", label: "Extract PDF pages", description: "Prepare a smaller selection for OCR." }
      ]
    },
  },
  "pt-BR": {
    "pdf-to-text": {
      heading: "Como extrair texto de um PDF com páginas digitalizadas",
      paragraphs: [
        "Faça um teste na página que deseja copiar. Se conseguir selecionar uma palavra no leitor de PDF, comece com a extração normal. Para páginas que são imagens, ative o OCR e escolha Português, mesmo que a interface esteja em outro idioma.",
        "O reconhecimento automático desta ferramenta só lê páginas inteiras sem texto selecionável. Uma página com um número de rodapé digital e uma foto de um recibo pode parecer preenchida. Nesse caso, abra Extrair texto de PDF digitalizado e selecione a página do recibo."
      ],
      exampleHeading: "Um contrato e um recibo no mesmo PDF",
      example: "Em um contrato de quatro páginas, as três primeiras têm texto selecionável e a última é uma foto. Com o OCR ativado, as três primeiras mantêm o texto original. Apenas a quarta passa pelo reconhecimento. Confira valores e datas na foto antes de usar a transcrição.",
      tipsHeading: "Quando escolher TXT, DOCX ou PDF",
      tips: [
        "TXT serve para copiar o conteúdo sem a diagramação. Revise a ordem das colunas em tabelas.",
        "Clique em Comparar com o PDF e escolha a página do recibo. Corrija o valor no campo de texto. O botão Word salva a transcrição corrigida em DOCX, sem a diagramação do recibo.",
        "Se o arquivo tiver mais de 20 páginas, extraia primeiro um grupo de até 20 para usar o OCR."
      ],
      relatedHeading: "Escolha o formato de que precisa",
      links: [
        { slug: "scanned-pdf-to-text", label: "Extrair texto de PDF digitalizado", description: "Reconhecer a imagem inteira mesmo se a página já tiver um rodapé digital." },
        { slug: "ocr-pdf", label: "Criar um PDF pesquisável", description: "Manter as imagens das páginas e pesquisar palavras." },
        { slug: "pdf-to-word", label: "Converter PDF em Word", description: "Reaproveitar parágrafos em um documento DOCX editável." },
        { slug: "extract-pdf-pages", label: "Extrair páginas de PDF", description: "Preparar um arquivo menor para usar o OCR." }
      ]
    },
    "split-pdf": {
      heading: "Como dividir um PDF em arquivos de uma página",
      paragraphs: [
        "Abra o PDF no navegador. Escolha Um PDF por página e, em Páginas a processar, digite os números das páginas que você quer separar. Use vírgulas para páginas avulsas e hífen para um intervalo. Deixe o campo em branco para dividir o documento inteiro.",
        "Clique em Criar arquivo e depois em Baixar arquivo. Se você selecionar várias páginas, extraia o ZIP para abrir os PDFs individuais. Para reunir páginas selecionadas em um único PDF, use a ferramenta de extração."
      ],
      exampleHeading: "Exemplo prático com recibos digitalizados",
      example: "Você tem cinco recibos digitalizados em um único PDF, um por página. Digite 2-4 para baixar um ZIP com três PDFs, um para cada recibo selecionado.",
      tipsHeading: "Limites e seleção de páginas",
      tips: [
        "O arquivo de origem pode ter até 100 páginas e 100 MB.",
        "Para separar o documento a cada duas páginas, use Número fixo de páginas e digite 2. Para criar dois arquivos com tamanhos diferentes, use Intervalos personalizados e digite 1-2,3-5."
      ],
      relatedHeading: "Outras formas de trabalhar com as páginas",
      links: [
        { slug: "extract-pdf-pages", label: "Extrair páginas de PDF", description: "Salvar as páginas escolhidas juntas em um novo PDF." },
        { slug: "reorder-pdf-pages", label: "Organizar páginas de PDF", description: "Alterar a sequência das páginas do documento." },
        { slug: "merge-pdf", label: "Juntar PDF", description: "Combinar vários arquivos PDF em um só." }
      ]
    },
    "reorder-pdf-pages": {
      heading: "Como mudar a ordem das páginas de um PDF",
      paragraphs: [
        "Abra o PDF e encontre a página que deseja mover pelas miniaturas do painel Páginas. Use Mover página para cima ou Mover página para baixo. Cada clique troca a página de posição com a vizinha.",
        "As miniaturas são numeradas de acordo com a nova ordem. Clique em cada uma para conferir o conteúdo, especialmente quando as páginas da digitalização são parecidas.",
        "Use Salvar / Exportar PDF para baixar uma nova cópia na sequência escolhida. Você pode fazer tudo no navegador, sem criar uma conta."
      ],
      exampleHeading: "Exemplo de uma digitalização fora de ordem",
      example: "As quatro páginas foram digitalizadas na ordem 1, 3, 2, 4. Encontre a página 2 do documento na terceira miniatura e mova essa miniatura uma posição para cima. Confira a sequência 1, 2, 3, 4 antes de baixar.",
      tipsHeading: "O que conferir antes de baixar",
      tips: [
        "Abra as miniaturas para conferir a capa, o início de cada seção e os anexos.",
        "Confira o total de páginas e a sequência no arquivo baixado."
      ],
      relatedHeading: "Outras ferramentas para organizar o PDF",
      links: [
        { slug: "extract-pdf-pages", label: "Extrair páginas de PDF", description: "Salvar apenas as páginas selecionadas em outro PDF." },
        { slug: "delete-pdf-pages", label: "Excluir páginas de PDF", description: "Retirar páginas repetidas ou em branco." },
        { slug: "rotate-pdf", label: "Girar PDF", description: "Corrigir páginas de lado ou de cabeça para baixo." }
      ]
    },
    "extract-pdf-pages": {
      heading: "Como extrair páginas específicas de um PDF",
      paragraphs: [
        "Para enviar só parte de um contrato ou relatório, reúna as páginas que interessam em um PDF separado. Confira os números das páginas no leitor de PDF. Use a posição de cada página no arquivo, pois a numeração impressa pode começar depois da capa.",
        "Digite 1,3,7 para selecionar páginas avulsas ou 2-5 para selecionar um intervalo. Se quiser baixar um PDF por página, use a ferramenta Dividir PDF."
      ],
      exampleHeading: "Exemplo prático: extrair páginas de um contrato",
      example: "Você tem um contrato de 12 páginas e só precisa enviar as páginas 2, 4 e 11. Selecione o documento, informe 2,4,11 e crie um novo PDF de três páginas. O contrato original continua intacto.",
      tipsHeading: "Antes de baixar",
      tips: [
        "Use uma vírgula para combinar páginas e intervalos, como 2,5-7.",
        "Deixe o campo em branco para incluir todas as páginas.",
        "Abra o arquivo baixado para conferir a seleção e a sequência."
      ],
      relatedHeading: "Outras formas de organizar páginas",
      links: [
        { slug: "split-pdf", label: "Dividir PDF por página", description: "Baixar um PDF individual para cada página selecionada." },
        { slug: "reorder-pdf-pages", label: "Organizar páginas de PDF", description: "Alterar a sequência das páginas." },
        { slug: "merge-pdf", label: "Juntar PDF", description: "Combinar documentos em um só PDF." }
      ]
    },
    "scanned-pdf-to-text": {
      heading: "Como extrair texto de um PDF digitalizado",
      paragraphs: [
        "Um PDF digitalizado pode conter somente imagens das páginas. Por isso, copiar o texto normalmente não funciona. O reconhecimento óptico de caracteres (OCR) identifica letras e palavras nessas imagens e permite baixar o conteúdo como arquivo TXT.",
        "Escolha o PDF digitalizado, selecione o idioma do texto e as páginas e execute o reconhecimento. Revise especialmente nomes, números e tabelas: a qualidade do resultado depende da nitidez e da orientação do documento. O arquivo TXT não mantém a formatação original.",
        "Para documentos em português, mantenha Português como idioma do documento. Você pode processar digitalizações de até 20 páginas e 100 MB."
      ],
      exampleHeading: "Exemplo prático: copiar texto de uma digitalização",
      example: "Se você recebeu uma nota fiscal digitalizada em português, selecione a página com os itens, mantenha Português e clique em Criar arquivo. Use Comparar com o PDF para conferir os valores e a acentuação. Corrija o texto antes de copiar ou baixar em TXT ou Word.",
      tipsHeading: "Quando o reconhecimento falha",
      tips: [
        "Tente um documento mais nítido e corretamente orientado.",
        "Confira o idioma selecionado antes de iniciar.",
        "Use OCR PDF se precisar de um PDF pesquisável em vez de um arquivo TXT."
      ],
      relatedHeading: "Ferramentas para texto e digitalizações",
      links: [
        { slug: "ocr-pdf", label: "OCR de PDF em português", description: "Criar um PDF pesquisável a partir da digitalização." },
        { slug: "pdf-to-word", label: "PDF para Word", description: "Converter documentos em DOCX para edição." },
        { slug: "pdf-to-text", label: "Converter PDF em texto", description: "Extrair texto selecionável de um PDF digital." }
      ]
    }
  },
  "nl": {
    "split-pdf": {
      heading: "Eén PDF opsplitsen in losse documenten",
      paragraphs: [
        "Kies één PDF per pagina voor losse bonnetjes. Kies een vast aantal pagina’s voor formulieren die steeds uit twee bladen bestaan. Met eigen bereiken bepaal je zelf waar elk nieuw bestand begint."
      ],
      exampleHeading: "Voorblad en twee bijlagen",
      example: "Open de voorbeeld-PDF van vijf pagina’s. Kies eigen bereiken en vul 1,2-3,4-5 in. Je krijgt een ZIP met het voorblad en twee PDF’s van elk twee pagina’s. Vul alleen 2-3 in om de eerste bijlage als één PDF te downloaden.",
      tipsHeading: "Controleer de paginanummers",
      tips: [
        "Tel het voorblad als pagina 1, ook als daar geen nummer op staat.",
        "Gebruik elke pagina één keer. Bij 1-3,3-5 staat pagina 3 er dubbel in.",
        "Wil je pagina 5 vóór pagina 1 en 2 in één bestand bewaren? Kies dan pagina’s extraheren en vul 5,1-2 in."
      ],
      relatedHeading: "Verder met je PDF",
      links: [
        { slug: "extract-pdf-pages", label: "Pagina’s uit een PDF halen", description: "Bewaar je selectie samen in één bestand." },
        { slug: "merge-pdf", label: "PDF’s samenvoegen", description: "Combineer delen uit verschillende bestanden." },
        { slug: "reorder-pdf-pages", label: "Paginavolgorde wijzigen", description: "Verplaats de bijlagen in je document." }
      ]
    },
    "ocr-pdf": {
      heading: "Een gescande PDF doorzoekbaar maken met OCR",
      paragraphs: [
        "Kun je in je PDF geen tekst selecteren of een woord vinden met Ctrl+F of Cmd+F? Dan bestaat de pagina mogelijk uit een scan. OCR herkent de letters en maakt een doorzoekbare PDF met behoud van de pagina-afbeeldingen. Kies TXT als je alleen de herkende tekst nodig hebt.",
        "Open je PDF, kies de documenttaal en de pagina's en start de herkenning. Controleer achteraf vooral namen en bedragen. Scheve of onscherpe scans geven sneller fouten.",
        "De OCR-tool ondersteunt maximaal 20 pagina's en 100 MB. Wil je alleen de herkende tekst als TXT opslaan, kies dan de afzonderlijke scan-naar-tekstfunctie."
      ],
      exampleHeading: "Voorbeeld: tekst zoeken in een gescande brief",
      example: "Je hebt een gescande brief van zes pagina's en wilt een bepaalde naam vinden. Kies Nederlands, laat de pagina's herkennen en download de doorzoekbare PDF. Controleer of die naam correct is herkend.",
      tipsHeading: "Tips voor een beter resultaat",
      tips: [
        "Kun je de tekst al selecteren? Ga direct naar de tekstbewerker als je een woord wilt aanpassen.",
        "Zorg dat pagina's recht staan en de scan voldoende scherp is.",
        "Selecteer de taal die daadwerkelijk in het document voorkomt.",
        "Controleer de herkende tekst voordat je deze gebruikt."
      ],
      relatedHeading: "Verder werken met je PDF",
      links: [
        { slug: "scanned-pdf-to-text", label: "Gescande PDF naar tekst", description: "Herkende tekst exporteren als TXT." },
        { slug: "rotate-pdf", label: "PDF draaien", description: "Pagina's rechtzetten vóór OCR." },
        { slug: "edit-pdf-text", label: "Tekst in een PDF bewerken", description: "Een woord aanpassen in een PDF met selecteerbare tekst." }
      ]
    },
    "redact-pdf": {
      heading: "Gevoelige informatie veilig uit een PDF verwijderen",
      paragraphs: [
        "Je kunt zowel een PDF met selecteerbare tekst als een gescande PDF anonimiseren. Markeer persoonsgegevens zelf op elke pagina, bijvoorbeeld namen, adressen, handtekeningen of rekeningnummers. Controleer ook gegevens die zichtbaar zijn in afbeeldingen of stempels.",
        "De tool maakt op je apparaat een nieuwe PDF en verwerkt de zwarte vlakken in de pagina-afbeeldingen. De oorspronkelijke tekstlaag, documentgegevens, bijlagen, links en interactieve velden gaan niet mee. Ook zichtbare tekst buiten de zwarte vlakken kun je in de nieuwe PDF niet meer selecteren.",
        "De tool verwerkt bestanden tot 50 pagina’s en 100 MB. Controleer de gedownloade kopie op leesbare gegevens die je wilde afschermen voordat je het bestand deelt."
      ],
      exampleHeading: "Voorbeeld: een factuur anonimiseren",
      example: "Je wilt een factuur delen met behoud van de bedragen. Markeer het klantadres en rekeningnummer, ook als die in de voettekst of in een betaalstrook terugkomen. Open de nieuwe PDF en controleer visueel of de gemarkeerde gegevens volledig onleesbaar zijn en de bedragen leesbaar blijven.",
      tipsHeading: "Belangrijk bij anonimiseren",
      tips: [
        "Controleer ook kop- en voetteksten en eventuele herhalingen van gegevens.",
        "Gebruik geen gewone highlight of getekend zwart vlak als vervanging voor anonimiseren.",
        "Bewaar het oorspronkelijke document apart en deel alleen de gecontroleerde kopie."
      ],
      relatedHeading: "Gerelateerde PDF-bewerkingen",
      links: [
        { slug: "delete-pdf-pages", label: "PDF-pagina's verwijderen", description: "Een volledige pagina weglaten." },
        { slug: "extract-pdf-pages", label: "PDF-pagina's extraheren", description: "Alleen noodzakelijke pagina's delen." },
        { slug: "annotate-pdf", label: "PDF annoteren", description: "Visuele notities toevoegen, zonder anonimiseren." }
      ]
    }
  },
  "fr": {
    "reorder-pdf-pages": {
      heading: "Comment réorganiser les pages d'un PDF sans modifier leur contenu",
      paragraphs: [
        "Si les pages d'un document numérisé sont dans le mauvais ordre, l'outil de réorganisation permet de déplacer une page avant ou après une autre. Vous créez ensuite un nouveau PDF dans l'ordre choisi sans écraser l'original.",
        "Ouvrez le fichier, repérez chaque page dans les miniatures, déplacez-les dans le bon ordre et vérifiez le résultat avant le téléchargement. Pour ne conserver que certaines pages, utilisez plutôt l'outil d'extraction.",
        "La réorganisation ne supprime pas les pages et ne corrige pas le texte qu'elles contiennent. Si une page est à l'envers, utilisez l'outil de rotation."
      ],
      exampleHeading: "Exemple : remettre une couverture en première page",
      example: "Votre rapport commence par les annexes et la couverture est en page 4. Déplacez la couverture en première position, vérifiez la nouvelle séquence dans les miniatures et exportez le PDF.",
      tipsHeading: "À vérifier avant l'export",
      tips: [
        "Contrôlez l'ordre des pages dans les miniatures.",
        "Utilisez Extraire des pages pour conserver seulement une sélection.",
        "Utilisez Supprimer des pages pour retirer les pages inutiles."
      ],
      relatedHeading: "Outils complémentaires",
      links: [
        { slug: "extract-pdf-pages", label: "Extraire des pages PDF", description: "Créer un PDF avec les pages sélectionnées." },
        { slug: "delete-pdf-pages", label: "Supprimer des pages PDF", description: "Retirer les pages dont vous n'avez plus besoin." },
        { slug: "rotate-pdf", label: "Faire pivoter un PDF", description: "Corriger l'orientation des pages." }
      ]
    }
  },
  "de": {
    "reorder-pdf-pages": {
      heading: "PDF-Seiten neu sortieren: Reihenfolge ändern",
      paragraphs: [
        "Sind die Seiten eines gescannten Dokuments vertauscht, kannst du sie über die Seitenübersicht in die richtige Reihenfolge bringen. Anschließend lädst du eine neue PDF-Datei herunter; die Originaldatei bleibt unverändert.",
        "Öffne das Dokument, prüfe die Seitenminiaturen und verschiebe die Seiten nach oben oder unten. Kontrolliere die Reihenfolge vor dem Export. Wenn du nur einzelne Seiten benötigst, nutze stattdessen die Funktion zum Extrahieren.",
        "Das Sortieren verändert keine Seiteninhalte. Gedrehte Seiten lassen sich mit dem Werkzeug PDF drehen separat korrigieren."
      ],
      exampleHeading: "Beispiel: Deckblatt nach vorne verschieben",
      example: "In einem Bericht steht das Deckblatt erst auf Seite 4. Verschiebe es an die erste Stelle, prüfe die Vorschau und speichere die neue PDF-Datei.",
      tipsHeading: "Vor dem Speichern prüfen",
      tips: [
        "Reihenfolge und Seitenzahl in der Vorschau kontrollieren.",
        "Zum Entfernen einzelner Seiten PDF-Seiten löschen wählen.",
        "Zum Behalten einer Auswahl PDF-Seiten extrahieren verwenden."
      ],
      relatedHeading: "Passende PDF-Werkzeuge",
      links: [
        { slug: "extract-pdf-pages", label: "PDF-Seiten extrahieren", description: "Ausgewählte Seiten als neue PDF speichern." },
        { slug: "delete-pdf-pages", label: "PDF-Seiten löschen", description: "Nicht benötigte Seiten entfernen." },
        { slug: "rotate-pdf", label: "PDF drehen", description: "Die Ausrichtung einzelner Seiten korrigieren." }
      ]
    }
  }
};

export function getToolGuide(locale: SupportedLocale, slug: string): ToolGuide | undefined {
  return guides[locale]?.[slug];
}
