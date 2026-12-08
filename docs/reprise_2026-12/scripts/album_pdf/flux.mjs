// Essai : écrivain PDF minimal « au fil de l'eau ». Chaque JPEG est copié tel quel (DCTDecode)
// depuis son fichier vers la sortie, sans jamais tenir le PDF entier en mémoire.
// Dans le navigateur : File.stream() → FileSystemWritableFileStream (même principe).
// Chaque photo est RECADRÉE par un rectangle de découpe (re W n) : aucun réencodage.
import { createReadStream, createWriteStream, statSync, openSync, readSync, closeSync } from 'node:fs';
import { once } from 'node:events';

const N = Number(process.argv[2] ?? 100);
const SORTIE = process.argv[3] ?? 'flux.pdf';
const mm = (v) => (v * 72) / 25.4;
const FOND = mm(3);
const L = mm(297) + 2 * FOND;
const H = mm(210) + 2 * FOND;
const mo = (o) => Math.round(o / 1048576);

/** Dimensions d'un JPEG lues dans son en-tête (segments SOF), sans le décoder. */
function dimensions(chemin) {
  const fd = openSync(chemin, 'r');
  const t = Buffer.alloc(65536);
  readSync(fd, t, 0, t.length, 0);
  closeSync(fd);
  let i = 2;
  while (i < t.length - 9) {
    const m = t[i + 1];
    const taille = t.readUInt16BE(i + 2);
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { h: t.readUInt16BE(i + 5), l: t.readUInt16BE(i + 7), composantes: t[i + 9] };
    i += 2 + taille;
  }
  throw new Error('SOF introuvable');
}

const sortie = createWriteStream(SORTIE);
let position = 0;
const decalages = [];
async function ecrire(morceau) {
  const b = typeof morceau === 'string' ? Buffer.from(morceau, 'latin1') : morceau;
  position += b.length;
  if (!sortie.write(b)) await once(sortie, 'drain');
}
async function objet(n, corps) {
  decalages[n] = position;
  await ecrire(`${n} 0 obj\n${corps}\nendobj\n`);
}

const t0 = performance.now();
let pic = 0;
await ecrire('%PDF-1.7\n%\xE2\xE3\xCF\xD3\n');
// Numéros : 1 catalogue, 2 pages, 3 police ; puis par page : page, contenu, image.
const numPage = (i) => 4 + i * 3;
await objet(3, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
for (let i = 0; i < N; i++) {
  const chemin = `jpeg/p${i % 8}.jpg`;
  const { l, h, composantes } = dimensions(chemin);
  const taille = statSync(chemin).size;
  const p = numPage(i);
  // Cadre de la photo : pleine page à fond perdu une fois sur deux, sinon un cadre 3:2 centré (recadrage par découpe).
  const cadre = i % 2 ? { x: mm(40), y: mm(40), l: mm(180), h: mm(120) } : { x: 0, y: 0, l: L, h: H };
  const e = Math.max(cadre.l / l, cadre.h / h);
  const dx = cadre.x + (cadre.l - l * e) / 2;
  const dy = cadre.y + (cadre.h - h * e) / 2;
  const contenu =
    `q ${cadre.x.toFixed(2)} ${cadre.y.toFixed(2)} ${cadre.l.toFixed(2)} ${cadre.h.toFixed(2)} re W n ` +
    `${(l * e).toFixed(2)} 0 0 ${(h * e).toFixed(2)} ${dx.toFixed(2)} ${dy.toFixed(2)} cm /Im Do Q\n` +
    `BT /F1 9 Tf ${mm(43).toFixed(2)} ${mm(30).toFixed(2)} Td (Photo ${i + 1}) Tj ET\n`;
  await objet(
    p,
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${L.toFixed(2)} ${H.toFixed(2)}] /TrimBox [${FOND.toFixed(2)} ${FOND.toFixed(2)} ${(L - FOND).toFixed(2)} ${(H - FOND).toFixed(2)}] /BleedBox [0 0 ${L.toFixed(2)} ${H.toFixed(2)}] ` +
      `/Resources << /XObject << /Im ${p + 2} 0 R >> /Font << /F1 3 0 R >> >> /Contents ${p + 1} 0 R >>`,
  );
  await objet(p + 1, `<< /Length ${contenu.length} >>\nstream\n${contenu}endstream`);
  // Image : dictionnaire, puis les octets du fichier JPEG recopiés tels quels.
  decalages[p + 2] = position;
  await ecrire(
    `${p + 2} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${l} /Height ${h} /ColorSpace ${composantes === 1 ? '/DeviceGray' : composantes === 4 ? '/DeviceCMYK' : '/DeviceRGB'} /BitsPerComponent 8 /Filter /DCTDecode /Length ${taille} >>\nstream\n`,
  );
  for await (const morceau of createReadStream(chemin, { highWaterMark: 1 << 20 })) await ecrire(morceau);
  await ecrire('\nendstream\nendobj\n');
  pic = Math.max(pic, process.memoryUsage().rss);
}
await objet(2, `<< /Type /Pages /Count ${N} /Kids [${Array.from({ length: N }, (_, i) => `${numPage(i)} 0 R`).join(' ')}] >>`);
await objet(1, '<< /Type /Catalog /Pages 2 0 R >>');
const total = 4 + N * 3;
const debutXref = position;
let xref = `xref\n0 ${total}\n0000000000 65535 f \n`;
for (let n = 1; n < total; n++) xref += `${String(decalages[n]).padStart(10, '0')} 00000 n \n`;
await ecrire(`${xref}trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${debutXref}\n%%EOF\n`);
sortie.end();
await once(sortie, 'finish');
console.log(`N=${N} : ${Math.round(performance.now() - t0)} ms ; PDF ${mo(position)} Mo ; pic rss ${mo(pic)} Mo`);
