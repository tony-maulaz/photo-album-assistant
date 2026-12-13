#!/usr/bin/env node
// =============================================================================
// mesurer_tri.mjs — mesure le tri automatique sur une VRAIE année déjà rangée
// =============================================================================
//
// À quoi il sert
//   On lui donne un dossier d'une année précédente, déjà rangé à la main
//   (chaque sous-dossier est une vraie sortie ; un voyage peut contenir ses
//   sorties). Il lit la date et la position de chaque photo, fait comme si
//   tout était en vrac, lance le découpage de l'application (`decouper()` de
//   app/src/lib/tri.ts, le code réel, sans le modifier), puis compare ce que
//   l'application aurait proposé au rangement réel.
//
// Ce qu'il ne fait jamais
//   - il ne modifie RIEN dans le dossier lu (lecture seule : liste, taille,
//     début des fichiers pour l'EXIF) ;
//   - il n'écrit que dans le dossier de résultats donné en second argument, et
//     refuse de démarrer si ce dossier est dans le dossier lu ;
//   - aucun accès au réseau (pas de noms de lieux, pas d'IA).
//
// Ce qu'il lui faut
//   - Node 22.15 ou plus (le projet utilise Node 24 : « nvm use » dans app/) ;
//   - le dépôt, avec `app/node_modules` déjà installé (il y prend `exifr`) ;
//     aucun autre paquet, aucun build. Le dossier `app/` est cherché à partir
//     du script et du dossier courant ; sinon : --app CHEMIN.
//
// Utilisation
//   node mesurer_tri.mjs DOSSIER_RANGE DOSSIER_RESULTATS [options]
//
// La maison (sans elle, l'application ne voit ni quotidien ni voyage)
//   --maison LAT,LON[,RAYON_M]   position du domicile, rayon 150 m par défaut
//                                (ex. --maison 46.5191,6.6323)
//   --maison auto                l'endroit photographié le plus de jours
//   --config CHEMIN/config.json  la configuration de l'application : tous ses
//                                lieux connus (dont le domicile), les décalages
//                                d'horloge des appareils et ses calendriers actifs
//   --lieu NOM,LAT,LON[,RAYON_M] un autre lieu connu (grands-parents…), répétable
//
// Le calendrier
//   --calendrier FICHIER.ics     répétable. L'application actuelle ne s'en sert
//                                pas pour découper : il sert ici à dire combien de
//                                dossiers réels correspondent à un événement, et
//                                à la variante « durci » si elle est présente
//   --recurrents                 développe aussi les événements récurrents
//
// Autres options
//   --distance-voyage KM         distance d'un voyage (50, comme l'application)
//   --ignorer NOM[,NOM…]         sous-dossiers à ne pas lire. Sont toujours ignorés :
//                                ceux qui commencent par « _ » ou « . », et ceux dont le
//                                nom commence par BESTOF ou Best-Of
//                                (des copies : elles compteraient deux fois)
//   --variante ancien|actuel|trois|cinq|durci|toutes
//                                « actuel » : l'application telle quelle (avec les
//                                règles portées en décembre 2026) ; « ancien » :
//                                l'application, ces règles éteintes. Les autres
//                                demandent `tri_durci.ts` à côté du script (le
//                                prototype d'où viennent ces règles : ses 3 plus
//                                payantes, les 5, ou toutes) ; par défaut : toutes
//   --anonyme                    remplace les noms de dossiers par des numéros
//                                dans les résultats (pour les partager)
//   --sans-cache                 relit l'EXIF même si `lecture.json` existe
//   --horodatees                 ne compare que les photos qui ont une heure. Les
//                                images sans EXIF (reçues, déjà rangées à la main)
//                                tirent leur jour du nom donné en les rangeant :
//                                les compter fausse la note (essai sur 2024)
//
// Deux autres modes (sans comparaison au rangement réel)
//   --vrac                       trie seulement les photos de la RACINE du dossier
//                                (le vrai cas : une année à moitié rangée) et dit
//                                quels dossiers proposés rejoindraient un dossier
//                                déjà fait (mêmes jours, même région). Écrit
//                                rapport.txt et photos.csv
//   --essai-rattachement         mesure cette règle sur une année rangée : une
//                                photo sur deux de chaque dossier est remise « en
//                                vrac », triée, puis rattachée ; on compte celles
//                                qui retrouvent leur dossier
//   --app CHEMIN                 le dossier app/ du dépôt
//
// Ce qu'il écrit dans DOSSIER_RESULTATS
//   rapport.txt      le résumé lisible (aussi affiché à l'écran)
//   resultats.json   tous les chiffres
//   photos.csv       une ligne par photo : dossier réel, dossier proposé par variante
//   lecture.json     cache de la lecture EXIF (relance rapide avec d'autres options)
//
// Comment lire les chiffres
//   « coupes »  : nombre de fois où il faudrait couper un dossier proposé
//                 parce qu'il mélange des dossiers réels (le tri a trop réuni) ;
//   « fusions » : nombre de fois où il faudrait réunir deux morceaux pour
//                 retrouver un dossier réel (le tri a trop coupé) ;
//   « accord »  : sur toutes les paires de photos, précision (les paires que
//                 le tri met ensemble le sont-elles en vrai ?) et rappel (les
//                 paires ensemble en vrai le sont-elles dans le tri ?) ;
//   deux niveaux : « fin » compare les dossiers les plus profonds (les étapes
//                 d'un voyage comptent) ; « haut » compare les dossiers du
//                 premier niveau (un voyage compte pour un).
// =============================================================================

import { existsSync, readFileSync } from 'node:fs';
import { mkdir, readdir, realpath, stat, writeFile } from 'node:fs/promises';
import * as modules from 'node:module';
import { basename, dirname, join, relative, resolve as resoudre, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// ---------------------------------------------------------------------------
// Import du TypeScript de l'application, sans build
// ---------------------------------------------------------------------------

/** Cherche le dossier `app/` du dépôt : explicite, variable ALBUM_APP, puis en remontant depuis `depuis` et le dossier courant. */
export function trouverApp(explicite, depuis = []) {
  const candidats = [];
  if (explicite) candidats.push(resoudre(explicite));
  if (process.env.ALBUM_APP) candidats.push(resoudre(process.env.ALBUM_APP));
  for (const d of [...depuis, process.cwd()]) {
    for (let x = resoudre(d), k = 0; k < 8; k++, x = dirname(x)) {
      candidats.push(join(x, 'app'), x, join(x, 'photo-album-assistant', 'app'));
      if (dirname(x) === x) break;
    }
  }
  if (process.env.HOME) candidats.push(join(process.env.HOME, 'photo-album-assistant', 'app'));
  for (const c of candidats) if (existsSync(join(c, 'src', 'lib', 'tri.ts'))) return c;
  return null;
}

let installe = null;

/**
 * Installe les crochets d'import : `app:lib/tri` désigne `<app>/src/lib/tri.ts`, les imports relatifs sans
 * extension sont résolus, `?raw` rend le texte, et le TypeScript est converti en mémoire par Node
 * (`module.stripTypeScriptTypes`). Rien n'est écrit dans le dépôt.
 */
export function installer(app) {
  if (installe) return installe;
  const { registerHooks, stripTypeScriptTypes } = modules;
  if (typeof registerHooks !== 'function' || typeof stripTypeScriptTypes !== 'function') throw new Error(`Node ${process.version} est trop ancien : il faut Node 22.15 ou plus (le projet utilise Node 24 : « nvm use » dans app/).`);
  if (!app) throw new Error('Dossier app/ du dépôt introuvable : donnez-le avec --app CHEMIN (il doit contenir src/lib/tri.ts).');
  // Node prévient que cette conversion est expérimentale : pas dans les résultats.
  const emettre = process.emitWarning;
  process.emitWarning = (w, ...r) => (r[0] === 'ExperimentalWarning' || r[0]?.type === 'ExperimentalWarning' ? undefined : emettre.call(process, w, ...r));
  registerHooks({
    resolve(specifier, context, next) {
      if (specifier.startsWith('app:')) return { url: pathToFileURL(join(app, 'src', `${specifier.slice(4)}.ts`)).href, shortCircuit: true };
      if (specifier.startsWith('.') && context.parentURL?.startsWith('file:')) {
        const [chemin, requete] = specifier.split('?');
        const base = resoudre(dirname(fileURLToPath(context.parentURL)), chemin);
        for (const c of [base, `${base}.ts`, `${base}.tsx`, join(base, 'index.ts')]) {
          if (existsSync(c) && (c !== base || /\.[a-z]+$/.test(c))) return { url: pathToFileURL(c).href + (requete ? `?${requete}` : ''), shortCircuit: true };
        }
      }
      return next(specifier, context);
    },
    load(url, context, next) {
      if (url.includes('?worker')) return { format: 'module', source: 'export default class {};', shortCircuit: true };
      if (url.includes('?raw')) return { format: 'module', source: `export default ${JSON.stringify(readFileSync(fileURLToPath(url.split('?')[0]), 'utf8'))};`, shortCircuit: true };
      if (url.startsWith('file:') && url.endsWith('.json')) return { format: 'module', source: `export default ${readFileSync(fileURLToPath(url), 'utf8')};`, shortCircuit: true };
      if (url.startsWith('file:') && /\.ts$/.test(url)) return { format: 'module', source: stripTypeScriptTypes(readFileSync(fileURLToPath(url), 'utf8'), { mode: 'transform', sourceUrl: url }), shortCircuit: true };
      return next(url, context);
    },
  });
  installe = app;
  return app;
}

// ---------------------------------------------------------------------------
// Mesures (aussi utilisées par simuler.mjs)
// ---------------------------------------------------------------------------

const pct = (a, b) => (b ? `${Math.round((100 * a) / b)} %` : '–');
const paires = (n) => (n * (n - 1)) / 2;

/**
 * Compare deux rangements des mêmes photos. `vrai` et `propose` : identifiant de photo → nom de dossier.
 * Seules les photos présentes des deux côtés comptent.
 */
export function comparer(vrai, propose, o = {}) {
  const petit = o.petit ?? 5;
  const ids = [...vrai.keys()].filter((id) => propose.has(id));
  const tV = new Map();
  const tP = new Map();
  const cellules = new Map();
  for (const id of ids) {
    const [v, p] = [vrai.get(id), propose.get(id)];
    tV.set(v, (tV.get(v) ?? 0) + 1);
    tP.set(p, (tP.get(p) ?? 0) + 1);
    const c = cellules.get(p) ?? new Map();
    c.set(v, (c.get(v) ?? 0) + 1);
    cellules.set(p, c);
  }
  let nCellules = 0;
  let ensemble = 0;
  let majoriteP = 0;
  const parVrai = new Map();
  for (const [p, c] of cellules) {
    nCellules += c.size;
    majoriteP += Math.max(...c.values());
    for (const [v, n] of c) {
      ensemble += paires(n);
      parVrai.set(v, [...(parVrai.get(v) ?? []), { p, n }]);
    }
  }
  let majoriteV = 0;
  for (const liste of parVrai.values()) majoriteV += Math.max(...liste.map((x) => x.n));
  const pairesP = [...tP.values()].reduce((s, n) => s + paires(n), 0);
  const pairesV = [...tV.values()].reduce((s, n) => s + paires(n), 0);
  const precision = pairesP ? ensemble / pairesP : 1;
  const rappel = pairesV ? ensemble / pairesV : 1;
  const tailles = [...tP.values()];
  // Petits dossiers proposés : fragment d'un dossier réel plus gros, ou vrai petit dossier ?
  let fragments = 0;
  for (const [p, c] of cellules) {
    if (tP.get(p) >= petit) continue;
    const [v] = [...c].sort((a, b) => b[1] - a[1])[0];
    if (tV.get(v) >= petit) fragments++;
  }
  return {
    photos: ids.length,
    dossiersReels: tV.size,
    dossiersProposes: tP.size,
    petitsProposes: tailles.filter((n) => n < petit).length,
    uneSeulePhoto: tailles.filter((n) => n === 1).length,
    petitsReels: [...tV.values()].filter((n) => n < petit).length,
    petitsFragments: fragments,
    coupes: nCellules - tP.size,
    fusions: nCellules - tV.size,
    precision,
    rappel,
    f1: precision + rappel ? (2 * precision * rappel) / (precision + rappel) : 0,
    purete: ids.length ? majoriteP / ids.length : 1,
    completude: ids.length ? majoriteV / ids.length : 1,
    dossiersPurs: [...cellules.values()].filter((c) => c.size === 1).length,
    reelsEntiers: [...parVrai.values()].filter((l) => l.length === 1).length,
    cellules,
    parVrai,
    taillesVrai: tV,
    taillesPropose: tP,
  };
}

/**
 * Les plus gros désaccords : dossiers réels éclatés en plusieurs dossiers proposés, et dossiers proposés qui
 * mélangent plusieurs dossiers réels, classés par nombre de photos hors du morceau principal.
 */
export function desaccords(c, n = 10) {
  const liste = [];
  for (const [v, morceaux] of c.parVrai) {
    if (morceaux.length < 2) continue;
    const tri = [...morceaux].sort((a, b) => b.n - a.n);
    liste.push({ sorte: 'eclate', dossier: v, photos: c.taillesVrai.get(v), hors: c.taillesVrai.get(v) - tri[0].n, morceaux: tri.map((x) => ({ dossier: x.p, n: x.n, total: c.taillesPropose.get(x.p) })) });
  }
  for (const [p, cel] of c.cellules) {
    if (cel.size < 2) continue;
    const tri = [...cel].sort((a, b) => b[1] - a[1]);
    liste.push({ sorte: 'melange', dossier: p, photos: c.taillesPropose.get(p), hors: c.taillesPropose.get(p) - tri[0][1], morceaux: tri.map(([v, k]) => ({ dossier: v, n: k, total: c.taillesVrai.get(v) })) });
  }
  return liste.sort((a, b) => b.hors - a.hors || b.morceaux.length - a.morceaux.length).slice(0, n);
}

/** Rangement proposé par l'application pour un découpage : photo → dossier (`fin`) et → dossier du premier niveau (`haut`). */
export function etiquettes(arbre) {
  const fin = new Map();
  const haut = new Map();
  const infos = new Map();
  for (const x of arbre) {
    const cle = x.chemin.join('/');
    infos.set(cle, x);
    for (const id of x.photos) {
      fin.set(id, cle);
      haut.set(id, x.sorte === 'maison' ? cle : x.chemin[0]);
    }
  }
  return { fin, haut, infos };
}

/** Une ligne de tableau pour un résultat de `comparer`. */
export function ligne(nom, c) {
  return [nom.padEnd(34), String(c.dossiersProposes).padStart(8), `${String(c.petitsProposes).padStart(4)} (${pct(c.petitsProposes, c.dossiersProposes).padStart(4)})`, String(c.uneSeulePhoto).padStart(7), String(c.coupes).padStart(6), String(c.fusions).padStart(7), `${(100 * c.precision).toFixed(0)} %`.padStart(9), `${(100 * c.rappel).toFixed(0)} %`.padStart(6), c.f1.toFixed(2).padStart(5)].join(' ');
}
export const ENTETE = `${'variante'.padEnd(34)} dossiers  < 5 photos  1 photo coupes fusions précision rappel    F1`;

// ---------------------------------------------------------------------------
// Rattachement à des dossiers déjà faits
// ---------------------------------------------------------------------------

export const RATTACHEMENT = { part: 0.5, km: 30, joursPleins: 10, joursMaison: 3 };

const kmEntrePoints = (a, b) => {
  const f = Math.PI / 180;
  return 6371 * Math.hypot((b.lon - a.lon) * f * Math.cos(((a.lat + b.lat) / 2) * f), (b.lat - a.lat) * f);
};
const mediane = (v) => [...v].sort((a, b) => a - b)[Math.floor(v.length / 2)];
const centreDe = (photos) => {
  const g = photos.filter((p) => p.gps);
  return g.length ? { lat: mediane(g.map((p) => p.gps.lat)), lon: mediane(g.map((p) => p.gps.lon)) } : null;
};

/** Un dossier déjà fait, vu par ses photos : les jours où il en a (tous les jours de sa période si elle fait 10 jours au plus) et son centre. */
export function dossierExistant(nom, photos) {
  const jours = new Set(photos.map((p) => p.date.slice(0, 10)));
  const tries = [...jours].sort();
  const [du, au] = [tries[0], tries.at(-1)];
  if ((Date.parse(au) - Date.parse(du)) / 86_400_000 <= RATTACHEMENT.joursPleins) for (let t = Date.parse(du); t <= Date.parse(au); t += 86_400_000) jours.add(new Date(t).toISOString().slice(0, 10));
  return { nom, jours, du, au, centre: centreDe(photos), photos: photos.length };
}

/**
 * Pour chaque dossier proposé (premier niveau) : le dossier déjà fait qu'il
 * rejoindrait, ou rien. Il le rejoint si la moitié au moins de ses photos sont
 * prises un jour de ce dossier et si leurs centres sont à 30 km au plus (quand
 * les deux ont une position). Le quotidien du mois ne rejoint rien.
 */
export function rattacher(groupes, existants) {
  const out = new Map();
  for (const [cle, g] of groupes) {
    const jours = g.photos.map((p) => p.date.slice(0, 10));
    const duree = (Date.parse([...jours].sort().at(-1)) - Date.parse([...jours].sort()[0])) / 86_400_000;
    if (g.sorte === 'maison' && duree > RATTACHEMENT.joursMaison) continue;
    const c = centreDe(g.photos);
    let meilleur = null;
    for (const e of existants) {
      const part = jours.filter((j) => e.jours.has(j)).length / jours.length;
      if (part < RATTACHEMENT.part) continue;
      // Un dossier de mois (« juillet ») ne reçoit que du quotidien, jamais une sortie.
      if (e.mois && g.sorte !== 'maison') continue;
      const d = c && e.centre ? kmEntrePoints(c, e.centre) : null;
      if (d !== null && d > RATTACHEMENT.km) continue;
      if (!meilleur || part > meilleur.part || (part === meilleur.part && (d ?? 1e9) < (meilleur.d ?? 1e9))) meilleur = { e, part, d };
    }
    if (meilleur) out.set(cle, meilleur);
  }
  return out;
}

/** Les dossiers proposés du premier niveau d'un arbre, avec leurs photos. */
function groupesHaut(arbre, parId) {
  const groupes = new Map();
  for (const x of arbre) {
    const cle = x.sorte === 'maison' ? x.chemin.join('/') : x.chemin[0];
    const g = groupes.get(cle) ?? { sorte: x.sorte, photos: [], etapes: 0 };
    g.photos.push(...x.photos.map((id) => parId.get(id)));
    g.etapes++;
    groupes.set(cle, g);
  }
  return groupes;
}

// ---------------------------------------------------------------------------
// Programme
// ---------------------------------------------------------------------------

function lireArguments(argv) {
  const o = { positionnels: [], lieux: [], calendriers: [], ignorer: [], maison: null, config: null, distance: 50, variante: null, anonyme: false, cache: true, app: null, recurrents: false, horodatees: false, vrac: false, essaiRattachement: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const suivant = () => {
      if (i + 1 >= argv.length) throw new Error(`Il manque une valeur après ${a}.`);
      return argv[++i];
    };
    if (a === '--maison') o.maison = suivant();
    else if (a === '--config') o.config = suivant();
    else if (a === '--lieu') o.lieux.push(suivant());
    else if (a === '--calendrier') o.calendriers.push(suivant());
    else if (a === '--recurrents') o.recurrents = true;
    else if (a === '--distance-voyage') o.distance = Number(suivant());
    else if (a === '--ignorer') o.ignorer.push(...suivant().split(',').map((x) => x.trim()).filter(Boolean));
    else if (a === '--variante') o.variante = suivant();
    else if (a === '--anonyme') o.anonyme = true;
    else if (a === '--sans-cache') o.cache = false;
    else if (a === '--horodatees') o.horodatees = true;
    else if (a === '--vrac') o.vrac = true;
    else if (a === '--essai-rattachement') o.essaiRattachement = true;
    else if (a === '--app') o.app = suivant();
    else if (a === '--aide' || a === '-h' || a === '--help') o.aide = true;
    else if (a.startsWith('--')) throw new Error(`Option inconnue : ${a} (voir --aide).`);
    else o.positionnels.push(a);
  }
  return o;
}

function aide() {
  const texte = readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n');
  const fin = texte.findIndex((l, i) => i > 3 && l.startsWith('// ====='));
  console.log(texte.slice(1, fin + 1).map((l) => l.replace(/^\/\/ ?/, '')).join('\n'));
}

/** Tous les fichiers sous `racine` (chemins relatifs avec « / »), hors dossiers ignorés. Lecture seule. */
async function lister(racine, ignorer) {
  const fichiers = [];
  const ignores = [];
  const visiter = async (dossier, rel) => {
    for (const e of (await readdir(dossier, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name))) {
      const r = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) {
        if (e.name.startsWith('_') || e.name.startsWith('.') || /^best[-_ ]?of/i.test(e.name) || ignorer.has(e.name.toLowerCase())) ignores.push(r);
        else await visiter(join(dossier, e.name), r);
      } else if (e.isFile()) fichiers.push(r);
    }
  };
  await visiter(racine, '');
  return { fichiers, ignores };
}

/** `taches` exécutées `n` à la fois. */
async function enParallele(elements, n, faire) {
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => {
    while (i < elements.length) {
      const k = i++;
      await faire(elements[k], k);
    }
  }));
}

function lieu(texte, defautNom) {
  const p = texte.split(',').map((x) => x.trim());
  const avecNom = Number.isNaN(Number(p[0]));
  const [nom, lat, lon, rayon] = avecNom ? p : [defautNom, ...p];
  if (!Number.isFinite(Number(lat)) || !Number.isFinite(Number(lon))) throw new Error(`Position illisible : « ${texte} » (attendu : ${avecNom || !defautNom ? 'NOM,' : ''}LAT,LON[,RAYON_M], avec des points pour les décimales).`);
  return { nom, lat: Number(lat), lon: Number(lon), rayon_m: rayon ? Number(rayon) : 150 };
}

async function principal() {
  const o = lireArguments(process.argv.slice(2));
  if (o.aide || o.positionnels.length !== 2) {
    aide();
    process.exit(o.aide ? 0 : 2);
  }
  const ici = dirname(fileURLToPath(import.meta.url));
  const source = await realpath(resoudre(o.positionnels[0])).catch(() => null);
  if (!source || !(await stat(source)).isDirectory()) throw new Error(`Dossier à lire introuvable : ${o.positionnels[0]}`);
  const voulu = resoudre(o.positionnels[1]);
  // Le dossier de résultats ne doit pas être dans le dossier lu : on n'y écrit jamais.
  let parent = voulu;
  while (!existsSync(parent)) parent = dirname(parent);
  const resultatsReel = join(await realpath(parent), relative(parent, voulu));
  if (resultatsReel === source || resultatsReel.startsWith(source + sep)) throw new Error('Le dossier de résultats est dans le dossier lu : choisissez-en un autre (rien ne doit être écrit dans vos photos).');
  await mkdir(resultatsReel, { recursive: true });

  const app = installer(trouverApp(o.app, [ici]));
  const tri = await import('app:lib/tri');
  const ics = await import('app:lib/ics');
  const { categorie } = await import('app:lib/fichiers');
  const { dateRetenue } = await import('app:lib/source');
  const { lireExif } = await import('app:navigateur/exif');
  const { decalageAppareil, appliquerDecalage, minutesDecalage } = await import('app:lib/appareils');
  const prototype = existsSync(join(ici, 'tri_durci.ts')) ? await import(pathToFileURL(join(ici, 'tri_durci.ts')).href) : null;
  const variantes = (o.variante ?? 'toutes') === 'toutes' ? ['ancien', 'actuel', ...(prototype ? ['trois', 'cinq', 'durci'] : [])] : [o.variante];
  if (variantes.some((v) => !['ancien', 'actuel', 'trois', 'cinq', 'durci'].includes(v))) throw new Error('--variante : ancien, actuel, trois, cinq, durci ou toutes.');
  if (variantes.some((v) => v !== 'actuel' && v !== 'ancien') && !prototype) throw new Error('Les variantes « trois », « cinq » et « durci » demandent le fichier tri_durci.ts à côté de ce script.');

  // --- Configuration : maison, lieux connus, calendriers --------------------------------------------------
  const lieux = [];
  let appareilsConfig = [];
  const fichiersIcs = o.calendriers.map((f) => ({ fichier: resoudre(f), recurrents: o.recurrents }));
  if (o.config) {
    const config = JSON.parse(readFileSync(resoudre(o.config), 'utf8'));
    for (const l of config.lieux_connus ?? []) lieux.push({ id: l.id ?? l.nom, nom: l.nom, lat: l.lat, lon: l.lon, rayon_m: l.rayon_m ?? 150, domicile: !!l.domicile, un_seul_dossier: !!l.un_seul_dossier, notes: '' });
    appareilsConfig = (config.appareils ?? []).filter((a) => a.modele && a.decalage);
    for (const k of config.calendriers ?? []) if (k.actif !== false) fichiersIcs.push({ fichier: resoudre(dirname(resoudre(o.config)), k.fichier), recurrents: !!k.inclure_recurrents || o.recurrents });
  }
  o.lieux.forEach((t, i) => {
    const l = lieu(t, null);
    lieux.push({ id: `lieu${i}`, ...l, domicile: false, un_seul_dossier: false, notes: '' });
  });
  if (o.maison && o.maison !== 'auto') {
    for (const l of lieux) l.domicile = false;
    lieux.unshift({ id: 'maison', ...lieu(o.maison, 'Maison'), domicile: true, un_seul_dossier: false, notes: '' });
  }
  const evts = [];
  const calendriersLus = [];
  for (const k of fichiersIcs) {
    if (!existsSync(k.fichier)) {
      calendriersLus.push(`${basename(k.fichier)} : introuvable`);
      continue;
    }
    const e = ics.lireIcs(readFileSync(k.fichier, 'utf8'), { inclureRecurrents: k.recurrents });
    evts.push(...e);
    calendriersLus.push(`${basename(k.fichier)} : ${e.length} événements`);
  }
  evts.sort((a, b) => a.debut.localeCompare(b.debut));

  // --- Lecture du dossier rangé (lecture seule) --------------------------------------------------------------
  const ignorer = new Set(['bestof', ...o.ignorer.map((x) => x.toLowerCase())]);
  const { fichiers, ignores } = await lister(source, ignorer);
  const fichierCache = join(resultatsReel, 'lecture.json');
  const cache = o.cache && existsSync(fichierCache) ? JSON.parse(readFileSync(fichierCache, 'utf8')) : {};
  const elements = [];
  let autres = 0;
  let videos = 0;
  let lus = 0;
  const debut = Date.now();
  await enParallele(fichiers, 8, async (rel) => {
    const cat = categorie(rel);
    if (cat !== 'photo') {
      if (cat === 'video') videos++;
      else autres++;
      return;
    }
    const chemin = join(source, ...rel.split('/'));
    const s = await stat(chemin);
    const cle = `${s.size}|${Math.round(s.mtimeMs)}`;
    let exif = cache[rel]?.cle === cle ? cache[rel].exif : undefined;
    if (exif === undefined) {
      exif = await lireExif(chemin).catch(() => null);
      cache[rel] = { cle, exif };
      if (++lus % 500 === 0) process.stderr.write(`  ${lus} photos lues…\n`);
    }
    elements.push({ chemin: rel, taille: s.size, modifie: s.mtimeMs, categorie: 'photo', exif });
  });
  await writeFile(fichierCache, JSON.stringify(cache));
  elements.sort((a, b) => a.chemin.localeCompare(b.chemin));

  // --- Comme l'inventaire de l'application : date retenue, position, appareil, décalage d'horloge ------------
  const photos = [];
  const sansDate = [];
  const aLaRacine = [];
  let auJour = 0;
  const parAppareil = new Map();
  for (const e of elements) {
    let { date, origine } = dateRetenue(e);
    const appareil = e.exif?.modele?.trim() || undefined;
    const decalage = decalageAppareil(appareil, appareilsConfig);
    if (decalage && date.length >= 19 && (minutesDecalage(decalage) ?? 0) !== 0) date = appliquerDecalage(date, decalage);
    const lat = e.exif?.lat;
    const lon = e.exif?.lon;
    const gps = typeof lat === 'number' && typeof lon === 'number' && Number.isFinite(lat) && Number.isFinite(lon) && !(lat === 0 && lon === 0) ? { lat, lon } : undefined;
    const a = parAppareil.get(appareil ?? '(inconnu)') ?? { n: 0, gps: 0 };
    a.n++;
    if (gps) a.gps++;
    parAppareil.set(appareil ?? '(inconnu)', a);
    const racine = !e.chemin.includes('/');
    if (racine) aLaRacine.push(e.chemin);
    if (racine && !o.vrac) continue;
    if (origine === 'fichier') {
      sansDate.push(e.chemin);
      continue;
    }
    if (date.length <= 10) {
      auJour++;
      if (o.horodatees) continue;
    }
    photos.push({ id: e.chemin, nom: e.chemin.split('/').pop(), date, ...(gps ? { gps } : {}), ...(appareil ? { appareil } : {}) });
  }
  if (!photos.length) throw new Error('Aucune photo datée dans des sous-dossiers : rien à comparer.');

  // --- La maison --------------------------------------------------------------------------------------------
  const frequents = tri.lieuxFrequents(photos, [], 5, 150).slice(0, 5);
  let maisonAuto = null;
  if (o.maison === 'auto' && frequents.length) {
    for (const l of lieux) l.domicile = false;
    maisonAuto = frequents[0];
    lieux.unshift({ id: 'maison', nom: 'Maison', lat: maisonAuto.lat, lon: maisonAuto.lon, rayon_m: 150, domicile: true, un_seul_dossier: false, notes: '' });
  }
  const domicile = lieux.find((l) => l.domicile) ?? null;
  const options = { ...tri.OPTIONS_TRI_DEFAUT, distanceVoyageKm: o.distance };

  // --- Modes « vrac » et « essai de rattachement » : pas de comparaison au rangement réel -------------------
  if (o.vrac || o.essaiRattachement) {
    const decouper = (ps) => tri.decouper(ps, lieux, options, evts);
    const hautDe = (id) => id.split('/')[0];
    const L = [];
    const dire = (x = '') => L.push(x);
    const ecrire = async (csvLignes) => {
      console.log(L.join('\n'));
      await writeFile(join(resultatsReel, 'rapport.txt'), `${L.join('\n')}\n`);
      if (csvLignes) await writeFile(join(resultatsReel, 'photos.csv'), `${csvLignes.join('\n')}\n`);
      console.log(`Résultats écrits dans ${resultatsReel}`);
    };
    const csv = (x) => `"${String(x ?? '').replaceAll('"', '""')}"`;
    if (o.vrac) {
      const vrac = photos.filter((p) => !p.id.includes('/'));
      const ranges = new Map();
      for (const p of photos) if (p.id.includes('/')) ranges.set(hautDe(p.id), [...(ranges.get(hautDe(p.id)) ?? []), p]);
      const existants = [...ranges].map(([nom, ps]) => ({ ...dossierExistant(nom, ps), mois: tri.estDossierMois(nom) }));
      if (!vrac.length) throw new Error('Aucune photo datée à la racine : rien à trier.');
      const parId = new Map(vrac.map((p) => [p.id, p]));
      const d = decouper(vrac);
      const arbre = tri.arborescence(d, () => null, options, evts);
      const groupes = groupesHaut(arbre, parId);
      const rejoint = rattacher(groupes, existants);
      const tailles = [...groupes.values()].map((g) => g.photos.length);
      dire(`Tri du vrac — ${new Date().toISOString().slice(0, 16).replace('T', ' ')} — tri de l’application`);
      dire(`Dossier lu (jamais modifié) : ${o.anonyme ? '(masqué)' : source}`);
      dire(`${vrac.length} photos en vrac à la racine ; ${existants.length} dossiers déjà faits (${photos.length - vrac.length} photos), laissés tels quels.`);
      dire(`${groupes.size} dossiers proposés : ${tailles.filter((n) => n < 5).length} de moins de 5 photos, ${tailles.filter((n) => n >= 5 && n < 20).length} de 5 à 19, ${tailles.filter((n) => n >= 20 && n < 100).length} de 20 à 99, ${tailles.filter((n) => n >= 100).length} de 100 et plus.`);
      dire(`${rejoint.size} rejoindraient un dossier déjà fait (${[...rejoint.keys()].reduce((n, k) => n + groupes.get(k).photos.length, 0)} photos).`);
      if (d.journal) dire(`Règles ajoutées : ${Object.entries(d.journal).map(([k, n]) => `${k} (${n})`).join(' ; ')}`);
      dire('');
      const tries = [...groupes].sort((a, b) => a[1].photos.map((p) => p.date).sort()[0].localeCompare(b[1].photos.map((p) => p.date).sort()[0]));
      let n = 0;
      const numero = new Map();
      for (const [cle, g] of tries) {
        numero.set(cle, ++n);
        const j = g.photos.map((p) => p.date.slice(0, 10)).sort();
        const r = rejoint.get(cle);
        dire(`${String(g.photos.length).padStart(5)}  ${j[0]}${j.at(-1) !== j[0] ? ` → ${j.at(-1).slice(5)}` : '        '}  ${(o.anonyme ? `proposé n° ${n}` : cle).padEnd(40)}${g.etapes > 1 ? ` [${g.etapes} étapes]` : ''}${r ? `  ⇢ rejoint ${o.anonyme ? 'un dossier existant' : `« ${r.e.nom} »`} (${Math.round(100 * r.part)} % des photos sur ses jours${r.d !== null ? `, à ${r.d.toFixed(0)} km` : ''})` : ''}`);
      }
      const fin = etiquettes(arbre).fin;
      const haut = etiquettes(arbre).haut;
      const lignes = [['photo', 'date', 'position', 'appareil', 'dossier_propose', 'rejoint'].join(';')];
      vrac.forEach((p, i) => lignes.push([o.anonyme ? `photo_${i + 1}` : p.id, p.date, p.gps ? 'oui' : 'non', p.appareil ?? '', o.anonyme ? `proposé n° ${numero.get(haut.get(p.id))}` : (fin.get(p.id) ?? ''), o.anonyme ? (rejoint.has(haut.get(p.id)) ? 'oui' : '') : (rejoint.get(haut.get(p.id))?.e.nom ?? '')].map(csv).join(';')));
      await ecrire(lignes);
      return;
    }
    // Essai : une photo horodatée sur deux de chaque dossier du premier niveau est remise « en vrac ».
    const parDossier = new Map();
    for (const p of photos) if (p.date.length > 10) parDossier.set(hautDe(p.id), [...(parDossier.get(hautDe(p.id)) ?? []), p]);
    const vrac = [];
    const existants = [];
    for (const [nom, ps] of parDossier) {
      ps.sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
      if (ps.length < 6) continue;
      vrac.push(...ps.filter((_, i) => i % 2 === 1));
      existants.push({ ...dossierExistant(nom, ps.filter((_, i) => i % 2 === 0)), mois: tri.estDossierMois(nom) });
    }
    const parId = new Map(vrac.map((p) => [p.id, p]));
    const d = decouper(vrac);
    const arbre = tri.arborescence(d, () => null, options, evts);
    const groupes = groupesHaut(arbre, parId);
    const rejoint = rattacher(groupes, existants);
    let bon = 0;
    let faux = 0;
    let non = 0;
    const erreurs = new Map();
    for (const [cle, g] of groupes) {
      const r = rejoint.get(cle);
      for (const p of g.photos) {
        if (!r) non++;
        else if (r.e.nom === hautDe(p.id)) bon++;
        else {
          faux++;
          const k = `${hautDe(p.id)} → ${r.e.nom}`;
          erreurs.set(k, (erreurs.get(k) ?? 0) + 1);
        }
      }
    }
    const pc = (x) => `${((100 * x) / vrac.length).toFixed(0)} %`;
    dire(`Essai de rattachement — ${new Date().toISOString().slice(0, 16).replace('T', ' ')} — tri de l’application`);
    dire(`${existants.length} dossiers d'au moins 6 photos horodatées ; une photo sur deux remise en vrac : ${vrac.length} photos à replacer.`);
    dire(`Le tri en fait ${groupes.size} dossiers, dont ${rejoint.size} rejoignent un dossier déjà fait.`);
    dire(`Photos qui retrouvent leur dossier : ${bon} (${pc(bon)}) ; envoyées dans un autre dossier : ${faux} (${pc(faux)}) ; laissées dans un nouveau dossier : ${non} (${pc(non)}).`);
    if (faux && !o.anonyme) {
      dire('Erreurs les plus fréquentes (vrai dossier → dossier rejoint) :');
      for (const [k, n] of [...erreurs].sort((a, b) => b[1] - a[1]).slice(0, 12)) dire(`  ${String(n).padStart(4)}  ${k}`);
    }
    await ecrire(null);
    return;
  }

  // --- Le rangement réel ------------------------------------------------------------------------------------
  const vraiFin = new Map(photos.map((p) => [p.id, p.id.slice(0, p.id.lastIndexOf('/'))]));
  const vraiHaut = new Map(photos.map((p) => [p.id, p.id.split('/')[0]]));
  const dateDe = new Map(photos.map((p) => [p.id, p.date]));

  // --- Les variantes ----------------------------------------------------------------------------------------
  const resultats = {};
  const etiquettesDe = {};
  for (const v of variantes) {
    const t0 = performance.now();
    const d = v === 'actuel' ? tri.decouper(photos, lieux, options, evts) : v === 'ancien' ? tri.decouper(photos, lieux, options, evts, tri.AUCUNE_REGLE) : prototype.decouperDurci(photos, lieux, options, v === 'trois' ? prototype.TROIS : v === 'cinq' ? prototype.CINQ : { ...prototype.TOUS, calendrier: evts.length > 0 }, evts);
    const arbre = tri.arborescence(d, () => null, options, evts);
    const e = etiquettes(arbre);
    etiquettesDe[v] = e;
    resultats[v] = { ms: Math.round(performance.now() - t0), journal: d.journal ?? null, voyages: d.morceaux.filter((m) => m.sorte === 'voyage').map((m) => ({ du: m.du, au: m.au, photos: m.photos.length, etapes: m.etapes?.length ?? 1 })), fin: comparer(vraiFin, e.fin), haut: comparer(vraiHaut, e.haut) };
  }

  // --- Noms affichés (anonymes au besoin) ------------------------------------------------------------------
  const numeros = new Map();
  const nomReel = (v) => (o.anonyme ? `réel n° ${numeros.get(v) ?? numeros.set(v, numeros.size + 1).get(v)}` : `« ${v} »`);
  const periode = (ids) => {
    const d = ids.map((id) => dateDe.get(id).slice(0, 10)).sort();
    return d[0] === d.at(-1) ? d[0] : `${d[0]} → ${d.at(-1)}`;
  };
  const idsReel = new Map();
  for (const [id, v] of vraiFin) idsReel.set(v, [...(idsReel.get(v) ?? []), id]);
  const idsHaut = new Map();
  for (const [id, v] of vraiHaut) idsHaut.set(v, [...(idsHaut.get(v) ?? []), id]);

  // --- Le calendrier et les dossiers réels -----------------------------------------------------------------
  let calendrier = null;
  if (evts.length) {
    const utiles = ics.evenementsUtiles(evts);
    const courts = utiles.filter((e) => ics.dureeEvenement(e) <= 4 * 86_400);
    const lignes = [];
    let avec = 0;
    let avecCourt = 0;
    let reparables = 0;
    let candidats = 0;
    for (const [v, ids] of idsHaut) {
      if (ids.length < 5 || tri.estDossierMois(v)) continue;
      candidats++;
      const dates = ids.map((id) => dateDe.get(id));
      const e = ics.evenementDesPhotos(utiles, dates);
      if (!e) continue;
      avec++;
      const court = !!ics.evenementDesPhotos(courts, dates);
      if (court) avecCourt++;
      const morceaux = resultats.actuel ? (resultats.actuel.haut.parVrai.get(v)?.length ?? 1) : 1;
      // Seul un événement court désigne une sortie : une période (vacances scolaires) couvre n'importe quoi.
      if (morceaux > 1 && court) reparables++;
      lignes.push({ dossier: v, photos: ids.length, evenement: (court ? ics.evenementDesPhotos(courts, dates) : e).evenement.titre, court, part: e.part, morceauxActuels: morceaux });
    }
    calendrier = { evenements: evts.length, utiles: utiles.length, dossiersExamines: candidats, avecEvenement: avec, avecEvenementCourt: avecCourt, eclatesParLeTriActuel: reparables, lignes };
  }

  // --- Rapport ----------------------------------------------------------------------------------------------
  const L = [];
  const dire = (x = '') => L.push(x);
  const reelsF = [...idsReel.values()].map((x) => x.length);
  const tranche = (a, b) => reelsF.filter((n) => n >= a && n < b).length;
  dire(`Mesure du tri automatique — ${new Date().toISOString().slice(0, 16).replace('T', ' ')}`);
  dire(`Application : ${app}`);
  dire(`Dossier lu (jamais modifié) : ${o.anonyme ? '(masqué)' : source}`);
  dire('');
  dire('1. CE QUI A ÉTÉ LU');
  dire(`   ${elements.length} photos, ${videos} vidéos (non comparées), ${autres} autres fichiers ; lecture en ${((Date.now() - debut) / 1000).toFixed(1)} s (${lus} lues, le reste en cache).`);
  if (ignores.length) dire(`   Sous-dossiers ignorés : ${o.anonyme ? ignores.length : ignores.slice(0, 12).join(', ')}${!o.anonyme && ignores.length > 12 ? '…' : ''}`);
  if (aLaRacine.length) dire(`   ${aLaRacine.length} photos à la racine (pas rangées) : non comparées.`);
  if (sansDate.length) dire(`   ${sansDate.length} photos sans vraie date (ni EXIF ni nom) : l'application les met dans « _sans_date » ; non comparées.`);
  const sansGps = photos.filter((p) => !p.gps).length;
  dire(`   Photos comparées : ${photos.length}, dont ${sansGps} sans position (${pct(sansGps, photos.length)}) et ${auJour} datées au jour seulement (messagerie, fichiers renommés).`);
  dire('   Appareils :');
  for (const [nom, a] of [...parAppareil].sort((x, y) => y[1].n - x[1].n).slice(0, 8)) dire(`     ${String(a.n).padStart(5)} photos, ${pct(a.gps, a.n).padStart(5)} avec position : ${nom}`);
  dire('');
  dire('2. LA MAISON ET LE CALENDRIER');
  if (domicile) dire(`   Maison : ${domicile.lat.toFixed(4)}, ${domicile.lon.toFixed(4)}, rayon ${domicile.rayon_m} m${maisonAuto ? ` (trouvée automatiquement : ${maisonAuto.jours} jours de photos)` : ''} ; ${lieux.length - 1} autre(s) lieu(x) connu(s).`);
  else dire('   AUCUNE MAISON INDIQUÉE : l’application ne fait alors ni quotidien ni voyage, tout devient « sortie ». Relancez avec --maison LAT,LON, --maison auto ou --config.');
  if (frequents.length) {
    dire('   Endroits photographiés le plus de jours (pour vérifier la maison, ou la donner avec --maison) :');
    for (const f of frequents) dire(`     ${String(f.jours).padStart(4)} jours, ${String(f.photos.length).padStart(5)} photos : ${f.lat.toFixed(4)},${f.lon.toFixed(4)}`);
  }
  dire(`   Calendrier : ${calendriersLus.length ? calendriersLus.join(' ; ') : 'aucun (--calendrier FICHIER.ics)'}`);
  dire('');
  dire('3. LE RANGEMENT RÉEL');
  dire(`   ${idsReel.size} dossiers avec des photos (${idsHaut.size} au premier niveau).`);
  dire(`   Tailles : ${tranche(0, 5)} de moins de 5 photos (${pct(tranche(0, 5), idsReel.size)}), ${tranche(5, 20)} de 5 à 19, ${tranche(20, 100)} de 20 à 99, ${tranche(100, Infinity)} de 100 et plus.`);
  dire('   → Si presque aucun dossier réel n’a moins de 5 photos, une taille minimale dans le tri est justifiée.');
  dire('');
  dire('4. LE TRI COMPARÉ AU RANGEMENT RÉEL');
  for (const [niveau, titre] of [['fin', 'Niveau fin (dossiers les plus profonds, étapes des voyages comprises)'], ['haut', 'Niveau haut (dossiers du premier niveau : un voyage compte pour un)']]) {
    dire(`   ${titre} — ${resultats[variantes[0]][niveau].dossiersReels} dossiers réels`);
    dire(`   ${ENTETE}`);
    for (const v of variantes) dire(`   ${ligne(v, resultats[v][niveau])}`);
    dire('');
  }
  for (const v of variantes) {
    const r = resultats[v];
    dire(`   ${v} : ${r.haut.reelsEntiers} dossiers réels sur ${r.haut.dossiersReels} retrouvés d’un seul tenant ; ${r.haut.dossiersPurs} dossiers proposés sur ${r.haut.dossiersProposes} ne mélangent rien ;`);
    dire(`     ${r.fin.petitsProposes} petits dossiers proposés, dont ${r.fin.petitsFragments} sont des morceaux d’un dossier réel plus gros ; ${r.voyages.length} voyage(s) ; calcul en ${r.ms} ms.`);
    if (r.journal && Object.keys(r.journal).length) dire(`     règles ajoutées : ${Object.entries(r.journal).map(([k, n]) => `${k} (${n})`).join(' ; ')}`);
  }
  dire('');
  const proposeNom = (v, p) => {
    const x = etiquettesDe[v].infos.get(p) ?? [...etiquettesDe[v].infos.values()].find((y) => y.chemin[0] === p);
    const ids = [...etiquettesDe[v].haut].filter(([, h]) => h === p).map(([id]) => id);
    const sorte = { voyage: 'voyage', sortie: 'sortie', maison: 'maison', sans_lieu: 'sans lieu' }[x?.sorte] ?? '?';
    return `dossier proposé (${sorte}) du ${periode(ids)}${x?.evenement && !o.anonyme ? ` [calendrier : ${x.evenement}]` : ''}`;
  };
  for (const v of variantes) {
    dire(`5. LES DIX PLUS GROS DÉSACCORDS — variante « ${v} », niveau haut`);
    const liste = desaccords(resultats[v].haut, 10);
    resultats[v].desaccords = liste.map((x) => ({ ...x, dossier: x.sorte === 'eclate' ? nomReel(x.dossier) : proposeNom(v, x.dossier), periode: x.sorte === 'eclate' ? periode(idsHaut.get(x.dossier)) : undefined, morceaux: x.morceaux.map((m) => ({ ...m, dossier: x.sorte === 'eclate' ? proposeNom(v, m.dossier) : nomReel(m.dossier) })) }));
    if (!liste.length) dire('   Aucun : le tri retrouve exactement le rangement réel.');
    resultats[v].desaccords.forEach((x, i) => {
      if (x.sorte === 'eclate') dire(`   ${String(i + 1).padStart(2)}. TROP COUPÉ : ${x.dossier} (${x.photos} photos, ${x.periode}) est réparti dans ${x.morceaux.length} dossiers proposés :`);
      else dire(`   ${String(i + 1).padStart(2)}. TROP RÉUNI : le ${x.dossier} (${x.photos} photos) mélange ${x.morceaux.length} dossiers réels :`);
      for (const m of x.morceaux.slice(0, 6)) dire(`         ${String(m.n).padStart(4)} photos ${x.sorte === 'eclate' ? 'dans le' : 'de'} ${m.dossier}${m.total !== m.n ? ` (qui en a ${m.total})` : ''}`);
      if (x.morceaux.length > 6) dire(`         … et ${x.morceaux.length - 6} autres`);
    });
    dire('');
  }
  if (calendrier) {
    dire('6. CE QUE LE CALENDRIER SAIT');
    dire(`   ${calendrier.evenements} événements lus, ${calendrier.utiles} utilisables (ni récurrents, ni de plus de 21 jours).`);
    dire(`   Sur ${calendrier.dossiersExamines} dossiers réels d’au moins 5 photos (hors dossiers de mois), ${calendrier.avecEvenement} ont un événement qui couvre au moins la moitié de leurs photos (${calendrier.avecEvenementCourt} avec un événement de 4 jours au plus).`);
    if (resultats.actuel) dire(`   Parmi ceux qui ont un événement court, ${calendrier.eclatesParLeTriActuel} sont coupés en plusieurs morceaux par le tri actuel : le calendrier aurait pu les réunir.`);
    if (!o.anonyme) for (const x of calendrier.lignes.filter((y) => y.court && y.morceauxActuels > 1).slice(0, 10)) dire(`     « ${x.dossier} » (${x.photos} photos, ${x.morceauxActuels} morceaux) ↔ « ${x.evenement} »`);
    dire('');
  }
  const rapport = L.join('\n');
  console.log(rapport);

  // --- Fichiers de résultats --------------------------------------------------------------------------------
  const sansCartes = (c) => {
    const { cellules: _c, parVrai: _p, taillesVrai: _v, taillesPropose: _t, ...reste } = c;
    return reste;
  };
  const json = {
    quand: new Date().toISOString(),
    options: { maison: domicile ? { lat: domicile.lat, lon: domicile.lon, rayon_m: domicile.rayon_m, auto: !!maisonAuto } : null, lieuxConnus: lieux.length, distanceVoyageKm: o.distance, calendriers: calendriersLus, anonyme: o.anonyme },
    lu: { photos: elements.length, comparees: photos.length, sansPosition: sansGps, dateesAuJour: auJour, sansDate: sansDate.length, aLaRacine: aLaRacine.length, videos, autres, appareils: Object.fromEntries(parAppareil) },
    reel: { dossiers: idsReel.size, premierNiveau: idsHaut.size, moinsDe5: tranche(0, 5), de5a19: tranche(5, 20), de20a99: tranche(20, 100), plusDe100: tranche(100, Infinity) },
    variantes: Object.fromEntries(variantes.map((v) => [v, { ...resultats[v], fin: sansCartes(resultats[v].fin), haut: sansCartes(resultats[v].haut) }])),
    calendrier: calendrier && (o.anonyme ? { ...calendrier, lignes: undefined } : calendrier),
  };
  await writeFile(join(resultatsReel, 'rapport.txt'), `${rapport}\n`);
  await writeFile(join(resultatsReel, 'resultats.json'), JSON.stringify(json, null, 1));
  const csv = (x) => `"${String(x ?? '').replaceAll('"', '""')}"`;
  const lignesCsv = [['photo', 'date', 'position', 'appareil', 'dossier_reel', ...variantes.map((v) => `propose_${v}`)].join(';')];
  const numerosP = new Map();
  const nomPropose = (v, x) => (!o.anonyme ? x : `proposé n° ${numerosP.get(`${v}|${x}`) ?? numerosP.set(`${v}|${x}`, numerosP.size + 1).get(`${v}|${x}`)}`);
  photos.forEach((p, i) => lignesCsv.push([o.anonyme ? `photo_${i + 1}` : p.id, p.date, p.gps ? 'oui' : 'non', p.appareil ?? '', o.anonyme ? nomReel(vraiFin.get(p.id)) : vraiFin.get(p.id), ...variantes.map((v) => nomPropose(v, etiquettesDe[v].fin.get(p.id) ?? ''))].map(csv).join(';')));
  await writeFile(join(resultatsReel, 'photos.csv'), `${lignesCsv.join('\n')}\n`);
  console.log(`Résultats écrits dans ${resultatsReel} : rapport.txt, resultats.json, photos.csv, lecture.json`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resoudre(process.argv[1])).href) {
  principal().catch((e) => {
    console.error(`\nErreur : ${e.message}`);
    process.exit(1);
  });
}
