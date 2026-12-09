// Fabrique un dossier « rangé à la main » d'essai pour mesurer_tri.mjs, à partir de l'année synthétique :
// un sous-dossier par vraie sortie, de petits fichiers JPEG avec un vrai bloc EXIF (date, position, modèle),
// les images de messagerie sans EXIF (date dans le nom), plus `config/config.json` et `config/famille.ics`.
//   node fabriquer_jeu.mjs DOSSIER_DE_SORTIE
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { annee } from './annee.mjs';

const IMAGE = Buffer.from('/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=', 'base64');

/** Bloc TIFF (petit-boutiste) fait de répertoires `{ etiquette: [type, valeur] }` ; un pointeur vers un autre répertoire est `['ifd', nom]`. */
function tiff(repertoires) {
  const noms = Object.keys(repertoires);
  const tailles = noms.map((n) => 2 + Object.keys(repertoires[n]).length * 12 + 4);
  const debuts = [];
  let pos = 8;
  for (const t of tailles) { debuts.push(pos); pos += t; }
  const donnees = [];
  let posDonnees = pos;
  const blocs = [];
  noms.forEach((n, k) => {
    const entrees = Object.entries(repertoires[n]).map(([e, v]) => [Number(e), v]).sort((a, b) => a[0] - b[0]);
    const b = Buffer.alloc(tailles[k]);
    b.writeUInt16LE(entrees.length, 0);
    entrees.forEach(([etiquette, [type, valeur]], i) => {
      const o = 2 + i * 12;
      b.writeUInt16LE(etiquette, o);
      if (type === 'ifd') { b.writeUInt16LE(4, o + 2); b.writeUInt32LE(1, o + 4); b.writeUInt32LE(debuts[noms.indexOf(valeur)], o + 8); return; }
      let octets;
      let nombre;
      if (type === 'ascii') { octets = Buffer.from(`${valeur}\0`, 'latin1'); nombre = octets.length; b.writeUInt16LE(2, o + 2); }
      else { octets = Buffer.alloc(valeur.length * 8); valeur.forEach(([num, den], j) => { octets.writeUInt32LE(num, j * 8); octets.writeUInt32LE(den, j * 8 + 4); }); nombre = valeur.length; b.writeUInt16LE(5, o + 2); }
      b.writeUInt32LE(nombre, o + 4);
      if (octets.length <= 4) octets.copy(b, o + 8);
      else { b.writeUInt32LE(posDonnees, o + 8); const pair = octets.length % 2 ? Buffer.concat([octets, Buffer.alloc(1)]) : octets; donnees.push(pair); posDonnees += pair.length; }
    });
    blocs.push(b);
  });
  const tete = Buffer.from([0x49, 0x49, 0x2a, 0x00, 8, 0, 0, 0]);
  return Buffer.concat([tete, ...blocs, ...donnees]);
}
const dms = (v) => { const a = Math.abs(v); const d = Math.floor(a); const mi = Math.floor((a - d) * 60); const s = Math.round(((a - d) * 60 - mi) * 60 * 1e5); return [[d, 1], [mi, 1], [s, 100000]]; };
function jpeg(p) {
  const r = { ifd0: { 0x010f: ['ascii', p.appareil === 'Reflex' ? 'Canon' : 'samsung'], 0x0110: ['ascii', p.appareil], 0x8769: ['ifd', 'exif'] }, exif: { 0x9003: ['ascii', p.date.replace(/-/g, ':').replace('T', ' ')] } };
  if (p.gps) {
    r.ifd0[0x8825] = ['ifd', 'gps'];
    r.gps = { 1: ['ascii', p.gps.lat >= 0 ? 'N' : 'S'], 2: ['rationnel', dms(p.gps.lat)], 3: ['ascii', p.gps.lon >= 0 ? 'E' : 'W'], 4: ['rationnel', dms(p.gps.lon)] };
  }
  const corps = Buffer.concat([Buffer.from('Exif\0\0', 'latin1'), tiff(r)]);
  const app1 = Buffer.alloc(4);
  app1.writeUInt16BE(0xffe1, 0);
  app1.writeUInt16BE(corps.length + 2, 2);
  return Buffer.concat([IMAGE.subarray(0, 2), app1, corps, IMAGE.subarray(2)]);
}

const sortie = process.argv[2];
if (!sortie) { console.error('usage : node fabriquer_jeu.mjs DOSSIER_DE_SORTIE'); process.exit(2); }
const jeu = annee();
const racine = join(sortie, 'annee_rangee');
for (const p of jeu.photos) {
  const messagerie = p.date.length <= 10;
  const fichier = join(racine, ...p.vrai.split('/'), messagerie ? p.nom : `${p.id}_${p.nom}`);
  mkdirSync(dirname(fichier), { recursive: true });
  writeFileSync(fichier, messagerie ? IMAGE : jpeg(p));
}
// Un dossier BESTOF (copies) et un dossier technique : ils doivent être ignorés.
mkdirSync(join(racine, 'BESTOF'), { recursive: true });
writeFileSync(join(racine, 'BESTOF', 'copie.jpg'), jpeg(jeu.photos[0]));
mkdirSync(join(racine, '_a_supprimer'), { recursive: true });
writeFileSync(join(racine, '_a_supprimer', 'floue.jpg'), jpeg(jeu.photos[1]));

mkdirSync(join(sortie, 'config'), { recursive: true });
writeFileSync(join(sortie, 'config', 'config.json'), JSON.stringify({ version: 1, lieux_connus: jeu.lieux, appareils: [], calendriers: [{ fichier: 'famille.ics', nom: 'Famille', actif: true, inclure_recurrents: false }] }, null, 1));
const compact = (d) => d.replace(/[-:]/g, '');
const lendemain = (j) => new Date(Date.parse(`${j}T12:00:00Z`) + 86_400_000).toISOString().slice(0, 10);
const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//essai//FR'];
jeu.evts.forEach((e, i) => {
  ics.push('BEGIN:VEVENT', `UID:${i}@essai`, `SUMMARY:${e.titre}`);
  if (e.journee) ics.push(`DTSTART;VALUE=DATE:${compact(e.debut)}`, `DTEND;VALUE=DATE:${compact(lendemain(e.fin))}`);
  else ics.push(`DTSTART:${compact(e.debut)}`, `DTEND:${compact(e.fin)}`);
  if (e.recurrent) ics.push('RRULE:FREQ=WEEKLY;COUNT=1');
  ics.push('END:VEVENT');
});
ics.push('END:VCALENDAR');
writeFileSync(join(sortie, 'config', 'famille.ics'), ics.join('\r\n'));
console.log(`${jeu.photos.length} photos écrites dans ${racine} ; configuration et calendrier dans ${join(sortie, 'config')}`);
