import type { SupportedLocale } from "./localePaths";

type Review = { hint: string; compare: string; reset: string; discard: string; wordError: string };

export const reviewCopy: Record<SupportedLocale, Review> = {
  en: {
    hint: "Edit the text here, then copy it or save it as TXT or Word. The original PDF stays unchanged.",
    compare: "Compare with PDF", reset: "Restore original text",
    discard: "Discard your text edits?", wordError: "Word export failed. You can still copy the text or download the TXT.",
  },
  nl: {
    hint: "Pas de tekst hier aan en kopieer hem of sla hem op als TXT of Word. De originele PDF blijft ongewijzigd.",
    compare: "Vergelijk met PDF", reset: "Oorspronkelijke tekst herstellen",
    discard: "Je tekstwijzigingen weggooien?", wordError: "Opslaan als Word is mislukt. Je kunt de tekst nog kopiëren of het TXT-bestand downloaden.",
  },
  de: {
    hint: "Bearbeite den Text hier. Kopiere ihn oder speichere ihn als TXT oder Word-Datei. Die PDF bleibt unverändert.",
    compare: "Mit PDF vergleichen", reset: "Originaltext wiederherstellen",
    discard: "Textänderungen verwerfen?", wordError: "Word-Export fehlgeschlagen. Du kannst den Text kopieren oder die TXT-Datei herunterladen.",
  },
  fr: {
    hint: "Corrigez le texte ici, puis copiez-le ou enregistrez-le au format TXT ou Word. Le PDF reste intact.",
    compare: "Comparer avec le PDF", reset: "Rétablir le texte initial",
    discard: "Abandonner vos corrections ?", wordError: "Échec de l’export Word. Vous pouvez copier le texte ou télécharger le fichier TXT.",
  },
  es: {
    hint: "Edita el texto aquí y cópialo o guárdalo como TXT o Word. El PDF original se conserva intacto.",
    compare: "Comparar con el PDF", reset: "Restaurar texto original",
    discard: "¿Descartar los cambios en el texto?", wordError: "No se pudo crear el archivo de Word. Puedes copiar el texto o descargar el TXT.",
  },
  it: {
    hint: "Correggi il testo qui, poi copialo o salvalo in formato TXT o Word. Il PDF originale resta invariato.",
    compare: "Confronta con il PDF", reset: "Ripristina testo originale",
    discard: "Eliminare le modifiche al testo?", wordError: "Esportazione Word non riuscita. Puoi copiare il testo o scaricare il file TXT.",
  },
  "pt-BR": {
    hint: "Edite o texto aqui e depois copie ou salve em TXT ou Word. O PDF original permanece intacto.",
    compare: "Comparar com o PDF", reset: "Restaurar texto original",
    discard: "Descartar as alterações no texto?", wordError: "Não foi possível gerar o Word. Você ainda pode copiar o texto ou baixar o TXT.",
  },
  id: {
    hint: "Edit teks di sini, lalu salin atau simpan sebagai TXT atau Word. PDF asli tetap utuh.",
    compare: "Bandingkan dengan PDF", reset: "Pulihkan teks asli",
    discard: "Buang perubahan pada teks?", wordError: "Ekspor Word gagal. Anda tetap bisa menyalin teks atau mengunduh TXT.",
  },
  tr: {
    hint: "Metni burada düzenleyin, sonra kopyalayın veya TXT ya da Word olarak kaydedin. Orijinal PDF değişmez.",
    compare: "PDF ile karşılaştır", reset: "İlk metne dön",
    discard: "Metindeki değişiklikler silinsin mi?", wordError: "Word dosyası oluşturulamadı. Metni kopyalayabilir veya TXT dosyasını indirebilirsiniz.",
  },
  pl: {
    hint: "Popraw tekst tutaj, a potem skopiuj go lub zapisz jako TXT albo Word. Oryginalny PDF pozostanie bez zmian.",
    compare: "Porównaj z PDF", reset: "Przywróć pierwotny tekst",
    discard: "Odrzucić zmiany w tekście?", wordError: "Eksport do Worda się nie powiódł. Możesz skopiować tekst lub pobrać plik TXT.",
  },
  hi: {
    hint: "यहाँ टेक्स्ट सुधारें, फिर उसे कॉपी करें या TXT या Word में सहेजें। मूल PDF में कोई बदलाव नहीं होगा।",
    compare: "PDF से मिलाएँ", reset: "मूल टेक्स्ट वापस लाएँ",
    discard: "टेक्स्ट में किए गए बदलाव हटाएँ?", wordError: "Word फ़ाइल नहीं बन सकी। आप टेक्स्ट कॉपी कर सकते हैं या TXT डाउनलोड कर सकते हैं।",
  },
};
