// Essai : pdf-lib, N photos de 12 MP en pleine définition, une par page (A4 paysage + 3 mm de fond perdu).
// Mesure la durée, la mémoire, et vérifie que les octets JPEG sont repris tels quels (pas de recompression).
import { readFileSync, writeFileSync } from 'node:fs';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

const N = Number(process.argv[2] ?? 100);
const mm = (v) => (v * 72) / 25.4;
const L = mm(297 + 6);
const H = mm(210 + 6);
const mo = (o) => Math.round(o / 1048576);
const memoire = () => {
  const m = process.memoryUsage();
  return `rss ${mo(m.rss)} Mo, arrayBuffers ${mo(m.arrayBuffers)} Mo, tas ${mo(m.heapUsed)} Mo`;
};

const sources = Array.from({ length: 8 }, (_, i) => readFileSync(`jpeg/p${i}.jpg`));
const t0 = performance.now();
const doc = await PDFDocument.create();
const police = await doc.embedFont(StandardFonts.Helvetica);
let pic = 0;
for (let i = 0; i < N; i++) {
  // Copie : dans l'application, chaque photo est un fichier différent lu en mémoire.
  const octets = new Uint8Array(sources[i % 8]);
  const image = await doc.embedJpg(octets);
  const page = doc.addPage([L, H]);
  const e = Math.max(L / image.width, H / image.height);
  page.drawImage(image, { x: (L - image.width * e) / 2, y: (H - image.height * e) / 2, width: image.width * e, height: image.height * e });
  page.drawText(`Photo ${i + 1}`, { x: mm(15), y: mm(12), size: 10, font: police, color: rgb(1, 1, 1) });
  pic = Math.max(pic, process.memoryUsage().rss);
}
const t1 = performance.now();
console.log(`N=${N} : incorporation ${Math.round(t1 - t0)} ms ; ${memoire()}`);
const pdf = await doc.save({ useObjectStreams: false });
const t2 = performance.now();
pic = Math.max(pic, process.memoryUsage().rss);
console.log(`save() ${Math.round(t2 - t1)} ms ; PDF ${mo(pdf.length)} Mo ; ${memoire()} ; pic rss ${mo(pic)} Mo`);
// Les octets du premier JPEG se retrouvent-ils tels quels dans le PDF ?
const tampon = Buffer.from(pdf.buffer, pdf.byteOffset, pdf.length);
const position = tampon.indexOf(sources[0]);
console.log(`JPEG n° 1 retrouvé octet pour octet dans le PDF : ${position >= 0 ? 'oui' : 'NON'} (position ${position})`);
console.log(`/DCTDecode présent : ${tampon.indexOf('/DCTDecode') >= 0}`);
if (process.argv[3]) writeFileSync(process.argv[3], pdf);
