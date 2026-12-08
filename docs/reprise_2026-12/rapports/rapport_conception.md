# Conception « à blanc » : trier les photos de famille

Rapport du concepteur de produit et avocat du diable. Aucun fichier du dépôt
n'a été lu : tout part du besoin tel qu'il est exprimé et du contexte donné.
Recherches faites : tarifs de l'API Claude (page officielle, lue le
8 décembre 2026), assistant d'ifolor Designer, fonctions d'Immich. Les
références de conception (Bainbridge, Carroll et Rosson, etc.) sont citées de
mémoire.

## En bref

- Le besoin écrit est une **liste de moyens** (GPS, date, calendrier, floues,
  doublons). Le résultat attendu n'y figure pas, et la personne qui l'a écrit
  n'est pas celle qui s'en servira. Avant toute ligne de code : savoir si elle
  veut **des dossiers**, **un album**, ou **ne plus y penser**.
- Treize étapes avec validation, c'est treize fois « vérifie mon travail ».
  La valeur arrive à la fin, l'effort est annoncé au début, et la relecture
  porte sur tout au lieu de porter sur les seuls cas douteux.
- Proposition : **tout faire d'un coup, montrer le résultat fini en moins
  d'une minute, ne demander que les corrections**. Trois écrans : « Votre
  année », « Un moment », « L'album ». Le bouton « Créer les dossiers » est
  utilisable dès la deuxième minute et peut être relancé après correction.
- L'IA coûte peu : de l'ordre de **0,1 à 10 dollars par millier de photos**
  selon le modèle, toutes aides allumées. Le coût n'est pas un sujet de
  décision pour elle ; un plafond annuel fixé une fois suffit.
- Avant de construire quoi que ce soit : **un essai d'une heure sur ses vraies
  photos, sans interface**, avec quatre mesures et une grille de décision
  (dernière partie).

---

## 1. Contester le besoin

### 1.1 Ce que dit la liste, et ce qu'elle ne dit pas

Les sept puces décrivent comment regrouper. Elles ne disent pas **ce qui doit
exister à la fin**, ni **pour qui**. Trois lectures possibles, qui mènent à
trois produits différents :

| Résultat attendu | Qui en profite | Ce que ça implique |
|---|---|---|
| **Des dossiers rangés** sur le NAS | Surtout celui qui tient l'archive | Un traitement automatique suffit ; une interface est presque superflue |
| **L'album de l'année**, fini | Elle, la famille, les grands-parents | Trier 3 000 photos pour en choisir 150 est un détour : il faut aider à choisir, pas à ranger |
| **Ne plus y penser** | Elle | Aucune séance de tri du tout : ça se fait seul, elle ne voit que des questions rares |

Mon hypothèse, à vérifier auprès d'elle : **personne ne « consomme » des
dossiers**. Le seul objet que la famille regarde est l'album. Si c'est vrai,
95 % de l'effort de tri porte sur des photos que personne ne rouvrira.

Deuxième point : la demande est « une application **pour ma femme** ».
Celui qui demande n'est pas celle qui utilise. Les principes qui en découlent
(transparence du coût, validation à chaque étape, rien d'automatique) sont
des valeurs d'ingénieur. Rien ne dit que ce sont les siennes.

Troisième point : le plafond du gain est bas. Quelques milliers de photos par
an, regardées à une ou deux secondes chacune, c'est **une à deux heures par
an**. Un outil qui demande plus d'une heure, apprentissage compris, ne peut
pas gagner sur le tri seul. Le temps à gagner est ailleurs : nommer, regrouper,
et surtout choisir les photos de l'album.

### 1.2 Questions à lui poser, à elle

Sur des faits passés, pas sur des intentions (« la dernière fois », pas
« est-ce que tu aimerais ») :

1. La dernière fois que tu as fait l'album : quand, en combien de soirées,
   qu'est-ce qui a pris le plus de temps, où as-tu calé ?
2. Dans ce travail, qu'est-ce que tu aimes (revoir les photos, choisir, mettre
   en page) et qu'est-ce qui est une corvée ? *On n'automatise pas ce qui fait
   plaisir.*
3. La dernière fois que tu as cherché une vieille photo : où as-tu regardé
   (téléphone, NAS, album) ? L'as-tu trouvée ?
4. Les dossiers du NAS, qui les ouvre, et quand pour la dernière fois ?
5. Pendant l'année, mets-tu des photos en favori sur ton téléphone ?
6. Tu fais ça en une grande séance ou par petits bouts ? À l'ordinateur ou
   plutôt sur le canapé ?
7. Si une liste de 150 photos t'était proposée pour l'album, tu la
   corrigerais ou tu préférerais partir de zéro ?
8. Que deviennent aujourd'hui les floues, les rafales, les photos reçues par
   WhatsApp, les captures d'écran, les vidéos ? Est-ce que ça te gêne ?
9. Au bout d'une heure, qu'est-ce qui te ferait dire « ça valait la peine » ?
10. Envoyer des miniatures des photos des enfants à un service d'IA en ligne,
    ça te convient ?

### 1.3 Quand la bonne réponse est « pas d'application »

- **Elle y passe déjà peu de temps** (favoris du téléphone puis ifolor, trois
  ou quatre heures par an). Le gain possible est inférieur au coût d'un
  outil qu'on réapprend chaque année.
- **La corvée est la mise en page** dans ifolor Designer, pas le tri. Une
  application de tri ne touche pas au problème.
- **Le besoin est de retrouver une photo.** Une photothèque (Immich sur le
  NAS, Synology Photos, Google Photos, Apple Photos) le fait avec une carte,
  des dates et une recherche, sans aucun tri.
- **Le besoin de dossiers propres est celui de l'archiviste.** Alors
  l'utilisateur, c'est lui : un traitement sans interface lui suffit, et il
  n'y a rien à lui faire adopter à elle.
- **Elle aime le faire à la main.** Choisir les photos, c'est revivre l'année.

---

## 2. Pourquoi treize étapes n'emballent pas

1. **L'effort est annoncé avant la valeur.** « Étape 1 sur 13 » fixe le prix
   avant d'avoir montré quoi que ce soit. On juge l'effort au nombre
   d'étapes, pas à leur durée réelle. L'effet de gradient de but (on accélère
   quand on approche de la fin) joue ici à l'envers : au début d'une longue
   barre, on décroche.
2. **La première valeur arrive à la fin.** Les dossiers n'existent qu'à la
   treizième étape. Tout ce qui précède est un investissement sans retour, et
   une séance interrompue ne produit rien. Or une séance de tri en famille
   est toujours interrompue.
3. **Elle commence par ses pires photos.** Inventaire, floues, doublons : les
   vingt premières minutes se passent à regarder des photos ratées. Le
   plaisir des photos, ce sont les souvenirs ; il arrive en dernier.
4. **Chaque aperçu à valider lui transfère la responsabilité.** Un aperçu
   « modifiable avant validation » dit en creux : la machine a pu se tromper,
   vérifie. Deux issues, toutes deux perdantes : elle vérifie vraiment, donc
   elle regarde tout et ne gagne pas de temps ; ou elle valide sans regarder,
   et l'étape n'est qu'un clic de plus. C'est l'ironie de l'automatisation
   (Bainbridge, 1983) : surveiller un automate est plus pénible que faire le
   travail soi-même.
5. **Pas de revue par exception.** Le cas évident (le 24 décembre à la
   maison) et le cas douteux (40 photos sans GPS un mardi) demandent la même
   attention. Elle ne devrait voir que les quelques pour cent où la machine
   hésite.
6. **Les valeurs par défaut sont du mauvais côté.** « Pas de sélection
   automatique » et « IA à la carte » font que, sans action, il ne se passe
   rien. Or la plupart des gens gardent le réglage par défaut (Johnson et
   Goldstein, 2003). Un outil dont le défaut est « ne rien faire » ne fait
   rien pour la plupart des gens.
7. **Le coût affiché est une question à laquelle elle ne peut pas répondre.**
   « 0,12 CHF, lancer ? » : est-ce cher ? est-ce que ça en vaut la peine ?
   Elle n'a aucun repère. Chaque aide devient un petit achat à décider.
   L'équivalent pour elle est un plafond : « jamais plus de 5 francs par an ».
8. **Les étapes racontent l'algorithme, pas son année.** Inventaire,
   consolidation, petits dossiers, nommage : c'est l'ordre dans lequel un
   programme travaille. Son modèle à elle, c'est « les vacances d'été »,
   « Noël chez les parents ».
9. **Elle veut produire, pas configurer.** Choisir une source, une sortie,
   des coordonnées, un calendrier avant d'avoir vu une photo : c'est le
   paradoxe de l'utilisateur actif (Carroll et Rosson, 1987), on veut un
   résultat tout de suite et on saute tout ce qui ressemble à un préalable.
10. **Sa référence, c'est son téléphone.** La galerie regroupe par jour et par
    lieu sans qu'on lui demande rien. Un assistant en treize étapes sur
    l'ordinateur paraît un recul, même s'il produit de vrais dossiers, un
    bénéfice qu'elle ne ressent pas.
11. **Le gain n'est jamais dit.** Nulle part l'outil n'annonce « 2 840 photos
    rangées sans vous, 37 à regarder ». Sans ce chiffre, elle ne voit que les
    écrans.
12. **Un usage annuel ne s'apprend pas.** Les assistants conviennent aux
    tâches rares (Nielsen Norman Group), à condition d'être courts : leur
    coût d'interaction est élevé, et ici il est payé en entier chaque année.
13. **Elle a vu une interface, pas ses photos triées.** Une démonstration
    d'écrans montre le coût (boutons, étapes) et cache le bénéfice.

---

## 3. Ma conception à blanc

**Principe : d'abord le résultat, ensuite les corrections.** L'application
fait tout avec sa meilleure hypothèse, montre l'année rangée, et ne demande
que ce qu'elle ne peut pas deviner. Tout ce qu'elle a fait est déjà appliqué
et reste réversible.

### 3.1 Le parcours

**Avant le premier écran (une fois, une minute).** Un seul choix : le dossier
des photos. La sortie est créée à côté (« Photos triées 2026 »). Le
calendrier `.ics` et la clé d'IA sont posés une fois par celui qui installe.
Aucune coordonnée à saisir : le domicile est déduit (le lieu le plus fréquent
de l'année).

**Écran 1 — « Votre année ».** Les moments apparaissent pendant l'analyse :
les dates et positions se lisent vite, donc les premiers moments s'affichent
dans la première minute, avant que les miniatures soient toutes prêtes.

- En haut, une phrase : « 3 142 photos rangées en 84 moments. 308 mises de
  côté (doublons, ratées). 6 moments à vérifier. »
- Une liste par mois ; chaque moment est une carte : trois ou quatre photos,
  un nom proposé (« Noël chez Mamie · 24–26 déc. »), un lieu, un nombre.
- Un filtre « À vérifier (6) » : la revue par exception.
- Un bouton **« Créer les dossiers »**, actif tout de suite. Elle peut
  cliquer à la deuxième minute, corriger plus tard, cliquer encore : la
  sortie est remise à jour, jamais « validée pour de bon ».

*Fait seul* : lecture, regroupement, noms, mise de côté, bilan.
*Demandé* : rien d'obligatoire. Au plus une question en contexte : « Ce lieu
revient 14 fois : c'est chez qui ? »

**Écran 2 — « Un moment ».** Les photos du moment, en grand.

- Les rafales sont empilées, la meilleure dessus ; un clic déplie la pile.
- En bas, une ligne repliée : « 12 mises de côté » ; un clic les rattrape.
- Un cœur sur chaque photo pour l'album.
- Flèches pour passer au moment suivant ou précédent.

C'est l'écran du plaisir : on regarde un souvenir, on ne valide pas une étape.

**Écran 3 — « L'album ».** Une sélection proposée, par chapitres (les
moments), avec un réglage « plus court / plus long » (de 80 à 300 photos).
Chaque photo se remplace en un clic par une voisine du même moment. Les cœurs
posés à l'écran 2 sont toujours retenus. La sortie est un dossier
« Album 2026 », fichiers numérotés dans l'ordre, prêt à être donné à
l'assistant de livre photo d'ifolor Designer, qui remplit un modèle à partir
des photos choisies (à vérifier : respecte-t-il l'ordre des noms de fichiers ?).

### 3.2 Comment les signaux deviennent des « moments »

| Signal | Rôle | Détail |
|---|---|---|
| **Date et heure** | Découpe de base | Photos triées par heure de prise ; coupure quand l'écart dépasse un seuil (quelques heures à la maison ; pas de coupure la nuit en voyage). Horloges d'appareils recalées entre elles. |
| **GPS** | Sépare et nomme | Regroupement par proximité. Une photo sans position (appareil photo) hérite de celle des photos de téléphone prises dans la demi-heure. |
| **Lieux connus** | Évite l'émiettement | Domicile déduit. Lieux fréquents repérés et nommés une seule fois (« chez les parents ») ; le nom vaut pour toutes les années. |
| **Loin de la maison** | Fait les voyages | Plus d'une nuit à distance = un seul moment de plusieurs jours (« Vacances en Toscane · 12–26 juil. »), les jours en sous-chapitres. |
| **À la maison** | Fait le quotidien | Pas un dossier par jour : « Au quotidien · mars », sauf occasion (beaucoup de photos en peu de temps, ou entrée de calendrier). |
| **Calendrier `.ics`** | Nomme et fusionne | Une entrée qui recouvre un moment propose son titre. Une entrée de plusieurs jours fusionne les moments qu'elle couvre. Les entrées hebdomadaires (cours, entraînements) sont ignorées. |
| **Activités** | Nomme | Fêtes à date connue (Noël, Nouvel An, Pâques, 1er août), anniversaires du calendrier. L'IA confirme ce qu'on voit (gâteau, ski, plage). |

**Ordre de priorité du nom** : titre du calendrier, puis fête, puis activité
vue par l'IA avec le lieu, puis lieu et date, puis date seule.

**Confiance.** Un moment est sûr quand deux sources concordent (calendrier et
lieu, fête et domicile). Il passe en « À vérifier » s'il n'a ni position ni
calendrier, s'il mélange plusieurs lieux, si la coupure tombe dans un écart
ambigu, ou si deux entrées de calendrier se disputent le nom.

**Corriger**, toujours sur place et annulable (Ctrl+Z) :

- **Renommer** : clic sur le nom, avec les autres propositions en liste.
- **Fusionner** : glisser une carte sur une autre, ou le lien « réunir » entre
  deux cartes voisines.
- **Scinder** : dans le moment, clic entre deux photos, « couper ici ».
- **Déplacer** : glisser des photos vers un autre moment.
- **Revenir** à la proposition de départ, moment par moment.

### 3.3 Floues et doublons : un gain, pas une revue

- **Copies identiques** : une seule est gardée, sans rien demander. Il n'y a
  rien à décider entre deux fichiers identiques.
- **Rafales et quasi-doublons** : une pile, la meilleure dessus (netteté,
  yeux ouverts, cadrage). Elle voit une photo au lieu de cinq. Si le choix ne
  lui plaît pas, elle le voit en regardant le moment et change en un clic.
- **Ratées** : seules les évidentes sont mises de côté (très floues, noires,
  photos de poche). Le réglage vise à ne **jamais cacher une bonne photo**,
  quitte à laisser passer des ratées : une ratée qui reste ne coûte rien, une
  bonne photo cachée coûte la confiance.
- **Garde-fou** : jamais de mise de côté pour la seule photo d'un instant.
  Une photo floue du grand-père peut être la plus précieuse.
- **Présentation** : « 308 photos que vous n'avez pas eu à regarder », avec un
  lien « voir ». La planche montre les plus douteuses d'abord ; trente
  secondes, facultatif.
- Captures d'écran et documents reçus : un moment à part, « Captures et
  documents », hors de l'année.

### 3.4 Où l'IA apporte le plus

Par ordre de valeur pour elle :

1. **Nommer les moments.** Presque gratuit, très visible : c'est ce qui donne
   l'impression que l'outil a compris. Le nom part de faits (calendrier,
   lieu) ; l'IA n'ajoute que l'activité vue, jamais un prénom deviné.
2. **Proposer la sélection de l'album.** Le plus gros gain de temps (des
   heures ramenées à des minutes), et le plus risqué : c'est une affaire de
   goût.
3. **Choisir la meilleure d'une rafale.** Utile en départage ; des mesures
   locales (netteté, visages) font déjà l'essentiel.
4. **Repérer les ratées que la netteté ne voit pas** (doigt, sol, yeux
   fermés).
5. **Légendes.** Les légendes factuelles (lieu, date, titre du calendrier) se
   font sans IA. L'IA ne sert qu'aux titres de chapitres, et risque le texte
   passe-partout.

**Ordre de grandeur du coût, par millier de photos.** Prix lus sur la page
officielle le 8 décembre 2026, **à revérifier avant tout engagement** :
https://platform.claude.com/docs/en/about-claude/pricing

| Modèle | Entrée / sortie (dollars par million de jetons) | Noms et rafales seuls | Toutes les aides | Avec marge ×2 |
|---|---|---|---|---|
| Claude Haiku 5.5 | 0,10 / 0,50 | ≈ 0,03 | ≈ 0,12 | ≈ 0,25 |
| Claude Sonnet 5.5 | 2 / 10 | ≈ 0,55 | ≈ 2,5 | ≈ 5 |
| Claude Opus 5.5 | 4 / 20 | ≈ 1,1 | ≈ 5 | ≈ 10 |

Le traitement différé (Batch) divise ces montants par deux.

Comment c'est estimé :

- Une image coûte environ (largeur ÷ 28) × (hauteur ÷ 28) jetons : 192 pour
  une vignette de 448×336, 432 pour 672×504, 768 pour 896×672.
- Hypothèses pour 1 000 photos : 40 moments (6 vignettes et le contexte
  chacun) ; 70 rafales de 3 photos en 896×672 ; un passage sur toutes les
  photos en 672×504, par paquets de 10, avec 80 jetons de réponse par photo
  (qualité, courte description, intérêt pour l'album) ; sélection de l'album
  et légendes faites sur les descriptions, en texte.
- Total : environ 0,78 million de jetons en entrée et 0,09 million en sortie.
- La marge ×2 couvre la réflexion du modèle (facturée comme de la sortie),
  les relances et l'écart entre ma formule et le décompte réel. À mesurer
  avec le compteur de jetons de l'API sur 50 vraies photos.

Conséquence : pour 3 000 photos par an, entre moins d'un dollar et une
trentaine de dollars, soit au plus le prix d'un album. **Le coût ne mérite
pas une décision à chaque aide.** Un plafond annuel fixé à l'installation, et
une ligne discrète « 1,40 CHF utilisés cette année », suffisent. Le choix du
modèle revient au demandeur, après comparaison de la qualité sur de vraies
photos.

Un seul consentement est nécessaire, et il n'est pas financier : des
miniatures des photos de famille partent chez un service en ligne. À dire une
fois, clairement, avec un mode « sans IA » qui garde tout le reste.

### 3.5 Garder la confiance sans en faire des étapes

- **Source intacte par construction** : lue, jamais écrite. Une ligne
  permanente en bas d'écran le dit ; ce n'est pas une étape.
- **Rien de supprimé** : ce qui est écarté est dans un dossier « mis de
  côté », rangé par moment.
- **Tout est réversible** : Ctrl+Z partout, retour à la proposition initiale.
- **« Créer les dossiers » se relance** : pas de moment « définitif », donc
  pas de peur de cliquer.
- **Le bilan est une phrase toujours visible** : « 3 142 au départ = 2 834
  rangées + 308 mises de côté. Rien ne manque. » Le détail sur demande.
- **Enregistrement continu** : fermer l'onglet ne perd rien ; rouvrir ramène
  à « Votre année ».
- **Ajout au fil de l'eau** : de nouvelles photos dans le dossier, seuls les
  nouveaux moments apparaissent, marqués « nouveau ».

### 3.6 Version minimale d'un week-end, et la suite

**Samedi** : lecture des dates et positions d'un dossier ; regroupement temps
et lieu ; domicile déduit ; voyages ; fêtes ; noms de lieux pour les seuls
centres de groupes (une cinquantaine de requêtes) ; écran « Votre année »
avec renommer, fusionner, scinder ; écriture des dossiers par copie ; phrase
de bilan.

**Dimanche** : rapprochement avec le `.ics` ; copies identiques ; piles de
rafales (photos à moins de deux secondes, la plus nette dessus) ; un appel
d'IA par moment pour le nom ; cœurs et export du dossier « Album » ; puis
l'essai d'une heure avec elle.

**Ensuite, dans l'ordre** : sélection d'album proposée ; planche des mises de
côté ; quasi-doublons par ressemblance ; ajout au fil de l'eau ; lieux
retenus d'une année à l'autre ; légendes ; paires à garder ensemble (photo
et courte vidéo du téléphone, RAW et JPEG) ; photos sans date (WhatsApp).

S'il existe déjà des moteurs calibrés (regroupement, flou, doublons), cette
version est surtout une **nouvelle orchestration** : les mêmes calculs,
enchaînés sans arrêt, arrivant sur « Votre année ». C'est sans doute l'essai
le moins cher.

---

## 4. Trois autres directions

Vous en demandiez deux ; la troisième (outil existant) est celle qu'un avocat
du diable ne peut pas taire.

### A. Le facteur : aucune interface

Elle dépose les photos dans « À trier ». Un traitement de nuit sur
l'ordinateur range tout dans « 2026 / 2026-07 Vacances Toscane / … » et
laisse un compte rendu d'une page (mosaïques, bilan, trois questions au
plus). Elle corrige dans l'Explorateur : renommer ou déplacer un dossier, le
traitement suivant relit et retient.

- **Avantages** : rien à apprendre, aucune séance, elle utilise ce qu'elle
  sait déjà ; c'est la réponse exacte à « ne plus y penser ».
- **Limites** : fusionner ou scinder à la main est fastidieux ; pas d'aperçu,
  la confiance repose sur la source intacte ; compte rendu vite ignoré ;
  aucune aide pour l'album ; pannes invisibles, donc un mainteneur.

### B. L'album d'abord

L'application ouvre sur « 150 photos proposées pour l'album 2026 », par
chapitres. Elle remplace, ajoute, retire. Le rangement du reste se fait en
silence, comme sous-produit.

- **Avantages** : l'effort va aux 5 % de photos qui comptent ; le résultat
  est l'objet qui a une valeur affective ; l'échéance annuelle crée l'usage.
- **Limites** : choisir est une affaire de goût, et peut-être son plaisir ;
  l'équité entre les enfants est une contrainte forte et difficile sans
  reconnaissance des visages ; la mise en page reste à faire dans ifolor ;
  il faut l'IA sur chaque photo.

### C. S'appuyer sur l'existant

Une photothèque sur le NAS (Immich : envoi automatique depuis les
téléphones, frise, carte, recherche, détection des doublons, bibliothèques
externes ; ou l'outil du fabricant du NAS), ou celle du téléphone. Elle met
des favoris **pendant l'année**, dix secondes à la fois. En novembre, on
exporte les favoris vers ifolor. Si des dossiers par événement restent
voulus, un petit script les produit à part.

- **Avantages** : aucun développement ; sur le téléphone ; l'usage s'étale
  sur l'année et la sélection de l'album est faite avant novembre.
- **Limites** : pas de rapprochement avec le calendrier ni de noms de
  moments ; pas de dossiers par événement ; installation et mises à jour à
  la charge de quelqu'un ; hors du cadre « dossiers locaux » si l'on prend un
  service en ligne.

---

## 5. Avocat du diable contre ma proposition

1. **Le problème d'origine reste entier.** Si elle ne veut pas d'application,
   trois écrans ne valent pas mieux que treize.
2. **Tout repose sur la qualité du regroupement.** Si un moment sur cinq est
   faux, corriger le désordre d'un autre est pire que ranger soi-même. Les
   treize étapes existent sans doute parce que l'automatisme se trompait ;
   les retirer ne le rend pas meilleur. Cas durs connus : appareil sans GPS,
   horloges décalées, photos WhatsApp sans date, deux parents à deux endroits
   le même jour, fuseaux horaires.
3. **Une seule bonne photo cachée ruine la confiance**, quel que soit le
   nombre de garanties.
4. **Un nom faux affirmé avec aplomb** (« Anniversaire de Léa » pour le
   cousin) fait plus de mal qu'un nom neutre.
5. **Des dossiers créés à la deuxième minute sont des dossiers non relus.**
   Les erreurs partent dans l'archive. Acceptable ? À demander à
   l'archiviste.
6. **La sélection proposée peut tomber à côté**, ou lui retirer ce qu'elle
   aime faire.
7. **Elle peut refuser l'envoi des photos des enfants à une IA.** Sans IA,
   l'effet de la première minute est moindre.
8. **La promesse « premiers moments en une minute » est technique** :
   3 000 fichiers, formats de téléphone, navigateur. À mesurer avant de la
   promettre.
9. **Elle heurte des principes du demandeur** : « pas de sélection
   automatique » et « coût affiché avant chaque lancement ». Rien
   d'irréversible ne se fait sans elle, mais c'est un changement de
   philosophie qu'il doit accepter.
10. **Tentation de tout réécrire** au lieu de réenchaîner ce qui marche.

### L'essai d'une heure, sans rien coder

**Préparation** (par le demandeur, avec les outils qu'il a déjà) : une
tranche de ses vraies photos, environ 800, par exemple l'été et décembre.
Produire trois choses : l'arborescence de dossiers par moments, avec leurs
noms ; une page « Votre année en N moments » (mosaïques) ; une liste de
40 photos proposées pour l'album. Plus la planche des mises de côté.

**Déroulé** :

- 15 min : les questions du § 1.2. Le demandeur écoute et ne défend rien.
- 10 min : elle traite un moment à sa façon habituelle. On chronomètre : c'est
  la référence.
- 25 min : on lui montre les trois productions, sans expliquer. On observe.
- 10 min : deux questions. « Laquelle des trois ouvrirais-tu ? » et « si on
  ne le faisait pas, ça te manquerait ? »

**Mesures et seuils** :

| Mesure | Bon signe | Mauvais signe |
|---|---|---|
| Moments acceptés sans y toucher | 85 % ou plus | Moins de 70 % : l'automatisme n'est pas prêt |
| Photos qu'elle rattrape dans les mises de côté | 2 % ou moins, aucune précieuse | Une seule photo précieuse cachée |
| Photos gardées dans l'album proposé, et temps pour l'arranger | 65 % ou plus, moins de 10 min pour 40 | Elle repart de zéro |
| Temps avant la première réaction positive spontanée, et sur quoi | Moins de 2 min | Aucune |
| Temps gagné sur l'année (référence chronométrée moins temps de correction, extrapolés) | Plus de 3 heures | Moins de 2 heures : ne rien construire |

**Grille de décision** :

- Elle va droit à l'album : direction B, ou l'écran 3 en premier.
- Elle regarde les dossiers et dit « ça me suffit » : direction A, sans
  interface.
- Elle corrige les moments avec plaisir : la proposition en trois écrans.
- Elle sort son téléphone pour montrer ses favoris : direction C.
- Elle hausse les épaules : pas d'application.

Si la proposition en trois écrans est retenue, un second essai sur la
maquette : chronomètre du choix du dossier jusqu'à « dossiers créés ».
Cible : moins de cinq minutes, sans aide, sans question posée à voix haute.

---

## Sources

- Tarifs de l'API Claude : https://platform.claude.com/docs/en/about-claude/pricing
- Assistant de livre photo d'ifolor Designer : https://www.ifolor.ch/en/inspire/ifolor-designer-windows
- Fonctions d'Immich : https://immich.app/features ; version 2.7 (doublons) : https://immich.app/blog/v2.7.0-release
- Assistants pas à pas : https://www.nngroup.com/articles/wizards/
- De mémoire : L. Bainbridge, « Ironies of Automation » (1983) ; J. Carroll et
  M. B. Rosson, « Paradox of the Active User » (1987) ; E. Johnson et
  D. Goldstein, « Do Defaults Save Lives? » (2003) ; R. Kivetz et coll., effet
  de gradient de but (2006).
