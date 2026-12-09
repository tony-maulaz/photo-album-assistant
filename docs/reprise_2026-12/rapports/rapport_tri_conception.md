# Tri automatique des photos d'une année en sorties : conception « à blanc »

Rapport du 9 décembre 2026. Conception faite à partir du seul besoin, sans lire le dépôt.

Convention de fiabilité utilisée partout :

- **[lu]** : j'ai lu le passage sur la source elle-même pendant cette recherche.
- **[résumé]** : je n'ai vu que le résumé renvoyé par le moteur de recherche (titre, extrait) ; le chiffre est probable mais je n'ai pas lu la page.
- **[non vérifié]** : souvenir de lecture ancienne, non relu aujourd'hui.
- **[raisonnement]** : ma déduction ou mon estimation, pas un fait publié.

---

## 0. L'essentiel en dix lignes

1. La littérature (2002-2013) découpe le fil chronologique sur des **trous de temps**, parfois adaptatifs, et ajoute le lieu puis le contenu. Elle vise environ **12 photos par événement** et n'a presque jamais traité l'agenda, les images de messagerie ni les appareils mélangés.
2. Les logiciels libres font simple : Tonfotos crée **un événement par jour et par lieu** (trois jours à Venise donnent trois événements) ; Nextcloud Journeys est le seul à publier une logique « maison / ailleurs » avec des seuils (6 h et 3 km près de la maison, 36 h et 50 km ailleurs, voyage dès une nuit hors de la maison, fusion des voyages voisins).
3. Les cinq défauts constatés ont la même cause probable : un découpage **de bas en haut**, photo par photo, où chaque signal isolé (un trou, un point GPS, une image reçue) peut créer un dossier.
4. Ma conception fait l'inverse : **de haut en bas**. D'abord trier les photos par provenance, ensuite poser les voyages (nuits hors de la maison), ensuite les sorties de la journée (du départ de la maison au retour), et seulement à la fin décider ce qui mérite un dossier. **Une coupe demande deux indices concordants ; un dossier demande au moins 5 photos.**
5. L'agenda entre dans le découpage par quatre mécanismes : fenêtre d'événement (ne pas couper dedans), entrée de plusieurs jours (hypothèse de voyage, pont sur les jours sans photo), vacances scolaires (tolérance de pont plus large), entrée hebdomadaire (série, pas un dossier par semaine).
6. L'IA ne sert à rien pour ce que les métadonnées règlent (voyages, horloges, dérive GPS). Elle sert pour quatre choses : reconnaître ce qu'est une image reçue, reconnaître l'activité (anniversaire), arbitrer les frontières douteuses, nommer.
7. Le bon montage coûte peu : **vision par le petit modèle** (fiche Haiku 5.5 pour les 3 000 photos : 0,30 à 0,40 $), **raisonnement par un grand modèle sur le texte des fiches** (moins de 1,50 $ pour l'année). Au-delà de 10 CHF, le gain pour le tri est probablement faible ; l'argent sert mieux la présélection de l'album.
8. Question de fond : le meilleur parti est l'**automatique prudent** (dossiers peu nombreux, gros, sûrs), complété par une **dizaine de questions facultatives posées après l'analyse**, jamais avant.
9. Pour quelqu'un qui passe dossier par dossier, **mieux vaut trop fusionner que trop couper**, à condition de ne fusionner que des photos voisines dans le temps et de même provenance.
10. Sans banc de mesure sur les années déjà rangées, aucun seuil ne peut être réglé : c'est le préalable. Mesure principale : nombre de « réunir », « couper » et « déplacer » pour retrouver le rangement réel.

---

## 1. État de l'art

### 1.1 Segmentation temporelle

| Travail | Idée | Chiffres et remarques | Fiabilité |
|---|---|---|---|
| Graham, Garcia-Molina, Paepcke, Winograd, « Time as essence for photo browsing », JCDL 2002 | Les photos arrivent en rafales ; on regroupe par rafales à plusieurs échelles | Pas de chiffre retrouvé | [résumé] |
| Platt, Czerwinski, Field, **PhotoTOC**, Microsoft Research, 2002-2003 | Trou **adaptatif** : on passe en logarithme, on compare chaque écart à la moyenne locale des écarts voisins ; frontière si l'écart est « bien plus long » | Règle lue dans le rapport technique. Constantes (seuil log 17, fenêtre de 20 écarts voisins) vues seulement dans le résumé d'un brevet associé. Si un groupe dépasse **23 images**, on le recoupe par le contenu (histogrammes de couleurs, fusion ascendante). Cible : **1 groupe pour 12 photos** (« les utilisateurs produisent environ 12 photos par événement »). Étude d'usage : temps moyen pour retrouver une image, 36,9 s avec les dossiers faits à la main, 23,1 à 24,8 s avec les vues automatiques. | [lu] sauf constantes [résumé] |
| Loui et Savakis (Kodak), 2003 | K-moyennes à deux classes sur les écarts de temps, puis contenu | Un brevet Kodak voisin annonce 58 % de précision et 58 % de rappel sur 2 600 images | [résumé], attribution incertaine |
| Cooper, Foote, Girgensohn, Wilcox (FXPAL), ACM Multimedia 2003 puis TOMCCAP 2005 | Matrice de similarité temporelle à plusieurs échelles, score de nouveauté, choix de l'échelle par critère d'information ; variante avec le contenu | Deux collections de test, comparaison à plusieurs méthodes ; je n'ai pas pu lire les chiffres | [résumé], chiffres [non vérifié] |
| Gozali, Kan, Sundaram, modèle de Markov caché, ICMEW 2012 | HMM sur temps, EXIF et contenu pour couper **à l'intérieur** d'un événement | 28 flux, 5 188 photos, vérité fournie par les propriétaires. Le HMM bat six méthodes. **Le seuil adaptatif (PhotoTOC) fait moins bien que le seuil fixe** sur cette tâche. Mesure : Pr_error (moyenne des manques et des fausses alarmes ; 0,5 = aucune ou toutes les frontières). | [lu] |
| Bossard, Guillaumin, Van Gool, « Stopwatch HMM », ICCV 2013 | HMM dont les transitions dépendent de l'écart de temps, pour reconnaître le type d'événement d'un album | Jeu PEC : plus de 61 000 images, 807 albums, 14 classes ; **56 % d'exactitude moyenne** | [résumé] |

Ce qu'il faut en retenir :

- Le trou de temps reste le signal le plus fort, mais **aucun seuil unique ne convient** : PhotoTOC l'a rendu adaptatif, Gozali montre que l'adaptatif n'est pas toujours meilleur.
- La granularité visée par ces travaux (une douzaine de photos par événement) est celle d'une table des matières pour **retrouver** une photo, pas celle d'un dossier qu'on ouvre pour **choisir** des photos. Pour notre usage, elle est trop fine [raisonnement].
- Les jeux de données sont petits (quelques milliers de photos, un seul appareil, pas de messagerie). Les résultats ne se transposent pas tels quels à une famille avec plusieurs téléphones.

### 1.2 Segmentation spatio-temporelle et voyages

| Travail | Idée | Chiffres | Fiabilité |
|---|---|---|---|
| Naaman, Song, Paepcke, Garcia-Molina, **PhotoCompas**, JCDL 2004 | Deux hiérarchies, lieux et événements, construites en entrelaçant temps et position ; noms tirés des coordonnées | Une collection citée : 3 706 photos, 13 mois, 8 pays ; détails de l'algorithme non relus | [résumé], détails [non vérifié] |
| Li, Zheng et al., « Mining user similarity based on location history », SIGSPATIAL 2008 | **Point d'arrêt** : on reste dans un rayon donné pendant une durée donnée | 200 m et 20 à 30 minutes (les sources secondaires divergent sur 20 ou 30) | [résumé] |
| Birant et Kut, **ST-DBSCAN**, 2007 | DBSCAN à deux rayons, un pour l'espace, un pour le temps (ou l'attribut non spatial), plus MinPts | Pas de résultat sur des photos | [résumé] |
| Brevet Facebook US 9 411 831, « Photo clustering into moments » | Moins de **30 min** depuis la photo précédente : même moment. Plus de **3 h** : nouveau moment. Entre les deux : on regarde si le déplacement est dans un écart type du déplacement moyen de la pellicule | Valeurs données en exemple | [lu] |
| Brevet et article Google, « photo trip patterns » (US 8 626 699) | Découper une collection géolocalisée en voyages, puis les classer par thème | **78 %** de voyages correctement découpés | [résumé] |
| Zheng et al., ICWSM 2021 | Prédire le domicile et les lieux de vacances à partir des photos en ligne, avec la distance au domicile prédit | Pas de seuil retrouvé | [résumé] |
| MediaEval, Social Event Detection 2011-2013 | Regrouper des photos Flickr en événements avec heure, lieu, auteur, mots-clés | F1 autour de 0,88 à 0,95 et NMI autour de 0,97 pour les meilleurs ; mais l'auteur et les mots-clés aident beaucoup, ce n'est pas notre problème | [résumé] |

À retenir :

- La notion utile est le **point d'arrêt**, pas le regroupement par densité. ST-DBSCAN suppose des points denses ; une sortie de trois photos n'est pas dense. Il convient mal à des photos, qui sont un échantillon très creux de la trajectoire [raisonnement].
- La détection de voyage publiée repose toujours sur deux idées : **distance au domicile** et **durée**. La variante la plus robuste est « au moins une nuit hors de la maison » (voir Journeys ci-dessous).

### 1.3 Contenu visuel

- PhotoTOC utilise les **histogrammes de couleurs** comme secours quand l'heure est douteuse, et note que deux photos voisines dans le temps et de couleurs proches sont très probablement du même événement [lu].
- Gozali observe l'inverse à l'intérieur d'un événement : la ressemblance visuelle empêche de trouver les frontières ; la méthode purement visuelle arrive quatrième sur sept [lu].
- Savchenko (arXiv 1911.11010) : classer d'abord chaque photo, puis regrouper les photos consécutives de même classe ; reconnaître un album est 9 à 20 % plus exact que reconnaître une photo seule [lu, résumé de l'article].
- AlbumBench (CVPR 2026) : 27 051 images, 641 albums ; les meilleurs modèles de vision et de langage propriétaires « peinent parfois sur des tâches faciles pour un humain » en organisation d'album [lu, résumé de l'article ; chiffres par tâche non lus].
- Plongements calculés dans le navigateur (CLIP, SigLIP, MobileCLIP par transformers.js et WebGPU) : cela existe, mais je n'ai trouvé **aucun débit mesuré** en images par seconde [résumé]. Voir § 3.5 pour mon avis.

À retenir : le contenu sert à **confirmer** qu'on reste dans la même scène (deux appareils, même moment) et à **reconnaître l'activité**, pas à découper. Découper sur le contenu seul coupe trop ou pas assez [raisonnement appuyé sur PhotoTOC et Gozali].

### 1.4 Agenda

- « Image annotation using personal calendars as context », ACM Multimedia 2008 : **36 % des images personnelles** des collections de test pouvaient recevoir un libellé tiré de l'agenda [résumé de l'article ; auteurs non vérifiés].
- Je n'ai trouvé aucun travail qui utilise l'agenda pour **découper**, seulement pour **nommer**. L'usage proposé au § 2.7 est donc ma construction [raisonnement].
- Conséquence pratique : l'agenda aidera pour un tiers des photos environ, pas pour la majorité. Il ne doit jamais être indispensable.

### 1.5 Horloges décalées entre appareils

- MediaEval a eu une tâche « Synchronization of Multi-User Event Media » en 2014 et 2015 : aligner des galeries prises par des appareils non synchronisés, mesurée par l'erreur de synchronisation et l'erreur de sous-événements [résumé].
- Sansone et al. (arXiv 1608.06770) : trouver des paires de photos visuellement semblables entre galeries, construire un graphe, estimer les décalages le long de l'arbre couvrant minimal [lu, résumé de l'article].
- digiKam corrige l'heure à la main : fuseau de l'appareil, décalage en minutes et secondes, écart maximal de 4 h pour la corrélation avec une trace GPX [résumé].

### 1.6 Ce que font les photothèques

| Logiciel | Ce qui est publié | Fiabilité |
|---|---|---|
| Google Photos | Annonce de 2016 : un album est proposé après un événement ou un voyage, avec les meilleures photos et une carte. Heure, position et reconnaissance de lieux célèbres. **Rien** sur la détection du domicile ni sur les seuils. | [résumé] |
| Apple Photos | Un « moment » regroupe des photos par heure et lieu. Un graphe de connaissances sur l'appareil repère lieux fréquents, voyages passés, événements. Domicile et travail viennent des Contacts ou de Plans. Les fils d'entraide décrivent des voyages détectés de façon inégale (anciens domiciles non reconnus, voyages à moitié). | [résumé] |
| PhotoPrism | « Moments » par pays et année, par région, par mois, par étiquette, avec un nombre minimal de photos. Pas de notion de sortie. | [lu] pour la documentation, [résumé] pour le code |
| Immich | Souvenirs « ce jour-là ». Les souvenirs « par événement, lieu et personne » et les albums par règles sont annoncés sur la feuille de route, pas livrés. | [résumé] |
| Tonfotos | Événement = photos prises au même moment au même endroit ; nom = lieu et date ; une date dans le nom du dossier d'origine sert de date. **Trois jours consécutifs à Venise donnent trois événements.** Pas de fusion ni de coupe décrites. | [lu] |
| digiKam | Pas de regroupement automatique en événements ; outils de correction d'heure et de géolocalisation par trace. | [résumé] |
| **Nextcloud Journeys** | Regroupement par temps et lieu, **conscient de la maison** : près de la maison, nouveau groupe après **6 h** ou **3 km** ; ailleurs, après **36 h** ou **50 km** ; sans domicile connu, 24 h ou 100 km. Une photo sans position ne déclenche jamais une coupe de distance et hérite de l'état « près / loin » de la précédente. Les voyages voisins dans le même pays à moins d'une semaine sont fusionnés. « Voyage » = au moins une nuit hors de la maison. | [lu] (README et source) |
| PictoPy | DBSCAN sur le GPS avec 5 km de rayon ; à défaut de GPS, groupes par mois. | [résumé] |

À retenir : les grands acteurs ne publient pas leurs règles. Le seul logiciel libre qui traite sérieusement le voyage (Journeys) confirme trois de mes choix : seuils différents près et loin de la maison, nuit ailleurs, fusion des voyages voisins.

### 1.7 Limites connues de toute la littérature

- Vérité de terrain subjective. Gozali et Kan (JCDL 2013) notent que l'accord entre annotateurs extérieurs est insuffisant et que seuls les propriétaires peuvent annoter [résumé]. Sur les flux de caméras portées, d'autres équipes trouvent au contraire un bon accord [résumé]. La granularité d'un « événement » dépend de la personne.
- Aucun de ces travaux ne traite : images de messagerie, captures d'écran, deux adultes à deux endroits, agenda dans le découpage, dérive GPS en intérieur.
- Précision du GPS des téléphones : 10 à 20 m en statique dehors selon les études citées ; en intérieur, quand il y a un signal, quelques mètres à une dizaine [résumé]. Les positions prises par Wi-Fi ou antenne peuvent être bien pires ; je n'ai pas trouvé d'étude sur la dérive des positions dans les photos [non vérifié].

---

## 2. Conception proposée

### 2.1 Principes

1. **De haut en bas.** On pose les grands contenants (voyages, journées) avant de regarder les photos une à une.
2. **Chaque provenance a sa valeur de preuve.** Une photo de téléphone avec GPS est une *ancre* : elle dit où était la famille. Une photo d'appareil sans GPS dit *quand*. Une image reçue ne dit ni où ni quand. Seules les ancres créent des lieux.
3. **Une coupe demande deux indices concordants** (temps et distance, ou temps et agenda, ou passage par la maison). Un seul indice ne coupe pas.
4. **Pas de petit dossier par défaut.** Un groupe de moins de 5 photos ne devient pas un dossier ; il rejoint un voisin ou le quotidien du mois.
5. **Chaque règle écrit sa raison.** La phrase d'explication d'un dossier est la trace des règles qui l'ont formé.
6. **Des règles, pas un modèle appris**, pour la structure. Un modèle (HMM, régression) n'est pas explicable en une phrase et demanderait plus de vérité de terrain qu'une famille n'en a. Les seuils, eux, se calibrent sur les années déjà rangées (§ 5).

### 2.2 Ordre des étapes

| N° | Étape | Entrée | Sortie |
|---|---|---|---|
| 0 | Inventaire et typage par provenance | fichiers | type, fiabilité de l'heure |
| 1 | Recalage des horloges | appareils | décalage par appareil et par période |
| 2 | Nettoyage du GPS, lieux connus | ancres | positions corrigées, « à la maison » |
| 3 | Fils par appareil, visites | ancres | visites (lieu, début, fin, appareils) |
| 4 | Lecture de l'agenda | `.ics` | fenêtres, hypothèses de voyage, séries |
| 5 | **Voyages** | visites, agenda | intervalles de jours |
| 6 | Journées hors voyage | visites, agenda | sorties, événements à la maison, quotidien |
| 7 | Rattachement des photos sans GPS | heure | photos placées dans les groupes existants |
| 8 | Images de messagerie, captures | jour, ressemblance | « Reçues » du mois ou rattachées |
| 9 | Consolidation | groupes | dossiers (taille minimale) |
| 10 | IA facultative | fiches | arbitrages, activités, noms |
| 11 | Noms, explications, questions | groupes | résultat présenté |

Durée [raisonnement] : tout est en O(n log n). Pour 3 000 photos, le calcul prend moins d'une seconde une fois les métadonnées lues. Le temps réel vient de la lecture des EXIF et des vignettes (dizaines de secondes) et du géocodage (étape 11 : 100 à 200 requêtes à une par seconde, soit 2 à 4 minutes, en arrière-plan, les noms arrivant au fur et à mesure).

### 2.3 Étape 0 : typage par provenance

| Type | Indices (sans IA) | Rôle dans le tri |
|---|---|---|
| **Ancre** | EXIF avec marque et modèle de téléphone, GPS présent | Crée les lieux, les visites, les voyages |
| **Horodatée sans lieu** | EXIF avec date et heure, pas de GPS (appareil photo, téléphone sans localisation) | Rattachée par l'heure |
| **Reçue** | Nom de type `IMG-AAAAMMJJ-WA…`, `signal-…`, `FB_IMG_…`, `received_…` ; pas de marque EXIF ; grand côté ≤ 2 048 px ; date au jour près | Jamais une preuve de lieu ni d'heure |
| **Capture ou document** | PNG, nom « Screenshot » ou « Capture », dimensions d'un écran, pas d'EXIF | Hors tri : « Captures – mois » |
| **Vidéo** | Date du conteneur (souvent en temps universel), position parfois présente | Comme une ancre ou une horodatée |

Fiabilité de l'heure, de la meilleure à la pire : heure EXIF avec décalage horaire ou heure GPS ; heure EXIF locale ; heure tirée du nom à la seconde ; jour seul ; rien (la date du fichier n'est pas une preuve).

### 2.4 Étape 1 : recalage des horloges

- Les téléphones sont supposés à l'heure. On utilise le décalage horaire EXIF s'il existe, sinon l'heure GPS, sinon le fuseau du lieu.
- Pour chaque appareil sans réseau, on cherche le décalage δ qui maximise la concordance avec les téléphones :
  - d'abord les heures entières de −13 à +13 (heure d'été oubliée, fuseau non changé), puis ±10 min par pas de 30 s ;
  - score = nombre de séances de l'appareil (rafales séparées de plus de 30 min) qui tombent, une fois décalées, à moins de 10 min d'une séance de téléphone ; bonus si une photo de l'appareil ressemble (empreinte perceptuelle ou histogramme) à une photo de téléphone prise à moins de 2 min ;
  - on accepte δ s'il est soutenu par au moins 5 séances et si son score vaut au moins 1,5 fois le second. Sinon δ = 0 et l'appareil est signalé.
- On cherche δ par période : le compteur de fichiers (`DSC_1234`) est une horloge qui ne recule pas. Si l'heure recule quand le compteur avance, l'horloge a été réglée entre les deux : nouvelle période.
- Date absurde (année hors de l'année triée, appareil remis à zéro) : la photo est placée par son compteur, entre ses voisines, et marquée « date douteuse ».

C'est le principe de la tâche MediaEval et de Sansone et al., réduit à ce qui tient dans un navigateur. Les seuils sont de moi [raisonnement].

### 2.5 Étape 2 : dérive du GPS et lieux connus

- **Maison et lieux connus** : une ancre est « à la maison » si elle est dans le rayon saisi (150 m à défaut). Hystérésis : une ancre jusqu'à 150 m au-delà du rayon reste « à la maison » si les ancres avant et après y sont.
- **Aller-retour impossible** : une ancre est une dérive si les ancres voisines (moins de 30 min de part et d'autre) sont au même endroit A, qu'elle est à moins de 1 km de A, que le retour en A se fait en moins de 20 min et qu'elle n'est accompagnée que d'une ou deux photos. Sa position est remplacée par A ; la position brute est gardée.
- **Précision déclarée** : si l'EXIF annonce une erreur horizontale de plus de 100 m, l'ancre est « faible » et ne crée pas de lieu à elle seule.
- **Une photo seule ne crée un lieu que si le trajet est plausible** : à plus de 2 km de l'ancre précédente et de la suivante, avec des écarts de temps compatibles avec le déplacement. C'est ce qui distingue la vraie sortie d'une photo (un restaurant à 5 km) de la dérive (300 m pendant un goûter).

### 2.6 Étape 3 : fils par appareil et visites

- On suit **chaque appareil séparément**. Une *visite* est une suite d'ancres d'un appareil qui restent dans un rayon D_visite.
- D_visite grandit avec l'éloignement, parce que la granularité utile n'est pas la même : 300 m à moins de 15 km de la maison, 1 km entre 15 et 100 km, 3 km au-delà. Une journée à Paris où l'on marche 3 km reste une sortie ; près de la maison, la place de jeux et le lac sont deux endroits.
- Deux visites de deux appareils sont **la même** si elles se recouvrent dans le temps (à 30 min près) et sont à moins de 500 m. Sinon ce sont deux visites parallèles : c'est le cas « deux parents à deux endroits ».

### 2.7 Étape 4 : l'agenda dans le découpage

On développe les récurrences, on géocode une fois chaque champ « lieu » distinct, puis on classe chaque entrée par mots-clés (ou par un appel d'IA sur les seuls titres, coût négligeable) :

| Classe d'entrée | Exemples | Effet sur le **découpage** |
|---|---|---|
| **Événement avec heures** | « Anniversaire de L. 14 h-17 h », « Spectacle 19 h » | **Fenêtre** : de 30 min avant le début à 60 min après la fin, étendue de chaque côté jusqu'au premier trou d'au moins 45 min (2 h d'extension au plus). Toutes les photos de la fenêtre prises au même endroit (le lieu de l'entrée à moins de 1 km s'il est connu, sinon le lieu dominant) forment **un seul groupe** : aucun trou ni petit déplacement ne le coupe. Les bords de la fenêtre deviennent des points de coupe préférés. |
| **Événement sur la journée** | « Anniversaire de L. », « Noël » | Transforme une journée à la maison en événement dès 5 photos (au lieu de 12). Pour un anniversaire, on cherche aussi la fête dans les 7 jours autour ; sans autre preuve, le nom est proposé avec un point d'interrogation. |
| **Entrée de plusieurs jours** | « Vacances à Zermatt », « Camp de ski » | **Hypothèse de voyage** : l'intervalle devient un contenant. Il fait le pont sur les jours sans photo et accueille les photos sans GPS de l'intervalle. Il ne capte **pas** les ancres à la maison (un parent resté à la maison). Il vaut même sans aucune ancre : c'est le seul moyen de reconnaître un voyage fait entièrement à l'appareil photo. |
| **Vacances scolaires** | « Vacances d'automne » | Contexte seulement : le pont sans photo passe de 3 à 7 jours, et le nom sert de secours (« Vacances d'automne à … »). Ne crée jamais de dossier. |
| **Récurrence hebdomadaire** | « Foot », « Danse » | **Série** : les photos prises pendant les occurrences, au même endroit, sont étiquetées. Une occurrence de moins de 8 photos ne fait pas un dossier ; la série entière fait **un** dossier (« Foot, saison ») si elle totalise 10 photos, sinon elle va au quotidien. Une occurrence de 15 photos ou plus, ou doublée d'une autre entrée ce jour-là (« Tournoi »), devient un événement. |
| **Rendez-vous sans intérêt** | médecin, garage | Ignoré |

Garde-fous :

- Une entrée sans photo est ignorée ; une photo sans entrée suit les règles normales.
- L'agenda **n'impose** un groupe que si le lieu est compatible. Sinon il ne fait que proposer un nom.
- Score de concordance = recouvrement temporel × compatibilité du lieu × (activité reconnue par l'IA, si disponible). Nom posé sans réserve au-dessus d'un seuil, avec « ? » en dessous.
- Sans agenda, une série se détecte aussi dans les données : même lieu à 200 m près, au moins 5 jours distincts, même jour de la semaine. Elle devient une question (« Vous êtes souvent ici le mercredi après-midi : c'est quoi ? »).

### 2.8 Étape 5 : les voyages

- **Nuit ailleurs** pour le jour J : la dernière ancre de J (après 18 h) et la première de J+1 (avant 11 h) sont à plus de 20 km de la maison. Une seule des deux suffit si elle est à plus de 50 km.
- **Voyage** = plus long intervalle de jours consécutifs contenant au moins une nuit ailleurs, sans retour constaté à la maison.
- **Le retour doit être constaté** : il faut une ancre dans le rayon de la maison, *par le même appareil*. L'absence de photo n'est pas un retour.
- **Pont sur les jours sans photo** : le voyage continue si les ancres de part et d'autre du trou sont toutes deux loin de la maison et si le trou dure 3 jours au plus. Tolérance de 7 jours si les vacances scolaires ou une entrée d'agenda couvrent le trou, ou si les deux côtés sont à moins de 100 km l'un de l'autre et à plus de 100 km de la maison.
- Deux week-ends de suite au même chalet, sans photo à la maison entre les deux : le trou du lundi au vendredi dépasse 3 jours et tombe hors vacances, donc deux voyages. Pendant les vacances scolaires, un seul, et c'est signalé comme question.
- **Sous-dossiers** : seulement si le voyage fait au moins 3 jours ou 60 photos. Un sous-dossier par jour (coupure à 4 h du matin), nommé par le lieu dominant. Un jour de moins de 3 photos est fusionné au voisin. Un jour n'est coupé en deux que s'il contient deux lieux d'au moins 15 photos chacun, séparés de plus de 2 h.
- Un voyage court (2 jours, moins de 60 photos) est un dossier simple : « Week-end à …, 14-15 juin ».
- Tout ce qui tombe dans l'intervalle et n'est pas « à la maison » appartient au voyage, GPS ou non.

### 2.9 Étape 6 : les journées hors voyage

La journée va de 4 h à 4 h.

- **Sortie** = tout ce qui se passe entre un départ de la maison et le retour (ou la fin de la journée). C'est l'unité par défaut : une sortie, un groupe.
- **Coupe à l'intérieur d'une sortie** seulement si : écart d'au moins 2 h **et** déplacement d'au moins 5 km ; ou entrée dans un lieu connu (qui porte son propre nom) ; ou bord d'une fenêtre d'agenda. Sinon la sortie reste entière et son nom cite deux lieux au plus (« Morges et Saint-Prex »).
- **À la maison** : quotidien du mois, sauf **événement à la maison** : au moins 12 photos, au moins 4 fois la médiane des jours à la maison, étalées sur 45 min ou plus ; ou entrée d'agenda de type fête le jour même et 5 photos.
- **Lieu connu fréquent** (visité 10 jours ou plus dans l'année) : une visite de moins de 5 photos va au quotidien, avec son étiquette ; une visite plus fournie devient un groupe (« Chez les grands-parents, 12 avril »).
- **Deux parents à deux endroits** : deux fils, donc deux groupes le même jour, chacun avec son lieu. Les photos du parent resté à la maison vont au quotidien.

### 2.10 Étape 7 : photos sans GPS

1. **Dans un voyage** : placées par la date, dans le sous-dossier du jour. Le lieu est celui des ancres du jour.
2. **Pendant une visite** (à 30 min près) : rattachées à la visite. « 18 photos de l'appareil, sans position, prises aux mêmes heures que celles du téléphone. »
3. **Pendant deux visites parallèles** : on choisit par (a) l'affinité d'appareil apprise sur l'année (avec quel téléphone cet appareil est-il d'habitude ?), (b) la ressemblance visuelle avec chaque groupe, (c) la fiche IA. À défaut, le plus gros groupe, et c'est signalé.
4. **Sans aucune ancre autour** : regroupement par appareil et par jour. Deux jours consécutifs du même appareil, avec au moins 10 photos chacun et sans ancre à la maison entre les deux, sont **réunis** en un groupe de plusieurs jours (« Week-end du 14-15 juin, lieu à préciser »). Un trou de 3 h dans la même journée ne coupe que si les deux côtés ont au moins 8 photos et des couleurs nettement différentes.
5. Un groupe sans lieu de 30 photos ou plus devient une question à l'utilisatrice, ou une demande à l'IA (§ 3).

### 2.11 Étape 8 : images de messagerie et captures

- Par défaut, **un dossier par mois** : « Reçues – mars ». Elles ne créent jamais de sortie et ne coupent jamais rien.
- Un **envoi groupé** (5 images ou plus reçues en quelques minutes) reste un bloc.
- **Rattachement à un événement existant** seulement sur preuve : image reçue entre le jour de l'événement et J+3, **et** ressemblance visuelle avec une photo du groupe (empreinte perceptuelle proche ou histogramme voisin). Avec la fiche IA : jusqu'à J+7, si la description concorde (même activité, même décor).
- Une image rattachée garde une marque « reçue » et se range en fin de dossier.
- Une image reçue qui garde son EXIF complet (envoi « en document ») est traitée comme une photo d'un autre appareil.
- Captures et documents : « Captures – mois ». Rien n'est écarté d'office.

Effet attendu : au plus 12 dossiers « Reçues » au lieu de dizaines de dossiers éparpillés.

### 2.12 Étape 9 : consolidation

- Groupe de moins de **5 photos**, hors voyage : fusion avec une autre sortie du même jour si elle existe (« A et B, 3 mars ») ; sinon **quotidien du mois**, avec son étiquette de lieu (« Chillon, 3 mars »). La sortie d'une seule photo finit ici : visible, nommée, mais sans dossier.
- Exceptions qui gardent un dossier malgré la petite taille : concordance forte avec l'agenda ; choix de l'utilisatrice.
- Dossier de plus de 150 photos hors voyage : **suggestion** de coupe aux deux plus grands trous, jamais de coupe automatique.
- Ordre de grandeur visé pour 3 000 photos [raisonnement] : 12 quotidiens, jusqu'à 12 « Reçues », 30 à 60 sorties et événements, 3 à 8 voyages avec 20 à 40 sous-dossiers. Soit **80 à 120 dossiers** au lieu de 218, et moins de 10 % sous 5 photos.

### 2.13 Étape 11 : noms, explications, questions

- **Géocodage inverse par groupe**, pas par photo : une requête par lieu (centre arrondi à 100 m, mis en cache), soit 100 à 200 requêtes par an. La politique d'usage de Nominatim impose une requête par seconde au plus, le cache des résultats, un identifiant d'application, et interdit les requêtes en grille [lu].
- **Finesse du nom selon l'éloignement** : lieu-dit ou point d'intérêt à moins de 15 km, commune entre 15 et 100 km, ville et pays au-delà. (Paramètre `zoom` de Nominatim ; valeurs à vérifier dans sa documentation [non vérifié].)
- **Priorité des noms** : entrée d'agenda concordante, lieu connu, nom proposé par l'IA, lieu géocodé et date, « Sans lieu, date ».
- **Phrases d'explication**, produites par la trace des règles :
  - « 42 photos du samedi 14 juin, de 10 h à 16 h, autour de Gruyères, à 55 km de la maison. L'agenda indique "Sortie de classe". »
  - « Du 12 au 19 juillet : 7 nuits hors de la maison, aucune photo à la maison entre-temps. Le 15, pas de photo. »
  - « Photos prises à la maison ou tout près, sans événement particulier ce mois-là. »
- **File de questions** : les décisions incertaines, classées par nombre de photos concernées × incertitude, **12 au plus**, chacune avec vignettes et réponse en un geste (« je ne sais pas » accepté).

### 2.14 Paramètres de départ

Toutes ces valeurs sont des points de départ à calibrer (§ 5) ; aucune ne vient d'une source, sauf mention.

| Paramètre | Valeur | Remarque |
|---|---|---|
| Coupure de journée | 4 h | |
| Rayon de la maison | saisi, 150 m à défaut ; hystérésis +150 m | |
| Dérive : aller-retour | < 1 km, retour < 20 min, 1 ou 2 photos | |
| Précision GPS déclarée | > 100 m : ancre faible | |
| Lieu créé par une photo seule | > 2 km et trajet plausible | |
| D_visite | 300 m, 1 km, 3 km selon l'éloignement (15 km, 100 km) | point d'arrêt publié : 200 m [résumé] |
| Même visite entre appareils | < 500 m, recouvrement à 30 min près | |
| Coupe dans une sortie | écart ≥ 2 h **et** déplacement ≥ 5 km | brevet Facebook : 30 min et 3 h [lu] ; Journeys : 6 h et 3 km [lu] |
| Nuit ailleurs | > 20 km après 18 h et avant 11 h ; ou > 50 km d'un seul côté | |
| Pont sans photo | 3 jours ; 7 si vacances, agenda ou même région lointaine | Journeys fusionne à moins d'une semaine [lu] |
| Sous-dossiers de voyage | voyage ≥ 3 jours ou ≥ 60 photos ; jour < 3 photos fusionné | |
| Taille minimale d'un dossier | 5 photos | |
| Événement à la maison | ≥ 12 photos, ≥ 4 × médiane, ≥ 45 min ; ou agenda et ≥ 5 | |
| Rattachement sans GPS | visite ± 30 min | |
| Réunion de jours sans GPS | jours consécutifs, ≥ 10 photos chacun, même appareil | |
| Recalage d'horloge | ±13 h par heure, puis ±10 min par 30 s ; ≥ 5 séances ; rapport ≥ 1,5 | |
| Fenêtre d'agenda | −30 min, +60 min, extension au trou ≥ 45 min, 2 h au plus | |
| Lieu de l'agenda | compatible à < 1 km | |
| Série hebdomadaire | 200 m, ≥ 5 jours ; dossier si ≥ 10 photos au total | |
| Messagerie : rattachement | J à J+3 et ressemblance ; J+7 avec fiche IA | |
| Gros dossier | > 150 photos : suggestion de coupe | |

### 2.15 Les cas difficiles, un par un

| Cas | Traitement | Explication donnée |
|---|---|---|
| Photos sans GPS | Voyage par la date ; visite par l'heure ; sinon groupe par appareil, jours consécutifs réunis | « Mêmes heures que les photos du téléphone » |
| Images de messagerie | « Reçues » du mois ; rattachées sur preuve seulement | « Reçue le lendemain, ressemble à une photo de la fête » |
| Horloges décalées | Décalage par appareil et par période, estimé contre les téléphones | « Appareil en retard d'une heure du 30 mars au 12 avril » |
| Dérive du GPS | Aller-retour impossible, précision déclarée, hystérésis | « Position corrigée : entourée de photos à la maison » |
| Jour sans photo dans un voyage | Le retour doit être constaté ; pont de 3 à 7 jours | « Aucune photo à la maison entre-temps » |
| Deux parents à deux endroits | Un fil par appareil, deux groupes parallèles | « Prises par le téléphone de … pendant que … » |
| Journée chargée à la maison | Événement si le compte dépasse nettement l'habitude, ou si l'agenda le dit | « 34 photos ce jour-là, contre 2 d'habitude » |
| Événement hebdomadaire | Série : un dossier pour la saison, ou le quotidien | « Chaque mercredi au même endroit » |
| Sortie d'une seule photo | Vraie si le trajet est plausible ; rangée dans le quotidien avec son lieu | « Une seule photo à Chillon le 3 mars » |
| Week-end à l'appareil photo, aucun téléphone | Jours réunis ; agenda de plusieurs jours si présent ; sinon question ou IA | « Deux jours de suite, même appareil, lieu à préciser » |

---

## 3. Où l'IA apporte quelque chose

### 3.1 Base de calcul

- Prix (relus par le demandeur le 08.12.2026 ; identiques dans la table de référence de l'API dont je dispose, datée du 03.11.2026) : Haiku 5.5 0,10 / 0,50 $ par million de jetons ; Sonnet 5.5 2 / 10 ; Opus 5.5 4 / 20.
- Une image coûte ⌈largeur ÷ 28⌉ × ⌈hauteur ÷ 28⌉ jetons [lu, documentation « Vision »]. Exemples : 384×288 → 154 ; 512×384 → 266 ; 768×576 → 588 ; 1 024×768 → 1 036.
- Plafond par image sur les modèles récents : grand côté 2 576 px et 4 784 jetons ; au-delà l'image est réduite. Jusqu'à 600 images par requête [lu].
- **Planche-contact ou images séparées ?** Le coût suit les pixels : douze vignettes de 512×384 coûtent le même prix sur une planche ou en douze images. La planche n'économise que si l'on accepte des vignettes plus petites. Des images séparées dans la même requête se désignent plus sûrement (« image 7 »). La planche reste utile pour demander un avis d'ensemble sur un dossier [raisonnement].
- Haiku 5.5 : le tarif ci-dessus vaut pour les requêtes de moins de 100 000 jetons (0,50 / 2,50 au-delà) : garder 10 à 20 images par requête. Le raisonnement interne est facturé en sortie ; on peut le couper sur Haiku 5.5, pas sur Sonnet 5.5 ni Opus 5.5. Mes estimations pour ces deux derniers comptent **1,5 fois** la sortie visible, effort réglé sur « low » [raisonnement, à mesurer sur 50 photos].
- Change : 1 $ vaut un peu moins de 1 CHF [non vérifié] ; je compte 1 pour 1, ce qui laisse une marge.

### 3.2 Usage par usage

| Usage | Utilité pour le tri | Ce qu'on envoie | Modèle | Coût pour 3 000 photos | Sans IA |
|---|---|---|---|---|---|
| **Fiche par photo** (description, lieu apparent, activité, intérieur ou extérieur, type d'image reçue, qualité) | Forte, indirecte : alimente tous les usages suivants | Photo en 512×384 ou 768×576, 10 à 20 par requête, avec date, appareil et lieu en texte. Environ 340 à 660 jetons en entrée et 120 en sortie par photo | Haiku 5.5 | **0,28 $** (512 px) à **0,38 $** (768 px) | Rien d'équivalent |
| idem | | idem | Sonnet 5.5 | 5,6 à 9,4 $ | |
| idem | | idem, 512 px | Opus 5.5 | 11 à 15 $ | |
| **Trier les images reçues** (souvenir, mème, document) et les **rattacher** à un événement | **Forte** : c'est le signal qui manque le plus | Rien de plus : champ de la fiche, puis rapprochement sur le texte | Haiku puis grand modèle sur texte | Inclus | Mois de réception ; ressemblance visuelle |
| **Reconnaître l'activité** (anniversaire, ski, spectacle) et l'**entrée d'agenda** correspondante | **Forte** pour les événements à la maison et les anniversaires fêtés un autre jour | Champ de la fiche ; rapprochement sur texte avec les entrées de la quinzaine | idem | Inclus | Agenda le jour même ; nombre de photos |
| **Arbitrer deux groupes voisins** (même sortie ?) sur les fiches | Moyenne : utile sur 50 à 150 frontières douteuses, inutile ailleurs | Texte : 30 lignes de fiches autour de la frontière, agenda, distances. Environ 170 000 jetons en entrée pour l'année | Sonnet 5.5 | 0,5 à 0,7 $ | Règle « deux indices » ; doute → fusion |
| idem | | idem | Opus 5.5 | 1,0 à 1,3 $ | |
| idem, **avec images** | Moyenne à faible en plus du texte | 4 photos de chaque côté en 384×288, 100 frontières | Sonnet / Opus | 0,5 $ / 1,0 $ | idem |
| **Situer un groupe sans GPS** | **Faible à moyenne** : fiable sur un monument, un panneau, un paysage typé ; peu fiable sur des portraits ou un intérieur. Demander « inconnu » en cas de doute | 3 photos représentatives en 768×576 par groupe, 40 à 80 groupes | Sonnet / Opus | 0,4 $ / 0,9 $ | Agenda de plusieurs jours ; question à l'utilisatrice |
| **Nommer** | Moyenne : vaut mieux que « Route de … » rendu par le géocodage | Texte : résumé des fiches du groupe, lieu géocodé, agenda, date ; 150 dossiers | Sonnet / Opus | 0,2 à 0,3 $ / 0,4 à 0,6 $ | Lieu et date |
| **Revue d'un dossier sur planche-contact** | Faible pour le tri ; utile pour l'album | 1 ou 2 planches de 4 784 jetons par dossier, 100 dossiers | Opus 5.5 | environ 4,4 $ | Rien |

### 3.3 Là où l'IA n'apporte rien

- **Voyages, nuits ailleurs, ponts** : arithmétique sur les dates et les distances.
- **Horloges décalées** : corrélation entre appareils.
- **Dérive du GPS** : géométrie.
- **Regrouper des photos qui ont l'heure et le GPS** : les règles suffisent, et elles s'expliquent.
- **Découper toute l'année « à la main » par l'IA** : coûteux en vérification, non reproductible, et plus difficile à expliquer. L'IA arbitre des doutes ; elle ne remplace pas la structure.
- **Géolocaliser précisément une photo de famille ordinaire** : à ne pas promettre [raisonnement ; AlbumBench rappelle que même les meilleurs modèles échouent sur des tâches d'album simples].

### 3.4 Combinaisons par budget

| Budget | Composition | Total estimé |
|---|---|---|
| **Environ 2 CHF** | Fiche **Haiku** de toutes les photos en 768 px (0,4 $) ; arbitrage des frontières, rattachement des images reçues, agenda et noms **sur texte par Sonnet** (0,7 à 1,0 $) ; lieu des groupes sans GPS par Sonnet sur 3 photos (0,4 $) | **1,5 à 1,8 $** |
| **Environ 10 CHF** | La même fiche Haiku (0,4 $) ; tout le raisonnement de groupe **par Opus sur texte** (1,3 $) et noms (0,5 $) ; arbitrage avec images par Opus (1,0 $) ; lieu des groupes sans GPS par Opus (0,9 $) ; **seconde fiche Sonnet** pour les 800 photos où l'enjeu est fort (images reçues, sans GPS, événements à la maison ; 2,5 $) ; un second passage après les corrections de l'utilisatrice (1 $) | **7,5 à 9 $** |
| **Environ 30 CHF** | Fiche **Sonnet** de tout en 768 px (9,4 $) ; raisonnement et arbitrages Opus (4 $) ; revue de chaque dossier sur planche par Opus (4,4 $) ; second passage (2 $) | **environ 20 $**, le reste pour la présélection de l'album |

Avis franc [raisonnement] : pour le **tri**, l'essentiel du gain est acquis à 2 CHF. Le palier à 10 CHF se justifie si la mesure (§ 5) montre que la fiche Sonnet rattache mieux les images reçues. Le palier à 30 CHF n'a de sens que parce que la même fiche sert l'album. À vérifier par une ablation sur une année passée avant de dépenser.

### 3.5 Modèles locaux dans le navigateur

Je ne les recommande pas pour le tri, pour l'instant [raisonnement] :

- un modèle de plongement pèse des dizaines à des centaines de Mo ; il faut le télécharger ou l'embarquer ;
- je n'ai trouvé aucun débit mesuré dans un navigateur ;
- les deux services qu'il rendrait (même scène entre deux appareils, ressemblance d'une image reçue) sont déjà rendus à 80 % par l'empreinte perceptuelle et les histogrammes, et le reste par la fiche Haiku à 0,30 $.

À reconsidérer si l'on veut un tri de bonne qualité **sans aucune IA en ligne**.

---

## 4. La question de fond

### 4.1 Ce qui coûte du temps à l'utilisatrice

Modèle de coût [raisonnement ; chiffres à remplacer par des mesures] :

- **Par dossier ouvert** : 15 s environ (ouvrir, comprendre, vérifier le nom), quelle que soit sa taille.
- **Par photo regardée** : 2 s environ. Incompressible : 3 000 photos, 100 minutes.
- **Corriger une fusion à tort** (deux sorties dans un dossier) : elle le voit en parcourant, les photos sont dans l'ordre du temps, la coupe se fait à l'endroit du changement. Environ 10 s. Et si elle ne corrige pas, le choix des photos n'en souffre presque pas.
- **Corriger une coupe à tort** (une sortie dans trois dossiers) : elle doit se souvenir, en ouvrant le troisième, que le premier parlait de la même chose, puis les réunir. Environ 25 s par dossier en trop, et l'erreur passe souvent inaperçue.
- **Corriger un mélange** (images reçues ou photos d'un autre lieu entremêlées dans le temps) : sélection photo par photo. Le plus coûteux de tout.

Avec 218 dossiers, le seul coût d'ouverture est de 55 minutes ; avec 100 dossiers, 25 minutes.

### 4.2 Fusionner trop ou couper trop ?

**Fusionner trop**, sous deux conditions : les photos fusionnées sont voisines dans le temps, et de même provenance.

Gozali et al. défendent l'inverse : une fausse frontière se retire en un geste, alors qu'une frontière manquée demande de remarquer le problème puis de trouver l'endroit [lu]. Leur raisonnement vaut pour une **vue continue**, où les deux côtés d'une frontière sont à l'écran. Dans un parcours **dossier par dossier**, une fausse frontière sépare les deux moitiés sur deux écrans : c'est alors la coupe à tort qui devient difficile à remarquer. Les deux positions sont cohérentes ; elles dépendent de l'interface.

Conséquence pour l'interface, qui pèse autant que l'algorithme : si la liste des dossiers se lit comme un ruban chronologique où « réunir avec le suivant » et « couper ici » sont un geste chacun, les deux erreurs deviennent bon marché, et il ne reste que leur **nombre**. Or couper trop en produit des dizaines, fusionner trop en produit peu.

### 4.3 Les trois partis

| Parti | Pour | Contre | Temps de correction estimé |
|---|---|---|---|
| **Tout automatique, fin, puis corrections** | Rien à demander | Beaucoup de dossiers ; erreurs invisibles (coupes à tort) ; chaque signal faible crée un dossier | 30 à 60 min en plus du parcours |
| **Automatique prudent** (peu de dossiers, gros, sûrs) | Peu d'erreurs, visibles, corrigées en un geste ; chaque dossier a une raison simple | Quelques gros dossiers à recouper ; les noms composés sont moins précis | 5 à 15 min |
| **Semi-automatique : une dizaine de questions** | Règle ce qu'aucun signal ne donne (un week-end sans GPS, un lieu récurrent, deux séjours voisins) ; chaque réponse range des dizaines de photos | Contraire à « rien demander » si c'est posé **avant** ; une question mal choisie agace | 2 min de réponses, puis 5 à 10 min |

### 4.4 Ma réponse

**Le parti 2 comme base, le parti 3 en complément facultatif, posé après l'analyse.**

- Le tri doit donner un résultat correct **sans aucune réponse** : c'est l'automatique prudent.
- Les questions apparaissent ensuite, dans un encart « à vérifier », classées par nombre de photos concernées, 12 au plus, chacune avec ses vignettes. Elles ne bloquent rien.
- Si l'IA est activée, elle répond d'abord ; l'utilisatrice ne voit que ce que l'IA n'a pas su trancher.
- Le tout automatique fin n'est défendable que si la mesure montre moins de 10 réunions à faire par an. Les défauts constatés disent qu'on en est loin.

Une remarque qui relativise tout : le but est l'album, pas le rangement. Un dossier un peu trop large ne dégrade pas le choix des photos ; un dossier de deux photos fait perdre 15 secondes pour rien.

---

## 5. Mesurer la qualité

### 5.1 Protocole

1. Prendre 2 ou 3 années déjà rangées. Aplatir chaque année (liste de fichiers, le dossier d'origine sert d'étiquette). Si le vrac d'origine existe encore (sauvegarde de téléphone), le préférer.
2. Lancer le tri sur l'année aplatie, avec l'agenda de cette année et les lieux connus.
3. Ramener le rangement réel à deux niveaux (voyage, sortie) et marquer à part les dossiers « divers » ou « quotidien » et les dossiers **thématiques**.
4. Comparer, et produire **une page** : les mesures ci-dessous, puis les 20 plus gros écarts (dossiers réels éclatés, dossiers proposés mélangés) classés par nombre de photos.
5. Calibrer les seuils sur deux années, **vérifier sur la troisième**. Avec une vingtaine de paramètres et deux années, le surajustement est certain sinon.
6. Garder l'année simulée comme test de non-régression : un scénario par cas difficile du § 2.15, avec le résultat attendu.

Une comparaison prend quelques secondes. Lire la page des 20 écarts prend dix minutes et dit quelle règle revoir.

### 5.2 Mesures

| Mesure | Définition | Ce qu'elle dit | Cible proposée [raisonnement] |
|---|---|---|---|
| **Réunions à faire** | Pour chaque dossier réel : nombre de dossiers proposés qui en contiennent une part notable (2 photos ou 10 %), moins 1 | Coupes à tort | ≤ 10 par an |
| **Coupes à faire** | Pour chaque dossier proposé : nombre de dossiers réels qu'il mélange, moins 1 | Fusions à tort | ≤ 25 par an |
| **Photos à déplacer** | Photos en fragments isolés (moins de 2) | Mélanges | ≤ 2 % |
| **Temps de correction estimé** | 25 s × réunions + 10 s × coupes + 5 s × déplacements + 15 s × dossiers | Mesure de synthèse, en minutes | < 40 min, dont < 15 min de corrections |
| B-cubed, rappel | Part moyenne des camarades réels d'une photo qui sont dans son dossier proposé | Bas = trop coupé | ≥ 0,90 |
| B-cubed, précision | Part moyenne des camarades proposés qui sont de vrais camarades | Bas = trop fusionné | ≥ 0,75 |
| Voyages retrouvés | Voyage réel retrouvé en un seul contenant, mêmes jours à 90 % | Voyages coupés | ≥ 90 %, aucun voyage coupé par un jour vide |
| Part de petits dossiers | Dossiers de moins de 5 photos | Morcellement (sans vérité) | ≤ 10 % des dossiers, ≤ 3 % des photos |
| Nombre de dossiers, taille médiane | | Morcellement (sans vérité) | 80 à 120 ; médiane 15 à 30 |
| Dispersion des images reçues | Nombre de dossiers qui en contiennent sans preuve de rattachement | Éparpillement | ≤ 12 |
| Frontières (Pk, WindowDiff, Pr_error) | Erreur sur la suite chronologique | Comparable à la littérature (Naaman, Gozali) | À suivre, sans cible |
| ARI, NMI | Accord global | Un seul chiffre ; la NMI flatte les nombreux petits groupes | À suivre, sans cible |

Les deux premières lignes, lues **séparément**, sont les plus utiles. Un chiffre unique cache le sens de l'erreur. La cible de précision est volontairement plus basse que celle de rappel : on accepte de trop fusionner (§ 4.2).

### 5.3 Pièges

- **Le rangement humain n'est pas cohérent.** Une année a un dossier « Été » de 400 photos, une autre un dossier par jour. Ne pas compter comme erreur une coupe par jour à l'intérieur d'un voyage réel, ni une fusion de sorties que l'humain a elle-même rangées ensemble une autre année.
- **Dossiers thématiques** (« Jardin », « Dessins des enfants ») : étalés sur des mois, aucun tri par temps et lieu ne peut les retrouver. Les repérer (étendue de plus de 14 jours sans être un voyage) et les sortir du calcul.
- **Biais de sélection** : les années rangées ne contiennent que les photos gardées. Les rafales, les doublons, les mèmes ont disparu. Le tri paraîtra meilleur que sur du vrai vrac, surtout pour les images reçues.
- **Dates modifiées** par la copie ou le rangement, dossiers nommés avec une date fausse, doublons entre dossiers.
- **Le quotidien** n'existe peut-être pas dans le rangement réel : ces photos ont pu être supprimées ou versées dans la sortie la plus proche.
- **Une seule famille** : les seuils calibrés valent pour ses habitudes. C'est acceptable ici, mais il ne faut pas les présenter comme universels.
- **L'IA rend la mesure non reproductible** : mettre les réponses en cache et mesurer avec et sans chaque usage, pour obtenir un gain par franc.

---

## 6. Les cinq idées qui feraient le plus de différence

Préalable, hors classement : le **banc de mesure** du § 5. Sans lui, on règle des seuils à l'aveugle.

| Rang | Idée | Défauts corrigés | Gain | Effort |
|---|---|---|---|---|
| 1 | **Typer par provenance avant de regrouper.** Images reçues et captures sortent du tri spatio-temporel : un dossier « Reçues » par mois, rattachement sur preuve seulement | Images de messagerie éparpillées | Fort : des dizaines de dossiers en moins | Faible |
| 2 | **Pas de petit dossier par défaut, et deux indices pour couper.** Taille minimale de 5, sortie = du départ de la maison au retour, petites sorties dans le quotidien du mois, filtre de dérive | Moitié des dossiers sous 5 photos ; fausses sorties d'une photo | Fort : nombre de dossiers divisé par deux | Faible à moyen |
| 3 | **Les voyages d'abord, par les nuits hors de la maison.** Retour constaté seulement par une photo à la maison ; pont sur les jours vides ; tout ce qui tombe dans l'intervalle appartient au voyage, GPS ou non, après recalage des horloges | Voyage coupé par un jour sans photo ; week-ends sans GPS éclatés | Fort | Moyen |
| 4 | **L'agenda comme contrainte de découpage, et douze questions facultatives pour le reste.** Fenêtres, hypothèses de voyage, vacances scolaires, séries | Événements à la maison, anniversaires, week-ends sans aucune ancre, sorties hebdomadaires | Moyen à fort, sur un tiers des photos | Moyen |
| 5 | **IA en deux étages.** Vision par Haiku (fiche de tout pour 0,30 à 0,40 $), raisonnement par un grand modèle sur le texte des fiches (moins de 1,50 $), images renvoyées à un grand modèle seulement pour les cas douteux | Images reçues à rattacher, activité, noms, frontières douteuses | Moyen | Moyen, partagé avec la présélection de l'album |

---

## 7. Sources

Lues pendant cette recherche :

- PhotoTOC, rapport technique MSR-TR-2002-17 : https://microsoft.com/en-us/research/wp-content/uploads/2002/02/tr-2002-17.pdf ; fiche : https://www.microsoft.com/en-us/research/?p=155302
- Gozali, Kan, Sundaram, ICMEW 2012 : https://www.comp.nus.edu.sg/~kanmy/papers/icmew2012-gozali.pdf
- Brevet « Photo clustering into moments » : https://patents.google.com/patent/US9411831
- Nextcloud Journeys : https://github.com/thrillfall/journeys et https://github.com/thrillfall/journeys/blob/main/lib/Service/Clusterer.php
- Tonfotos, événements et lieux : https://tonfotos.com/docs/events-locations
- PhotoPrism, « Moments » : https://docs.photoprism.app/user-guide/organize/moments
- Sansone et al., synchronisation de galeries : https://arxiv.org/abs/1608.06770
- Savchenko, détection d'albums : https://arxiv.org/abs/1911.11010
- AlbumBench, CVPR 2026 : https://cvpr.thecvf.com/virtual/2026/poster/36565
- Politique d'usage de Nominatim : https://operations.osmfoundation.org/policies/nominatim/
- Documentation « Vision » de Claude : https://platform.claude.com/docs/en/build-with-claude/vision

Vues en résumé de recherche seulement :

- Bossard et al., Stopwatch HMM et jeu PEC : https://data.vision.ee.ethz.ch/cvl/datasets_extra/pec/
- Cooper et al., TOMCCAP 2005 : https://dl.acm.org/doi/10.1145/1083314.1083317 ; brevet associé : https://patents.google.com/patent/US7640218
- Naaman et al., PhotoCompas (JCDL 2004), DOI 10.1109/JCDL.2004.1336098 ; thèse : http://infolab.stanford.edu/~mor/research/naamanthesis.pdf
- Points d'arrêt, synthèse : https://ar5iv.labs.arxiv.org/html/1701.06276
- ST-DBSCAN, documentation du paquet R : https://rdrr.io/cran/stdbscan/man/st_dbscan.html
- Agenda et annotation, ACM Multimedia 2008 : https://unpaywall.org/10.1145%2F1459359.1459458
- Brevet « photo trip patterns » : https://patents.google.com/patent/US8626699
- Domicile et vacances d'après les photos, ICWSM : https://ojs.aaai.org/index.php/ICWSM/article/view/14591
- MediaEval SED 2013 : https://pub.uni-bielefeld.de/record/2632928 ; MediaEval SEM 2014 : https://ceur-ws.org/Vol-1263
- Google Photos, annonce de 2016 : https://blog.google/products/photos/smarter-photo-albums-without-work/
- Apple, reconnaissance des personnes et graphe de connaissances : https://machinelearning.apple.com/research/recognizing-people-photos ; confidentialité de Photos : https://www.apple.com/legal/privacy/data/en/photos
- Immich, feuille de route : https://immich.app/roadmap
- digiKam, outils de coordonnées : https://docs.digikam.org/en/geolocation_editor/geoeditor_coordinates.html
- Accord entre annotateurs, Gozali et Kan, JCDL 2013 : https://www.comp.nus.edu.sg/~kanmy/papers/jcdl2013a-short.pdf
- Mesures de segmentation (Pk, WindowDiff, similarité de frontières) : https://arxiv.org/abs/1204.2847 ; paquet segeval : https://pypi.python.org/pypi/segeval
- Transformers.js et WebGPU : https://huggingface.co/docs/transformers.js/en/guides/webgpu
- Précision du GPS des téléphones : https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6638960/
