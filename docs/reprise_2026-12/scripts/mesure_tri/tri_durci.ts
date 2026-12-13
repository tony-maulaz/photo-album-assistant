// PROTOTYPE, hors du dépôt : copie de `decouper()` (app/src/lib/tri.ts:449-625)
// avec des durcissements que l'on peut allumer un par un, pour mesurer l'effet
// de chacun. Rend le même type `Decoupage` : `arborescence()` de l'application
// fonctionne dessus sans changement. Tous les durcissements éteints
// (`AUCUN`), le résultat est identique à celui de l'application (vérifié par
// `simuler.mjs`, ligne « contrôle »).
//
// Rien ici n'est calibré sur de vraies photos : les seuils sont des points de
// départ, à régler avec `mesurer_tri.mjs` sur une année rangée à la main.

import type { LieuConnu } from 'app:lib/config';
import { dureeEvenement, evenementsUtiles, prisePendant, type EvenementCalendrier } from 'app:lib/ics';
import { distanceM, lieuxFrequents, OPTIONS_TRI_DEFAUT, PHOTOS_JOURNEE_CHARGEE, sanitize, TROU_MOMENT_H, type Decoupage, type Morceau, type OptionsTri, type PhotoTri } from 'app:lib/tri';

/** Une photo du tri, avec en plus le modèle de l'appareil (lu dans l'EXIF, déjà dans le plan : `FichierPlan.appareil`). */
export type PhotoD = PhotoTri & { appareil?: string };

export interface Durcissements {
  /** Sans maison indiquée : l'endroit photographié le plus de jours (10 au moins) est pris pour la maison. */
  domicileAuto: boolean;
  /** Images datées au jour seulement (messagerie) : hors du fil du temps. « mois » : un dossier « Reçues » par mois ; « sortie » : dans la sortie du jour s'il n'y en a qu'une, sinon « Reçues ». */
  messagerie: false | 'mois' | 'sortie';
  /** Photo sans GPS : elle suit la photo située la plus proche dans le temps, avant OU après (3 h au plus), du même appareil d'abord. */
  voisinage: boolean;
  /** Deux appareils : une photo prise à la maison par un autre appareil ne coupe ni une sortie ni un voyage ; le même endroit à moins de 3 h reste la même sortie. */
  deuxAppareils: boolean;
  /** Une sortie de moins de 5 photos à moins de 2 km de la maison (place de jeux, position qui dérive) va au quotidien. */
  presMaison: boolean;
  /** Appareil photo seul : des moments sans aucune position qui se suivent font un seul dossier ; un moment sans position de 5 photos ou plus n'est plus versé dans le moment situé du même jour (souvent la maison, des heures plus tôt). */
  suiteSansGps: boolean;
  /** Deux endroits à plus de 15 km l'un de l'autre, séparés de 30 minutes, avec 3 photos chacun : deux moments, même sans passage par la maison. */
  sautLieu: boolean;
  /** Voyage : jusqu'à 4 jours sans photo tolérés si l'on retrouve le même endroit (30 km) ou si l'on est très loin (200 km). */
  jourSansPhoto: boolean;
  /** Une sortie de moins de 3 photos rejoint la sortie voisine à moins de 2 h (photo prise en route), sinon le quotidien. */
  tailleMin: boolean;
  /** Un endroit photographié 5 jours ou plus, par petites séries (médiane < 6 photos), devient un seul dossier (activité de chaque semaine). */
  lieuxRecurrents: boolean;
  /** Calendrier : un événement de 4 jours au plus réunit les sorties prises pendant lui au même endroit ; une fête à la maison (événement d'un jour au plus, 4 photos) a son dossier. */
  calendrier: boolean;
  /** Avec [sautLieu] : un saut qui franchit la distance de voyage coupe même s'il n'y a qu'une photo d'un côté (concert le soir près de la maison, puis une photo sur la route du départ). */
  departVoyage: boolean;
  /** Calendrier : deux moments d'une même sortie, à plus de 500 m l'un de l'autre, pris pendant deux événements à l'heure différents (manège l'après-midi, souper le soir), font deux sorties, sauf si un événement « journée entière » d'un seul jour les couvre tous les deux. La même règle coupe à l'intérieur d'un moment, à une pause d'une heure. */
  occasions: boolean;
}

export const AUCUN: Durcissements = { domicileAuto: false, messagerie: false, voisinage: false, deuxAppareils: false, presMaison: false, suiteSansGps: false, sautLieu: false, jourSansPhoto: false, tailleMin: false, lieuxRecurrents: false, calendrier: false, departVoyage: false, occasions: false };
export const TOUS: Durcissements = { domicileAuto: true, messagerie: 'mois', voisinage: true, deuxAppareils: true, presMaison: true, suiteSansGps: true, sautLieu: true, jourSansPhoto: true, tailleMin: true, lieuxRecurrents: true, calendrier: true, departVoyage: true, occasions: true };
/** Les trois plus payants d'après la sélection gloutonne de `glouton.mjs` (trois tirages) : taille minimale, images de messagerie à part, deux appareils. */
export const TROIS: Durcissements = { ...AUCUN, tailleMin: true, messagerie: 'mois', deuxAppareils: true };
/** Les cinq premiers de la même sélection : + lieux récurrents, + petites sorties près de la maison. */
export const CINQ: Durcissements = { ...TROIS, lieuxRecurrents: true, presMaison: true };

export const SEUILS = {
  presKm: 2,
  presPhotos: 5,
  minSortie: 3,
  voisinH: 2,
  trouVoyageH: 96,
  memeLieuVoyageKm: 30,
  tresLoinKm: 200,
  joursRecurrent: 5,
  medianeRecurrent: 6,
  rayonRecurrentM: 250,
  joursDomicileAuto: 10,
  joursMaxEvenement: 4,
  kmEvenement: 5,
  photosFete: 4,
  grosSansGps: 5,
  sautKm: 15,
  sautMin: 30,
  occasionsKm: 0.5,
  occasionsMaxH: 12,
  occasionsPauseMin: 60,
};

// --- constantes et outils internes de tri.ts, recopiés tels quels (non exportés là-bas) -------------------
const NUIT_VOYAGE_H = 36;
const MEME_LIEU_KM = 5;
const RAYON_ETAPE_KM = 10;
const PHOTOS_MIN_ETAPE = 3;
const H_MS = 3_600_000;
const JOUR_MS = 86_400_000;

const jourDe = (date?: string) => (date && /^\d{4}-\d{2}-\d{2}/.test(date) ? date.slice(0, 10) : null);
function instant(date?: string): number | null {
  const m = date?.match(/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2}))?)?/);
  if (!m) return null;
  return Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] ?? 12), +(m[5] ?? 0), +(m[6] ?? 0));
}
const kmEntre = (a: { lat: number; lon: number }, b: { lat: number; lon: number }) => distanceM(a.lat, a.lon, b.lat, b.lon) / 1000;
function centre(photos: PhotoTri[]): { lat: number; lon: number } | null {
  const g = photos.filter((p) => p.gps);
  if (!g.length) return null;
  return { lat: g.reduce((s, p) => s + p.gps!.lat, 0) / g.length, lon: g.reduce((s, p) => s + p.gps!.lon, 0) / g.length };
}
function lieuMajoritaire(photos: PhotoTri[], lieuDe: Map<PhotoTri, LieuConnu>, sauf: LieuConnu | null): LieuConnu | undefined {
  const situees = photos.filter((p) => p.gps).length;
  const compte = new Map<LieuConnu, number>();
  for (const p of photos) {
    const l = lieuDe.get(p);
    if (l && l !== sauf) compte.set(l, (compte.get(l) ?? 0) + 1);
  }
  let meilleur: [LieuConnu, number] | undefined;
  for (const x of compte) if (!meilleur || x[1] > meilleur[1]) meilleur = x;
  return meilleur && meilleur[1] * 2 > situees ? meilleur[0] : undefined;
}
function morceau(sorte: Morceau['sorte'], photos: PhotoTri[], lieuDe: Map<PhotoTri, LieuConnu>, domicile: LieuConnu | null, extra: Partial<Morceau> & Record<string, unknown> = {}): Morceau {
  const c = centre(photos);
  const lc = sorte === 'maison' ? undefined : lieuMajoritaire(photos, lieuDe, domicile);
  return { sorte, photos, du: jourDe(photos[0].date)!, au: jourDe(photos.at(-1)!.date)!, ...(c ?? {}), ...(lc ? { lieuConnu: lc } : {}), ...extra };
}
interface Moment {
  photos: PhotoD[];
  t1: number;
  t2: number;
  maison: boolean;
  situe: boolean;
  lat: number;
  lon: number;
  distMax: number;
  lieuConnu?: LieuConnu;
}
function etapesDuVoyage(v: Moment[]): { photos: PhotoTri[]; coeur: PhotoTri[] }[] {
  const situes = v.filter((m) => m.situe && m.photos.length >= PHOTOS_MIN_ETAPE);
  const parent = situes.map((_, a) => a);
  const racine = (a: number): number => (parent[a] === a ? a : (parent[a] = racine(parent[a])));
  for (let a = 0; a < situes.length; a++) for (let b = a + 1; b < situes.length; b++) if (kmEntre(situes[a], situes[b]) <= RAYON_ETAPE_KM) parent[racine(b)] = racine(a);
  const groupe = new Map<Moment, number>();
  situes.forEach((m, a) => groupe.set(m, racine(a)));
  const parLieu = new Map<number, { photos: PhotoTri[]; coeur: PhotoTri[] }>();
  for (const m of v) {
    let g = groupe.get(m);
    const coeur = g !== undefined;
    if (g === undefined) {
      let proche: { d: number; m: Moment } | null = null;
      for (const x of situes) {
        const d = Math.min(Math.abs(x.t1 - m.t2), Math.abs(m.t1 - x.t2));
        if (!proche || d < proche.d) proche = { d, m: x };
      }
      g = proche ? groupe.get(proche.m)! : -1;
    }
    const e = parLieu.get(g) ?? { photos: [], coeur: [] };
    e.photos.push(...m.photos);
    if (coeur || g === -1) e.coeur.push(...m.photos);
    parLieu.set(g, e);
  }
  const parDate = (a: PhotoTri, b: PhotoTri) => instant(a.date)! - instant(b.date)!;
  return [...parLieu.values()].map((e) => ({ photos: e.photos.sort(parDate), coeur: e.coeur })).sort((a, b) => parDate(a.photos[0], b.photos[0]));
}
// ------------------------------------------------------------------------------------------------------------

export interface DecoupageDurci extends Decoupage {
  /** Combien de fois chaque règle ajoutée a joué (dossiers ou photos, selon la règle). */
  journal: Record<string, number>;
}

export function decouperDurci(photos: PhotoD[], lieux: LieuConnu[], o: OptionsTri = OPTIONS_TRI_DEFAUT, d: Durcissements = TOUS, evts: EvenementCalendrier[] = []): DecoupageDurci {
  const journal: Record<string, number> = {};
  const noter = (quoi: string, n = 1) => (journal[quoi] = (journal[quoi] ?? 0) + n);
  let actifs = o.lieuxConnus ? [...lieux] : [];

  // [domicileAuto] Sans maison indiquée, l'endroit photographié le plus de jours.
  if (d.domicileAuto && !actifs.some((l) => l.domicile)) {
    const f = lieuxFrequents(photos, actifs, SEUILS.joursDomicileAuto, 150)[0];
    if (f) {
      actifs.push({ id: 'auto-domicile', nom: 'Maison', lat: f.lat, lon: f.lon, rayon_m: 150, domicile: true, un_seul_dossier: false, notes: 'trouvée automatiquement' });
      noter('domicile trouvé automatiquement');
    }
  }
  // [lieuxRecurrents] Endroits de chaque semaine : un seul dossier chacun.
  if (d.lieuxRecurrents) {
    const dates = new Map(photos.map((p) => [p.id, p.date]));
    let k = 0;
    for (const f of lieuxFrequents(photos, actifs, SEUILS.joursRecurrent, 150)) {
      const parJour = new Map<string, number>();
      for (const id of f.photos) parJour.set(dates.get(id)!.slice(0, 10), (parJour.get(dates.get(id)!.slice(0, 10)) ?? 0) + 1);
      const n = [...parJour.values()].sort((a, b) => a - b);
      if (n[Math.floor(n.length / 2)] >= SEUILS.medianeRecurrent) continue;
      // Près de la maison, ce sont des positions qui dérivent ou la place de jeux : le quotidien s'en charge.
      const dom = actifs.find((l) => l.domicile);
      if (dom && distanceM(f.lat, f.lon, dom.lat, dom.lon) <= SEUILS.presKm * 1000) continue;
      actifs.push({ id: `auto-${++k}`, nom: `Lieu_habituel_${k}`, lat: f.lat, lon: f.lon, rayon_m: SEUILS.rayonRecurrentM, domicile: false, un_seul_dossier: true, notes: 'trouvé automatiquement' });
      noter('lieux habituels réunis en un dossier');
    }
  }

  const domicile = actifs.find((l) => l.domicile) ?? null;
  const lieuDe = new Map<PhotoTri, LieuConnu>();
  for (const p of photos) {
    if (!p.gps || !actifs.length) continue;
    let proche: { d: number; l: LieuConnu } | null = null;
    for (const l of actifs) {
      const dist = distanceM(p.gps.lat, p.gps.lon, l.lat, l.lon);
      if (!proche || dist < proche.d || (dist === proche.d && sanitize(l.nom) < sanitize(proche.l.nom))) proche = { d: dist, l };
    }
    if (proche && proche.d <= proche.l.rayon_m) lieuDe.set(p, proche.l);
  }
  const chezSoi = (p: PhotoTri) => !!domicile && lieuDe.get(p) === domicile;
  let datees = photos.filter((p) => instant(p.date) !== null).sort((a, b) => instant(a.date)! - instant(b.date)! || a.id.localeCompare(b.id));

  // [messagerie] Les images sans heure sortent du fil du temps.
  let recues: PhotoD[] = [];
  if (d.messagerie) {
    recues = datees.filter((p) => p.date!.length <= 10 && !p.gps);
    const s = new Set(recues);
    datees = datees.filter((p) => !s.has(p));
    if (recues.length) noter('images sans heure mises à part', recues.length);
  }

  // [voisinage] État (maison ou dehors) d'une photo sans GPS : celui de la photo située la plus proche, avant ou après.
  const etatVoisin = new Map<PhotoD, boolean>();
  if (d.voisinage) {
    const fenetre = TROU_MOMENT_H * H_MS;
    datees.forEach((p, i) => {
      if (p.gps) return;
      const t = instant(p.date)!;
      let meme: { e: number; p: PhotoD } | null = null;
      let autre: { e: number; p: PhotoD } | null = null;
      const voir = (q: PhotoD) => {
        const e = Math.abs(instant(q.date)! - t);
        if (e > fenetre) return false;
        if (q.gps) {
          if (p.appareil && q.appareil === p.appareil) {
            if (!meme || e < meme.e) meme = { e, p: q };
          } else if (!autre || e < autre.e) autre = { e, p: q };
        }
        return true;
      };
      for (let k = i - 1; k >= 0 && voir(datees[k]); k--);
      for (let k = i + 1; k < datees.length && voir(datees[k]); k++);
      const v = (meme ?? autre) as { e: number; p: PhotoD } | null;
      if (v) etatVoisin.set(p, chezSoi(v.p));
    });
  }

  // [occasions] Événements à l'heure et journées entières du calendrier, pour un groupe de photos.
  const utilesOcc = d.occasions ? evenementsUtiles(evts) : [];
  const aLHeure = utilesOcc.filter((e) => !e.journee && dureeEvenement(e) <= SEUILS.occasionsMaxH * 3600);
  // Une journée entière d'UN jour (« Journée à Lausanne ») couvre les deux ; sur plusieurs jours, c'est souvent l'agenda de quelqu'un d'autre (« X travaille », 3 jours), qui ne dit rien de la sortie.
  const journees = utilesOcc.filter((e) => e.journee && dureeEvenement(e) <= 86_400);
  const pendantPhotos = (ps: PhotoD[], e: EvenementCalendrier) => ps.filter((p) => prisePendant(e, p.date!)).length * 2 >= ps.length;
  const cacheOcc = new Map<PhotoD[], EvenementCalendrier[]>();
  const occasionsDe = (ps: PhotoD[]) => {
    let x = cacheOcc.get(ps);
    if (!x) cacheOcc.set(ps, (x = aLHeure.filter((e) => pendantPhotos(ps, e))));
    return x;
  };
  /** Deux groupes de photos situées, à plus de 500 m, pris pendant des événements à l'heure différents, sans journée entière qui les couvre tous les deux. */
  const deuxOccasions = (a: PhotoD[], b: PhotoD[]) => {
    const [ca, cb] = [centre(a), centre(b)];
    if (!ca || !cb || kmEntre(ca, cb) <= SEUILS.occasionsKm) return false;
    const [ea, eb] = [occasionsDe(a), occasionsDe(b)];
    if (!ea.length || !eb.length || ea.some((e) => eb.includes(e))) return false;
    return !journees.some((e) => pendantPhotos(a, e) && pendantPhotos(b, e));
  };

  // 1. Moments.
  const suites: PhotoD[][] = [];
  let etat: boolean | null = null;
  for (const p of datees) {
    const m = suites.at(-1);
    const connu = p.gps ? chezSoi(p) : (etatVoisin.get(p) ?? null);
    const e: boolean | null = connu ?? etat;
    let coupe = !m || instant(p.date)! - instant(m.at(-1)!.date)! > TROU_MOMENT_H * H_MS;
    if (!coupe && connu !== null && etat !== null && e !== etat) coupe = true;
    if (coupe) suites.push([p]);
    else m!.push(p);
    if (connu !== null) etat = e;
  }
  // [sautLieu] Dans une suite dehors, un saut de plus de 15 km après 30 minutes sépare deux moments (3 photos au moins de chaque côté).
  if (d.sautLieu) {
    const decoupees: PhotoD[][] = [];
    for (const suite of suites) {
      let debut = 0;
      let avant: number | null = null;
      for (let i = 0; i < suite.length; i++) {
        const p = suite[i];
        if (!p.gps) continue;
        if (avant !== null && avant >= debut) {
          const a = suite[avant];
          const trou = instant(p.date)! - instant(a.date)!;
          if (trou >= SEUILS.sautMin * 60_000 && kmEntre(a.gps!, p.gps) > SEUILS.sautKm) {
            // Les photos sans position entre les deux vont du côté le plus proche dans le temps.
            let coupe = i;
            while (coupe - 1 > avant && instant(p.date)! - instant(suite[coupe - 1].date)! < instant(suite[coupe - 1].date)! - instant(a.date)!) coupe--;
            // [departVoyage] Le saut franchit la distance de voyage : une seule photo d'un côté suffit.
            const franchit = d.departVoyage && !!domicile && kmEntre(a.gps!, domicile) > o.distanceVoyageKm !== kmEntre(p.gps, domicile) > o.distanceVoyageKm;
            const assez = coupe - debut >= 3 && suite.length - coupe >= 3;
            if (!assez && franchit && coupe > debut && coupe < suite.length) noter('départ ou retour de voyage séparé de la sortie du même soir');
            if (assez || (franchit && coupe > debut && coupe < suite.length)) {
              decoupees.push(suite.slice(debut, coupe));
              debut = coupe;
              noter('moments coupés par un changement de lieu');
            }
          }
        }
        avant = i;
      }
      decoupees.push(suite.slice(debut));
    }
    suites.length = 0;
    suites.push(...decoupees);
  }
  // [occasions] Dans une suite dehors, une pause d'une heure avec changement d'endroit et d'événement du calendrier sépare deux moments.
  if (d.occasions && aLHeure.length) {
    const decoupees: PhotoD[][] = [];
    for (const suite of suites) {
      const segments: PhotoD[][] = [[suite[0]]];
      for (let i = 1; i < suite.length; i++) {
        if (instant(suite[i].date)! - instant(suite[i - 1].date)! >= SEUILS.occasionsPauseMin * 60_000) segments.push([suite[i]]);
        else segments.at(-1)!.push(suite[i]);
      }
      let courant: PhotoD[][] = [segments[0]];
      for (const seg of segments.slice(1)) {
        const ref = [...courant].reverse().find((x) => occasionsDe(x).length);
        if (ref && deuxOccasions(ref, seg)) {
          decoupees.push(courant.flat());
          courant = [seg];
          noter('sorties du même jour séparées par le calendrier');
        } else courant.push(seg);
      }
      decoupees.push(courant.flat());
    }
    suites.length = 0;
    suites.push(...decoupees);
  }
  const momentDe = (ps: PhotoD[]): Moment => {
    const g = ps.filter((p) => p.gps);
    const c = centre(g);
    return {
      photos: ps,
      t1: instant(ps[0].date)!,
      t2: instant(ps.at(-1)!.date)!,
      maison: g.length ? g.filter(chezSoi).length * 2 > g.length : true,
      situe: g.length > 0,
      lat: c?.lat ?? 0,
      lon: c?.lon ?? 0,
      distMax: domicile && g.length ? Math.max(...g.map((p) => kmEntre(p.gps!, domicile))) : 0,
      lieuConnu: lieuMajoritaire(g, lieuDe, domicile),
    };
  };
  let ms = suites.map(momentDe);

  // 1b. Un moment sans aucune photo située rejoint le moment situé voisin du même jour (comme l'application).
  for (let k = 0; k < ms.length; k++) {
    const m = ms[k];
    if (m.situe) continue;
    const jour = jourDe(m.photos[0].date);
    const ecart = (x: Moment) => Math.min(Math.abs(x.t1 - m.t2), Math.abs(m.t1 - x.t2));
    const voisins = [ms[k - 1], ms[k + 1]].filter((x) => x && x.situe && x.photos.some((p) => jourDe(p.date) === jour)).sort((a, b) => ecart(a) - ecart(b));
    const gros = d.suiteSansGps && m.photos.length >= SEUILS.grosSansGps && (!voisins.length || ecart(voisins[0]) > TROU_MOMENT_H * H_MS);
    if (gros && voisins.length) noter('gros moments sans position laissés à part');
    if (!voisins.length || gros) {
      m.maison = false;
      continue;
    }
    const v = voisins[0];
    v.photos = [...v.photos, ...m.photos].sort((a, b) => instant(a.date)! - instant(b.date)!);
    v.t1 = Math.min(v.t1, m.t1);
    v.t2 = Math.max(v.t2, m.t2);
    ms.splice(k, 1);
    k--;
  }
  // [suiteSansGps] Des moments sans position qui se suivent (36 h au plus entre deux) : un seul.
  if (d.suiteSansGps) {
    const reunis: Moment[] = [];
    for (const m of ms) {
      const p = reunis.at(-1);
      if (p && !p.situe && !m.situe && m.t1 - p.t2 <= NUIT_VOYAGE_H * H_MS) {
        p.photos = [...p.photos, ...m.photos];
        p.t2 = m.t2;
        noter('moments sans position réunis');
      } else reunis.push(m);
    }
    ms = reunis;
  }

  // Appareils vus dans un ensemble de moments (pour [deuxAppareils]).
  const appareils = (liste: Moment[]) => new Set(liste.flatMap((m) => m.photos.filter((p) => p.gps && p.appareil).map((p) => p.appareil!)));
  /** Un moment à la maison compte-t-il comme un retour pour ces moments dehors ? Non s'il vient seulement d'autres appareils. */
  const retour = (x: Moment, dehors: Moment[]) => {
    if (!(x.maison && x.situe)) return false;
    if (!d.deuxAppareils) return true;
    const a = appareils(dehors);
    const ici = x.photos.filter((p) => p.gps && chezSoi(p));
    if (!a.size || ici.some((p) => !p.appareil)) return true;
    const autre = !ici.some((p) => a.has(p.appareil!));
    if (autre) noter('photos à la maison d’un autre appareil ignorées');
    return !autre;
  };

  // 2. Voyages.
  const loin = (m: Moment) => m.situe && !m.maison && m.distMax > o.distanceVoyageKm;
  const jourNo = (t: number) => Math.floor(t / JOUR_MS);
  const voyageDe = new Set<Moment>();
  const voyages: Moment[][] = [];
  for (let i = 0; i < ms.length; ) {
    if (!loin(ms[i])) {
      i++;
      continue;
    }
    let fin = i;
    for (let k = i + 1; k < ms.length; k++) {
      if (retour(ms[k], ms.slice(i, fin + 1).filter(loin))) break;
      const trou = ms[k].t1 - ms[fin].t2;
      if (!d.jourSansPhoto) {
        if (trou > NUIT_VOYAGE_H * H_MS) break;
        if (loin(ms[k])) fin = k;
        continue;
      }
      if (trou > SEUILS.trouVoyageH * H_MS) break;
      if (!loin(ms[k])) continue;
      const tolere = kmEntre(ms[k], ms[fin]) <= SEUILS.memeLieuVoyageKm || (ms[k].distMax > SEUILS.tresLoinKm && ms[fin].distMax > SEUILS.tresLoinKm);
      if (trou > NUIT_VOYAGE_H * H_MS && !tolere) break;
      if (trou > NUIT_VOYAGE_H * H_MS) noter('voyage continué malgré un jour sans photo');
      fin = k;
    }
    if (jourNo(ms[fin].t2) > jourNo(ms[i].t1)) {
      // Un moment à la maison (d'un autre appareil, avec [deuxAppareils]) reste au quotidien, pas dans le voyage.
      const v = ms.slice(i, fin + 1).filter((m) => !(m.maison && m.situe));
      voyages.push(v);
      for (const m of v) voyageDe.add(m);
      i = fin + 1;
    } else i++;
  }

  // 3. Sorties, et moments à la maison.
  let sorties: { moments: Moment[]; dernier: number }[] = [];
  const maisons: Moment[] = [];
  ms.forEach((m, k) => {
    if (voyageDe.has(m)) return;
    if (m.maison) {
      maisons.push(m);
      return;
    }
    const s = sorties.at(-1);
    const der = s ? ms[s.dernier] : null;
    const rentre = () => ms.slice(s!.dernier + 1, k).some((x) => retour(x, s!.moments));
    const memeLieu = !!(s && der && m.situe && der.situe && kmEntre(m, der) <= MEME_LIEU_KM);
    const suite = memeLieu && m.t1 - der!.t2 <= JOUR_MS && !rentre();
    const autreAppareil = d.deuxAppareils && memeLieu && m.t1 - der!.t2 <= TROU_MOMENT_H * H_MS;
    const refOcc = d.occasions && s ? [...s.moments].reverse().find((x) => occasionsDe(x.photos).length) : undefined;
    const occasion = (suite || autreAppareil) && !!refOcc && deuxOccasions(refOcc.photos, m.photos);
    if (occasion) noter('sorties du même jour séparées par le calendrier');
    if ((suite || autreAppareil) && !occasion) {
      if (!suite) noter('sortie continuée malgré des photos à la maison');
      s!.moments.push(m);
      s!.dernier = k;
    } else sorties.push({ moments: [m], dernier: k });
  });

  const photosDe = (s: { moments: Moment[] }) => s.moments.flatMap((m) => m.photos);
  const t1De = (s: { moments: Moment[] }) => Math.min(...s.moments.map((m) => m.t1));
  const t2De = (s: { moments: Moment[] }) => Math.max(...s.moments.map((m) => m.t2));
  const lieuConnuDe = (s: { moments: Moment[] }) => lieuMajoritaire(photosDe(s).filter((p) => p.gps), lieuDe, domicile);

  // [calendrier] (i) Un événement court réunit les sorties prises pendant lui, au même endroit.
  const utiles = d.calendrier ? evenementsUtiles(evts) : [];
  /** Événements pendant lesquels une sortie ou un voyage a été pris : ils ne désignent pas une fête à la maison. */
  const dehors = new Set<EvenementCalendrier>();
  if (d.calendrier) {
    const courts = utiles.filter((e) => dureeEvenement(e) <= SEUILS.joursMaxEvenement * 86_400);
    const pendant = (s: { moments: Moment[] }, e: EvenementCalendrier) => {
      const ps = photosDe(s);
      return ps.filter((p) => prisePendant(e, p.date!)).length * 2 >= ps.length;
    };
    for (const e of courts) {
      const dedans = sorties.filter((s) => pendant(s, e));
      if (dedans.length < 2) continue;
      const groupes: (typeof sorties)[] = [];
      for (const s of dedans) {
        const c = centre(photosDe(s));
        // [occasions] Deux sorties que le calendrier distingue à l'heure près ne sont pas réunies par un événement plus long.
        const ou = groupes.find((g) => g.every((x) => { const cx = centre(photosDe(x)); return (!c || !cx || kmEntre(c, cx) <= SEUILS.kmEvenement) && !(d.occasions && deuxOccasions(photosDe(x), photosDe(s))); }));
        if (ou) ou.push(s);
        else groupes.push([s]);
      }
      for (const g of groupes) {
        if (g.length < 2) continue;
        g[0].moments = g.flatMap((s) => s.moments).sort((a, b) => a.t1 - b.t1);
        const retires = new Set(g.slice(1));
        sorties = sorties.filter((s) => !retires.has(s));
        noter('sorties réunies par un événement du calendrier', g.length - 1);
      }
    }
  }

  // [presMaison] Petite sortie tout près de la maison : au quotidien.
  if (d.presMaison && domicile) {
    sorties = sorties.filter((s) => {
      const ps = photosDe(s);
      const loinMax = Math.max(0, ...s.moments.filter((m) => m.situe).map((m) => m.distMax));
      const situee = s.moments.some((m) => m.situe);
      if (!situee || ps.length >= SEUILS.presPhotos || loinMax > SEUILS.presKm || lieuConnuDe(s)) return true;
      maisons.push(...s.moments);
      noter('petites sorties près de la maison mises au quotidien');
      return false;
    });
  }

  // [tailleMin] Sortie de moins de 3 photos : à la sortie ou au voyage voisin à moins de 2 h, sinon au quotidien.
  if (d.tailleMin) {
    const grandes = sorties.filter((s) => photosDe(s).length >= SEUILS.minSortie || lieuConnuDe(s));
    const petites = sorties.filter((s) => !grandes.includes(s));
    const gardees: typeof sorties = [];
    for (const s of petites) {
      const [a, b] = [t1De(s), t2De(s)];
      const ecart = (x1: number, x2: number) => (x2 < a ? a - x2 : x1 > b ? x1 - b : 0);
      let proche: { e: number; verser: () => void } | null = null;
      for (const g of grandes) {
        const e = ecart(t1De(g), t2De(g));
        if (e <= SEUILS.voisinH * H_MS && (!proche || e < proche.e)) proche = { e, verser: () => g.moments.push(...s.moments) };
      }
      for (const v of voyages) {
        const e = ecart(v[0].t1, v.at(-1)!.t2);
        if (e <= SEUILS.voisinH * H_MS && (!proche || e < proche.e)) proche = { e, verser: () => v.push(...s.moments) };
      }
      if (proche) {
        (proche as { verser: () => void }).verser();
        noter('petites sorties rattachées à la sortie voisine');
      } else if (domicile) {
        maisons.push(...s.moments);
        noter('petites sorties isolées mises au quotidien');
      } else gardees.push(s);
    }
    sorties = [...grandes, ...gardees];
    for (const s of sorties) s.moments.sort((x, y) => x.t1 - y.t1);
    for (const v of voyages) v.sort((x, y) => x.t1 - y.t1);
  }

  const parDate = (a: PhotoTri, b: PhotoTri) => instant(a.date)! - instant(b.date)! || a.id.localeCompare(b.id);
  const morceaux: Morceau[] = [];
  for (const v of voyages) {
    const ps = v.flatMap((m) => m.photos).sort(parDate);
    const etapes = etapesDuVoyage(v).map((e) => ({ ...morceau('sortie', e.photos, lieuDe, domicile), ...(centre(e.coeur) ?? {}) }));
    morceaux.push(morceau('voyage', ps, lieuDe, domicile, { etapes }));
  }
  for (const s of sorties) morceaux.push(morceau('sortie', photosDe(s).sort(parDate), lieuDe, domicile));

  // 4. Maison : par mois (ou par semaine), journées chargées à part ; [calendrier] (ii) une fête d'un jour au plus à part.
  if (d.calendrier) {
    const groupes = [...sorties.map((s) => photosDe(s)), ...voyages.map((v) => v.flatMap((m) => m.photos))];
    for (const e of utiles) if (groupes.some((ps) => ps.filter((p) => prisePendant(e, p.date!)).length * 2 >= ps.length)) dehors.add(e);
  }
  const photosMaison = maisons.flatMap((m) => m.photos.map((p) => ({ p, j: jourDe(m.photos[0].date)! })));
  const fetes = new Map<PhotoTri, string>();
  if (d.calendrier) {
    for (const e of utiles.filter((x) => !dehors.has(x) && dureeEvenement(x) <= 86_400 && (x.journee || dureeEvenement(x) >= 2 * 3600))) {
      const ps = photosMaison.filter((x) => !fetes.has(x.p) && prisePendant(e, x.p.date!));
      if (ps.length < SEUILS.photosFete) continue;
      for (const x of ps) fetes.set(x.p, `E${e.debut}|${e.titre}`);
      noter('fêtes à la maison isolées par le calendrier');
    }
  }
  const parJour = new Map<string, number>();
  for (const x of photosMaison) parJour.set(x.j, (parJour.get(x.j) ?? 0) + 1);
  const chargee = (j: string) => (parJour.get(j) ?? 0) >= PHOTOS_JOURNEE_CHARGEE;
  const veille = (j: string) => new Date(Date.parse(`${j}T12:00:00Z`) - JOUR_MS).toISOString().slice(0, 10);
  const lundi = (j: string) => {
    const t = Date.parse(`${j}T12:00:00Z`);
    return new Date(t - ((new Date(t).getUTCDay() + 6) % 7) * JOUR_MS).toISOString().slice(0, 10);
  };
  const periodes = new Map<string, { photos: PhotoTri[]; journee: boolean }>();
  for (const { p, j } of photosMaison) {
    let cle = o.maison === 'semaine' ? `S${lundi(j)}` : j.slice(0, 7);
    if (chargee(j)) {
      let debut = j;
      while (chargee(veille(debut))) debut = veille(debut);
      cle = `J${debut}`;
    } else if (fetes.has(p)) cle = fetes.get(p)!;
    const x = periodes.get(cle) ?? { photos: [], journee: cle.startsWith('J') || cle.startsWith('E') };
    x.photos.push(p);
    periodes.set(cle, x);
  }
  for (const x of periodes.values()) morceaux.push(morceau('maison', x.photos.sort(parDate), lieuDe, domicile, x.journee ? { journee: true } : {}));

  // [messagerie] Les images sans heure : dans la sortie du jour s'il n'y en a qu'une (« sortie »), sinon un dossier « Reçues » par mois.
  if (recues.length) {
    const parMois = new Map<string, PhotoD[]>();
    for (const p of recues) {
      const j = jourDe(p.date)!;
      if (d.messagerie === 'sortie') {
        const duJour = morceaux.filter((m) => m.sorte !== 'maison' && !(m as { recues?: boolean }).recues && m.photos.length >= 5 && m.photos.some((q) => jourDe(q.date) === j));
        if (duJour.length === 1) {
          const m = duJour[0];
          const cible = m.sorte === 'voyage' && m.etapes?.length ? (m.etapes.find((e) => e.photos.some((q) => jourDe(q.date) === j)) ?? m.etapes[0]) : m;
          cible.photos.push(p);
          if (cible !== m) m.photos.push(p);
          noter('images sans heure mises dans la sortie du jour');
          continue;
        }
      }
      parMois.set(j.slice(0, 7), [...(parMois.get(j.slice(0, 7)) ?? []), p]);
    }
    for (const ps of parMois.values()) morceaux.push(morceau('sortie', ps.sort(parDate), lieuDe, domicile, { recues: true }));
  }

  morceaux.sort((a, b) => instant(a.photos[0].date)! - instant(b.photos[0].date)!);
  return { morceaux, domicile, journal };
}
