import type { SupportedLocale } from "@/lib/localePaths";
import { screenCopy } from "@/lib/documents/screenCopy";

const brands = [
  ["bol", "bol.com"],
  ["amazon", "Amazon"],
  ["ebay", "eBay"],
  ["postnl", "PostNL"],
  ["dhl", "DHL"],
  ["dpd", "DPD"],
] as const;
type Guide = Record<(typeof brands)[number][0] | "title" | "intro", string>;
const guides = {
  en: {
    title: "Print an existing shipping label",
    intro:
      "Use the original PDF or a sharp screenshot of the whole label. Match the printer to your roll and print at 100%. A6 (105 × 148 mm), 100 × 150 mm and 4 × 6 in are different sizes.",
    bol: "Check the order number on the packing slip against the parcel. Keep only the shipping label in the frame and leave a white border around the barcode.",
    amazon:
      "For a split order, match each parcel to its tracking number. Keep the entire shipping label, including the small routing codes. Leave the packing slip out.",
    ebay: "If you have a print-at-drop-off QR code, follow those instructions. For home printing, open the label PDF and exclude the receipt below the fold.",
    postnl:
      "On a return sheet, keep the full address and barcode together. Keep the return instructions separately. Check the last digits below the bars.",
    dhl: "If the sheet has several codes, frame the whole label, including the smaller sorting codes. A drop-off QR code alone is not a printable label.",
    dpd: "Keep the long parcel number and routing line visible. Rotate a landscape label before fitting it to the roll and check both ends of the barcode.",
  },
  nl: {
    title: "Een bestaand verzendlabel printen",
    intro:
      "Gebruik de originele pdf of een scherpe schermafbeelding van het hele label. Stel de printer in op je rol en print op 100%. A6 (105 × 148 mm), 100 × 150 mm en 4 × 6 inch hebben elk een eigen formaat.",
    bol: "Vergelijk het bestelnummer op de pakbon met het pakket. Houd de pakbon buiten het kader en laat een witte rand om de streepjescode van het bol-verzendlabel.",
    amazon:
      "Bestelling verdeeld over meerdere dozen? Controleer per doos het trackingnummer. Laat de kleine sorteercodes op het verzendlabel staan en houd de pakbon apart.",
    ebay: "Heb je een QR-code om bij een afgiftepunt te laten printen? Volg dan die instructies. Open voor thuis afdrukken de label-pdf en laat het ontvangstbewijs onder de vouwlijn weg.",
    postnl:
      "Snijd bij een retourlabel het adres en de hele barcode samen uit. Bewaar de retourinstructies apart. Controleer of ook de laatste cijfers onder de streepjes zichtbaar zijn.",
    dhl: "Kader bij een DHL-label met meerdere codes ook de kleine sorteercodes in. Met alleen een QR-code voor een afgiftepunt kun je hier geen verzendlabel maken.",
    dpd: "Houd het lange pakketnummer en de regel met de routecode zichtbaar. Draai een liggend label vóór het passend maken en controleer beide uiteinden van de barcode.",
  },
  de: {
    title: "Ein vorhandenes Versandetikett drucken",
    intro:
      "Öffne die Original-PDF oder einen scharfen Screenshot des ganzen Etiketts. Stelle das Rollenformat ein und drucke mit 100 %. A6 (105 × 148 mm), 100 × 150 mm und 4 × 6 Zoll sind unterschiedlich groß.",
    bol: "Prüfe die Bestellnummer auf dem Lieferschein. Lass den Lieferschein außerhalb des Rahmens und behalte einen weißen Rand um den Strichcode.",
    amazon:
      "Gleiche bei Teilsendungen jede Sendungsnummer mit dem Paket ab. Lass die kleinen Sortiercodes auf dem Versandetikett und lege den Lieferschein separat ab.",
    ebay: "Bei einem QR-Code für den Druck im Paketshop folge der Anleitung dort. Zum Selbstdrucken öffne die Etikett-PDF und lass den Beleg unter der Falz weg.",
    postnl:
      "Schneide bei einer Rücksendung Adresse und Strichcode gemeinsam aus. Bewahre die Anleitung separat auf. Prüfe die letzte Ziffer unter dem Code.",
    dhl: "Nimm auch die kleinen Sortiercodes in den Rahmen auf. Aus einem QR-Code für den Paketshop allein lässt sich hier kein Versandetikett erstellen.",
    dpd: "Behalte Paketnummer und Routingzeile vollständig bei. Drehe quer liegende Etiketten vor dem Einpassen und prüfe beide Enden des Strichcodes.",
  },
  fr: {
    title: "Imprimer une étiquette d’expédition existante",
    intro:
      "Ouvrez le PDF original ou une capture nette de toute l’étiquette. Réglez le format du rouleau et imprimez à 100 %. A6 (105 × 148 mm), 100 × 150 mm et 4 × 6 pouces sont trois formats distincts.",
    bol: "Vérifiez le numéro de commande sur le bon de livraison. Laissez le bon hors du cadre et gardez une marge blanche autour du code-barres.",
    amazon:
      "Pour une commande en plusieurs colis, vérifiez chaque numéro de suivi. Conservez les petits codes de tri sur l’étiquette et mettez le bon de livraison à part.",
    ebay: "Pour un QR code à présenter en point relais, suivez les consignes reçues. Pour imprimer chez vous, ouvrez le PDF et excluez le reçu sous le pli.",
    postnl:
      "Sur une feuille de retour, cadrez ensemble l’adresse et le code-barres. Gardez les consignes à part et vérifiez les derniers chiffres sous les barres.",
    dhl: "Incluez aussi les petits codes de tri dans le cadre. Un QR code destiné au point relais ne suffit pas pour produire une étiquette ici.",
    dpd: "Gardez le numéro de colis et la ligne de routage. Tournez une étiquette horizontale avant de l’ajuster et vérifiez les deux extrémités du code-barres.",
  },
  es: {
    title: "Imprimir una etiqueta de envío existente",
    intro:
      "Abre el PDF original o una captura nítida de toda la etiqueta. Ajusta la impresora al rollo e imprime al 100 %. A6 (105 × 148 mm), 100 × 150 mm y 4 × 6 pulgadas son tamaños distintos.",
    bol: "Comprueba el número de pedido en el albarán. Deja el albarán fuera del marco y conserva un margen blanco alrededor del código de barras.",
    amazon:
      "Si hay varios paquetes, comprueba el número de seguimiento de cada uno. Incluye los códigos pequeños de clasificación y separa el albarán.",
    ebay: "Si tienes un QR para imprimir en un punto de entrega, sigue sus instrucciones. Para imprimir en casa, abre el PDF y deja fuera el recibo bajo el pliegue.",
    postnl:
      "En una devolución, encuadra juntos la dirección y el código de barras. Guarda las instrucciones aparte y revisa las últimas cifras bajo las barras.",
    dhl: "Incluye los códigos pequeños de clasificación en el marco. Un QR para el punto de entrega por sí solo no permite crear aquí una etiqueta de envío.",
    dpd: "Mantén visibles el número de paquete y la línea de ruta. Gira la etiqueta horizontal antes de ajustarla al rollo y comprueba los extremos del código de barras.",
  },
  it: {
    title: "Stampare un’etichetta di spedizione esistente",
    intro:
      "Apri il PDF originale o uno screenshot nitido dell’intera etichetta. Imposta il formato del rotolo e stampa al 100%. A6 (105 × 148 mm), 100 × 150 mm e 4 × 6 pollici sono formati diversi.",
    bol: "Verifica il numero d’ordine sulla bolla di consegna. Lascia la bolla fuori dal riquadro e conserva un bordo bianco intorno al codice a barre.",
    amazon:
      "Per spedizioni in più colli verifica ogni numero di tracciamento. Includi i piccoli codici di smistamento e separa la bolla di consegna.",
    ebay: "Se hai un QR per la stampa al punto di consegna, segui le istruzioni ricevute. Per la stampa a casa apri il PDF ed escludi la ricevuta sotto la piega.",
    postnl:
      "Per un reso inquadra insieme indirizzo e codice a barre. Conserva le istruzioni a parte e verifica le ultime cifre sotto le barre.",
    dhl: "Includi nel riquadro anche i piccoli codici di smistamento. Il solo QR da mostrare al punto di consegna non basta per creare qui un’etichetta.",
    dpd: "Mantieni visibili il numero del pacco e la riga di instradamento. Ruota l’etichetta orizzontale prima di adattarla al rotolo e verifica le estremità del codice a barre.",
  },
  "pt-BR": {
    title: "Imprimir uma etiqueta de envio existente",
    intro:
      "Abra o PDF original ou uma captura nítida da etiqueta inteira. Configure o tamanho do rolo e imprima a 100%. A6 (105 × 148 mm), 100 × 150 mm e 4 × 6 polegadas são formatos diferentes.",
    bol: "Confira o número do pedido na lista de itens. Deixe a lista fora do quadro e mantenha uma margem branca em volta do código de barras.",
    amazon:
      "Se o pedido tiver vários volumes, confira cada código de rastreio. Inclua os pequenos códigos de triagem na etiqueta e separe a lista de itens.",
    ebay: "Se recebeu um QR para imprimir no ponto de postagem, siga as instruções recebidas. Para imprimir em casa, abra o PDF e exclua o recibo abaixo da dobra.",
    postnl:
      "Na devolução, enquadre o endereço e o código de barras juntos. Guarde as instruções à parte e confira os últimos dígitos abaixo das barras.",
    dhl: "Inclua também os pequenos códigos de triagem. Um QR para apresentar no ponto de postagem não é suficiente para criar uma etiqueta aqui.",
    dpd: "Mantenha visíveis o número do pacote e a linha de roteamento. Gire a etiqueta horizontal antes de ajustá-la ao rolo e verifique as pontas do código de barras.",
  },
  id: {
    title: "Cetak label pengiriman yang sudah ada",
    intro:
      "Buka PDF asli atau tangkapan layar yang jelas dan lengkap. Sesuaikan ukuran kertas dengan gulungan dan cetak pada skala 100%. A6 (105 × 148 mm), 100 × 150 mm dan 4 × 6 inci berbeda ukuran.",
    bol: "Cocokkan nomor pesanan pada daftar isi paket. Sisakan daftar tersebut di luar bingkai dan beri ruang putih di sekeliling kode batang.",
    amazon:
      "Untuk pengiriman terpisah, cocokkan nomor resi tiap paket. Sertakan kode sortir kecil pada label dan pisahkan daftar barang.",
    ebay: "Jika kode QR digunakan untuk mencetak di gerai, ikuti petunjuknya. Untuk mencetak di rumah, buka PDF dan keluarkan tanda terima di bawah garis lipatan dari bingkai.",
    postnl:
      "Untuk retur, sertakan alamat dan seluruh kode batang dalam satu bingkai. Simpan petunjuk retur secara terpisah dan periksa angka terakhir di bawah kode.",
    dhl: "Masukkan juga kode sortir kecil ke dalam bingkai. Kode QR untuk ditunjukkan di gerai saja tidak cukup untuk membuat label di sini.",
    dpd: "Pastikan nomor paket dan baris kode rute terlihat lengkap. Putar label mendatar sebelum menyesuaikannya dengan gulungan dan periksa kedua ujung kode batang.",
  },
  tr: {
    title: "Mevcut kargo etiketini yazdırın",
    intro:
      "Orijinal PDF’yi veya etiketin tamamını gösteren net bir ekran görüntüsünü açın. Rulo boyutunu seçin ve %100 ölçekte yazdırın. A6 (105 × 148 mm), 100 × 150 mm ve 4 × 6 inç farklı boyutlardır.",
    bol: "Paket listesindeki sipariş numarasını kontrol edin. Listeyi çerçevenin dışında tutun ve barkod çevresinde beyaz pay bırakın.",
    amazon:
      "Bölünmüş siparişlerde her paketin takip numarasını eşleştirin. Küçük ayırma kodlarını etikete dahil edin ve paket listesini ayrı tutun.",
    ebay: "Şubede baskı için QR kodunuz varsa verilen talimatları izleyin. Evde baskı için PDF’yi açın ve katlama çizgisinin altındaki makbuzu çerçevenin dışında bırakın.",
    postnl:
      "İadelerde adres ve barkodun tamamını aynı çerçeveye alın. İade talimatlarını ayrı tutun. Barkodun altındaki son rakamları kontrol edin.",
    dhl: "Küçük ayırma kodlarını da çerçeveye alın. Şubede gösterilecek QR kodu tek başına burada kargo etiketi oluşturmak için yeterli değildir.",
    dpd: "Paket numarası ve rota satırı tam görünsün. Yatay etiketi ruloya sığdırmadan önce döndürün ve barkodun iki ucunu da kontrol edin.",
  },
  pl: {
    title: "Drukowanie gotowej etykiety wysyłkowej",
    intro:
      "Otwórz oryginalny PDF lub wyraźny zrzut całej etykiety. Ustaw format rolki i drukuj w skali 100%. A6 (105 × 148 mm), 100 × 150 mm i 4 × 6 cali mają różne wymiary.",
    bol: "Sprawdź numer zamówienia na liście zawartości paczki. Zostaw listę poza ramką i zachowaj biały margines wokół kodu kreskowego.",
    amazon:
      "Przy zamówieniu w kilku paczkach sprawdź każdy numer przesyłki. Uwzględnij małe kody sortowania i odłóż listę zawartości na bok.",
    ebay: "Jeśli masz kod QR do wydruku w punkcie, postępuj według otrzymanej instrukcji. Aby wydrukować w domu, otwórz PDF i pomiń potwierdzenie pod linią zgięcia.",
    postnl:
      "Na formularzu zwrotu obejmij ramką adres i cały kod kreskowy. Zachowaj instrukcję osobno i sprawdź ostatnie cyfry pod kodem.",
    dhl: "Uwzględnij w ramce również małe kody sortowania. Sam kod QR do okazania w punkcie nie wystarcza do utworzenia tutaj etykiety.",
    dpd: "Zachowaj cały numer paczki i wiersz z kodem trasy. Obróć poziomą etykietę przed dopasowaniem do rolki i sprawdź oba końce kodu kreskowego.",
  },
  hi: {
    title: "पहले से बना शिपिंग लेबल प्रिंट करें",
    intro:
      "मूल PDF या पूरे लेबल का साफ़ स्क्रीनशॉट खोलें। प्रिंटर में रोल का आकार चुनें और 100% पर प्रिंट करें। A6 (105 × 148 मिमी), 100 × 150 मिमी और 4 × 6 इंच के आकार अलग हैं।",
    bol: "पैकिंग स्लिप पर ऑर्डर नंबर मिलाएँ। स्लिप को फ़्रेम से बाहर रखें और बारकोड के चारों ओर सफ़ेद जगह छोड़ें।",
    amazon:
      "ऑर्डर कई पैकेट में हो तो हर पैकेट का ट्रैकिंग नंबर मिलाएँ। छँटाई के छोटे कोड भी लेबल में रखें और पैकिंग स्लिप अलग रखें।",
    ebay: "अगर QR कोड काउंटर पर प्रिंट करवाने के लिए है तो मिले निर्देश मानें। घर पर प्रिंट करने के लिए PDF खोलें और मोड़ की रेखा के नीचे की रसीद बाहर रखें।",
    postnl:
      "रिटर्न लेबल में पता और पूरा बारकोड एक साथ रखें। निर्देश अलग रखें और बारकोड के नीचे के आखिरी अंक जाँचें।",
    dhl: "छँटाई के छोटे कोड भी फ़्रेम में रखें। काउंटर पर दिखाने के लिए मिले QR कोड से अकेले यहाँ शिपिंग लेबल नहीं बन सकता।",
    dpd: "पार्सल नंबर और रूट कोड की पूरी पंक्ति दिखनी चाहिए। आड़े लेबल को रोल पर फ़िट करने से पहले घुमाएँ और बारकोड के दोनों सिरे जाँचें।",
  },
} satisfies Record<SupportedLocale, Guide>;

// These cases all use the same local crop workflow. Fragments link directly
// to the corresponding instructions without creating duplicate tool URLs.
export function ShippingLinks({ locale }: { locale: SupportedLocale }) {
  return (
    <nav
      aria-label={guides[locale].title}
      className="mt-3 flex flex-wrap gap-x-4 text-sm"
    >
      {brands.map(([key, brand]) => (
        <a
          key={key}
          className="inline-flex min-h-9 items-center font-medium text-brand-700 underline underline-offset-4"
          href={"#" + key}
        >
          {brand}
        </a>
      ))}
    </nav>
  );
}

export function ShippingGuides({ locale }: { locale: SupportedLocale }) {
  const guide = guides[locale];
  return (
    <section className="site-wrap pb-10" aria-labelledby="shipping-guides">
      <div className="mx-auto max-w-5xl">
        <h2 className="site-title text-3xl" id="shipping-guides">
          {guide.title}
        </h2>
        <p className="mt-3 max-w-[75ch] leading-relaxed text-muted">
          {guide.intro}
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {brands.map(([key, brand]) => (
            <article
              key={key}
              id={key}
              tabIndex={-1}
              className="flex scroll-mt-24 flex-col rounded-xl border border-line bg-white p-5 target:border-brand-700"
            >
              <h3 className="text-xl font-semibold">{brand}</h3>
              <p className="mb-3 mt-2 flex-1 leading-relaxed text-muted">
                {guide[key]}
              </p>
              <a
                href="#workspace"
                className="inline-flex min-h-10 items-center text-sm font-medium text-brand-700 underline underline-offset-4"
              >
                {screenCopy[locale].choose}
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
