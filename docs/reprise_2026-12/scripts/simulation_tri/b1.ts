// Vérifie : une photo que le navigateur ne décode pas reste « à analyser » pour toujours.
import { Analyses } from '/home/tony/photo-album-assistant/app/src/navigateur/analyses.ts';
const etat = { lire: async () => undefined, ecrire: async () => undefined } as never;
const a = new Analyses(etat);
const f = (id: string) => ({ id, nom: id, dossier: 'racine', categorie: 'photo', statut: 'archive', taille: 1000, modifie: 1 }) as never;
const fichiers = [f('ok.jpg'), f('IMG_0001.HEIC')];
const groupe = { taille: 1, indicateurs: async (b: { name: string }) => { if (b.name.endsWith('.HEIC')) throw new Error('InvalidStateError : The source image could not be decoded.'); return { phash: '0'.repeat(16), nettete: 100 }; } } as never;
const r = await a.analyser(fichiers, groupe, async (x: { id: string }) => ({ name: x.id }) as never, () => undefined, () => false);
console.log('résultat', r, '→ encore à analyser après coup :', a.manquantes(fichiers).map((x: { id: string }) => x.id));
const r2 = await a.analyser(fichiers, groupe, async (x: { id: string }) => ({ name: x.id }) as never, () => undefined, () => false);
console.log('second passage', r2, '→', a.manquantes(fichiers).length, 'toujours manquante(s)');
