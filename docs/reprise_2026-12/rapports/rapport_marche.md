# Tri des photos de famille et préparation d'albums : état du marché et recommandation

Rapport d'analyse produit, 8 décembre 2026. Recherche sur Internet (pages d'éditeurs, aides en ligne, tests, enquêtes, forums). Aucun produit n'a été installé ni essayé : tout repose sur des sources écrites. « NV » = non vérifié sur une source ; « non trouvé » = cherché, rien dans les sources lues (ce qui ne prouve pas l'absence).

## 0. En bref

- **Presque chaque brique du besoin existe déjà** quelque part : regroupement par date et lieu, doublons, rafales avec « meilleure photo », floues, voyages détectés par la distance au domicile, et même le rapprochement avec un calendrier `.ics` (jAlbum) ou un calendrier lié (Mylio).
- **Aucun produit trouvé ne réunit tout** : calendrier + lieux connus + floues + doublons + vrais dossiers nommés + sélection pour un album ifolor, en local, en français, pour une non-informaticienne.
- **Les produits qui « donnent envie » ne demandent rien avant de montrer un résultat** : ils trient seuls, montrent le résultat, et l'utilisateur ne corrige que ce qui cloche. Treize étapes guidées avec validation à chacune vont à l'inverse de cela, même si chaque étape est bien faite.
- **Le vrai travail humain incompressible est la sélection pour l'album**, pas le classement en dossiers. Un test suisse (PCtipp, 2025) montre que la mise en page d'un livre de 157 photos déjà choisies prend 35 à 55 minutes avec les assistants CEWE et ifolor. Le temps perdu est avant : choisir 150 photos parmi 3000.
- **Recommandation** : application maison **recentrée** (moteur conservé, parcours refondu en « résultat d'abord, revue par exception, sélection pour l'album au centre »), après un **essai comparatif d'une heure** contre l'existant gratuit le plus proche (Gearmage Photo Organizer + ifolor Designer), avec la vraie utilisatrice et un vrai mois de photos.

---

## 1. Ce qui existe (2025-2026)

### 1.1 Tableau comparatif

Légende des colonnes : **Lieu** = regroupe ou cherche par position GPS ; **Date/évén.** = regroupe par date ou événement ; **Lieux nommés** = points connus (maison, parents) ; **Cal.** = utilise un calendrier ; **Floues** = repère les photos floues ; **Doubl./raf.** = doublons et rafales ; **Meilleure** = propose la meilleure d'un groupe ; **Dossiers** = écrit de vrais dossiers nommés sur le disque.

#### Services grand public (nuage)

| Produit | Lieu | Date/évén. | Lieux nommés | Cal. | Floues | Doubl./raf. | Meilleure | Dossiers | Local/nuage | Prix | Facilité |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **Google Photos** | Oui (recherche et albums par lieu) | Oui : souvenirs, albums automatiques après un voyage ou un événement | NV | Non trouvé | Oui : « Vérifier et supprimer » liste les photos floues (jugé trop large par des testeurs) | Piles de photos similaires (application mobile seulement d'après l'aide) | Oui : « meilleur choix » en couverture de pile | Non : albums virtuels ; export Takeout, un dossier par album | Nuage | 15 Go gratuits, puis abonnement (tarif NV) | Très facile |
| **Apple Photos** | Oui : collections « Voyages » d'après la position | Oui : Souvenirs, Collections | NV | Non trouvé | Non trouvé | Oui : album « Doublons » avec fusion ; rafales NV | NV | Non : bibliothèque ; export avec sous-dossiers par « moment » | Mac/iPhone + iCloud | Inclus (iCloud+ payant) | Très facile, mais exige un Mac |
| **Amazon Photos** | Oui (recherche par lieu, membres Prime) | Oui (dates, fil de souvenirs) | NV | Non trouvé | NV | Non trouvé (des utilisateurs le réclament) | Non trouvé | Non | Nuage | Inclus dans Prime ; disponibilité en Suisse NV | Facile |

#### NAS et auto-hébergé

| Produit | Lieu | Date/évén. | Lieux nommés | Cal. | Floues | Doubl./raf. | Meilleure | Dossiers | Local/nuage | Prix | Facilité |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **Synology Photos** | Oui : album « Lieux » automatique (carte sur mobile) | Chronologie ; pas de regroupement par événement trouvé | Non trouvé | Non | Non trouvé | Empilement des photos similaires (v1.8, DSM 7.2+) ; pas d'outil de suppression des doublons trouvé | Couverture de pile réglable à la main ; choix automatique non documenté | Affiche les dossiers existants ; n'en crée pas par événement (NV) | NAS local | Gratuit avec le NAS | Facile à consulter |
| **QNAP QuMagie** | Oui (albums par lieu) | Chronologie ; catégorie « Événements » citée, détail NV | Non trouvé | Non | Non trouvé | Oui : doublons exacts, rafales et quasi-identiques, revue et suppression en une passe | NV | NV | NAS local | Gratuit avec le NAS | Facile |
| **Immich** | Oui : carte, géocodage inverse (ville, pays) | Chronologie, « ce jour-là » | Non trouvé | Non | Non | Oui : détection de doublons par apprentissage, piles | Non (choix manuel de la photo principale) | Vue dossiers ; modèle de stockage selon les métadonnées (pas de noms d'événements) | Auto-hébergé | Gratuit, libre | Usage facile, installation technique (serveur) |
| **PhotoPrism** | Oui (Lieux) | Oui (Moments, Calendrier par mois) | Non trouvé | Non (la vue « Calendrier » est une vue par mois, pas un rapprochement d'agenda) | Filtre « qualité » ; détection de flou NV | Doublons exacts masqués, piles | NV | Vue dossiers des originaux | Auto-hébergé | Gratuit ; offre Plus env. 60 $/an (source tierce) | Usage moyen, installation technique |

#### Logiciels de bureau (catalogueurs)

| Produit | Lieu | Date/évén. | Lieux nommés | Cal. | Floues | Doubl./raf. | Meilleure | Dossiers | Local/nuage | Prix | Facilité |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **digiKam 8** | Oui : géolocalisation, géocodage inverse en étiquettes | Oui (dates, chronologie) | Non trouvé | Non trouvé | Oui : « Image Quality Scanner » (flou, bruit, exposition, ou réseau de neurones) | Oui : recherche de doublons et de similaires (empreintes) ; retours d'utilisateurs mitigés, anciens | Non trouvé | Oui : ses albums sont les dossiers du disque | Local | Gratuit, libre | Difficile |
| **Mylio Photos** | Oui (carte) | Oui : vue calendrier, événements | NV | **Oui : calendriers liés (Outlook, Google, iCloud via le système)** ; import d'un fichier `.ics` non confirmé ; événements virtuels | Non trouvé | Oui : DeDupe (doublons), DeClutter (rafales et similaires selon heure et lieu) | « Quick Review » ; choix automatique NV | Lit les dossiers en place ; les événements ne déplacent rien | Local, synchronisation entre appareils | Version gratuite ; Photos+ : 120 à 240 $/an selon les sources (contradictoires) | Moyenne |
| **Excire Foto 2025/2027** | Oui (carte) | Tri par date, séquence, scène | Non trouvé | Non trouvé | Oui : netteté, netteté des yeux | Oui : doublons exacts et proches ; groupes par rafale et ressemblance | Oui : note esthétique, netteté, expression ; « smart selection » | NV (ne semble pas créer de dossiers d'événements) | Local, IA locale | Achat unique env. 190 à 230 $ | Moyenne ; interface en français NV |
| **Lightroom / Lightroom Classic** | Oui (module Carte, NV sur source) | Oui (dates) | NV | Non trouvé | Oui : « Assisted Culling » (accès anticipé, oct. 2025, centré portraits) : netteté du sujet, des yeux, yeux ouverts | Empilement automatique par heure et ressemblance | Aide au choix, pas de choix imposé | Classic : dossiers réels (NV sur source) | Local (Classic) ou nuage | Abonnement, env. 12 à 15 $/mois selon la formule | Difficile |
| **ACDSee Photo Studio Home** | Oui (carte, ajout de lieux) | Oui (NV sur la vue calendrier) | Non trouvé | Non trouvé | Non (marque « rejet » manuelle) | Recherche de doublons | Non | Travaille sur les dossiers (NV) | Local | Env. 60 $, achat unique | Moyenne |
| **Tonfotos** | Oui (carte en ligne) | **Oui : événements automatiques « même moment, même lieu »**, nommés lieu + date + nom du dossier | Non trouvé | Non | Non trouvé | Oui (doublons) | Non trouvé | Non : ne change pas le rangement | Local, NAS pris en charge | Gratuit (limité), 59 $ à vie | Assez facile |
| **Adobe Photoshop Elements (Organizer)** | Oui (NV sur le détail) | Oui (NV sur le détail) | NV | Non trouvé | NV | Oui : détection de doublons avec aide au choix | « Auto Curation » (détail NV, page inaccessible) | NV | Local | 99,99 $, licence de 3 ans | Moyenne |

#### Doublons seuls

| Produit | Ce qu'il fait | Prix | Facilité |
|---|---|---|---|
| **PhotoSweeper** (Mac) | Doublons, similaires, rafales, éditions ; règle de marquage automatique par « score de qualité » ; rien n'est effacé sans revue | Env. 18 à 23 € | Moyenne |
| **dupeGuru** | Doublons, mode image avec comparaison approchée | Gratuit | Moyenne |
| **czkawka / Krokiet** | Doublons, images similaires (redimensionnées, etc.) | Gratuit, libre | Moyenne à difficile |

Aucun des trois ne regroupe par lieu, par date ou par événement, ni ne juge le flou (non trouvé).

#### Outils de tri pour photographes professionnels

| Produit | Ce qu'il fait | Prix | Pour une non-informaticienne |
|---|---|---|---|
| **Narrative Select** | Regroupe en « scènes », classe dans la scène, notes de netteté et d'yeux, gros plans des visages, « First Pass » réglable (strict, équilibré, prudent) ; l'humain décide | À partir de 10 à 20 $/mois selon les sources de l'éditeur | Non : anglais, pensé pour des séances |
| **Aftershoot** | Tri automatique : garde, regroupe les doublons, signale floues et yeux fermés ; on relit ses choix | À partir de 10 $/mois (site de l'éditeur) ; 40 $/mois selon un concurrent | Non |
| **FilterPixel** | Tri automatique « accepté / rejeté », regroupe les doublons, juge la netteté | Sources contradictoires (9 à 50 $/mois) | Non |
| **Photo Mechanic** | Aucun tri automatique : la référence du tri manuel rapide au clavier, import, métadonnées | 14,99 $/mois, 149 $/an ou 299 $ à vie (sources tierces) | Non |

Aucun ne regroupe par lieu, ne lit de calendrier ni n'écrit de dossiers par événement (non trouvé). Ils sont conçus pour des séances (mariages, portraits) ; un testeur note qu'Aftershoot « ne marche vraiment que pour les mariages, événements et portraits ».

#### Logiciels d'albums

| Produit | Sélection automatique des photos | Remplissage automatique | Remarque |
|---|---|---|---|
| **ifolor Designer** (Windows, Mac) | **Non trouvée** : « sélectionnez vos photos », puis l'assistant remplit | Oui : « Assistant livre photo » (baguette magique), modèles par thème | Test PCtipp (sept. 2025) : 157 photos placées en près de 3 minutes, 35 à corriger, 55 minutes en tout |
| **CEWE** (logiciel et application) | L'application annonce une « sélection intelligente » qui propose les meilleures photos ; critères NV ; détection de floues et doublons non confirmée | Oui : assistant / « Autofill » | Même test : 157 photos en près d'une minute, 15 à corriger, 35 minutes en tout |
| **Popsa, Journi, PastBook, Motif, Mixbook, Recently** | Oui d'après les éditeurs : livre construit en une minute, choix des « meilleures » photos, regroupement des similaires | Oui | Sur téléphone surtout, impression chez l'éditeur : pas ifolor |
| **Google Photos (livres)** | Oui : « livres suggérés » après un voyage | Oui | Disponibilité en Suisse NV |

#### Petits outils de rangement en dossiers (les plus proches du besoin « dossiers nommés »)

| Produit | Ce qu'il fait | Limites | Prix |
|---|---|---|---|
| **Gearmage Photo Organizer** (Windows) | Événements par « trou » sans photo (réglable 1 à 30 jours) ; **voyage = suite de jours à plus de 80 km du domicile** ; chaque week-end à la maison peut être un événement ; noms de lieux hors ligne (161 000 lieux) ; dossiers du type « 2024-06-02 Weekend in Paris » ; copie ou déplacement **avec aperçu avant d'agir** ; doublons, quasi-doublons et rafales | Pas de floues, pas de calendrier, pas de sélection pour album ; un seul « domicile » (autres points connus NV) ; langue française NV ; maturité NV | Gratuit (usage personnel) |
| **FolioSort** (Mac, Windows) | Événements par fenêtres horaires, groupement automatique par trous, sous-événements, copie ou déplacement vérifié, annulation en un clic ; groupes de voyage par GPS (offre supérieure) | Pensé pour un événement à plusieurs appareils ; pas de calendrier ; floues et doublons NV | 29,99 € (achat unique) |
| **jAlbum** (depuis la 20.2, juin 2020) | **« Group by Calendar » : lit un fichier `.ics` (glissé ou par adresse), rapproche les photos par date de prise de vue, crée un dossier par événement et y déplace les photos** ; événements récurrents ; annulable | Outil de galeries web, pas un trieur ; pas de GPS ni de lieux connus dans cette fonction | Payant (tarif NV) |
| **PhotoSort** (libre, GitHub) | Floues, doublons, similaires (DINOv2), « meilleure de la rafale » (esthétique + netteté + yeux ouverts), rangement par date, lieu, personnes ; rien ne change sur le disque avant une revue de la liste des opérations | Aucune version publiée (à compiler), 38 étoiles | Gratuit |
| **Calendar Photo Organizer** (GitHub) | Ligne de commande : rapproche photos et événements Google Calendar avec marges avant et après, propose des albums | Google Calendar par OAuth, pas de `.ics` ; pas pour une non-informaticienne | Gratuit |

### 1.2 Lecture du tableau

1. **Les géants du nuage (Google, Apple) couvrent « sans rien faire » une grande partie de l'envie** : voyages, souvenirs, piles, recherche par lieu. Ce qu'ils ne font pas : de vrais dossiers nommés sur un disque, l'usage d'un agenda, la préparation d'un album chez ifolor, et le respect du « tout en local ».
2. **Les NAS (Synology, QNAP) et Immich donnent la consultation** (chronologie, carte, personnes, piles) mais pas le rangement en dossiers d'événements ni la sélection d'album.
3. **Les catalogueurs de bureau** (digiKam, Excire, Lightroom, Mylio) ont les fonctions, mais sont des outils d'amateur averti. Mylio est le seul à relier un agenda, sous forme d'événements virtuels.
4. **Les trieurs professionnels** ont la meilleure ergonomie de tri (scènes, clavier, visages en gros plan), mais pour un autre métier, en anglais, par abonnement.
5. **Les logiciels d'albums ne trient pas** : ifolor remplit un modèle avec des photos déjà choisies. C'est le trou le plus net du marché pour ce besoin.
6. **Les petits trieurs en dossiers** (Gearmage surtout) sont le concurrent direct de l'application maison pour la partie « dossiers nommés » : gratuit, aperçu avant d'agir, notion de domicile.

---

## 2. Ce qui est banal, ce qui est rare, ce qui est unique

### Banal (disponible gratuitement, souvent sans rien faire)
- Regrouper par date ; afficher une chronologie.
- Regrouper par position GPS, carte, noms de ville.
- Doublons exacts et quasi-doublons ; piles de rafales.
- « Meilleure de la rafale » (Google Photos, Narrative, Aftershoot, Excire, PhotoSweeper, PhotoSort).
- Souvenirs et voyages automatiques (Google, Apple).
- Remplissage automatique d'un livre photo à partir de photos choisies (ifolor, CEWE).

### Rare (existe, mais dans peu de produits ou à l'écart du grand public)
- **Photos floues** : Google Photos (pour libérer de la place), digiKam, Excire, Lightroom, trieurs pro. Absent de Synology, Immich, Apple (non trouvé).
- **Voyage défini par la distance au domicile** : Gearmage (80 km). Plusieurs points connus (maison, parents, chalet) avec un nom : non trouvé ailleurs.
- **Agenda** : jAlbum (`.ics` vers dossiers), Mylio (calendriers liés vers événements virtuels), un outil en ligne de commande. Aucun des grands.
- **Écrire de vrais dossiers nommés par événement, avec aperçu et sans rien perdre** : Gearmage, FolioSort, jAlbum. Les grands produits font l'inverse (bibliothèque ou albums virtuels).

### Unique (non trouvé tel quel)
1. **La combinaison agenda + GPS + points connus pour nommer** : « 2026-07-12 Anniversaire de mamie (chez les parents) ». jAlbum a l'agenda sans le lieu, Gearmage le lieu sans l'agenda.
2. **La chaîne complète jusqu'à l'album ifolor** : du vrac à un dossier « sélection pour l'album », rangé par événement et dans l'ordre, prêt pour l'assistant ifolor. Aucun produit ne fait le pont entre tri et ifolor.
3. **La garantie « la source n'est jamais modifiée, rien ne se perd, bilan à l'appui »**, avec les écartées mises de côté plutôt que supprimées. Les produits proches déplacent, suppriment ou envoient à la corbeille.
4. **IA payée au jeton, facultative, coût affiché avant** : non trouvé dans un produit grand public (les autres utilisent une IA locale gratuite, ou une IA en nuage comprise dans l'abonnement). C'est une particularité, pas forcément un avantage ressenti par l'utilisatrice.

### Regrouper par activité (Noël, vacances)
Banal dans le nuage (souvenirs de Google et d'Apple, albums automatiques), mais sous forme de souvenirs virtuels. En local et en dossiers, c'est rare. Remarque : l'agenda et quelques règles de date (24 au 26 décembre, vacances scolaires, plus de X km du domicile pendant plusieurs jours) couvrent la plupart des cas sans IA ; l'IA n'apporte un plus que pour les événements sans agenda ni lieu distinctif (anniversaire à la maison).

---

## 3. Comment les meilleurs donnent l'impression d'un gain de temps immédiat

1. **Le résultat arrive avant toute question.** Google Photos crée des albums « après un événement ou un voyage » sans qu'on demande rien, et des livres suggérés. Apple regroupe en « Voyages » d'après la position. Tonfotos crée ses événements pendant l'analyse du dossier. Popsa et PastBook promettent un livre en une minute. L'utilisateur voit d'abord quelque chose de fini, puis corrige.
2. **Revue par exception.** Google Photos empile les photos similaires, met le « meilleur choix » en couverture et laisse changer ; on ne voit la pile que si on l'ouvre. Aftershoot trie tout et l'on relit ses choix. Narrative propose trois sévérités de premier passage (strict, équilibré, prudent) : un seul réglage au lieu de décisions une à une.
3. **Les groupes d'abord, pas les photos.** Narrative montre des « scènes » classées, avec les visages en gros plan : on décide par scène. QNAP promet la revue des doublons « en une passe ».
4. **Le clavier et la vitesse d'affichage.** Photo Mechanic reste la référence du tri manuel sans IA, pour sa rapidité seule. Une photo plein écran, une touche pour garder, une pour écarter, la suivante s'affiche tout de suite.
5. **Un seul réglage, bien nommé.** Gearmage : un curseur « nombre de jours sans photo qui commence un nouvel événement ». Aftershoot : sensibilité aux doublons stricte ou modérée.
6. **L'aperçu rassure, une seule fois.** Gearmage (« rien ne change sur votre disque avant de cliquer sur Organiser ») et PhotoSort (une étape de revue finale qui liste tous les déplacements) placent **un** aperçu à la fin, pas un par étape.
7. **Le produit fini est émotionnel.** Souvenirs, récapitulatifs de l'année, livres suggérés : le gain ressenti vient de revoir de bons moments, pas d'un classement propre.
8. **Tout petit pas d'abord.** Les conseils d'organisation qui marchent (blogs, forums) disent tous : une année, voire un mois à la fois, des lots de 100 à 500 photos, 10 à 15 minutes.

Ce que cela implique pour l'application maison : treize étapes avec une validation à chacune, même très soignées, donnent l'impression inverse (treize décisions avant de voir un résultat). Ce n'est pas un défaut de style, c'est un défaut de forme du parcours.

---

## 4. Ce que disent les utilisateurs ordinaires

### Chiffres (enquêtes d'éditeurs : à prendre comme ordres de grandeur)
- **EverPresent, 400 parents, 2016-2017** : 2 parents sur 3 n'aiment pas gérer les photos de famille ; environ 3600 nouvelles photos par an ; ils estiment à 45 heures le rattrapage du retard et à 7 heures par mois l'entretien ; 60 % n'ont pas fait de livre photo ni de calendrier depuis 5 ans ; plus de 85 % des couples ne s'y mettent pas ensemble.
- **Mixbook / YouGov, 2485 adultes américains, septembre 2025** : 21 % se disent dépassés par le nombre de photos, 22 % stressés à l'idée de les organiser (26 % des femmes, 17 % des hommes), 16 % coupables de ne pas faire d'albums ; 31 % n'ont jamais imprimé une photo de téléphone ; 25 % seulement rangent souvent leurs espaces numériques.
- **Popsa, 8000 personnes (Royaume-Uni, États-Unis, France, Allemagne)** : 70 % des photos de téléphone ne sont jamais revues.

### Recherche universitaire
- **Whittaker, Bergman et Clough (2010)**, familles avec jeunes enfants : les parents **ne retrouvent pas près de 40 %** des photos d'événements de plus d'un an qu'on leur demande. Causes : collections trop grosses, rangement simpliste ou incohérent, photos réparties sur plusieurs supports, pas d'entretien dans le temps, et confiance exagérée dans leur capacité à retrouver.
- **Kirk, Sellen, Rother et Wood (CHI 2006), « Understanding photowork »** : le gros du travail est entre la prise de vue et le partage (transférer, choisir, ranger, classer) ; la recherche par mots compte moins que le fait de parcourir. (Résumé lu ; détail du texte non relu.)

### Forums (Hacker News, plusieurs fils « comment gérez-vous vos photos ? »)
- **Ce qui bloque** : le volume, la remise à plus tard, la peur de supprimer, la méfiance envers les services (« nous confions nos photos à des entreprises qui ont la capacité d'attention d'une mouche »), l'export difficile.
- **Ce qu'ils abandonnent** : les étiquettes manuelles, le tri des doublons « pour plus tard », parfois tout le tri. Plusieurs disent que **ne plus chercher à trier les doublons** leur a simplifié la vie.
- **Ce qui tient dans la durée** : la sauvegarde automatique ; des dossiers simples « année / AAAA-MM-JJ lieu ou occasion » ; et surtout **un album imprimé par an**, souvent fait à deux (« nous parcourons les douze derniers mois et faisons un album de 80 à 120 pages »). Le livre est vu comme le seul support qui durera.
- **Ce qu'ils veulent à la fin** : (1) être sûrs que rien n'est perdu, (2) un livre ou un petit choix de photos à montrer, (3) retrouver une photo par date ou par lieu. Le dossier bien nommé est un moyen, pas le but.

### Conclusion de cette partie
Le besoin décrit (dossiers + album) est le bon. Mais l'ordre des priorités des gens ordinaires est : **album d'abord, retrouver ensuite, classement parfait en dernier**. Un outil qui fait passer par le classement complet avant d'arriver à l'album met le plaisir tout au bout.

---

## 5. Recommandation franche

### Sur le besoin lui-même
- Il est légitime et cohérent : dossiers durables sur un NAS (indépendance, cité par les forums), album annuel (ce qui tient dans la durée).
- Il mélange **deux tâches de nature différente** : (a) ranger, qui est mécanique et presque entièrement automatisable (c'est mon appréciation, d'après ce que font déjà les produits du tableau) ; (b) choisir pour l'album, qui est un jugement personnel et le seul moment agréable. L'application actuelle les traite avec le même sérieux et la même forme (étapes, aperçus, validations). C'est probablement la cause du « pas convaincue ».
- Il mélange aussi **deux utilisateurs** : celui qui a conçu l'outil et tient aux dossiers bien nommés, et celle qui veut un album. Rien n'oblige à ce que la même personne fasse les deux parties.
- Pour quelques milliers de photos par an, le rangement en dossiers peut se faire **une fois par an ou par mois, en quelques minutes, sans décision**. S'il en demande plus, l'outil coûte plus qu'il ne rapporte face à « tout laisser dans Synology Photos ou Google Photos ».

### Les trois options

**A. Tout existant.** Exemple : Gearmage Photo Organizer (rangement en dossiers d'événements, voyages par distance au domicile, doublons, aperçu) puis ifolor Designer et son assistant ; consultation dans l'application photo du NAS.
- Pour : gratuit, rien à maintenir, disponible aujourd'hui.
- Contre : pas d'agenda, pas de floues, un seul domicile (NV), langue (NV), **rien pour la sélection d'album**, qui reste à faire dans l'Explorateur de fichiers. Non essayé : qualité réelle inconnue.

**B. Existant + petite colle maison.** Exemple : un script qui renomme les dossiers d'après l'agenda `.ics` et les points connus, par-dessus Gearmage ou digiKam ; sélection dans un outil existant (favoris du NAS, par exemple).
- Pour : peu de code.
- Contre : trois outils et autant d'interfaces pour une non-informaticienne ; la colle casse quand un outil change ; l'étape la plus importante (sélection vers ifolor) reste sans outil adapté. C'est une solution pour le concepteur, pas pour l'utilisatrice.

**C. Application maison recentrée.** Garder le moteur (déjà écrit, déjà calibré), changer la forme du parcours.
- Pour : seule option qui réunit les points uniques ; maîtrise de la langue, des règles « rien ne se perd », de l'export pour ifolor.
- Contre : coût de maintenance d'un logiciel pour un seul foyer ; risque de refaire en moins bien ce que Google fait gratuitement si l'on ne se limite pas aux points uniques.

### Avis
**Option C, à condition de la recentrer nettement, et après un essai comparatif.** Raisons :
1. L'existant ne couvre pas le maillon qui compte le plus (du vrac à la sélection pour ifolor).
2. L'application existe déjà : la question n'est plus « faut-il l'écrire » mais « quelle forme lui donner ».
3. Mais **si l'essai montre que l'option A suffit à l'utilisatrice, il faut l'accepter** : le marché prouve qu'un rangement automatique correct en dossiers est disponible gratuitement.

### Ce que « recentrée » veut dire
1. **Zéro étape avant le premier résultat.** On choisit le dossier, l'application fait tout seule (inventaire, floues, doublons, lieux, agenda, noms) et affiche une seule page : « Votre année : 47 sorties, 212 doublons et 96 floues mis de côté, 31 photos à vérifier ». Les treize étapes deviennent des traitements internes.
2. **Revue par exception.** On ne montre que ce dont l'application doute (un nom incertain, un groupe ambigu). Tout le reste est accepté par défaut, modifiable après coup, puisque rien n'est jamais supprimé et que la source n'est pas touchée : c'est justement ce qui autorise à ne pas demander de validation à chaque étape.
3. **La sélection pour l'album devient le cœur**, pas la dixième étape : sortie par sortie, piles de similaires avec une meilleure proposée, plein écran, une touche pour garder, compteur « 143 retenues sur 150 visées », export d'un dossier dans l'ordre pour l'assistant ifolor.
4. **Deux rôles possibles** : le rangement peut être lancé par le concepteur (ou tourner tout seul) ; l'utilisatrice n'ouvre que la sélection.

Attention à la règle « l'humain décide » : elle reste respectée si les rejets automatiques sont des propositions réversibles (mis de côté, jamais supprimés) et si aucune photo n'est retenue pour l'album sans geste humain. Mais « un aperçu à valider à chaque étape » devrait devenir « un bilan modifiable à la fin ».

### Les 2 ou 3 points où une application maison apporte vraiment plus
1. **Nommer les sorties toute seule grâce à l'agenda, aux points connus et au GPS réunis.** Aucun produit trouvé ne le fait. C'est là qu'un gain peut se voir tout de suite : des dossiers déjà bien nommés sans rien taper.
2. **Le pont vers ifolor.** Du vrac à un dossier de sélection ordonné, avec un compte par sortie, prêt pour l'assistant ifolor. Les logiciels d'albums ne trient pas, les trieurs ignorent l'album.
3. **De vrais dossiers, source intacte, bilan « rien n'est perdu ».** Répond à la première attente des gens (ne rien perdre, ne pas dépendre d'un service) mieux que les bibliothèques et albums virtuels.

Ce qu'il ne faut **pas** chercher à faire mieux que l'existant : la recherche, la reconnaissance des visages, la carte, les souvenirs animés, la consultation au quotidien (laisser cela à l'application photo du NAS).

### Essai proposé avant de décider (une heure)
Avec l'utilisatrice, sur un vrai mois de photos (300 à 500), chronométrer et recueillir son avis sur :
- (a) l'application actuelle, jusqu'à une sélection de 20 photos ;
- (b) Gearmage Photo Organizer en réglages par défaut, puis choix de 20 photos dans l'Explorateur ;
- (c) si possible, une maquette cliquable du parcours recentré.
Mesures : temps avant le premier résultat visible, nombre de décisions demandées, temps total, et la question « le referais-tu le mois prochain ? ».

---

## 6. Ce qui reste incertain

- **Aucun produit n'a été essayé.** Qualité réelle de Gearmage, FolioSort, PhotoSort et de la fonction calendrier de jAlbum : inconnue ; langue française de ces outils : NV.
- **Mylio** : import direct d'un fichier `.ics` non confirmé (seuls les calendriers liés par le système sont documentés) ; prix actuel contradictoire selon les sources.
- **ifolor** : absence de sélection automatique déduite des pages lues, pas d'une confirmation de l'éditeur ; fonctions de l'application mobile non vérifiées.
- **CEWE « sélection intelligente »** : existe d'après la fiche de l'application, critères (floues, doublons) non documentés.
- **Google Photos** : piles et « meilleur choix » documentés pour l'application mobile ; comportement sur le web NV ; lieux nommés (domicile) NV ; livres photo en Suisse NV ; les nouveautés « Ask Photos » sont réservées aux États-Unis d'après Google.
- **Apple Photos** : emplacement et présence de l'album Doublons variables selon les versions (témoignages contradictoires sous macOS 26) ; détection des floues non trouvée.
- **Amazon Photos** : disponibilité et avantages en Suisse NV.
- **Synology Photos** : pas d'outil de suppression de doublons trouvé (l'empilement de similaires existe) ; marque du NAS de la famille inconnue.
- **Prix** des trieurs professionnels, de Lightroom, de Photo Mechanic, d'Excire : sources contradictoires, à vérifier sur les sites des éditeurs.
- **Enquêtes** : commandées par des vendeurs (EverPresent, Mixbook, Popsa), surtout américaines ; aucune étude suisse ou francophone trouvée sur le temps passé à faire un livre photo.
- **Kirk et al. 2006** : seul le résumé a pu être lu.
- **Cause réelle du « pas convaincue »** : hypothèse (forme du parcours), non vérifiée auprès de l'intéressée. Lui demander ce qu'elle attendait de voir en premier vaut mieux que toute analyse.

---

## 7. Sources

### Services grand public
- Google Photos, piles et meilleur choix : https://support.google.com/photos/answer/14169846 ; https://blog.google/products/photos/google-photos-organization-updates-november-2023/
- Google Photos, photos floues à supprimer : https://www.pcworld.com/article/394597/google-releases-new-tool-to-manage-blurry-photos-and-its-data-cap.html ; https://www.makeuseof.com/google-photos-delete-large-blurry-photos/ ; https://support.google.com/photos/answer/10100180
- Google Photos, albums automatiques et souvenirs : https://techcrunch.com/2016/03/22/google-photos-gets-smarter-automatically-creates-albums-with-your-best-photos ; https://blog.google/products/photos/google-photos-memories-view/ ; https://www.androidcentral.com/google-photos-now-suggests-pictures-add-your-photo-books
- Google Photos, Ask Photos (États-Unis) : https://blog.google/products-and-platforms/products/photos/ask-button-ask-photos-tips/
- Google Photos, livres photo par pays : https://support.google.com/photos/answer/9079710 ; https://9to5google.com/2022/07/20/google-photos-print-canada-europe/
- Apple Photos, Voyages, Souvenirs, Doublons : https://support.apple.com/en-us/HT211797 ; https://support.apple.com/guide/photos/pht5a3157c1d/mac ; https://discussions.apple.com/thread/256201728
- Apple Photos, export en dossiers : https://support.apple.com/en-au/guide/photos/-pht6e157c5f/mac ; https://flaviocopes.com/apps/tutorials/export-photos-albums-to-folders-mac/
- Amazon Photos : https://www.aboutamazon.com/news/amazon-prime/how-to-use-amazon-photos-storage ; https://petapixel.com/2026/05/05/amazon-photos-redesign-adds-memory-feed-ai-search-and-alexa-controls/

### NAS et auto-hébergé
- Synology Photos, fiche technique DSM 7.2 : https://www.synology.com/en-us/dsm/7.2/software_spec/synology_photos
- Synology, empilement des photos similaires (25 juillet 2025) : https://blog.synology.com/photossimilar/
- QNAP QuMagie : https://www.qnap.com/solution/qumagie/en/ ; https://community.qnap.com/t/qumagie-2-6-0-2025-04-08-released/1005
- Immich : https://immich.app/features ; https://docs.immich.app/features/duplicates-utility
- PhotoPrism : https://photoprism.app/features ; https://docs.photoprism.app/release-notes/ ; https://makerstack.co/reviews/photoprism-review/

### Logiciels de bureau
- digiKam, qualité d'image : https://docs.digikam.org/en/setup_application/imgqsort_settings.html ; https://www.digikam.org/news/2025-03-15-8.6.0_release_announcement/
- digiKam, doublons : https://docs.digikam.org/en/maintenance_tools/maintenance_duplicates.html
- digiKam, géocodage inverse : https://docs.digikam.org/en/geolocation_editor/geoeditor_reverse.html
- Mylio, calendriers liés : https://manual.mylio.com/topic/adding-linked-calendars ; https://manual.mylio.com/topic/create-and-manage-calendar-events ; https://mylio.com/features/photo-calendar/
- Mylio, tarifs : https://mylio.com/pricing/ ; https://support.mylio.com/why-is-the-price-changing
- Excire Foto : https://excire.com/en/excire-foto/ ; https://petapixel.com/2024/12/06/excire-foto-2025-promises-to-dramatically-speed-up-photo-culling-and-organization ; https://amateurphotographer.com/review/excire-photo-2025-excire-search-2026-review-organising-photos-has-never-been-easier/
- Lightroom, Assisted Culling : https://helpx.adobe.com/lightroom-classic/desktop/import-photos/assisted-culling-at-import.html ; https://community.adobe.com/t5/testing-feedback-discussions/early-access-assisted-culling-lrclassic/td-p/15519069
- Lightroom, tarifs : https://helpx.adobe.com/id_en/lightroom/desktop/kb/lightroom-1tb-plan-faq.html
- ACDSee Photo Studio Home : https://www.acdsee.com/en/products/photo-studio-home/features
- Tonfotos : https://tonfotos.com/ ; https://tonfotos.com/docs/events-locations
- Adobe Photoshop Elements : https://www.adobe.com/products/photoshop-elements/buy-photoshop-elements.html ; https://www.adobe.com/products/photoshop-elements/features

### Doublons
- czkawka / Krokiet : https://github.com/qarmin/czkawka
- dupeGuru (comparatifs) : https://alternativeto.net/software/dupeguru/
- PhotoSweeper : https://apps.apple.com/us/app/photosweeper/id463362050

### Tri pour photographes
- Narrative Select : https://narrative.so/compare ; https://narrative.so/blog/aftershoot-vs-narrative-which-is-better-culling-software
- Aftershoot : https://aftershoot.com/culling/ ; https://www.digitalcameraworld.com/reviews/aftershoot-review ; https://shotkit.com/aftershoot-vs-narrative/
- FilterPixel : https://shotkit.com/filterpixel-review/ ; https://pricingsaas.com/companies/filterpixel
- Photo Mechanic : https://docs.camerabits.com/support/solutions/articles/48001252734-photo-mechanic-pricing-and-information

### Albums
- ifolor Designer, assistant : https://www.ifolor.ch/en/inspire/designer-tips-for-windows ; https://www.ifolor.ch/en/inspire/ifolor-designer-windows
- Test suisse ifolor et CEWE (PCtipp, 18 septembre 2025) : https://www.pctipp.ch/themen/praxis/ideale-fotobuch
- CEWE, application : https://apps.apple.com/de/app/cewe-fotowelt-fotobuch-mehr/id583713833 ; conseils CEWE : https://www.cewe.co.uk/tutorials/get-organised-with-cewe-myphotos.html
- Livres automatiques : https://popsa.com/features ; https://journiapp.com/e/wijai/ ; https://apps.apple.com/app/id1524251801 (PastBook) ; https://www.giga.de/tech/fotobuch-mit-ki-erstellen-das-sind-eure-moeglichkeiten--01K80FHE76A133S549D1RFNJJG

### Petits trieurs en dossiers et agenda
- Gearmage Photo Organizer : https://gearmage.com/mediaevent.html
- FolioSort : https://www.foliosort.app/features/events
- jAlbum, « Group by Calendar » : https://jalbum.net/blog/entry/group-images-by-calendar-events/
- PhotoSort : https://github.com/duartebarbosadev/PhotoSort
- Calendar Photo Organizer : https://github.com/lucab85/google-photo

### Utilisateurs
- EverPresent, enquête auprès de 400 parents : https://everpresent.com/truth-about-parents-and-digital-photos/
- Mixbook / YouGov, septembre 2025 : https://www.mixbook.com/inspiration/survey-overwhelmed-photo-clutter
- Popsa, 70 % des photos jamais revues : https://www.digitalcameraworld.com/photography/70-percent-of-photos-on-your-camera-roll-are-forgotten-and-many-photographers-will-relate-to-digital-photo-overload
- Whittaker, Bergman, Clough (2010) : https://eprints.whiterose.ac.uk/id/eprint/10334/ ; https://link.springer.com/doi/10.1007/s00779-009-0218-7
- Kirk, Sellen, Rother, Wood (2006) : https://www.microsoft.com/en-us/research/publication/understanding-photowork/
- Hacker News : https://news.ycombinator.com/item?id=37670756 ; https://news.ycombinator.com/item?id=39999795 ; https://news.ycombinator.com/item?id=16103548
- Conseils « trop de photos pour faire un livre » : https://www.betweenthebookends.blog/2026/07/16/when-you-have-too-many-photos-to-make-a-photo-book/ ; https://www.yogile.com/blog/organize-family-photos-step-by-step
