import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { annee } from './annee.mjs';
import { installer, trouverApp } from './mesurer_tri.mjs';
installer(trouverApp(null, [dirname(fileURLToPath(import.meta.url))]));
const tri = await import('app:lib/tri');
const { decouperDurci, TOUS } = await import('./tri_durci.ts');
const jeu = annee();
const vrai = new Map(jeu.photos.map((p) => [p.id, p]));
for (const [nom, d] of [['application', tri.decouper(jeu.photos, jeu.lieux, undefined, [], tri.AUCUNE_REGLE)], ['TOUS sans calendrier', decouperDurci(jeu.photos, jeu.lieux, undefined, { ...TOUS, calendrier: false })], ['TOUS avec calendrier', decouperDurci(jeu.photos, jeu.lieux, undefined, TOUS, jeu.evts)]]) {
  const j = d.morceaux.filter((m) => m.sorte === 'maison' && m.journee);
  console.log(`${nom} : ${j.length} dossiers « journée » à la maison →`, j.map((m) => `${m.du}${m.du !== m.au ? '→' + m.au.slice(5) : ''} (${m.photos.length} : ${[...new Set(m.photos.map((p) => vrai.get(p.id).genre))].join('+')})`).join(' | '));
}
