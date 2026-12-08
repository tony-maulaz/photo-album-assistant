# Rapport technique — regard extérieur sur « Album photos »

Date : 08.12.2026. Jugement porté **sur le code** (`app/src`, `app/tests`, `app/outils`, `app/package.json`, `config.exemple/`), sans m'appuyer sur `docs/`.

## 0. En bref

L'application est un travail d'ingénierie soigné (plan annulable, synchronisation sûre de la sortie, cache et budget IA, 519 tests), mais elle est construite sur une thèse qui joue contre le gain de temps : **tout est proposé, rien n'est décidé, et chaque famille de propositions a sa propre étape de relecture**. Rien n'est écrit dans la sortie avant la treizième étape, et il n'existe aucun mode « fais au mieux, je corrigerai ».

Trois constats dominent :

1. **Le parcours** : 11 validations d'étape, un « Ranger les photos » et une confirmation d'écriture séparent le choix du dossier du premier fichier écrit. Le plus long (la sélection pour l'album) est entièrement manuel.
2. **Le regroupement sur-segmente**, et quatre étapes entières (Lieux et sorties, Petits dossiers, Nommage, Consolidation) servent à réparer à la main ce qu'il produit. Sur une année synthétique de 3 125 photos, il sort 218 dossiers dont 105 de moins de 5 photos (simulation décrite au § 2.4).
3. **L'IA est en marge** : 16 aides lancées une à une, aucune ne retient de photo pour l'album, alors que tout lancer coûterait de l'ordre de 10 à 20 CHF pour 1 000 photos, et l'essentiel 1 à 2 CHF.

La plateforme (fichier HTML en `file://`) n'est pas la cause première. Elle ajoute des frottements réels (accès redemandés, clé API à ressaisir, HEIC illisible, attente d'OpenStreetMap), mais changer de plateforme sans changer de parcours ne convaincrait pas davantage.

Ce que je ferais : garder presque tout `app/src/lib/`, remplacer les treize étapes par **trois écrans** (Déposer, Revoir, Album) autour d'un pilote automatique qui écrit une sortie réversible dès le premier clic. Effort : une à deux semaines au rythme actuel du projet, dont la moitié en essais sur de vraies photos.

### Ce que j'ai fait, et ce que je n'ai pas fait

- **Lu** : les 13 pages, `lib/tri.ts` en entier, `floues.ts`, `nettete.ts`, `phash.ts`, `doublons.ts`, `fragments.ts`, `consolidation.ts` (en partie), `nommage.ts` (en partie), `source.ts`, `dates.ts`, `plan.ts` (signatures), la couche `navigateur/` (IA, analyses, miniatures, synchro, dossiers, Nominatim), le worker, la table des tarifs, les consignes.
- **Exécuté** (hors de `app/`, en lecture seule, Node 24) : `decouper()` et `arborescence()` de `lib/tri.ts` sur une année synthétique, et la classe `Analyses` avec un worker simulé. Scripts : `/tmp/claude-1000/s/237942810752/scratchpad/sim/sim.ts` et `/tmp/claude-1000/s/237942810752/scratchpad/sim/b1.ts`.
- **Pas fait** : ni build, ni `npm test`, ni essais Playwright, ni essai sur de vraies photos. Je n'ai donc mesuré ni la netteté ni les rafales sur des images réelles : tout ce que je dis de leur taux d'erreur est un raisonnement, signalé comme tel.

Dans la suite, **[V]** = vérifié dans le code ou par exécution, **[S]** = supposé ou estimé.

---

## 1. Ce qui est automatique, ce qui est demandé à l'humain

Les 13 étapes sont définies dans `app/src/navigateur/projet.ts:12-26`. Pour un dossier en vrac, toutes sont dans le parcours (`projet.ts:48-50`) ; « Dossiers » saute s'il n'y a pas de sous-dossier.

| # | Étape | Calculé seul [V] | Demandé à l'utilisateur [V] |
|---|---|---|---|
| 1 | Projet | — | Deux sélecteurs de dossier, puis « Créer le projet » (`ui/pages/Projet.tsx:200-206`). Nom, contexte, budget facultatifs. |
| 2 | Inventaire | Lecture des fichiers, EXIF, dates, puis analyse (netteté, empreinte, copies, rafales) lancées sans clic (`Inventaire.tsx:163-169`, `ui/analyseDossier.ts:74-131`) | Attendre, puis « Valider et continuer » (bouton inactif pendant l'analyse, `Inventaire.tsx:362`). Rien à décider : l'écran le dit lui-même (`Inventaire.tsx:71`). |
| 3 | Dossiers | Choix par défaut « garder et nettoyer » (`ui/projets.ts:113-115`) | Un choix par sous-dossier, puis valider. |
| 4 | Photos floues | Proposition par seuil (60) | Régler ou non, puis valider. **Valider applique le seuil** : tout ce qui est dessous part dans « Mis de côté » (`Floues.tsx:362-371`, `lib/floues.ts:168-194`). |
| 5 | Doublons | Copies exactes et rafales trouvées, la plus nette proposée | Accepter groupe par groupe ou par lot (« Accepter les N propositions », `Doublons.tsx:1646-1653`), puis valider. Un groupe non accepté garde toutes ses photos. |
| 6 | Tri automatique | Aperçu en direct du découpage | Indiquer la maison (sinon aucun voyage, `TriAuto.tsx:353`), ce qui demande un troisième dossier, `config/` (`LieuxFrequents.tsx:132-136`). Puis « Ranger les photos » (`TriAuto.tsx:373`), puis valider (`Tri.tsx:68-69`). |
| 7 | Lieux et sorties | — | Relire l'arborescence, déplacer à la main, valider. C'est cette validation qui déverrouille la sortie (`projet.ts:66-69`, `App.tsx:57-67`). |
| 8 | Petits dossiers | Voisins dans le temps, cas « évidents » | Un petit dossier à la fois (`PetitsDossiers.tsx:1-9`), ou les évidents d'un coup. |
| 9 | Nommage | Noms du calendrier, du lieu ; noms IA si lancée | Une carte par dossier ; lots « noms sûrs de l'IA » et « nom du calendrier » (`Nommage.tsx:624-638`). |
| 10 | Consolidation | Sorties coupées, petits voyages, mêmes événements | Une proposition à la fois (`Organisation.tsx:1-7`). |
| 11 | Sélection | Piles, redondances, indicateurs | **Tout.** « Ils éclairent le choix, sans jamais choisir » (`lib/selection.ts:1-2`). |
| 12 | Album | Ordre, sections, pagination | Légendes, réglages ; valider impossible sans photo retenue (`Album.tsx:573`). |
| 13 | Création de la sortie | Plan de copie, bilan « rien ne se perd » | « Créer / mettre à jour la sortie » puis confirmer « Écrire » (`Sortie.tsx:99-107`). |

**Combien de validations avant le premier fichier écrit ?** [V] Par le chemin guidé (« Valider et continuer », `ui/etat.ts:327-335`) : création du projet, puis 10 validations (Inventaire, Floues, Doublons, Tri, Lieux, Petits dossiers, Nommage, Consolidation, Sélection, Album), plus « Ranger les photos », plus « Créer la sortie », plus la confirmation. Soit **14 actions obligatoires au minimum**, sans compter les deux ou trois sélecteurs de dossier et leurs demandes d'autorisation, ni l'étape Dossiers.

**Impasse du chemin guidé** [V] : qui veut seulement trier, sans album, arrive à l'étape Album avec un bouton inactif (« Aucune photo dans l'album », `Album.tsx:573-574`). La seule issue est la frise des étapes.

**Raccourci non signalé** [V] : la frise laisse aller à n'importe quelle étape (`composants/Cadre.tsx:100-103`), seule la sortie est verrouillée (`Cadre.tsx:85`). Le minimum réel est donc : créer le projet, attendre l'analyse, étape 6 « Ranger les photos », étape 7 « Valider », étape 13 « Créer » puis « Écrire ». Cinq actions, mais rien dans l'interface n'y invite.

**Un résultat en un clic ?** Non [V]. Aucune fonction n'enchaîne inventaire, tri et écriture. C'est le manque le plus visible pour quelqu'un qui juge le gain de temps en cinq minutes.

---

## 2. Qualité du regroupement

### 2.1 Ce que fait le code [V]

`decouper()` (`lib/tri.ts:449-589`) est une segmentation chronologique ancrée sur la maison, pas un regroupement spatial :

1. **Moments** : photos triées par date ; coupure après 3 h sans photo (`TROU_MOMENT_H`, `tri.ts:347`) ou dès qu'une photo située passe de « maison » à « dehors » (`tri.ts:466-477`). « Maison » = dans le rayon du lieu connu marqué domicile (80 m dans `config.exemple/config.json`, 150 m quand il est créé depuis l'écran, `LieuxFrequents.tsx:152`).
2. **Voyages** : moments à plus de 50 km de la maison qui s'enchaînent, 36 h au plus entre deux, sans photo située à la maison entre eux, sur au moins deux jours (`tri.ts:514-535`). Étapes par lieu à 10 km (`tri.ts:599-625`).
3. **Sorties** : tout autre moment dehors ; le même endroit (5 km) dans les 24 h sans retour reste la même sortie (`tri.ts:549`).
4. **Maison** : un dossier par mois ou par semaine, une journée de 10 photos ou plus à part (`tri.ts:563-585`).

Le **calendrier ne découpe rien** : il ne fait qu'afficher un titre quand la moitié des photos tombent pendant un événement (`tri.ts:784-792`), puis propose des noms au Nommage et des réunions à la Consolidation. Le DBSCAN (`composantesGps`, `tri.ts:216-258`) est en réalité un calcul de composantes connexes (`min_samples = 1`) et ne sert plus qu'à suggérer les lieux fréquents (`tri.ts:1011`).

### 2.2 Est-ce solide ?

La structure est la bonne : pour des photos de famille, « moments, puis voyages par éloignement de la maison, puis sorties » vaut mieux qu'un DBSCAN purement spatial, et la détection des voyages au téléphone fonctionne (dans ma simulation, les deux semaines d'été sortent en un voyage à trois étapes).

Ce qui manque par rapport à un regroupement spatio-temporel classique, c'est **la tolérance au bruit** :

- **Aucune taille minimale** : un moment d'une photo dehors devient un dossier. ST-DBSCAN, avec un `min_samples`, classerait ces points comme bruit et les rattacherait.
- **Aucune hystérésis** sur maison ↔ dehors : une seule position qui dérive hors du rayon coupe le moment en trois (`tri.ts:473`).
- **Seuils fixes** (3 h, 36 h, 5 km, 10 km) sans adaptation au rythme de prise de vue.
- **Photos sans position** traitées par des règles ad hoc (voir 2.3).

Signe que l'auteur le sait : trois couches de regroupement se suivent, chacune avec ses seuils et sa relecture humaine. Le tri, puis les petits dossiers de moins de 5 photos (`fragments.ts:28`), puis les « sorties coupées » et « petits voyages » de la Consolidation (`consolidation.ts:309-339`, `:713-722`). Les deux dernières réparent la première.

### 2.3 Où il se trompe [V par exécution, sauf mention]

- **Images WhatsApp** : leur date vient du nom, au jour près (`dates.ts:70-71`, `source.ts:63-70`), et compte pour midi (`tri.ts:268-272`). Seule ce jour-là, l'image forme un dossier `Sans_lieu_JJ.MM.AA` (`tri.ts:502-505`, `:759-761`). S'il y a une sortie le même jour, elle est **versée dans le dossier de la sortie** (`tri.ts:495-512`).
- **Petits moments près de la maison** (place de jeux, école, promenade) : hors du rayon, donc une sortie chacun.
- **Dérive du GPS à l'intérieur** : une position à 200–600 m crée une « sortie » d'une photo, nommée d'après la commune.
- **Appareil photo sans GPS** : deux moments non situés ne sont jamais réunis (`tri.ts:549` exige deux moments situés). Un week-end de trois jours donne six dossiers `Sans_lieu_…` et `…_b`.
- **Un jour sans photo dans un voyage** : au-delà de 36 h, le voyage est coupé en deux (`tri.ts:526`).
- **Sans maison indiquée** : aucun voyage, tout en sorties (`tri.ts:447`). L'été de la simulation éclate en 19 dossiers.
- **Deux téléphones versés dans le même dossier** [S pour la fréquence] : les positions alternent, la machine à états maison/dehors bascule à chaque photo.

Ces petits dossiers ne se règlent pas d'un clic à l'étape suivante : le « cas évident » exige une distance connue et refuse un voisin qui est un lieu connu, donc la maison (`fragments.ts:186-197`). Ni les `Sans_lieu` de WhatsApp ni les dérives autour de la maison n'y entrent.

### 2.4 Simulation [V par exécution ; les hypothèses sont les miennes]

Année synthétique : 180 prises à la maison (1 à 8 photos, GPS bruité de 25 m, 15 % sans GPS), 60 sorties locales, 15 visites chez les grands-parents, 40 petits moments à 300 m–1,5 km, deux semaines d'été à 500 km (30 % des photos sans GPS), une semaine de ski avec un jour sans photo, un week-end au téléphone, un week-end à l'appareil photo, Noël, 150 images WhatsApp. Noms de lieux remplacés par « Commune ».

| Scénario | Photos | Dossiers | Moins de 5 photos | 1 photo | Voyages |
|---|---|---|---|---|---|
| A. Référence : maison à 150 m, 3 % de positions qui dérivent | 3 125 | 218 | 105 (48 %) | 69 | 4 (le ski coupé en deux) |
| C. Sans maison indiquée | 3 125 | 257 | 77 | 44 | 0 |
| D. Cas idéal : ni dérive, ni WhatsApp | 2 963 | 151 | 43 | 21 | 4 |
| E. Comme A, second téléphone à la maison pendant 20 sorties | 3 196 | 230 | 107 | 65 | 4 |

Dans A, les 105 petits dossiers viennent de : 49 `Sans_lieu` d'images WhatsApp, 33 petits moments près de la maison, une vingtaine de photos prises à la maison dont la position a dérivé. Les 150 images WhatsApp finissent dans 105 dossiers différents, dont 38 dossiers de sortie et 6 de voyage.

Limites : ce sont des données inventées. Les proportions réelles dépendent de la famille. La simulation prouve les mécanismes, pas les chiffres exacts. Aucun test du dépôt ne mesure ce résultat : `tests/tri.test.ts` vérifie chaque règle et la vitesse (`:328`), jamais le nombre de dossiers produits sur une année.

---

## 3. Floues et doublons

### 3.1 Floues

- **Méthode** [V] : variance du Laplacien sur l'image grise à 1 024 px, seuil absolu 60 (`lib/floues.ts:18`, `lib/nettete.ts:16-33`).
- **Faux positifs attendus** [S, propriétés connues de cette mesure] : scènes peu texturées (ciel, neige, brouillard, nuit), portraits à fond flou, gros plans. **Faux négatifs** : photos bruitées à haute sensibilité, bougé léger. Un seuil unique ne distingue pas « floue » de « lisse ».
- **Le seuil calibré s'applique à une autre mesure que celle des tests** [V] : la production passe par la « voie rapide », où le navigateur réduit l'image au décodage (`workers/analyse.worker.ts:128-137`, `resizeQuality: 'low'`). Le portage fidèle à OpenCV (`nettete()`, `lib/redimension.ts`) n'est appelé que par la page d'essais de la phase 0 (`src/proto/photos.ts:136`, `src/proto/dossier.ts:283`). Les tests « identique à OpenCV » (`tests/nettete.test.ts:50-61`) valident donc un chemin que l'application n'emprunte pas. L'écart a été mesuré à la main par la page d'essais, aucun test ne le borne.
- **Charge** : valider l'étape écarte d'un coup tout ce qui est sous le seuil (`Floues.tsx:362-371`). C'est rapide, réversible (rien n'est supprimé), mais la relecture d'une grille triée par netteté reste à faire si l'on veut éviter les faux positifs.

### 3.2 Doublons

- **Copies exactes** [V] : SHA-256 calculé seulement pour les fichiers de même taille (`ui/analyseDossier.ts:35-38`), plus les copies réduites WhatsApp par empreinte perceptuelle (`lib/doublonsExacts.ts:1-10`). Sûr pour le SHA-256.
- **Rafales** [V] : pHash 64 bits, distance de Hamming ≤ 12, à moins de 10 minutes, regroupement glouton, par journée (`lib/doublons.ts:19-28`, `:58-79` ; `navigateur/doublons.ts:69-81`). La photo gardée est **la plus nette** (`doublons.ts:74`).
- **Risques** [S] : à 12 bits sur 64, deux photos différentes de même structure (horizon, neige, scène sombre) peuvent se confondre ; la fenêtre de 10 minutes limite le risque. Surtout, « la plus nette » n'est pas « la meilleure » : yeux fermés, regard ailleurs. C'est pour cela qu'une aide IA à part existe (IA16, `Doublons.tsx:116-122`).
- **Charge** [S] : dans des photos de famille, une part notable des photos appartient à une rafale. Pour 3 000 photos, compter plusieurs centaines de groupes à regarder, ou accepter par lot sans regarder.
- **La page** [V] : `Doublons.tsx` fait 2 573 lignes, dont un seul composant de 685 lignes (`ListeGroupes`, `:1194-1879`). Quatre onglets, trois façons de grouper, choix en attente puis acceptation. C'est l'écran le plus coûteux à maintenir pour une décision qui pourrait être automatique et réversible.

### 3.3 Défaut bloquant trouvé [V par exécution]

Une photo que le navigateur ne décode pas (HEIC, TIFF, fichier abîmé) n'est jamais marquée comme traitée : l'erreur est comptée mais rien n'est enregistré (`navigateur/analyses.ts:51-58`), donc `manquantes()` la rend à chaque fois (`analyses.ts:30-32`). Conséquences lues dans le code :

- « Valider et continuer » de l'Inventaire reste inactif pour toujours (`Inventaire.tsx:362`, via `analyseAFaire`, `ui/analyseDossier.ts:40-42`) ;
- les rafales ne sont jamais cherchées (`analyseDossier.ts:51-52`) ;
- les copies exactes ne sont jamais calculées (`ui/copiesExactes.ts:67`).

Reproduit avec un worker simulé : après deux passages, la photo est toujours « à analyser ». Non reproduit dans un vrai navigateur.

---

## 4. L'IA

### 4.1 Ce qui est envoyé [V]

Des images JPEG réduites, en base64, jamais les originaux : photos seules à 768 ou 1 024 px, ou planches-contact (`navigateur/claude.ts:52-67`, `navigateur/executeur.ts`). Avec elles : nom de lieu, dates, nombre de photos, titres du calendrier, contexte du projet. Recherche web facultative pour le nommage et les textes d'album. Réponses réparées puis validées (`lib/doublons.ts:109-163`), mises en cache par identité de photo (`navigateur/ia.ts:200-211`), budget vérifié avant chaque appel (`ia.ts:216-219`). Appels directs, trois à la fois (`ia.ts:17`) ; ni traitement par lots ni cache de consigne (`FACTEUR_LOTS` est défini mais jamais utilisé, `lib/tarifs.ts:31`).

### 4.2 Modèles [V]

Par défaut : `claude-haiku-5-5` (rapide), `claude-sonnet-5-5` (standard), `claude-opus-5-5` (avancé) (`navigateur/reglages.ts:21-22`). Seize aides (IA1 à IA16), chacune à son étape : Haiku pour les étiquettes et les rafales, Opus pour les textes et la couverture, Sonnet pour le reste (`AidesTri.tsx:40,117`, `PetitsDossiers.tsx:59`, `Nommage.tsx:92`, `Organisation.tsx:104`, `Doublons.tsx:93,116`, `AidesPhotos.tsx:95,135,181,224,416,477,523`).

### 4.3 Coût pour 1 000 photos [S : calcul à la main avec les formules d'estimation du code, non exécuté]

Hypothèses : 60 journées, 60 dossiers, 20 sections d'album, 15 % de photos en rafales.

| Aide | Modèle | Ordre de grandeur |
|---|---|---|
| Étiqueter les photos (IA8) | Haiku 5.5 | 0,15 à 0,20 USD |
| Choisir dans les rafales (IA16) | Haiku 5.5 | quelques centimes |
| Nommer les sorties (IA4) | Sonnet 5.5 | 1,4 USD sans recherche web, 4 USD avec |
| Doublons « même scène » (IA7) | Sonnet 5.5 | 4 USD |
| Apprécier les photos (IA9) | Sonnet 5.5 | 5 USD |
| Titres et légendes (IA12, IA13) | Opus 5.5 | 2 à 3 USD |
| Les autres | Sonnet, Opus | 1 à 2 USD en tout |

Tout lancer : 15 à 18 USD, soit 12 à 15 CHF au taux de la table. Le budget par défaut est de 50 CHF. **Le coût n'est pas un obstacle** et ne justifie pas à lui seul le « à la carte ».

### 4.4 Est-elle là où elle ferait gagner du temps ?

Non, et c'est un choix de conception, pas un oubli [V] :

- **Nommer** : oui, l'aide existe et accepte en lot les noms sûrs. Mais elle se lance à l'étape 9, après trois étapes de rangement manuel.
- **Meilleure d'une rafale** : oui (IA16), mais à lancer à part, puis à accepter.
- **Proposer une sélection d'album** : non. « Apprécier » dit de lui-même « Sert à trier, jamais à cocher » (`AidesPhotos.tsx:138`) ; « Trouver la meilleure » ne s'applique qu'à 2 à 12 photos déjà sélectionnées (`AidesPhotos.tsx:184`).

Seize boutons, seize estimations, seize confirmations possibles : l'IA ne change pas l'expérience d'ensemble. S'y ajoute la clé API, gardée le temps de l'onglet par défaut (`navigateur/cle.ts:1-3`, `:25`), donc à ressaisir à chaque séance.

### 4.5 Table des tarifs : à vérifier

La table (`lib/tarifs.ts:21-27`, relevée le 21.10.2026 d'après son en-tête) **concorde** avec la référence dont je dispose (table en cache datée du 03.11.2026) pour les cinq modèles. Je ne l'affirme pas au-delà : à revérifier sur la page des tarifs. Points précis :

1. **Haiku 5.5 au-delà de 100 000 jetons d'entrée** : ma référence indique un tarif plus élevé (0,50 / 2,50 USD). Le commentaire de la table le mentionne (`tarifs.ts:11`), mais `coutUSD` ne le calcule pas (`tarifs.ts:46-53`).
2. **Outil de recherche web** : le code choisit `web_search_20260209` ou `web_search_20250305` (`lib/nommage.ts:62-73`). Ma référence cite une version plus récente (`web_search_20260318`), et l'expression qui choisit la version exclut `claude-haiku-5-5`.
3. **Sortie estimée à 1 500 jetons par appel, « réflexion comprise »** (`nommage.ts:146`) : la requête n'envoie pas de paramètre de réflexion (`ia.ts:236-253`), et d'après ma référence elle est active par défaut sur les modèles 5.5. À comparer aux consommations réelles du journal.
4. **Formule des jetons d'image et côté maximal de 2 576 px** (`tarifs.ts:56-59`) : je n'ai pas de quoi la confirmer.
5. **Modèles « anciens »** (Haiku 4.5, Sonnet 4.6) : vérifier qu'ils sont encore servis.
6. **Prix de la recherche web** (0,01 USD) et **taux USD/CHF fixe** de 0,8 (`reglages.ts:23`).

---

## 5. Contraintes de plateforme

| Contrainte | État dans le code | Coût pour l'expérience |
|---|---|---|
| **Accès aux dossiers redemandé à chaque séance** | Écran « Bonjour ! » avec jusqu'à trois autorisations : configuration, source, sortie (`Accueil.tsx:37-67`, `ui/projets.ts:290-302`) [V] | **Élevé** : le premier écran de chaque séance est une formalité de sécurité. Chrome propose depuis peu des autorisations durables ; à vérifier qu'elles valent en `file://` [S]. |
| **HEIC** | Classé « photo » (`lib/fichiers.ts:6`), EXIF lu, mais non décodé : vignette absente (`miniatures.ts:117-123`), image « photo illisible » envoyée à l'IA (`executeur.ts:42-55`), et analyse bloquée (§ 3.3) [V] | **Bloquant si la famille a des iPhone.** `config.exemple` cite des Samsung, qui écrivent du JPEG par défaut : peut-être sans objet ici [S]. |
| **RAW** | Extensions absentes : rangés comme « autres fichiers » [V] | Faible pour une famille au téléphone. |
| **Vidéos** | Datées par leurs métadonnées, rangées près des photos à 3 h (`tri.ts:921-944`), sans vignette (`GrillePhotos.tsx:107`) ni doublons [V] | Moyen : on trie des vidéos sans les voir. |
| **Live Photos** | Aucun appariement photo + vidéo [V] | Faible à moyen. |
| **Noms de lieux** | OpenStreetMap, une requête toutes les 1,1 s, jusqu'à deux par lieu (`nominatim.ts:9`, `:68-78`) [V] | **Moyen** : 130 sorties, c'est 2 à 5 minutes d'attente au milieu du tri, et une dépendance au réseau. |
| **Copie de la sortie** | Flux par fichier, 4 en parallèle, reprise possible, déplacements instantanés (`synchro.ts:113-126`, `:164`) [V] | Correct. Double l'espace disque, et les dates de fichier des copies ne sont pas conservées [S]. |
| **État du projet** | `plan.json` entier réécrit 400 ms après chaque geste (`ui/etat.ts:215-234`) [V] | Faible à 3 000 photos ; plusieurs Mo par écriture à 20 000 [S]. |
| **Mémoire et vitesse** | Grille virtualisée (`GrillePhotos.tsx:1`), vignettes en IndexedDB, 800 en mémoire (`miniatures.ts:50`), workers (cœurs − 1, 8 au plus, `workers.ts:23`) [V] | Bien conçu. Durée d'analyse de 20 000 photos non mesurée ici ; `outils/essai_echelle.mjs` existe pour cela. |
| **Workers classiques, pas d'OPFS** | Contournés proprement (`vite.config.ts:22-24`, `cacheMiniatures.ts:1-3`) [V] | Nul pour l'utilisatrice. |

**Les plus coûteuses** : l'écran d'autorisations à chaque séance, la clé API à ressaisir, HEIC si le cas se présente, l'attente d'OpenStreetMap.

**Qu'apporterait une autre forme ?**

- **Application de bureau (Tauri ou Electron)** : accès durable aux dossiers, HEIC et vignettes vidéo par bibliothèques natives, clé rangée dans le trousseau du système, copie rapide avec dates conservées. Coût : un installateur à signer et à mettre à jour, une semaine de portage au moins. Elle règle les frottements, pas le parcours.
- **Petit service local** : mêmes gains, plus fragile à installer pour une non-informaticienne. Je l'écarte.
- **Traitement de fond + une seule page de revue** : c'est la bonne idée, et **elle ne demande pas de quitter le navigateur**. Les fonctions de `lib/` sont pures : le traitement de fond peut tourner dans la page actuelle (c'est ma proposition au § 8), et les mêmes fonctions tourneraient sous Node le jour où un script nocturne serait voulu.

Mon ordre : changer le parcours d'abord, dans le fichier HTML actuel ; ajouter un décodeur HEIC embarqué si la famille en a besoin ; ne passer à Tauri que si l'écran d'autorisations reste le dernier irritant.

---

## 6. Complexité

### 6.1 Répartition [V, lignes comptées]

| Partie | Lignes |
|---|---|
| Logique pure `src/lib` | 11 555 |
| Couche navigateur `src/navigateur` + worker | 3 000 |
| Interface `src/ui` (TS et TSX) | 20 727 |
| Styles `src/ui` (CSS) | 10 282 |
| Traduction anglaise `src/traductions` | 3 401 |
| Prototype de la phase 0 `src/proto` | 2 189 |
| Tests unitaires `tests/*.test.ts` (41 fichiers, 519 cas) | 7 621 |
| Essais et captures `outils/` | 9 192 |

L'interface pèse **31 000 lignes contre 14 500 de logique**, soit un rapport de 2,1. Les plus gros fichiers : `style.css` (4 299), `outils/essai_cadre.mjs` (2 992), `Doublons.tsx` (2 573), `outils/essai_vrac.mjs` (2 407), `styles/cadre.css` (1 394), `tri.ts` (1 028).

L'historique le confirme [V] : sur 97 commits, ceux du 27 au 31 octobre portent presque tous sur l'apparence (charte, badges, cadre commun, forme des boutons). La dernière modification du regroupement date du 26.

### 6.2 Code dupliqué ou mort [V]

- `src/proto/` (2 189 lignes) : page d'essais de la phase 0, encore construite par `npm run build` (`package.json`, `vite.config.ts:8`). Elle seule utilise le chemin « fidèle » du worker (`analyse.worker.ts:34-93`) et `lib/redimension.ts`.
- `grouper()` (`tri.ts:281-340`) : sa moitié « lieux connus » n'est plus jamais exercée (appel unique avec une liste vide, `tri.ts:1011`). La recherche du lieu connu le plus proche est écrite trois fois (`tri.ts:285-298`, `tri.ts:453-462`, `lieuxNommes.ts:28-35`).
- `estObjet`, `entier`, `jetonsPlanche`, l'empreinte FNV : deux à quatre copies chacun (`doublons.ts:165-170,390`, `nommage.ts:77,90,99,131`, `aidesSelection.ts:68,169,180`, `config.ts:28`, `miniatures.ts:19`, `navigateur/doublons.ts:83`).
- `prereglages` de la configuration : plus utilisés, mais encore exigés à la lecture (`config.ts:39`, `ui/projets.ts:260-265`).
- Migration des projets à 11 et 12 étapes (`projet.ts:76-92`) pour une application d'une semaine et d'une famille.
- La logique importe l'interface : `lib/plan.ts:7`, `floues.ts:11`, `inventaire.ts:5`, `groupesDoublons.ts:16`, `rapport.ts:3`, `reunions.ts:13` importent `ui/format`. Sans gravité, mais cela contredit « fonctions pures dans `lib/` ».

### 6.3 Part consacrée à des cas rares [V pour l'existence, S pour la rareté]

Traduction anglaise complète (2 627 textes marqués), langue de sortie par projet, tri en plusieurs fois avec mise à jour de l'inventaire, traitement à quatre valeurs par sous-dossier, badges d'origine de chaque décision (« vous », « application », « IA », « avant »), reprise des décisions des anciens scripts, onglet et réglages par étape, recadrage et rotation, trois modèles réglables. Chacune se défend ; ensemble, elles expliquent les 47 000 lignes.

### 6.4 Ce qui peut partir sans perte pour l'utilisatrice

- Les étapes 3, 7, 8, 10 comme écrans séparés (remplacées par la revue unique du § 8) ; l'étape 2 comme étape à valider.
- `src/proto` et le chemin fidèle du worker, une fois l'écart de la voie rapide borné par un test.
- Les migrations, les préréglages, la moitié morte de `grouper()`.
- Douze des seize boutons d'aide IA, fondus dans le pilote automatique.
- La traduction anglaise, **si** le but est la famille. Le dépôt a une licence et un guide de contribution : si une publication est visée, elle se garde.

Ordre de grandeur [S] : 15 000 à 20 000 lignes en moins, surtout dans `ui/` et les styles.

### 6.5 Les tests couvrent-ils ce qui compte ?

Ils couvrent bien **ce que le code fait** : opérations du plan, synchronisation, bilan, réparation des réponses IA, dates, calendrier. Ils couvrent mal **si le résultat est bon** :

- aucun test ne mesure le nombre ou la taille des dossiers sur une année ;
- la netteté et l'empreinte sont testées contre les scripts Python sur un chemin que la production n'utilise pas (§ 3.1) ;
- aucun test ne couvre une photo illisible (§ 3.3) ;
- presque aucun test n'importe `src/ui` (4 fichiers sur 41) ; l'interface dépend des essais Playwright, hors de `npm test`, dont 4 000 lignes vérifient la charte visuelle ;
- aucune mesure du temps passé par l'utilisatrice, qui est pourtant le critère de réussite.

---

## 7. Verdict

**L'architecture sert-elle l'objectif « gagner du temps » ?** L'architecture logicielle, oui : un plan en mémoire, des opérations annulables, une écriture idempotente à la fin. Le découpage en treize étapes, non. Il sert un autre objectif, « ne rien décider à la place de l'utilisatrice », et il le sert très bien. Les deux objectifs se contredisent, et le code a tranché pour le second.

Concrètement, pour l'année simulée, le chemin demande : une centaine de petits dossiers à décider, environ 130 sorties à nommer, des centaines de rafales à accepter, des propositions de réunion une à une, puis 3 000 photos à regarder pour l'album. Mon estimation [S] : trois à cinq heures de relecture, pour un résultat qu'un tri manuel dans l'explorateur n'obtient pas beaucoup plus lentement. C'est ce que l'utilisatrice a vu.

### Les trois faiblesses de fond

1. **La thèse du parcours** : prévisualiser et valider avant d'agir, treize fois. Comme la source n'est jamais modifiée et que rien n'est supprimé, la sécurité est déjà acquise ; la validation préalable ne protège de rien et coûte tout. Il faut l'inverse : agir, montrer, laisser corriger.
2. **Un regroupement qui sur-segmente, réparé à la main** : pas de taille minimale, pas d'hystérésis, WhatsApp à midi, photos sans GPS éparpillées. Quatre étapes existent pour compenser. Corriger l'algorithme supprime ces étapes.
3. **L'automatisation en marge** : l'IA est facultative, morcelée, interdite de sélection ; le travail le plus long reste manuel. S'y ajoute une dépense d'effort tournée vers l'apparence (cinq jours sur sept) plutôt que vers la qualité du résultat.

### Ce que je garderais absolument

- `lib/plan.ts` : plan, transactions, historique annulable.
- `lib/sortie.ts` + `navigateur/synchro.ts` : écriture idempotente, déplacements, bilan « rien ne se perd ». C'est la meilleure brique du projet, et c'est elle qui rend possible un mode automatique sans risque.
- `lib/source.ts`, `lib/dates.ts`, `lib/video.ts`, `navigateur/exif.ts` : dates et positions depuis l'EXIF, le nom, la vidéo.
- `lib/tri.ts` (`decouper`, `arborescence`) : la structure est bonne, à durcir.
- `lib/phash.ts`, `lib/doublons.ts` (rafales), `lib/doublonsExacts.ts`.
- `lib/ics.ts`, `lib/album.ts`.
- `navigateur/ia.ts` : cache, budget, réparation, journal des coûts.
- Workers, vignettes, grille virtualisée, visionneuse, comparateur, recadreur.
- Les tests de ces briques.

---

## 8. Ce que je ferais à la place

### 8.1 Principe

Un **pilote automatique** qui fait tout au mieux et écrit la sortie, puis **une seule page de revue** qui ne montre que ce qui mérite un regard. Tout reste réversible : la source n'est pas touchée, rien n'est supprimé, et la synchronisation existante sait déplacer un fichier déjà copié.

Cela demande d'assouplir la règle d'or 3 du projet (« aucune photo n'est retenue ni écartée sans action de l'utilisateur ») en « tout ce que l'application décide est visible, réversible, et rien n'est supprimé ». C'est une décision de l'auteur, pas une question technique ; mais c'est elle qui conditionne le gain de temps.

### 8.2 Trois écrans

**Écran 1 — Déposer.** Deux dossiers, un bouton « Trier ». Sans autre clic, le pilote enchaîne :

1. inventaire et analyse (existants) ;
2. copies exactes écartées d'office (`doublonsExacts.ts`) ;
3. rafales : la meilleure gardée, les autres dans `_mis_de_cote/doublons` (`doublons.ts:58-79`), avec l'aide Haiku si une clé est présente ;
4. floues : seulement les très floues, seuil prudent ;
5. découpage durci (§ 8.3) ;
6. noms : lieu et date, titre du calendrier quand il est seul, nom IA dans la même passe si une clé est présente ;
7. écriture de la sortie (`synchroniser`).

L'écran montre l'avancement, puis « 3 125 photos rangées dans 86 dossiers. 14 choses à vérifier. »

**Écran 2 — Revoir.** Une frise d'événements, une carte par dossier (6 vignettes, nom modifiable sur place). Trois gestes : réunir avec le précédent ou le suivant, couper ici, renvoyer dans « Divers du mois ». Les cartes douteuses d'abord (nom provisoire, petit dossier, sans lieu). Un tiroir « Mis de côté » pour reprendre une photo. Chaque geste passe par les opérations du plan (`renommerDossier`, `fusionnerDossiers`, `deplacerFichiers`) et la sortie suit par déplacements. On peut fermer quand on veut : la sortie est déjà utilisable.

**Écran 3 — Album.** Une sélection **proposée** pour la cible de pages : quota par événement, meilleure de chaque pile, diversité par empreinte, appréciation IA si la clé est là. L'utilisatrice échange, ajoute, retire ; le tri rapide existant sert à cela. Export dans `Album/` (`album.ts`, `navigateur/album.ts`).

### 8.3 Durcir le regroupement (dans `lib/tri.ts`)

- **Taille minimale** d'une sortie (par exemple 4 photos ou 20 minutes) : en dessous, rattacher au voisin dans le temps, sinon au dossier du mois.
- **Hystérésis** sur la maison : il faut deux photos situées de suite dehors, ou plus de 300 à 500 m, pour quitter la maison.
- **Images datées au jour** (WhatsApp) : jamais à midi dans une sortie ; un dossier « Reçues » par mois.
- **Suites sans GPS** : réunir les moments non situés d'un même jour et des jours qui se suivent ; les rattacher au voyage qui les encadre.
- **Voyage** : tolérer un jour sans photo tant qu'aucune photo n'est prise à la maison (la condition existe déjà, `tri.ts:526`).
- **Noms de lieux hors ligne** : une table de communes embarquée à la place d'OpenStreetMap, instantanée et sans réseau [S : taille à vérifier].
- **Un test de qualité** : une année de référence, et des bornes sur le nombre de dossiers et la part de petits dossiers. Ma simulation peut servir de point de départ.

### 8.4 Corrections à faire de toute façon

- Photo illisible : l'enregistrer comme « non mesurée » pour que l'analyse se termine (`analyses.ts:56-58`).
- Étape Album : laisser passer sans photo retenue (`Album.tsx:573`).
- Clé API : proposer de la mémoriser dès la saisie.

### 8.5 Effort [S]

Au rythme observé (code produit avec des agents, 47 000 lignes en une semaine) :

| Lot | Durée |
|---|---|
| Pilote automatique enchaînant les fonctions existantes, écriture immédiate | 2 à 3 jours |
| Durcissement du découpage, table de communes, test de qualité | 2 à 3 jours |
| Écran de revue (frise de cartes, réunir, couper, renommer) | 4 à 6 jours |
| Sélection proposée et écran Album | 3 à 4 jours |
| Corrections du § 8.4, décodeur HEIC si nécessaire | 1 à 2 jours |
| Retrait des anciens écrans et du code mort | 1 jour |

Soit **deux à trois semaines**, ou une à deux en parallélisant. La moitié du temps devrait aller à des essais chronométrés sur une vraie année, avec l'utilisatrice : c'est la seule mesure qui compte, et c'est celle qui manque aujourd'hui.

### 8.6 Par où commencer

Le pilote automatique seul (premier lot) suffit à tester l'hypothèse en trois jours : un clic, une sortie, et la question posée à l'utilisatrice devient « est-ce que ce résultat te fait gagner du temps ? » plutôt que « veux-tu apprendre treize étapes ? ».
