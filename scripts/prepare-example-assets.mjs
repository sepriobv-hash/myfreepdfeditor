import "regenerator-runtime/runtime.js";
// Build deterministic, synthetic practice documents without any user files.
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import sharp from 'sharp';
import fontkit from '@pdf-lib/fontkit';
import JSZip from 'jszip';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const directory = fileURLToPath(new URL('../public/examples/', import.meta.url));
const pdf = await PDFDocument.create();
pdf.setCreationDate(new Date('2026-01-01T00:00:00Z'));
pdf.setModificationDate(new Date('2026-01-01T00:00:00Z'));
const pixels = Buffer.alloc(1200 * 1600 * 3);
for (let y = 0; y < 1600; y++) for (let x = 0; x < 1200; x++) {
 const i = (y * 1200 + x) * 3;
 pixels[i] = x % 256; pixels[i + 1] = y % 256; pixels[i + 2] = (x + y) % 256;
}
const png = await sharp(pixels, {raw: {width: 1200, height: 1600, channels: 3}}).png().toBuffer();
const image = await pdf.embedPng(png);
pdf.addPage([612, 792]).drawImage(image, {x: 0, y: 0, width: 612, height: 792});
await mkdir(directory, {recursive: true});
await writeFile(directory + 'compression-sample.pdf', await pdf.save({useObjectStreams: false}));

const sample = await PDFDocument.create();
sample.setTitle("Project handoff checklist");
sample.setAuthor("MyFreePDFEditor");
sample.setCreationDate(new Date("2026-01-01T00:00:00Z"));
sample.setModificationDate(new Date("2026-01-01T00:00:00Z"));
const serif = await sample.embedFont(StandardFonts.TimesRoman);
const sans = await sample.embedFont(StandardFonts.Helvetica);
const bold = await sample.embedFont(StandardFonts.HelveticaBold);
const ink = rgb(0.16, 0.14, 0.13);
const grey = rgb(0.38, 0.34, 0.31);
const line = rgb(0.87, 0.83, 0.78);
const red = rgb(0.65, 0.18, 0.13);

function samplePage(number, title, subtitle) {
  const page = sample.addPage([595, 842]);
  page.drawText("PROJECT FILE  /  SAMPLE DOCUMENT", { x: 55, y: 777, size: 10, font: bold, color: red });
  page.drawText(title, { x: 55, y: 719, size: 37, font: serif, color: ink });
  page.drawText(subtitle, { x: 55, y: 681, size: 12, font: sans, color: grey });
  page.drawLine({ start: { x: 55, y: 650 }, end: { x: 540, y: 650 }, thickness: 1, color: line });
  page.drawLine({ start: { x: 55, y: 73 }, end: { x: 540, y: 73 }, thickness: 1, color: line });
  page.drawText("MyFreePDFEditor", { x: 55, y: 52, size: 10, font: bold, color: grey });
  page.drawText(`${number} / 2`, { x: 514, y: 52, size: 10, font: sans, color: grey });
  return page;
}

const checklist = samplePage(1, "Project handoff checklist", "A two-page document you can edit, sign or rearrange.");
checklist.drawText("Workspace update", { x: 55, y: 609, size: 20, font: serif, color: ink });
checklist.drawText("Project owner: Jamie Morgan", { x: 55, y: 574, size: 12, font: sans, color: ink });
checklist.drawText("Review date: 26 November 2026", { x: 55, y: 550, size: 12, font: sans, color: ink });
const tasks = [
  "Check the project details and record any corrections.",
  "Confirm final files are in the shared project folder.",
  "Review the notes and sign the approval page.",
];
tasks.forEach((task, index) => {
  const y = 477 - index * 44;
  checklist.drawRectangle({ x: 55, y: y - 2, width: 13, height: 13, borderWidth: 1, borderColor: grey });
  checklist.drawText(task, { x: 83, y, size: 12, font: sans, color: ink });
});
checklist.drawText("Notes", { x: 55, y: 294, size: 20, font: serif, color: ink });
for (const y of [263, 222, 181]) {
  checklist.drawLine({ start: { x: 55, y }, end: { x: 540, y }, thickness: 1, color: line });
}

const approval = samplePage(2, "Approval", "Sign below to confirm the project handoff.");
for (const [label, y] of [["Reviewed by", 540], ["Signature", 412], ["Date", 316]]) {
  approval.drawText(label, { x: 55, y: y + 35, size: 12, font: bold, color: ink });
  approval.drawLine({ start: { x: 55, y }, end: { x: 400, y }, thickness: 1, color: line });
}
await writeFile(directory + "editing-sample.pdf", await sample.save());

// A five-page practice file. Pages have distinct numbers, shapes and selectable
// labels so page order can be verified visually and by an independent PDF reader.
const pages = await PDFDocument.create();
pages.setTitle("MyFreePDFEditor / 01–05");
pages.setAuthor("MyFreePDFEditor");
pages.setCreationDate(new Date("2026-01-01T00:00:00Z"));
pages.setModificationDate(new Date("2026-01-01T00:00:00Z"));
const display = await pages.embedFont(StandardFonts.TimesRoman);
const caption = await pages.embedFont(StandardFonts.HelveticaBold);
const accents = [red, rgb(.14,.37,.35), rgb(.25,.33,.51), rgb(.57,.33,.12), rgb(.38,.25,.44)];
for (const [index, color] of accents.entries()) {
  const page = pages.addPage([420, 594]);
  const number = String(index + 1).padStart(2, "0");
  page.drawRectangle({ width: 420, height: 594, color: rgb(.985,.975,.95) });
  page.drawText("MyFreePDFEditor", { x: 34, y: 545, size: 12, font: caption, color: ink });
  page.drawText(number + " / 05", { x: 342, y: 545, size: 11, font: caption, color });
  page.drawText(number, { x: 27, y: 346, size: 192, font: display, color });
  for (let i = 0; i < 5; i++) {
    page.drawRectangle({ x: 34 + i * 72, y: 96, width: 64, height: 195 - i * 29,
      color: i <= index ? color : line });
  }
  page.drawText("PDF  /  " + number, { x: 34, y: 45, size: 12, font: caption, color: ink });
}
await writeFile(directory + "pages-sample.pdf", await pages.save());

// A digital page followed by an image-only page. Use the bundled font's
// outlines so the rendered scan is independent of the build machine's fonts.
const mixed = await PDFDocument.create();
mixed.setTitle("MyFreePDFEditor / TXT + OCR");
mixed.setAuthor("MyFreePDFEditor");
mixed.setCreationDate(new Date("2026-01-01T00:00:00Z"));
mixed.setModificationDate(new Date("2026-01-01T00:00:00Z"));
const digitalFont = await mixed.embedFont(StandardFonts.Helvetica);
mixed.addPage([420, 294]).drawText("PDF 104", { x: 54, y: 145, size: 36, font: digitalFont, color: ink });
const source = new URL("../node_modules/@fontsource/noto-sans/files/noto-sans-latin-400-normal.woff", import.meta.url);
const font = fontkit.create(await readFile(source));
const run = font.layout("PDF 205");
let pen = 0;
const paths = run.glyphs.map((glyph, i) => {
  const pos = run.positions[i];
  const transform = `translate(${pen + pos.xOffset} ${pos.yOffset})`;
  pen += pos.xAdvance;
  return `<path d="${glyph.path.toSVG()}" transform="${transform}"/>`;
});
const scale = 36 * 3 / font.unitsPerEm;
const scan = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1260" height="882">
  <rect width="100%" height="100%" fill="white"/>
  <g transform="translate(162 447) scale(${scale} -${scale})">${paths.join("")}</g>
</svg>`);
const scanImage = await mixed.embedPng(await sharp(scan).png().toBuffer());
mixed.addPage([420, 294]).drawImage(scanImage, { x: 0, y: 0, width: 420, height: 294 });
await writeFile(directory + "mixed-sample.pdf", await mixed.save());

// A completed, editable AcroForm lets visitors compare editable and fixed output.
const formPdf = await PDFDocument.create();
formPdf.setCreationDate(new Date("2026-01-01T00:00:00Z"));
formPdf.setModificationDate(new Date("2026-01-01T00:00:00Z"));
const form = formPdf.getForm();
const formPage = formPdf.addPage([420, 400]);
const formFont = await formPdf.embedFont(StandardFonts.Helvetica);
formPage.drawText("MyFreePDFEditor", { x: 36, y: 354, size: 12, font: formFont, color: red });
formPage.drawText("PDF / 104", { x: 36, y: 303, size: 28, font: formFont, color: ink });
const reference = form.createTextField("ID");
formPage.drawText("ID", { x: 36, y: 237, size: 12, font: formFont, color: grey });
reference.setText("ABC-104");
reference.addToPage(formPage, { x: 36, y: 190, width: 280, height: 34, borderColor: grey });
const confirm = form.createCheckBox("OK");
confirm.addToPage(formPage, { x: 36, y: 140, width: 21, height: 21, borderColor: grey });
confirm.check();
formPage.drawText("OK", { x: 70, y: 146, size: 14, font: formFont, color: ink });
form.updateFieldAppearances(formFont);
await writeFile(directory + "form-sample.pdf", await formPdf.save());

// Two distinct chart images make reordering easy to verify without personal photos.
for (const [i, color] of ["#a32e20", "#236054"].entries()) {
  const bars = Array.from({ length: 5 }, (_, n) => {
    const height = 60 + (i ? 4 - n : n) * 55;
    return `<rect x="${80 + n * 107}" y="${360 - height}" width="80" height="${height}" fill="${color}"/>`;
  });
  const image = sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="680" height="440">
    <rect width="100%" height="100%" fill="#faf7f0"/>${bars.join("")}
  </svg>`));
  await writeFile(directory + `chart-${i + 1}.png`, await image.clone().png().toBuffer());
  await writeFile(directory + `chart-${i + 1}.jpg`, await image.clone().jpeg({ quality: 91 }).toBuffer());
}

// A minimal WordprocessingML document with no external links, macros or tracking.
const zip = new JSZip();
const part = (path, xml) => zip.file(path, xml, { date: new Date("2026-01-01T00:00:00Z"), createFolders: false });
part("[Content_Types].xml", `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`);
part("_rels/.rels", `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`);
part("word/document.xml", `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p><w:r><w:rPr><w:b/><w:sz w:val="44"/></w:rPr><w:t>MyFreePDFEditor</w:t></w:r></w:p>
    <w:p><w:r><w:t>DOCX / 104</w:t></w:r></w:p>
    <w:p><w:r><w:t>ABC-104</w:t></w:r></w:p>
    <w:p><w:r><w:t>12 + 15 = 27</w:t></w:r></w:p>
  </w:body>
</w:document>`);
await writeFile(directory + "document-sample.docx", await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));

// Neutral page samples and local-language text for the five document tools.
async function practice(name, draw) {
  const doc = await PDFDocument.create();
  doc.setCreationDate(new Date("2026-01-01T00:00:00Z"));
  doc.setModificationDate(new Date("2026-01-01T00:00:00Z"));
  doc.registerFontkit(fontkit);
  const latin = await doc.embedFont(StandardFonts.Helvetica);
  await draw(doc, latin);
  await writeFile(directory + name + "-sample.pdf", await doc.save());
}

// Separate frames show why a single crop can hide the second page number.
await practice("margins", (doc, font) => {
  for (const [i, [x, y, width, height]] of [[78, 175, 405, 555], [120, 78, 420, 510], [55, 330, 485, 420]].entries()) {
    const page = doc.addPage([595, 842]);
    const accent = accents[i];
    page.drawRectangle({ x, y: y + height - 6, width, height: 6, color: accent });
    page.drawText("PDF / 0" + (i + 1), { x, y: y + height - 70, font, size: 36, color: ink });
    for (let k = 0; k < 5; k++) {
      page.drawRectangle({ x, y: y + height - 120 - k * 22, width: k === 4 ? width * .65 : width, height: 7, color: line });
      page.drawRectangle({ x: x + k * width / 5, y: y + 45, width: width / 6, height: (height - 285) * (.3 + k * .16), color: accent });
    }
    page.drawText("MyFreePDFEditor", { x, y, size: 11, font, color: ink });
    page.drawText("0" + (i + 1) + " / 03", { x: x + width - 41, y, size: 12, font, color: ink });
  }
});
await practice("blanks", (doc, font) => {
  for (let i=1;i<=4;i++) {
    const page=doc.addPage([595,842]);
    if (i%2) {
      page.drawText("PDF / 0"+i, {x:62,y:700,font,size:38,color:ink});
      for(let n=0;n<6;n++)page.drawRectangle({x:62,y:620-36*n,width:n%3===2?260:450,height:7,color:line});
    }
    if(i===4)page.drawEllipse({x:440,y:120,xScale:52,yScale:27,borderColor:rgb(.8,.8,.8),borderWidth:2});
  }
});
await practice("sizes", (doc, font) => {
  for (const [w,h,title] of [[612,792,"Letter"],[595,842,"A4"],[595,420,"A5"]]){
    const page=doc.addPage([w,h]);
    page.drawRectangle({x:24,y:24,width:w-48,height:h-48,borderColor:red,borderWidth:3});
    page.drawText(title,{x:52,y:h-110,size:38,font,color:ink});
    page.drawText("01  /  02  /  03",{x:52,y:60,size:18,font,color:ink});
  }
});
const demoRuns = [
  "2112141123131321131131231331211221321231221232211143112331112",
  "2112141123131321131131231331211221321231222232112122222331112",
];
await practice("labels", (doc,font) => {
  for(let i=1;i<=2;i++){
    const page=doc.addPage([595,842]);
    page.drawRectangle({x:48,y:370,width:282,height:423,borderColor:ink,borderWidth:2});
    page.drawText("DEMO  /  0"+i,{x:70,y:738,size:28,font,color:ink});
    page.drawText("A-104   >   B-20"+i,{x:70,y:640,size:20,font,color:ink});
    // Code 128-B. Fixed demo symbols with a checksum, never a carrier tracking ID.
    const runs=demoRuns[i-1];
    let x=77;
    for(const [n,run] of Array.from(runs).entries()){
      const width=Number(run)*2;
      if(n%2===0)page.drawRectangle({x,y:430,width,height:88,color:ink});
      x+=width;
    }
    page.drawText("DEMO-0"+i,{x:160,y:400,size:12,font,color:ink});
    page.drawText("00   /   0000",{x:48,y:187,size:22,font,color:red});
  }
});
const vocabulary = {
  en:["Estimate","Amount","Delivery","days","Review","Check the amount against the order","Confirm the delivery date","Item","Price"],
  nl:["Offerte","Bedrag","Levering","dagen","Controle","Vergelijk het bedrag met de bestelling","Bevestig de leverdatum","Artikel","Prijs"],
  de:["Angebot","Betrag","Lieferzeit","Tage","Prüfung","Betrag mit Bestellung abgleichen","Liefertermin bestätigen","Artikel","Preis"],
  fr:["Devis","Montant","Livraison","jours","Vérification","Vérifier le montant de la commande","Confirmer la date de livraison","Article","Prix"],
  es:["Presupuesto","Importe","Entrega","días","Revisión","Comprobar el importe del pedido","Confirmar la fecha de entrega","Artículo","Precio"],
  it:["Preventivo","Importo","Consegna","giorni","Verifica","Controllare il totale dell’ordine","Confermare la data di consegna","Articolo","Prezzo"],
  "pt-BR":["Orçamento","Valor","Entrega","dias","Revisão","Conferir o valor do pedido","Confirmar a data de entrega","Item","Preço"],
  id:["Penawaran","Jumlah","Pengiriman","hari","Pemeriksaan","Periksa jumlah pesanan","Konfirmasi tanggal pengiriman","Barang","Harga"],
  tr:["Teklif","Tutar","Teslimat","gün","Kontrol","Sipariş bedelini kontrol edin","Teslim tarihini teyit edin","Ürün","Fiyat"],
  pl:["Oferta","Kwota","Dostawa","dni","Kontrola","Sprawdź kwotę zamówienia","Potwierdź termin dostawy","Produkt","Cena"],
  hi:["भाव","रकम","समय","रोज","जाँच","कुल रकम जाँचें","तारीख तय करें","सामान","दाम"]
};
for (const [locale, words] of Object.entries(vocabulary)) {
  for (const name of ["old","new","notes"]) {
    await practice(locale+"-"+name,async (doc,latin)=>{
      const extra = ["tr","pl","hi"].includes(locale) ? await doc.embedFont(await readFile(new URL(
        "../node_modules/@fontsource/noto-sans/files/noto-sans-"+(locale==="hi"?"devanagari":"latin-ext")+"-400-normal.woff",import.meta.url)),{subset:true}) : null;
      const supported=new Set(latin.getCharacterSet());
      for(let i=1;i<=(name==="notes"?2:1);i++){
        const page=doc.addPage([595,842]);
        function row(text,y,size=14,x=60){
          const runs=[];
          for (const char of text) {
            const font=supported.has(char.codePointAt(0))?latin:extra;
            if(!font)throw Error("Missing practice font for "+locale);
            if(runs.at(-1)?.font===font)runs.at(-1).text+=char;
            else runs.push({text:char,font});
          }
          for(const run of runs){
            page.drawText(run.text,{x,y,size,font:run.font,color:ink});
            x+=run.font.widthOfTextAtSize(run.text,size);
          }
        }
        row("DEMO / 104",806,10);
        if(name==="notes"){
          row(words[4]+" "+i,685,30);
          row("- "+words[5],610);
          row("- "+words[6],580);
          row(words[7],510);row(words[8],510,14,310);
          row("A-0"+i,482);row("120",482,14,310);
          row("B-0"+i,454);row("145",454,14,310);
        } else {
          row(words[0]+" 104",685,30);
          row(words[1]+" "+(name==="old"?120:145),610);
          row(words[2]+" "+(name==="old"?3:5)+" "+words[3],578);
        }
        row(i+" / "+(name==="notes"?2:1),40,10);
      }
    });
  }
}

// Wholly synthetic phone viewer. Two distinct symbols belong together on the
// left of a perforation. The square and receipt lines on the right are decoys.
const phoneBars = demoRuns.map((runs, i) => {
  let x=128;
  return Array.from(runs, (n,j) => {
    const width=Number(n)*2;
    const rect=j%2===0 ? `<rect x="${x}" y="${i?1150:950}" width="${width}" height="${i?38:108}"/>` : "";
    x+=width;
    return rect;
  }).join("");
}).join("");
const code = Array.from({length:441},(_,i) => {
  const x=i%21,y=Math.floor(i/21);
  return ((i*13+x*y)%17<8) ? `<rect x="${684+6*x}" y="${800+6*y}" width="6" height="6"/>` : "";
}).join("");
const screen = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="1920">
 <rect width="960" height="1920" fill="#141414"/>
 <g fill="#555"><circle cx="60" cy="85" r="31"/><rect x="330" y="69" width="300" height="28" rx="14"/><rect x="236" y="1790" width="488" height="82" rx="41"/></g>
 <rect x="4" y="575" width="952" height="670" fill="white"/>
 <path d="M488 599V1220M518 599V1220" stroke="#272727" stroke-width="2" stroke-dasharray="6 6"/>
 <g fill="#222">
  <path d="M78 647H407M78 779H407M78 855H407" stroke="#303030" stroke-width="3"/>
  <path d="M83 679H242M83 710H359M83 741H314M83 812H301M83 887H324M134 1107H346" stroke="#555" stroke-width="13"/>
  ${phoneBars}
 </g>
 <g fill="#8f3025">${code}<path d="M610 696H878M592 1006H892M592 1041H879M592 1076H817" stroke="#8f3025" stroke-width="14"/></g>
</svg>`;
await writeFile(directory+"label-screen.png",await sharp(Buffer.from(screen)).png().toBuffer());

// A rotated three-symbol label above the fold, below a fragment of another sheet.
const sideways = [0,1,0].map((id,i)=>{
  let x=80;
  return Array.from(demoRuns[id],(n,j)=>{
    const width=Number(n)*(i?3:2);
    const bar=j%2===0 ? `<rect x="${x}" y="${335+i*108}" width="${width}" height="${i?76:40}"/>`:"";
    x+=width;
    return bar;
  }).join("");
}).join("");
const fold = `<svg xmlns="http://www.w3.org/2000/svg" width="760" height="1600">
  <rect width="760" height="1600" fill="#121212"/>
  <rect width="760" height="168" fill="#797979"/>
  <rect x="7" y="168" width="746" height="218" fill="white"/>
  <rect x="15" y="400" width="730" height="1032" fill="white"/>
  <g transform="translate(15 916) rotate(-90)" fill="#191919">
    <path d="M75 48H230M75 98H415M75 126H395M75 150H274M75 216H360" stroke="#444" stroke-width="12"/>
    <path d="M62 183H454M62 304H454" stroke="#555" stroke-width="2"/>
    <path d="M75 264H414" stroke="#222" stroke-width="32"/>
    ${sideways}
  </g>
  <path d="M25 916H734" stroke="#222" stroke-width="3"/>
  <path d="M250 924H510M85 1008H160M445 1008H508M85 1102H650M85 1125H635M85 1148H661M85 1171H467M85 1290H315M384 1290H621" stroke="#963322" stroke-width="7"/>
</svg>`;
await writeFile(directory+"fold-screen.png",await sharp(Buffer.from(fold)).png().toBuffer());
