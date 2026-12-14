// Tri par voyages, sorties et maison (étape « Tri automatique », SPEC § 6.4).
// D103 : la chronologie d'abord. Les photos dans l'ordre du temps forment des
// moments (pas de trou de plus de 3 h, pas de passage maison ↔ dehors) ; les
// moments loin de la maison qui s'enchaînent sans retour font un voyage, avec
// une étape par lieu ; les autres moments dehors sont des sorties ; à la
// maison, un dossier par mois et un par journée chargée. Des règles mesurées
// sur de vraies années (`ReglesTri`) évitent les petits dossiers ; le
// calendrier sépare deux occasions du même jour et donne un titre à montrer. Noms tirés des
// fichiers nommés à la main, des lieux connus et du géocodage, fait ailleurs
// (Nominatim) : les noms arrivent ici déjà trouvés, tout se teste sans réseau.

import type { LieuConnu } from './config';
import { dureeEvenement, evenementDesPhotos, evenementsUtiles, joursEvenement, prisePendant, type EvenementCalendrier } from './ics';
import { t } from './langue';
import { cleNom, nomAscii } from './noms';
import { avecDetail, combiner, deplacerFichiers, gardeSaPlace, RACINE, Transaction, type DossierPlan, type InfoTri, type Modification, type Plan } from './plan';
import { nomsSortie } from './sortie';

/**
 * Réglages du tri (D103, D104) : les étapes d'un voyage, la distance d'un
 * voyage (en crans à l'écran) et la maison par mois ou par semaine. Le reste
 * est fixe (constantes ci-dessous), mesuré sur une année réelle : le résultat
 * bouge à peine entre 2 et 4 h de trou ou entre 8 et 15 photos par journée.
 */
export interface OptionsTri {
  /** Un voyage de plusieurs jours : un sous-dossier par étape (true, conseillé) ou tout dans un seul dossier. */
  etapes: boolean;
  /** Distance au domicile (km) au-delà de laquelle une absence de plusieurs jours est un voyage. */
  distanceVoyageKm: number;
  /** À la maison, un dossier par mois (conseillé) ou par semaine (D104). */
  maison: 'mois' | 'semaine';
  /** Nomme les dossiers d'après les fichiers nommés à la main. */
  nomsFichiers: boolean;
  /** Utilise les lieux connus de la configuration. */
  lieuxConnus: boolean;
  /**
   * Découpage choisi pour un voyage en particulier (clé : `cleVoyage`), quand
   * il diffère de `etapes` : elle ne range pas tous ses voyages de la même
   * façon (douze jours à Paris : par jour ; un tour de Belgique : par lieu).
   */
  voyages?: Record<string, DecoupeVoyage>;
}

/** Un voyage dans un seul dossier, un sous-dossier par lieu visité, ou un par jour. */
export type DecoupeVoyage = 'un' | 'lieu' | 'jour';
export const cleVoyage = (du: string, au: string) => `${du}|${au}`;
/** Le découpage d'un voyage : celui choisi pour lui, sinon le réglage commun. */
export function decoupeVoyage(o: Pick<OptionsTri, 'etapes' | 'voyages'>, periode: string): DecoupeVoyage {
  return o.voyages?.[periode] ?? (o.etapes ? 'lieu' : 'un');
}

export const OPTIONS_TRI_DEFAUT: OptionsTri = { etapes: true, distanceVoyageKm: 50, maison: 'mois', nomsFichiers: true, lieuxConnus: true };

/** 30 km : l'ancienne distance par défaut d'un voyage, enregistrée dans les projets sans avoir été choisie (D87). */
const ANCIENNE_DISTANCE_VOYAGE = 30;

/**
 * Réglages enregistrés d'un projet : les étapes (cochées par défaut) et la
 * distance d'un voyage ; l'ancienne distance par défaut laisse place à la
 * nouvelle. Les réglages du tri d'avant D103 (rayon, durée d'une sortie, par
 * jour ou par mois, calendrier) n'ont plus d'effet et sont ignorés.
 */
function voyagesEnregistres(v: unknown): Pick<OptionsTri, 'voyages'> | null {
  if (typeof v !== 'object' || v === null) return null;
  const voyages = Object.fromEntries(Object.entries(v).filter((x): x is [string, DecoupeVoyage] => /^\d{4}-\d{2}-\d{2}\|\d{4}-\d{2}-\d{2}$/.test(x[0]) && (x[1] === 'un' || x[1] === 'lieu' || x[1] === 'jour')));
  return Object.keys(voyages).length ? { voyages } : null;
}

export function optionsDuProjet(enregistrees: unknown): OptionsTri {
  const x = (typeof enregistrees === 'object' && enregistrees !== null ? enregistrees : {}) as Partial<Record<keyof OptionsTri, unknown>>;
  const d = OPTIONS_TRI_DEFAUT;
  const distance = typeof x.distanceVoyageKm === 'number' && Number.isFinite(x.distanceVoyageKm) && x.distanceVoyageKm > 0 ? x.distanceVoyageKm : d.distanceVoyageKm;
  return {
    ...d,
    etapes: typeof x.etapes === 'boolean' ? x.etapes : d.etapes,
    distanceVoyageKm: distance === ANCIENNE_DISTANCE_VOYAGE ? d.distanceVoyageKm : distance,
    maison: x.maison === 'semaine' ? 'semaine' : 'mois',
    ...(voyagesEnregistres(x.voyages) ?? {}),
  };
}

// ---------------------------------------------------------------------------
// Briques du script 01
// ---------------------------------------------------------------------------

/** Rayon terrestre moyen du script 01 (`EARTH_RADIUS_KM`). */
export const RAYON_TERRE_KM = 6371.0088;

/** Distance haversine en mètres. */
export function distanceM(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const rad = Math.PI / 180;
  const dlat = (lat2 - lat1) * rad;
  const dlon = (lon2 - lon1) * rad;
  const a = Math.sin(dlat / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dlon / 2) ** 2;
  return 2 * RAYON_TERRE_KM * 1000 * Math.asin(Math.sqrt(Math.min(1, a)));
}

/** `sanitize` du script 01 : `nomAscii`, ou « Lieu_inconnu » s'il ne reste rien. */
export function sanitize(nom: string): string {
  return nomAscii(nom) || nomsSortie().lieuInconnu;
}

/** Noms générés par les appareils et applications : ils ne décrivent rien (script 01). */
const GENERIQUES = [
  /^img[-_ ]?\d+/,
  /^vid[-_ ]?\d+/,
  /^fb_img/,
  /[-_]wa\d{3,}$/,
  /^dsc[nf]?[-_ ]?\d+/,
  /^dscf?\d+/,
  /^pxl[-_ ]?\d+/,
  /^p\d{7,}/,
  /^gopr\d+/,
  /^mvimg/,
  /^pano/,
  /^burst\d*/,
  /^\d{4}[-_]?\d{2}[-_]?\d{2}/,
  /^\d{6,}$/,
  /^(photo|image|img|foto|picture|pic)[-_ ]?\d*$/,
  /^(screenshot|capture|capture[-_ ]d.ecran)/,
  /^whatsapp/,
  /^(signal|telegram|messenger|snapchat|facebook|instagram)/,
  /^(copie|copy|edited|modifi)/,
  /^(vlc|snapshot)/,
  /^videocapture/,
  /^untitled/,
  /^recadr/,
  /^scan\d*$/,
  /^lrm?_?\d+/,
  /^resized/,
];

/** Nom sans sa dernière extension (`Path.stem`). */
function radical(nomFichier: string): string {
  const nom = nomFichier.slice(nomFichier.lastIndexOf('/') + 1);
  const i = nom.lastIndexOf('.');
  return i > 0 ? nom.slice(0, i) : nom;
}

/**
 * Nom exploitable si le fichier a été nommé à la main, sinon `null`, sans sa
 * date : « Anniversaire Lea.jpg » → « Anniversaire_Lea » ;
 * « Plage_27-29.06.25_3.jpg » → « Plage » ; « IMG_2043.jpg » → `null`.
 */
export function nomDescriptif(nomFichier: string): string | null {
  let base = radical(nomFichier).trim();
  // Retire un suffixe de duplication : (1), -2, _copie.
  base = base.replace(/[\s_-]*\(\d+\)$/, '');
  if (base.length > 6) base = base.replace(/[\s_-]+\d{1,2}$/, '');
  const n = base.toLowerCase();
  if (GENERIQUES.some((motif) => motif.test(n))) return null;
  // Trop peu de lettres pour décrire quoi que ce soit, ou nom à rallonge.
  if ((base.match(/\p{L}/gu) ?? []).length < 4) return null;
  if (base.length > 60) return null;
  // La date se retire avant `sanitize`, qui en ôte les points : sinon
  // « Ville_25-26.07.25 » donnait « Ville_25 », et les fichiers d'un même
  // lieu pris des jours différents comptaient chacun pour un nom.
  return sanitize(sansDate(base));
}

const MOTIFS_DATE = [
  /[_\-. ]\d{1,2}[-–]\d{1,2}[.-]\d{1,2}[.-]\d{2,4}$/, // 27-29.06.25
  /[_\-. ]\d{1,2}[.-]\d{1,2}[.-]\d{2,4}$/, // 09.06.25 / 9-6-2025
  /[_\-. ]\d{1,2}[.-]\d{4}$/, // 05.2025
  /[_\-. ]\d{4}[-_]\d{2}([-_]\d{2})?$/, // 2025-06-09
  /[_\-. ]\d{6,8}$/, // 090625 / 20250609
];

/** Retire une date en fin de description, pour ne pas la dupliquer (« Jardin_11.07.25 » → « Jardin »). */
export function sansDate(desc: string): string {
  let d = desc;
  // Deux passes : « …_09.06.25_2 », etc.
  for (let passe = 0; passe < 2; passe++) for (const m of MOTIFS_DATE) d = d.replace(m, '');
  return d.replace(/^[_\-. ]+|[_\-. ]+$/g, '') || d;
}

/** Nom descriptif le plus fréquent parmi des noms de fichiers ; à égalité, le plus long. */
export function nomDominant(nomsFichiers: string[]): string | null {
  const compte = new Map<string, number>();
  for (const nom of nomsFichiers) {
    const d = nomDescriptif(nom);
    if (d) compte.set(d, (compte.get(d) ?? 0) + 1);
  }
  let meilleur: [string, number] | null = null;
  for (const [d, n] of compte) {
    if (!meilleur || n > meilleur[1] || (n === meilleur[1] && d.length > meilleur[0].length)) meilleur = [d, n];
  }
  return meilleur?.[0] ?? null;
}

/** Noms de mois, en français et en anglais (dossiers d'un utilisateur anglophone, D60). */
const MOIS = new Set([
  ...['janvier', 'fevrier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'aout', 'août', 'septembre', 'octobre', 'novembre', 'decembre', 'décembre'],
  ...['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'],
]);

/** Dossier de mois (« 01_janvier », « 2025-01 janvier », « 03 March ») ou nom listé dans `extra`. */
export function estDossierMois(nom: string, extra: string[] = []): boolean {
  const n = nom.trim().toLowerCase();
  if (extra.some((x) => x.trim().toLowerCase() === n)) return true;
  return MOIS.has(n.replace(/^[\d\-_. ]+/, ''));
}

// ---------------------------------------------------------------------------
// Regroupement GPS (DBSCAN haversine) : il formait les dossiers avant D103 ;
// il sert encore à repérer les lieux fréquents à enregistrer.
// ---------------------------------------------------------------------------

export interface PhotoTri {
  id: string;
  /** Nom de fichier, pour les noms descriptifs. */
  nom: string;
  /** Prise de vue, heure locale : « AAAA-MM-JJTHH:MM:SS » ou « AAAA-MM-JJ ». */
  date?: string;
  gps?: { lat: number; lon: number };
  /** Modèle de l'appareil (EXIF), pour ne pas confondre deux téléphones à deux endroits. */
  appareil?: string;
}

export interface GroupeGps {
  /** Numéro du groupe (étiquette DBSCAN : ordre de la première photo). */
  index: number;
  /** Centroïde, à géocoder. */
  lat: number;
  lon: number;
  /** Photos avec GPS du groupe. */
  n: number;
}

export interface Groupes {
  /** Toutes les photos, dans l'ordre reçu. */
  photos: PhotoTri[];
  /** Photo dans le rayon d'un lieu connu → ce lieu (ou sans GPS, prise un jour passé surtout là). */
  lieuDe: Map<string, LieuConnu>;
  /** Photo → groupe GPS (avec GPS, ou rattachée au groupe du même jour). */
  groupeDe: Map<string, number>;
  groupes: GroupeGps[];
  /** Domicile explicite (D19), ou `null` : pas de passe voyages. */
  domicile: LieuConnu | null;
}

/** Composantes connexes à distance ≤ `rayonM` (DBSCAN, `min_samples=1`), avec une grille pour aller vite. */
function composantesGps(points: { lat: number; lon: number }[], rayonM: number): number[] {
  const parent = points.map((_, i) => i);
  const trouver = (x: number): number => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  };
  const unir = (a: number, b: number) => {
    const ra = trouver(a);
    const rb = trouver(b);
    if (ra !== rb) parent[Math.max(ra, rb)] = Math.min(ra, rb);
  };
  // Cellules d'au moins le rayon de côté : deux points proches sont dans des cellules voisines.
  const pasLat = (rayonM / (RAYON_TERRE_KM * 1000)) * (180 / Math.PI);
  const latMax = Math.max(0, ...points.map((p) => Math.abs(p.lat)));
  const pasLon = pasLat / Math.max(0.01, Math.cos(Math.min(89.9, latMax + pasLat) * (Math.PI / 180)));
  const cellules = new Map<string, number[]>();
  const cle = (i: number, j: number) => `${i}|${j}`;
  points.forEach((p, k) => {
    const c = cle(Math.floor(p.lat / pasLat), Math.floor(p.lon / pasLon));
    cellules.set(c, [...(cellules.get(c) ?? []), k]);
  });
  points.forEach((p, k) => {
    const ci = Math.floor(p.lat / pasLat);
    const cj = Math.floor(p.lon / pasLon);
    for (let di = -1; di <= 1; di++) {
      for (let dj = -1; dj <= 1; dj++) {
        for (const m of cellules.get(cle(ci + di, cj + dj)) ?? []) {
          if (m > k && distanceM(p.lat, p.lon, points[m].lat, points[m].lon) <= rayonM) unir(k, m);
        }
      }
    }
  });
  // Étiquettes dans l'ordre de la première photo de chaque groupe, comme scikit-learn.
  const etiquette = new Map<number, number>();
  return points.map((_, k) => {
    const r = trouver(k);
    if (!etiquette.has(r)) etiquette.set(r, etiquette.size);
    return etiquette.get(r)!;
  });
}

const jourDe = (date?: string) => (date && /^\d{4}-\d{2}-\d{2}/.test(date) ? date.slice(0, 10) : null);

/**
 * Instant d'une date locale (sans fuseau, pour éviter les changements
 * d'heure), en ms. Une date sans heure compte pour midi : à minuit, des
 * photos datées du jour seulement prolongeaient le voyage de l'avant-veille
 * (D103).
 */
function instant(date?: string): number | null {
  const m = date?.match(/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2}))?)?/);
  if (!m) return null;
  return Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] ?? 12), +(m[5] ?? 0), +(m[6] ?? 0));
}

/**
 * Regroupement du script 01 : chaque photo avec GPS dans le rayon du lieu
 * connu le plus proche lui est rattachée ; les autres forment des groupes
 * (DBSCAN haversine) ; une photo sans GPS rejoint le lieu le plus fréquent
 * de sa journée, lieu connu compris (D87 : une journée à la maison n'envoie
 * plus ses photos sans GPS dans `Sans_lieu`).
 */
export function grouper(photos: PhotoTri[], lieux: LieuConnu[], o: { rayonKm: number; lieuxConnus: boolean } = { rayonKm: 2, lieuxConnus: true }): Groupes {
  const actifs = o.lieuxConnus ? lieux : [];
  const lieuDe = new Map<string, LieuConnu>();
  const avecGps: PhotoTri[] = [];
  for (const p of photos) {
    if (!p.gps) continue;
    if (actifs.length) {
      // Le lieu le plus proche seulement (à égalité, le premier par nom), comme le script.
      let proche: { d: number; l: LieuConnu } | null = null;
      for (const l of actifs) {
        const d = distanceM(p.gps.lat, p.gps.lon, l.lat, l.lon);
        if (!proche || d < proche.d || (d === proche.d && sanitize(l.nom) < sanitize(proche.l.nom))) proche = { d, l };
      }
      if (proche && proche.d <= proche.l.rayon_m) {
        lieuDe.set(p.id, proche.l);
        continue;
      }
    }
    avecGps.push(p);
  }

  const etiquettes = composantesGps(
    avecGps.map((p) => p.gps!),
    o.rayonKm * 1000,
  );
  const groupeDe = new Map<string, number>();
  const sommes: { lat: number; lon: number; n: number }[] = [];
  avecGps.forEach((p, k) => {
    const e = etiquettes[k];
    groupeDe.set(p.id, e);
    sommes[e] ??= { lat: 0, lon: 0, n: 0 };
    sommes[e].lat += p.gps!.lat;
    sommes[e].lon += p.gps!.lon;
    sommes[e].n++;
  });
  const groupes = sommes.map((s, index) => ({ index, lat: s.lat / s.n, lon: s.lon / s.n, n: s.n }));

  // Photos sans GPS : le lieu le plus fréquent de la journée, groupe GPS ou lieu connu (le premier vu à égalité).
  const parJour = new Map<string, Map<number | LieuConnu, number>>();
  for (const p of photos) {
    const ou = lieuDe.get(p.id) ?? groupeDe.get(p.id);
    const j = jourDe(p.date);
    if (ou === undefined || !j) continue;
    const c = parJour.get(j) ?? new Map<number | LieuConnu, number>();
    c.set(ou, (c.get(ou) ?? 0) + 1);
    parJour.set(j, c);
  }
  for (const p of photos) {
    if (p.gps) continue;
    const c = parJour.get(jourDe(p.date) ?? '');
    if (!c) continue;
    let meilleur: [number | LieuConnu, number] | null = null;
    for (const [ou, n] of c) if (!meilleur || n > meilleur[1]) meilleur = [ou, n];
    const ou = meilleur![0];
    if (typeof ou === 'number') groupeDe.set(p.id, ou);
    else lieuDe.set(p.id, ou);
  }

  return { photos, lieuDe, groupeDe, groupes, domicile: actifs.find((l) => l.domicile) ?? null };
}

// ---------------------------------------------------------------------------
// Découpage chronologique (D103)
// ---------------------------------------------------------------------------

/** Trou (heures) entre deux photos qui sépare deux moments. */
export const TROU_MOMENT_H = 3;
/** Écart maximal (heures) entre deux moments loin d'un même voyage : une nuit dehors. */
const NUIT_VOYAGE_H = 36;
/** Le même endroit (à 5 km près) le lendemain, sans retour à la maison entre-temps : la même sortie. */
const MEME_LIEU_KM = 5;
/** Une journée d'au moins 10 photos à la maison forme son propre dossier (Noël, un anniversaire). */
export const PHOTOS_JOURNEE_CHARGEE = 10;
/** Étapes d'un voyage : les endroits à moins de 10 km sont réunis ; un moment de moins de 3 photos suit l'étape voisine. */
const RAYON_ETAPE_KM = 10;
const PHOTOS_MIN_ETAPE = 3;

const H_MS = 3_600_000;
const JOUR_MS = 86_400_000;
const deux = (n: number) => String(n).padStart(2, '0');

/** Ce que le découpage forme, avant les noms : un voyage (avec ses étapes), une sortie, ou une période à la maison. */
export interface Morceau {
  sorte: 'voyage' | 'sortie' | 'maison';
  /** Triées par date. */
  photos: PhotoTri[];
  /** Premier et dernier jour (AAAA-MM-JJ). */
  du: string;
  au: string;
  /** Centre des photos situées (absent si aucune). */
  lat?: number;
  lon?: number;
  /** Sortie (ou étape) dans un lieu connu autre que le domicile. */
  lieuConnu?: LieuConnu;
  /** Voyage : ses étapes (sorte « sortie »), dans l'ordre du temps, toujours calculées. */
  etapes?: Morceau[];
  /** Maison : journée(s) chargée(s) plutôt qu'un mois ou une semaine. */
  journee?: boolean;
}

export interface Decoupage {
  morceaux: Morceau[];
  domicile: LieuConnu | null;
  /** Combien de fois chaque règle de `ReglesTri` a joué (dossiers ou photos, selon la règle). */
  journal?: Record<string, number>;
}

interface Moment {
  photos: PhotoTri[];
  t1: number;
  t2: number;
  /** Au domicile (la majorité de ses photos situées), ou sans aucune position avant rattachement. */
  maison: boolean;
  situe: boolean;
  lat: number;
  lon: number;
  /** Distance maximale au domicile (km), 0 sans domicile. */
  distMax: number;
  lieuConnu?: LieuConnu;
}

const kmEntre = (a: { lat: number; lon: number }, b: { lat: number; lon: number }) => distanceM(a.lat, a.lon, b.lat, b.lon) / 1000;

/** Centre des photos situées, ou `null`. */
function centre(photos: PhotoTri[]): { lat: number; lon: number } | null {
  const g = photos.filter((p) => p.gps);
  if (!g.length) return null;
  return { lat: g.reduce((s, p) => s + p.gps!.lat, 0) / g.length, lon: g.reduce((s, p) => s + p.gps!.lon, 0) / g.length };
}

/** Le lieu connu le plus fréquent parmi des photos, s'il en réunit plus de la moitié des situées. */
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

/** Morceau fait de photos (triées par date). */
function morceau(sorte: Morceau['sorte'], photos: PhotoTri[], lieuDe: Map<PhotoTri, LieuConnu>, domicile: LieuConnu | null, extra: Partial<Morceau> = {}): Morceau {
  const c = centre(photos);
  const lc = sorte === 'maison' ? undefined : lieuMajoritaire(photos, lieuDe, domicile);
  return { sorte, photos, du: jourDe(photos[0].date)!, au: jourDe(photos.at(-1)!.date)!, ...(c ?? {}), ...(lc ? { lieuConnu: lc } : {}), ...extra };
}

/**
 * Règles du découpage ajoutées après la mesure sur de vraies années rangées à
 * la main (décembre 2026, `docs/reprise_2026-12/REPRISE.md` § 4 ter) : le tri
 * d'avant proposait une fois et demie trop de dossiers, dont 40 % de moins de
 * 5 photos, presque tous des morceaux d'une sortie plus grosse. Chacune peut
 * être éteinte (`AUCUNE_REGLE` rend le découpage d'avant), ce qui permet de
 * mesurer son effet avec `mesurer_tri.mjs`.
 */
export interface ReglesTri {
  /** Photo sans GPS : elle suit la photo située la plus proche dans le temps, avant OU après (3 h au plus), du même appareil d'abord. */
  voisinage: boolean;
  /** Deux appareils : une photo prise à la maison par un autre appareil ne coupe ni une sortie ni un voyage ; le même endroit à moins de 3 h reste la même sortie. */
  deuxAppareils: boolean;
  /** Une sortie de moins de 5 photos à moins de 2 km de la maison (place de jeux, position qui dérive) va au quotidien. */
  presMaison: boolean;
  /** Appareil photo seul : des moments sans aucune position qui se suivent font un seul dossier ; un moment sans position de 5 photos ou plus n'est plus versé dans le moment situé du même jour. */
  suiteSansGps: boolean;
  /** Deux endroits à plus de 15 km l'un de l'autre, séparés de 30 minutes, avec 3 photos chacun : deux moments, même sans passage par la maison. */
  sautLieu: boolean;
  /** Avec `sautLieu` : un saut qui franchit la distance de voyage coupe même s'il n'y a qu'une photo d'un côté (concert le soir près de la maison, puis une photo sur la route du départ). */
  departVoyage: boolean;
  /** Voyage : jusqu'à 4 jours sans photo tolérés si l'on retrouve le même endroit (30 km) ou si l'on est très loin (200 km). */
  jourSansPhoto: boolean;
  /** Une sortie de moins de 3 photos rejoint la sortie voisine à moins de 2 h (photo prise en route), sinon le quotidien. */
  tailleMin: boolean;
  /** Un endroit photographié 5 jours ou plus, par petites séries (médiane < 6 photos), devient un seul dossier (activité de chaque semaine), à nommer une fois. */
  lieuxRecurrents: boolean;
  /** Calendrier : un événement de 4 jours au plus réunit les sorties prises pendant lui au même endroit ; une fête à la maison (événement d'un jour au plus, 4 photos) a son dossier. */
  calendrier: boolean;
  /** Calendrier : deux groupes de photos à plus de 500 m, séparés d'une heure, pris pendant deux événements à l'heure différents (un cours l'après-midi, un souper le soir), font deux sorties, sauf si un événement « journée entière » d'un seul jour les couvre tous les deux. */
  occasions: boolean;
}

export const REGLES_TRI: ReglesTri = { voisinage: true, deuxAppareils: true, presMaison: true, suiteSansGps: true, sautLieu: true, departVoyage: true, jourSansPhoto: true, tailleMin: true, lieuxRecurrents: true, calendrier: true, occasions: true };
/** Toutes les règles éteintes : le découpage d'avant décembre 2026 (D103), pour mesurer et pour les tests de la mécanique de base. */
export const AUCUNE_REGLE: ReglesTri = { voisinage: false, deuxAppareils: false, presMaison: false, suiteSansGps: false, sautLieu: false, departVoyage: false, jourSansPhoto: false, tailleMin: false, lieuxRecurrents: false, calendrier: false, occasions: false };

/** Seuils des règles : réglés sur trois années d'une seule famille, à revoir avec d'autres (`mesurer_tri.mjs`). */
export const SEUILS_TRI = {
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

/**
 * Découpage du tri (D103), sans noms ni réseau, pour des photos datées :
 * 1. dans l'ordre du temps, un moment s'arrête après 3 h sans photo ou au
 *    passage de la maison (le domicile) au dehors ; une photo sans GPS suit
 *    la photo située la plus proche dans le temps. Un moment sans aucune
 *    photo située rejoint le moment voisin du même jour, sinon il devient une
 *    sortie sans lieu ;
 * 2. des moments à plus de `distanceVoyageKm` de la maison qui s'enchaînent
 *    (36 h au plus entre deux, aucune photo prise à la maison entre eux), sur
 *    au moins deux jours, font un voyage : tout ce qui est pris entre le
 *    premier et le dernier en fait partie, photos sur la route comprises ;
 * 3. les autres moments dehors sont des sorties ; le même endroit le
 *    lendemain, sans retour à la maison, reste la même sortie. Un lieu connu
 *    autre que le domicile (des proches, le club) est « dehors » : il nomme
 *    la sortie ;
 * 4. à la maison, un dossier par mois (ou par semaine, du lundi au
 *    dimanche, D104) ; une journée d'au moins 10 photos
 *    forme le sien, réuni avec les journées chargées qui la suivent (Noël,
 *    les 24 et 25).
 * Sans domicile, ni maison ni voyage : tout devient sortie.
 *
 * Les règles de `r` (voir `ReglesTri`) réunissent ce que cette mécanique
 * coupe trop et séparent, avec le calendrier `evts`, deux occasions du même
 * jour. `journal` dit combien de fois chacune a joué.
 */
export function decouper(photos: PhotoTri[], lieux: LieuConnu[], o: OptionsTri = OPTIONS_TRI_DEFAUT, evts: EvenementCalendrier[] = [], r: ReglesTri = REGLES_TRI): Decoupage {
  const journal: Record<string, number> = {};
  const noter = (quoi: string, n = 1) => (journal[quoi] = (journal[quoi] ?? 0) + n);
  const actifs = o.lieuxConnus ? [...lieux] : [];

  // [lieuxRecurrents] Endroits de chaque semaine : un seul dossier chacun.
  if (r.lieuxRecurrents) {
    const dates = new Map(photos.map((p) => [p.id, p.date]));
    let k = 0;
    for (const f of lieuxFrequents(photos, actifs, SEUILS_TRI.joursRecurrent, 150)) {
      const parJour = new Map<string, number>();
      for (const id of f.photos) parJour.set(dates.get(id)!.slice(0, 10), (parJour.get(dates.get(id)!.slice(0, 10)) ?? 0) + 1);
      const n = [...parJour.values()].sort((a, b) => a - b);
      if (n[Math.floor(n.length / 2)] >= SEUILS_TRI.medianeRecurrent) continue;
      // Près de la maison, ce sont des positions qui dérivent ou la place de jeux : le quotidien s'en charge.
      const dom = actifs.find((l) => l.domicile);
      if (dom && distanceM(f.lat, f.lon, dom.lat, dom.lon) <= SEUILS_TRI.presKm * 1000) continue;
      actifs.push({ id: `auto-${++k}`, nom: `${nomsSortie().lieuHabituel}_${k}`, lat: f.lat, lon: f.lon, rayon_m: SEUILS_TRI.rayonRecurrentM, domicile: false, un_seul_dossier: true, notes: '' });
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
  const datees = photos.filter((p) => instant(p.date) !== null).sort((a, b) => instant(a.date)! - instant(b.date)! || a.id.localeCompare(b.id));

  // [voisinage] État (maison ou dehors) d'une photo sans GPS : celui de la photo située la plus proche, avant ou après.
  const etatVoisin = new Map<PhotoTri, boolean>();
  if (r.voisinage) {
    const fenetre = TROU_MOMENT_H * H_MS;
    datees.forEach((p, i) => {
      if (p.gps) return;
      const t = instant(p.date)!;
      let meme: { e: number; p: PhotoTri } | null = null;
      let autre: { e: number; p: PhotoTri } | null = null;
      const voir = (q: PhotoTri) => {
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
      const v = (meme ?? autre) as { e: number; p: PhotoTri } | null;
      if (v) etatVoisin.set(p, chezSoi(v.p));
    });
  }

  // [occasions] Événements à l'heure et journées entières du calendrier, pour un groupe de photos.
  const utilesOcc = r.occasions ? evenementsUtiles(evts) : [];
  const aLHeure = utilesOcc.filter((e) => !e.journee && dureeEvenement(e) <= SEUILS_TRI.occasionsMaxH * 3600);
  // Une journée entière d'UN jour (« Journée à Lausanne ») couvre les deux ; sur plusieurs jours, c'est souvent l'agenda de quelqu'un d'autre (« X travaille », 3 jours), qui ne dit rien de la sortie.
  const journees = utilesOcc.filter((e) => e.journee && dureeEvenement(e) <= 86_400);
  const pendantPhotos = (ps: PhotoTri[], e: EvenementCalendrier) => ps.filter((p) => prisePendant(e, p.date!)).length * 2 >= ps.length;
  const cacheOcc = new Map<PhotoTri[], EvenementCalendrier[]>();
  const occasionsDe = (ps: PhotoTri[]) => {
    let x = cacheOcc.get(ps);
    if (!x) cacheOcc.set(ps, (x = aLHeure.filter((e) => pendantPhotos(ps, e))));
    return x;
  };
  /** Deux groupes de photos situées, à plus de 500 m, pris pendant des événements à l'heure différents, sans journée entière qui les couvre tous les deux. */
  const deuxOccasions = (a: PhotoTri[], b: PhotoTri[]) => {
    const [ca, cb] = [centre(a), centre(b)];
    if (!ca || !cb || kmEntre(ca, cb) <= SEUILS_TRI.occasionsKm) return false;
    const [ea, eb] = [occasionsDe(a), occasionsDe(b)];
    if (!ea.length || !eb.length || ea.some((e) => eb.includes(e))) return false;
    return !journees.some((e) => pendantPhotos(a, e) && pendantPhotos(b, e));
  };

  // 1. Moments.
  const suites: PhotoTri[][] = [];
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
  if (r.sautLieu) {
    const decoupees: PhotoTri[][] = [];
    for (const suite of suites) {
      let debut = 0;
      let avant: number | null = null;
      for (let i = 0; i < suite.length; i++) {
        const p = suite[i];
        if (!p.gps) continue;
        if (avant !== null && avant >= debut) {
          const a = suite[avant];
          const trou = instant(p.date)! - instant(a.date)!;
          if (trou >= SEUILS_TRI.sautMin * 60_000 && kmEntre(a.gps!, p.gps) > SEUILS_TRI.sautKm) {
            // Les photos sans position entre les deux vont du côté le plus proche dans le temps.
            let coupe = i;
            while (coupe - 1 > avant && instant(p.date)! - instant(suite[coupe - 1].date)! < instant(suite[coupe - 1].date)! - instant(a.date)!) coupe--;
            // [departVoyage] Le saut franchit la distance de voyage : une seule photo d'un côté suffit.
            const franchit = r.departVoyage && !!domicile && kmEntre(a.gps!, domicile) > o.distanceVoyageKm !== kmEntre(p.gps, domicile) > o.distanceVoyageKm;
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
  if (r.occasions && aLHeure.length) {
    const decoupees: PhotoTri[][] = [];
    for (const suite of suites) {
      const segments: PhotoTri[][] = [[suite[0]]];
      for (let i = 1; i < suite.length; i++) {
        if (instant(suite[i].date)! - instant(suite[i - 1].date)! >= SEUILS_TRI.occasionsPauseMin * 60_000) segments.push([suite[i]]);
        else segments.at(-1)!.push(suite[i]);
      }
      let courant: PhotoTri[][] = [segments[0]];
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
  const momentDe = (ps: PhotoTri[]): Moment => {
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
    const gros = r.suiteSansGps && m.photos.length >= SEUILS_TRI.grosSansGps && (!voisins.length || ecart(voisins[0]) > TROU_MOMENT_H * H_MS);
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
  if (r.suiteSansGps) {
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
    if (!r.deuxAppareils) return true;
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
      if (!r.jourSansPhoto) {
        if (trou > NUIT_VOYAGE_H * H_MS) break;
        if (loin(ms[k])) fin = k;
        continue;
      }
      if (trou > SEUILS_TRI.trouVoyageH * H_MS) break;
      if (!loin(ms[k])) continue;
      const tolere = kmEntre(ms[k], ms[fin]) <= SEUILS_TRI.memeLieuVoyageKm || (ms[k].distMax > SEUILS_TRI.tresLoinKm && ms[fin].distMax > SEUILS_TRI.tresLoinKm);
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
    const autreAppareil = r.deuxAppareils && memeLieu && m.t1 - der!.t2 <= TROU_MOMENT_H * H_MS;
    const refOcc = r.occasions && s ? [...s.moments].reverse().find((x) => occasionsDe(x.photos).length) : undefined;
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
  const utiles = r.calendrier ? evenementsUtiles(evts) : [];
  /** Événements pendant lesquels une sortie ou un voyage a été pris : ils ne désignent pas une fête à la maison. */
  const dehors = new Set<EvenementCalendrier>();
  if (r.calendrier) {
    const courts = utiles.filter((e) => dureeEvenement(e) <= SEUILS_TRI.joursMaxEvenement * 86_400);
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
        const ou = groupes.find((g) => g.every((x) => { const cx = centre(photosDe(x)); return (!c || !cx || kmEntre(c, cx) <= SEUILS_TRI.kmEvenement) && !(r.occasions && deuxOccasions(photosDe(x), photosDe(s))); }));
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
  if (r.presMaison && domicile) {
    sorties = sorties.filter((s) => {
      const ps = photosDe(s);
      const loinMax = Math.max(0, ...s.moments.filter((m) => m.situe).map((m) => m.distMax));
      const situee = s.moments.some((m) => m.situe);
      if (!situee || ps.length >= SEUILS_TRI.presPhotos || loinMax > SEUILS_TRI.presKm || lieuConnuDe(s)) return true;
      maisons.push(...s.moments);
      noter('petites sorties près de la maison mises au quotidien');
      return false;
    });
  }

  // [tailleMin] Sortie de moins de 3 photos : à la sortie ou au voyage voisin à moins de 2 h, sinon au quotidien.
  if (r.tailleMin) {
    const grandes = sorties.filter((s) => photosDe(s).length >= SEUILS_TRI.minSortie || lieuConnuDe(s));
    const petites = sorties.filter((s) => !grandes.includes(s));
    const gardees: typeof sorties = [];
    for (const s of petites) {
      const [a, b] = [t1De(s), t2De(s)];
      const ecart = (x1: number, x2: number) => (x2 < a ? a - x2 : x1 > b ? x1 - b : 0);
      let proche: { e: number; verser: () => void } | null = null;
      for (const g of grandes) {
        const e = ecart(t1De(g), t2De(g));
        if (e <= SEUILS_TRI.voisinH * H_MS && (!proche || e < proche.e)) proche = { e, verser: () => g.moments.push(...s.moments) };
      }
      for (const v of voyages) {
        const e = ecart(v[0].t1, v.at(-1)!.t2);
        if (e <= SEUILS_TRI.voisinH * H_MS && (!proche || e < proche.e)) proche = { e, verser: () => v.push(...s.moments) };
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
  if (r.calendrier) {
    const groupes = [...sorties.map((s) => photosDe(s)), ...voyages.map((v) => v.flatMap((m) => m.photos))];
    for (const e of utiles) if (groupes.some((ps) => ps.filter((p) => prisePendant(e, p.date!)).length * 2 >= ps.length)) dehors.add(e);
  }
  const photosMaison = maisons.flatMap((m) => m.photos.map((p) => ({ p, j: jourDe(m.photos[0].date)! })));
  const fetes = new Map<PhotoTri, string>();
  if (r.calendrier) {
    for (const e of utiles.filter((x) => !dehors.has(x) && dureeEvenement(x) <= 86_400 && (x.journee || dureeEvenement(x) >= 2 * 3600))) {
      const ps = photosMaison.filter((x) => !fetes.has(x.p) && prisePendant(e, x.p.date!));
      if (ps.length < SEUILS_TRI.photosFete) continue;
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

  morceaux.sort((a, b) => instant(a.photos[0].date)! - instant(b.photos[0].date)!);
  return { morceaux, domicile, journal };
}

/**
 * Étapes d'un voyage, par lieu : les moments situés d'au moins 3 photos à
 * moins de 10 km l'un de l'autre (de proche en proche) font une étape ; un
 * moment plus petit ou sans position rejoint l'étape du moment situé le plus
 * proche dans le temps. Dans l'ordre de leur première photo. `coeur` : les
 * photos de ses moments d'au moins 3 photos, qui la situent (un arrêt sur la
 * route ne déplace pas son centre, donc son nom).
 */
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

/** L'étape d'un voyage qui a le plus de photos (la première à égalité) : elle nomme le voyage. */
function etapePrincipale(m: Morceau): Morceau {
  return (m.etapes ?? [m]).reduce((a, b) => (b.photos.length > a.photos.length ? b : a));
}

/**
 * Points à nommer par OpenStreetMap : le centre de chaque sortie située hors
 * d'un lieu connu, et pour un voyage celui de chaque étape (avec `o.etapes`)
 * ou de sa plus grande étape seulement, qui le nomme (le centre d'un voyage
 * entier tombe entre ses étapes). Sans doublon.
 */
export function pointsANommer(d: Decoupage, o: OptionsTri = OPTIONS_TRI_DEFAUT): { lat: number; lon: number }[] {
  const points = new Map<string, { lat: number; lon: number }>();
  const ajouter = (m: Morceau) => {
    if (m.lat === undefined || m.lon === undefined || m.lieuConnu) return;
    points.set(`${m.lat},${m.lon}`, { lat: m.lat, lon: m.lon });
  };
  for (const m of d.morceaux) {
    if (m.sorte === 'sortie') ajouter(m);
    else if (m.sorte === 'voyage') (decoupeVoyage(o, cleVoyage(m.du, m.au)) === 'un' ? [etapePrincipale(m)] : (m.etapes ?? [])).forEach(ajouter);
  }
  return [...points.values()];
}

// ---------------------------------------------------------------------------
// Arborescence : noms et chemins (D103)
// ---------------------------------------------------------------------------

export interface DossierPropose {
  /** Parties du chemin sous `Photos/` : [dossier] ou [parent, sous-dossier]. */
  chemin: string[];
  photos: string[];
  info: InfoTri;
  /** Ce qu'est le dossier parent quand le chemin a deux parties (voyage, domicile). */
  infoParent?: InfoTri;
  /** Ce que le dossier est pour l'écran du tri (D103). */
  sorte: 'voyage' | 'sortie' | 'maison' | 'sans_lieu';
  /** Premier et dernier jour (AAAA-MM-JJ). */
  du?: string;
  au?: string;
  /** Distance de la maison (km, arrondie) : du centre d'une sortie ou d'une étape, de la plus lointaine étape d'un voyage. */
  km?: number;
  /** Le nom contient un lieu pas encore nommé par OpenStreetMap (« Lieu_01 ») : l'écran ne le montre pas tel quel (D104). */
  nomProvisoire?: boolean;
  /**
   * Titre de l'événement du calendrier (pas récurrent, 21 jours au plus)
   * pendant lequel au moins la moitié des photos ont été prises : il se montre,
   * il ne découpe rien (D103) ; le nom se choisit au Nommage.
   */
  evenement?: string;
}

/**
 * Arborescence proposée (D103), dans l'ordre du temps :
 * - une sortie : `[desc_]Lieu_JJ.MM.AA` (le lieu connu, sinon le nom
 *   géocodé, sinon « Lieu_01 »…) ; dans un lieu connu « un seul dossier »,
 *   le dossier du lieu ; sans aucune photo située, `Sans_lieu_JJ.MM.AA` ;
 * - la maison : `Domicile/MM.AA` (par semaine : `Domicile/JJ-JJ.MM.AA`, les
 *   jours de ses photos), une journée chargée `Domicile/JJ.MM.AA`
 *   (précédée d'un nom de fichier parlant) ;
 * - un voyage : `Voyage_<lieu de sa plus grande étape>_<dates>/`, avec un
 *   sous-dossier par étape (`o.etapes`, dès deux étapes) ou tout dedans.
 * `nom(lat, lon)` : nom géocodé d'un point de `pointsANommer`.
 */
export function arborescence(d: Decoupage, nom: (lat: number, lon: number) => string | null | undefined, o: OptionsTri = OPTIONS_TRI_DEFAUT, evts: EvenementCalendrier[] = []): DossierPropose[] {
  const s = nomsSortie();
  const nomsPoints = new Map<string, string>();
  const provisoires = new Set<string>();
  let anonymes = 0;
  const lieuNom = (m: Morceau): string => {
    if (m.lieuConnu) return sanitize(m.lieuConnu.nom);
    if (m.lat === undefined || m.lon === undefined) return s.sansLieu;
    const cle = `${m.lat},${m.lon}`;
    if (!nomsPoints.has(cle)) {
      const n = nom(m.lat, m.lon);
      if (!n) provisoires.add(`${s.lieu}_${deux(anonymes + 1)}`);
      nomsPoints.set(cle, n ? sanitize(n) : `${s.lieu}_${deux(++anonymes)}`);
    }
    return nomsPoints.get(cle)!;
  };
  // Si des photos ont un nom donné à la main, il décrit la sortie (sans répéter le lieu ni la date).
  const desc = (m: Morceau) => (o.nomsFichiers ? nomDominant(m.photos.map((p) => p.nom)) : null);
  const nomDe = (m: Morceau, lieu: string) => {
    const x = desc(m);
    const date = dateDeNom(m.du, m.au);
    return x ? (x.toLowerCase().includes(lieu.toLowerCase()) ? `${x}_${date}` : `${x}_${lieu}_${date}`) : `${lieu}_${date}`;
  };

  // Les dossiers d'un lieu (domicile, lieu connu « un seul dossier ») gardent leur nom ; les autres noms du premier niveau sont uniques.
  const haut = new Set<string>(d.domicile ? [sanitize(d.domicile.nom)] : []);
  for (const m of d.morceaux) if (m.lieuConnu?.un_seul_dossier) haut.add(sanitize(m.lieuConnu.nom));
  const sousDossiers = new Map<string, Set<string>>();
  const unique = (parent: string, base: string) => {
    if (!sousDossiers.has(parent)) sousDossiers.set(parent, new Set());
    return nomUnique(base, sousDossiers.get(parent)!);
  };

  /** Distance de la maison et nom provisoire d'un morceau, d'après les lieux de son nom. */
  const enPlus = (m: Morceau, ...lieux: string[]): Pick<DossierPropose, 'km' | 'nomProvisoire'> => ({
    ...(d.domicile && m.lat !== undefined && m.lon !== undefined ? { km: Math.round(kmEntre({ lat: m.lat, lon: m.lon }, d.domicile)) } : {}),
    ...(lieux.some((l) => provisoires.has(l)) ? { nomProvisoire: true } : {}),
  });
  const proposes: DossierPropose[] = [];
  const ajouter = (m: Morceau, x: Omit<DossierPropose, 'photos' | 'du' | 'au'>) => proposes.push({ ...x, photos: m.photos.map((p) => p.id), du: m.du, au: m.au });
  for (const m of d.morceaux) {
    if (m.sorte === 'maison' && d.domicile) {
      const dom = d.domicile;
      const nomDom = sanitize(dom.nom);
      const info: InfoTri = { origine: 'lieu_connu', lieu: dom.nom, lat: dom.lat, lon: dom.lon };
      if (dom.un_seul_dossier) ajouter(m, { chemin: [nomDom], info, sorte: 'maison' });
      else {
        const x = m.journee ? desc(m) : null;
        const sous = m.journee ? (x ? `${x}_${dateDeNom(m.du, m.au)}` : dateDeNom(m.du, m.au)) : o.maison === 'semaine' ? dateDeNom(m.du, m.au) : moisDeNom(m.du.slice(0, 7));
        ajouter(m, { chemin: [nomDom, unique(nomDom, sous)], info, infoParent: info, sorte: 'maison' });
      }
    } else if (m.sorte === 'voyage') {
      const etapes = m.etapes?.length ? m.etapes : [m];
      const principal = lieuNom(etapePrincipale(m));
      const parent = nomUnique(`${s.voyage}_${principal}_${dateDeNom(m.du, m.au)}`, haut);
      const periode = cleVoyage(m.du, m.au);
      const infoParent: InfoTri = { origine: 'voyage', lieu: principal, periode };
      const decoupe = decoupeVoyage(o, periode);
      if (decoupe === 'jour') {
        // Un sous-dossier par jour, nommé d'après le lieu où l'on a pris le plus de photos ce jour-là (aucun nom de plus à demander).
        const etapeDe = new Map(etapes.flatMap((e) => e.photos.map((p) => [p, e] as const)));
        const parJour = new Map<string, PhotoTri[]>();
        for (const p of m.photos) parJour.set(jourDe(p.date)!, [...(parJour.get(jourDe(p.date)!) ?? []), p]);
        for (const [jour, photos] of [...parJour].sort((a, b) => a[0].localeCompare(b[0]))) {
          const compte = new Map<Morceau, number>();
          for (const p of photos) compte.set(etapeDe.get(p) ?? m, (compte.get(etapeDe.get(p) ?? m) ?? 0) + 1);
          const etape = [...compte].reduce((a, b) => (b[1] > a[1] ? b : a))[0];
          const lieu = lieuNom(etape);
          const c = centre(photos);
          const duJour: Morceau = { sorte: 'sortie', photos, du: jour, au: jour, ...(c ?? {}) };
          ajouter(duJour, { chemin: [parent, unique(parent, nomDe(duJour, lieu))], info: { origine: 'etape', lieu, ...(c ?? {}) }, infoParent, sorte: 'voyage', ...enPlus(duJour, principal, lieu) });
        }
      } else if (decoupe === 'lieu' && etapes.length > 1) {
        for (const e of etapes) {
          const lieu = lieuNom(e);
          ajouter(e, { chemin: [parent, unique(parent, nomDe(e, lieu))], info: { origine: 'etape', lieu, lat: e.lat, lon: e.lon }, infoParent, sorte: 'voyage', ...enPlus(e, principal, lieu) });
        }
      } else {
        const loin = Math.max(...etapes.map((e) => enPlus(e).km ?? 0));
        ajouter(m, { chemin: [parent], info: { ...infoParent }, sorte: 'voyage', ...enPlus(m, principal), ...(d.domicile ? { km: loin } : {}) });
      }
    } else if (m.lieuConnu?.un_seul_dossier) {
      const l = m.lieuConnu;
      ajouter(m, { chemin: [sanitize(l.nom)], info: { origine: 'lieu_connu', lieu: l.nom, lat: l.lat, lon: l.lon }, sorte: 'sortie' });
    } else if (m.lat === undefined) {
      const x = desc(m);
      ajouter(m, { chemin: [nomUnique(`${x ?? s.sansLieu}_${dateDeNom(m.du, m.au)}`, haut)], info: { origine: 'sans_lieu' }, sorte: 'sans_lieu' });
    } else {
      // Sortie (ou photos à la maison sans domicile enregistré : il n'y en a pas, tout est dehors).
      const lieu = lieuNom(m);
      ajouter(m, { chemin: [nomUnique(nomDe(m, lieu), haut)], info: { origine: 'gps', lieu, lat: m.lat, lon: m.lon }, sorte: 'sortie', ...enPlus(m, lieu) });
    }
  }

  // Un même chemin (lieu « un seul dossier ») ne fait qu'un dossier ; l'événement se lit sur le dossier entier.
  const dates = new Map(d.morceaux.flatMap((m) => m.photos.map((p) => [p.id, p.date!] as const)));
  const utiles = evenementsUtiles(evts);
  const parChemin = new Map<string, DossierPropose>();
  for (const x of proposes) {
    const cle = x.chemin.join('/');
    const y = parChemin.get(cle);
    if (!y) parChemin.set(cle, x);
    else {
      y.photos.push(...x.photos);
      if (x.du! < y.du!) y.du = x.du;
      if (x.au! > y.au!) y.au = x.au;
    }
  }
  const resultat = [...parChemin.values()];
  for (const x of resultat) {
    // Seuls les événements qui chevauchent le dossier : un calendrier familial en compte des milliers.
    const pendant = utiles.filter((e) => {
      const [d1, d2] = joursEvenement(e);
      return d1 <= x.au! && d2 >= x.du!;
    });
    const e = pendant.length ? evenementDesPhotos(pendant, x.photos.map((id) => dates.get(id)!)) : null;
    if (e) x.evenement = e.evenement.titre;
  }
  return resultat;
}

/**
 * Date d'un nom de dossier, comme les dossiers nommés par la famille
 * (Theme_Lieu_JJ.MM.AA) : « 22.11.25 » pour une journée, « 27-29.06.25 »
 * dans un même mois, « 28.06-02.07.25 », ou « 28.12.25-02.01.26 » d'une année
 * à l'autre. `du` et `au` : « AAAA-MM-JJ ».
 */
export function dateDeNom(du: string, au = du): string {
  const j = (d: string) => d.slice(8, 10);
  const m = (d: string) => d.slice(5, 7);
  const a = (d: string) => d.slice(2, 4);
  if (du === au) return `${j(du)}.${m(du)}.${a(du)}`;
  if (du.slice(0, 7) === au.slice(0, 7)) return `${j(du)}-${j(au)}.${m(du)}.${a(du)}`;
  if (du.slice(0, 4) === au.slice(0, 4)) return `${j(du)}.${m(du)}-${j(au)}.${m(au)}.${a(au)}`;
  return `${j(du)}.${m(du)}.${a(du)}-${j(au)}.${m(au)}.${a(au)}`;
}

/** Mois d'un nom de dossier (option « un dossier par mois ») : « 2025-11 » → « 11.25 ». */
export function moisDeNom(mois: string): string {
  return `${mois.slice(5, 7)}.${mois.slice(2, 4)}`;
}

/**
 * Nom de dossier libre parmi `pris` (clés `cleNom`) : `nom`, sinon `nom_2`,
 * `nom_3`… Contrairement à `nomLibre` (noms de fichiers), le point d'une date
 * (« Lausanne_12.01.26 ») n'y est pas pris pour une extension.
 */
export function nomDossierLibre(nom: string, pris: Set<string>): string {
  let candidat = nom;
  for (let n = 2; pris.has(cleNom(candidat)); n++) candidat = `${nom}_${n}`;
  return candidat;
}

/** `base`, sinon `base_b`, `base_c`… (registre `utilises`). */
function nomUnique(base: string, utilises: Set<string>): string {
  let nom = base;
  // _b … _z comme le script, puis _27, _28… (jamais de caractère interdit par Windows).
  for (let n = 2; utilises.has(nom); n++) nom = `${base}_${n <= 26 ? String.fromCharCode(96 + n) : n}`;
  utilises.add(nom);
  return nom;
}

// ---------------------------------------------------------------------------
// Rattachement aux dossiers déjà faits
// ---------------------------------------------------------------------------
// Une année arrive souvent à moitié rangée : des dossiers déjà faits à la main
// et du vrac. Un dossier déjà fait est une sortie faite : le tri ne le
// redécoupe pas, mais un dossier qu'il propose pour le vrac peut le rejoindre
// au lieu d'être créé à côté. Mesuré sur deux années rangées (une photo sur
// deux remise en vrac) : 85 % des photos retrouvent leur dossier, 3 à 4 % vont
// dans un autre (`docs/reprise_2026-12/REPRISE.md` § 4 ter).

/** La moitié des photos un jour du dossier, centres à 30 km au plus ; période pleine jusqu'à 10 jours ; le quotidien de plus de 3 jours ne rejoint rien. */
export const RATTACHEMENT = { part: 0.5, km: 30, joursPleins: 10, joursMaison: 3 };

type PhotoSituee = { date?: string; gps?: { lat: number; lon: number } };

/** Un dossier déjà fait, vu par ses photos. */
export interface DossierFait {
  id: string;
  nom: string;
  /** Les jours où il a des photos ; tous les jours de sa période si elle fait 10 jours au plus (un voyage a des jours sans photo). */
  jours: Set<string>;
  centre: { lat: number; lon: number } | null;
  photos: number;
  /** Dossier de mois (« juillet ») : il ne reçoit que du quotidien, jamais une sortie. */
  mois: boolean;
}

const mediane = (v: number[]) => [...v].sort((a, b) => a - b)[Math.floor(v.length / 2)];
function centreMedian(photos: PhotoSituee[]): { lat: number; lon: number } | null {
  const g = photos.filter((p) => p.gps);
  return g.length ? { lat: mediane(g.map((p) => p.gps!.lat)), lon: mediane(g.map((p) => p.gps!.lon)) } : null;
}

/** Le dossier fait de ces photos, ou `null` si aucune n'est datée. */
export function dossierFait(id: string, nom: string, photos: PhotoSituee[]): DossierFait | null {
  const datees = photos.filter((p) => jourDe(p.date));
  if (!datees.length) return null;
  const jours = new Set(datees.map((p) => jourDe(p.date)!));
  const tries = [...jours].sort();
  const [du, au] = [Date.parse(tries[0]), Date.parse(tries.at(-1)!)];
  if ((au - du) / JOUR_MS <= RATTACHEMENT.joursPleins) for (let t0 = du; t0 <= au; t0 += JOUR_MS) jours.add(new Date(t0).toISOString().slice(0, 10));
  return { id, nom, jours, centre: centreMedian(datees), photos: datees.length, mois: estDossierMois(nom) };
}

/**
 * Les dossiers du premier niveau qui ne seront pas défaits par le tri, avec
 * leurs photos gardées (sous-dossiers compris) : ceux de la source qui gardent
 * leur place et, avec `avecTri` (on ne range que les nouvelles photos), ceux
 * d'un tri précédent et ceux créés à la main. Jamais le dossier du domicile
 * (toute l'année au même endroit : il avalerait tout) ni un dossier de
 * préférées (« BESTOF », des copies de partout).
 */
export function dossiersFaits(plan: Plan, o: { avecTri: boolean; domicile?: LieuConnu | null }): DossierFait[] {
  const haut = (id: string): DossierPlan | undefined => {
    let d = plan.dossiers.get(id);
    while (d && d.parent !== null && d.parent !== RACINE) d = plan.dossiers.get(d.parent);
    return d && d.parent === RACINE ? d : undefined;
  };
  const photos = new Map<string, PhotoSituee[]>();
  for (const f of plan.fichiers.values()) {
    // Une capture d'écran n'est pas une photo de sortie : son dossier (« Captures_ecran ») n'attire rien.
    if (f.categorie !== 'photo' || f.statut !== 'archive' || f.origineDate === 'fichier' || f.capture) continue;
    const d = haut(f.dossier);
    if (d) photos.set(d.id, [...(photos.get(d.id) ?? []), f]);
  }
  const faits: DossierFait[] = [];
  for (const [id, ps] of photos) {
    const d = plan.dossiers.get(id)!;
    // Seul un dossier que ce rangement ne défait pas compte : un dossier de la source qui garde sa place ; ceux du
    // tri et ceux créés à la main ne sont stables que si l'on range les nouvelles photos seulement.
    if (d.origine === 'source' ? !gardeSaPlace(plan, id) : !o.avecTri) continue;
    if (/^best[-_ ]?of/i.test(d.nom)) continue;
    if (d.origine === 'tri' && o.domicile && d.tri?.origine === 'lieu_connu' && d.tri.lieu === o.domicile.nom) continue;
    const fait = dossierFait(id, d.nom, ps);
    if (fait) faits.push(fait);
  }
  return faits.sort((a, b) => a.nom.localeCompare(b.nom));
}

/** Ce qui se rattache d'un bloc : un voyage avec toutes ses étapes, une sortie, un dossier de la maison. */
export const cleRattachement = (d: Pick<DossierPropose, 'chemin' | 'sorte'>) => (d.sorte === 'maison' ? d.chemin.join('/') : d.chemin[0]);

export interface Rattachement {
  /** Clé du dossier proposé (`cleRattachement`). */
  cle: string;
  fait: DossierFait;
  /** Part des photos prises un jour du dossier déjà fait. */
  part: number;
  /** Distance entre les deux centres (km), `null` si l'un n'a pas de position. */
  km: number | null;
  /** Photos et vidéos qui le rejoindraient. */
  photos: number;
  /** Repère qui ne dépend pas du nom proposé (il change quand OpenStreetMap répond) : le dossier fait et les jours. */
  repere: string;
}

/**
 * Pour chaque dossier proposé, le dossier déjà fait qu'il rejoindrait : la
 * moitié au moins de ses photos sont prises un jour de ce dossier, et leurs
 * centres sont à 30 km au plus. Le dossier déjà fait doit avoir une position ;
 * des photos qui n'en ont pas le rejoignent sur le jour seul. À égalité, la
 * plus grande part puis le plus proche.
 */
export function rattacher(dossiers: DossierPropose[], faits: DossierFait[], fichier: (id: string) => PhotoSituee | undefined): Map<string, Rattachement> {
  const groupes = new Map<string, { sorte: DossierPropose['sorte']; photos: PhotoSituee[] }>();
  for (const d of dossiers) {
    if (d.sorte === 'sans_lieu' && d.info.origine === 'sans_lieu' && !d.du) continue;
    const cle = cleRattachement(d);
    const g = groupes.get(cle) ?? { sorte: d.sorte, photos: [] };
    for (const id of d.photos) {
      const f = fichier(id);
      if (f && jourDe(f.date)) g.photos.push(f);
    }
    groupes.set(cle, g);
  }
  const resultat = new Map<string, Rattachement>();
  for (const [cle, g] of groupes) {
    if (!g.photos.length) continue;
    const jours = g.photos.map((p) => jourDe(p.date)!).sort();
    if (g.sorte === 'maison' && (Date.parse(jours.at(-1)!) - Date.parse(jours[0])) / JOUR_MS > RATTACHEMENT.joursMaison) continue;
    const c = centreMedian(g.photos);
    let meilleur: Rattachement | null = null;
    for (const fait of faits) {
      if (fait.mois && g.sorte !== 'maison') continue;
      const part = jours.filter((j) => fait.jours.has(j)).length / jours.length;
      if (part < RATTACHEMENT.part) continue;
      // Un dossier déjà fait sans aucune position ne dit pas où il est : le jour seul ne suffit pas (essai : trois
      // photos de plage rejoignaient le dossier des captures d'écran du même jour). L'inverse est permis : des photos
      // sans position (appareil photo) prises un jour du dossier le rejoignent.
      if (!fait.centre) continue;
      const km = c ? kmEntre(c, fait.centre) : null;
      if (km !== null && km > RATTACHEMENT.km) continue;
      if (!meilleur || part > meilleur.part || (part === meilleur.part && (km ?? Infinity) < (meilleur.km ?? Infinity))) meilleur = { cle, fait, part, km, photos: g.photos.length, repere: `${fait.id}|${jours[0]}|${jours.at(-1)}` };
    }
    if (meilleur) resultat.set(cle, meilleur);
  }
  return resultat;
}

// ---------------------------------------------------------------------------
// Application au plan
// ---------------------------------------------------------------------------

const memeInfo = (a?: InfoTri, b?: InfoTri) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

/**
 * Applique l'arborescence proposée au plan, en une seule opération annulable :
 * dossiers créés sous `Photos/` (origine « tri », ou repris d'un calcul
 * précédent), fichiers de `idsATrier` déplacés, puis suppression des dossiers
 * d'un tri précédent et des sous-dossiers « à trier » de la source devenus
 * vides. Relancer avec la même proposition ne change rien.
 * `rejoindre` (clé de `cleRattachement` → dossier déjà fait) : ces dossiers
 * proposés ne sont pas créés, leurs photos vont dans le dossier déjà fait.
 */
export function appliquerTri(plan: Plan, dossiers: DossierPropose[], idsATrier: Set<string>, o: { garderAnciens?: boolean; rejoindre?: Map<string, string> } = {}): Modification | null {
  const creation = new Transaction(plan);
  // Dossier enfant de `parent` pour un nom : un dossier du tri est repris ;
  // un dossier homonyme d'une autre origine n'est jamais mélangé (nom libre).
  // Le nom donné est noté (`tri.nom`) : tant que le dossier le porte, il est « automatique » (Nommage).
  const assurer = (parent: string, nom: string, info: InfoTri): string => {
    const freres = [...plan.dossiers.values()].filter((d) => d.parent === parent);
    const autres = new Set(freres.filter((d) => d.origine !== 'tri').map((d) => cleNom(d.nom)));
    const libre = nomDossierLibre(nom, autres);
    const voulu: InfoTri = { ...info, nom: libre };
    const repris = freres.find((d) => d.origine === 'tri' && cleNom(d.nom) === cleNom(libre));
    if (repris) {
      if (!memeInfo(repris.tri, voulu)) creation.dossier({ ...repris, tri: voulu });
      return repris.id;
    }
    const id = `n${plan.prochainId++}`;
    creation.dossier({ id, nom: libre, parent, origine: 'tri', tri: voulu } satisfies DossierPlan);
    return id;
  };

  const cibles: { id: string; photos: string[] }[] = [];
  for (const d of dossiers) {
    const photos = d.photos.filter((id) => idsATrier.has(id) && plan.fichiers.has(id));
    if (!photos.length) continue;
    const dejaFait = o.rejoindre?.get(cleRattachement(d));
    if (dejaFait && plan.dossiers.has(dejaFait)) {
      cibles.push({ id: dejaFait, photos });
      continue;
    }
    let parent = RACINE;
    d.chemin.forEach((nom, i) => {
      const dernier = i === d.chemin.length - 1;
      parent = assurer(parent, nom, dernier ? d.info : (d.infoParent ?? d.info));
    });
    cibles.push({ id: parent, photos });
  }
  const modifications: (Modification | null)[] = [creation.terminer('Créer les dossiers du tri')];

  // Les photos écartées (floues…) changent seulement de dossier d'origine, pour y revenir si on les remet.
  const deCote = new Transaction(plan);
  for (const c of cibles) {
    const archive: string[] = [];
    for (const id of c.photos) {
      const f = plan.fichiers.get(id)!;
      if (f.categorie === 'autre') continue;
      if (f.statut === 'archive') archive.push(id);
      else if (f.dossier !== c.id) deCote.fichier({ ...f, dossier: c.id });
    }
    if (archive.length) modifications.push(deplacerFichiers(plan, archive, c.id));
  }
  modifications.push(deCote.terminer('Ranger les photos écartées'));

  // Nettoyage : dossiers du tri précédent et dossiers « à trier » devenus vides, des feuilles vers la racine.
  // `garderAnciens` (nouvelles photos seulement, D63) : les dossiers déjà faits ne sont jamais touchés.
  const nettoyage = new Transaction(plan);
  const utilises = () => new Set([...plan.fichiers.values()].map((f) => f.dossier));
  for (let encore = true; encore; ) {
    encore = false;
    const pleins = utilises();
    const parents = new Set([...plan.dossiers.values()].map((d) => d.parent));
    for (const d of [...plan.dossiers.values()]) {
      const jetable = (d.origine === 'tri' && !o.garderAnciens) || (d.origine === 'source' && d.traitement === 'trier');
      if (d.parent === null || !jetable || pleins.has(d.id) || parents.has(d.id)) continue;
      nettoyage.supprimerDossier(d.id);
      encore = true;
    }
  }
  modifications.push(nettoyage.terminer('Supprimer les dossiers vides'));
  return avecDetail(combiner(t`Ranger les photos`, ...modifications), t`Trier par lieux et sorties`);
}

/**
 * Vidéos (SPEC § 12) : rangées dans le dossier proposé dont une photo a été
 * prise à quelques heures près (la plus proche dans le temps), sinon dans
 * `_videos_non_classees/AAAA-MM`. Les dossiers proposés reçoivent leurs ids.
 */
export function rangerVideos(dossiers: DossierPropose[], datesPhotos: Map<string, string | undefined>, videos: { id: string; date?: string }[], margeHeures = 3): DossierPropose[] {
  const instant = (d?: string) => (d ? Date.parse(`${d.length === 10 ? `${d}T12:00:00` : d}Z`) : NaN);
  const reperes = dossiers.flatMap((d, k) => d.photos.map((id) => ({ k, t: instant(datesPhotos.get(id)) })).filter((x) => Number.isFinite(x.t)));
  reperes.sort((a, b) => a.t - b.t);
  const resultat = dossiers.map((d) => ({ ...d, photos: [...d.photos] }));
  const nonClassees = new Map<string, string[]>();
  for (const v of videos) {
    const t = instant(v.date);
    let meilleur: { k: number; ecart: number } | null = null;
    if (Number.isFinite(t)) {
      for (const r of reperes) {
        const ecart = Math.abs(r.t - t);
        if (ecart <= margeHeures * 3_600_000 && (!meilleur || ecart < meilleur.ecart)) meilleur = { k: r.k, ecart };
      }
    }
    if (meilleur) resultat[meilleur.k].photos.push(v.id);
    else {
      const mois = v.date?.slice(0, 7) ?? 'sans_date';
      nonClassees.set(mois, [...(nonClassees.get(mois) ?? []), v.id]);
    }
  }
  for (const [mois, ids] of [...nonClassees].sort()) resultat.push({ chemin: [nomsSortie().videosNonClassees, mois], photos: ids, info: { origine: 'sans_lieu' }, sorte: 'sans_lieu' });
  return resultat;
}

/**
 * Photos et vidéos sans date ni dans les données de l'appareil ni dans le nom
 * de fichier : la date du fichier est souvent celle d'une copie, et les
 * ranger d'après elle crée de fausses sorties. Elles vont dans `_sans_date`.
 */
/** Ce que le tri range, prêt pour `decouper` : photos datées (dans l'ordre des chemins), vidéos datées, éléments sans vraie date. */
export interface ElementsATrier {
  photos: PhotoTri[];
  videos: { id: string; date?: string }[];
  sansDate: string[];
}

export function elementsATrier(fichiers: { id: string; categorie: string; date?: string; origineDate?: string; gps?: { lat: number; lon: number }; appareil?: string }[]): ElementsATrier {
  // Sans vraie date, une photo ne peut pas être rangée dans une sortie : elle va dans « _sans_date ».
  const { datees, sansDate } = separerSansDate(fichiers);
  const photos: PhotoTri[] = datees.filter((f) => f.categorie === 'photo').map((f) => ({ id: f.id, nom: f.id.split('/').pop()!, date: f.date, gps: f.gps, ...(f.appareil ? { appareil: f.appareil } : {}) }));
  photos.sort((a, b) => a.id.localeCompare(b.id));
  return { photos, videos: datees.filter((f) => f.categorie === 'video').map((f) => ({ id: f.id, date: f.date })), sansDate: sansDate.map((f) => f.id) };
}

/**
 * Arborescence de tout ce que le tri range : celle des photos, les vidéos avec
 * les photos du même moment, les éléments sans date à part. L'aperçu de
 * l'écran et le rangement font le même calcul ; seuls les noms diffèrent.
 */
export function arborescenceComplete(e: ElementsATrier, d: Decoupage, nom: (lat: number, lon: number) => string | null | undefined, o: OptionsTri, evts: EvenementCalendrier[] = []): DossierPropose[] {
  const dates = new Map(e.photos.map((p) => [p.id, p.date]));
  return avecSansDate(rangerVideos(arborescence(d, nom, o, evts), dates, e.videos), e.sansDate);
}

export function separerSansDate<T extends { id: string; origineDate?: string }>(fichiers: T[]): { datees: T[]; sansDate: T[] } {
  const sansDate = fichiers.filter((f) => f.origineDate === 'fichier');
  return { datees: fichiers.filter((f) => f.origineDate !== 'fichier'), sansDate };
}

/** Ajoute le dossier `_sans_date` aux dossiers proposés, s'il y a lieu. */
export function avecSansDate(dossiers: DossierPropose[], sansDate: string[]): DossierPropose[] {
  return sansDate.length ? [...dossiers, { chemin: [nomsSortie().sansDate], photos: [...sansDate], info: { origine: 'sans_lieu' }, sorte: 'sans_lieu' }] : dossiers;
}

export interface LieuFrequent {
  lat: number;
  lon: number;
  /** Jours différents où des photos y ont été prises. */
  jours: number;
  photos: string[];
}

/**
 * Suggestion de lieux connus (§ 6.4) : les endroits photographiés sur de
 * nombreux jours (maison, grands-parents, école, club), qui ne sont pas déjà
 * dans le rayon d'un lieu connu. Regroupement à `rayonM` près.
 */
export function lieuxFrequents(photos: PhotoTri[], lieux: LieuConnu[], joursMin = 5, rayonM = 150): LieuFrequent[] {
  const avec = photos.filter((p) => p.gps && p.date && !lieux.some((l) => distanceM(p.gps!.lat, p.gps!.lon, l.lat, l.lon) <= l.rayon_m));
  // Les photos prises au même endroit (à 10 m près) sont réunies d'abord : des milliers de photos de la
  // maison ne font que quelques points, et le regroupement reste rapide.
  const points = new Map<string, { p: PhotoTri; ids: string[]; jours: Set<string> }>();
  for (const p of avec) {
    const cle = `${p.gps!.lat.toFixed(4)},${p.gps!.lon.toFixed(4)}`;
    const x = points.get(cle) ?? { p: { id: cle, nom: '', date: p.date, gps: p.gps }, ids: [], jours: new Set<string>() };
    x.ids.push(p.id);
    x.jours.add(p.date!.slice(0, 10));
    points.set(cle, x);
  }
  const g = grouper([...points.values()].map((x) => x.p), [], { rayonKm: rayonM / 1000, lieuxConnus: false });
  const parGroupe = new Map<number, { ids: string[]; jours: Set<string> }>();
  for (const [cle, x] of points) {
    const k = g.groupeDe.get(cle);
    if (k === undefined) continue;
    const y = parGroupe.get(k) ?? { ids: [], jours: new Set<string>() };
    y.ids.push(...x.ids);
    for (const j of x.jours) y.jours.add(j);
    parGroupe.set(k, y);
  }
  const resultat: LieuFrequent[] = [];
  for (const [k, y] of parGroupe) {
    if (y.jours.size < joursMin) continue;
    const gr = g.groupes.find((x) => x.index === k)!;
    resultat.push({ lat: gr.lat, lon: gr.lon, jours: y.jours.size, photos: y.ids });
  }
  return resultat.sort((a, b) => b.jours - a.jours);
}
