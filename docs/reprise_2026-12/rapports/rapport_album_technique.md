# Rapport technique — générer l'album : IA, mise en pages, éditeur, PDF

Date : 08.12.2026. Lecture seule sur le dépôt. Essais dans
`/tmp/claude-1000/s/237942810752/scratchpad/album_tech/`.

**[V]** = vérifié (code lu, documentation officielle lue ce jour, ou essai exécuté).
**[S]** = supposé, estimé, ou tiré de mes connaissances sans vérification.

---

## 0. En bref

1. **L'existant couvre la moitié du chemin.** Ordre, sections, titres, légendes, couverture, recadrage, écriture
   idempotente de `Album/` et neuf aides IA existent et sont testés. Ce qui manque : une vraie mise en pages (la
   pagination actuelle compte des photos par page, sans format ni gabarit), une sélection proposée, un rendu imprimable.
2. **30 CHF est plus qu'il n'en faut.** Prix vérifiés ce jour : une chaîne complète coûte **2,4 CHF** (économe),
   **9 à 11 CHF** (équilibré) ou **30 CHF** (maximal). Le niveau maximal est en grande partie du gaspillage : l'essai
   du projet lui-même (D102) montre que Sonnet ne fait pas mieux que Haiku sur les rafales pour dix fois le prix.
   Recommandation : niveau équilibré, plafond à 30 CHF, le reste servant aux retouches à la demande.
3. **Deux économies annoncées ailleurs n'existent pas ici.** Le traitement par lots (−50 %) est **inaccessible depuis
   une page web** (vérifié ce jour par requête CORS), et le cache de consigne ne rapporte presque rien (ce sont les
   images qui coûtent, pas les consignes).
4. **Le PDF dans le navigateur est solide** pour la fabrication (essais : 300 photos de 12 MP, 1,3 Go, 3,4 s et
   128 Mo de mémoire avec un écrivain au fil de l'eau ; JPEG repris octet pour octet ; police incorporée en
   sous-ensemble). Ce qui est fragile est ailleurs : conformité PDF/X non vérifiable sans outil externe, couverture
   avec dos propre à chaque imprimeur, fidélité écran ↔ papier.
5. **Mise en pages** : petits gabarits paramétrés (arbres de découpe) choisis par un coût, pagination par
   programmation dynamique chapitre par chapitre, une photo dominante par double page.
6. **Éditeur minimal** : six gestes sur des cases de gabarit, jamais de placement libre. Le piège est la
   cohabitation « régénérer » / « j'ai modifié cette page ».
7. **Ordre** : d'abord un essai d'un jour, sans interface, de la sélection proposée contre le `BESTOF_2025` de la
   famille ; puis sélection (1 semaine), mise en pages et export en images de pages (1 semaine), éditeur, PDF en
   dernier, une fois l'imprimeur choisi.

---

## 1. Ce qui existe pour l'album

### 1.1 Inventaire [V, code lu]

| Brique | Fichier | Ce qu'elle fait |
|---|---|---|
| Choix d'une photo | `app/src/lib/plan.ts:112-121` | Champs par photo : `album` (0, 1 = ★, 2 = ★★), `rotation`, `recadrage`, `legende`. Opérations annulables `noterAlbum`, `tourner`, `recadrer`, `changerLegende` (`plan.ts:742-790`). |
| Ordre de l'album | `app/src/lib/album.ts:118-140` | Journées strictes, blocs par sortie dans la journée, photos sans vraie date en fin de sortie (D8, I2). |
| Sections | `album.ts:174-195` | Blocs contigus d'une sortie ; coupures et rattachements manuels ; titre pris du nom de dossier (`titreDepuisNom`, `album.ts:162-171`). |
| Pagination | `album.ts:205-228` | `photosParPage` photos par page, une ★★ seule sur sa page, nouvelle page par section. **Rien d'autre.** |
| Cible | `album.ts:241-284` | Nombre de pages simulées, écart à la cible, conseil (photos à ajouter ou photos par page). |
| Copies en double | `album.ts:93-110` | Une photo retenue dans deux dossiers n'entre qu'une fois. |
| Réglages de l'album | `album.ts:9-29` | `ordre`, `photosParPage`, `titres`, `intros`, `coupures`, `rattachements`, `cible`, `couverture`, `titre`. Enregistrés dans `.album/album.json`. |
| Écriture de `Album/` | `app/src/navigateur/album.ts:112-223`, plan dans `lib/album.ts:390-430` | Copies numérotées `0001_AAAAMMJJ_Section.jpg`, renommages en deux temps, retrait des anciennes copies, fichiers de l'utilisateur jamais touchés. Rotation sans recompression (balise Orientation), recadrage réencodé à 0,95 avec l'EXIF (`navigateur/album.ts:231-243`). |
| Textes pour ifolor | `lib/album.ts:330-362` | `textes_album.md` : titre, couverture, sections, plan des pages, légendes. |
| Recadrage | `lib/recadrage.ts` (112 lignes), `ui/composants/Recadreur.tsx` (398) | Rectangle en fractions, redressement ±15°, formats 3:2, 4:3, 1:1 ; `dessinerRecadrage` sert à l'écran et à la copie. |
| Outils de sélection | `lib/selection.ts` | Piles (pHash ≤ 20, 45 min), redondances entre photos retenues, équilibre par jour et par sortie, jauge. « Ils éclairent le choix, sans jamais choisir » (`selection.ts:1-2`). |
| Écran Sélection | `ui/pages/Selection.tsx` (994), `composants/TriRapide.tsx`, `Comparateur.tsx` | Grille, filtres, tri rapide plein écran, comparateur côte à côte. |
| Écran Album | `ui/pages/Album.tsx` (578) | Aperçu en doubles pages : des vignettes carrées dans une page de **236 × 236 px** en grille CSS (`Album.tsx:537-556`, `ui/style.css:3125-3168`), titres éditables, panneau de photo, tableau de tous les textes. |
| Tests | `app/tests/album.test.ts` (24 cas), `aidesAlbum` (9), `aidesSelection` (11), `selection` (11), `recadrage` (6) | |

Remarque : `ui/pages/Pages.tsx` n'a rien à voir avec les pages de l'album (Réglages, Journal, Aide, Fonctions IA).

### 1.2 Aides IA existantes pour la sélection et l'album [V]

| Aide | Fichier | Envoi | Modèle par défaut |
|---|---|---|---|
| IA8 Étiquettes et description | `lib/aidesSelection.ts:279-325` | 10 photos par appel, 768 px | Haiku 5.5 |
| IA9 Appréciation (note sur 10, pleine page) | `aidesSelection.ts:388-413` | 6 photos par appel, 1 024 px | Sonnet 5.5 |
| IA10 Meilleure de la pile | `aidesSelection.ts:438-475` | 6 photos au plus, 1 024 px | Sonnet 5.5 |
| IA16 Choisir dans une rafale | `lib/iaRafales.ts` | photos de la rafale, **1 568 px** | Haiku 5.5 |
| IA11 Contrôle d'une sélection | `aidesSelection.ts:504-566` | planches 24 × 240 px, retenues et autres | Sonnet 5.5 |
| IA12, IA13 Titres, introductions, légendes | `lib/aidesAlbum.ts:117-141` | 12 photos par section, 1 024 px, recherche web en option | Opus 5.5 |
| IA14 Couverture | `aidesAlbum.ts:187-253` | tri sur planches, puis 6 finalistes en grand | Opus 5.5 |
| IA15 Contrôle de l'album | `aidesAlbum.ts:313-370` | planches 24 × 220 px étiquetées « pN » | Sonnet 5.5 |

Autour : cache par identité de photo, budget avec réservation, journal des coûts avec jetons d'entrée et de sortie,
trois appels simultanés, réparation JSON, réponse refusée gardée comme illisible (`navigateur/ia.ts:200-300`) ;
fabrication des planches numérotées (`navigateur/planches.ts`) ; lecture prudente des réponses (`parPhoto`, `numeros`,
`liste`, `aidesSelection.ts:169-232`).

### 1.3 Ce que la mise en pages ne fait pas [V]

- Aucun format de livre (dimensions, marges, fond perdu) nulle part dans le code.
- Aucune notion d'orientation des photos dans `paginer()` : une page de quatre portraits et une page de quatre
  paysages sont la même chose.
- Aucun gabarit, aucune double page pensée comme un tout, aucune place pour les textes (titres et légendes ne sont
  que dans `textes_album.md`).
- Le recadrage est **par photo**, pas par emplacement : une photo placée dans un cadre d'un autre format n'a pas de
  cadrage propre.
- L'aperçu montre l'ordre et le nombre de pages, pas le rendu.

### 1.4 Réutilisable pour un album généré

| À garder tel quel | À étendre | À remplacer |
|---|---|---|
| `ordreAlbum`, `sections`, `sansDoubles`, `titreDepuisNom` | `ConfigAlbum` : format du livre, gabarit forcé par page, pages épinglées | `paginer()` (devient le moteur du § 5) |
| `planifierAlbum`, `synchroniserAlbum` (l'export en dossier pour un éditeur d'imprimeur **est déjà là**) | `Recadrage` : garder celui de l'utilisateur comme « zone à garder », calculer le cadrage par emplacement | L'aperçu CSS de `Album.tsx:537-556` |
| `dessinerRecadrage`, `copieRecadree`, `lib/jpeg.ts` (dimensions lues dans l'en-tête, EXIF) | IA9 : une fiche par photo plus riche (§ 2.3) | `textesAlbum` reste pour la filière « éditeur » seulement |
| `ServiceIA`, `executerDemande`, `planches`, lecture prudente | IA15 : relire des **pages rendues**, pas des planches | |
| IA16 (rafales), IA12-IA14 (textes, couverture), `echantillonTextes` (prend déjà les mieux notées, `aidesAlbum.ts:77-87`) | `piles()` et `redondances()` deviennent des contraintes de la sélection proposée | |
| `Recadreur`, `TriRapide`, `Comparateur`, `GrillePhotos`, annulation (`appliquer()`) | | |

---

## 2. Le budget de 30 CHF

### 2.1 Prix vérifiés

Source : https://platform.claude.com/docs/en/about-claude/pricing, lue le **08.12.2026**. Prix en USD par million de
jetons. [V]

| Modèle | Entrée | Sortie | Écriture cache 5 min | Lecture cache | Par lots (entrée / sortie) |
|---|---|---|---|---|---|
| Claude Haiku 5.5, prompt ≤ 100 000 jetons | 0,10 | 0,50 | 0,125 | 0,01 | 0,05 / 0,25 |
| Claude Haiku 5.5, prompt > 100 000 jetons | 0,50 | 2,50 | 0,625 | 0,05 | 0,25 / 1,25 |
| Claude Sonnet 5.5 | 2 | 10 | 2,50 | 0,10 | 1 / 5 |
| Claude Opus 5.5 | 4 | 20 | 5 | 0,20 | 2 / 10 |
| Claude Fable 5.2 | 8 | 40 | 10 | 0,20 | 4 / 20 |
| Claude Haiku 4.5 | 1 | 5 | 1,25 | 0,10 | 0,50 / 2,50 |
| Claude Sonnet 4.6 | 3 | 15 | 3,75 | 0,30 | 1,50 / 7,50 |

Recherche web : 10 USD les 1 000 recherches, plus les jetons des résultats. [V, même page]

**Comparaison avec `app/src/lib/tarifs.ts:20-31`** [V] : les cinq lignes de la table (Haiku 5.5, Sonnet 5.5,
Opus 5.5, Haiku 4.5, Sonnet 4.6), le prix de la recherche web (0,01 USD) et le facteur des lots (0,5) **concordent**.
Écarts :

1. Le palier de Haiku 5.5 au-delà de 100 000 jetons (cinq fois plus cher) est cité en commentaire (`tarifs.ts:11`)
   mais pas calculé par `coutUSD` (`tarifs.ts:46-53`). Sans effet tant que chaque appel reste petit ; à garder en tête
   pour toute passe « tout le catalogue en un appel ».
2. Aucun prix de cache : `coutUSD` compte écritures et lectures au prix d'entrée (majorant, `tarifs.ts:45`).
3. Claude Fable 5.2 (8 / 40) n'est pas dans la table.
4. `FACTEUR_LOTS` est défini mais inutilisable (voir 2.2).
5. Taux de change fixe de 0,80 CHF par USD (`navigateur/reglages.ts:23`) : repris dans mes calculs, **non vérifié**. [S]

**Jetons d'image** (https://platform.claude.com/docs/en/build-with-claude/vision, lue le 08.12.2026) [V] :
⌈largeur / 28⌉ × ⌈hauteur / 28⌉ ; côté long maximal 2 576 px et **plafond de 4 784 jetons** pour les modèles 4.7 et
suivants. `jetonsImage` (`tarifs.ts:56-59`) applique la formule et le côté maximal, pas le plafond : elle surestime
les très grandes images, ce qui ne gêne pas. Au-delà de 20 images par requête, chaque image doit tenir dans
3 000 px.

| Image envoyée | Jetons |
|---|---|
| 768 × 576 | 588 |
| 1 024 × 768 | 1 036 |
| 1 568 × 1 176 | 2 352 |
| Planche de 12 vignettes de 384 px | 2 352 (196 par photo) |
| Planche de 24 vignettes de 240 px | 1 908 (80 par photo) |

### 2.2 Lots et cache : ce qui s'applique vraiment

**Traitement par lots : non.** [V par essai, ce jour] Une requête de contrôle CORS (`OPTIONS`, origine `null` comme
en `file://`) reçoit `200` et `access-control-allow-origin: *` sur `/v1/messages` et `/v1/messages/count_tokens`,
mais `400` sans cet en-tête sur `/v1/messages/batches` et sur `/v1/files`. La décision D27 du projet
(`docs/DECISIONS.md:165-168`) reste donc exacte. Conséquences :

- la réduction de 50 % est hors de portée d'une page web ; elle vaudrait environ 5 CHF au niveau équilibré, pas de
  quoi justifier une enveloppe de bureau ;
- l'API de fichiers l'est aussi : chaque image repart en base64 à chaque passe ;
- le rapport de conception écrit que « le traitement différé divise ces montants par deux » : **c'est faux pour
  cette application**.

**Cache de consigne : presque sans objet.** Il fonctionne sur `/v1/messages`, mais :

- ce qui coûte, ce sont les images (588 à 2 352 jetons chacune), pas la consigne (150 à 400 jetons) ;
- le préfixe minimal cachable est de 512 jetons sur les modèles 5.5 d'après la table de la compétence `claude-api`
  (datée du 03.11.2026, non relue sur la page d'origine) [S] : les consignes actuelles sont en dessous.

Il devient utile dans un seul cas : la boucle de relecture de l'album (§ 2.3, passe 8), où les mêmes pages sont
renvoyées d'un tour à l'autre. Gain : quelques dizaines de centimes.

**Autres contraintes vérifiées** [V] : 600 images par requête au plus, 128 Mo par requête, 10 Mo par image.
Les modèles 5.5 réfléchissent par défaut et la réflexion est facturée comme de la sortie : fixer `effort: 'low'` sur
les passes de masse (le code le fait déjà pour IA8, `aidesSelection.ts:318`).

### 2.3 La chaîne proposée

Hypothèses, tirées des mesures du projet sur 2025 (`docs/DECISIONS.md:1595-1598`) : 3 000 photos, 257 rafales dont
86 % de paires, 90 événements, un album de 80 pages et 220 à 250 photos, 30 chapitres. Calcul :
`/tmp/claude-1000/s/237942810752/scratchpad/album_tech/couts.py`. Les jetons de sortie sont estimés (réflexion
comprise) : **marge d'erreur de ±50 % sur la sortie**, à remplacer par les consommations réelles du journal
(`navigateur/ia.ts:185-191`).

| # | Passe | Ce qu'elle rend | Envoi | Regroupement |
|---|---|---|---|---|
| 1 | **Fiche de chaque photo** | description de 5 à 12 mots, personnes (aucune, 1, 2-4, groupe), type, défauts (yeux fermés, bougé, tête coupée, contre-jour), note sur 10, « mérite une pleine page », bord où se trouve le sujet (pour le cadrage) | photo à l'endroit, 1 024 ou 1 568 px | 10 photos par appel, image par image (D46 : moins de confusions de numéros que sur planche) |
| 2 | **Meilleure de chaque rafale** | photo à garder, raison par photo | 1 568 px (D102 : à 1 024 px un visage de groupe fait 30 px) | une rafale par appel, 6 photos au plus (I5) |
| 3 | **Nom et résumé de chaque événement** | nom, résumé d'une phrase, importance pour l'année | texte (lieu, dates, calendrier, descriptions de la passe 1) et une planche de 24 | un événement par appel |
| 4 | **Présélection locale, gratuite** | quota par événement, liste courte de 2 à 3 fois le quota | aucun | calcul : note, diversité (pHash, heure, type), une seule photo par pile |
| 5 | **Sélection par événement** | photos retenues, photo forte, photos qui vont ensemble sur une double page, raison | planches de 12 vignettes de 384 px, plus descriptions et notes | un événement (ou un groupe de petits) par appel |
| 6 | **Arbitrage de l'année** | coupes entre événements (cinq gâteaux d'anniversaire), équilibre des saisons, chapitres et leur ordre | texte, plus planches d'ensemble de la sélection | un appel |
| 7 | **Titres de chapitres, introductions, légendes, couverture** | consignes existantes IA12 à IA14 | 8 photos par chapitre à 1 024 px ; couverture en deux temps | un chapitre par appel |
| 8 | **Relecture « directeur artistique »** | remarques exprimées en opérations (échanger, passer en pleine page, changer de gabarit, resserrer un cadrage) | chaque double page **rendue** en image d'environ 2 500 jetons | tout l'album en un appel, puis seulement les pages modifiées |
| 9 | **Retouches à la demande** | « refais ce chapitre avec plus de photos des enfants », « trois variantes pour cette double page » | pages ou planches concernées | un appel par demande |

La passe 1 remplace IA8 et IA9 d'un coup. La passe 4 est le garde-fou : le modèle ne choisit jamais parmi 3 000
photos, seulement parmi 5 à 30 déjà triées, sur des planches lisibles.

### 2.4 Trois niveaux

Coûts pour une année de 3 000 photos, en CHF au taux de l'application (0,80). [V pour les prix, S pour les volumes]

| Passe | Économe | Équilibré | Maximal |
|---|---|---|---|
| 1. Fiches | Haiku, 1 024 px : 0,44 | Haiku, 1 568 px : 0,76 | Sonnet, 1 024 px : 11,22 |
| 1 bis. Second avis sur la liste courte (700 photos) | — | Sonnet, 1 024 px : 2,34 | — |
| 2. Rafales | Haiku, 1 568 px : 0,16 | Haiku, 1 568 px : 0,16 | Sonnet, 1 568 px : 3,22 |
| 3. Événements | Haiku : 0,04 | Sonnet : 0,82 | Opus et recherche web : 2,65 |
| 5. Sélection | Sonnet : 1,19 | Opus : 2,38 | Fable 5.2 : 4,77 |
| 6. Arbitrage | Sonnet : 0,22 | Opus : 0,44 | Fable 5.2 : 0,89 |
| 7. Textes et couverture | Sonnet, titres seuls sur planche : 0,29 | Opus, recherche web sur les voyages : 2,21 | Opus, recherche web : 2,21 |
| 8. Relecture des pages | — | Opus, deux tours : 1,16 | Fable 5.2, trois tours : 3,48 |
| 9. Retouches | — | 10 demandes : 0,88 | 20 demandes : 1,76 |
| **Total** | **2,35 CHF** (2,93 USD) | **11,15 CHF** (13,94 USD) ; 8,80 CHF sans la passe 1 bis | **30,19 CHF** (37,73 USD) |

À titre de repère : une fiche par photo avec Opus à 1 024 px coûterait 22 CHF à elle seule ; avec Sonnet à 1 568 px,
17,50 CHF.

### 2.5 Avis franc sur le niveau maximal

**Ce qu'il achète réellement** : un regard de Sonnet sur les 3 000 photos (+10,50 CHF), Sonnet sur les rafales
(+3 CHF), Fable 5.2 au lieu d'Opus pour choisir et relire (+5 CHF).

**Ce que les preuves disent** :

- Rafales : l'essai du projet sur 26 vraies rafales donne une photo acceptable dans 21 cas sur 22 avec Haiku à
  1 568 px, et « Sonnet ne fait pas mieux pour dix fois le prix » (`docs/DECISIONS.md:1150-1160`, `:1596`). Les
  3 CHF de Sonnet sur les rafales sont **du gaspillage démontré**.
- Fiches : noter avec Sonnet 2 300 photos qui n'entreront jamais dans la liste courte n'améliore pas l'album.
  Gaspillage probable. [S]
- Sélection et relecture avec Fable 5.2 : gain **inconnu**. C'est là que le jugement compte (récit, goût), donc le
  seul endroit où un modèle plus fort peut se justifier, mais rien ne le prouve.

**Recommandation** : niveau équilibré par défaut, sans la passe 1 bis tant qu'elle n'a pas prouvé son utilité
(environ 9 CHF), plafond du projet à 30 CHF. L'argent restant est mieux employé en **retouches à la demande**
(10 centimes pièce) qu'en modèle plus cher sur tout. Le choix du modèle de la passe 5 se tranche par un essai, pas
par principe (§ 7.2).

### 2.6 Hors du prix : durée, volume, règles d'or

- **Volume envoyé** [S] : 3 000 photos à 1 568 px, environ 350 Ko pièce, soit 1 Go montant ; à 1 024 px, 450 Mo.
  Compter 10 à 30 minutes selon la ligne, davantage que le calcul lui-même.
- **Durée** [S] : 300 appels pour la passe 1 ; à trois de front (`ia.ts:17`), 20 à 30 minutes. Passer à 6 ou 8 de
  front si la limite du compte le permet. Le cache rend la chaîne reprenable après fermeture de l'onglet (règle 7).
- **Règle d'or 5** : la chaîne reste facultative (sans clé, la passe 4 seule donne une sélection locale par netteté,
  exposition et diversité), le coût se montre **une fois** pour toute la chaîne, le budget et le cache existants
  s'appliquent. Seul change le « à la carte » : une décision au lieu de seize.
- **Règle d'or 3** : la sélection est une proposition, marquée d'origine IA, acceptée en bloc ou photo par photo ;
  rien n'entre dans `Album/` avant.
- **Règle d'or 8** : les nouvelles consignes (fiche, sélection, relecture) doivent être calibrées sur de vraies
  photos avant d'être figées ; les consignes existantes (critères, meilleure de la pile, textes) se reprennent mot
  pour mot.

---

## 3. Ce que l'IA sait et ne sait pas juger

### 3.1 Mesuré par le projet sur ses propres photos [V, `docs/DECISIONS.md`]

| Jugement | Résultat | Référence |
|---|---|---|
| Meilleure d'une rafale | Acceptable 21 fois sur 22 (Haiku, 1 568 px) ; « la plus nette » : 16 ; hasard : 15 | D102, `:1150-1160` |
| Yeux fermés | 50 photos reconnues sur 59 à 1 568 px ; 35 avec des visages recadrés (lunettes et masques trompent) | `:1596` |
| Taille d'envoi | À 1 024 px, un visage de photo de groupe fait 30 px : insuffisant | `lib/iaRafales.ts:13-15` |
| Grands groupes | Au-delà de 5 personnes, ni l'utilisateur ni l'IA ne départagent | `iaRafales.ts:17` |
| Doublons de scène | Le hachage ne rapproche pas deux panoramas au premier plan différent (distance 26 à 36, comme deux scènes différentes) : il faut le modèle | `:1587-1588` |
| Planches trop denses | Descriptions inventées et numéros confondus sur de grandes planches ; d'où 6 photos par décision | I5, D6, D46 |
| Netteté locale | Sur 257 rafales, la deuxième photo a au moins 90 % de la netteté de la première dans 202 : la netteté ne départage rien | D99, `:1073-1075` |

### 3.2 Ce que j'en déduis [S]

- **Fiable** : netteté du sujet, yeux fermés à bonne définition, tête coupée, contre-jour, type de photo, nombre
  approximatif de personnes, description factuelle, redondance de deux scènes vues côte à côte.
- **Moyen** : émotion et « instant » (le modèle préfère souvent la photo posée, regard vers l'appareil, à la photo
  spontanée ; D102 note que l'auteur valide ce choix), qualité d'un cadrage, intérêt narratif d'une photo isolée.
- **Faible ou impossible** : ce qui compte pour la famille sans se voir (le premier vélo, la dernière photo d'un
  grand-parent), l'équilibre entre personnes, la comparaison fine entre photos vues dans des appels différents (une
  note de 7 dans un lot ne vaut pas un 7 dans un autre : c'est pourquoi la passe 5 revoit les candidates ensemble).

### 3.3 Les personnes

La documentation dit : « Claude cannot be used to name people in images and refuses to do so »
(https://platform.claude.com/docs/en/build-with-claude/vision, § Limitations). [V] L'IA ne peut donc pas dire qui est
sur une photo, et je ne bâtirais rien sur une reconnaissance « à partir de photos de référence ». [S] Dans un même
événement, elle peut en revanche remarquer « le même enfant en veste rouge sur 9 photos sur 12 » : utile pour varier
à l'intérieur d'une sortie, pas pour équilibrer une année.

**Regroupement local des visages, sans identification** : faisable, mais ni gratuit ni léger.

| Option | Licence | Ce qu'elle donne | Remarque |
|---|---|---|---|
| MediaPipe Face Landmarker (`@mediapipe/tasks-vision`) | Non indiquée sur la page lue ; Apache 2.0 d'après mes connaissances [S] | Détection, 478 points, 52 coefficients d'expression (dont le clignement) ; **aucune empreinte d'identité** [V] | Déjà essayé par le projet pour recadrer les visages : « 10 Mo de bibliothèque », et les recadrages trompaient l'IA (D102) |
| ONNX Runtime Web, détecteur YuNet, empreinte SFace (OpenCV Zoo) | Apache 2.0 [V] | Empreinte d'identité ; précision annoncée 0,9940, 0,9932 en version quantifiée [V] ; modèle d'environ 37 Mo, 10 Mo quantifié [S] | Le plus propre côté licence |
| `@vladmandic/human` | MIT pour le code [V] ; licences des modèles non vérifiées | Détection, maillage, empreinte « FaceRes », émotion ; WebGL, WASM, WebGPU [V] | Tout en un, fondé sur TensorFlow.js |
| InsightFace (buffalo, ArcFace) | Modèles « for non-commercial research purposes only » [V] | Les meilleures empreintes | **À écarter** pour un dépôt publié sous MIT |

Sources : https://developers.google.com/edge/mediapipe/solutions/vision/face_landmarker,
https://huggingface.co/opencv/face_recognition_sface, https://github.com/vladmandic/human,
https://github.com/deepinsight/insightface.

Coût de développement [S] : 5 à 8 jours. Détection et empreinte dans un worker (3 à 8 minutes pour 3 000 photos en
WASM), regroupement (distance cosinus, agglomération), écran pour réunir et nommer cinq à huit groupes, essais sur de
vraies photos. Difficultés propres au projet : en `file://`, les fichiers WASM et les modèles ne se chargent pas par
`fetch`, il faut les incorporer (le fichier HTML grossit de 15 à 50 Mo) ou les mettre dans un fichier `.js` voisin
chargé par balise `<script>`. Limites connues [S] : visages d'enfants et de bébés mal séparés et changeants sur un
an, profils, lunettes de soleil, masques de ski. Les empreintes sont des données biométriques : à garder en local,
hors de la sortie.

**Avis** : à reporter après le premier essai avec l'utilisatrice. Commencer par deux mesures gratuites : la passe 1
compte adultes et enfants, et la relecture demande explicitement « quelqu'un manque-t-il dans cet album ? ». Si la
réponse de l'utilisatrice est « oui, moi » (la personne qui tient l'appareil), le regroupement des visages devient
justifié.

### 3.4 Ce que dit la recherche

- **AlbumBench** (Huang, Price, Fan, Morse ; CVPR 2026 ; https://byu-vision.github.io/albumbench/) : 27 051 images,
  641 albums, quatre tâches (choisir selon une intention, noter, étiqueter, regrouper). Les modèles propriétaires
  devancent nettement les modèles ouverts, mais même les meilleurs « sometimes struggle with tasks that humans find
  relatively easy ». [V, page du projet ; les chiffres par modèle sont dans des images que je n'ai pas lues]
  D'après le résumé de l'affiche rendu par la recherche, les modèles réussissent parfois mieux sur des légendes que
  sur les images brutes [S, non relu] : cela conforte l'ordre « décrire d'abord, choisir ensuite ».
- **Automatic Triage for a Photo Series** (Chang, Yu, Wang, Ashley, Finkelstein ; SIGGRAPH 2016 ;
  https://pixl.cs.princeton.edu/pubs/Chang_2016_ATF/index.php) : 15 545 photos en 5 953 séries, préférences humaines
  à l'intérieur de chaque série. [V] Enseignement : dans une série, la préférence est **relative** ; on compare les
  photos entre elles, on ne note pas chacune dans l'absolu. C'est ce que font IA16 et la passe 5.
- **Mise en pages** : « Blocked Recursive Image Composition » (Atkins, ACM Multimedia 2008, DOI
  10.1145/1459359.1459496 ; brevet HP https://patents.google.com/patent/US7743322) : la page est un arbre binaire de
  découpes, les photos gardent leur proportion, on garde l'arbre au meilleur score. [V pour l'existence et le
  principe, d'après le brevet] « Employing Aesthetic Principles for Automatic Photo Book Layout » (Sandhaus,
  Rabbath, Boll ; MMM 2011 ;
  https://www.offis.de/offis/publikation/employing-aesthetic-principles-for-automatic-photo-book-layout-1.html) :
  principes de composition traduits en fonction de coût, optimisée par algorithme génétique. [V pour l'existence]
  Grille justifiée de Flickr (https://github.com/flickr/justified-layout, MIT) : remplissage glouton de rangées à
  hauteur cible. [V]
- Je n'ai trouvé **aucune étude récente** mesurant un modèle de langage et de vision sur la détection des yeux
  fermés ou sur la qualité d'une sélection d'album complète. Les mesures du projet (§ 3.1) sont la meilleure preuve
  disponible.

---

## 4. Générer l'album dans le navigateur

### 4.1 Trois filières, pas deux

| Filière | Ce que l'imprimeur reçoit | Ce qu'il exige techniquement | État |
|---|---|---|---|
| **(a) PDF prêt à imprimer** | Un PDF des pages intérieures, souvent un second pour la couverture | Format fini exact, fond perdu (3 mm ou 0,125 pouce), images à 300 ppp au format posé, polices incorporées, un seul espace de couleur ; parfois PDF/X ; couverture à plat avec un dos dont la largeur dépend du nombre de pages et du papier ; nombre de pages pair ou multiple de 4 ; taille de fichier plafonnée | À écrire |
| **(b) Dossier pour l'éditeur de l'imprimeur** | Des photos numérotées et un fichier de textes à recopier | Rien : JPEG en sRVB, noms triés | **Fait** (`Album/`, `textes_album.md`) |
| **(c) Pages rendues en images** | Une image JPEG par page (ou par double page), à 300 ppp, posée en « photo pleine page » dans n'importe quel éditeur | L'éditeur doit offrir un gabarit pleine page à fond perdu ; garder les textes à distance du bord ; le texte devient une image | À écrire, presque gratuit une fois le rendu fait |

La filière (c) n'était pas dans la question. Je la recommande comme **premier livrable** : elle marche avec ifolor
comme avec tout autre service, sans attendre le choix de l'imprimeur, et le même rendu sert à l'aperçu et à la
relecture par l'IA. Son défaut : un texte en image est un peu moins net qu'un texte vectoriel, et l'éditeur de
l'imprimeur peut rogner différemment.

Les exigences de (a) sont génériques [S] ; les seules lues ce jour viennent d'un extrait de recherche sur un
imprimeur (https://prestophoto.com/help/PDF+Specs : sRVB, environ 300 ppp, fond perdu de 0,125 pouce, polices
entièrement incorporées). Les chiffres par imprimeur relèvent de l'autre agent.

### 4.2 Bibliothèques PDF sans serveur

| Bibliothèque | Version et date [V, registre npm] | Licence | Poids | Remarques |
|---|---|---|---|---|
| `pdf-lib` | 1.17.1, **inchangée depuis le 12.05.2022** | MIT | 513 Ko minifié, 207 Ko compressé [V] | Sans dépendance, marche en `file://` [V par essai]. JPEG incorporé tel quel [V]. Polices par `@pdf-lib/fontkit` (741 Ko, 342 Ko compressé) [V]. Construit tout le PDF en mémoire. |
| `@cantoo/pdf-lib` | 2.11.1, 15.09.2026 | MIT [S] | proche [S] | Reprise maintenue de la précédente ; non essayée. |
| `pdfkit` | 0.21.0, 20.11.2026 | MIT [S] | plus lourd [S] | Conçue pour Node (flux) ; version navigateur à empaqueter. Non essayée. |
| `jspdf` | 4.2.1, 17.03.2026 | MIT [S] | environ 300 Ko [S] | Polices et couleurs plus limitées. Non essayée. |
| Écrivain maison au fil de l'eau | prototype de 100 lignes, `album_tech/flux.mjs` | — | nul | Mémoire constante. Le texte reste à traiter (voir 4.4). |

### 4.3 Essais [V]

Photos d'essai : huit JPEG synthétiques de 4 000 × 3 000 px, 4,4 Mo chacun (6 Mo dans le navigateur), répétés.
Scripts : `pdflib.mjs`, `flux.mjs`, `essai_pdf.html`, `nav.mjs`, `police.mjs` dans
`/tmp/claude-1000/s/237942810752/scratchpad/album_tech/`.

| Essai | Résultat |
|---|---|
| `pdf-lib`, Node 24, 50 / 150 / 300 photos pleine définition | PDF de 218 / 653 / 1 306 Mo en 0,5 / 1,6 / 9,1 s. **Pic de mémoire : 554 / 1 445 / 2 756 Mo**, soit deux fois la taille du PDF. |
| Reprise des octets | Le premier JPEG se retrouve **octet pour octet** dans le PDF (`/DCTDecode`) : aucune recompression. |
| `pdf-lib` dans Chromium sans affichage, page ouverte en `file://` | 50 / 150 / 300 photos : 0,6 / 1,6 / 10,2 s, PDF de 314 / 941 / 1 882 Mo, sans erreur, sur une machine de 16 Go. |
| Écrivain au fil de l'eau, Node, 300 photos | 1 306 Mo en **3,4 s, pic de 128 Mo**. Relu par `pypdf` : 300 pages, `TrimBox` et `MediaBox` correctes, image identique au fichier source. Une photo sur deux y est **recadrée par un rectangle de découpe, sans réencodage**. |
| Même écrivain dans Chromium en `file://` (vers un puits qui compte les octets) | 1 882 Mo en 1,2 s. |
| Police TrueType incorporée par `pdf-lib` et `fontkit`, sous-ensemble | Police de 371 Ko réduite à 5 Ko ; `Type0`, `CIDFontType2`, `Identity-H`, `FontFile2` ; texte accentué relu correctement par `pypdf`. |

Limites de ces essais : pas de vraies photos, pas d'écriture réelle par `FileSystemWritableFileStream` (l'essai sans
affichage ne peut pas ouvrir le sélecteur de dossier ; l'application écrit déjà 3 000 photos par ce moyen,
`navigateur/album.ts:197-198`), mémoire non mesurée dans le navigateur, Chromium d'essai plus ancien que celui
attendu par Playwright.

### 4.4 Verdict : solide, avec quatre points fragiles

**Solide** : fabriquer le fichier. Pas de limite propre à `file://` (tout est du JavaScript incorporé au fichier
HTML, environ 1,3 Mo de plus avec `fontkit`, plus les polices en base64).

**Mémoire** : avec `pdf-lib` et des originaux en pleine définition, le pic vaut deux fois le PDF. À 250 photos de
4 à 6 Mo, cela fait 2 à 3 Go : passe sur 16 Go, risqué sur un portable de 8 Go. Deux parades :

1. **Rééchantillonner au format posé** (300 ppp, qualité 0,92) toute photo plus petite que la pleine page, et ne
   reprendre l'original tel quel que pour les pleines pages. Une photo de 12 MP imprimée en pleine page A4 est déjà
   à 300 ppp : rien à gagner ; une photo dans un cadre de 9 × 6 cm passe de 4,4 Mo à environ 0,3 Mo. Un album de
   80 pages descend vers 150 à 300 Mo [S], et la mémoire suit. C'est aussi ce qu'attendent les imprimeurs qui
   plafonnent la taille du fichier.
2. **Écrivain au fil de l'eau** si l'on tient au « sans recompression » partout : vérifié, mémoire constante.

**Points fragiles** :

1. **Texte et polices.** Avec `pdf-lib`, c'est réglé (vérifié). Avec l'écrivain maison, il faut soit écrire
   l'incorporation des polices (c'est le travail que fait `pdf-lib`), soit tracer les glyphes en courbes avec
   `fontkit` : texte vectoriel, aucune police à incorporer, aucun refus d'imprimeur pour police manquante [S, non
   essayé]. Dans tous les cas, **les coupures de ligne se calculent une seule fois**, avec les mêmes mesures pour
   l'écran et pour le PDF, sinon l'aperçu ment.
2. **Couleur.** Rester en sRVB et ne pas convertir en CMJN dans le navigateur : les presses de livres photo
   convertissent elles-mêmes [S]. Deux pièges : un JPEG repris tel quel avec un profil Display P3 incorporé est lu
   comme du sRVB si le PDF le déclare `DeviceRGB` (il faut recopier son profil dans un espace `ICCBased`) [S] ; un
   JPEG CMJN exige un tableau `Decode` inversé [S, d'après un commentaire de code d'une autre bibliothèque].
3. **PDF/X.** Faisable à la main (intention de sortie avec profil d'impression, `TrimBox` et `BleedBox`,
   métadonnées), mais **invérifiable dans le navigateur** : il faut un outil de contrôle externe. À ne faire que si
   l'imprimeur retenu l'exige. [S]
4. **Couverture.** Une page à plat (quatrième, dos, première) dont la largeur du dos dépend du nombre de pages et
   du papier de chaque imprimeur. C'est un profil par imprimeur, et la seule vraie validation est **un exemplaire
   d'épreuve** (une à deux semaines de délai).

---

## 5. La mise en pages automatique « jolie »

### 5.1 Technique retenue

Trois couches, toutes en fonctions pures testables dans `app/src/lib/` :

1. **Gabarits paramétrés.** Un gabarit est un petit arbre de découpes (rangées et colonnes) dans la zone utile de
   la page, avec des gouttières fixes. Pour 1 à 4 photos, on énumère les arbres possibles (quelques dizaines) ; pour
   5 ou 6, une grille justifiée. C'est l'idée d'Atkins (2008) réduite à un catalogue fini. Chaque case a un format ;
   la photo y est recadrée au plus de 12 à 15 % par côté, ancrée du côté où se trouve le sujet (indication de la
   passe 1, catégorielle : les coordonnées rendues par le modèle sont approximatives d'après la documentation).
2. **Coût d'une double page.** Somme pondérée de : surface perdue par recadrage ; écart entre la taille d'une photo
   et son importance (note, ★★) ; absence de photo dominante ; visage ou sujet dans le pli ou près de la coupe ;
   répétition du gabarit de la double page précédente ; mélange d'orientations mal servi.
3. **Pagination par programmation dynamique**, chapitre par chapitre, comme une coupure de paragraphe en lignes :
   on découpe la suite ordonnée des photos en doubles pages en minimisant le coût total, sous contraintes (un
   chapitre commence sur une nouvelle double page, une pile ou une rafale n'est pas coupée, nombre de pages cible,
   une double page aérée toutes les trois ou quatre). Quelques millisecondes par chapitre.

Le résultat est une description de scène (cases en millimètres, cadrage par case, blocs de texte avec leurs lignes
déjà coupées) rendue par **trois moteurs** : aperçu à l'écran, image de page à 300 ppp (filière c, et images de la
relecture IA), PDF (filière a).

### 5.2 Jeu minimal de gabarits

Douze gabarits de page et quatre de double page, déclinés par symétrie gauche et droite :

| Photos | Gabarits |
|---|---|
| 1 | pleine page à fond perdu ; photo avec marges blanches ; photo, marges et légende |
| 2 | deux paysages empilés ; deux portraits côte à côte ; une grande et une petite |
| 3 | une grande et deux petites (en colonne ou en rangée) ; trois portraits en colonnes |
| 4 | grille 2 × 2 ; une grande et trois petites |
| 5 ou 6 | mosaïque justifiée |
| 0 | page de texte |
| Double page | panorama sur les deux pages ; photo forte à fond perdu face à une grille ; ouverture de chapitre (titre, introduction, photo forte) ; double page calme (une photo et du blanc) |

### 5.3 Ce qui fait « graphiste » plutôt que « machine »

1. **Une seule grille** : marges extérieures nettement plus larges que les gouttières (par exemple 12 à 15 mm et
   3 mm), les mêmes partout, lignes hautes et basses alignées d'une page à l'autre de la double page.
2. **Une hiérarchie** : une photo dominante par double page, au moins deux fois plus grande que les autres. La
   grille de quatre photos égales à chaque page est la signature de la machine.
3. **Du rythme** : alternance de pages denses et de pages aérées, une pleine page toutes les trois ou quatre
   doubles pages, du blanc assumé.
4. **De la retenue** : peu de gabarits, une famille de polices (deux au plus), ni ombre, ni cadre, ni fond décoré,
   ni photo penchée.
5. **Des cadrages constants** : trois formats seulement (3:2, 4:3, 1:1), jamais de recadrage qui coupe un visage.
6. **Rien d'important dans le pli ni à moins de 5 mm de la coupe.**
7. **Une cohérence de ton** par double page : ne pas poser une photo au flash de nuit contre une plage en plein
   soleil. C'est exactement ce que la relecture IA sait signaler.
8. **Des textes rares et courts** : un titre par chapitre, une légende pour 10 à 15 % des photos, toujours au même
   endroit, en petit corps.
9. **Une typographie correcte** : apostrophes courbes, espaces insécables avant « : ; ? ! », dates écrites à la
   suisse, pas de mot seul en dernière ligne.
10. **Des ouvertures de chapitre** reconnaissables, toujours bâties de la même façon.

---

## 6. L'éditeur

### 6.1 Le plus petit qui suffit

Six gestes, tous sur des **cases de gabarit**, jamais en placement libre :

| Geste | Réalisation | Réutilise |
|---|---|---|
| Échanger deux photos, ou remplacer une photo par une autre du même événement | glisser d'une case à l'autre ; tiroir « autres photos de ce moment » | `GrillePhotos`, `piles()`, `noterAlbum` |
| Changer le gabarit d'une page | bouton « autre disposition » qui fait défiler les trois meilleurs gabarits pour ces photos | moteur du § 5 |
| Recadrer dans la case | le Recadreur, format verrouillé sur celui de la case | `Recadreur.tsx`, `lib/recadrage.ts` |
| Déplacer une photo vers la page précédente ou suivante | glisser, ou deux flèches ; la page se recompose | pagination du chapitre |
| Modifier titres et légendes | texte simple, saisi dans la page, un style par rôle | `changerLegende`, `titres`, `intros`, `Album.tsx:166-235` |
| Ajouter une page de texte, ajouter ou retirer une page | gabarit « 0 photo » | — |

Plus un geste de sécurité : **épingler** une double page (elle ne bouge plus quand le reste est recalculé), et
l'annulation existante (`appliquer()`, Ctrl+Z).

Ce qui n'y est pas, volontairement : déplacer ou redimensionner une photo au pixel, calques, rotation libre, fonds,
décors, texte riche, choix de police par bloc, gabarits dessinés par l'utilisateur.

### 6.2 Où est le piège

1. **Régénérer contre modifier.** Dès que l'utilisatrice a corrigé la page 12, tout recalcul (une photo ajoutée au
   chapitre 3, une relecture IA acceptée) risque de défaire son travail. C'est le point qui explose. Parade : la
   pagination est **locale au chapitre**, les pages épinglées sont des points fixes, et chaque retouche est
   enregistrée comme une contrainte (« ces trois photos ensemble », « ce gabarit ici ») et non comme une position.
   Une modification du chapitre 3 ne touche jamais le chapitre 7.
2. **Le placement libre.** Chaque liberté de plus (déplacer, superposer, tourner) multiplie les cas de l'éditeur,
   de l'annulation et des trois moteurs de rendu. C'est ce qui fait un logiciel d'imprimeur.
3. **La fidélité du texte** entre écran, image et PDF (§ 4.4).
4. **Les profils d'imprimeur** : formats, marges de sécurité, dos de couverture, nombre de pages admis. Un seul
   format au départ.
5. **Le recadrage par emplacement** : aujourd'hui un recadrage par photo (`plan.ts:116-117`). Il faut garder celui
   de l'utilisateur comme zone à préserver et calculer le cadrage de la case à l'intérieur, sans casser l'écriture
   de `Album/`.
6. **Le coût d'interface du projet** : toute modification d'écran passe par une quinzaine d'agents de revue
   (CLAUDE.md). Un éditeur, même minimal, est le lot le plus exposé à ce coût.

---

## 7. Estimation et ordre

### 7.1 Effort [S]

En jours au rythme observé du projet (code produit avec des agents), essais sur de vraies photos compris. La moitié
de l'effort de (i) est de la calibration, pas du code.

| Lot | Contenu | Jours |
|---|---|---|
| (i) Sélection proposée par IA | chaîne unique avec une estimation et une reprise, fiche par photo, quotas et liste courte (fonctions pures), sélection par événement, arbitrage, propositions annulables d'origine IA, banc d'essai contre `BESTOF_2025` | 4 à 6 |
| (ii) Mise en pages automatique et aperçu | format du livre, gabarits, coût, pagination, rendu en image, vue en doubles pages | 4 à 6 |
| (iii) Éditeur minimal | six gestes, épinglage, annulation, relecture IA exprimée en opérations | 5 à 8, davantage avec les revues d'interface |
| (iv) Export PDF imprimable | pages intérieures, polices, boîtes de coupe et de fond perdu, rééchantillonnage, couverture, un profil d'imprimeur | 3 à 4, plus 1 à 2 par imprimeur supplémentaire, plus le délai d'une épreuve |
| (v) Export pour un éditeur d'imprimeur | dossier numéroté et textes : **déjà fait** ; pages en images : 1 jour après (ii) | 0 à 1 |
| En option : regroupement local des visages | § 3.3 | 5 à 8 |

Total hors option : 16 à 25 jours.

### 7.2 Ordre, pour un essai au plus tôt

0. **Un jour, sans interface.** Lancer les passes 1, 2, 4 et 5 sur l'année 2025 réelle avec un script d'essai,
   comparer la sélection proposée aux 75 photos du `BESTOF_2025` de la famille (`docs/DECISIONS.md:188-192`), et
   montrer à l'utilisatrice une simple planche de la sélection : « ce choix te convient-il ? ». C'est l'hypothèse la
   plus risquée (le goût) et elle se teste pour moins d'un franc. Le même banc tranche Sonnet, Opus ou Fable pour la
   passe 5.
1. **(i) Sélection proposée**, branchée sur l'étape Sélection existante. Premier essai réel possible en une
   semaine : elle obtient un album présélectionné qu'elle corrige avec les outils existants et exporte vers ifolor
   comme aujourd'hui.
2. **(ii) Mise en pages et aperçu, puis (v) pages en images.** Deuxième essai : « voici ton album mis en pages »,
   imprimable par n'importe quel service en posant une image par page.
3. **(iii) Éditeur**, geste par geste, dans l'ordre où elle les réclame (probablement : échanger, autre
   disposition, textes).
4. **(iv) PDF**, quand l'autre agent a désigné l'imprimeur, avec une épreuve commandée avant d'annoncer que c'est
   prêt.

---

## 8. Vérifié et supposé : récapitulatif

**Vérifié** : tout le § 1 (code lu) ; prix, jetons d'image, limites de requête, absence de CORS sur les lots et les
fichiers (documentation et requêtes du 08.12.2026) ; concordance de `tarifs.ts` ; mesures du projet citées de
`docs/DECISIONS.md` ; essais PDF (reprise des octets, mémoire sous Node, exécution en `file://` dans Chromium,
écrivain au fil de l'eau, recadrage par découpe, police incorporée) ; versions et dates des bibliothèques PDF ;
licences de SFace et d'InsightFace ; absence d'empreinte d'identité dans MediaPipe ; existence et chiffres
d'AlbumBench et de la base de Chang et al.

**Supposé** : tous les volumes de jetons de sortie (±50 %) et donc les totaux par niveau à ce facteur près ; le taux
de change ; le seuil de 512 jetons du cache ; la supériorité éventuelle d'Opus ou de Fable pour la sélection ; les
tailles des modèles de visages et la qualité du regroupement sur des enfants ; les exigences des imprimeurs, PDF/X
et la gestion des profils de couleur ; la taille d'un PDF rééchantillonné ; tous les efforts en jours.

**Non fait** : aucun appel payant à l'API, aucun essai sur de vraies photos, aucun prototype du moteur de mise en
pages, aucune mesure de mémoire dans le navigateur, aucun essai de `@cantoo/pdf-lib`, `pdfkit` ou `jspdf`.

---

## Sources

- Prix : https://platform.claude.com/docs/en/about-claude/pricing (08.12.2026)
- Images : https://platform.claude.com/docs/en/build-with-claude/vision (08.12.2026)
- Lots : https://platform.claude.com/docs/en/build-with-claude/batch-processing (08.12.2026)
- AlbumBench : https://byu-vision.github.io/albumbench/
- Chang et al. 2016 : https://pixl.cs.princeton.edu/pubs/Chang_2016_ATF/index.php
- Atkins 2008 : DOI 10.1145/1459359.1459496 ; https://patents.google.com/patent/US7743322
- Sandhaus et al. 2011 : https://www.offis.de/offis/publikation/employing-aesthetic-principles-for-automatic-photo-book-layout-1.html
- Grille justifiée : https://github.com/flickr/justified-layout
- pdf-lib : https://github.com/Hopding/pdf-lib
- MediaPipe : https://developers.google.com/edge/mediapipe/solutions/vision/face_landmarker
- SFace : https://huggingface.co/opencv/face_recognition_sface ; https://github.com/opencv/opencv_zoo
- InsightFace : https://github.com/deepinsight/insightface
- Human : https://github.com/vladmandic/human
- Exigences PDF d'un imprimeur (extrait de recherche) : https://prestophoto.com/help/PDF+Specs
