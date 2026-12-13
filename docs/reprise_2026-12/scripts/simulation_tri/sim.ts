// Simulation d'une année synthétique : lecture seule des fonctions de app/src/lib/tri.ts.
import { AUCUNE_REGLE, decouper, arborescence, OPTIONS_TRI_DEFAUT, type PhotoTri } from '/home/tony/photo-album-assistant/app/src/lib/tri.ts';

let graine = 12345;
const alea = () => ((graine = (graine * 1664525 + 1013904223) >>> 0) / 2 ** 32);
const entre = (a: number, b: number) => a + alea() * (b - a);
const ent = (a: number, b: number) => Math.floor(entre(a, b + 1));
const gauss = () => Math.sqrt(-2 * Math.log(1 - alea())) * Math.cos(2 * Math.PI * alea());
const M_LAT = 1 / 111_320;
const deplace = (p: { lat: number; lon: number }, mNord: number, mEst: number) => ({ lat: p.lat + mNord * M_LAT, lon: p.lon + (mEst * M_LAT) / Math.cos((p.lat * Math.PI) / 180) });
const autour = (p: { lat: number; lon: number }, sigmaM: number) => deplace(p, gauss() * sigmaM, gauss() * sigmaM);
const aKm = (p: { lat: number; lon: number }, km: number) => { const a = entre(0, 2 * Math.PI); return deplace(p, Math.cos(a) * km * 1000, Math.sin(a) * km * 1000); };
const deux = (n: number) => String(n).padStart(2, '0');
const iso = (jour: Date, minutes: number) => { const d = new Date(jour.getTime() + minutes * 60000); return `${d.getUTCFullYear()}-${deux(d.getUTCMonth() + 1)}-${deux(d.getUTCDate())}T${deux(d.getUTCHours())}:${deux(d.getUTCMinutes())}:${deux(d.getUTCSeconds())}`; };
const jour = (n: number) => new Date(Date.UTC(2025, 0, 1 + n));


const MAISON = { lat: 46.8, lon: 6.9 };
const GRANDS_PARENTS = deplace(MAISON, 9000, 8000);
type P = PhotoTri & { genre: string };
function annee(o: { derive: number; deuxTelephones: boolean; whatsapp: number }): P[] {
  graine = 12345;
  const photos: P[] = [];
  let no = 0;
  const ajouter = (genre: string, date: string, gps?: { lat: number; lon: number }, nom?: string) => photos.push({ id: `p${String(++no).padStart(5, '0')}`, nom: nom ?? `IMG_${no}.jpg`, date, ...(gps ? { gps } : {}), genre });
  /** `n` photos à partir de `debut` (minutes), espacées de a à b minutes (cumulées) ; rend la minute de la dernière. */
  const serie = (genre: string, j: number, debut: number, n: number, a: number, b: number, gps: () => { lat: number; lon: number } | undefined, nom?: () => string | undefined) => {
    let t = debut;
    for (let i = 0; i < n; i++) { ajouter(genre, iso(jour(j), t), gps(), nom?.()); t += ent(a, b); }
    return t;
  };
  const occupe = new Map<number, string>();
  const reserver = (j: number, duree: number, quoi: string) => { for (let k = 0; k < duree; k++) occupe.set(j + k, quoi); };
  const libre = (): number => { for (;;) { const j = ent(0, 364); if (!occupe.has(j)) return j; } };
  const ete = 195, ski = 45, we = 130, weAppareil = 270;
  reserver(ete, 14, 'voyage'); reserver(ski, 7, 'voyage'); reserver(we, 2, 'voyage'); reserver(weAppareil, 3, 'voyage'); reserver(357, 2, 'noel');

  // Été : 14 jours à ~500 km, 3 bases, deux séries par jour ; 30 % des photos d'un appareil sans GPS.
  const sud = deplace(MAISON, -450_000, 300_000);
  const bases = [sud, deplace(sud, 40_000, 30_000), deplace(sud, -60_000, 80_000)];
  for (let k = 0; k < 14; k++) for (const debut of [9 * 60 + 30, 15 * 60]) { const lieu = aKm(bases[Math.floor(k / 5)], entre(0, 12)); serie('ete', ete + k, debut, ent(6, 14), 2, 9, () => (alea() < 0.3 ? undefined : autour(lieu, 150))); }
  // Ski : 7 jours à ~130 km, un seul lieu, le 4e jour sans photo.
  const station = deplace(MAISON, -90_000, 95_000);
  for (let k = 0; k < 7; k++) if (k !== 3) serie('ski', ski + k, 10 * 60, ent(5, 15), 3, 12, () => autour(station, 800));
  // Week-end à ~115 km (téléphone).
  const ville = deplace(MAISON, 100_000, -60_000);
  for (let k = 0; k < 2; k++) serie('weekend', we + k, 10 * 60, ent(15, 30), 2, 8, () => autour(ville, 600));
  // Week-end de 3 jours pris seulement à l'appareil photo (aucun GPS), matin et après-midi.
  for (let k = 0; k < 3; k++) for (const debut of [10 * 60, 15 * 60 + 30]) serie('weekend_appareil', weAppareil + k, debut, ent(8, 16), 2, 6, () => undefined, () => `DSC0${no}.JPG`);
  // Noël à la maison : 24 et 25 décembre.
  for (const j of [357, 358]) serie('noel', j, 17 * 60, ent(25, 40), 1, 5, () => (alea() < 0.15 ? undefined : autour(MAISON, 25)));
  // 60 sorties locales (2 à 40 km) de 5 à 40 photos, entre 9 h et 18 h.
  for (let s = 0; s < 60; s++) { const j = libre(); reserver(j, 1, 'sortie'); const lieu = aKm(MAISON, entre(2, 40)); serie('sortie', j, ent(9 * 60, 14 * 60), ent(5, 40), 1, 5, () => (alea() < 0.05 ? undefined : autour(lieu, 200))); }
  // 15 visites chez les grands-parents (à ~12 km), 5 à 20 photos entre midi et 16 h.
  for (let s = 0; s < 15; s++) { const j = libre(); reserver(j, 1, 'sortie'); serie('grands_parents', j, 12 * 60, ent(5, 20), 2, 10, () => autour(GRANDS_PARENTS, 20)); }
  // 40 petits moments tout près de la maison (place de jeux, école, promenade : 300 m à 1,5 km), 1 à 4 photos le matin.
  for (let s = 0; s < 40; s++) { const j = libre(); reserver(j, 1, 'pres'); const lieu = aKm(MAISON, entre(0.3, 1.5)); serie('tout_pres', j, ent(9 * 60, 11 * 60), ent(1, 4), 1, 4, () => autour(lieu, 30)); }
  // 180 fois des photos à la maison (1 à 8) : le soir un jour de sortie, l'après-midi un jour « tout près », sinon à toute heure.
  // GPS bruité (σ = 25 m) ; `derive` : part des positions à 200–600 m ; 15 % sans GPS.
  for (let s = 0; s < 180; s++) {
    const j = ent(0, 364); const quoi = occupe.get(j);
    if (quoi === 'voyage' || quoi === 'noel') continue;
    const debut = quoi === 'sortie' ? ent(19 * 60 + 30, 21 * 60) : quoi === 'pres' ? ent(14 * 60, 19 * 60) : ent(8 * 60, 20 * 60);
    serie('maison', j, debut, ent(1, 8), 1, 12, () => { const r = alea(); return r < 0.15 ? undefined : r < 0.15 + o.derive ? aKm(MAISON, entre(0.2, 0.6)) : autour(MAISON, 25); });
  }
  // Deux téléphones : 20 jours de sortie où l'autre parent prend 2 à 5 photos à la maison au même moment.
  if (o.deuxTelephones) { let n = 0; for (const [j, quoi] of occupe) if (quoi === 'sortie' && n++ < 20) serie('maison_2e_tel', j, 13 * 60, ent(2, 5), 20, 50, () => autour(MAISON, 25)); }
  // Images WhatsApp : date tirée du nom (sans heure), pas de GPS.
  for (let s = 0; s < o.whatsapp; s++) { const d = jour(ent(0, 364)); const ymd = `${d.getUTCFullYear()}-${deux(d.getUTCMonth() + 1)}-${deux(d.getUTCDate())}`; ajouter('whatsapp', ymd, undefined, `IMG-${ymd.replaceAll('-', '')}-WA${String(s).padStart(4, '0')}.jpg`); }
  return photos;
}
let photos: P[] = [];
let genreDe = new Map<string, string>();
const charger = (p: P[]) => { photos = p; genreDe = new Map(p.map((x) => [x.id, x.genre])); };
const lieux = (rayon: number, avecGP: boolean) => [
  { id: 'maison', nom: 'Maison', lat: MAISON.lat, lon: MAISON.lon, rayon_m: rayon, domicile: true, un_seul_dossier: false, notes: '' },
  ...(avecGP ? [{ id: 'gp', nom: 'Chez_Grands_Parents', lat: GRANDS_PARENTS.lat, lon: GRANDS_PARENTS.lon, rayon_m: 150, domicile: false, un_seul_dossier: false, notes: '' }] : []),
];

function bilan(titre: string, l: ReturnType<typeof lieux>, o = OPTIONS_TRI_DEFAUT) {
  const d = decouper(photos, l as never, o, [], AUCUNE_REGLE);
  const a = arborescence(d, () => 'Commune', o);
  const tailles = a.map((x) => x.photos.length);
  const sortes = { voyage: 0, sortie: 0, maison: 0, sans_lieu: 0 } as Record<string, number>;
  for (const x of a) sortes[x.sorte]++;
  const voyages = d.morceaux.filter((m) => m.sorte === 'voyage');
  const petits = (n: number) => tailles.filter((t) => t < n).length;
  console.log(`\n=== ${titre}`);
  console.log(`photos: ${photos.length} ; dossiers feuilles: ${a.length} (voyage/étapes: ${sortes.voyage}, sorties: ${sortes.sortie}, maison: ${sortes.maison}, sans lieu: ${sortes.sans_lieu})`);
  console.log(`voyages détectés: ${voyages.length} → ${voyages.map((v) => `${v.du}..${v.au} (${v.photos.length} ph., ${v.etapes?.length} étapes)`).join(' | ')}`);
  console.log(`dossiers de 1 photo: ${petits(2)} ; de moins de 3: ${petits(3)} ; de moins de 5 (seuil « petit dossier »): ${petits(5)}`);
  // D'où viennent les petits dossiers (< 5 photos) ?
  const origine = new Map<string, number>();
  for (const x of a) if (x.photos.length < 5) { const g = [...new Set(x.photos.map((id) => genreDe.get(id)))].sort().join('+'); origine.set(`${x.sorte}:${g}`, (origine.get(`${x.sorte}:${g}`) ?? 0) + 1); }
  console.log('petits dossiers par sorte:genre →', [...origine].sort((x, y) => y[1] - x[1]).map(([k, n]) => `${k}=${n}`).join(', '));
  // Où finissent certains genres ?
  for (const g of ['weekend_appareil', 'whatsapp', 'ete', 'ski', 'tout_pres', 'maison']) {
    const dossiers = a.filter((x) => x.photos.some((id) => genreDe.get(id) === g));
    const parSorte = new Map<string, number>();
    for (const x of dossiers) parSorte.set(x.sorte, (parSorte.get(x.sorte) ?? 0) + 1);
    console.log(`  ${g}: ${photos.filter((p) => p.genre === g).length} photos dans ${dossiers.length} dossiers (${[...parSorte].map(([k, n]) => `${k}:${n}`).join(', ')})`);
  }
  return a;
}


const montrer = (a: ReturnType<typeof bilan>, g: string) => a.filter((x) => x.photos.some((id) => genreDe.get(id) === g)).map((x) => `${x.chemin.join('/')}(${x.photos.length})`).join(' ; ');
charger(annee({ derive: 0.03, deuxTelephones: false, whatsapp: 150 }));
const a1 = bilan('A. Référence : maison (150 m) + grands-parents enregistrés, 3 % de positions qui dérivent, 150 images WhatsApp', lieux(150, true));
console.log('week-end à l’appareil photo →', montrer(a1, 'weekend_appareil'));
console.log('ski →', montrer(a1, 'ski'));
console.log('été →', montrer(a1, 'ete'));
bilan('B. Comme A, grands-parents non enregistrés', lieux(150, false));
bilan('C. Comme A, sans aucune configuration (pas de maison)', []);
charger(annee({ derive: 0, deuxTelephones: false, whatsapp: 0 }));
bilan('D. Cas idéal : aucun GPS qui dérive, aucune image WhatsApp', lieux(150, true));
charger(annee({ derive: 0.03, deuxTelephones: true, whatsapp: 150 }));
bilan('E. Comme A, avec un second téléphone resté à la maison pendant 20 sorties', lieux(150, true));
