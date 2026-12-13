// Simulation : l'année synthétique de `annee.mjs` passée dans le découpage de
// l'application (`decouper`, code réel) et dans le prototype durci
// (`tri_durci.ts`), comparés à la vérité du générateur.
//   node simuler.mjs            tableaux
//   node simuler.mjs --detail   + où finit chaque genre de photos, + désaccords
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { annee } from './annee.mjs';
import { comparer, desaccords, ENTETE, etiquettes, installer, ligne, trouverApp } from './mesurer_tri.mjs';

installer(trouverApp(null, [dirname(fileURLToPath(import.meta.url))]));
const tri = await import('app:lib/tri');
const { decouperDurci, AUCUN, TOUS, TROIS, CINQ } = await import('./tri_durci.ts');
const detail = process.argv.includes('--detail');
const o = tri.OPTIONS_TRI_DEFAUT;

function mesurer(jeu, lieux, decoupage, evts = []) {
  const arbre = tri.arborescence(decoupage, () => 'Commune', o, evts);
  const e = etiquettes(arbre);
  const vraiFin = new Map(jeu.photos.map((p) => [p.id, p.vrai]));
  const vraiHaut = new Map(jeu.photos.map((p) => [p.id, p.vraiHaut]));
  return { arbre, e, fin: comparer(vraiFin, e.fin), haut: comparer(vraiHaut, e.haut), voyages: decoupage.morceaux.filter((m) => m.sorte === 'voyage'), journal: decoupage.journal };
}

function parGenre(jeu, r) {
  const genres = [...new Set(jeu.photos.map((p) => p.genre))];
  const genreDe = new Map(jeu.photos.map((p) => [p.id, p]));
  const lignes = [];
  for (const g of genres) {
    const ps = jeu.photos.filter((p) => p.genre === g);
    const vrais = new Set(ps.map((p) => p.vraiHaut));
    const proposes = new Map();
    for (const p of ps) proposes.set(r.e.haut.get(p.id), (proposes.get(r.e.haut.get(p.id)) ?? 0) + 1);
    // Photos du genre rangées avec une majorité de photos d'un autre dossier réel.
    let mal = 0;
    for (const p of ps) {
      const c = r.haut.cellules.get(r.e.haut.get(p.id));
      const maj = [...c].sort((a, b) => b[1] - a[1])[0][0];
      if (maj !== p.vraiHaut) mal++;
    }
    lignes.push(`    ${g.padEnd(22)} ${String(ps.length).padStart(5)} photos, ${String(vrais.size).padStart(3)} dossiers réels → ${String(proposes.size).padStart(3)} dossiers proposés ; ${String(mal).padStart(4)} photos dans un dossier dominé par autre chose`);
    void genreDe;
  }
  return lignes.join('\n');
}

function scenario(titre, jeu, lieux, variantes) {
  console.log(`\n=== ${titre}`);
  console.log(`    ${jeu.photos.length} photos ; ${new Set(jeu.photos.map((p) => p.vrai)).size} dossiers réels au niveau fin, ${new Set(jeu.photos.map((p) => p.vraiHaut)).size} au niveau haut ; ${jeu.photos.filter((p) => !p.gps).length} sans position`);
  const resultats = {};
  for (const niveau of ['haut', 'fin']) {
    console.log(`  niveau ${niveau}\n  ${ENTETE}`);
    for (const [nom, faire] of variantes) {
      const r = (resultats[nom] ??= mesurer(jeu, lieux, faire(), jeu.evts));
      console.log(`  ${ligne(nom, r[niveau])}`);
    }
  }
  return resultats;
}

const durci = (jeu, lieux, d, evts = []) => () => decouperDurci(jeu.photos, lieux, o, d, evts);
const seul = (cle, valeur = true) => ({ ...AUCUN, [cle]: valeur });
const SANS_CAL = { ...TOUS, calendrier: false };

// --- S1 : la famille complète, maison et deux lieux connus enregistrés ------------------------------------
const jeu = annee();
const r1 = scenario('S1. Famille complète (deux téléphones, un appareil photo, 150 images de messagerie, 3 % de dérive) ; maison et 2 lieux connus', jeu, jeu.lieux, [
  ['actuel (application)', () => tri.decouper(jeu.photos, jeu.lieux, o, [], tri.AUCUNE_REGLE)],
  ['contrôle (prototype, tout éteint)', durci(jeu, jeu.lieux, AUCUN)],
  ['+ messagerie à part (mois)', durci(jeu, jeu.lieux, seul('messagerie', 'mois'))],
  ['+ messagerie (sortie du jour)', durci(jeu, jeu.lieux, seul('messagerie', 'sortie'))],
  ['+ près de la maison → quotidien', durci(jeu, jeu.lieux, seul('presMaison'))],
  ['+ taille minimale (3)', durci(jeu, jeu.lieux, seul('tailleMin'))],
  ['+ voisinage (sans GPS)', durci(jeu, jeu.lieux, seul('voisinage'))],
  ['+ deux appareils', durci(jeu, jeu.lieux, seul('deuxAppareils'))],
  ['+ appareil photo seul (sans GPS)', durci(jeu, jeu.lieux, seul('suiteSansGps'))],
  ['+ saut de lieu', durci(jeu, jeu.lieux, seul('sautLieu'))],
  ['+ jour sans photo (voyage)', durci(jeu, jeu.lieux, seul('jourSansPhoto'))],
  ['+ lieux récurrents', durci(jeu, jeu.lieux, seul('lieuxRecurrents'))],
  ['+ calendrier', durci(jeu, jeu.lieux, seul('calendrier'), jeu.evts)],
  ['TROIS (taille, messagerie, 2 app.)', durci(jeu, jeu.lieux, TROIS)],
  ['CINQ (+ lieux récurrents, près)', durci(jeu, jeu.lieux, CINQ)],
  ['TOUS sans calendrier', durci(jeu, jeu.lieux, SANS_CAL)],
  ['TOUS avec calendrier', durci(jeu, jeu.lieux, TOUS, jeu.evts)],
  ['TOUS, messagerie → sortie du jour', durci(jeu, jeu.lieux, { ...TOUS, messagerie: 'sortie' }, jeu.evts)],
]);
const identique = JSON.stringify(r1['actuel (application)'].arbre) === JSON.stringify(r1['contrôle (prototype, tout éteint)'].arbre);
console.log(`\n  contrôle : prototype tout éteint ${identique ? 'IDENTIQUE à' : 'DIFFÉRENT de'} l'application`);
for (const nom of ['actuel (application)', 'TROIS (taille, messagerie, 2 app.)', 'TOUS avec calendrier']) {
  const r = r1[nom];
  console.log(`\n  ${nom} — voyages : ${r.voyages.map((v) => `${v.du}→${v.au} (${v.photos.length} ph., ${v.etapes?.length} ét.)`).join(' | ')}`);
  if (r.journal && Object.keys(r.journal).length) console.log(`  règles : ${Object.entries(r.journal).map(([k, n]) => `${k} (${n})`).join(' ; ')}`);
  console.log(`  petits dossiers : ${r.fin.petitsProposes}, dont ${r.fin.petitsFragments} morceaux d'un dossier réel plus gros ; dossiers réels d'un seul tenant : ${r.haut.reelsEntiers}/${r.haut.dossiersReels} ; dossiers proposés purs : ${r.haut.dossiersPurs}/${r.haut.dossiersProposes}`);
  if (detail) {
    console.log(parGenre(jeu, r));
    for (const x of desaccords(r.haut, 12)) console.log(`    ${x.sorte === 'eclate' ? 'TROP COUPÉ' : 'TROP RÉUNI'} ${x.dossier} (${x.photos} ph.) : ${x.morceaux.slice(0, 7).map((m) => `${m.n}→${m.dossier}`).join(', ')}`);
  }
}

// --- S2 : la même année sans aucune configuration (pas de maison) -----------------------------------------
scenario('S2. La même année, sans maison indiquée', jeu, [], [
  ['actuel (application)', () => tri.decouper(jeu.photos, [], o, [], tri.AUCUNE_REGLE)],
  ['+ maison trouvée seule', durci(jeu, [], seul('domicileAuto'))],
  ['TOUS avec calendrier', durci(jeu, [], TOUS, jeu.evts)],
]);

// --- S3 : cas idéal (un téléphone, pas d'appareil photo, ni dérive ni messagerie) -------------------------
const ideal = annee({ derive: 0, whatsapp: 0, appareilPhoto: false, deuxTelephones: false });
scenario('S3. Cas idéal : un seul téléphone, ni appareil photo, ni dérive, ni messagerie', ideal, ideal.lieux, [
  ['actuel (application)', () => tri.decouper(ideal.photos, ideal.lieux, o, [], tri.AUCUNE_REGLE)],
  ['TROIS (taille, messagerie, 2 app.)', durci(ideal, ideal.lieux, TROIS)],
  ['CINQ (+ lieux récurrents, près)', durci(ideal, ideal.lieux, CINQ)],
  ['TOUS avec calendrier', durci(ideal, ideal.lieux, TOUS, ideal.evts)],
]);

// --- S4 : robustesse aux hypothèses (autres tirages, plus de dérive) --------------------------------------
for (const [titre, opt] of [['S4a. Autre tirage (graine 777)', { graine: 777 }], ['S4b. Autre tirage (graine 2024), 8 % de dérive', { graine: 2024, derive: 0.08 }]]) {
  const j = annee(opt);
  scenario(titre, j, j.lieux, [
    ['actuel (application)', () => tri.decouper(j.photos, j.lieux, o, [], tri.AUCUNE_REGLE)],
    ['TROIS (taille, messagerie, 2 app.)', durci(j, j.lieux, TROIS)],
    ['CINQ (+ lieux récurrents, près)', durci(j, j.lieux, CINQ)],
    ['TOUS sans calendrier', durci(j, j.lieux, SANS_CAL)],
    ['TOUS avec calendrier', durci(j, j.lieux, TOUS, j.evts)],
  ]);
}
