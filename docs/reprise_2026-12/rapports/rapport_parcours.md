# Parcours vécu de l'application « Album photos » : regard extérieur

Jugé sur l'application en marche (captures d'écran lues une à une), sans lire `docs/DECISIONS.md`,
`docs/SPEC_APP.md`, `docs/GUIDE_UX.md` ni `docs/ux/`.

## 0. Ce qui a été fait, et les limites de l'essai

- **Jeu d'essai** : 231 JPEG en vrac dans un seul dossier
  (`/tmp/claude-1000/s/237942810752/scratchpad/parcours/photos`), une année 2025 fictive : 65 photos au
  domicile sur 21 jours, 5 visites chez les grands-parents à 31 km, une semaine en Bretagne (5 lieux), Noël sur
  deux jours (maison puis grands-parents), 7 sorties d'un jour, 12 photos sans GPS, 3 images « WhatsApp » sans
  aucune donnée, 8 rafales (26 photos), 7 copies exactes, 8 photos floutées (plus 2 fins de rafale bougées),
  2 captures d'écran, 2 téléphones. Images : photos libres de picsum.photos (aucune donnée personnelle envoyée),
  EXIF écrits par `scripts/fabriquer_photos.py`. Détail : `parcours/jeu_photos.json`.
- **Deux parcours complets des 13 étapes**, chacun en 264 s, 2 manques mineurs chacun :
  1. `node outils/captures_ux.mjs` tel quel →
     `/tmp/claude-1000/s/237942810752/scratchpad/parcours/captures/` (195 fichiers, `INDEX.md`).
     Ce script ajoute 8 copies et un sous-dossier, simule OpenStreetMap avec des noms du type « Lieu 459 69 »
     et pose un calendrier « Vacances » qui couvre toute l'année : commode pour une revue de mise en page,
     mais **injuste pour juger le résultat du tri**.
  2. Une **copie modifiée du script dans le scratchpad** (`parcours/scripts/captures_realiste.mjs`, le dépôt
     n'est pas touché) → `/tmp/claude-1000/s/237942810752/scratchpad/parcours/captures_realiste/` :
     dossier vraiment en vrac, grands-parents déclarés à 31 km, vrais noms de communes, calendrier familial
     réaliste (Ski à Chamonix, Anniversaire de Léa, Dentiste, Sortie à Gruyères, Vacances en Bretagne,
     Réunion de parents, Halloween, Noël), plus l'arborescence écrite en sortie
     (`captures_realiste/arborescence_sortie.txt`). **C'est ce parcours qui sert de base au jugement.**
- **Limites à garder en tête**
  - 231 photos, pas 2 000 à 5 000 : tout ce qui concerne une année entière est une **extrapolation**.
  - Photos de banque d'images : beaucoup sont volontairement douces (brume, mer, bokeh), ce qui gonfle les
    « floues ». Aucun visage de famille : je ne peux pas juger l'émotion de revoir ses photos.
  - OpenStreetMap, l'API Claude et le sélecteur de dossier sont simulés : je n'ai **pas vu** les fenêtres
    d'autorisation du navigateur, ni la qualité des vrais noms proposés par l'IA.
  - Non capturés : la fenêtre « Les nommer… » (lieux), « Comparer en grand », « Demander à l'IA… » des photos
    sans position, la fenêtre des « voisins évidents » (absente avec ce jeu), les vidéos. La fin de l'étape 11
    (survol du bouton Annuler) a échoué sur un délai, sans conséquence pour la suite.
- **Environnement** (à savoir) : Node 24 n'était pas installé (`nvm install 24` → v24.23.0). Playwright 1.64.1
  (celui du `package-lock.json`) cherche `chromium_headless_shell-1248`, le cache ne contient que la `1243`,
  et Playwright **refuse de télécharger sur Ubuntu 20.04**. Contournement sans toucher au cache ni au dépôt :
  `PLAYWRIGHT_BROWSERS_PATH` vers un dossier du scratchpad où `1248` est un lien vers la `1243`
  (Chromium 153, a fonctionné). Tel quel, `captures_ux.mjs` ne démarre donc pas sur cette machine après un
  `npm install` propre. Effets de bord hors scratchpad : Node 24 dans `~/.nvm`, `piexif` dans `~/.local`.
  `git status` est resté vide.

---

## 1. Le parcours tel qu'il est vécu

Chemins : `R/` = `/tmp/claude-1000/s/237942810752/scratchpad/parcours/captures_realiste/`,
`O/` = `/tmp/claude-1000/s/237942810752/scratchpad/parcours/captures/`.

| # | Écran | Ce que l'application a fait seule | Ce qu'il faut lire et comprendre | Ce qui est demandé | Capture |
|---|---|---|---|---|---|
| 0 | Accueil | rien | deux cartes (« Trier un nouveau dossier » / « Ouvrir un dossier déjà trié »), une ligne « Configuration : facultative · Clé API : facultative » | 1 clic | `O/00_accueil_1440.png` |
| 1 | Projet | propose un nom | « lecture seule », « dossier de sortie », « contexte transmis aux aides IA », « configuration (lieux connus, appareils) "config", clé API » | 2 dossiers à choisir (+ autorisations du navigateur, non vues), un nom, « Créer le projet » | `O/02_etape01_projet_vide_1440.png`, `O/03_etape01_projet_rempli_1440.png` |
| 2 | Inventaire | compte, date, mesure netteté et ressemblance (5 à 7 s pour 231 photos) | 239 photos, 0 vidéo, 65,8 Mo, histogramme par mois, « datées par l'appareil (EXIF) », tableau des appareils avec « Décalage d'horloge +00:00 · Mesurer le décalage », « position GPS » | **rien** (« Rien à décider ici ») : 1 validation | `O/05_etape02_inventaire_1440_pleine.png` |
| 3 | Dossiers | sautée s'il n'y a aucun sous-dossier (constaté) | sinon : trois cartes « Trier / Garder, nettoyer / Ne pas toucher » | 1 choix sur 3 par sous-dossier | `O/06_etape03_dossiers_1440.png` ; dans le parcours réaliste, on arrive directement aux Floues |
| 4 | Photos floues | propose 32 photos sur 229 « à écarter », dont 8 « à vérifier » | un curseur « Réglage du flou », une légende à 5 signes (proposé, décidé, vous, l'IA, à vérifier), un panneau d'aide de 9 lignes | regarder 32 vignettes, en repêcher ; 1 validation | `R/08_etape04_floues_1440.png`, `O/08_etape04_floues_1440.png` |
| 5 | Doublons | trouve 6 copies exactes et 13 rafales, propose laquelle garder | 4 onglets (Copies exactes, Rafales, Même scène (IA), Écartées), un sélecteur de **journée**, « Comparer en grand », « Garder plusieurs photos » | copies : 1 clic + 1 confirmation ; rafales : **1 « Accepter » par groupe, journée après journée** (8 à 13 ici) ; si on valide sans accepter, fenêtre à 3 choix | `R/09_etape05_doublons_1440.png`, `R/10_etape05_doublons_rafales_1440.png`, `R/10b_etape05_doublons_valider_copies_1440.png`, `R/10c_…`, `R/10d_…` |
| 6 | Tri automatique | **range tout** : 1 voyage (4 lieux), 13 sorties, la maison en 14 dossiers ; reconnaît « Chez Grands Parents » à chaque visite | une liste « À faire sur cette page » de 5 lignes, 3 groupes de boutons radio (7 options : sous-dossier par lieu, seuil 30/50/100 km, par mois/par semaine), « Aperçu : rien n'est encore rangé », « Les noms se choisissent plus tard, à l'étape Nommage » | « Ranger dans leur dossier » (captures d'écran), « Ranger les photos » (obligatoire), 2 lignes facultatives ; 1 validation | `R/11_etape06_tri_avant_1440.png`, `R/12_etape06_tri_range_1440.png`, `R/13_etape06_tri_onglet2_1440.png` |
| 7 | Lieux et sorties | affiche les 33 dossiers et leurs photos | un arbre de 33 lignes aux noms tronqués (« Chez_Grands_Parents_2… » six fois), « Rien n'est copié avant l'étape 13 » | vérifier, glisser les photos mal rangées ; 1 validation | `R/15_etape07_lieux_premiere_visite_1440.png`, `R/18_…photo_choisie_1440.png`, `R/19_…deplacer_1440.png`, `R/21_…ligne_de_temps_1440.png` |
| 8 | Petits dossiers | repère 9 dossiers de 1 à 4 photos | « Juste avant / Ce petit dossier / Juste après », « 0 sur 9 décidés » | **9 décisions à 3 choix** (facultatives, mais comptées) ; 1 validation | `R/22_etape08_petits_1440.png`, `R/23_etape08_petits_second_1440.png` |
| 9 | Nommage | propose un nom du calendrier pour 6 dossiers | « Theme_Lieu_JJ.MM.AA », 32 cartes « Nom actuel / Noms proposés / Nouveau nom / Renommer / deviendra « … » » | 1 clic pour les 6 noms du calendrier ; **26 autres cartes** à nommer ou à laisser ; en partant, une fenêtre à cocher « Des noms ne sont pas encore appliqués » | `R/25_etape09_nommage_1440.png`, `R/28_etape09_nommage_liste_zoom_ia.png`, `R/28b_etape09_nommage_recapitulatif_1440.png` |
| 10 | Consolidation | « Avec ces réglages : rien à proposer » | 13 crans (1 h, 3 h, 6 h, la journée ; 1, 2, 4, 10, 20 km ; 3 j, 4 j, 1 sem., 2 sem.) | rien par défaut ; 1 validation | `R/29_etape10_consolidation_1440.png`, `R/31a_…crans_larges_1440.png` |
| 11 | Sélection | rien (par principe) | arbre des dossiers, 4 filtres, « Cible 24 pages, 4 par page », « Équilibre par jour », « 31 sorties sans photo retenue » | **193 photos « à décider »**, une touche par photo au Tri rapide | `R/35_etape11_selection_aide_repliee_1440.png`, `O/36_…tri_rapide_1440.png`, `O/39_…une_photo_1440.png` |
| 12 | Album | met les photos retenues en pages | ordre, photos par page, sections, « 14 pages de trop : retirez environ 56 photos », badge « En essai » | titres, légendes, regroupements | `O/49_etape12_album_1440.png`, `O/50_…photo_cliquee_1440.png`, `R/49_etape12_album_1440_defile.png` |
| 13 | Sortie | copie tout, vérifie 239 → 239 | un tableau « Photos/, Album/, _mis_de_cote/, _autres_fichiers/, Rapport.html », « textes_album.md », 4 consignes | « Créer / mettre à jour la sortie », puis « Écrire » | `O/52_etape13_sortie_avant_1440.png`, `O/53_…confirmation_1440.png`, `O/54_etape13_sortie_bilan_1440_pleine.png` |

### Les comptes (constatés sur le parcours réaliste, 231 photos)

- **14 écrans principaux** (13 sans sous-dossier), **au moins 13 clics de validation** pour aller au bout
  (« Créer le projet », 10 à 11 « Valider et continuer », « Ranger les photos », « Créer la sortie », « Écrire »),
  plus 3 à 4 fenêtres de confirmation (copies, « 6 copies pas encore acceptées », noms non appliqués, écriture).
- **Micro-décisions proposées avant l'album : environ 95** pour 231 photos : 32 floues à regarder,
  6 copies (1 geste), 8 à 13 rafales, 2 captures d'écran, 1 lieu à nommer, 3 réglages de tri, 14 photos sans
  position, 9 petits dossiers, 32 dossiers à nommer. Puis **193** pour la sélection de l'album.
- **Minimum si elle fait confiance à tout** : une quinzaine de clics, 3 à 5 minutes, et elle obtient
  l'arborescence de `R/arborescence_sortie.txt`.
- **Chaque écran commence par un paragraphe à lire** (40 à 60 mots), et le panneau « Aide » (9 à 20 lignes) est
  ouvert à la première visite, à droite, sur les étapes 4, 5 et 11, où il prend 320 px sur 1440.

---

## 2. Le moment où elle voit un résultat utile

- **Premier résultat qui a de la valeur : en arrivant sur l'étape 6**, donc au **6ᵉ écran** (5ᵉ sans
  sous-dossier), après **4 validations** et, si elle a été consciencieuse, après avoir regardé 32 photos floues
  et accepté une dizaine de rafales. La colonne de droite affiche « 1 voyage · 13 sorties · la maison en 14
  dossiers », avec « Chez Grands Parents, dim. 12 janvier · à 31 km de la maison », « Chamonix-Mont-Blanc,
  sam. 8 février », « Voyage à Saint-Malo · 8 jours · 4 lieux visités »
  (`R/12_etape06_tri_range_1440.png`, `R/13_etape06_tri_onglet2_1440.png`).
  **C'est le seul vrai « ah » du parcours**, et il est réel : en zéro clic, l'application a compris l'année.
- Mais ce moment est **désamorcé par l'écran lui-même** :
  - il est présenté comme un « Aperçu : rien n'est encore rangé », à droite d'une liste de tâches orange
    (« Encore 2 choses à faire ») et de 7 boutons radio ;
  - la phrase « Les noms des dossiers se choisissent plus tard, à l'étape Nommage » dit que ce n'est pas fini ;
  - l'évènement du calendrier n'est qu'une petite icône : « À la maison, sam. 15 mars » au lieu de
    « Anniversaire de Léa » ;
  - la liste défile dans un cadre d'environ 500 px : on voit 6 dossiers sur 28 ;
  - aucune photo n'est visible sans déplier une ligne.
- **Les dossiers n'existent sur le disque qu'à l'étape 13**, le 14ᵉ écran, après être passée par la sélection
  et la mise en pages de l'album, qui sont un autre travail. Je n'ai vu sur les étapes 6 à 10 aucun bouton du
  type « créer mes dossiers maintenant » (on peut sauter à « Sortie » par le menu des étapes, mais rien n'y
  invite). L'étape 7 le dit même : « Rien n'est copié avant l'étape 13 ».
- **La fin n'est pas une récompense** : l'écran de bilan est un tableau de chemins (`_mis_de_cote/`,
  `Rapport.html`) et quatre consignes ; on n'y voit ni les dossiers créés, ni une photo, ni un bouton pour les
  ouvrir (`O/54_etape13_sortie_bilan_1440_pleine.png`).
- **Ce qu'elle obtient si elle ne fait que valider** (`R/arborescence_sortie.txt`) : bon pour les lieux
  (`Chamonix-Mont-Blanc_08.02.25`, `Chez_Grands_Parents_12.01.25`, `Voyage_Saint-Malo_12-19.07.25/Dinan_16.07.25`),
  pauvre pour la maison (`Maison/03.25`, `Maison/15.03.25` pour l'anniversaire, `Maison/24.12.25` pour Noël).
  Les noms qui parlent (« Anniversaire_de_Lea », « Noel ») n'arrivent que si elle clique à l'étape 9.

---

## 3. Le temps

### Ce qui est mesuré

- Analyse de 231 à 239 photos de 1600×1200 (280 Ko) : 5 à 7 s. Tri par lieux : moins de 20 s, géocodage simulé
  compris. Écriture de 309 fichiers (88 Mo) : 6 s. Le tout dans Chromium sans affichage, stockage privé du
  navigateur : **ce ne sont pas les durées d'un vrai disque ni de vraies photos de 4 Mo**.
- Sur 231 photos : 32 floues proposées (14 %), 8 à 13 groupes de rafales, 33 dossiers, 9 petits dossiers,
  32 noms à donner. Coût IA annoncé : 1,71 CHF pour nommer 32 dossiers (recherche internet cochée), 0,01 CHF
  pour 13 rafales, 0,14 CHF pour 9 petits dossiers.

### Estimation pour une année de 3 000 photos (hypothèses, écrites comme telles)

Hypothèses : le nombre de dossiers ne croît pas en proportion (12 mois à la maison, une sortie reste une
sortie) : 100 à 150 dossiers ; 150 à 300 groupes de rafales ; 3 à 8 % de floues proposées sur de vraies photos
de téléphone (le 14 % de mon jeu est gonflé par les images de banque) ; 6 à 15 s par micro-décision.

| Façon de faire | Temps d'attention | D'où vient le chiffre |
|---|---|---|
| **Application, en faisant confiance** (valider chaque écran, accepter copies et noms du calendrier) | **15 à 25 min**, plus 10 à 30 min d'attente machine (analyse, OpenStreetMap à 1 requête/s, copie de 10 à 15 Go) | 15 clics constatés ; attente extrapolée, non mesurée |
| **Application, consciencieusement** (étapes 1 à 10 et 13) | **1 h 30 à 2 h 30** | floues 5 à 10 min ; rafales 15 à 30 min ; revue des 100 à 150 dossiers 25 à 40 min ; petits dossiers 5 à 10 min ; noms 25 à 40 min ; reste 10 min |
| **+ l'album** (étapes 11 et 12) | **+ 2 à 3 h** | 3 000 photos × 2 s au Tri rapide = 1 h 40, puis mise en pages. Ce travail existe quel que soit l'outil |
| (a) **À la main dans l'Explorateur, même finesse** (un dossier par sortie, nommé par lieu, doublons et floues retirés) | **4 à 8 h** | 100 à 150 dossiers × 1,5 à 2,5 min ; regard sur 3 000 photos à 2 ou 3 s ; sans le GPS, les lieux se devinent de mémoire |
| (a') **À la main, comme on le fait vraiment** (un dossier par mois et par grand évènement, 20 à 30 dossiers, sans chasser doublons ni floues) | **1 à 2 h** | hypothèse, mais c'est la vraie comparaison |
| (b) **Google Photos / Apple Photos** | **0 min** | regroupement par jour, lieu, personne ; recherche « Saint-Malo », « Noël » ; souvenirs automatiques. Pas d'archive en dossiers, pas de noms à soi, dépend d'un compte en ligne et d'un abonnement au-delà du quota gratuit |

### Ce que ces chiffres disent

- Contre un tri manuel **de même qualité**, l'application gagne nettement (facteur 2 à 5). C'est le gain que
  l'auteur a en tête.
- Contre le tri manuel **qu'elle ferait réellement** (grossier, 1 à 2 h), le gain de temps est **faible ou
  nul** si elle suit consciencieusement les 13 étapes ; le gain est de qualité, pas de temps.
- Contre son téléphone, où les photos sont déjà regroupées par jour et par lieu sans rien faire, l'application
  **coûte** du temps. Si son point de comparaison implicite est la galerie du téléphone, « pas convaincue du
  gain de temps » est une réaction exacte, pas une incompréhension.
- Hypothèse à vérifier auprès d'elle : si jusqu'ici c'était l'auteur qui lançait les scripts, l'application ne
  lui fait pas gagner du temps, **elle lui transfère un travail qu'elle ne faisait pas**.
- Le seul gain incontestable est le mode « faire confiance » (15 à 25 min pour une année rangée par lieux).
  Or l'interface ne le propose pas : elle met en avant le mode consciencieux à chaque écran.

---

## 4. Ce qui fatigue ou inquiète une personne non technique

**Constaté sur les captures.**

- **Le vocabulaire est celui de l'auteur.** Noms d'étapes : « Inventaire », « Consolidation », « Nommage »,
  « Sortie ». Dans les pages : « EXIF », « Décalage d'horloge · Mesurer le décalage », « position GPS »,
  « netteté 350 » sous une photo en grand (`O/36_etape11_selection_tri_rapide_1440.png`), « clé API »,
  « Theme_Lieu_JJ.MM.AA », « textes_album.md », « _mis_de_cote/ », « Rapport.html ». La page Configuration
  demande une latitude, une longitude et un rayon en mètres (`O/01_configuration_1440_pleine.png`).
- **Des compteurs de travail partout, souvent en orange** : « 33 à écarter · ? 8 », « 6 à accepter »,
  « 13 à accepter », « Encore 2 choses à faire », « 0 sur 9 décidés », « À nommer 32 », « 193 à décider »,
  « 31 sorties sans photo retenue », « 14 pages de trop : retirez environ 56 photos ». Chaque écran lui annonce
  ce qu'elle doit encore, jamais ce qu'elle a gagné.
- **« IA 0,00 / 50 CHF » en permanence en haut à droite**, et des prix sur les boutons (« environ 1,71 CHF »,
  « moins de 0,01 CHF »). Honnête, mais un compteur d'argent toujours visible installe l'idée que chaque clic
  peut coûter.
- **La peur de mal faire est entretenue par la répétition de la réassurance.** « Rien n'est supprimé : ce que
  vous écartez va dans "Mis de côté". Vos photos d'origine ne bougent pas » figure dans la barre du bas de
  presque tous les écrans, en plus de l'aide et des fenêtres. Dit dix fois, cela signale un danger.
- **Les floues sont écartées par défaut.** Sur mon jeu, 32 propositions pour 10 photos réellement floutées :
  au moins 22 fausses alertes (brume, mer calme, arrière-plans doux). Le biais de mes images est réel, mais le
  principe demeure : valider sans regarder met de côté de bonnes photos, donc elle doit regarder, donc l'étape
  coûte du temps. Les vignettes proposées sont en plus délavées, ce qui gêne pour juger
  (`O/08_etape04_floues_1440.png`).
- **Les rafales se traitent journée par journée**, un groupe à la fois, avec « Journée suivante à accepter » ;
  je n'ai pas vu de bouton « tout accepter » sur cet onglet, seulement « Choisir avec l'IA »
  (`R/10_etape05_doublons_rafales_1440.png`).
- **Des décisions dont elle ne voit pas l'enjeu.** « Petits dossiers » demande si « 03.25 » (1 photo) va avec
  « 02.25 » ou « 15.03.25 », et classe « Chez_Grands_Parents_30.03.25 » (4 photos) comme problème à décider
  (`R/22_etape08_petits_1440.png`, `R/23_etape08_petits_second_1440.png`). « Consolidation » affiche 13 crans
  pour conclure « rien à proposer » (`R/29_etape10_consolidation_1440.png`). L'étape 6 lui demande de choisir
  entre 30, 50 et 100 km avant d'avoir rien vu.
- **Les noms produits ont l'air de sortir d'une machine** : tirets bas, accents retirés (« Plevenon »,
  « Gruyeres »), date en fin de nom au format JJ.MM.AA. Conséquence constatée dans l'arbre et dans
  l'arborescence : **les dossiers ne se rangent pas dans l'ordre de l'année** (« Chez_Grands_Parents_09.11.25 »
  avant « _12.01.25 » ; l'arbre de l'étape 7 est « Par nom » par défaut). Les six visites chez les
  grands-parents sont indiscernables dans la colonne de gauche (`R/16_etape07_lieux_aide_repliee_1440.png`).
- **Densité.** L'étape 11 superpose un arbre de 33 dossiers, 4 filtres, une grille, un panneau de 9 actions avec
  leurs touches et un tableau de bord d'album (`O/39_etape11_selection_une_photo_1440.png`). L'étape 5 a
  quatre niveaux de barres au-dessus du premier doublon.
- **Petites choses qui entament la confiance** : « Choisissez les deux dossiers. » écrit deux fois dans la barre
  du bas (`O/02_etape01_projet_vide_1440.png`) ; la page de sortie annonce 239 fichiers, la fenêtre de
  confirmation 309 (`O/52_…`, `O/53_…`) ; le nom proposé « Ski à Chamonix Chamonix-Mont-Blanc 08.02.25 »
  répète le lieu (`R/25_etape09_nommage_1440.png`) ; Noël reste coupé en deux dossiers et Halloween (évènement
  du calendrier, 5 photos) reste noyé dans « 10.25 », sans que la Consolidation ne propose rien.

**Supposé.** Les fenêtres du navigateur (« Autoriser ce site à modifier les fichiers ? »), que je n'ai pas
vues, ajoutent probablement une inquiétude dès l'étape 1. Le fichier unique ouvert en `file://` et le
re-choix des dossiers à chaque session doivent aussi peser.

---

## 5. Ce qui est réellement bon, à garder

- **Le tri lui-même.** Voyage, sorties, maison par mois, journée chargée isolée, lieu connu reconnu à chaque
  visite : le découpage de l'année est celui qu'une personne ferait. C'est le cœur de la valeur et il marche.
- **L'aperçu immédiat à l'étape 6** : le résultat est calculé avant tout clic et change à chaque réglage.
- **Le calendrier familial** : « Prendre le nom du calendrier (6 dossiers) » transforme en un clic
  « 15.03.25 » en « Anniversaire de Léa ». Aucun produit grand public ne fait cela.
- **La sécurité réelle** : source jamais touchée, rien de supprimé, annulation partout, bilan « 239 → 239 ».
- **La vue « Juste avant / Ce petit dossier / Juste après »** : une très bonne idée d'interface, même si elle
  est appliquée à trop de cas.
- **Le Tri rapide** au clavier pour l'album, sobre et rapide (`O/36_etape11_selection_tri_rapide_1440.png`).
- **La vue Chronologie** avec le calendrier en regard (`R/21_etape07_lieux_ligne_de_temps_1440.png`).
- **L'étape sans objet est sautée** (Dossiers), et les fenêtres de confirmation chiffrent ce qui va se passer.
- **Le coût de l'IA annoncé avant**, et tout marche sans IA.
- **L'aspect** : propre, calme, lisible ; ce n'est pas un problème de style.
- **La vitesse** : rien dans le parcours ne fait attendre sur ce jeu.

---

## 6. Verdict

Oui, je comprends pourquoi elle n'est pas emballée. L'application fait en vingt secondes un travail
remarquable, puis consacre treize écrans à lui demander de le vérifier, de le régler et de le terminer.
Vue de sa place, ce n'est pas un outil qui range ses photos : c'est un formulaire en treize pages au bout
duquel ses photos seront rangées.

### Les trois causes, par ordre d'importance

1. **La récompense arrive tard, déguisée en étape intermédiaire, et le ménage passe avant.**
   Avant de voir quoi que ce soit d'utile, elle traverse un inventaire technique, 32 photos floues et une
   dizaine de rafales. Le résultat du tri apparaît au 6ᵉ écran sous l'étiquette « Aperçu : rien n'est encore
   rangé », sans les noms parlants. Les dossiers n'existent qu'au 14ᵉ écran, derrière la préparation de
   l'album, et l'écran final est un tableau de chemins.
   Captures : `O/05_etape02_inventaire_1440_pleine.png`, `O/08_etape04_floues_1440.png`,
   `R/10_etape05_doublons_rafales_1440.png`, `R/11_etape06_tri_avant_1440.png`,
   `R/12_etape06_tri_range_1440.png`, `O/54_etape13_sortie_bilan_1440_pleine.png`.

2. **Chaque automatisme est rendu sous forme de liste de choses à faire.**
   « L'humain décide » est devenu « l'humain doit tout décider » : environ 95 micro-décisions pour 231 photos,
   affichées comme une dette (« 13 à accepter », « 0 sur 9 décidés », « À nommer 32 », « 193 à décider »).
   Beaucoup n'ont aucun enjeu pour elle. Extrapolé à une année, cela fait des centaines de gestes : le temps
   gagné par le tri est rendu par la vérification, et c'est exactement ce qu'elle a perçu.
   Captures : `R/09_etape05_doublons_1440.png`, `R/22_etape08_petits_1440.png`,
   `R/25_etape09_nommage_1440.png`, `R/28_etape09_nommage_liste_zoom_ia.png`,
   `R/29_etape10_consolidation_1440.png`, `R/35_etape11_selection_aide_repliee_1440.png`.

3. **L'application parle et se présente comme l'outil de son auteur.**
   Mots d'informaticien, réglages en kilomètres et en heures, compteur de francs en permanence, noms de
   dossiers à tirets bas qui ne se rangent pas dans l'ordre de l'année, réassurance répétée. Rien de cela
   n'est grave isolément ; ensemble, cela dit « il va falloir apprendre », à quelqu'un dont le téléphone
   regroupe déjà les photos sans rien demander.
   Captures : `O/01_configuration_1440_pleine.png`, `O/05_etape02_inventaire_1440_pleine.png`,
   `R/16_etape07_lieux_aide_repliee_1440.png`, `O/39_etape11_selection_une_photo_1440.png`,
   `O/52_etape13_sortie_avant_1440.png`.

Une quatrième cause, structurelle : **deux métiers dans un seul tunnel**. Ranger l'année (étapes 1 à 10 et 13)
et composer un livre photo (11 et 12) n'ont ni le même moment, ni la même envie. Annoncer « 13 étapes » pour
ranger des photos, c'est annoncer la somme des deux.

---

## 7. Ce que je changerais en premier (cinq choses)

1. **Le résultat d'abord, en un écran.** Après le choix du dossier, tout enchaîner sans rien demander
   (inventaire, floues, copies, rafales, tri, noms du calendrier, avec les réglages conseillés) et arriver sur
   une seule page : « Voici votre année : 1 voyage, 13 sorties, la maison mois par mois », les dossiers avec
   leur nom final et trois vignettes chacun, et **un seul bouton « Créer ces dossiers »** qui écrit la sortie
   tout de suite. Les 20 secondes de calcul deviennent le spectacle, pas l'étape 6 sur 13.

2. **Décider par exception.** Appliquer d'office ce qui est sûr et réversible (copies exactes, meilleure photo
   d'une rafale, floues nettes, captures d'écran, noms du calendrier, petits dossiers laissés tels quels) et ne
   montrer que le douteux. Remplacer les compteurs de dette par des comptes rendus :
   « 38 photos mises de côté pour vous (6 copies, 32 floues) · 8 à vérifier si vous voulez ».
   Les étapes 4, 5, 8 et 10 deviennent des entrées facultatives d'une rubrique « Améliorer », pas des pages
   obligatoires. La règle « l'humain décide » est respectée : elle valide le tout d'un geste, et tout se défait.

3. **Séparer « Ranger mes photos » et « Préparer l'album ».** Deux entrées à l'accueil, deux parcours. Le
   premier fait 3 ou 4 écrans et se termine par les dossiers sur le disque ; le second s'ouvre plus tard sur le
   dossier rangé. La barre « Étape 6 sur 13 » disparaît.

4. **Des noms humains, tout de suite, et dans l'ordre de l'année.** Dès le premier résultat : « Anniversaire de
   Léa · 15 mars », « Noël », « Chez les grands-parents · 12 janvier ». À l'écran, plus de tirets bas ; sur le
   disque, un nom qui se trie par date dans l'Explorateur. Réunir d'office Noël sur deux jours, donner son
   dossier à un évènement du calendrier (Halloween), et sortir de la page Configuration l'option « Un seul
   dossier » des lieux connus, pour pouvoir choisir un dossier « Chez les grands-parents » pour l'année.

5. **Enlever ce qui parle à l'auteur, et finir par une image.** Fermer l'aide par défaut ; une phrase par écran
   au lieu d'un paragraphe ; masquer EXIF, appareils, décalage d'horloge, netteté, et le compteur « IA 0,00 /
   50 CHF » tant qu'aucune aide IA n'est lancée ; renommer « Inventaire », « Consolidation », « Nommage ».
   Remplacer le tableau final par les dossiers créés, en vignettes, avec « Ouvrir le dossier » et une phrase
   qui dit le gain : « 231 photos en vrac → 31 dossiers nommés, 38 photos mises de côté, en 4 minutes ».

Avant de coder quoi que ce soit, deux questions à lui poser, parce qu'elles décident de tout le reste :
« à quoi compares-tu : à ton téléphone, ou à ce que tu faisais à la main ? » et « veux-tu des dossiers, un
album, ou les deux ? ».
