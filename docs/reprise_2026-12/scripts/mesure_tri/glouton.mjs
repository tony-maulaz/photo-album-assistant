// Quels durcissements paient le plus ? Sélection gloutonne : à chaque pas, on ajoute celui qui réduit le plus
// le nombre d'actions de réparation (coupes + fusions, niveau haut), sommé sur trois tirages de l'année synthétique.
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { annee } from './annee.mjs';
import { comparer, etiquettes, installer, trouverApp } from './mesurer_tri.mjs';
installer(trouverApp(null, [dirname(fileURLToPath(import.meta.url))]));
const tri = await import('app:lib/tri');
const { decouperDurci, AUCUN } = await import('./tri_durci.ts');
const o = tri.OPTIONS_TRI_DEFAUT;
const jeux = [12345, 777, 2024].map((graine) => annee({ graine }));
const candidats = { messagerie: 'mois', presMaison: true, tailleMin: true, deuxAppareils: true, suiteSansGps: true, jourSansPhoto: true, lieuxRecurrents: true, sautLieu: true, voisinage: true, calendrier: true };
function cout(d) {
  let s = { actions: 0, dossiers: 0, petits: 0, f1: 0 };
  for (const j of jeux) {
    const e = etiquettes(tri.arborescence(decouperDurci(j.photos, j.lieux, o, d, j.evts), () => 'Commune', o, j.evts));
    const c = comparer(new Map(j.photos.map((p) => [p.id, p.vraiHaut])), e.haut);
    s.actions += c.coupes + c.fusions; s.dossiers += c.dossiersProposes; s.petits += c.petitsProposes; s.f1 += c.f1 / jeux.length;
  }
  return s;
}
let courant = { ...AUCUN };
const base = cout(courant);
console.log(`départ (application) : ${base.actions} actions de réparation sur 3 années, ${base.dossiers} dossiers, ${base.petits} petits, F1 ${base.f1.toFixed(2)}`);
const restants = new Set(Object.keys(candidats));
for (let pas = 1; restants.size; pas++) {
  let meilleur = null;
  for (const k of restants) { const c = cout({ ...courant, [k]: candidats[k] }); if (!meilleur || c.actions < meilleur.c.actions) meilleur = { k, c }; }
  courant = { ...courant, [meilleur.k]: candidats[meilleur.k] };
  restants.delete(meilleur.k);
  console.log(`${pas}. + ${meilleur.k.padEnd(16)} → ${String(meilleur.c.actions).padStart(5)} actions, ${String(meilleur.c.dossiers).padStart(4)} dossiers, ${String(meilleur.c.petits).padStart(4)} petits, F1 ${meilleur.c.f1.toFixed(2)}`);
}
