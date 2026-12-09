# Le tri automatique, à partir du code réel : ce qu'il fait, où il se trompe, comment le durcir

Rapport du 09.12.2026, rôle : critique d'algorithmes partant du code. Rien n'a été modifié dans le dépôt.
Scripts, prototype et sorties : `/tmp/claude-1000/s/237942810752/scratchpad/tri/`.

Marques : **[V]** vérifié par exécution du code réel de `app/src/lib/` ; **[L]** déduit de la lecture ;
**[H]** dépend d'une hypothèse de mon année synthétique (à confirmer sur de vraies photos avec l'outil du § 5).

---

## 0. En bref

**Réponse à la question de l'auteur.** Aujourd'hui, le tri se ferait *comme avant* : le découpage n'a pas bougé
depuis le 26.10.2026 (`git log -- app/src/lib/tri.ts` : D103 et D104 ; le commit du 28.10 ne touche que la
charte). La nouvelle forme de l'outil supprime les trois étapes qui réparaient ce découpage à la main ; il faut
donc que le découpage se répare seul. **Oui, l'analyse valait la peine** : la structure du tri est bonne, mais
il lui manque la tolérance au bruit, et neuf règles simples le transforment.

- Sur une année synthétique plus dure que celle du premier examen (deux téléphones, un appareil photo sans
  GPS, messagerie, dérive, activité de chaque semaine), le tri actuel donne **304 dossiers pour 124 sorties
  réelles, dont 150 de moins de 5 photos (49 %)** ; il faudrait **267 fusions et 87 coupes** pour retrouver
  le vrai rangement. [V, H]
- Mon prototype (copie de `decouper()` hors du dépôt, mêmes entrées, mêmes sorties) descend à
  **139 dossiers, 1 petit, 69 fusions et 54 coupes** ; l'accord par paires passe de F1 = 0,81 à 0,93. Les
  **trois règles les plus payantes seules** : 175 dossiers, 27 petits, 116 fusions. [V, H]
- Le calendrier **comme règle de découpage** apporte peu une fois le reste durci (2 à 6 actions sur 390) ;
  il vaut surtout comme **nom** et comme **preuve** (niveau de confiance). [V, H]
- L'IA n'a pas à faire le tri. Elle coûte presque rien là où elle seule peut trancher : images sans position
  ni heure, fête à la maison, coutures douteuses, noms. Ordre de grandeur : **moins de 3 CHF par année** avec
  Haiku pour les fiches et Sonnet pour les arbitrages. [calcul, prix fournis par le demandeur]
- **Avis de fond** : tri entièrement automatique, oui, mais **prudent** (réunir plutôt que couper), avec **une
  seule question avant** (« la maison, c'est bien ici ? », trouvée seule) et les **coutures possibles visibles
  à l'intérieur des dossiers**. Détail au § 6.
- Ces chiffres viennent de données inventées. L'outil `mesurer_tri.mjs` (§ 5) est prêt pour les remplacer par
  ceux d'une vraie année rangée à la main : c'est la prochaine chose à faire, avant de coder.

---

## 1. Ce que fait le tri aujourd'hui, de bout en bout [L, sauf mention]

### 1.1 La chaîne

```
INVENTAIRE (étape 2)
  navigateur/exif.ts:31-44      EXIF lu : date, fuseau, marque, modèle, GPS, orientation, dimensions
  lib/source.ts:63-73           date retenue : EXIF > nom de fichier à la seconde > nom au jour > date du fichier
  lib/dates.ts:70-71            image WhatsApp « IMG-AAAAMMJJ-WA… » : le JOUR seulement, pas d'heure
  lib/source.ts:150-151         modèle et marque gardés dans le plan (FichierPlan.appareil)
  lib/inventaire.ts             captures d'écran à part ; heure corrigée par appareil (décalage de la config)
        │
TRI AUTOMATIQUE (ui/composants/TriAuto.tsx:202-264)
  tri.ts:958-964  elementsATrier   photos datées → { id, nom, date, gps }   ← le MODÈLE D'APPAREIL est abandonné ici
                                   sans vraie date → « _sans_date »
  tri.ts:449-589  decouper         (aucun réseau, aucun calendrier, aucune image)
     1  moments     tri.ts:466-477   ordre du temps ; coupure après 3 h sans photo (TROU_MOMENT_H, :347)
                                     ou quand une photo SITUÉE passe de maison à dehors (:473)
                                     photo sans GPS : suit la dernière photo située (:471)
                                     date sans heure : comptée à midi (:268-272)
     1b sans GPS    tri.ts:495-512   moment sans aucune position → versé dans le moment situé voisin
                                     du même jour, quel que soit l'écart ; sinon « sortie sans lieu »
     2  voyages     tri.ts:514-535   moments à plus de 50 km (:37) qui s'enchaînent, 36 h au plus entre
                                     deux (:349, :526), aucune photo située à la maison entre eux, 2 jours au moins
        étapes      tri.ts:599-625   moments de 3 photos ou plus à moins de 10 km, de proche en proche
     3  sorties     tri.ts:537-553   tout autre moment dehors ; même endroit (5 km, :351) dans les 24 h
                                     sans retour à la maison → même sortie (:549)
     4  maison      tri.ts:563-585   un dossier par mois (ou semaine) ; journée de 10 photos ou plus à part (:353)
  tri.ts:638      pointsANommer    → Nominatim, 1 requête par seconde (navigateur/geocodage.ts)
  tri.ts:691-794  arborescence     noms ; le calendrier n'ajoute qu'un TITRE affiché si la moitié des
                                   photos tombent pendant un événement (:784-792)
  tri.ts:921      rangerVideos     vidéo → dossier de la photo la plus proche à 3 h près
  aides à la demande : lieux fréquents (tri.ts:999, 5 jours, 150 m, à valider un par un) ;
                       IA2 « situer sans GPS » (aidesTri.ts:162-170 : 4 photos + 4 voisines à 640 px)
        │
LIEUX ET SORTIES (étape 7)   corrections à la main
PETITS DOSSIERS (étape 8)    fragments.ts:28 : moins de 5 photos ; voisin avant/après dans le temps ;
                             « évident » si moins d'1 h ET de 10 km ET voisin ni lieu connu ni mois (:178-193) ; IA3
NOMMAGE (étape 9)            nommage.ts:483 : événement couvrant 80 % des photos ; IA4 (5 photos à 768 px, recherche web)
CONSOLIDATION (étape 10)     consolidation.ts:553 sorties coupées (3 h et 4 km, :337-339) ;
                             :593 petits voyages (2 à 4 jours, à plus de 10 km, :502) ;
                             :649 même événement du calendrier (4 jours au plus, 5 km, :637-639) ; noms proches ; IA6
```

### 1.2 Signaux : employés, sous-employés, ignorés

| Signal | Où il sert | Ce qui n'en est pas fait |
|---|---|---|
| Date et heure | partout dans `decouper` | le fuseau (`OffsetTimeOriginal`, lu en `exif.ts:38`) ne sert qu'aux vidéos (`source.ts:84-96`) |
| Position | maison (rayon du lieu connu : 80 m dans `config.exemple`, 150 m créé depuis l'écran, `LieuxFrequents.tsx:152`), 50 km, 5 km, 10 km | aucune coupure par **changement de lieu** à l'intérieur d'un moment (§ 2, C10) ; précision du GPS non lue (`GPSHPositioningError` absent de `exif.ts:31-44`) ; aucune vraisemblance de trajet |
| Modèle d'appareil | captures d'écran, décalages d'horloge (`appareils.ts`) | **jeté avant le tri** (`tri.ts:961`) : deux téléphones sont lus comme une seule personne qui se téléporte |
| Nom de fichier | noms de dossiers (`nomDominant`, `tri.ts:153`), date des images de messagerie | « c'est une image reçue » n'est pas un signal : elle entre dans le fil du temps à midi |
| Calendrier | titre affiché (`tri.ts:784`), nom au Nommage, réunions à la Consolidation, texte des consignes IA | **ne découpe rien** ; les récurrents sont écartés (`ics.ts:361`, `:429-431`) alors qu'ils nommeraient l'activité de chaque semaine ; le champ `LOCATION` est lu (`ics.ts:344`) et jamais rapproché d'un lieu |
| Contenu des images | hachage perceptuel pour les doublons, indice « ressemblance » aux Petits dossiers (`fragments.ts:76`) | rien dans le tri |
| Fiches IA par photo | IA8 existe (personnes, type, défauts, description ; 10 photos par appel à 768 px, `aidesSelection.ts:279`) | lancée à l'étape Sélection, **après** le tri : il ne les voit jamais |
| Lieux fréquents | suggestion à valider (`tri.ts:999`) | jamais appliqués seuls ; l'option « un seul dossier » d'un lieu (`tri.ts:756`) fait déjà ce qu'il faut pour le foot du samedi, mais il faut la cocher |
| Vidéos | rattachées à 3 h près | une sortie seulement filmée part dans `_videos_non_classees` ; le GPS des vidéos ne sert pas |

Le DBSCAN de `tri.ts:216-258` ne forme plus de dossier depuis D103 : il sert seulement aux lieux fréquents.

### 1.3 Ce qui est bien, et à garder

La structure « moments dans l'ordre du temps → voyages par éloignement de la maison → sorties → quotidien »
est la bonne pour des photos de famille. Reproduit [V] : le week-end chez les parents à 70 km sort en un voyage
(C11), les vacances à 1 000 km en un voyage avec l'excursion en étape (C14), la photo prise en route rejoint
la sortie (C16). Le calcul prend 50 ms pour 3 600 photos. Les défauts ci-dessous sont tous des défauts de
**tolérance**, pas de structure.

---

## 2. Où il se trompe, et pourquoi

Deux reproductions, toutes deux sur le code réel de `app/src/lib/tri.ts` :
- **cas par cas** : `tri/cas.mjs`, seize petits jeux écrits à la main (sortie dans `tri/sortie_cas.txt`) ;
- **une année** : `tri/annee.mjs` (3 604 photos, 124 vraies sorties, vérité connue photo par photo) passée par
  `tri/simuler.mjs` (sortie dans `tri/sortie_simulation.txt`).

| Cas | Ce que donne l'application [V] | Cause dans le code | Se corrige par |
|---|---|---|---|
| **C1 Images de messagerie** | seule ce jour-là : `Sans_lieu_04.03.25 (1)` ; un jour de sortie ou de voyage : versée dedans. Sur l'année : **150 images dans 96 dossiers, 90 mêlées à autre chose** | date au jour (`dates.ts:70`), comptée à midi (`tri.ts:268`), puis règle 1b (`:495-512`) | une règle : hors du fil du temps |
| **C2 GPS qui dérive** | 6 photos à la maison dont une à 300 m → `Maison/03.25 (5)` + `Commune_04.03.25 (1)`. Noël de 80 photos → 4 dossiers | bascule immédiate maison↔dehors sur une seule photo (`:473`), aucune taille minimale | une règle (hystérésis) |
| **C3 Tout près de la maison** | 3 photos à la place de jeux à 400 m → un dossier `Commune_…`. Sur l'année : 108 photos de ce genre → 38 dossiers | « maison » = le rayon de 80 à 150 m, rien entre le rayon et la sortie | une règle |
| **C4 Deux téléphones** | sortie de 20 photos pendant que l'autre parent prend 3 photos à la maison → **4 dossiers** `Commune_04.03.25`, `_b`, `_c`, `_d` | chaque photo à la maison coupe le moment (`:473`) et vaut « retour » (`:548`) ; l'appareil n'est pas connu (`:961`) | une règle + passer le modèle d'appareil |
| **C7 Un parent en voyage, l'autre à la maison** | camp de 4 jours → un voyage de 2 jours + 2 sorties | la photo à la maison casse la chaîne (`:526`) | la même |
| **C5a Appareil photo sans GPS** | week-end de 3 jours → **6 dossiers** `Sans_lieu_…` | deux moments sans position ne se réunissent jamais (`:549` exige deux moments situés) | une règle |
| **C5b Sortie à l'appareil photo, téléphone à la maison le matin** | 12 photos de sortie versées dans `Maison/10.05.25 (14)` | règle 1b : même jour → même dossier, quel que soit l'écart (`:501`) | une règle (prudente) ; l'IA pour trancher |
| **C6 Jour sans photo en voyage** | semaine de ski → 2 voyages de 3 jours | 36 h, sans regarder où l'on est (`:526`) | un réglage conditionnel |
| **C8 Anniversaire un jour ordinaire** | 8 photos : noyé dans le mois. À l'inverse 12 photos banales : un dossier `Maison/03.06.25` | seuil brut de 10 photos (`:353`, `:566`) ; ni calendrier ni contenu | calendrier ou IA ; le seuil seul ne peut pas savoir |
| **C9 Activité de chaque semaine** | 8 samedis au terrain → 8 dossiers de 3 photos. Sur l'année : 94 photos → 30 dossiers | chaque moment dehors est une sortie (`:546-552`) ; les lieux fréquents ne s'appliquent qu'à la main | une règle (lieu récurrent → un dossier) |
| **C10 Deux sorties à la suite** | zoo à 30 km au nord puis restaurant à 25 km au sud, 1 h 15 d'écart → **un** dossier, dont le centre tombe entre les deux (donc mal nommé) | un moment n'est jamais coupé par la distance (`:472-473`) | une règle (risquée, voir § 3) |
| **C12 Deux excursions d'un jour à la suite** | samedi à 80 km au nord, dimanche à 70 km au sud, nuit à la maison sans photo → un faux « voyage » à deux étapes | « pas de photo à la maison » est pris pour « pas rentré » (`:526`) | pas par une règle : question, calendrier ou IA |
| **C13 Fête de deux jours avec retour** | 2 sorties | retour à la maison (`:548`) | calendrier (la Consolidation le fait déjà à la main, `consolidation.ts:649`) |
| **C15 / S2 Sans maison indiquée** | ni quotidien ni voyage : sur l'année, F1 = 0,47 au lieu de 0,81 | `tri.ts:447` | trouver la maison seule (elle sort première des lieux fréquents : 161 jours contre 30) |
| Même endroit deux jours de suite près de la maison | `Commune_03-05.01.25` réunit trois matins sans rapport | règle des 24 h (`:549`) et « pas de photo à la maison » | la règle « près de la maison » |

**Bilan sur l'année (S1, maison et deux lieux connus enregistrés) [V, H]** : 3 604 photos, 124 vraies sorties →
304 dossiers proposés, 150 de moins de 5 photos, 62 d'une seule photo ; 72 vraies sorties sur 124 retrouvées
d'un seul tenant. D'où viennent les dossiers en trop : quotidien éclaté (maison 604 photos → 39 dossiers),
tout près (38), activité de chaque semaine (30), photos prises en passant (25), sorties coupées par le second
téléphone (64 sorties → 127 dossiers), messagerie.

**Les trois étapes de réparation ne rattrapent pas cela d'un clic** [L] : le « cas évident » des Petits dossiers
exige une distance connue et refuse un voisin qui est un lieu connu ou un mois (`fragments.ts:186-193`), donc
ni les images de messagerie ni tout ce qui devrait retourner au quotidien. Et les consignes des aides IA de
réparation poussent dans le sens du défaut : « une fusion fausse est pire qu'un petit dossier de plus »
(`fragments_consigne.txt`), « mieux vaut une fusion manquée qu'une fusion fausse » (`consolidation_consigne.txt`).

---

## 3. Les améliorations, classées par gain rapporté à l'effort

Le classement vient d'une sélection gloutonne sur trois tirages de l'année synthétique (`tri/glouton.mjs`) : à
chaque pas, la règle qui retire le plus d'actions de réparation (fusions + coupes, niveau « un voyage = un
dossier »). Départ : 1 063 actions sur trois années ; la colonne « actions restantes » est cette somme sur
les trois tirages, règles cumulées dans l'ordre. [V, H]

### (a) Durcir l'algorithme actuel — tout dans `app/src/lib/tri.ts`, tests dans `app/tests/tri.test.ts`

| Rang | Règle | Actions restantes | Fichiers | Effort | Risque |
|---|---|---|---|---|---|
| 1 | **Taille minimale** : une sortie de moins de 3 photos rejoint la sortie ou le voyage voisin à moins de 2 h (photo en route), sinon le quotidien du mois | 1 063 → 815 | `tri.ts` (après l'étape 3) | 0,5 j | une vraie petite sortie de 2 photos finit dans le mois : visible, rien n'est perdu |
| 2 | **Images sans heure à part** : hors du fil du temps, un groupe « Reçues » par mois (ou attachées au *jour*, voir § 6) | → 680 | `tri.ts` (avant l'étape 1, nom dans `arborescence` et `sortie.ts`) | 0,5 j | celles qui montrent vraiment la sortie du jour ne sont plus dedans ; sur le petit jeu de 231 photos, c'est ce qui fait reculer le prototype (§ 4.3) |
| 3 | **Deux appareils** : garder le modèle (`tri.ts:961`), une photo à la maison prise par un autre appareil ne vaut pas retour ; le même endroit à moins de 3 h reste la même sortie | → 557 | `tri.ts` (`PhotoTri`, `:526`, `:548`) | 1 j | deux téléphones du même modèle : seul le filet « même endroit à moins de 3 h » joue |
| 4 | **Lieu récurrent** : un endroit photographié 5 jours ou plus par petites séries (médiane < 6 photos) → un seul dossier (mécanisme `un_seul_dossier` existant) | → 492 | `tri.ts` (`lieuxFrequents` + `decouper`) | 0,5 à 1 j | réunir à tort des visites qui méritaient chacune leur dossier : d'où la médiane ; à régler sur vraies photos |
| 5 | **Près de la maison** : sortie de moins de 5 photos à moins de 2 km, hors lieu connu → quotidien (c'est l'hystérésis : couvre la dérive et la place de jeux) | → 436 ; petits dossiers (trois années) 66 → 3 | `tri.ts` | 0,25 j | faible |
| 6 | **Appareil photo seul** : moments sans position qui se suivent → un dossier ; un moment sans position de 5 photos ou plus n'est plus versé dans la maison du matin | → 401 | `tri.ts:495-512` | 0,5 j | un après-midi à la maison pris à l'appareil devient un dossier « sans lieu » au lieu du mois |
| 7-9 | Jour sans photo (96 h si même endroit à 30 km ou si l'on est à plus de 200 km) ; saut de lieu (15 km, 30 min, 3 photos de chaque côté) ; état des photos sans GPS par voisinage avant/après | → 386 | `tri.ts:526`, `:466-477` | 0,25 j chacune | « jour sans photo » : sûr. « Saut de lieu » : coupe une randonnée ou une sortie à vélo de plus de 15 km. « Voisinage » : **gain nul mesuré**, la règle 1b fait déjà le travail : à laisser tomber |
| — | **Maison trouvée seule** (l'endroit photographié le plus de jours) | S2 : F1 0,47 → 0,81 | `tri.ts`, un écran de confirmation | 0,5 j | deux domiciles dans l'année (déménagement) : demander |
| — | **Test de qualité** : l'année synthétique en test, avec des bornes sur le nombre de dossiers et l'accord | — | `app/tests/` | 0,5 j | aucun |

Total (a) : **4 à 5 jours**, tests compris. Aucun test du dépôt ne mesure aujourd'hui le résultat d'une année
(`tests/tri.test.ts` : 38 tests de règles et de vitesse).

### (b) Faire entrer le calendrier dans le découpage

Prototypé : (i) un événement non récurrent de 4 jours au plus réunit les sorties prises pendant lui au même
endroit (5 km) — c'est `memesEvenements` de la Consolidation (`consolidation.ts:649`) appliqué d'office ;
(ii) une fête d'un jour au plus à la maison (4 photos) a son dossier, sauf si l'événement désigne déjà une sortie.

- Mesuré [V, H] : seul, 304 → 286 dossiers ; **après les autres règles, 6 actions sur 401** (sur trois
  tirages) : la fête de deux jours est réunie, l'anniversaire de 8 photos est isolé. Sans garde-fou, la règle
  (ii) créait **trois fausses fêtes** sur une année (les photos du parent resté à la maison pendant un
  événement qui désignait la sortie des autres) ; avec le garde-fou « un événement qui couvre déjà une sortie
  ne sert pas à la maison », aucune sur ce tirage.
- Ce que le calendrier ne doit pas faire : couper ou réunir sur une période. D106 l'avait mesuré sur 2025
  (16 regroupements faux sur 22 avec 21 jours, `consolidation.ts:632-637`) ; ma simulation le confirme, les
  vacances scolaires « couvrent » n'importe quel dossier.
- Ce qu'il fait le mieux : **nommer** (titre « Événement à Lieu, date » de l'album 2024) et **donner
  confiance** (un dossier qui tombe pile sur un événement court n'a pas à être montré comme douteux). Et les
  **récurrents**, aujourd'hui écartés, nommeraient le lieu récurrent du rang 4 (« Foot »).
- Fichiers : `tri.ts`, `ics.ts` (rien à changer, tout est exporté). Effort : 1 à 2 j. Risque : moyen, dépend de
  la tenue du calendrier de la famille. À ne faire qu'après avoir lu la section 6 du rapport de l'outil de
  mesure sur une vraie année (combien de vrais dossiers ont un événement court).

### (c) Un seul passage automatique, avec un niveau de confiance

Les trois étapes de réparation recalculent, chacune avec ses seuils, ce que `decouper` sait déjà au moment où
il décide. Proposition : `decouper` rend, en plus des dossiers, **les coutures** (chaque endroit où il a coupé
ou failli couper) avec leur raison et une confiance. Les règles de (a) sont exactement les règles des étapes 8
et 10 appliquées d'office dans le sens prudent.

- Confiance **haute** : voyage de plusieurs jours tout situé ; sortie de 8 photos ou plus, un seul endroit,
  rien à moins de 6 h ; lieu connu ; événement court du calendrier qui la couvre.
- Confiance **basse** : dossier qui a reçu des photos par une règle (petite sortie rattachée, moments sans
  position réunis, voyage prolongé par-dessus un jour vide) ; plus de la moitié des photos sans position ;
  deux endroits distants dans le même dossier ; « journée chargée » de 10 à 14 photos sans événement ; images
  reçues ; faux voyage possible (C12 : nuit sans aucune photo entre deux lieux éloignés).
- À l'écran (trois écrans de la reprise) : rien à valider ; une marque discrète sur les dossiers de confiance
  basse et, **dans** un dossier, un trait aux coutures (« 14 h → 17 h 30, 12 km plus loin ») : un clic coupe.
- Fichiers : `tri.ts` (types `Morceau`, `DossierPropose`), suppression à terme de `fragments.ts` (430 lignes),
  de la partie « propositions » de `consolidation.ts` (environ 500 lignes) et de `reunions.ts` côté étapes.
  Effort : 3 à 5 j de logique, hors interface. Risque : moyen (c'est le changement d'approche) ; le prototype
  montre que la sortie de `decouper` reste compatible avec `arborescence()` sans y toucher.

### (d) L'IA dans le tri

Prix utilisés : ceux donnés par le demandeur (relus le 08.12.2026 ; identiques à `app/src/lib/tarifs.ts:20-22`),
image ≈ (largeur ÷ 28) × (hauteur ÷ 28) jetons, pas de traitement par lots. Tailles de sortie : mes estimations.
Un dollar compté pour un franc (majorant).

| Usage | Volume pour 3 000 photos | Haiku 5.5 | Sonnet 5.5 | Opus 5.5 |
|---|---|---|---|---|
| **Fiche par photo** comme IA8 (768 px = 588 jetons, 10 par appel) | 1,9 M en entrée, 0,14 M en sortie | 0,26 | 5,1 | 10,2 |
| La même à 448 px (192 jetons), assez pour « intérieur / extérieur, scène, nature de l'image » | 0,7 M + 0,14 M | 0,14 | 2,8 | 5,5 |
| **Relecture du mois en texte** : la liste des moments (heures, lieu, km, appareils, mots des fiches) et les événements du mois ; le modèle rend groupes, noms, confiance | 12 appels d'environ 5 000 + 1 200 jetons | 0,02 | 0,27 | 0,53 |
| **Arbitre d'une couture douteuse avec images** (6 photos à 448 px) | 150 coutures | 0,03 | 0,65 | 1,3 |
| Nommage actuel IA4 (5 photos à 768 px par dossier, sans recherche web) | 140 dossiers | 0,08 | 1,5 | 3 |

Budget : fiches par Haiku + relecture et arbitres par Sonnet + noms par Sonnet ≈ **2,5 à 3 CHF** ; même avec
les fiches par Sonnet on reste sous 10 CHF. La recherche web du nommage (0,01 dollar pièce, jusqu'à 3 par
dossier) coûterait plus que tout le reste : à réserver aux lieux sans nom.

**Ce que la passe « fiche par photo » apporterait au tri**, si elle est lancée *avant* lui (elle est prévue
pour le ménage et la présélection, autant la faire une seule fois, à l'inventaire) et si on lui ajoute trois
champs (`nature` : photo, capture, document, image amusante ; `lieu` : intérieur ou extérieur ; `scène` : un
ou deux mots) :
1. **images reçues** : une vraie photo de personnes le jour d'une sortie va dans la sortie, un document reste
   dans « Reçues » — le cas que les règles ne peuvent pas trancher (§ 4.3) ;
2. **appareil photo sans position** (C5b) : « salon » ou « forêt » décide entre le mois et la sortie ;
3. **fête à la maison** (C8) : gâteau, bougies, sapin, invités — isole l'anniversaire de 8 photos et laisse
   dans le mois les 12 photos banales, ce que le seuil de 10 ne sait pas faire ;
4. **dérive** : une photo « intérieur » à 300 m de la maison est à la maison ;
5. **noms et titres** sans renvoyer d'images : les mots des fiches d'un dossier suffisent au nommage ;
6. **confiance** : des fiches homogènes dans un dossier la montent, deux scènes sans rapport la baissent.

Ce que je ne ferais pas : confier le regroupement lui-même au modèle. Le tri déterministe prend 50 ms, se
teste, et donne toujours le même résultat ; le modèle n'intervient que sur des coutures que le tri lui
présente par leur identifiant (il ne peut ni en inventer ni déplacer une photo), avec réparation et validation
de structure comme partout ailleurs. Fichiers : `aidesSelection.ts` (champs de la fiche), un nouveau
`lib/relectureTri.ts`, `navigateur/ia.ts` inchangé. Effort : 1 à 2 j pour la fiche avancée à l'inventaire, 2 à
3 j pour la relecture du mois. Risque : faible si l'IA reste facultative (sans clé, le tri durci suffit).

---

## 4. Prototype et mesures avant / après [V ; les proportions sont [H]]

`tri/tri_durci.ts` : copie de `decouper()` (mêmes types en entrée et en sortie), dix règles que l'on allume une
par une. **Contrôle** : tout éteint, l'arborescence produite est identique à celle de l'application, octet
pour octet (ligne « contrôle » de `simuler.mjs`).

### 4.1 L'année complète (S1 : 3 604 photos, 124 vraies sorties, maison et 2 lieux connus)

Niveau « un voyage = un dossier ». Coupes : le tri a trop réuni ; fusions : il a trop coupé.

| Variante | Dossiers | Moins de 5 photos | 1 photo | Coupes | Fusions | Précision | Rappel | F1 |
|---|---|---|---|---|---|---|---|---|
| **Application** | **304** | **150 (49 %)** | 62 | 87 | **267** | 92 % | 72 % | 0,81 |
| + taille minimale seule | 210 | 51 (24 %) | 0 | 89 | 175 | 90 % | 76 % | 0,82 |
| + deux appareils seule | 238 | 100 | 50 | 89 | 203 | 92 % | 76 % | 0,84 |
| + près de la maison seule | 250 | 95 | 34 | 85 | 211 | 92 % | 77 % | 0,83 |
| + messagerie à part seule | 302 | 139 | 52 | 59 | 237 | 97 % | 72 % | 0,82 |
| + lieux récurrents seule | 285 | 138 | 60 | 87 | 248 | 90 % | 74 % | 0,81 |
| + calendrier seul | 286 | 140 | 62 | 87 | 249 | 92 % | 74 % | 0,82 |
| + appareil photo seul | 298 | 149 | 61 | 84 | 258 | 92 % | 75 % | 0,83 |
| + jour sans photo / saut de lieu / voisinage | 302 / 308 / 305 | ≈ 150 | ≈ 62 | 87 / 83 / 87 | 265 / 267 / 268 | — | — | 0,81 |
| **Les trois premières** (taille, messagerie, deux appareils) | **175** | **27 (15 %)** | 0 | 65 | **116** | 96 % | 79 % | 0,87 |
| Les cinq premières | 143 | 1 | 0 | 61 | 80 | 95 % | 84 % | 0,89 |
| **Toutes, sans calendrier** | **139** | **1 (1 %)** | 0 | 55 | **70** | 97 % | 89 % | 0,93 |
| Toutes, avec calendrier | 139 | 1 | 0 | 54 | 69 | 98 % | 89 % | 0,93 |

Cas redevenus justes avec toutes les règles : ski en un voyage (était 2), camp en un voyage (3), week-end à
l'appareil photo en un dossier (6), Noël en un dossier (4), fête de deux jours (2), sorties 64 → 71 dossiers
(était 127), activité de chaque semaine 30 → 10 dossiers dont un de 69 photos sur 94.

### 4.2 Autres situations

| Situation | Application | Trois règles | Toutes |
|---|---|---|---|
| S2. Même année **sans maison indiquée** | 277 dossiers, F1 0,47 | — | 139 dossiers, F1 0,93 (maison trouvée seule) |
| S3. Cas idéal (un téléphone, ni appareil photo, ni dérive, ni messagerie) | 198 dossiers, 70 petits, 113 fusions | 152 / 22 / 71 | 120 / 1 / 33 |
| S4a. Autre tirage | 303 dossiers, 149 petits, 270 fusions, F1 0,82 | 178 / 27 / 120, F1 0,87 | 144 / 1 / 76, F1 0,91 |
| S4b. Autre tirage, 8 % de dérive | 318 dossiers, 173 petits, 294 fusions, F1 0,80 | 176 / 29 / 129, F1 0,85 | 139 / 1 / 74, F1 0,91 |

Même dans le cas idéal, un tiers des dossiers sont petits : le défaut ne vient pas seulement du bruit.

### 4.3 Erreurs qui restent avec toutes les règles

- **« Journée chargée »** (le premier poste restant) : sur 11 dossiers de journée à la maison, 2 sont justes
  (Noël, l'anniversaire de 27 photos) et 9 ne le sont pas d'après ma vérité : 5 journées ordinaires de 10 à
  15 photos [H : une famille qui fait un dossier « Neige au jardin » dirait le contraire], 3 où des photos
  sans position d'une sortie suivent le second téléphone resté à la maison, 1 que ma propre règle « au
  quotidien » a fait passer le seuil de 10. L'application en fait 13, dont 4 sont des sorties à l'appareil
  photo versées dans la maison (C5b). Le seuil de 10 ne peut pas savoir : calendrier, fiche, ou simple couture
  montrée dans le mois.
- **Images reçues liées à une sortie** : 44 sont dans « Reçues » au lieu de la sortie (hypothèse : 30 % de
  liées). Et **sur le jeu de 231 photos réelles** (§ 5.3), où les trois images de messagerie étaient rangées
  avec leur sortie, **le prototype fait un peu moins bien que l'application** (F1 0,94 contre 0,97, 4 fusions
  contre 2). C'est le seul recul mesuré, et il dit que cette règle-là dépend de l'habitude de la famille.
- **Activité de chaque semaine** les jours où elle touche une autre sortie (10 dossiers au lieu d'un).
- **Faux voyage** de deux excursions (C12), non corrigé.
- **Sortie à l'appareil photo seul** : isolée (plus dans le mois), mais sans lieu ni nom.

### 4.4 Ce que ces mesures valent

Les mécanismes sont prouvés sur le code réel. Les proportions viennent de mes hypothèses : combien de sorties
ont un second téléphone à la maison (20 sur 60), part des images reçues liées (30 %), où la famille range
trois photos à la place de jeux (au quotidien), si elle fait un seul dossier du foot. Le rang 3 (« deux
appareils ») doit son poids à la première ; le rang 1 tient tant que la famille ne fait pas de dossiers de
deux photos, ce que l'outil dira en une ligne (section 3 de son rapport : tailles des dossiers réels).
Les seuils du prototype (3 photos, 2 h, 2 km, 96 h, 30 km, 15 km) ne sont **pas calibrés**.

---

## 5. L'outil de mesure sur de vraies années

`/tmp/claude-1000/s/237942810752/scratchpad/tri/mesurer_tri.mjs` — un seul fichier, documenté en tête
(`node mesurer_tri.mjs --aide`). Il importe le TypeScript de l'application sans build (conversion intégrée à
Node) et `exifr` depuis `app/node_modules`. À côté de lui, `tri_durci.ts` ajoute les variantes du prototype.
**À copier dans le dépôt pour qu'ils arrivent sur l'autre ordinateur** (par exemple
`docs/reprise_2026-12/scripts/mesure_tri/`) : le dossier temporaire ne voyage pas.

### 5.1 Mode d'emploi

```
cd <dépôt>/app && nvm use            # Node 24 (22.15 au minimum)
node <chemin>/mesurer_tri.mjs "<année rangée à la main>" "<dossier de résultats>" --maison auto
```

- **La maison** : `--maison auto` prend l'endroit photographié le plus de jours et l'écrit dans le rapport,
  avec les quatre suivants, pour vérifier. Sinon `--maison 46.5191,6.6323` (latitude,longitude, rayon de 150 m ;
  `--maison 46.5191,6.6323,100` pour 100 m). Ou `--config <config>/config.json` : tous les lieux connus de
  l'application, les décalages d'horloge et les calendriers actifs. Autres lieux : `--lieu Mamie,46.61,6.52`.
- **Le calendrier** : `--calendrier famille.ics` (répétable ; `--recurrents` pour développer les récurrences).
- `--distance-voyage 50`, `--ignorer Divers,Scans`, `--variante actuel|trois|cinq|durci|toutes`, `--anonyme`
  (numéros à la place des noms, pour partager les résultats), `--app <dépôt>/app` si le script n'est pas lancé
  depuis le dépôt.
- Sans maison, il le dit en capitales et donne les endroits candidats.

### 5.2 Ce qu'il fait et ce qu'il rend

Il liste le dossier (sous-dossiers commençant par `_` ou `.` et `BESTOF` ignorés : ce sont des copies), lit
l'EXIF avec la fonction de l'application (`lireExif`), retient la date avec `dateRetenue`, lance
`decouper` + `arborescence` du dépôt, et compare. Dans le dossier de résultats : `rapport.txt`,
`resultats.json`, `photos.csv` (une ligne par photo : dossier réel, dossier proposé par variante),
`lecture.json` (cache : une relance avec d'autres options prend une seconde). Le rapport donne :

1. ce qui a été lu (photos sans position, datées au jour, **par appareil avec la part située**) ;
2. la maison retenue et les endroits les plus fréquentés ;
3. **le rangement réel : nombre de dossiers et tailles** (la part de vrais dossiers de moins de 5 photos) ;
4. par variante et à deux niveaux (étapes comptées ou non) : dossiers, petits dossiers, **coupes et fusions
   nécessaires**, accord par paires, vraies sorties retrouvées d'un seul tenant, petits dossiers proposés qui
   sont des morceaux d'un vrai dossier plus gros ;
5. **les dix plus gros désaccords, avec leurs dates** (« trop coupé » / « trop réuni ») ;
6. avec un calendrier : combien de vrais dossiers ont un événement, et lesquels le tri actuel a coupés.

Il ne modifie jamais le dossier lu (lecture seule ; refus de démarrer si le dossier de résultats est dedans ;
aucun réseau).

### 5.3 Essais [V]

- **Année synthétique écrite sur disque** (`fabriquer_jeu.mjs` : 3 604 petits JPEG avec un vrai bloc EXIF,
  date, position, modèle ; images de messagerie sans EXIF ; `config.json` et `.ics`) : l'outil retrouve
  exactement les chiffres de la simulation en mémoire (304 dossiers, 150 petits, 87 coupes, 267 fusions ;
  durci 139). Lecture en 1 s. Options essayées : `--config`, `--maison auto` (maison retrouvée à 30 m),
  `--maison LAT,LON` + `--lieu` + `--calendrier`, sans maison, `--anonyme`, refus d'écrire dans le dossier lu.
- **Les 231 photos réelles du parcours** (`scratchpad/parcours/photos`), rangées par moi dans une copie par
  liens (`tri/essai_reel/annee_rangee`, 30 dossiers, 222 photos) : application 28 dossiers pour 26, 0 coupe,
  2 fusions, F1 0,97 ; désaccords : Noël des 24 et 25 coupé en deux (maison le 24, parents le 25 — le
  calendrier le signale), mars coupé par une journée de 11 photos. Empreinte du dossier lu (noms, tailles,
  dates, contenus) identique avant et après.
- Non essayé : HEIC, vraies photos de plusieurs mégaoctets en nombre, Windows (le script n'emploie que des
  fonctions de Node et des chemins construits par `node:path`).

### 5.4 Ce qu'il faut regarder en premier sur une vraie année

1. Section 3 : s'il n'y a presque aucun vrai dossier de moins de 5 photos, la taille minimale est acquise.
2. Section 1 : la part de photos sans position par appareil (poids des règles « appareil photo »).
3. Section 4 : l'écart application / trois / cinq / durci — si « durci » réunit trop (coupes en hausse), les
   seuils sont trop larges pour cette famille.
4. Section 5 : les dix désaccords, à lire avec la personne qui a rangé l'année.
5. Section 6 : combien de vrais dossiers ont un événement court ; en dessous d'un sur cinq, (b) ne vaut pas
   l'effort.
6. Où sont les images de messagerie dans le rangement réel (`photos.csv`, colonne `date` sans heure) : avec
   les sorties, ou à part ? Cela tranche la règle 2.

---

## 6. Avis sur la question de fond

**Le tri entièrement automatique est la bonne idée**, à trois conditions.

1. **Prudent : réunir plutôt que couper.** Pour quelqu'un qui passe ensuite dossier par dossier en enlevant ce
   qu'elle ne veut pas, les deux erreurs ne coûtent pas pareil.
   - *Trop coupé* : chaque dossier en trop est une ouverture, une question (« c'est quoi, `Commune_04.03.25` ? »),
     un nom à donner, et pour le réparer il faut **retrouver l'autre morceau ailleurs** dans la liste. 150
     petits dossiers, c'est l'année qui devient illisible avant d'avoir commencé — exactement ce que les
     treize étapes faisaient payer.
   - *Trop réuni* : rien n'est caché, les photos sont là dans l'ordre du temps, la sélection se fait quand
     même. La réparation est **locale** : un trait à l'endroit où le lieu ou l'heure saute, un clic pour couper.
     Et le quotidien du mois qui avale trois photos de place de jeux correspond aux pages de mois de l'album 2024.
   Donc : fusionner trop, **et montrer les coutures**. Limite à respecter : ne jamais réunir deux choses
   éloignées dans le temps sans raison forte (le lieu récurrent et les « Reçues » sont les deux exceptions, à
   montrer comme telles).
2. **Une question avant, une seule obligatoire** : « Vos photos sont surtout prises ici : c'est la maison ? »
   (trouvée seule, un clic). Sans elle tout s'effondre (F1 0,47). Facultatif et rentable : nommer deux ou trois
   lieux fréquents proposés (« 19 jours ici : chez qui ? »), donner le calendrier. Aucune autre validation
   avant d'écrire les dossiers : tout est réversible.
3. **Dire quand il n'est pas sûr.** Le tri sait pourquoi il hésite (photos sans position, nuit sans photo,
   journée chargée sans événement). Le montrer coûte moins cher que trois étapes qui redemandent tout.

Pour les images sans heure, la meilleure réponse n'est peut-être pas un dossier : les attacher au **jour**
(« 3 images reçues ce jour-là », au bas de la sortie du jour ou du mois) évite à la fois de les mêler et de
les éloigner. C'est une question d'écran autant que de tri.

**Ordre proposé** : (1) lancer `mesurer_tri.mjs` sur une ou deux années rangées, sur l'autre ordinateur ;
(2) régler les seuils et garder les règles qui tiennent ; (3) porter les règles de (a) dans `tri.ts` avec
l'année synthétique en test de qualité ; (4) coutures et confiance (c) avec le nouvel écran « Une sortie » ;
(5) fiche par photo avancée à l'inventaire, puis relecture du mois (d) ; (6) le calendrier comme nom et
comme preuve, sa règle de découpage seulement si l'étape 1 la justifie.

---

## 7. Fichiers

Dans `/tmp/claude-1000/s/237942810752/scratchpad/tri/` :

| Fichier | Rôle |
|---|---|
| `mesurer_tri.mjs` | l'outil de mesure (§ 5) ; contient aussi le chargeur du TypeScript de l'application et les fonctions de comparaison |
| `tri_durci.ts` | le prototype : `decouperDurci()`, réglages `AUCUN`, `TROIS`, `CINQ`, `TOUS`, seuils `SEUILS` |
| `annee.mjs` | l'année synthétique avec sa vérité et son calendrier ; hypothèses marquées « HYPOTHÈSE » |
| `simuler.mjs`, `sortie_simulation.txt` | tableaux du § 4 (`node simuler.mjs --detail`) |
| `glouton.mjs`, `sortie_glouton.txt` | classement du § 3 |
| `cas.mjs`, `sortie_cas.txt` | les seize cas du § 2 |
| `fabriquer_jeu.mjs` | écrit l'année synthétique sur disque (JPEG avec EXIF, configuration, calendrier) |
| `essai_synthetique/`, `essai_reel/` | les deux jeux d'essai de l'outil et leurs résultats |

Tout se lance depuis ce dossier avec Node 24 (`source ~/.nvm/nvm.sh && cd <dépôt>/app && nvm use`, puis
`node simuler.mjs`). Non fait : aucune vraie photo de la famille n'a été vue ; aucun seuil du prototype n'est
calibré ; l'interface des coutures et la relecture par l'IA ne sont que décrites.
