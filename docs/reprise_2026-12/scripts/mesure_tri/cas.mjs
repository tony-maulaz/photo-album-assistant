// Cas par cas : de petits jeux de photos écrits à la main, passés dans le découpage de l'application
// (`decouper` + `arborescence`, code réel) puis dans le prototype durci. Chaque cas montre les dossiers produits.
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { installer, trouverApp } from './mesurer_tri.mjs';
installer(trouverApp(null, [dirname(fileURLToPath(import.meta.url))]));
const tri = await import('app:lib/tri');
const { decouperDurci, TOUS } = await import('./tri_durci.ts');
const o = tri.OPTIONS_TRI_DEFAUT;

const M = { lat: 46.8, lon: 6.9 };
const m = (p, nord, est) => ({ lat: p.lat + nord / 111_320, lon: p.lon + est / (111_320 * Math.cos((p.lat * Math.PI) / 180)) });
const km = (nord, est) => m(M, nord * 1000, est * 1000);
const LIEUX = [{ id: 'maison', nom: 'Maison', lat: M.lat, lon: M.lon, rayon_m: 150, domicile: true, un_seul_dossier: false, notes: '' }, { id: 'parents', nom: 'Chez_Parents', ...km(-50, -49), rayon_m: 150, domicile: false, un_seul_dossier: false, notes: '' }];
let no = 0;
const deux = (n) => String(n).padStart(2, '0');
/** `n` photos le jour `j` (« MM-JJ ») à partir de `h` (heures décimales), toutes les `pas` minutes, en `lieu` (ou sans position). */
const serie = (j, h, n, pas, lieu, appareil = 'TelA', nom) => Array.from({ length: n }, (_, i) => {
  const t = Math.round(h * 60 + i * pas);
  return { id: `p${String(++no).padStart(4, '0')}`, nom: nom ?? `IMG_${no}.jpg`, date: `2025-${j}T${deux(Math.floor(t / 60))}:${deux(t % 60)}:00`, ...(lieu ? { gps: m(lieu, (i % 5) * 8, (i % 3) * 8) } : {}), appareil };
});
const recue = (j) => ({ id: `p${String(++no).padStart(4, '0')}`, nom: `IMG-2025${j.replace('-', '')}-WA0001.jpg`, date: `2025-${j}` });
const noms = (d, evts = []) => tri.arborescence(d, () => 'Commune', o, evts).map((x) => `${x.chemin.join('/')} (${x.photos.length})`).join(' | ');
function cas(titre, photos, lieux = LIEUX, evts = []) {
  console.log(`\n${titre}`);
  console.log(`  application : ${noms(tri.decouper(photos, lieux, o, [], tri.AUCUNE_REGLE), evts)}`);
  const d = decouperDurci(photos, lieux, o, { ...TOUS, calendrier: evts.length > 0 }, evts);
  console.log(`  prototype   : ${noms(d, evts)}`);
}

cas('C1. Une image de messagerie un jour sans autre photo ; une autre un jour de sortie (16 km) ; une autre pendant un voyage',
  [recue('03-04'), ...serie('03-10', 10, 8, 5, km(12, 10)), recue('03-10'), ...serie('04-05', 10, 6, 10, km(90, 60)), ...serie('04-06', 10, 6, 10, km(90, 60)), recue('04-06')]);
cas('C2. Six photos à la maison en une demi-heure, dont une avec une position qui dérive à 300 m',
  [...serie('03-04', 15, 3, 5, M), ...serie('03-04', 15.25, 1, 1, km(0.3, 0)), ...serie('03-04', 15.3, 2, 5, M)]);
cas('C3. Trois photos à la place de jeux à 400 m, puis deux à la maison le soir',
  [...serie('03-04', 10, 3, 2, km(0.4, 0)), ...serie('03-04', 19, 2, 5, M)]);
cas('C4. Deux téléphones : sortie de 20 photos en 2 h à 16 km (TelA) ; l’autre parent prend 3 photos à la maison pendant ce temps (TelB)',
  [...serie('03-04', 10, 20, 6, km(12, 10)), ...serie('03-04', 10.5, 3, 30, M, 'TelB')]);
cas('C5a. Week-end de 3 jours pris seulement à l’appareil photo (aucune position), matin et après-midi',
  ['05-10', '05-11', '05-12'].flatMap((j) => [...serie(j, 10, 8, 4, null, 'Reflex'), ...serie(j, 15.5, 8, 4, null, 'Reflex')]));
cas('C5b. Sortie de 12 photos à l’appareil photo l’après-midi ; deux photos de téléphone à la maison le matin',
  [...serie('05-10', 8.5, 2, 5, M), ...serie('05-10', 14.5, 12, 4, null, 'Reflex')]);
cas('C6. Semaine de ski à 130 km, le 4e jour sans photo',
  ['02-15', '02-16', '02-17', '02-19', '02-20', '02-21'].flatMap((j) => serie(j, 10, 8, 10, km(-90, 95))));
cas('C7. Un parent en camp 4 jours à 90 km (TelA) ; l’autre photographie à la maison les 2e et 3e soirs (TelB)',
  [...['04-21', '04-22', '04-23', '04-24'].flatMap((j) => serie(j, 10.5, 8, 10, km(70, 55))), ...serie('04-22', 18, 3, 5, M, 'TelB'), ...serie('04-23', 18, 3, 5, M, 'TelB')]);
cas('C8. Anniversaire à la maison : 8 photos (calendrier : « Goûter anniversaire » 15 h–17 h) ; un autre jour 12 photos sans événement',
  [...serie('05-21', 15, 8, 8, M), ...serie('06-03', 11, 12, 4, M), ...serie('05-02', 18, 3, 4, M)], LIEUX,
  [{ titre: 'Goûter anniversaire', debut: '2025-05-21T15:00:00', fin: '2025-05-21T17:00:00', journee: false, recurrent: false }]);
cas('C9. Activité de chaque semaine : 8 samedis, 3 photos au même terrain à 3 km',
  ['01-04', '01-11', '01-18', '01-25', '02-01', '02-08', '02-15', '02-22'].flatMap((j) => serie(j, 10, 3, 10, km(2, 2.2))));
cas('C10. Deux sorties qui s’enchaînent sans passer par la maison : zoo à 30 km au nord (10 h–11 h 30), restaurant à 25 km au sud (12 h 45)',
  [...serie('06-14', 10, 10, 9, km(30, 0)), ...serie('06-14', 12.75, 6, 6, km(-25, 0))]);
cas('C11. Week-end chez les parents (70 km, lieu connu) : samedi et dimanche',
  [...serie('03-29', 11.5, 10, 30, LIEUX[1]), ...serie('03-30', 10, 8, 5, m(LIEUX[1], 3000, 0)), ...serie('03-30', 13, 6, 15, LIEUX[1])]);
cas('C12. Deux excursions d’un jour, samedi à 80 km au nord, dimanche à 70 km au sud, retour à la maison le soir sans photo',
  [...serie('01-18', 10, 10, 10, km(80, 0)), ...serie('01-19', 10, 10, 10, km(-70, 0))]);
cas('C13. Fête de deux jours à 6 km, retour à la maison le soir (2 photos) ; calendrier : « Fête du village » sur 2 jours',
  [...serie('05-31', 15, 12, 6, km(4, 4.5)), ...serie('05-31', 21, 2, 5, M), ...serie('06-01', 11, 10, 6, km(4, 4.5))], LIEUX,
  [{ titre: 'Fête du village', debut: '2025-05-31', fin: '2025-06-01', journee: true, recurrent: false }]);
cas('C14. Vacances à 1000 km, 5 jours : base, une excursion à 45 km le 3e jour, 30 % des photos à l’appareil photo',
  ['07-15', '07-16', '07-17', '07-18', '07-19'].flatMap((j, k) => [...serie(j, 10, 8, 8, k === 2 ? m(km(-900, 500), 45_000, 0) : km(-900, 500)), ...serie(j, 10.1, 3, 20, null, 'Reflex'), ...serie(j, 19.5, 3, 6, km(-900, 500))]));
cas('C15. La même semaine de vacances SANS maison indiquée', ['07-15', '07-16', '07-17', '07-18', '07-19'].flatMap((j, k) => [...serie(j, 10, 8, 8, k === 2 ? m(km(-900, 500), 45_000, 0) : km(-900, 500)), ...serie(j, 19.5, 3, 6, km(-900, 500))]), []);
cas('C16. Photo prise en route (1 photo à 10 km de la destination, 40 minutes avant) puis sortie de 10 photos',
  [...serie('06-21', 9.3, 1, 1, km(10, 4)), ...serie('06-21', 10, 10, 5, km(18, 10))]);
