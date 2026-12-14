import type { SupportedLocale } from "@/lib/i18n";
import { extraLocalePacks, type AddedLocale } from "@/lib/extraLocalePacks";

type LandingFaq = { question: string; answer: string };

const localizedFaqs: Record<Exclude<SupportedLocale, AddedLocale>, LandingFaq[]> = {
  en: [
    {
      question: "Can I edit existing text in a PDF?",
      answer: "Yes. Select the text and type your replacement. The editor places a new text layer over the original, which may remain accessible. Use Redact PDF to remove sensitive information.",
    },
    {
      question: "Can I sign a PDF online?",
      answer: "Yes. You can draw a signature in the browser or upload a signature image, place it on any page, resize it, and export it as part of the final PDF.",
    },
    {
      question: "Are my PDF files uploaded to a server?",
      answer: "The editor and PDF tools process the document on your device. When you open the editor from another page, a temporary copy in your browser moves the file to the editor.",
    },
    {
      question: "Can I merge or compress PDF files for free?",
      answer: "Yes. The Merge PDF tool combines multiple files in your chosen order, and the Compress PDF tool reduces file size with adjustable quality. Both run in your browser without signup or a watermark.",
    },
  ],
  nl: [
    {
      question: "Kan ik bestaande tekst in een PDF aanpassen?",
      answer: "Ja. De editor plaatst je wijziging over de bestaande tekst. Je kunt het lettertype, de grootte en de kleur aanpassen. De oorspronkelijke tekst kan leesbaar blijven. Gebruik voor gevoelige gegevens de tool voor anonimiseren.",
    },
    {
      question: "Worden mijn PDF-bestanden op een server opgeslagen?",
      answer: "De inhoud van je PDF wordt lokaal op je apparaat verwerkt. Tijdelijke browseropslag brengt het bestand naar de editor. Via de privacypagina kun je die tijdelijke gegevens zelf wissen.",
    },
    {
      question: "Kan ik PDF-bestanden gratis samenvoegen of verkleinen?",
      answer: "Ja. Met PDF samenvoegen combineer je maximaal 30 bestanden met een totale grootte onder 250 MB. Met PDF comprimeren verklein je een bestand van maximaal 100 MB en 100 pagina's. Beide tools werken lokaal in je browser, zonder account of watermerk.",
    },
    {
      question: "Kan ik een gescande PDF bewerken?",
      answer: "Je kunt tekstvakken, afbeeldingen, handtekeningen en markeringen toevoegen aan een scan. Om de oorspronkelijke tekst in een scan te herkennen, is OCR nodig. Gebruik hiervoor de tool PDF-tekst herkennen.",
    },
  ],
  de: [
    {
      question: "Kann ich vorhandenen Text in einer PDF bearbeiten?",
      answer: "Ja. Wähle die Textstelle aus und gib den Ersatz ein. Die neue Textebene überdeckt den ursprünglichen Inhalt. Dieser kann lesbar bleiben. Nutze zum Entfernen vertraulicher Angaben das Werkzeug zum Schwärzen.",
    },
    {
      question: "Kann ich eine PDF online unterschreiben?",
      answer: "Ja. Du kannst eine Unterschrift im Browser zeichnen oder als Bild hochladen, platzieren, skalieren und in die finale PDF exportieren.",
    },
    {
      question: "Werden meine PDF-Dateien auf einem Server gespeichert?",
      answer: "Nein. MyFreePDFEditor verarbeitet den Inhalt deiner PDF auf deinem Gerät. Beim Wechsel von der Startseite zum Editor liegt eine Kopie vorübergehend im lokalen Browserspeicher.",
    },
  ],
  fr: [
    {
      question: "Puis-je modifier le texte existant d'un PDF ?",
      answer: "Oui. Sélectionnez le texte et saisissez le remplacement. L’éditeur superpose le nouveau texte à l’ancien, qui peut rester accessible. Pour supprimer des informations confidentielles, utilisez l’outil de caviardage.",
    },
    {
      question: "Puis-je signer un PDF en ligne ?",
      answer: "Oui. Vous pouvez dessiner une signature dans le navigateur ou importer une image de signature, la placer, la redimensionner et l'exporter dans le PDF final.",
    },
    {
      question: "Mes fichiers PDF sont-ils stockés sur un serveur ?",
      answer: "Non. MyFreePDFEditor traite le contenu du PDF sur votre appareil. Une copie est conservée temporairement dans le navigateur lors du passage de la page d’accueil à l’éditeur.",
    },
  ],
  es: [
    {
      question: "¿Puedo editar texto existente en un PDF?",
      answer: "Sí. Selecciona el texto y escribe el nuevo contenido. La nueva capa cubre el texto original, que puede seguir siendo accesible. Para eliminar datos confidenciales, usa la herramienta de censura.",
    },
    {
      question: "¿Puedo firmar un PDF online?",
      answer: "Sí. Puedes dibujar una firma en el navegador o subir una imagen de firma, colocarla, redimensionarla y exportarla dentro del PDF final.",
    },
    {
      question: "¿Mis archivos PDF se guardan en un servidor?",
      answer: "No. MyFreePDFEditor procesa el contenido del PDF en tu dispositivo. El navegador guarda una copia temporal al pasar de la página de inicio al editor.",
    },
  ],
  it: [
    {
      question: "Posso modificare il testo esistente in un PDF?",
      answer: "Sì. Seleziona il testo e scrivi la sostituzione. Il nuovo testo copre quello originale, che può rimanere accessibile. Per rimuovere dati riservati usa lo strumento di oscuramento.",
    },
    {
      question: "Posso firmare un PDF online?",
      answer: "Sì. Puoi disegnare una firma nel browser o caricare un'immagine di firma, posizionarla, ridimensionarla ed esportarla nel PDF finale.",
    },
    {
      question: "I miei file PDF vengono salvati su un server?",
      answer: "No. MyFreePDFEditor elabora il contenuto del PDF sul dispositivo. Quando passi dalla pagina iniziale all’editor, il browser conserva una copia temporanea.",
    },
  ],
};

export function getLandingFaqs(locale: SupportedLocale = "en") {
  if (locale in extraLocalePacks) {
    return extraLocalePacks[locale as AddedLocale].faqs.map(([question, answer]) => ({ question, answer }));
  }
  return localizedFaqs[locale as keyof typeof localizedFaqs];
}
