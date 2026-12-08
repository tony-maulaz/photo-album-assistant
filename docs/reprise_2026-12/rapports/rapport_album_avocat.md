# Avocat du diable : « l'IA choisit, l'application met en pages, PDF à l'imprimeur »

8 décembre 2026. Rapports lus : parcours, technique, marché, conception (scratchpad). Dépôt lu en
lecture seule (`docs/DECISIONS.md`, `docs/SPEC_APP.md`, `docs/ux/DEMANDES.md`, `app/package.json`).
Recherches sur Internet sans aucune donnée personnelle. Aucun fichier du dépôt modifié.

Marques utilisées : **[V]** vérifié (page lue aujourd'hui ou fichier du dépôt) ; **[S]** source
secondaire ou résumé non relu sur l'original ; **[R]** raisonnement de ma part, sans preuve.
Réserve générale : les pages web ont été lues à travers un outil qui les résume ; les citations
exactes (conditions d'Anthropic surtout) sont à relire sur la page avant de s'en servir.

## 0. En bref

- L'idée répond à « elle n'est pas convaincue du gain de temps » par **plus d'automatisme et plus de
  code**, sans lui avoir posé la question que les quatre rapports précédents réclament tous : que
  veut-elle faire elle-même ?
- Le projet a **déjà essayé la sélection automatique, en famille, et l'a abandonnée** : décision D3,
  « testée en famille et jugée insatisfaisante : choisir les moments importants est subjectif » [V].
  La direction proposée refait cet essai, en plus gros, sans dire ce qui a changé.
- La mise en pages n'est pas là où le temps se perd : 25 à 55 minutes pour 157 photos avec les
  assistants des imprimeurs suisses (PCtipp, 2025) [V]. Écrire un éditeur et un générateur de PDF
  d'impression pour économiser moins d'une heure par an est le plus mauvais rapport du projet.
- 30 CHF d'IA ne sont ni un problème ni une solution : un passage du meilleur modèle courant sur
  3 000 photos tient dedans [R sur tarifs V]. Ce qui manque n'est pas du calcul, c'est son goût à elle.
- Mon compromis : **l'application propose, l'imprimeur met en pages**. Sélection proposée par
  chapitre, qu'elle confirme ; dossier ordonné et textes factuels ; mise en pages dans l'éditeur
  d'ifolor ou de CEWE. Ni éditeur maison, ni PDF d'impression, tant que trois vérifications bon
  marché (§ 3) n'ont pas dit le contraire.

---

## 1. Pourquoi cela échouera, par ordre de gravité

### 1.1 On repart dans un tunnel sans l'avoir consultée (le plus grave)

- Une semaine, 47 000 lignes, cinq jours sur sept passés sur l'apparence (rapport technique § 6.1),
  une utilisatrice pas convaincue. La réaction est un nouveau périmètre : sélection par IA, moteur
  de mise en pages, éditeur, PDF d'impression. C'est un second produit, plus difficile que le premier.
- Les quatre rapports finissent par la même phrase : lui demander d'abord. Rien n'indique que
  cela a été fait. La réaction de l'auteur porte sur le budget et l'imprimeur, pas sur elle.
- Sa dernière consigne écrite sur le sujet va dans l'autre sens : « Album : ne rien refaire sur
  cette page pour l'instant ; l'indiquer comme "en essai" » (`docs/ux/DEMANDES.md`, 29.10) [V].
- La direction contredit une règle déclarée intouchable : règle d'or 3, « aucune photo n'est retenue
  ni écartée sans action de l'utilisateur » (`CLAUDE.md`) et le principe P5 « Pas de sélection
  automatique » (`docs/SPEC_APP.md:27`) [V]. Ce n'est pas interdit de la changer, mais c'est une
  décision de l'auteur à prendre en face, pas un effet de bord.
- Le socle n'est pas réglé : le regroupement produit 218 dossiers dont 105 de moins de 5 photos sur
  une année simulée, et une photo HEIC bloque l'analyse (rapport technique § 2.4 et § 3.3). Les
  chapitres de l'album sortiraient de ce découpage. « L'application range l'année toute seule » est
  une hypothèse, pas un acquis.
- Calendrier [R] : nous sommes le 8 décembre. Si l'album 2026 est attendu pour les fêtes ou janvier,
  un nouveau pipeline d'impression non éprouvé arrive au pire moment.

### 1.2 La sélection par IA : le goût ne se trouve pas dans les pixels

- **Preuve interne** : D3 [V] (ci-dessus) et D18 « Pas de sélection automatique, une boîte à outils » [V].
- **Ce que disent les propriétaires de photos** : étude de Ceroni et coll. (ICMR 2015 ; 42 personnes,
  91 collections, 18 147 photos, chacun choisit 20 % de ses propres photos) : la **qualité de l'image
  est le critère le moins important** ; les aspects « personnels et cachés » et la couverture de
  l'évènement sont les plus importants [S : transcription des diapositives de l'auteur ; les
  précisions chiffrées de la méthode n'ont pas pu être lues].
- **Taux d'accord, ordres de grandeur** :
  - CUFED (Wang et coll., « Event-specific image importance », arXiv 1707.05911) : pour retrouver
    les 20 % de photos jugées importantes d'un album, le meilleur modèle atteint une précision de
    **0,41**, contre 0,19 au hasard ; 0,51 contre 0,30 pour 30 % [V, tableau lu sur ar5iv]. Et le
    juge y est un panel d'inconnus, tâche plus facile que de deviner le choix d'un parent.
  - « Image Selection in Photo Albums » (30 participants, 6 albums) : accord entre humains
    « modéré à faible » (kappa de Fleiss), plus bas sur les paysages ; corrélation limitée des
    méthodes automatiques avec les choix des utilisateurs [S : résumé d'un moteur, original non lu].
  - Ces chiffres datent d'avant les modèles actuels. Un modèle de 2026 avec le calendrier et le
    contexte fera mieux [R]. Mais le plafond reste l'accord entre deux humains : si l'auteur et sa
    femme ne choisissent pas les mêmes photos, aucune IA ne « trouvera » son choix à elle.
  - Je n'ai trouvé **aucun test indépendant** mesurant l'accord entre un livre automatique (Popsa,
    Journi, CEWE, Google) et le choix d'un parent. Les seuls chiffres sont ceux des vendeurs.
- **Équilibre entre les enfants** : le projet n'a pas de reconnaissance des personnes, et son propre
  essai montre que recadrer les visages trompe le modèle (D102, `docs/DECISIONS.md` l. 1154-1159) [V].
  Un album où un enfant apparaît deux fois moins que l'autre est un échec que la machine ne voit pas.
- **Photos importantes mais ratées** (la seule photo avec l'arrière-grand-mère, floue) et **photos
  gênantes** (bain, ex-conjoint d'un proche, enfant d'amis dont les parents ne veulent pas) : les
  critères sont hors de l'image.
- **Conséquence pratique** [R] : avec un accord réaliste de 50 à 70 %, elle doit relire les 150
  proposées **et** fouiller les 2 850 écartées pour retrouver ce qui manque. C'est l'ironie de
  l'automatisation déjà décrite dans le rapport de conception : surveiller la machine coûte autant
  que faire le travail, avec le plaisir en moins.

### 1.3 Refaire un logiciel de mise en pages de livre photo

- **Le gain visé est petit** : PCtipp (septembre 2025, sept fournisseurs suisses, 157 photos, environ
  60 pages) : l'assistant place tout en 1 à 3 minutes, puis il reste 8 à 35 photos à corriger ;
  total 25 min (Bookfactory), 35 min (CEWE), 55 min (ifolor) [V].
- **Même les imprimeurs se trompent** : chez ifolor, « têtes mal placées », groupes à recadrer
  (même test) [V]. Un cadrage automatique correct demande de savoir où sont les visages ; le projet
  n'a pas cette brique.
- **Ce qu'un « petit éditeur » doit savoir faire avant d'être utilisable** [R] : échanger deux photos,
  recadrer dans le cadre, changer de gabarit, ajouter ou retirer une page en refaisant couler la
  suite, doubles pages, texte (polices embarquées, césure, débordement), couverture et dos dont la
  largeur dépend du nombre de pages, zones de sécurité, alerte de définition, annulation partout,
  paliers de pages de l'imprimeur (ifolor : 26, 36, 48… par 12 jusqu'à 180 [V]). Chaque point
  manquant se découvre le soir où elle fait l'album.
- **L'état du code** : aucune bibliothèque PDF ni de mise en pages dans `app/package.json`
  (exifr, preact, signals, SDK Anthropic) [V] ; `lib/album.ts` fait l'ordre, les sections et la
  pagination (430 lignes), pas un rendu. Tout est à écrire.
- **Dans un fichier `file://`** [R] : un PDF de 150 originaux de 4 à 8 Mo pèse 0,6 à 1,2 Go, à
  fabriquer en mémoire dans un onglet. Faisable, mais c'est un chantier, pas un détail.
- **Chaque imprimeur a son format** :
  - Blurb : PDF/X-3:2002, **CMYK**, texte en noir 100 %, couverture en PDF séparé, 0,125 pouce de fond
    perdu, pages simples, polices incorporées [V]. Un navigateur ne produit pas de CMYK.
  - Saal Digital : gabarits InDesign, sRGB, chaque double page exportée comme une page, couverture
    en un seul PDF avec dos, corps minimal 8 à 12 pt, pas de PDF pour certaines couvertures ;
    « Saal n'est pas responsable des erreurs visibles dans l'aperçu » [V]. Site suisse : dès
    110,50 CHF en 30×21, reliure à plat [V] ; envoi de PDF non confirmé sur la page suisse.
  - CEWE : passe par InDesign et un « Template Generator » [V, site britannique] ; Suisse non vérifié.
  - ifolor, Bookfactory : envoi de PDF **non trouvé** [cherché, rien].
  « Changer d'ifolor » veut donc dire quitter les deux mieux notés du test suisse (CEWE vainqueur,
  ifolor le moins cher) pour une filière de professionnels, et lier l'application aux gabarits d'un
  imprimeur.
- **Entretien** [R] : un outil qui sert une fois par an casse une fois par an (navigateur, modèles
  d'IA, gabarits de l'imprimeur), un an après avoir été écrit en une semaine.

### 1.4 La qualité d'impression d'un PDF maison, et le prix d'un raté

- **Prix** : ifolor Deluxe A4 paysage, 96 pages 132,95 CHF, 108 pages 148,55 CHF, 144 pages
  195,35 CHF (prix de liste ; 175,80 CHF remisé), port dès 5,95 CHF [V]. Test PCtipp, 60 pages sur
  papier photo : de 70,70 CHF (ifolor) à 167,30 CHF (CEWE) [V].
- **Un livre raté** = 100 à 200 CHF et une à deux semaines, multiplié par le nombre d'exemplaires
  (grands-parents) [R].
- **Ce qui rate avec un PDF maison** [R, appuyé sur les exigences lues] : images trop sombres (des
  tests signalent déjà ce défaut avec les logiciels des imprimeurs [S]) ; noir du texte en
  quadrichromie ; texte ou visage dans le pli ; coupe qui mord un visage ; dos de couverture décalé ;
  image sous-définie agrandie. L'éditeur d'un imprimeur contrôle ces points et corrige les images ;
  avec un PDF, la responsabilité est chez celui qui l'a fabriqué.
- Il faut compter **deux à trois livres d'essai** avant de faire confiance au pipeline [R] : 300 à
  500 CHF, soit dix fois le budget d'IA dont on discute.

### 1.5 Les textes par IA

- **Preuve interne** : incident I5, le modèle a décrit « une éclaboussure contre les rochers » pour
  un voilier sur mer calme (`docs/DECISIONS.md` l. 1623) [V]. Dans un livre imprimé, l'erreur est
  définitive.
- **Prénoms** [R] : sans reconnaissance des personnes, le modèle ne sait pas qui est sur la photo. Le
  calendrier dit « Anniversaire de Léa », pas lequel des enfants souffle les bougies.
- **Ton** [R] : les légendes génériques (« Une belle journée en famille ») sont pires que pas de
  légende. La valeur d'un album de famille tient aux mots de la famille : le surnom, la blague, ce
  que l'enfant a dit ce jour-là. Aucun modèle ne les connaît.
- Ce qui tient : titres factuels sans IA (lieu, date, titre du calendrier). Le rapport de conception
  le dit déjà (§ 3.4, point 5).

### 1.6 La vie privée

Lu aujourd'hui sur les pages officielles (à relire avant de les citer) :
- Conservation : entrées et sorties de l'API supprimées **dans les 30 jours** ; exceptions :
  contenu signalé par les classifieurs pour violation de la politique d'usage, **jusqu'à 2 ans**
  (scores jusqu'à 7 ans) ; services à conservation plus longue (Files API) ; accord contraire ;
  obligations légales. Page mise à jour le 1er juillet 2026 [V].
  https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data
- Entraînement : « By default, we will not use your inputs or outputs from our commercial products »
  pour entraîner les modèles ; exceptions : retour explicite (pouce, signalement) ou accord [V].
  https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training
- Conditions commerciales (datées du 17 juin 2025 sur la page lue) : « Anthropic may not train models
  on Customer Content from Services » ; et « Services under these Terms are not for consumer use » [V].
  https://www.anthropic.com/legal/commercial-terms

Ce que cela laisse ouvert :
- **3 000 photos au lieu de quelques-unes** : aujourd'hui les aides sont à la carte ; ici tout part,
  d'office, avec les noms de lieux, les dates, les titres du calendrier et le contexte du projet
  (rapport technique § 4.1).
- **Photos de bain, de plage** [R] : ce sont celles qu'un classifieur de sécurité peut signaler, donc
  celles qui tombent dans l'exception des 2 ans, ou qui provoquent un refus du modèle.
- **Les enfants des autres** (cousins, amis, école) : leurs parents n'ont rien accepté [R].
- **« Pas pour un usage de consommateur »** : un usage familial de l'API est en bordure des
  conditions. Sans conséquence probable, mais à savoir [R].
- Droit suisse : la LPD ne s'applique pas aux traitements faits par une personne physique pour un
  usage exclusivement personnel (art. 2 al. 2 let. a) [S, texte non relu sur Fedlex]. Ce n'est donc
  pas une question de loi mais d'accord dans le couple.
- **Son accord à elle** : c'est la question 10 du rapport de conception. Elle n'a pas été posée.

### 1.7 Le plaisir

- Aucune donnée sur elle : c'est le trou principal du dossier.
- Indices : les familles qui tiennent l'album annuel le font souvent à deux, comme un rituel
  (rapport de marché § 4) ; les critères de choix sont personnels (Ceroni) ; on tient davantage à ce
  qu'on a fait soi-même, à condition de l'avoir terminé (Norton, Mochon, Ariely, 2012) [S, effet
  général, pas d'étude sur les livres photo].
- Automatiser à la fois le choix, la mise en pages et les textes ne lui laisse qu'un rôle :
  relire la version de son année écrite par une machine [R].

### 1.8 Trente francs d'IA

- Tarifs (table de référence du 3 novembre 2026, dollars par million de jetons, entrée / sortie) :
  Haiku 5.5 0,10 / 0,50 ; Sonnet 5.5 2 / 10 ; Opus 5.5 4 / 20 [V]. Traitement différé : moitié prix [V].
- Calcul [R ; la formule des jetons d'image est celle du rapport de conception, non revérifiée] :
  3 000 photos en 1 568 px ≈ 7 millions de jetons d'entrée : 0,70 $ (Haiku), 14 $ (Sonnet), 28 $
  (Opus). En 1 024 px ≈ 3 millions : 0,30 $, 6 $, 12 $. Sortie de 100 jetons par photo : 0,15 $, 3 $,
  6 $, hors réflexion du modèle, que la table du projet ne compte pas (rapport technique § 4.5).
- Donc 30 CHF couvrent un passage complet du meilleur modèle courant. **Le budget n'est pas le
  facteur limitant.** Par rapport au livre (130 à 195 CHF pour 100 à 144 pages), c'est 15 à 25 % :
  raisonnable.
- Mais c'est un signe [R] : on fixe le prix d'une solution avant d'avoir nommé le problème. Les vrais
  coûts sont ailleurs : semaines de développement et livres d'essai.

---

## 2. Défense des options contraires

### A. Garder l'éditeur d'un imprimeur ; n'automatiser que le choix, l'ordre et un fichier de textes

- C'est **ce que l'application sort déjà** : dossier `Album/` numéroté et `textes_album.md` à coller
  (`docs/SPEC_APP.md` l. 1003-1022) [V]. Rien à construire côté impression.
- La mise en pages restante coûte 25 à 55 minutes par an [V], dans un outil qui gère gabarits,
  couverture, dos, alerte de définition, optimisation des images et réclamation.
- La qualité d'impression est celle d'un imprimeur testé : ifolor « rien à redire », le moins cher ;
  CEWE vainqueur ; Bookfactory meilleur rapport qualité-prix [V].
- Si ifolor agace (35 corrections, 55 minutes), changer pour CEWE (15 corrections, 35 minutes) est un
  changement d'imprimeur, pas un développement.
- Faiblesse honnête : copier-coller des textes ; pas de « livre tout fait » à montrer.

### B. Ne rien générer : des cœurs sur le téléphone pendant l'année, l'application range

- Le choix se fait au moment où l'émotion est fraîche, dix secondes à la fois, par la seule personne
  qui connaît les critères. Le problème du goût, des enfants et des photos gênantes disparaît.
- Aucune photo n'est envoyée à personne. Aucun code d'album.
- En novembre, la sélection existe déjà ; il reste 30 à 55 minutes dans l'éditeur.
- À vérifier avant d'y croire [R] : les favoris du téléphone ne sont en général pas écrits dans le
  fichier. Il faut un album « Album 2026 » exporté tel quel, ou des favoris lus dans l'application
  photo du NAS. Dix minutes pour le savoir.
- Faiblesse : ne rattrape pas une année déjà écoulée sans cœurs (le Tri rapide de l'application sert
  à cela, une fois).

### C. Un service de livre automatique, sans application maison

- CEWE : l'application annonce une sélection intelligente et des suggestions de livres [S, fiche de
  l'App Store] ; même imprimeur que le vainqueur du test suisse.
- Journi : 700 photos mises en pages en quelques minutes, gabarits fixes, peu de retouches selon le
  test d'inside digital (2023) ; un lecteur signale des têtes coupées [V, résumé du test].
- Google Photos : livres **non disponibles en Suisse** (pays absent de la liste officielle) [V].
- Coût : le prix d'un livre, une soirée. Si le résultat lui convient à 80 %, le projet d'album est
  terminé, et c'est une bonne fin.

### Laquelle je défendrais

**A, alimentée par B, avec C comme étalon.** A est déjà livrée, B règle la sélection à la source
pour les années à venir, C donne en une semaine la réponse à « un livre automatique lui plaît-il ? »
sans écrire une ligne.

---

## 3. À vérifier avant d'écrire une ligne, par coût

### Une heure, avec elle, sans ordinateur ou presque

1. Les questions du rapport de conception § 1.2, sur des faits : le dernier album, combien de
   soirées, où elle a calé, ce qu'elle aime faire, ce qui est une corvée.
2. « Si 150 photos t'étaient proposées, tu corrigerais ou tu repartirais de zéro ? »
3. « Qui écrit les textes ? Voudrais-tu qu'une machine les écrive ? »
4. « Envoyer les photos des enfants à un service en ligne, y compris celles du bain ? » avec les
   trois faits du § 1.6 sous les yeux.
5. Sortir le dernier album : nombre de photos, de pages, quantité de texte. Demander ce que « jolies
   pages » veut dire, livre en main.
6. **Essai d'accord, 20 minutes** : une sortie de 60 photos ; elle en choisit 10, l'auteur 10, chacun
   de son côté. Compter les communes. C'est le plafond de toute IA.
7. Les cœurs du téléphone : en met-elle ? Survivent-ils à la copie vers l'ordinateur ?

### Une soirée, sans coder

8. **Album d'essai de 26 pages** (minimum ifolor [V]) sur un vrai mois ou un voyage : sélection
   proposée par une IA (les aides existantes de l'application, par l'API, plutôt qu'une conversation
   grand public dont les réglages d'entraînement sont différents), textes proposés, mise en pages
   avec l'assistant d'ifolor ou de CEWE, commande. Chronométrer chaque phase. Noter combien de
   photos elle remplace et combien de textes elle garde.
9. **Le même contenu dans un service automatique** (application CEWE ou Journi), commandé aussi.
   Une semaine plus tard, deux livres en main : lequel préfère-t-elle, et qu'aurait-elle voulu faire
   elle-même ?
10. **Essai de la filière PDF, à la main** : 26 pages composées dans un outil existant (Canva,
    Affinity, même PowerPoint), exportées en PDF, commandées chez un imprimeur qui accepte les PDF.
    Si ce livre, fait par un humain avec un vrai outil, n'est pas au moins aussi beau que celui
    d'ifolor, l'idée du PDF maison est morte pour 50 à 110 CHF au lieu de plusieurs semaines.

### Un week-end, code jetable hors du dépôt

11. **Test rétrospectif** : la famille a des albums passés, donc une vérité terrain. Un script fait
    proposer par le modèle N photos sur l'année d'un album existant, et l'on compte combien des
    photos réellement imprimées sont retrouvées, chapitre par chapitre, enfant par enfant si l'on
    sait les distinguer. C'est la mesure la moins chère et la plus honnête de toute l'idée.
12. Coût réel en jetons sur 200 vraies photos (réflexion comprise).
13. Le regroupement sur une vraie année : nombre de dossiers, part de petits dossiers, photos HEIC.

---

## 4. Mon compromis

### Périmètre

« **L'application propose, l'imprimeur met en pages.** »

1. Ranger l'année sans rien demander (le pilote automatique des rapports technique et conception),
   regroupement durci. C'est le préalable, pas l'album.
2. **Sélection proposée, par chapitre, à confirmer** : les cœurs (téléphone ou Tri rapide) passent
   toujours ; l'IA complète jusqu'à la cible de pages ; elle confirme ou échange chapitre par
   chapitre, avec les voisines écartées visibles à côté. La règle d'or 3 tient : ce sont des
   propositions qu'elle valide.
3. **Textes** : titres de chapitres factuels (lieu, date, calendrier), sans IA. Légendes : les
   siennes. L'IA n'écrit que sur demande, un texte à la fois, jamais imprimé sans relecture.
4. **Sortie** : `Album/` numéroté et `textes_album.md` (déjà là), plus un **chemin de fer** en basse
   définition (quelle photo sur quelle double page) pour voir le livre avant d'ouvrir l'éditeur.
   Ce n'est pas un fichier d'impression.
5. **Mise en pages et impression** : l'assistant d'ifolor ou de CEWE.

Pas dans le périmètre : éditeur intégré, PDF d'impression, légendes automatiques, changement
d'imprimeur imposé par le code.

Durée : un week-end pour le test rétrospectif (§ 3, point 11), puis une semaine au plus. Le PDF
maison ne revient sur la table que si l'essai manuel (point 10) est aussi beau qu'ifolor **et** si
elle dit que la mise en pages dans l'éditeur est sa corvée.

### Critères d'arrêt

- Elle dit qu'elle aime choisir : pas de sélection proposée ; on garde le Tri rapide et les piles.
- Essai d'accord entre époux sous 50 % : ne pas attendre mieux d'une IA ; la sélection reste à elle.
- Test rétrospectif : moins de la moitié de ses photos imprimées retrouvées, ou un chapitre entier
  manqué, ou un enfant nettement sous-représenté : abandon de la sélection par IA.
- Elle met plus de 30 minutes à corriger une proposition de 150 photos, ou repart de zéro : abandon.
- Elle refuse l'envoi des photos des enfants : aucune IA sur les images ; on s'en tient aux cœurs et
  aux mesures locales.
- Livres d'essai : elle préfère le livre du service automatique, ou ne voit pas de différence :
  on prend le service, on arrête le développement de l'album.
- Temps d'attention total, de la carte mémoire au livre commandé, pas au moins deux fois plus court
  que pour son dernier album : arrêt.
- Un seul texte faux qui serait parti à l'impression pendant l'essai : plus de texte par IA.
- Si l'album 2026 réel n'est pas fait avec l'outil fin janvier, gel du chantier.

---

## 5. Sources

- Test PCtipp, sept fournisseurs suisses (durées, prix, corrections) : https://www.pctipp.ch/themen/praxis/ideale-fotobuch
- ifolor, Deluxe A4 paysage, 144 pages (prix, paliers, port) : https://www.ifolor.ch/en/photo-books/photo-book-deluxe/a4/landscape/high-gloss/144-pages
- Blurb, PDF to Book (exigences) : https://blurb.co.uk/pdf-to-book
- Saal Digital, fichiers InDesign (exigences) : https://www.saal-digital.com/service/professional-zone/create-your-files-in-indesign ; site suisse : https://www.saal-digital.ch/fotobuch/
- CEWE, PDF vers livre : https://www.cewe.co.uk/pdf2book.html ; https://cewe.co.uk/pdf-to-photobook.html
- CEWE, application (sélection intelligente) : https://apps.apple.com/de/app/cewe-fotowelt-fotobuch-mehr/id583713833
- Journi, test : https://www.inside-digital.de/tests/unglaublich-clever-dank-ki-journi-das-schnellste-fotobuch-der-welt-im-test/amp
- Google Photos, pays des livres photo : https://support.google.com/photos/answer/9079710
- Anthropic, conservation : https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data
- Anthropic, entraînement : https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training
- Anthropic, conditions commerciales : https://www.anthropic.com/legal/commercial-terms
- Wang et coll., importance des images par évènement (CUFED) : https://arxiv.org/abs/1707.05911
- Ceroni et coll., ICMR 2015 : https://doi.org/10.1145/2671188.2749372 ; diapositives : https://api.sambuz.com/doc/personal-photo-management-and-preservation-ppt-presentation-816093
- « Image Selection in Photo Albums » (non lu sur l'original) : https://www.researchgate.net/publication/325705232_Image_Selection_in_Photo_Albums
- Norton, Mochon, Ariely, « The IKEA effect » (2012) : https://dash.harvard.edu/bitstream/handle/1/12136084/norton%20mochon%20ariely%20third%20round[1].pdf
- Dépôt : `docs/DECISIONS.md` (D3, D18, D102, I5), `docs/SPEC_APP.md` (P5, l. 1003-1022), `docs/ux/DEMANDES.md` (29.10), `app/package.json`, `CLAUDE.md` (règle d'or 3).

## 6. Ce que je n'ai pas pu établir

- Les précisions chiffrées de la méthode de Ceroni et l'accord entre humains de « Image Selection in
  Photo Albums » : PDF illisibles ici, page d'origine refusée.
- Aucun test indépendant de la justesse du choix des livres automatiques.
- Envoi de PDF chez ifolor et Bookfactory : rien trouvé, ce qui ne prouve pas l'absence. Offre PDF
  de CEWE et de Saal en Suisse : non confirmée.
- Prix d'un livre de 100 pages chez Blurb et Saal, port vers la Suisse : non lus.
- Disponibilité et prix de Journi et Popsa en Suisse : non trouvés.
- Ce qu'elle pense : personne ne le sait encore.
