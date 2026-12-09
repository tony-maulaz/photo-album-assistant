// Année synthétique d'une famille, AVEC la vérité : pour chaque photo, le
// dossier où la famille l'aurait rangée à la main (`vrai`, et `vraiHaut` pour
// le dossier du voyage). Tout est inventé : ces données prouvent des
// mécanismes, pas des proportions. Les hypothèses discutables sont marquées
// « HYPOTHÈSE » ; l'outil `mesurer_tri.mjs` sert à les remplacer par de vraies années.
//
// Scénarios couverts : deux téléphones (TelA, TelB) et un appareil photo sans
// GPS (Reflex) ; week-ends chez les parents (70 km) et chez les grands-parents
// (12 km) ; semaine de ski avec un jour sans photo ; vacances à l'étranger avec
// excursions ; camp d'un parent pendant que l'autre photographie à la maison ;
// anniversaires à la maison un jour ordinaire ; images de messagerie ; GPS qui
// dérive en intérieur ; activité de chaque semaine au même endroit ; photos
// prises en route ; fête de deux jours avec retour à la maison ; sorties à
// l'appareil photo seul ; deux sorties le même jour.

export const MAISON = { lat: 46.8, lon: 6.9 };
const M_LAT = 1 / 111_320;
const deplace = (p, mNord, mEst) => ({ lat: p.lat + mNord * M_LAT, lon: p.lon + (mEst * M_LAT) / Math.cos((p.lat * Math.PI) / 180) });
export const GRANDS_PARENTS = deplace(MAISON, 9000, 8000);
export const PARENTS = deplace(MAISON, -50_000, -49_000);
const deux = (n) => String(n).padStart(2, '0');

export function lieuxConfig() {
  const l = (id, nom, p, domicile = false) => ({ id, nom, lat: p.lat, lon: p.lon, rayon_m: 150, domicile, un_seul_dossier: false, notes: '' });
  return [l('maison', 'Maison', MAISON, true), l('gp', 'Chez_Grands_Parents', GRANDS_PARENTS), l('parents', 'Chez_Parents', PARENTS)];
}

export function annee(options = {}) {
  const o = { derive: 0.03, whatsapp: 150, partRecuesLiees: 0.3, appareilPhoto: true, deuxTelephones: true, hebdo: true, graine: 12345, ...options };
  let graine = o.graine;
  const alea = () => ((graine = (graine * 1664525 + 1013904223) >>> 0) / 2 ** 32);
  const entre = (a, b) => a + alea() * (b - a);
  const ent = (a, b) => Math.floor(entre(a, b + 1));
  const gauss = () => Math.sqrt(-2 * Math.log(1 - alea())) * Math.cos(2 * Math.PI * alea());
  const autour = (p, sigmaM) => deplace(p, gauss() * sigmaM, gauss() * sigmaM);
  const aKm = (p, km) => { const a = entre(0, 2 * Math.PI); return deplace(p, Math.cos(a) * km * 1000, Math.sin(a) * km * 1000); };
  const jour = (n) => new Date(Date.UTC(2025, 0, 1 + n));
  const ymd = (n) => { const d = jour(n); return `${d.getUTCFullYear()}-${deux(d.getUTCMonth() + 1)}-${deux(d.getUTCDate())}`; };
  const iso = (n, minutes) => { const d = new Date(jour(n).getTime() + Math.round(minutes * 60) * 1000); return `${d.getUTCFullYear()}-${deux(d.getUTCMonth() + 1)}-${deux(d.getUTCDate())}T${deux(d.getUTCHours())}:${deux(d.getUTCMinutes())}:${deux(d.getUTCSeconds())}`; };
  const quotidien = (n) => `quotidien_${ymd(n).slice(0, 7)}`;
  const B = o.deuxTelephones ? 'TelB' : 'TelA';

  const photos = [];
  let no = 0;
  const ajouter = (genre, vrai, date, gps, appareil, x = {}) => {
    no++;
    const nom = x.nom ?? (appareil === 'Reflex' ? `DSC0${String(no).padStart(4, '0')}.JPG` : `IMG_${no}.jpg`);
    photos.push({ id: `p${String(no).padStart(5, '0')}`, nom, date, ...(gps ? { gps } : {}), ...(appareil ? { appareil } : {}), genre, vrai, vraiHaut: x.haut ?? vrai });
  };
  /** `n` photos à partir de `debut` (minutes), espacées de a à b minutes ; `quoi(i)` rend { gps, appareil } ; rend la minute de fin. */
  const serie = (genre, vrai, j, debut, n, a, b, quoi, x = {}) => {
    let t = debut;
    for (let i = 0; i < n; i++) { const q = quoi(i); ajouter(genre, vrai, iso(j, t), q.appareil === 'Reflex' ? undefined : q.gps, q.appareil, x); t += entre(a, b); }
    return t;
  };
  /** Téléphone en un lieu : σ mètres, 4 % sans position. `partB` : part des photos du second téléphone ; `partReflex` : part à l'appareil photo. */
  const au = (lieu, sigma, partB = 0, partReflex = 0) => () => {
    const r = alea();
    const appareil = o.appareilPhoto && r < partReflex ? 'Reflex' : r < partReflex + partB ? B : 'TelA';
    return { appareil, gps: alea() < 0.04 ? undefined : autour(lieu, sigma) };
  };
  /** En intérieur : σ = 25 m, `derive` des positions à 200–600 m, 12 % sans position. */
  const dedans = (lieu, partB = 0.5, partReflex = 0) => () => {
    const r = alea();
    const appareil = o.appareilPhoto && r < partReflex ? 'Reflex' : r < partReflex + partB ? B : 'TelA';
    const g = alea();
    return { appareil, gps: g < 0.12 ? undefined : g < 0.12 + o.derive ? aKm(lieu, entre(0.2, 0.6)) : autour(lieu, 25) };
  };

  const occupe = new Map();
  const reserver = (j, duree, quoi) => { for (let k = 0; k < duree; k++) occupe.set(j + k, quoi); };
  const libre = () => { for (;;) { const j = ent(0, 364); if (!occupe.has(j)) return j; } };
  const evts = [];
  const evt = (titre, j1, j2, h1, h2, recurrent = false) => evts.push(h1 === undefined ? { titre, debut: ymd(j1), fin: ymd(j2), journee: true, recurrent } : { titre, debut: iso(j1, h1), fin: iso(j2, h2), journee: false, recurrent });

  const ETE = 195, SKI = 45, VILLE = 130, WE_APPAREIL = 270, NOEL = 357, CAMP = 110, CAMPING = 165, FETE = 150;
  const WE_PARENTS = [88, 298], WE_GP = [60, 242], ANNIV = [75, 140, 285];
  reserver(ETE, 14, 'voyage'); reserver(SKI, 7, 'voyage'); reserver(VILLE, 2, 'voyage'); reserver(WE_APPAREIL, 3, 'voyage'); reserver(NOEL, 2, 'noel');
  reserver(CAMP, 4, 'voyage'); reserver(CAMPING, 3, 'voyage'); reserver(FETE, 2, 'fete');
  for (const j of [...WE_PARENTS, ...WE_GP]) reserver(j, 2, 'voyage');
  for (const j of ANNIV) reserver(j, 1, 'anniv');

  // Été à l'étranger : 14 jours à ~1000 km, 3 bases, 3 jours d'excursion (30–60 km de la base), aéroport le premier matin.
  {
    const sud = deplace(MAISON, -900_000, 500_000);
    const bases = [sud, deplace(sud, 60_000, 50_000), deplace(sud, -80_000, 120_000)];
    const haut = { haut: 'ete' };
    serie('ete', 'ete/base0', ETE, 7 * 60, ent(2, 4), 3, 10, au(aKm(MAISON, 62), 80), haut);
    for (let k = 0; k < 14; k++) {
      const b = Math.min(2, Math.floor(k / 5));
      if ([3, 7, 11].includes(k)) {
        const lieu = aKm(bases[b], entre(30, 60));
        serie('ete', `ete/excursion${k}`, ETE + k, 10 * 60, ent(10, 20), 3, 12, au(lieu, 300, 0.2, 0.3), haut);
        serie('ete', `ete/base${b}`, ETE + k, 19 * 60 + 30, ent(2, 4), 3, 10, au(bases[b], 60, 0.3), haut);
      } else for (const debut of k === 0 ? [18 * 60] : [9 * 60 + 30, 15 * 60 + 30]) serie('ete', `ete/base${b}`, ETE + k, debut, ent(6, 14), 2, 9, au(aKm(bases[b], entre(0, 5)), 150, 0.2, 0.3), haut);
    }
    evt('Vacances Bretagne', ETE, ETE + 13);
  }
  // Ski : 7 jours à ~130 km, le 4e jour sans photo ; pistes le jour, chalet le soir.
  {
    const station = deplace(MAISON, -90_000, 95_000);
    const chalet = deplace(station, 900, -700);
    for (let k = 0; k < 7; k++) if (k !== 3) {
      serie('ski', 'ski', SKI + k, 10 * 60, ent(5, 15), 3, 12, au(station, 800, 0.2));
      if (alea() < 0.6) serie('ski', 'ski', SKI + k, 19 * 60, ent(1, 4), 2, 8, dedans(chalet, 0.4));
    }
    evt('Ski Zinal', SKI, SKI + 6);
  }
  // Camp de 4 jours à ~90 km avec un parent (TelA) ; l'autre (TelB) photographie à la maison les 2e et 3e jours.
  {
    const lieu = deplace(MAISON, 70_000, 55_000);
    for (let k = 0; k < 4; k++) serie('camp', 'camp', CAMP + k, 10 * 60 + 30, ent(6, 12), 3, 15, au(aKm(lieu, entre(0, 3)), 200));
    if (o.deuxTelephones) for (const k of [1, 2]) serie('maison_pendant_camp', quotidien(CAMP + k), CAMP + k, 18 * 60, ent(2, 4), 3, 12, () => ({ appareil: 'TelB', gps: autour(MAISON, 25) }));
    evt('Camp scout', CAMP, CAMP + 3);
  }
  // Week-end en ville à ~115 km, deux téléphones.
  { const ville = deplace(MAISON, 100_000, -60_000); for (let k = 0; k < 2; k++) serie('weekend_ville', 'we_ville', VILLE + k, 10 * 60, ent(15, 30), 2, 8, au(ville, 600, 0.3)); }
  // Week-end de 3 jours à l'appareil photo seul (aucune position).
  for (let k = 0; k < 3; k++) for (const debut of [10 * 60, 15 * 60 + 30]) serie('weekend_appareil', 'we_appareil', WE_APPAREIL + k, debut, ent(8, 16), 2, 6, () => ({ appareil: 'Reflex' }));
  // Noël à la maison, les 24 et 25.
  for (const j of [NOEL, NOEL + 1]) serie('noel', 'noel', j, 17 * 60, ent(25, 40), 1, 5, dedans(MAISON, 0.4, 0.2));
  // Week-ends chez les parents (70 km, lieu connu) : samedi à la maison des parents, dimanche promenade à 3 km puis repas.
  WE_PARENTS.forEach((j, k) => {
    const v = `we_parents_${k}`;
    serie('we_parents', v, j, 11 * 60 + 30, ent(8, 15), 10, 40, dedans(PARENTS, 0.4));
    serie('we_parents', v, j + 1, 10 * 60, ent(6, 10), 2, 8, au(aKm(PARENTS, 3), 150, 0.3));
    serie('we_parents', v, j + 1, 13 * 60, ent(4, 8), 5, 20, dedans(PARENTS, 0.4));
    if (k === 0) evt('Week-end Papi Mamie', j, j + 1);
  });
  // Week-ends chez les grands-parents (12 km, lieu connu), en y dormant.
  WE_GP.forEach((j, k) => { serie('we_gp', `we_gp_${k}`, j, 14 * 60, ent(6, 12), 5, 25, dedans(GRANDS_PARENTS, 0.3)); serie('we_gp', `we_gp_${k}`, j + 1, 10 * 60, ent(5, 10), 5, 25, dedans(GRANDS_PARENTS, 0.3)); });
  // Camping à 30 km, 3 jours, endroits à 2–8 km du camp.
  { const camp = aKm(MAISON, 30); for (let k = 0; k < 3; k++) for (const debut of [10 * 60, 16 * 60]) serie('camping', 'camping', CAMPING + k, debut, ent(5, 12), 2, 10, au(aKm(camp, entre(0, 4)), 150, 0.2)); }
  // Fête de deux jours à 6 km : retour à la maison le soir (deux photos), on y retourne le lendemain.
  {
    const lieu = aKm(MAISON, 6);
    serie('fete', 'fete', FETE, 15 * 60, ent(12, 20), 2, 8, au(lieu, 150, 0.3));
    serie('maison', quotidien(FETE), FETE, 21 * 60, 2, 3, 6, dedans(MAISON));
    serie('fete', 'fete', FETE + 1, 11 * 60, ent(10, 15), 2, 8, au(lieu, 150, 0.3));
    evt('Fête du village', FETE, FETE + 1);
  }
  // Anniversaires à la maison un jour ordinaire : 25 photos (trois appareils) ; 8 photos ; 14 photos dont 5 à la place de jeux à 400 m.
  serie('maison', quotidien(ANNIV[0]), ANNIV[0], 9 * 60, 2, 5, 10, dedans(MAISON));
  serie('anniversaire', 'anniv_0', ANNIV[0], 14 * 60, 25, 2, 8, dedans(MAISON, 0.4, 0.2));
  evt('Anniversaire Léa', ANNIV[0], ANNIV[0], 14 * 60, 18 * 60);
  serie('anniversaire', 'anniv_1', ANNIV[1], 15 * 60, 8, 3, 10, dedans(MAISON, 0.5));
  evt('Goûter anniversaire Tom', ANNIV[1], ANNIV[1], 15 * 60, 17 * 60);
  { const t = serie('anniversaire', 'anniv_2', ANNIV[2], 14 * 60 + 30, 5, 3, 10, dedans(MAISON, 0.5)); const t2 = serie('anniversaire', 'anniv_2', ANNIV[2], t + 15, 5, 2, 5, au(aKm(MAISON, 0.4), 30, 0.5)); serie('anniversaire', 'anniv_2', ANNIV[2], t2 + 15, 4, 3, 10, dedans(MAISON, 0.5)); }

  // 60 sorties locales (2 à 40 km), 5 à 40 photos ; appareil photo sur 30 % ; photo en route sur 25 % ;
  // le second téléphone photographie à la maison pendant 20 d'entre elles.
  const joursSortie = new Map();
  for (let s = 0; s < 60; s++) {
    const j = libre();
    reserver(j, 1, 'sortie');
    const lieu = aKm(MAISON, entre(2, 40));
    const debut = ent(9 * 60, 14 * 60);
    const v = `sortie_${s}`;
    joursSortie.set(j, v);
    if (alea() < 0.25) serie('en_route', v, j, debut - entre(25, 50), ent(1, 2), 1, 3, au(aKm(lieu, entre(5, 15)), 50));
    const reflex = alea() < 0.3;
    if (reflex && o.appareilPhoto && alea() < 0.5) serie('sortie', v, j, debut - entre(2, 6), ent(1, 3), 1, 2, () => ({ appareil: 'Reflex' }));
    const fin = serie('sortie', v, j, debut, ent(5, 40), 1, 5, au(lieu, 200, 0.2, reflex ? 0.3 : 0));
    if (o.deuxTelephones && s < 20) serie('maison_2e_tel', quotidien(j), j, debut + (fin - debut) * 0.4, ent(2, 5), 5, 15, () => ({ appareil: 'TelB', gps: autour(MAISON, 25) }));
    if (s % 8 === 7 && debut < 11 * 60) { const autre = aKm(MAISON, entre(8, 30)); serie('sortie', `sortie_${s}_aprem`, j, Math.max(fin + 150, 15 * 60), ent(6, 20), 1, 5, au(autre, 200, 0.2)); }
    if (s % 6 === 0) evt(`Sortie ${s}`, j, j, debut - 30, debut + 180);
  }
  // 5 sorties à l'appareil photo seul, l'après-midi d'un jour où le téléphone a photographié à la maison le matin.
  if (o.appareilPhoto) for (let s = 0; s < 5; s++) {
    const j = libre();
    reserver(j, 1, 'sortie');
    serie('maison', quotidien(j), j, ent(8 * 60, 9 * 60), ent(1, 2), 2, 6, dedans(MAISON));
    serie('sortie_appareil_seul', `sortie_appareil_${s}`, j, ent(14 * 60, 15 * 60), ent(10, 20), 1, 5, () => ({ appareil: 'Reflex' }));
  }
  // 15 visites d'un jour chez les grands-parents.
  for (let s = 0; s < 15; s++) { const j = libre(); reserver(j, 1, 'sortie'); joursSortie.set(j, `gp_${s}`); serie('grands_parents', `gp_${s}`, j, 12 * 60, ent(5, 20), 2, 10, dedans(GRANDS_PARENTS, 0.3)); }
  // Activité de chaque semaine (HYPOTHÈSE : la famille en fait UN dossier) : 30 samedis à 10 h, à 3 km, 1 à 5 photos.
  if (o.hebdo) {
    const terrain = aKm(MAISON, 3);
    let n = 0;
    for (let j = 3; j < 365 && n < 30; j += 7) {
      if (occupe.get(j) === 'voyage' || occupe.get(j) === 'noel' || occupe.get(j) === 'fete') continue;
      n++;
      serie('hebdo', 'foot', j, 10 * 60, ent(1, 5), 3, 15, au(terrain, 40, 0.3));
      evt('Foot', j, j, 10 * 60, 11 * 60 + 30, true);
    }
  }
  // 40 petits moments tout près de la maison (300 m à 1,5 km), 1 à 4 photos. HYPOTHÈSE : rangés avec le quotidien.
  for (let s = 0; s < 40; s++) { const j = libre(); reserver(j, 1, 'pres'); serie('tout_pres', quotidien(j), j, ent(9 * 60, 11 * 60), ent(1, 4), 1, 4, au(aKm(MAISON, entre(0.3, 1.5)), 30, 0.3)); }
  // 25 photos prises en passant (3 à 30 km), 1 ou 2. HYPOTHÈSE : rangées avec le quotidien.
  for (let s = 0; s < 25; s++) { const j = libre(); reserver(j, 1, 'passant'); serie('en_passant', quotidien(j), j, ent(9 * 60, 17 * 60), ent(1, 2), 1, 4, au(aKm(MAISON, entre(3, 30)), 30, 0.3)); }
  // 6 journées ordinaires très photographiées à la maison (10 à 15 photos, sans événement).
  // HYPOTHÈSE : la famille les laisse dans le mois ; l'application en fait un dossier (« journée chargée », 10 photos).
  const dejaMaison = new Set();
  for (let s = 0; s < 6; s++) { const j = libre(); reserver(j, 1, 'chargee'); dejaMaison.add(j); serie('maison_chargee', quotidien(j), j, ent(10 * 60, 16 * 60), ent(10, 15), 1, 6, dedans(MAISON)); }
  // 180 fois des photos à la maison (1 à 8), une fois par jour au plus.
  for (let s = 0; s < 180; s++) {
    const j = ent(0, 364);
    const quoi = occupe.get(j);
    if (quoi === 'voyage' || quoi === 'noel' || quoi === 'anniv' || quoi === 'fete' || dejaMaison.has(j)) continue;
    dejaMaison.add(j);
    const debut = quoi === 'sortie' ? ent(19 * 60 + 30, 21 * 60) : quoi === 'pres' || quoi === 'passant' ? ent(18 * 60, 20 * 60) : ent(8 * 60, 20 * 60);
    serie('maison', quotidien(j), j, debut, ent(1, 8), 1, 12, dedans(MAISON));
  }
  // Images de messagerie : date du nom, sans heure ni position. `partRecuesLiees` : envoyées par quelqu'un de la sortie du jour
  // (HYPOTHÈSE : la famille les range alors avec la sortie) ; les autres vont dans « reçues » du mois.
  const joursAvecSortie = [...joursSortie.keys()];
  for (let s = 0; s < o.whatsapp; s++) {
    const liee = alea() < o.partRecuesLiees;
    const j = liee ? joursAvecSortie[ent(0, joursAvecSortie.length - 1)] : ent(0, 364);
    const d = ymd(j);
    ajouter('messagerie', liee ? joursSortie.get(j) : `recues_${d.slice(0, 7)}`, d, undefined, undefined, { nom: `IMG-${d.replaceAll('-', '')}-WA${String(s).padStart(4, '0')}.jpg` });
  }
  // Bruit du calendrier : 60 rendez-vous d'une heure, quatre vacances scolaires (dont une de 51 jours).
  for (let s = 0; s < 60; s++) { const j = ent(0, 364); const h = ent(8, 18) * 60; evt('Rendez-vous', j, j, h, h + 60); }
  evt('Vacances de février', 40, 53); evt('Vacances de printemps', 100, 113); evt('Vacances d’été', 185, 235); evt('Vacances d’automne', 280, 293);
  return { photos, evts, lieux: lieuxConfig() };
}
