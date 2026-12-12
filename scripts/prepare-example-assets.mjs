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
