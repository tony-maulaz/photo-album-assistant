import { describe, expect, it } from 'vitest';
import type { LieuConnu } from '../src/lib/config';
import type { EvenementCalendrier } from '../src/lib/ics';
import { etapeLongue, resultatPropose } from '../src/lib/resultatTri';
import { Historique, planVide, RACINE, versJson, type FichierPlan, type Plan } from '../src/lib/plan';
import {
  appliquerTri,
  arborescence,
  AUCUNE_REGLE,
  cleVoyage,
  dateDeNom,
  decoupeVoyage,
  decouper,
  distanceM,
  dossierFait,
  dossiersFaits,
  estDossierMois,
  grouper,
  moisDeNom,
  nomDescriptif,
  nomDossierLibre,
  nomDominant,
  OPTIONS_TRI_DEFAUT,
  optionsDuProjet,
  pointsANommer,
  rattacher,
  REGLES_TRI,
  sansDate,
  type OptionsTri,
  type PhotoTri,
} from '../src/lib/tri';

/** Degrés de latitude pour une distance en km (rayon terrestre du script). */
const km = (d: number) => d / ((6371.0088 * Math.PI) / 180);
const O = (o: Partial<OptionsTri> = {}): OptionsTri => ({ ...OPTIONS_TRI_DEFAUT, ...o });
/** Réglages du regroupement GPS (lieux fréquents). */
const G = (rayonKm = 2, lieuxConnus = true) => ({ rayonKm, lieuxConnus });

function lieu(id: string, lat: number, lon: number, rayon_m: number, extra: Partial<LieuConnu> = {}): LieuConnu {
  return { id, nom: id, lat, lon, rayon_m, domicile: false, un_seul_dossier: false, notes: '', ...extra };
}

let n = 0;
function photo(date: string | undefined, lat?: number, lon?: number, nom = `IMG_${String(++n).padStart(4, '0')}.jpg`): PhotoTri {
  return { id: `p${n}_${nom}`, nom, date, ...(lat !== undefined && lon !== undefined ? { gps: { lat, lon } } : {}) };
}

const chemins = (d: ReturnType<typeof arborescence>) => Object.fromEntries(d.map((x) => [x.chemin.join('/'), x.photos.length]));

describe('briques du script 01', () => {
  it('distance haversine', () => {
    expect(distanceM(46.5, 6.6, 46.5 + km(1.5), 6.6)).toBeCloseTo(1500, 3);
  });

  it('nom descriptif d’un fichier nommé à la main', () => {
    expect(nomDescriptif('Anniversaire Lea.jpg')).toBe('Anniversaire_Lea');
    expect(nomDescriptif('Anniversaire Lea (2).jpg')).toBe('Anniversaire_Lea');
    expect(nomDescriptif('Fête des vendanges-3.jpg')).toBe('Fete_des_vendanges');
    expect(nomDescriptif('IMG_2043.jpg')).toBeNull();
    expect(nomDescriptif('20250927_103937.jpg')).toBeNull();
    expect(nomDescriptif('PXL_20250704_123456.jpg')).toBeNull();
    expect(nomDescriptif('Screenshot_20250704-123456.png')).toBeNull();
    expect(nomDescriptif('abc.jpg')).toBeNull();
    // Fichiers de messagerie : « VID-…-WA0011 » donnait son nom à un dossier (essai sur de vraies photos, 11.12.2026).
    expect(nomDescriptif('VID-20251220-WA0011.jpg')).toBeNull();
    expect(nomDescriptif('VID-20251220-WA0011(1)(1).jpg')).toBeNull();
    expect(nomDescriptif('FB_IMG_1736012345678.jpg')).toBeNull();
    expect(nomDescriptif('Souvenir-WA0003.jpg')).toBeNull();
  });

  it('nom dominant : le plus fréquent, puis le plus long', () => {
    expect(nomDominant(['Anniversaire Lea.jpg', 'Anniversaire Lea (1).jpg', 'IMG_2043.jpg', 'Gateau.jpg'])).toBe('Anniversaire_Lea');
    expect(nomDominant(['Plage.jpg', 'Plage de Nice.jpg'])).toBe('Plage_de_Nice');
    expect(nomDominant(['IMG_1.jpg'])).toBeNull();
    // La date d'un fichier déjà nommé ne compte pas : deux jours au même lieu
    // font un seul nom, qui l'emporte sur un nom isolé plus long.
    expect(nomDominant(['Ville_A_27.07.25.jpg', 'Ville_A_02.08.25.jpg', 'Arrivee_Ville_A.jpg'])).toBe('Ville_A');
    // La date se retire avant les points : plus de « Ville_B_25 ».
    expect(nomDescriptif('Ville_B_25-26.07.25_3.jpg')).toBe('Ville_B');
    expect(nomDescriptif('Jardin_11.07.25.jpg')).toBe('Jardin');
  });

  it('retire une date en fin de description', () => {
    expect(sansDate('Fete_Village_A_09.06.25')).toBe('Fete_Village_A');
    expect(sansDate('Q_permisL_05.2025')).toBe('Q_permisL');
    expect(sansDate('Jardin_11.07.25')).toBe('Jardin');
    expect(sansDate('Venise_27-29.06.25')).toBe('Venise');
    expect(sansDate('Sortie_2025-06-09')).toBe('Sortie');
  });

  it('date des noms de dossiers comme ceux de la famille (JJ.MM.AA)', () => {
    expect(dateDeNom('2025-11-22')).toBe('22.11.25');
    expect(dateDeNom('2025-06-27', '2025-06-29')).toBe('27-29.06.25');
    expect(dateDeNom('2025-06-28', '2025-07-02')).toBe('28.06-02.07.25');
    expect(dateDeNom('2025-12-28', '2026-01-02')).toBe('28.12.25-02.01.26');
    expect(moisDeNom('2025-11')).toBe('11.25');
    // Le point d'une date n'est pas une extension : « Lausanne_12.01.26_2 », pas « Lausanne_12.01_2.26 ».
    expect(nomDossierLibre('Lausanne_12.01.26', new Set(['lausanne_12.01.26']))).toBe('Lausanne_12.01.26_2');
    expect(nomDossierLibre('Lausanne_12.01.26', new Set())).toBe('Lausanne_12.01.26');
  });

  it('dossiers de mois', () => {
    expect(estDossierMois('01_janvier')).toBe(true);
    expect(estDossierMois('2025-08 Août')).toBe(true);
    expect(estDossierMois('03 March')).toBe(true);
    expect(estDossierMois('Vacances')).toBe(false);
    expect(estDossierMois('Vacances', ['vacances'])).toBe(true);
  });

  it('images tirées d’une vidéo par le téléphone : nom d’appareil, pas un nom parlant (D87)', () => {
    expect(nomDescriptif('VideoCapture_20250712-181512.jpg')).toBeNull();
  });
});

describe('regroupement GPS (lieux fréquents)', () => {
  it('DBSCAN en chaîne : A–B–C à 1,5 km forment un seul groupe à 2 km, trois à 1 km', () => {
    const ps = [photo('2026-01-01T10:00:00', 46.5, 6.6), photo('2026-01-01T11:00:00', 46.5 + km(1.5), 6.6), photo('2026-01-01T12:00:00', 46.5 + km(3), 6.6)];
    const g = grouper(ps, [], G());
    expect(g.groupes).toHaveLength(1);
    expect(g.groupes[0].lat).toBeCloseTo(46.5 + km(1.5), 6);
    expect(grouper(ps, [], G(1)).groupes).toHaveLength(3);
  });

  it('5000 photos regroupées en moins d’une seconde (grille, pas de comparaison de toutes les paires)', () => {
    let graine = 1;
    const hasard = () => ((graine = (graine * 16807) % 2147483647) / 2147483647);
    const ps = Array.from({ length: 5000 }, (_, i) => photo(`2026-01-${String(1 + (i % 28)).padStart(2, '0')}T10:00:00`, 46 + hasard() * 0.5, 6.5 + hasard() * 0.7));
    const debut = performance.now();
    const g = grouper(ps, [], G());
    expect(performance.now() - debut).toBeLessThan(1000);
    expect(g.groupeDe.size).toBe(5000);
  });

  it('lieu connu le plus proche, et domicile explicite (D19)', () => {
    const gp = lieu('Grands_Parents', 46.5, 6.6, 500);
    const maison = lieu('Maison', 46.5 + km(0.3), 6.6, 500, { domicile: true });
    const ps = [photo('2026-01-01', 46.5 + km(0.25), 6.6), photo('2026-01-01', 46.5 + km(0.05), 6.6), photo('2026-01-01', 47, 7)];
    const g = grouper(ps, [gp, maison], G());
    expect(ps.map((p) => g.lieuDe.get(p.id)?.id ?? null)).toEqual(['Maison', 'Grands_Parents', null]);
    expect(g.domicile?.id).toBe('Maison');
    expect(grouper(ps, [gp, maison], G(2, false)).lieuDe.size).toBe(0);
  });
});

// Géographie inventée : la maison, un parc à 10 km au nord, un lac à 20 km au sud, une route à 30 km ; au loin, Rome, Orvieto, Florence, Venise.
const MAISON = lieu('Maison', 45, 5, 300, { domicile: true });
const PARC = { lat: 45 + km(10), lon: 5 };
const LAC = { lat: 45 - km(20), lon: 5 };
const ROUTE = { lat: 45 + km(30), lon: 5 };
const ROME = { lat: 41.9028, lon: 12.4964 };
const ORVIETO = { lat: 42.718, lon: 12.1107 };
const FLORENCE = { lat: 43.7696, lon: 11.2558 };
const VENISE = { lat: 45.4408, lon: 12.3155 };
const VILLES: [string, { lat: number; lon: number }][] = [
  ['Parc', PARC],
  ['Lac', LAC],
  ['Route', ROUTE],
  ['Rome', ROME],
  ['Orvieto', ORVIETO],
  ['Florence', FLORENCE],
  ['Venise', VENISE],
];
/** Géocodage simulé : la ville à moins de 15 km. */
const nomDe = (lat: number, lon: number) => VILLES.find(([, v]) => distanceM(lat, lon, v.lat, v.lon) < 15_000)?.[0] ?? null;
const a = (date: string, p?: { lat: number; lon: number }, nom?: string) => photo(date, p?.lat, p?.lon, nom);
const chez = (date: string, nom?: string) => photo(date, MAISON.lat, MAISON.lon, nom);
/** La mécanique de base (D103), règles de décembre 2026 éteintes : elles ont leurs propres tests plus bas. */
const base = (ps: PhotoTri[], lieux: LieuConnu[], o: OptionsTri = O()) => decouper(ps, lieux, o, [], AUCUNE_REGLE);
const sortes = (ps: PhotoTri[], lieux: LieuConnu[] = [MAISON], o: OptionsTri = O()) => base(ps, lieux, o).morceaux.map((m) => `${m.sorte}:${m.photos.length}`);
const arbre = (ps: PhotoTri[], lieux: LieuConnu[] = [MAISON], o: OptionsTri = O(), evts: EvenementCalendrier[] = []) => arborescence(base(ps, lieux, o), nomDe, o, evts);

describe('découpage chronologique (D103)', () => {
  it('un moment s’arrête après 3 h sans photo : deux endroits à 3 h 30 d’écart font deux sorties', () => {
    expect(sortes([a('2026-03-14T10:00:00', PARC), a('2026-03-14T12:30:00', LAC)])).toEqual(['sortie:2']);
    expect(sortes([a('2026-03-14T10:00:00', PARC), a('2026-03-14T13:30:00', LAC)])).toEqual(['sortie:1', 'sortie:1']);
  });

  it('un moment s’arrête au passage de la maison au dehors, même sans trou', () => {
    const ps = [chez('2026-03-14T10:00:00'), a('2026-03-14T10:30:00', PARC), chez('2026-03-14T11:00:00')];
    expect(sortes(ps)).toEqual(['maison:2', 'sortie:1']);
  });

  it('voyage : loin de la maison sur deux jours sans y revenir ; les photos sur la route en font partie', () => {
    const ps = [
      chez('2026-03-14T08:00:00'),
      a('2026-03-14T14:00:00', ROME),
      a('2026-03-14T15:00:00', ROME),
      a('2026-03-14T16:00:00', ROME),
      a('2026-03-14T20:00:00', ROUTE),
      a('2026-03-15T10:00:00', ROME),
      a('2026-03-15T11:00:00', ROME),
      chez('2026-03-16T09:00:00'),
    ];
    const d = base(ps, [MAISON]);
    expect(d.morceaux.map((m) => `${m.sorte}:${m.photos.length}`)).toEqual(['maison:2', 'voyage:6']);
    expect(d.morceaux[1]).toMatchObject({ du: '2026-03-14', au: '2026-03-15' });
    // Plus loin que la distance réglée seulement : à 1000 km, ce ne sont que des sorties.
    expect(sortes(ps, [MAISON], O({ distanceVoyageKm: 1000 }))).not.toContain('voyage:6');
  });

  it('pas de voyage avec une photo à la maison entre deux journées au loin, ni sur une seule journée', () => {
    const rentre = [a('2026-03-14T14:00:00', ROME), chez('2026-03-14T23:00:00'), a('2026-03-15T10:00:00', ROME)];
    expect(sortes(rentre)).toEqual(['sortie:1', 'maison:1', 'sortie:1']);
    const journee = [a('2026-03-14T10:00:00', ROME), a('2026-03-14T18:00:00', ROME)];
    expect(sortes(journee)).toEqual(['sortie:2']);
  });

  it('étapes par lieu : un petit arrêt rejoint l’étape la plus proche dans le temps', () => {
    const ps = [
      ...[14, 15, 16].map((h) => a(`2026-03-14T${h}:00:00`, ROME)),
      a('2026-03-15T09:00:00', ORVIETO),
      ...[14, 15, 16].map((h) => a(`2026-03-15T${h}:00:00`, FLORENCE)),
    ];
    const [voyage] = base(ps, [MAISON]).morceaux;
    expect(voyage.sorte).toBe('voyage');
    expect(voyage.etapes!.map((e) => e.photos.length)).toEqual([3, 4]);
    // Nommé d'après sa plus grande étape ; un sous-dossier par étape.
    expect(chemins(arbre(ps))).toEqual({ 'Voyage_Florence_14-15.03.26/Rome_14.03.26': 3, 'Voyage_Florence_14-15.03.26/Florence_15.03.26': 4 });
    const etape = arbre(ps)[0];
    expect(etape).toMatchObject({ sorte: 'voyage', info: { origine: 'etape', lieu: 'Rome' }, infoParent: { origine: 'voyage', lieu: 'Florence' } });
    // Sans étapes : tout dans un seul dossier.
    const seul = arbre(ps, [MAISON], O({ etapes: false }));
    expect(chemins(seul)).toEqual({ 'Voyage_Florence_14-15.03.26': 7 });
    // La période du voyage est notée sur son dossier : c'est par elle qu'on retrouve le découpage choisi pour lui.
    expect(seul[0].info).toEqual({ origine: 'voyage', lieu: 'Florence', periode: '2026-03-14|2026-03-15' });
  });

  it('une seule étape : pas de sous-dossier', () => {
    const ps = [a('2026-03-14T14:00:00', ROME), a('2026-03-15T10:00:00', ROME)];
    expect(chemins(arbre(ps))).toEqual({ 'Voyage_Rome_14-15.03.26': 2 });
  });

  it('le même endroit le lendemain, sans retour à la maison, reste la même sortie', () => {
    const ps = [a('2026-03-14T10:00:00', LAC), a('2026-03-15T10:00:00', LAC)];
    expect(chemins(arbre(ps))).toEqual({ 'Lac_14-15.03.26': 2 });
    const rentre = [a('2026-03-14T10:00:00', LAC), chez('2026-03-14T20:00:00'), a('2026-03-15T10:00:00', LAC)];
    expect(Object.keys(chemins(arbre(rentre)))).toEqual(['Lac_14.03.26', 'Maison/03.26', 'Lac_15.03.26']);
  });

  it('la maison par mois ; une journée d’au moins 10 photos à part, réunie avec la suivante (Noël)', () => {
    const ps = [
      chez('2025-12-01T10:00:00'),
      chez('2025-12-10T10:00:00'),
      ...Array.from({ length: 10 }, (_, i) => chez(`2025-12-24T${String(8 + i).padStart(2, '0')}:00:00`)),
      ...Array.from({ length: 12 }, (_, i) => chez(`2025-12-25T${String(8 + i).padStart(2, '0')}:00:00`)),
      chez('2025-12-28T10:00:00'),
      chez('2026-01-03T10:00:00'),
    ];
    const d = arbre(ps);
    expect(chemins(d)).toEqual({ 'Maison/12.25': 3, 'Maison/24-25.12.25': 22, 'Maison/01.26': 1 });
    expect(d[0]).toMatchObject({ sorte: 'maison', info: { origine: 'lieu_connu', lieu: 'Maison' }, infoParent: { origine: 'lieu_connu', lieu: 'Maison' } });
    // Une journée chargée nommée à la main garde son nom devant la date.
    const anniv = Array.from({ length: 10 }, (_, i) => chez(`2025-11-08T${String(8 + i).padStart(2, '0')}:00:00`, `Anniversaire Lea (${i}).jpg`));
    expect(Object.keys(chemins(arbre(anniv)))).toEqual(['Maison/Anniversaire_Lea_08.11.25']);
    // Le domicile « un seul dossier » : tout à plat.
    expect(chemins(arbre(ps, [{ ...MAISON, un_seul_dossier: true }]))).toEqual({ Maison: 26 });
  });

  it('la maison par semaine (D104) : du lundi au dimanche, nommée par les jours de ses photos', () => {
    // Mardi 2, jeudi 4 et lundi 8 décembre 2025.
    const ps = [chez('2025-12-02T10:00:00'), chez('2025-12-04T10:00:00'), chez('2025-12-08T10:00:00')];
    expect(chemins(arbre(ps, [MAISON], O({ maison: 'semaine' })))).toEqual({ 'Maison/02-04.12.25': 2, 'Maison/08.12.25': 1 });
    expect(chemins(arbre(ps))).toEqual({ 'Maison/12.25': 3 });
  });

  it('distance de la maison et nom provisoire, pour l’écran (D104)', () => {
    const ps = [
      a('2026-03-10T10:00:00', PARC),
      ...[14, 15, 16].map((h) => a(`2026-03-14T${h}:00:00`, ROME)),
      ...[14, 15, 16, 17].map((h) => a(`2026-03-15T${h}:00:00`, FLORENCE)),
    ];
    const kmDe = (l: { lat: number; lon: number }) => Math.round(distanceM(l.lat, l.lon, MAISON.lat, MAISON.lon) / 1000);
    const [parc, rome, florence] = arbre(ps);
    expect([parc.km, rome.km, florence.km]).toEqual([kmDe(PARC), kmDe(ROME), kmDe(FLORENCE)]);
    // Un voyage d'un seul dossier : la distance de sa plus lointaine étape.
    expect(arbre(ps, [MAISON], O({ etapes: false }))[1].km).toBe(Math.max(kmDe(ROME), kmDe(FLORENCE)));
    expect(arbre(ps).some((x) => x.nomProvisoire)).toBe(false);
    // Hors ligne : « Lieu_01 »… est signalé provisoire.
    const sans = arborescence(base(ps, [MAISON]), () => null);
    expect(sans.map((x) => !!x.nomProvisoire)).toEqual([true, true, true]);
  });

  it('une photo sans GPS rejoint le moment voisin du même jour ; seule ce jour-là, elle fait une sortie sans lieu', () => {
    const ps = [a('2026-03-14T10:00:00', PARC), a('2026-03-14T14:30:00'), a('2026-03-20T10:00:00')];
    expect(chemins(arbre(ps))).toEqual({ 'Parc_14.03.26': 2, 'Sans_lieu_20.03.26': 1 });
    expect(arbre(ps)[1]).toMatchObject({ sorte: 'sans_lieu', info: { origine: 'sans_lieu' } });
    // À la maison, une photo sans GPS reste à la maison.
    expect(chemins(arbre([chez('2026-03-14T10:00:00'), a('2026-03-14T15:00:00')]))).toEqual({ 'Maison/03.26': 2 });
  });

  it('sans domicile : ni maison ni voyage, tout en sorties', () => {
    const ps = [chez('2026-03-14T10:00:00'), a('2026-03-15T14:00:00', ROME), a('2026-03-16T10:00:00', ROME)];
    expect(sortes(ps, [])).toEqual(['sortie:1', 'sortie:2']);
    expect(sortes(ps, [MAISON], O({ lieuxConnus: false }))).toEqual(['sortie:1', 'sortie:2']);
  });

  it('un lieu connu autre que le domicile nomme la sortie ; « un seul dossier » réunit toutes les visites', () => {
    const club = lieu('Club', LAC.lat, LAC.lon, 500);
    const ps = [a('2026-03-14T10:00:00', LAC), a('2026-04-18T10:00:00', LAC)];
    expect(Object.keys(chemins(arbre(ps, [MAISON, club])))).toEqual(['Club_14.03.26', 'Club_18.04.26']);
    // Un lieu connu n'est pas demandé à OpenStreetMap.
    expect(pointsANommer(base(ps, [MAISON, club]))).toEqual([]);
    const d = arbre(ps, [MAISON, { ...club, un_seul_dossier: true }]);
    expect(chemins(d)).toEqual({ Club: 2 });
    expect(d[0]).toMatchObject({ du: '2026-03-14', au: '2026-04-18', info: { origine: 'lieu_connu', lieu: 'Club' } });
  });

  it('noms : nom donné à la main, sans répéter le lieu ; lieu sans nom ; noms uniques', () => {
    const fete = [a('2026-03-14T10:00:00', PARC, 'Fete de Lea.jpg'), a('2026-03-14T11:00:00', PARC, 'Fete de Lea (2).jpg')];
    expect(Object.keys(chemins(arbre(fete)))).toEqual(['Fete_de_Lea_Parc_14.03.26']);
    expect(Object.keys(chemins(arbre(fete, [MAISON], O({ nomsFichiers: false }))))).toEqual(['Parc_14.03.26']);
    const parc = [a('2026-03-14T10:00:00', PARC, 'Parc du chateau.jpg')];
    expect(Object.keys(chemins(arbre(parc)))).toEqual(['Parc_du_chateau_14.03.26']);
    // Le même nom le même jour (deux endroits que le géocodage nomme pareil) : _b.
    const memes = arborescence(base([a('2026-03-14T08:00:00', PARC), a('2026-03-14T18:00:00', LAC)], [MAISON]), () => 'Lyon');
    expect(memes.map((x) => x.chemin.join('/'))).toEqual(['Lyon_14.03.26', 'Lyon_14.03.26_b']);
    // Pas de nom (hors ligne) : Lieu_01, Lieu_02, un par endroit.
    const sans = arborescence(base([a('2026-03-14T08:00:00', PARC), a('2026-03-14T18:00:00', LAC), a('2026-03-20T08:00:00', PARC)], [MAISON]), () => null);
    expect(sans.map((x) => x.chemin.join('/'))).toEqual(['Lieu_01_14.03.26', 'Lieu_02_14.03.26', 'Lieu_01_20.03.26']);
  });

  it('l’événement du calendrier pendant lequel la moitié des photos ont été prises se montre, sans rien découper', () => {
    const evt = (titre: string, debut: string, fin: string, extra: Partial<EvenementCalendrier> = {}): EvenementCalendrier => ({ titre, debut, fin, journee: true, recurrent: false, ...extra });
    const ps = [a('2026-03-14T10:00:00', LAC), a('2026-03-15T10:00:00', LAC)];
    expect(arbre(ps, [MAISON], O(), [evt('Week-end au lac', '2026-03-14', '2026-03-15')])[0].evenement).toBe('Week-end au lac');
    expect(arbre(ps, [MAISON], O(), [evt('Sortie', '2026-03-15', '2026-03-15')])[0].evenement).toBe('Sortie');
    expect(arbre(ps, [MAISON], O(), [evt('Cours', '2026-03-14', '2026-03-15', { recurrent: true })])[0].evenement).toBeUndefined();
    expect(chemins(arbre(ps, [MAISON], O(), [evt('Week-end au lac', '2026-03-14', '2026-03-15')]))).toEqual(chemins(arbre(ps)));
  });

  it('points à nommer : sorties, étapes (ou la plus grande seulement), sans doublon', () => {
    const ps = [
      a('2026-03-10T10:00:00', PARC),
      a('2026-03-10T11:00:00', PARC),
      ...[14, 15, 16].map((h) => a(`2026-03-14T${h}:00:00`, ROME)),
      ...[14, 15, 16, 17].map((h) => a(`2026-03-15T${h}:00:00`, FLORENCE)),
    ];
    const d = base(ps, [MAISON]);
    const noms = (o: OptionsTri) => pointsANommer(d, o).map((p) => nomDe(p.lat, p.lon));
    expect(noms(O())).toEqual(['Parc', 'Rome', 'Florence']);
    expect(noms(O({ etapes: false }))).toEqual(['Parc', 'Florence']);
  });

  it('une année de photos découpée et nommée en moins d’une demi-seconde', () => {
    let graine = 7;
    const hasard = () => ((graine = (graine * 16807) % 2147483647) / 2147483647);
    const ps: PhotoTri[] = [];
    for (let j = 0; j < 365; j++) {
      const jour = new Date(Date.UTC(2025, 0, 1) + j * 86_400_000).toISOString().slice(0, 10);
      const ou = hasard() < 0.7 ? MAISON : hasard() < 0.5 ? PARC : ROME;
      for (let k = 0; k < 10; k++) ps.push(a(`${jour}T${String(8 + k).padStart(2, '0')}:00:00`, { lat: ou.lat + hasard() * 0.001, lon: ou.lon }));
    }
    const debut = performance.now();
    const d = base(ps, [MAISON]);
    arborescence(d, nomDe);
    expect(performance.now() - debut).toBeLessThan(500);
    expect(d.morceaux.reduce((s, m) => s + m.photos.length, 0)).toBe(ps.length);
  });
});

describe('règles mesurées sur de vraies années (décembre 2026)', () => {
  const PRES = { lat: 45 + km(1), lon: 5 };
  const VOISIN = { lat: 45 + km(12), lon: 5 };
  const LOIN = { lat: 45 + km(80), lon: 5 };
  const avec = (p: PhotoTri, appareil: string): PhotoTri => ({ ...p, appareil });
  const evt = (titre: string, debut: string, fin: string, journee = false): EvenementCalendrier => ({ titre, debut, fin, journee, recurrent: false });
  const regles = (ps: PhotoTri[], evts: EvenementCalendrier[] = []) => decouper(ps, [MAISON], O(), evts).morceaux.map((m) => `${m.sorte}:${m.photos.length}`);
  const sans = (ps: PhotoTri[]) => base(ps, [MAISON]).morceaux.map((m) => `${m.sorte}:${m.photos.length}`);
  const trois = (jour: string, heure: number, ou: { lat: number; lon: number }) => [0, 1, 2].map((i) => a(`${jour}T${heure}:${i}0:00`, ou));

  it('par défaut, toutes les règles sont allumées', () => {
    const ps = [chez('2026-03-14T08:00:00'), a('2026-03-14T14:00:00', PARC), chez('2026-03-14T20:00:00')];
    expect(decouper(ps, [MAISON])).toEqual(decouper(ps, [MAISON], O(), [], REGLES_TRI));
    expect(Object.values(REGLES_TRI).every(Boolean)).toBe(true);
    expect(Object.values(AUCUNE_REGLE).some(Boolean)).toBe(false);
  });

  it('une sortie de moins de 3 photos va au quotidien ; à 3 photos, elle reste une sortie', () => {
    const deux = [chez('2026-03-14T08:00:00'), a('2026-03-14T14:00:00', PARC), a('2026-03-14T14:10:00', PARC), chez('2026-03-14T20:00:00')];
    expect(sans(deux)).toEqual(['maison:2', 'sortie:2']);
    expect(regles(deux)).toEqual(['maison:4']);
    expect(regles([chez('2026-03-14T08:00:00'), ...trois('2026-03-14', 14, PARC), chez('2026-03-14T20:00:00')])).toEqual(['maison:2', 'sortie:3']);
  });

  it('une sortie de moins de 5 photos à moins de 2 km de la maison va au quotidien', () => {
    const quatre = [chez('2026-03-14T08:00:00'), ...[0, 1, 2, 3].map((i) => a(`2026-03-14T14:0${i}:00`, PRES))];
    expect(sans(quatre)).toEqual(['maison:1', 'sortie:4']);
    expect(regles(quatre)).toEqual(['maison:5']);
    expect(regles([chez('2026-03-14T08:00:00'), ...[0, 1, 2, 3, 4].map((i) => a(`2026-03-14T14:0${i}:00`, PRES))])).toEqual(['maison:1', 'sortie:5']);
  });

  it('une photo sans GPS suit la photo située la plus proche dans le temps, pas seulement la précédente', () => {
    const ps = [chez('2026-03-14T13:00:00'), a('2026-03-14T13:50:00'), ...trois('2026-03-14', 14, PARC)];
    expect(sans(ps)).toEqual(['maison:2', 'sortie:3']);
    expect(regles(ps)).toEqual(['maison:1', 'sortie:4']);
  });

  it('deux appareils : une photo prise à la maison par un autre téléphone ne coupe pas la sortie', () => {
    const ps = [avec(a('2026-03-14T10:00:00', PARC), 'A'), avec(a('2026-03-14T10:10:00', PARC), 'A'), avec(chez('2026-03-14T10:40:00'), 'B'), avec(a('2026-03-14T11:00:00', PARC), 'A'), avec(a('2026-03-14T11:10:00', PARC), 'A')];
    expect(sans(ps)).toEqual(['sortie:2', 'maison:1', 'sortie:2']);
    expect(regles(ps)).toEqual(['sortie:4', 'maison:1']);
    // Le même endroit retrouvé en moins de 3 h reste la même sortie, quel que soit l'appareil.
    expect(regles(ps.map((p) => avec(p, 'A')))).toEqual(['sortie:4', 'maison:1']);
    // L'après-midi : avec l'autre téléphone resté à la maison, toujours une sortie ; avec le même, on est rentré (deux séries de 2 photos, au quotidien).
    const tard = [...ps.slice(0, 3), avec(a('2026-03-14T14:30:00', PARC), 'A'), avec(a('2026-03-14T14:40:00', PARC), 'A')];
    expect(regles(tard)).toEqual(['sortie:4', 'maison:1']);
    expect(regles(tard.map((p) => avec(p, 'A')))).toEqual(['maison:5']);
  });

  it('départ de voyage : le concert du soir près de la maison n’est pas la première étape du voyage', () => {
    const ps = [...trois('2026-03-13', 20, PARC), a('2026-03-13T22:30:00', LOIN), ...[0, 1, 2].map((i) => a(`2026-03-14T1${i}:00:00`, ROME)), ...[0, 1, 2].map((i) => a(`2026-03-15T1${i}:00:00`, ROME)), chez('2026-03-16T09:00:00')];
    expect(sans(ps)).toEqual(['voyage:10', 'maison:1']);
    expect(regles(ps)).toEqual(['sortie:3', 'voyage:7', 'maison:1']);
  });

  it('un voyage continue malgré des jours sans photo, si l’on retrouve le même endroit', () => {
    const ps = [...[0, 1, 2].map((i) => a(`2026-03-14T1${i}:00:00`, ROME)), ...[0, 1, 2].map((i) => a(`2026-03-17T1${i}:00:00`, ROME)), chez('2026-03-19T09:00:00')];
    expect(sans(ps)).toEqual(['sortie:3', 'sortie:3', 'maison:1']);
    expect(regles(ps)).toEqual(['voyage:6', 'maison:1']);
  });

  it('un endroit où l’on revient souvent par petites séries fait un seul dossier, à nommer une fois', () => {
    const ps = [1, 8, 15, 22, 29].flatMap((j) => [a(`2026-03-${String(j).padStart(2, '0')}T17:00:00`, PARC), a(`2026-03-${String(j).padStart(2, '0')}T17:05:00`, PARC)]);
    expect(Object.keys(chemins(arborescence(base(ps, [MAISON]), nomDe)))).toHaveLength(5);
    expect(chemins(arborescence(decouper(ps, [MAISON]), nomDe))).toEqual({ Lieu_habituel_1: 10 });
    // Quatre jours seulement : pas un lieu habituel, et des séries de 2 photos vont au quotidien.
    expect(regles(ps.slice(0, 8))).toEqual(['maison:8']);
  });

  it('calendrier : deux occasions le même jour, à l’heure près, font deux sorties', () => {
    const ps = [...[0, 1, 2].map((i) => a(`2026-03-14T16:3${i}:00`, PARC)), ...[0, 1, 2].map((i) => a(`2026-03-14T19:0${i}:00`, VOISIN))];
    const cours = evt('Cours', '2026-03-14T16:00:00', '2026-03-14T18:00:00');
    const souper = evt('Souper', '2026-03-14T18:30:00', '2026-03-14T21:30:00');
    expect(regles(ps)).toEqual(['sortie:6']);
    expect(regles(ps, [cours, souper])).toEqual(['sortie:3', 'sortie:3']);
    // Une journée entière d'un seul jour couvre les deux ; un événement de trois jours (l'agenda de quelqu'un d'autre) non.
    expect(regles(ps, [cours, souper, evt('Fête du village', '2026-03-14', '2026-03-14', true)])).toEqual(['sortie:6']);
    expect(regles(ps, [cours, souper, evt('X travaille', '2026-03-13', '2026-03-15', true)])).toEqual(['sortie:3', 'sortie:3']);
    // Un seul événement à l'heure : rien ne dit que ce sont deux occasions.
    expect(regles(ps, [cours])).toEqual(['sortie:6']);
  });

  it('calendrier : une fête d’un jour à la maison a son dossier dès 4 photos', () => {
    const ps = [chez('2026-03-02T08:00:00'), chez('2026-03-20T08:00:00'), ...[0, 1, 2, 3].map((i) => chez(`2026-03-14T15:0${i}:00`))];
    expect(regles(ps)).toEqual(['maison:6']);
    const d = decouper(ps, [MAISON], O(), [evt('Anniversaire de Lea', '2026-03-14', '2026-03-14', true)]);
    expect(d.morceaux.map((m) => `${m.sorte}:${m.photos.length}${m.journee ? ':journée' : ''}`)).toEqual(['maison:2', 'maison:4:journée']);
    expect(d.journal).toEqual({ 'fêtes à la maison isolées par le calendrier': 1 });
  });
});

describe('découpage choisi voyage par voyage', () => {
  // Rome trois jours (dont un passage à Orvieto le deuxième), puis Florence deux jours.
  const voyage = [
    ...[14, 15, 16].flatMap((j) => [10, 11, 12].map((h) => a(`2026-03-${j}T${h}:00:00`, ROME))),
    ...[14, 15, 16].map((h) => a(`2026-03-15T${h + 3}:00:00`, ORVIETO)),
    ...[17, 18].flatMap((j) => [10, 11, 12].map((h) => a(`2026-03-${j}T${h}:00:00`, FLORENCE))),
    chez('2026-03-20T09:00:00'),
  ];
  const periode = cleVoyage('2026-03-14', '2026-03-18');
  const dossiers = (o: OptionsTri) => chemins(arborescence(decouper(voyage, [MAISON], o), nomDe, o));

  it('le réglage commun vaut pour tous les voyages, sauf celui qui a son propre choix', () => {
    expect(decoupeVoyage(O(), periode)).toBe('lieu');
    expect(decoupeVoyage(O({ etapes: false }), periode)).toBe('un');
    expect(decoupeVoyage(O({ etapes: false, voyages: { [periode]: 'jour' } }), periode)).toBe('jour');
    expect(decoupeVoyage(O({ voyages: { [periode]: 'jour' } }), cleVoyage('2026-07-01', '2026-07-09'))).toBe('lieu');
  });

  it('par lieu, dans un seul dossier, ou par jour : le même voyage, la même période notée sur son dossier', () => {
    expect(dossiers(O())).toEqual({ 'Voyage_Rome_14-18.03.26/Rome_14-16.03.26': 9, 'Voyage_Rome_14-18.03.26/Orvieto_15.03.26': 3, 'Voyage_Rome_14-18.03.26/Florence_17-18.03.26': 6, 'Maison/03.26': 1 });
    expect(dossiers(O({ voyages: { [periode]: 'un' } }))).toEqual({ 'Voyage_Rome_14-18.03.26': 18, 'Maison/03.26': 1 });
    // Par jour : le nom du lieu où l'on a pris le plus de photos ce jour-là (le 15 : Rome 3, Orvieto 3, le premier dans le temps).
    const parJour = O({ voyages: { [periode]: 'jour' } });
    expect(dossiers(parJour)).toEqual({
      'Voyage_Rome_14-18.03.26/Rome_14.03.26': 3,
      'Voyage_Rome_14-18.03.26/Rome_15.03.26': 6,
      'Voyage_Rome_14-18.03.26/Rome_16.03.26': 3,
      'Voyage_Rome_14-18.03.26/Florence_17.03.26': 3,
      'Voyage_Rome_14-18.03.26/Florence_18.03.26': 3,
      'Maison/03.26': 1,
    });
    for (const o of [O(), O({ voyages: { [periode]: 'un' } }), parJour]) {
      const v = arborescence(decouper(voyage, [MAISON], o), nomDe, o).filter((d) => d.sorte === 'voyage');
      expect(v.every((d) => (d.infoParent ?? d.info).periode === periode)).toBe(true);
    }
    // Aucun nom de plus à demander à OpenStreetMap pour « par jour » ; un seul pour « un dossier ».
    const d = decouper(voyage, [MAISON]);
    expect(pointsANommer(d, parJour)).toEqual(pointsANommer(d, O()));
    expect(pointsANommer(d, O({ voyages: { [periode]: 'un' } }))).toHaveLength(1);
  });

  it('les choix enregistrés du projet sont relus, les valeurs inconnues ignorées', () => {
    expect(optionsDuProjet({ voyages: { [periode]: 'jour', n_importe: 'jour', '2026-01-01|2026-01-03': 'semaine' } }).voyages).toEqual({ [periode]: 'jour' });
    expect(optionsDuProjet({ voyages: 'jour' }).voyages).toBeUndefined();
    expect(optionsDuProjet({}).voyages).toBeUndefined();
  });

  it('étape trop grosse : 4 jours et 80 photos au même endroit, l’écran suggère « par jour »', () => {
    const long = [...[1, 2, 3, 4, 5].flatMap((j) => Array.from({ length: 20 }, (_, i) => a(`2026-07-0${j}T10:${String(i).padStart(2, '0')}:00`, ROME))), chez('2026-07-08T09:00:00')];
    const fichier = new Map(long.map((p) => [p.id, { categorie: 'photo' as const, date: p.date }]));
    const lignes = (ps: PhotoTri[], o: OptionsTri = O()) => resultatPropose(arborescence(decouper(ps, [MAISON], o), nomDe, o), (id) => fichier.get(id) ?? { categorie: 'photo', date: ps.find((p) => p.id === id)?.date }).lignes;
    const [paris] = lignes(long).filter((l) => l.sorte === 'voyage');
    // Un voyage resté au même endroit n'a pas d'étapes : il est sa seule étape, et elle est trop grosse.
    expect(paris).toMatchObject({ etapes: [], photos: 100, periode: cleVoyage('2026-07-01', '2026-07-05') });
    expect(etapeLongue(paris)).toMatchObject({ jours: 5, photos: 100 });
    // Le voyage de Rome et Florence : trois jours et neuf photos au plus par étape, rien à suggérer.
    expect(etapeLongue(lignes(voyage).find((l) => l.sorte === 'voyage')!)).toBeNull();
    expect(etapeLongue(lignes(long).find((l) => l.sorte === 'maison')!)).toBeNull();
  });
});

describe('réglages enregistrés (optionsDuProjet)', () => {
  it('étapes cochées par défaut ; l’ancienne distance de 30 km devient 50 ; les anciens réglages sont ignorés', () => {
    expect(optionsDuProjet(undefined)).toEqual(OPTIONS_TRI_DEFAUT);
    expect(optionsDuProjet({ distanceVoyageKm: 30 }).distanceVoyageKm).toBe(50);
    expect(optionsDuProjet({ distanceVoyageKm: 80, etapes: false, rayonKm: 5, parMois: true, dureeMaxJours: 3 })).toEqual({ ...OPTIONS_TRI_DEFAUT, etapes: false, distanceVoyageKm: 80 });
    expect(optionsDuProjet({ maison: 'semaine' }).maison).toBe('semaine');
    expect(optionsDuProjet({ maison: 'jour' }).maison).toBe('mois');
    expect(optionsDuProjet({ distanceVoyageKm: -1, etapes: 'oui' })).toEqual(OPTIONS_TRI_DEFAUT);
  });
});

describe('application au plan', () => {
  function planVrac(): Plan {
    const plan = planVide();
    plan.dossiers.set('s:Juillet', { id: 's:Juillet', nom: 'Juillet', parent: RACINE, origine: 'source', traitement: 'trier' });
    plan.dossiers.set('s:BESTOF', { id: 's:BESTOF', nom: 'BESTOF', parent: RACINE, origine: 'source', traitement: 'garder' });
    const f = (id: string, dossier: string, date: string, statut: FichierPlan['statut'] = 'archive'): FichierPlan => ({
      id,
      nom: id.split('/').pop()!,
      taille: 1,
      modifie: 0,
      categorie: 'photo',
      date,
      origineDate: 'exif',
      dossier,
      statut,
      ...(statut === 'mis_de_cote' ? { raison: 'floues' as const } : {}),
    });
    for (const x of [
      f('a.jpg', RACINE, '2026-07-11T10:00:00'),
      f('Juillet/b.jpg', 's:Juillet', '2026-07-12T10:00:00'),
      f('Juillet/c.jpg', 's:Juillet', '2026-07-13T10:00:00'),
      f('Juillet/flou.jpg', 's:Juillet', '2026-07-13T11:00:00', 'mis_de_cote'),
      f('BESTOF/d.jpg', 's:BESTOF', '2026-07-12T10:00:00'),
    ])
      plan.fichiers.set(x.id, x);
    return plan;
  }
  // Sans domicile : deux jours de suite au même endroit font une sortie, la photo floue sans GPS suit son heure.
  const ps: PhotoTri[] = [
    { id: 'a.jpg', nom: 'a.jpg', date: '2026-07-11T10:00:00', gps: { lat: 13.75, lon: 100.5 } },
    { id: 'Juillet/b.jpg', nom: 'b.jpg', date: '2026-07-12T10:00:00', gps: { lat: 13.75, lon: 100.5 } },
    { id: 'Juillet/c.jpg', nom: 'c.jpg', date: '2026-07-13T10:00:00', gps: { lat: 14.02, lon: 99.53 } },
    { id: 'Juillet/flou.jpg', nom: 'IMG_0004.jpg', date: '2026-07-13T11:00:00' },
  ];
  const tri = (bangkok = 'Bangkok') => arborescence(base(ps, []), (lat) => (lat < 13.9 ? bangkok : 'Kanchanaburi'));
  const aTrier = new Set(['a.jpg', 'Juillet/b.jpg', 'Juillet/c.jpg', 'Juillet/flou.jpg']);
  const ou = (plan: Plan, id: string) => {
    const f = plan.fichiers.get(id)!;
    const d = plan.dossiers.get(f.dossier)!;
    return d.parent === null ? '' : d.nom;
  };

  it('crée les dossiers, range les photos, supprime les dossiers à trier vidés', () => {
    const plan = planVrac();
    const m = appliquerTri(plan, tri(), aTrier);
    expect(m).not.toBeNull();
    expect(['a.jpg', 'Juillet/b.jpg', 'Juillet/c.jpg', 'BESTOF/d.jpg'].map((id) => ou(plan, id))).toEqual(['Bangkok_11-12.07.26', 'Bangkok_11-12.07.26', 'Kanchanaburi_13.07.26', 'BESTOF']);
    // La photo floue reste de côté, mais reviendra dans le bon dossier.
    expect(plan.fichiers.get('Juillet/flou.jpg')).toMatchObject({ statut: 'mis_de_cote', raison: 'floues' });
    expect(ou(plan, 'Juillet/flou.jpg')).toBe('Kanchanaburi_13.07.26');
    expect(plan.dossiers.has('s:Juillet')).toBe(false);
    expect(plan.dossiers.has('s:BESTOF')).toBe(true);
    const bangkok = [...plan.dossiers.values()].find((d) => d.nom === 'Bangkok_11-12.07.26')!;
    // Le nom donné par le tri est noté : tant que le dossier le porte, il est « automatique » (Nommage).
    expect(bangkok).toMatchObject({ parent: RACINE, origine: 'tri', tri: { origine: 'gps', lieu: 'Bangkok', nom: 'Bangkok_11-12.07.26' } });
  });

  it('relancer avec la même proposition ne change rien ; une autre remplace la précédente', () => {
    const plan = planVrac();
    appliquerTri(plan, tri(), aTrier);
    const avant = JSON.stringify(versJson(plan));
    expect(appliquerTri(plan, tri(), aTrier)).toBeNull();
    expect(JSON.stringify(versJson(plan))).toBe(avant);
    appliquerTri(plan, tri('Krung_Thep'), aTrier);
    const noms = [...plan.dossiers.values()].filter((d) => d.origine === 'tri').map((d) => d.nom).sort();
    expect(noms).toEqual(['Kanchanaburi_13.07.26', 'Krung_Thep_11-12.07.26']);
  });

  it('un dossier homonyme d’une autre origine n’est jamais mélangé', () => {
    const plan = planVrac();
    plan.dossiers.set('n99', { id: 'n99', nom: 'Bangkok_11-12.07.26', parent: RACINE, origine: 'cree' });
    appliquerTri(plan, tri(), aTrier);
    expect(ou(plan, 'a.jpg')).toBe('Bangkok_11-12.07.26_2');
    expect(appliquerTri(plan, tri(), aTrier)).toBeNull();
  });

  it('voyage avec ses étapes : un dossier parent et un sous-dossier par étape', () => {
    const plan = planVrac();
    const etapes = [
      ...[14, 15, 16].map((h) => a(`2026-03-14T${h}:00:00`, ROME)),
      ...[14, 15, 16].map((h) => a(`2026-03-15T${h}:00:00`, FLORENCE)),
    ];
    for (const p of etapes) plan.fichiers.set(p.id, { id: p.id, nom: p.nom, taille: 1, modifie: 0, categorie: 'photo', date: p.date, origineDate: 'exif', dossier: RACINE, statut: 'archive' });
    appliquerTri(plan, arbre(etapes), new Set(etapes.map((p) => p.id)));
    const parent = [...plan.dossiers.values()].find((d) => d.nom === 'Voyage_Rome_14-15.03.26')!;
    expect(parent).toMatchObject({ parent: RACINE, origine: 'tri', tri: { origine: 'voyage', lieu: 'Rome' } });
    expect([...plan.dossiers.values()].filter((d) => d.parent === parent.id).map((d) => d.nom)).toEqual(['Rome_14.03.26', 'Florence_15.03.26']);
  });

  it('une seule opération annulable', () => {
    const plan = planVrac();
    // Contenu du plan indépendamment de l'ordre d'insertion des Map.
    const etat = (p: Plan) => {
      const j = versJson(p);
      return JSON.stringify([j.prochainId, [...j.dossiers].sort((x, y) => x.id.localeCompare(y.id)), [...j.fichiers].sort((x, y) => x.id.localeCompare(y.id))]);
    };
    const avant = etat(plan);
    const h = new Historique();
    h.enregistrer(appliquerTri(plan, tri(), aTrier));
    h.annuler(plan);
    expect(etat(plan)).toBe(avant);
    h.retablir(plan);
    expect(ou(plan, 'a.jpg')).toBe('Bangkok_11-12.07.26');
  });
});

describe('rattachement aux dossiers déjà faits', () => {
  const NAPLES = { lat: 40.85, lon: 14.27 };
  const f = (id: string, dossier: string, date: string, gps?: { lat: number; lon: number }, extra: Partial<FichierPlan> = {}): FichierPlan => ({ id, nom: id.split('/').pop()!, taille: 1, modifie: 0, categorie: 'photo', date, origineDate: 'exif', dossier, statut: 'archive', ...(gps ? { gps } : {}), ...extra });
  /** Une année à moitié rangée : « Rome_2026 » fait à la main (14 et 16 mars), « mars », un BESTOF de copies, et du vrac à la racine. */
  function planMoitie(): Plan {
    const plan = planVide();
    for (const [id, nom, traitement] of [['s:Rome', 'Rome_2026', 'nettoyer'], ['s:mars', 'mars', 'nettoyer'], ['s:best', 'BESTOF_2026', 'garder'], ['s:vrac', 'A_trier', 'trier']] as const) plan.dossiers.set(id, { id, nom, parent: RACINE, origine: 'source', traitement });
    plan.dossiers.set('s:Rome/Forum', { id: 's:Rome/Forum', nom: 'Forum', parent: 's:Rome', origine: 'source' });
    for (const x of [
      f('Rome/1.jpg', 's:Rome', '2026-03-14T10:00:00', ROME),
      f('Rome/Forum/2.jpg', 's:Rome/Forum', '2026-03-16T10:00:00', ROME),
      f('Rome/flou.jpg', 's:Rome', '2026-03-20T10:00:00', ROME, { statut: 'mis_de_cote', raison: 'floues' }),
      f('mars/1.jpg', 's:mars', '2026-03-15T08:00:00', MAISON),
      f('best/1.jpg', 's:best', '2026-03-15T10:00:00', ROME),
      f('A_trier/x.jpg', 's:vrac', '2026-03-15T10:00:00', ROME),
      ...[0, 1, 2].map((i) => f(`rome${i}.jpg`, RACINE, `2026-03-15T1${i}:00:00`, ROME)),
      ...[0, 1, 2].map((i) => f(`naples${i}.jpg`, RACINE, `2026-03-15T2${i}:00:00`, NAPLES)),
      ...[0, 1, 2].map((i) => f(`parc${i}.jpg`, RACINE, `2026-04-0${i + 1}T10:00:00`, PARC)),
    ])
      plan.fichiers.set(x.id, x);
    return plan;
  }
  const propose = (chemin: string[], photos: string[], sorte: 'voyage' | 'sortie' | 'maison' = 'sortie') => ({ chemin, photos, info: { origine: 'gps' as const }, sorte, du: '2026-03-15', au: '2026-03-15' });

  it('un dossier déjà fait : ses jours (période pleine jusqu’à 10 jours) et son centre', () => {
    const d = dossierFait('x', 'Rome_2026', [{ date: '2026-03-14T10:00:00', gps: ROME }, { date: '2026-03-16T10:00:00', gps: ROME }, { date: undefined }])!;
    expect([...d.jours].sort()).toEqual(['2026-03-14', '2026-03-15', '2026-03-16']);
    expect(d).toMatchObject({ centre: ROME, photos: 2, mois: false });
    // Au-delà de 10 jours, seulement les jours où il a des photos : un dossier tenu toute l'année n'avale pas tout.
    expect([...dossierFait('y', 'Theatre', [{ date: '2026-01-10' }, { date: '2026-05-02' }])!.jours].sort()).toEqual(['2026-01-10', '2026-05-02']);
    expect(dossierFait('z', 'Vide', [{}])).toBeNull();
    expect(dossierFait('m', 'juillet', [{ date: '2026-07-01' }])!.mois).toBe(true);
  });

  it('les dossiers déjà faits du plan : ceux qui gardent leur place, sans le BESTOF, sans les dossiers à trier', () => {
    const plan = planMoitie();
    const faits = dossiersFaits(plan, { avecTri: false });
    expect(faits.map((d) => `${d.nom}:${d.photos}`)).toEqual(['mars:1', 'Rome_2026:2']);
    // Un dossier d'un tri précédent ne compte que si l'on range seulement les nouvelles photos ; jamais celui du domicile.
    plan.dossiers.set('n1', { id: 'n1', nom: 'Parc_01.04.26', parent: RACINE, origine: 'tri', tri: { origine: 'gps', lieu: 'Parc' } });
    plan.dossiers.set('n2', { id: 'n2', nom: 'Maison', parent: RACINE, origine: 'tri', tri: { origine: 'lieu_connu', lieu: 'Maison' } });
    plan.fichiers.set('p.jpg', f('p.jpg', 'n1', '2026-04-01T09:00:00', PARC));
    plan.fichiers.set('m.jpg', f('m.jpg', 'n2', '2026-04-01T09:00:00', MAISON));
    // Les captures d'écran mises à part ne font pas un dossier de sortie.
    // Un dossier créé à la main n'est stable, comme ceux du tri, que si l'on range les nouvelles photos seulement.
    plan.dossiers.set('n4', { id: 'n4', nom: 'Fait_main', parent: RACINE, origine: 'cree' });
    plan.fichiers.set('fm.jpg', f('fm.jpg', 'n4', '2026-05-01T09:00:00', PARC));
    plan.dossiers.set('n3', { id: 'n3', nom: 'Captures_ecran', parent: RACINE, origine: 'cree' });
    plan.fichiers.set('cap.png', f('cap.png', 'n3', '2026-03-15T09:00:00', undefined, { capture: true }));
    expect(dossiersFaits(plan, { avecTri: false }).map((d) => d.nom)).toEqual(['mars', 'Rome_2026']);
    expect(dossiersFaits(plan, { avecTri: true, domicile: MAISON }).map((d) => d.nom)).toEqual(['Fait_main', 'mars', 'Parc_01.04.26', 'Rome_2026']);
  });

  it('mêmes jours et même région : le dossier proposé rejoint le dossier déjà fait', () => {
    const plan = planMoitie();
    const faits = dossiersFaits(plan, { avecTri: false });
    const fichier = (id: string) => plan.fichiers.get(id);
    const r = rattacher(
      [
        propose(['Rome_15.03.26'], ['rome0.jpg', 'rome1.jpg', 'rome2.jpg']),
        propose(['Naples_15.03.26'], ['naples0.jpg', 'naples1.jpg', 'naples2.jpg']),
        propose(['Parc_01-03.04.26'], ['parc0.jpg', 'parc1.jpg', 'parc2.jpg']),
        propose(['Maison', '03.26'], ['mars/1.jpg'], 'maison'),
      ],
      faits,
      fichier,
    );
    // Rome le 15 mars : dans la période du dossier, au même endroit. Naples le même jour : à 190 km. Le parc : d'autres jours.
    expect([...r.keys()]).toEqual(['Rome_15.03.26', 'Maison/03.26']);
    expect(r.get('Rome_15.03.26')).toMatchObject({ fait: { nom: 'Rome_2026' }, part: 1, photos: 3, repere: 's:Rome|2026-03-15|2026-03-15' });
    // Le quotidien d'un jour rejoint le dossier du mois ; une sortie, jamais.
    expect(r.get('Maison/03.26')!.fait.nom).toBe('mars');
    // Un dossier déjà fait sans aucune position (des captures d'écran du même jour) n'attire rien ; des photos sans position rejoignent un dossier situé.
    const sansPosition = dossierFait('c', 'Divers', [{ date: '2026-03-15T09:00:00' }])!;
    expect(rattacher([propose(['Rome_15.03.26'], ['rome0.jpg', 'rome1.jpg', 'rome2.jpg'])], [sansPosition], fichier).size).toBe(0);
    plan.fichiers.set('reflex.jpg', f('reflex.jpg', RACINE, '2026-03-15T12:00:00'));
    expect(rattacher([propose(['Sans_lieu_15.03.26'], ['reflex.jpg'])], faits, fichier).get('Sans_lieu_15.03.26')).toMatchObject({ fait: { nom: 'Rome_2026' }, km: null });
    const pasDeSortieDansUnMois = rattacher([propose(['Balade_15.03.26'], ['mars/1.jpg'])], faits.filter((d) => d.mois), fichier);
    expect(pasDeSortieDansUnMois.size).toBe(0);
  });

  it('un voyage rejoint d’un bloc, avec toutes ses étapes ; moins de la moitié des photos sur ses jours : il reste à part', () => {
    const plan = planMoitie();
    const faits = dossiersFaits(plan, { avecTri: false });
    const fichier = (id: string) => plan.fichiers.get(id);
    const voyage = [propose(['Voyage_Rome', 'Rome_15.03.26'], ['rome0.jpg', 'rome1.jpg'], 'voyage'), propose(['Voyage_Rome', 'Naples_15.03.26'], ['rome2.jpg'], 'voyage')];
    expect(rattacher(voyage, faits, fichier).get('Voyage_Rome')).toMatchObject({ photos: 3, fait: { nom: 'Rome_2026' } });
    plan.fichiers.set('tard1.jpg', f('tard1.jpg', RACINE, '2026-03-25T10:00:00', ROME));
    plan.fichiers.set('tard2.jpg', f('tard2.jpg', RACINE, '2026-03-26T10:00:00', ROME));
    expect(rattacher([propose(['Rome_15-26.03.26'], ['rome0.jpg', 'tard1.jpg', 'tard2.jpg'])], faits, fichier).size).toBe(0);
  });

  it('au rangement, les photos vont dans le dossier déjà fait, sans dossier créé à côté ; une seule opération annulable', () => {
    const plan = planMoitie();
    const historique = new Historique();
    const etat = () => {
      const j = versJson(plan);
      return JSON.stringify([[...j.dossiers].sort((x, y) => x.id.localeCompare(y.id)), [...j.fichiers].sort((x, y) => x.id.localeCompare(y.id))]);
    };
    const avant = etat();
    const dossiers = [propose(['Rome_15.03.26'], ['rome0.jpg', 'rome1.jpg', 'rome2.jpg', 'A_trier/x.jpg']), propose(['Naples_15.03.26'], ['naples0.jpg', 'naples1.jpg', 'naples2.jpg'])];
    const r = rattacher(dossiers, dossiersFaits(plan, { avecTri: false }), (id) => plan.fichiers.get(id));
    const ids = new Set(dossiers.flatMap((d) => d.photos));
    historique.enregistrer(appliquerTri(plan, dossiers, ids, { rejoindre: new Map([...r].map(([cle, x]) => [cle, x.fait.id])) }));
    expect(['rome0.jpg', 'A_trier/x.jpg', 'naples0.jpg'].map((id) => plan.dossiers.get(plan.fichiers.get(id)!.dossier)!.nom)).toEqual(['Rome_2026', 'Rome_2026', 'Naples_15.03.26']);
    expect([...plan.dossiers.values()].filter((d) => d.origine === 'tri').map((d) => d.nom)).toEqual(['Naples_15.03.26']);
    // Le dossier « à trier » vidé disparaît, le dossier déjà fait garde son origine.
    expect(plan.dossiers.has('s:vrac')).toBe(false);
    expect(plan.dossiers.get('s:Rome')).toMatchObject({ origine: 'source', traitement: 'nettoyer' });
    historique.annuler(plan);
    expect(etat()).toBe(avant);
    // Refusé (pas dans `rejoindre`) : le dossier est créé à côté, comme avant.
    appliquerTri(plan, dossiers, ids);
    expect(plan.dossiers.get(plan.fichiers.get('rome0.jpg')!.dossier)!.nom).toBe('Rome_15.03.26');
  });
});

describe('vidéos rangées avec les photos du même moment (§ 12)', () => {
  it('à quelques heures près, sinon dans _videos_non_classees', async () => {
    const { rangerVideos } = await import('../src/lib/tri');
    const dossiers = [
      { chemin: ['Plage_2026-07-18'], photos: ['p1', 'p2'], info: { origine: 'gps' as const }, sorte: 'sortie' as const },
      { chemin: ['Temple_2026-07-19'], photos: ['p3'], info: { origine: 'gps' as const }, sorte: 'sortie' as const },
    ];
    const dates = new Map([
      ['p1', '2026-07-18T10:00:00'],
      ['p2', '2026-07-18T16:00:00'],
      ['p3', '2026-07-19T09:00:00'],
    ]);
    const r = rangerVideos(dossiers, dates, [
      { id: 'v1', date: '2026-07-18T17:30:00' },
      { id: 'v2', date: '2026-07-19T07:00:00' },
      { id: 'v3', date: '2026-07-25T12:00:00' },
      { id: 'v4' },
    ]);
    expect(r[0].photos).toEqual(['p1', 'p2', 'v1']);
    expect(r[1].photos).toEqual(['p3', 'v2']);
    expect(r.slice(2).map((d) => [d.chemin.join('/'), d.photos, d.sorte])).toEqual([
      ['_videos_non_classees/2026-07', ['v3'], 'sans_lieu'],
      ['_videos_non_classees/sans_date', ['v4'], 'sans_lieu'],
    ]);
    expect(dossiers[0].photos).toEqual(['p1', 'p2']);
  });

  it('arborescence complète : photos, vidéos du même moment, éléments sans date à part', async () => {
    const { arborescenceComplete, elementsATrier } = await import('../src/lib/tri');
    const e = elementsATrier([
      { id: 'x/p1.jpg', categorie: 'photo', date: '2026-03-14T10:00:00', origineDate: 'exif', gps: PARC },
      { id: 'x/v1.mp4', categorie: 'video', date: '2026-03-14T11:00:00', origineDate: 'exif' },
      { id: 'x/p2.jpg', categorie: 'photo', date: '2026-02-01T10:00:00', origineDate: 'fichier' },
    ]);
    expect(chemins(arborescenceComplete(e, base(e.photos, [MAISON]), nomDe, O()))).toEqual({ 'Parc_14.03.26': 2, _sans_date: 1 });
  });
});

describe('suggestion de lieux connus (§ 6.4)', () => {
  it('un endroit photographié sur de nombreux jours, hors des lieux déjà connus', async () => {
    const { lieuxFrequents } = await import('../src/lib/tri');
    const photos = [
      ...Array.from({ length: 6 }, (_, i) => ({ id: `m${i}`, nom: `m${i}.jpg`, date: `2025-0${i + 1}-10T10:00:00`, gps: { lat: 46.8, lon: 6.6 + i * 0.00001 } })),
      ...Array.from({ length: 6 }, (_, i) => ({ id: `v${i}`, nom: `v${i}.jpg`, date: `2025-07-1${i}T10:00:00`, gps: { lat: 47.5, lon: 7.5 } })),
      { id: 'x', nom: 'x.jpg', date: '2025-08-01T10:00:00', gps: { lat: 45, lon: 6 } },
    ];
    const r = lieuxFrequents(photos, []);
    expect(r.map((l) => l.jours)).toEqual([6, 6]);
    const connus = [{ id: 'ecole', nom: 'Ecole', lat: 47.5, lon: 7.5, rayon_m: 100, domicile: false, un_seul_dossier: false, notes: '' }];
    const restants = lieuxFrequents(photos, connus);
    expect(restants).toHaveLength(1);
    expect(restants[0].lat).toBeCloseTo(46.8, 3);
  });
});

describe('photos sans date (date du fichier seulement)', () => {
  it('ne sont pas rangées d’après la date du fichier : elles vont dans « _sans_date »', async () => {
    const { separerSansDate, avecSansDate } = await import('../src/lib/tri');
    const { nomsSortie } = await import('../src/lib/sortie');
    const f = [
      { id: 'a', origineDate: 'exif' },
      { id: 'b', origineDate: 'fichier' },
      { id: 'c', origineDate: 'nom' },
    ];
    const { datees, sansDate } = separerSansDate(f);
    expect(datees.map((x) => x.id)).toEqual(['a', 'c']);
    expect(sansDate.map((x) => x.id)).toEqual(['b']);
    expect(avecSansDate([], ['b'])).toEqual([{ chemin: [nomsSortie().sansDate], photos: ['b'], info: { origine: 'sans_lieu' }, sorte: 'sans_lieu' }]);
    expect(avecSansDate([], [])).toEqual([]);
  });
});
