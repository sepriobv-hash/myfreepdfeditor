import type { SupportedLocale } from "@/lib/localePaths";

export type DemoLabels = readonly [
  tryIt: string, hint: string, journal: string, subtitle: string, paragraph: string, notes: string,
  editTitle: string, drawHint: string, signHint: string,
];

type HomeContent = {
  demo: DemoLabels;
  headings: [popular: string, how: string, open: string, local: string];
  steps: [choose: string, change: string, save: string];
  faq: [question: string, answer: string];
};

// Server component passes only the selected demo labels to the interactive preview.
export const homeContent: Record<SupportedLocale, HomeContent> = {
  en: {
    demo: ["Try a sample", "Try it here. Select the title to edit it.", "Travel journal", "A weekend in Italy", "Lemon groves, quiet coves and a winding road along the Mediterranean.", "Field notes", "Edit title", "Draw on the page with your finger or mouse.", "Draw a sample signature"],
    headings: ["Popular PDF tools", "How to edit a PDF online for free", "Open editor", "Files stay local"],
    steps: ["Choose a PDF on your device or drop it onto this page.", "Select text to replace it, add an image or sign on the page.", "Check the changes and download a new copy. Keep the original in case you need it."],
    faq: ["Can I download my edited PDF for free?", "Yes. MyFreePDFEditor lets you edit and download a copy without an account, payment or watermark. Select Download in the editor after checking the pages."],
  },
  nl: {
    demo: ["Probeer demo", "Probeer het uit. Tik op de titel om die te wijzigen.", "Reisdagboek", "Een weekend in Italië", "Citroenbomen, stille baaien en een slingerweg langs de Middellandse Zee.", "Notities", "Titel aanpassen", "Teken met je vinger of muis op de pagina.", "Teken een voorbeeldhandtekening"],
    headings: ["Populaire PDF-tools", "Zo bewerk je gratis een PDF", "Open de editor", "Lokale verwerking"],
    steps: ["Kies een PDF op je apparaat of sleep het bestand naar deze pagina.", "Selecteer tekst om die te vervangen, voeg een afbeelding toe of zet je handtekening.", "Controleer je wijzigingen en download een kopie. Zo houd je het origineel bij de hand."],
    faq: ["Kan ik mijn bewerkte PDF gratis downloaden?", "Ja. Met MyFreePDFEditor kun je zonder account of betaling een kopie opslaan. Kies na het bewerken ‘Downloaden’ in de editor. Je PDF krijgt geen watermerk."],
  },
  de: {
    demo: ["Demo starten", "Wähle den Titel aus, um ihn zu ändern.", "Reisetagebuch", "Ein Wochenende in Italien", "Zitronenhaine, ruhige Buchten und eine kurvige Straße am Mittelmeer.", "Notizen", "Titel ändern", "Zeichne mit dem Finger oder der Maus auf der Seite.", "Zeichne eine Beispielunterschrift"],
    headings: ["Beliebte PDF-Tools", "So bearbeitest du eine PDF kostenlos online", "Editor öffnen", "Lokal verarbeitet"],
    steps: ["Wähle eine PDF auf deinem Gerät oder ziehe sie auf diese Seite.", "Wähle Text zum Ersetzen aus, füge ein Bild ein oder unterschreibe auf der Seite.", "Prüfe deine Änderungen und lade eine Kopie herunter. Bewahre das Original auf."],
    faq: ["Kann ich die bearbeitete PDF kostenlos herunterladen?", "Ja. Mit MyFreePDFEditor kannst du deine PDF ohne Konto und ohne Wasserzeichen speichern. Wähle nach der Prüfung im Editor die Download-Funktion. Der Download ist kostenlos."],
  },
  fr: {
    demo: ["Essayer la démo", "Sélectionnez le titre pour le modifier.", "Carnet de voyage", "Un week-end en Italie", "Des citronniers, des criques paisibles et une route sinueuse en bord de mer.", "Notes", "Modifier le titre", "Dessinez sur la page avec le doigt ou la souris.", "Dessinez une signature fictive"],
    headings: ["Outils PDF populaires", "Comment modifier un PDF gratuitement en ligne", "Ouvrir l’éditeur", "Traitement local"],
    steps: ["Choisissez un PDF sur votre appareil ou déposez-le sur cette page.", "Sélectionnez le texte à remplacer, ajoutez une image ou signez la page.", "Vérifiez les modifications et téléchargez une copie pour conserver l’original."],
    faq: ["Puis-je télécharger gratuitement le PDF modifié ?", "Oui. Avec MyFreePDFEditor, le téléchargement est gratuit, sans compte ni filigrane. Après avoir vérifié les pages, utilisez le bouton de téléchargement de l’éditeur."],
  },
  es: {
    demo: ["Probar demo", "Selecciona el título para editarlo.", "Diario de viaje", "Un fin de semana en Italia", "Limoneros, calas tranquilas y una carretera que bordea el Mediterráneo.", "Notas", "Editar título", "Dibuja en la página con el dedo o el ratón.", "Dibuja una firma de prueba"],
    headings: ["Herramientas PDF populares", "Cómo editar un PDF gratis en línea", "Abrir editor", "Procesamiento local"],
    steps: ["Elige un PDF en tu dispositivo o arrástralo a esta página.", "Selecciona el texto que quieras sustituir, añade una imagen o firma la página.", "Revisa los cambios y descarga una copia para conservar el original."],
    faq: ["¿Puedo descargar gratis el PDF editado?", "Sí. Con MyFreePDFEditor puedes guardar una copia gratis, sin cuenta ni marca de agua. Revisa las páginas y pulsa el botón de descarga del editor."],
  },
  it: {
    demo: ["Prova la demo", "Seleziona il titolo per modificarlo.", "Diario di viaggio", "Un weekend in Italia", "Limoni, calette tranquille e una strada tortuosa lungo il Mediterraneo.", "Appunti", "Modifica titolo", "Disegna sulla pagina con il dito o il mouse.", "Disegna una firma di prova"],
    headings: ["Strumenti PDF più usati", "Come modificare un PDF gratis online", "Apri editor", "Elaborazione locale"],
    steps: ["Scegli un PDF sul dispositivo o trascinalo su questa pagina.", "Seleziona il testo da sostituire, aggiungi un’immagine o firma la pagina.", "Controlla le modifiche e scarica una copia per conservare l’originale."],
    faq: ["Posso scaricare gratis il PDF modificato?", "Sì. Con MyFreePDFEditor puoi salvare una copia gratis, senza registrazione e senza filigrana. Controlla le pagine e usa il pulsante di download dell’editor."],
  },
  "pt-BR": {
    demo: ["Testar agora", "Toque no título para editar.", "Diário de viagem", "Um fim de semana na Itália", "Limoeiros, enseadas tranquilas e uma estrada à beira do Mediterrâneo.", "Anotações", "Editar título", "Desenhe na página com o dedo ou o mouse.", "Desenhe uma assinatura de teste"],
    headings: ["Ferramentas de PDF populares", "Como editar um PDF grátis online", "Abrir editor", "Processamento local"],
    steps: ["Escolha um PDF no dispositivo ou arraste o arquivo para esta página.", "Selecione o texto que deseja substituir, adicione uma imagem ou assine a página.", "Confira as alterações e baixe uma cópia para manter o arquivo original."],
    faq: ["Como preencher um PDF sem campos editáveis?", "Abra o arquivo no MyFreePDFEditor e adicione uma caixa de texto sobre cada linha. Confira a posição das respostas e baixe uma cópia. O texto fica visível na página, sem criar campos de formulário."],
  },
  id: {
    demo: ["Coba demo", "Ketuk judul untuk mengubahnya.", "Jurnal perjalanan", "Akhir pekan di Italia", "Kebun lemon, teluk tenang, dan jalan berkelok di tepi Laut Tengah.", "Catatan", "Edit judul", "Gambar di halaman dengan jari atau tetikus.", "Buat contoh tanda tangan"],
    headings: ["Alat PDF populer", "Cara mengedit PDF online gratis", "Buka editor", "Diproses lokal"],
    steps: ["Pilih PDF di perangkat atau seret berkas ke halaman ini.", "Pilih teks yang ingin diganti, tambahkan gambar atau tanda tangani halaman.", "Periksa perubahan dan unduh salinannya agar berkas asli tetap tersimpan."],
    faq: ["Bagaimana cara mengisi PDF tanpa kolom isian?", "Buka PDF di MyFreePDFEditor dan tambahkan kotak teks di atas setiap baris. Periksa letaknya lalu unduh salinan. Jawaban terlihat di halaman tanpa membuat kolom formulir baru."],
  },
  tr: {
    demo: ["Demoyu dene", "Başlığı değiştirmek için üzerine dokunun.", "Gezi günlüğü", "İtalya’da hafta sonu", "Limon bahçeleri, sakin koylar ve Akdeniz kıyısında kıvrılan bir yol.", "Notlar", "Başlığı düzenle", "Sayfaya parmağınızla veya fareyle çizim yapın.", "Örnek bir imza çizin"],
    headings: ["Popüler PDF araçları", "PDF çevrimiçi ücretsiz nasıl düzenlenir?", "Editörü aç", "Yerel işlem"],
    steps: ["Cihazınızdan bir PDF seçin veya dosyayı bu sayfaya sürükleyin.", "Değiştirmek istediğiniz metni seçin, bir görsel ekleyin veya sayfayı imzalayın.", "Değişiklikleri kontrol edin ve bir kopya indirin. Orijinal dosyayı saklayın."],
    faq: ["Form alanları olmayan bir PDF’yi nasıl doldururum?", "PDF’yi MyFreePDFEditor ile açıp her satıra bir metin kutusu ekleyin. Yanıtların konumunu kontrol edip bir kopya indirin. Metin sayfada görünür ancak yeni bir form alanı oluşmaz."],
  },
  pl: {
    demo: ["Wypróbuj demo", "Dotknij tytułu, aby go zmienić.", "Dziennik podróży", "Weekend we Włoszech", "Gaje cytrynowe, ciche zatoki i kręta droga nad Morzem Śródziemnym.", "Notatki", "Edytuj tytuł", "Rysuj na stronie palcem lub myszą.", "Narysuj przykładowy podpis"],
    headings: ["Popularne narzędzia PDF", "Jak bezpłatnie edytować PDF online", "Otwórz edytor", "Praca lokalna"],
    steps: ["Wybierz PDF z urządzenia lub przeciągnij go na tę stronę.", "Zaznacz tekst do zastąpienia, dodaj obraz lub podpisz stronę.", "Sprawdź zmiany i pobierz kopię, aby zachować oryginał."],
    faq: ["Jak wypełnić PDF bez aktywnych pól formularza?", "Otwórz PDF w MyFreePDFEditor i dodaj pole tekstowe nad każdym wierszem. Sprawdź położenie odpowiedzi i pobierz kopię. Tekst będzie widoczny na stronie, ale nie powstaną nowe pola formularza."],
  },
  hi: {
    demo: ["डेमो देखें", "शीर्षक बदलने के लिए उस पर टैप करें।", "यात्रा डायरी", "इटली में सप्ताहांत", "नींबू के बाग, शांत खाड़ियाँ और भूमध्य सागर के किनारे घुमावदार सड़क।", "नोट्स", "शीर्षक बदलें", "उँगली या माउस से पेज पर चित्र बनाएँ।", "नमूने के लिए हस्ताक्षर बनाएँ"],
    headings: ["लोकप्रिय PDF टूल", "PDF को ऑनलाइन मुफ़्त कैसे संपादित करें", "एडिटर खोलें", "डिवाइस पर प्रोसेसिंग"],
    steps: ["अपने डिवाइस से PDF चुनें या फ़ाइल इस पेज पर खींचकर लाएँ।", "बदलने के लिए टेक्स्ट चुनें, तस्वीर जोड़ें या पेज पर हस्ताक्षर करें।", "बदलाव जाँचें और एक कॉपी डाउनलोड करें। मूल फ़ाइल सुरक्षित रखें।"],
    faq: ["बिना फ़ॉर्म फ़ील्ड वाला PDF कैसे भरें?", "MyFreePDFEditor में PDF खोलें और हर लाइन पर टेक्स्ट बॉक्स जोड़ें। जवाबों की जगह जाँचें और एक कॉपी डाउनलोड करें। जवाब पेज पर दिखेंगे, लेकिन नए फ़ॉर्म फ़ील्ड नहीं बनेंगे।"],
  },
};
