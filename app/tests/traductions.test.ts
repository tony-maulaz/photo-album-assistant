// Chaque texte marqué pour la traduction (src/lib/langue.ts) a sa traduction
// anglaise, avec les mêmes valeurs {0}, {1}… ; une même phrase n'est pas
// traduite de deux façons.

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { parseAst } from 'vite';
import { describe, expect, it } from 'vitest';
import { cleTexte, definirLangue, t } from '../src/lib/langue';
import { EN, PARTIES } from '../src/traductions/en';

const SRC = join(__dirname, '..', 'src');
/** La page d'essais de la phase 0 reste en français. */
const EXCLUS = [join(SRC, 'proto'), join(SRC, 'traductions')];

function fichiers(dossier: string): string[] {
  return readdirSync(dossier).flatMap((nom) => {
    const chemin = join(dossier, nom);
    if (EXCLUS.includes(chemin)) return [];
    if (statSync(chemin).isDirectory()) return fichiers(chemin);
    return /\.tsx?$/.test(nom) && !nom.endsWith('.d.ts') ? [chemin] : [];
  });
}

type Noeud = { type: string; [cle: string]: unknown };

/** Texte d'un argument qui est une chaîne littérale (ou un gabarit sans valeur), sinon `null`. */
function litteral(n: Noeud | undefined): string | null {
  if (n?.type === 'Literal' && typeof n.value === 'string') return n.value;
  const quasis = n?.type === 'TemplateLiteral' ? (n.quasis as { value: { cooked: string } }[]) : null;
  return quasis?.length === 1 ? quasis[0].value.cooked : null;
}

/** Textes marqués d'un fichier source : t`…`, t('…'), aTraduire('…'), pluriel(n, '…', '…'). */
export function textesMarques(src: string): string[] {
  const textes: string[] = [];
  const nom = (n: unknown) => ((n as Noeud).type === 'Identifier' ? ((n as Noeud).name as string) : null);
  const visiter = (n: unknown): void => {
    if (Array.isArray(n)) return n.forEach(visiter);
    if (!n || typeof n !== 'object') return;
    const x = n as Noeud;
    if (x.type === 'TaggedTemplateExpression' && nom(x.tag) === 't') {
      textes.push(cleTexte(((x.quasi as Noeud).quasis as { value: { cooked: string } }[]).map((q) => q.value.cooked)));
    } else if (x.type === 'CallExpression') {
      const args = x.arguments as Noeud[];
      const f = nom(x.callee);
      if (f === 't' || f === 'aTraduire') {
        const texte = litteral(args[0]);
        if (texte !== null) textes.push(texte);
      } else if (f === 'pluriel') {
        const un = litteral(args[1]);
        if (un !== null) textes.push(un, args[2] ? (litteral(args[2]) ?? '') : `${un}s`);
      }
    }
    for (const [cle, v] of Object.entries(x)) if (cle !== 'parent' && v && typeof v === 'object') visiter(v);
  };
  visiter(parseAst(src, { lang: 'tsx' }));
  return textes.filter(Boolean);
}

/** Formes données à `pluriel(n, '…', '…')` dans un fichier source (le pluriel par défaut ajoute un « s » au bout). */
function formesPluriel(src: string): string[] {
  const formes: string[] = [];
  const visiter = (n: unknown): void => {
    if (Array.isArray(n)) return n.forEach(visiter);
    if (!n || typeof n !== 'object') return;
    const x = n as Noeud;
    if (x.type === 'CallExpression' && (x.callee as Noeud).type === 'Identifier' && (x.callee as Noeud).name === 'pluriel') {
      const args = x.arguments as Noeud[];
      for (const a of args.slice(1)) {
        const texte = litteral(a);
        if (texte !== null) formes.push(texte);
      }
    }
    for (const [cle, v] of Object.entries(x)) if (cle !== 'parent' && v && typeof v === 'object') visiter(v);
  };
  visiter(parseAst(src, { lang: 'tsx' }));
  return formes;
}

const valeurs = (texte: string) => [...texte.matchAll(/\{(\d+)\}/g)].map((m) => m[1]).sort().join(',');

describe('traductions anglaises', () => {
  const parFichier = fichiers(SRC).map((f) => ({ fichier: relative(SRC, f), textes: textesMarques(readFileSync(f, 'utf8')) }));

  it('lit les textes marqués', () => {
    // Les commentaires sont ignorés : t`Pas ici`.
    expect(textesMarques("// t`Pas ici`\nt`Valider`; x = t`${a} photos sur ${b}`; t('Un'); pluriel(f(a, b), 'photo floue'); pluriel(n, 'lieu', 'lieux'); aTraduire('Deux'); y = /['\"]/")).toEqual([
      'Valider',
      '{0} photos sur {1}',
      'Un',
      'photo floue',
      'photo floues',
      'lieu',
      'lieux',
      'Deux',
    ]);
  });

  it('chaque texte marqué a sa traduction', () => {
    const manquants = parFichier.flatMap(({ fichier, textes }) => textes.filter((x) => !(x in EN)).map((x) => `${fichier} : ${x}`));
    expect([...new Set(manquants)]).toEqual([]);
  });

  it('chaque traduction sert encore (un texte changé ou retiré emporte la sienne)', () => {
    const marques = new Set(parFichier.flatMap(({ textes }) => textes));
    expect(Object.keys(EN).filter((cle) => !marques.has(cle))).toEqual([]);
  });

  it('chaque traduction garde les mêmes valeurs {0}, {1}…', () => {
    const fausses = Object.entries(EN).filter(([fr, en]) => valeurs(fr) !== valeurs(en));
    expect(fausses).toEqual([]);
  });

  it('un mot à deux sens porte son sens à la fin de la clé, jamais affiché (« Sortie » : l’étape ou une excursion)', () => {
    expect(EN['Sortie']).toBe('Output');
    expect(EN['Sortie||excursion']).toBe('Outing');
    try {
      definirLangue('en');
      expect([t`Sortie`, t`Sortie||excursion`, t('Sortie||excursion')]).toEqual(['Output', 'Outing', 'Outing']);
      definirLangue('fr');
      expect([t`Sortie`, t`Sortie||excursion`, t('Sortie||excursion')]).toEqual(['Sortie', 'Sortie', 'Sortie']);
    } finally {
      definirLangue('fr');
    }
  });

  it('un sens « || » : un seul, au bout de la clé (ni valeur {n} ni texte vide après), jamais dans un pluriel', () => {
    // `t` ôte tout ce qui suit « || » : une valeur ou un texte placés après disparaîtraient en silence ; le pluriel
    // par défaut ajouterait son « s » au sens (« sortie||excursions »), et le français perdrait le sien.
    const fautes = parFichier.flatMap(({ fichier, textes }) =>
      textes
        .filter((x) => x.includes('||'))
        .filter((x) => {
          const parties = x.split('||');
          return parties.length !== 2 || !parties[0] || !/^[a-zà-ÿ ]+$/i.test(parties[1]);
        })
        .map((x) => `${fichier} : ${x}`),
    );
    const pluriels = fichiers(SRC).flatMap((f) =>
      formesPluriel(readFileSync(f, 'utf8'))
        .filter((x) => x.includes('||'))
        .map((x) => `${relative(SRC, f)} : pluriel « ${x} »`),
    );
    expect([...fautes, ...pluriels]).toEqual([]);
    // Le contrôle lui-même : une clé fautive est bien vue.
    expect(formesPluriel("pluriel(n, 'sortie||excursion')")).toEqual(['sortie||excursion']);
    expect(textesMarques('t`Sortie||excursion ${x}`')[0].split('||')[1]).toBe('excursion {0}');
  });

  it('une même phrase n’est pas traduite de deux façons', () => {
    const vues = new Map<string, string>();
    const conflits: string[] = [];
    for (const [partie, table] of Object.entries(PARTIES)) {
      for (const [fr, en] of Object.entries(table)) {
        const deja = vues.get(fr);
        if (deja !== undefined && deja !== en) conflits.push(`${partie} : « ${fr} » → « ${en} » / « ${deja} »`);
        vues.set(fr, en);
      }
    }
    expect(conflits).toEqual([]);
  });
});
