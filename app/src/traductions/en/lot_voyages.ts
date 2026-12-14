// Reprise de décembre 2026 : le découpage d'un voyage se choisit voyage par voyage, sur sa ligne (un seul dossier,
// par lieu, par jour) ; une étape longue et fournie suggère « Par jour ».

export const TEXTES: Record<string, string> = {
  'Par lieu': 'By place',
  'Par jour': 'By day',
  'Dossiers de ce voyage': 'Folders of this trip',
  '{0} en {1} jours au même endroit : « Par jour » ferait un dossier par journée.': '{0} over {1} days in the same place: “By day” would make one folder per day.',
  'Rangez à nouveau pour l’appliquer.': 'Sort again to apply it.',
};
