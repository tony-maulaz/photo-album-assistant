// Lot 6 des retours du 29.10 (réponses du 31.10) : le badge « Sortie » du Tri, une excursion, distinct de l'étape
// Sortie (le sens après « || », src/lib/langue.ts) ; les raccourcis des lignes de la liste des dossiers.

export const TEXTES: Record<string, string> = {
  'Sortie||excursion': 'Outing',
  // Raccourcis : F2 et Maj+F10 sur la ligne qui a le focus, Entrée ou Espace sur une ligne (relecture du lot 6).
  'Renommer le dossier dont la ligne a le focus, sinon le dossier affiché': 'Rename the folder whose line has the focus, otherwise the folder shown',
  'Menu « … » du dossier dont la ligne a le focus, sinon du dossier affiché : renommer, réunir, mettre dans un autre dossier, retirer s’il est vide':
    '“…” menu of the folder whose line has the focus, otherwise of the folder shown: rename, gather, put in another folder, remove if empty',
  'Tab puis Entrée ou Espace': 'Tab then Enter or Space',
  'Sur une ligne de la liste des dossiers : ouvrir ce dossier': 'On a line of the folder list: open this folder',
  'Renommer le petit dossier dont la ligne a le focus, sinon celui affiché': 'Rename the small folder whose line has the focus, otherwise the one shown',
  'Menu « … » du petit dossier dont la ligne a le focus, sinon de celui affiché : renommer, réunir avec un autre dossier':
    '“…” menu of the small folder whose line has the focus, otherwise of the one shown: rename, gather with another folder',
  'Sur une ligne de la liste : ouvrir ce petit dossier': 'On a line of the list: open this small folder',
};
