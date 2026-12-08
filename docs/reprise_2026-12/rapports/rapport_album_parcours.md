# L'album : un livre proposé, retouché, puis imprimé

Rapport du concepteur de produit. Le code du dépôt n'a pas été lu. Lus : `rapport_conception.md` et
`rapport_parcours.md` (même dossier). Recherches sur Internet faites le 8 décembre 2026, sans aucune donnée
personnelle. Ce qui n'a pas pu être confirmé par une source est marqué **non vérifié** ; ce qui vient de ma
mémoire est marqué **de mémoire**.

## En bref

- Tous les services grand public font la même promesse : « un brouillon en quelques secondes, puis vous
  corrigez ». Les tests disent tous la même chose : ça marche **quand les photos ont été choisies avant**.
  Aucun ne prend les 3 000 photos d'une année pour en sortir 200 en chapitres. C'est exactement là que les
  30 CHF doivent aller.
- Ce qu'elle doit voir en premier, c'est **le livre**, couverture comprise, qu'on feuillette. Pas une liste de
  photos à décider, pas un tableau de bord.
- Trois gestes suffisent à 90 % des retouches : **remplacer par une voisine**, **allonger ou raccourcir un
  chapitre**, **retirer**. Tout ce qu'elle touche est à elle : une nouvelle proposition n'y revient jamais.
- Le texte : peu, court, factuel. L'IA propose les titres et **pose des questions** ; les phrases qui comptent
  sont les siennes. Pas de légende partout.
- **ifolor n'importe pas de PDF** (vérifié sur ifolor.ch). « Générer, modifier, envoyer » suppose donc soit un
  imprimeur qui accepte un PDF (Saal Digital, CEWE « PDF to Book », Blurb, peut-être Bookfactory), soit un
  contournement (une image par page). À trancher **avant** de dessiner les pages, parce que le format, les
  marges et le nombre de pages dépendent de l'imprimeur.
- Avant de construire l'écran de retouche : **un essai à rebours sur l'album de l'an dernier** (la proposition
  retrouve-t-elle ce qu'elle avait choisi ?) puis un album 2026 entier montré en PDF. Trois à cinq jours de
  travail, et l'on sait si la sélection tient.
- Deux règles du projet changent et doivent être décidées explicitement par l'auteur : la **règle d'or 5**
  (« IA à la carte ») devient « IA par défaut, consentie une fois, plafonnée » ; « pas de sélection
  automatique » devient « sélection proposée, qu'elle valide ». La règle d'or 3 (l'humain décide) reste
  entière : rien n'est commandé ni écarté sans elle.

---

## 1. Ce que font les meilleurs

### 1.1 Tableau

| Service | Comment le livre est proposé | Ce qu'on retouche | Durée annoncée | Ce qu'en disent tests et utilisateurs |
|---|---|---|---|---|
| **Google Photos** | Onglet « Livres suggérés » : l'application compose seule des livres (voyage, enfants) à partir de ce qu'elle juge bon [1] | Réordonner, ajouter, retirer ; mise en page très simple (**non vérifié** en 2026) | Aucune | « Les choix sont en général corrects » [1], article ancien. Aucun test de 2026 trouvé. Disponibilité en Suisse **non vérifiée** [2] |
| **Apple Photos + Motif** | Choix automatique des meilleures photos (netteté, visages, doublons écartés), « Autoflow » chronologique qui choisit les gabarits et cadre les visages [3] | Photos par page, double page pleine, texte | « Un livre en une minute environ » (9to5Mac, 2018) [3] | Logiciel « aux choix limités, peu de place pour la créativité », impression moyenne (Tom's Guide) [3] ; bloc de texte impossible à redimensionner, deux plantages (Apple World Today, 2019) [4]. Mac seulement |
| **Popsa** | Choisit le gabarit, recadre, regroupe les photos semblables, choisit les couleurs ; titres et légendes proposés à partir des lieux et des noms [5][6] | Échanger, ajouter, changer de gabarit, recadrer | « Un livre en 5 minutes » (publicité de la fiche App Store) [5] | Facile, mais options de mise en page limitées, textes limités en caractères, placement automatique contesté, pages et photos difficiles à réordonner (Trustpilot) [5] ; « facile mais limité » (Digital Camera World) [6] |
| **Journi** | Jusqu'à 1 200 photos, brouillon « en quelques secondes » : frise chronologique, collages, cartes de voyage. **Pas de légendes écrites par l'IA** [7] | Échanger, changer la grille, cartes, textes à écrire soi-même | 30 à 34 secondes pour le brouillon ; « 5 minutes » pour le livre (éditeur) [7][8] | Test inside-digital (700 photos) : ordre juste, aucune tête coupée, « on ne veut presque rien changer » ; mais « possibilités de mise en page limitées », on ne redimensionne pas une photo, et « dès qu'on retouche, les 30 secondes deviennent des minutes ». Conseil du testeur : **choisir les photos avant** [8]. Un lecteur signale des têtes coupées [8]. Die Rheinpfalz : désigner d'avance ses favorites pour les pleines pages [9] |
| **Mixbook** (Studio, Auto-Create, légendes, « Story Mode » 2026) | Quelques questions (occasion, style, **quantité de texte, y compris aucun**), envoi des photos, puis des livres « prêts à imprimer ». « Les grands moments reçoivent une double page, les autres photos sont regroupées » [10][11] | Tout, dans Mixbook Studio : photos, gabarits, légendes, couleurs, couverture | « 3,5 fois plus vite », « délai de commande divisé par deux » (communiqué), « 7 fois plus vite » (site) : **chiffres de l'éditeur** [10][11] | Outils IA précédents jugés « amusants, intuitifs, vrai gain de temps » (Tom's Guide) [12]. Story Mode : **carré seulement, anglais seulement** [10][11] ; aucun test indépendant trouvé. Constat de l'éditeur : devant leurs photos, « les gens se figent » [10] |
| **CEWE** | Assistant et remplissage automatique ; avec les photos dans son nuage, l'IA propose l'ampleur, le format, le style pour un thème ou un lieu, garde la meilleure des photos semblables, écarte les floues [9] | Tout, dans le logiciel complet | Aucune | PCtipp : 157 photos placées, 17 à reprendre (11 %), visages bien reconnus, « à contrôler absolument après » [13] ; vainqueur des tests suisses [14] ; « pénible sans l'assistant » (trusted.de) [13] |
| **Canva** | Modèles et outils de dessin ; pas de choix automatique des photos (**non vérifié**) [15] | Tout, à la main | Aucune | « Pas un fournisseur de livres photo classique », mais imprime et livre [15] |
| **PastBook** | « En un clic » : choisit les photos et met en pages seul [16] | Peu : l'application ne permet guère que de créer et prévisualiser, le reste dans le navigateur [16] | « 1 clic » | Simple ; éditeur pauvre ; plaintes sur le service client [16] |
| **Chatbooks** | Séries automatiques (un petit livre toutes les N photos) : **de mémoire, non vérifié** | Peu | Aucune | « Abordable, simple, rapide » ; rouges trop saturés (Tom's Guide) [16] |
| **Once Upon** | Double page par double page : on choisit quelques photos, la mise en page se fait seule ; légendes ; livre partagé à plusieurs [16] | Peu | Aucune | Carré, deux tailles ; « pour ceux qui ne veulent pas de contrôle créatif » ; partage simple (TechRadar) [16] |
| **ifolor** (actuel) | Assistant (baguette magique) : remplit un modèle avec les photos **déjà choisies** [17] | Tout, dans ifolor Designer | Aucune | Aucune IA annoncée. **« Il n'est pas possible d'importer des fichiers PDF dans les livres photo »** [18]. Deluxe de 26 à 180 pages dès 19,55 CHF ; Premium sur papier photo, à plat [18] |
| **Bookfactory** (Suisse) | Livre « généré automatiquement », modifiable ensuite [19] | Éditeur en ligne | Aucune | « PDF-to-Book » cité dans l'aide, détails **non vérifiés** [19] |

Sources numérotées en fin de rapport.

### 1.2 Ce qu'il faut en retenir

1. **La promesse « en secondes » ne tient que sur des photos déjà choisies.** Les testeurs de Journi et de CEWE
   le disent en toutes lettres [8][13], heise aussi (« pour un livre personnel, choisir et placer soi-même »)
   [20]. Le plafond de Journi est de 1 200 photos. **Personne ne part de l'année entière.**
2. **Le brouillon est toujours suivi d'un contrôle.** 11 % de photos à reprendre chez CEWE [13]. Le brouillon
   n'est pas le produit : la retouche l'est. Or c'est là que tous sont faibles : gabarits figés, photos qu'on
   ne redimensionne pas, pages qu'on ne déplace pas.
3. **La seule idée de rythme vue : « les grands moments en double page, le reste regroupé »** (Mixbook). C'est
   la bonne ; les autres remplissent des grilles.
4. **Le texte est une option, jusqu'à zéro** (Mixbook demande « combien de texte ? » ; Journi n'en écrit pas).
   Personne ne tire les faits d'un agenda familial.
5. **Aucun n'explique un choix ni ne montre, par chapitre, ce qui a été laissé de côté** (non vu dans aucune
   description ; **non vérifié** application par application).
6. **Aucun test indépendant ne mesure la qualité de la sélection.** Les chiffres de gain de temps sont ceux
   des éditeurs.

### 1.3 Où imprimer, puisque « on peut changer d'ifolor »

| Voie | Comment | Pour | Contre |
|---|---|---|---|
| **PDF vers un imprimeur qui l'accepte** | L'application écrit `Album 2026.pdf` (pages) et `Couverture.pdf` ; elle les dépose sur le site de l'imprimeur | Ce qu'elle a relu est ce qui s'imprime ; aucune ressaisie | Changer d'imprimeur ; gabarit propre à chaque format |
| Saal Digital | Dépôt de PDF, gabarits fournis, couverture en un seul PDF [21] ; reliure à plat de série [22] | Papier photo, à plat | Livraison en Suisse **non vérifiée** ; jugé cher [13] |
| CEWE « PDF to Book » | Un PDF exporté selon leurs réglages, déposé en ligne ; papier numérique ou papier photo à plat [23] | Présent en Suisse, vainqueur des tests [14] | Pensé pour InDesign ; offre sur cewe.ch **non vérifiée** |
| Blurb « PDF to Book » | Calculateur de dimensions, PDF/X-3, 2 Go au plus [24] | Fait pour cela | Livraison et délais en Suisse **non vérifiés** |
| Bookfactory | « PDF-to-Book » cité [19] | Suisse | **Non vérifié** |
| **Contournement ifolor** | Une image JPEG par page (texte compris), posée pleine page dans ifolor Designer, ou versée par son assistant | Garde ifolor et sa qualité d'image | 60 à 100 glisser-déposer, ou un assistant dont on ne sait pas s'il respecte l'ordre des fichiers (**non vérifié**) ; texte imprimé comme une image |

Recommandation : **choisir l'imprimeur avant de dessiner les pages** et commander un petit livre d'essai
(26 pages) fait à partir d'un PDF. C'est le seul moyen de connaître la coupe réelle, la profondeur du pli et
le rendu des couleurs. Aucune dépendance réseau nouvelle : c'est elle qui dépose le fichier sur le site.

---

## 2. Le parcours proposé

Point de départ : les photos de l'année sont rangées en événements (les « moments » du premier rapport).
Les mots de l'interface sont en gras entre guillemets.

### Écran 0 : « Préparer l'album » (une fois, deux minutes)

Une phrase et trois réglages, déjà remplis d'après l'album de l'an dernier s'il est connu :

- **Taille** : « comme l'an dernier (72 pages) », plus court, plus long.
- **Pour qui** : nous · aussi pour les grands-parents (change le poids des photos où ils figurent).
- **Texte** : presque rien · des titres · des titres et quelques légendes.

Un seul consentement, non financier d'abord : « Des versions réduites de vos photos sont envoyées à
l'assistant (Claude, Anthropic) pour préparer l'album. » Puis le plafond : « Au plus 30 CHF pour cet album.
Estimation : 18 CHF. » Un bouton : **« Préparer l'album 2026 »**.

L'analyse dure (3 000 images à envoyer). Deux façons honnêtes de le dire :

- « Prêt dans environ 30 minutes, gardez cette page ouverte », avec les chapitres qui apparaissent un à un ;
- ou « Prêt demain matin, vous pouvez fermer » : traitement différé (moitié prix), dont le résultat se
  récupère à la réouverture. C'est mon choix par défaut. Faisabilité depuis le navigateur à faire confirmer
  par l'agent technique.

### Écran 1 : « Votre album 2026 » (ce qu'elle voit en premier)

**La couverture, en grand, et une flèche pour feuilleter.** Rien d'autre au premier regard qu'une phrase :

> 72 pages · 214 photos choisies parmi 3 142 · 14 chapitres. 8 endroits où votre avis compte.

Deux vues, un seul bascule :

- **« Feuilleter »** : la double page en grand, comme le livre ouvert. Flèches gauche et droite.
- **« Tout le livre »** : toutes les doubles pages en petit, rangées par chapitre (le « chemin de fer » des
  maquettistes). On y voit le rythme d'un coup d'œil, on y déplace une double page ou un chapitre.

Comment le livre est composé :

- **Longueur cible** : celle de son dernier album. À défaut, 60 à 80 pages et 180 à 240 photos (ifolor
  Deluxe va de 26 à 180 pages [18]). À caler sur ses albums réels (section 4).
- **Chapitres** : un par événement qui compte (voyage, fête, sortie marquante), dans l'ordre de l'année. Les
  petits événements d'un même mois partagent une double page. Entre eux, **quatre intermèdes « Au fil des
  jours »** (un par saison) pour les photos ordinaires : c'est ce qui manque le plus aux albums faits par une
  machine (section 4).
- **Rythme** : chaque double page a **une photo forte** (au moins la moitié de la surface) et de zéro à cinq
  photos d'appui. Chaque chapitre s'ouvre sur une pleine page. Jamais deux doubles pages de suite avec la même
  disposition. Un voyage reçoit 6 à 10 pages, un anniversaire 2 à 4, une sortie 1 à 2.
- **Couverture** : trois propositions (une photo de famille, un paysage de l'année, une mosaïque de douze
  mois), titre « 2026 » et rien d'autre par défaut.
- **Style** : fond blanc, marges généreuses, une seule police, pas d'ornements. Deux autres habillages au
  plus (crème, noir). « Joli » vient du rythme et des photos, pas du décor.

Les « 8 endroits où votre avis compte » sont la revue par exception : deux photos que la machine ne départage
pas, un chapitre trop maigre, un événement de l'agenda sans photo, un enfant moins présent. Un clic mène au
premier, une flèche au suivant. Elle peut les ignorer.

### Écran 2 : une double page (la retouche)

Un clic sur une photo ouvre, sous la double page, **le bandeau des voisines** : les autres photos du même
instant d'abord, puis du même événement, de la plus proche à la plus différente.

| Geste | Comment | Ce que fait l'application |
|---|---|---|
| **Remplacer** | Clic sur une voisine | Échange sur place ; le cadrage suit le visage |
| **Retirer** | Touche Suppr ou « Retirer » | La page se recompose ; la photo ne reviendra plus d'elle-même |
| **Mettre en grand** | « En grand » (cycle : photo forte, pleine page, double page) | Les autres se replacent ; s'il n'y a plus la place, propose « ajouter une page » |
| **Ajouter** | Glisser une voisine sur la page, ou « + » | Choisit la disposition |
| **Autre disposition** | Bouton unique, cycle de trois ou quatre arrangements | Mêmes photos, autre mise en place |
| **Recadrer** | Double clic | Zone sûre et pli affichés |
| **Garder à coup sûr** | Cœur | Verrouille la photo (elle survit à toute nouvelle proposition) |
| **Écrire** | Clic sous une photo | Légende ; rien n'apparaît si elle n'écrit rien |

Tout s'annule (Ctrl+Z), y compris après fermeture.

### Écran 3 : « Chapitres » (le sommaire)

La liste des chapitres, une ligne chacun : vignette, titre, dates, et **un curseur à crans « 2 · 4 · 6 · 8
pages »**. En haut, le même curseur pour le livre entier : **« Plus court ←→ Plus long »** (48 · 72 · 96).

- Le curseur est **immédiat et stable** : pour chaque chapitre, les photos sont classées une fois pour toutes
  et emboîtées. Allonger ajoute sans rien enlever ; raccourcir enlève les dernières ajoutées, jamais une
  photo qu'elle a choisie.
- **Retirer un événement** : une case à décocher ; il reste dans la liste, grisé, et se remet d'un clic.
- **Réunir** deux chapitres, **renommer**, **déplacer**.
- Chaque ligne dit « 9 photos sur 84 · voir les autres ».

### Ce que deviennent ses choix quand elle redemande une proposition

Une règle, écrite telle quelle dans l'interface : **« Ce que vous avez touché ne change plus. »**

- Est « touché » : une photo ajoutée, remplacée, agrandie ou marquée d'un cœur ; une photo retirée (elle ne
  revient pas) ; un texte modifié ; la longueur d'un chapitre ; l'ordre des pages. Un petit cadenas le montre
  au survol, pas en permanence.
- Une nouvelle proposition a **une portée choisie** : « cette double page », « ce chapitre », « tout le
  livre ».
- Elle s'affiche **à côté de l'ancienne** : « garder la nouvelle » ou « revenir ». Jamais d'écrasement.
- Les versions gardent un nom et une date (« Proposition du 8 décembre », « Ma version du 10 »). On y
  revient d'un clic.

### Écran 4 : « Les textes »

Tous les textes du livre dans une colonne, la page en vignette à côté : titre, introduction, titres de
chapitres, légendes. C'est l'écran pour écrire vite et pour relire d'un trait.

**Ce que l'IA propose, et d'où viennent les faits.**

| Texte | Proposé par défaut | Source des faits | Longueur |
|---|---|---|---|
| Titre de chapitre | Oui | Agenda, sinon fête, sinon lieu | 5 mots au plus |
| Ligne de date et de lieu | Oui, sans IA | Dates des photos, noms de lieux | « 12–26 juillet · Toscane » |
| Introduction | Non : une question à la place | Ses réponses | 60 mots au plus |
| Légende | Rare : une double page sur cinq au plus | Agenda, lieux, prénoms qu'elle a donnés | 12 mots au plus |

**Contre les légendes fausses** :

- Tout nom propre d'un texte doit venir d'une liste de faits connus (agenda, lieux, prénoms saisis). Le
  programme le vérifie mot par mot ; une phrase qui contient un nom inconnu n'est pas affichée. Jamais d'âge,
  de lien de parenté ni de prénom devinés.
- Ce que l'IA « voit » (gâteau, neige) ne sert qu'à choisir entre des faits déjà connus, pas à en inventer.
- L'IA ne reconnaît pas les personnes. Les prénoms viennent d'un regroupement des visages fait sur
  l'ordinateur, qu'elle nomme une fois (à faire confirmer par l'agent technique).

**Contre les légendes mièvres** :

- Le ton est **le sien** : les textes de ses albums précédents servent d'exemples. À défaut, elle choisit une
  fois entre trois versions d'un même titre (sobre, tendre, drôle).
- Pas d'émotion prêtée, pas d'adjectif de carte postale. Liste de mots interdits : inoubliable, magique,
  précieux, bonheur, souvenirs gravés, moments de partage.
- Une légende qui ne dit rien de plus que la photo n'est pas proposée.

**Faut-il des légendes partout ? Non.** Une légende sur chaque photo fait un catalogue, et c'est là que
naissent les erreurs. Par défaut : le titre et la ligne de date à l'ouverture du chapitre, et c'est tout.

**Le meilleur emploi de l'IA pour le texte : poser des questions.** Une dizaine, tirées de l'année
(« Qu'est-ce que Léa disait tout le temps cet été ? », « Que s'est-il passé juste avant cette photo ? »).
Elle répond en une ligne, ou passe. Sa réponse, corrigée de ses fautes seulement, devient la légende. Ce
sont ces phrases-là que la famille relira dans dix ans.

### Écran 5 : « Hors de l'album » (la confiance)

**Pourquoi cette photo ?** Sur demande seulement : un lien « Pourquoi ? » dans le bandeau d'une photo donne
une ligne : « La plus nette des six de cet instant ; les deux enfants regardent. » Rien n'est affiché en
permanence.

**Pourquoi pas celle-là ?** L'écran « Hors de l'album » range par chapitre ce qui n'a pas été retenu, avec
une raison courte en étiquette : « presque la même qu'une photo retenue », « floue », « chapitre déjà
plein ». Les meilleures écartées en premier. Un clic sur « Ajouter » et l'application la place.

**L'équilibre**, une ligne en haut de l'écran « Chapitres », trois repères :

- par enfant : « Léa 61 · Tom 58 · ensemble 34 » ;
- par mois : douze petits bâtons ;
- « à la maison 22 % · en sortie 78 % ».

Un clic sur un repère montre où ajouter. Pas de couleur d'alerte : c'est une information, pas une dette.

**La photo « qui manque »**, quatre chemins, du plus fréquent au plus rare :

1. depuis la page où elle la cherche : « voir toutes les photos de ce jour » ;
2. par date : une bande de l'année, on clique sur un jour ;
3. par personne ou par lieu ;
4. « des photos comme celle-ci », à partir d'une photo proche.

Toute photo ajoutée ainsi est verrouillée et enseigne quelque chose : en fin de séance, « vous avez ajouté
11 photos, dont 7 du quotidien : en proposer davantage ? ».

### Écran 6 : « Relecture avant impression » (le bon à tirer)

Le livre dans son rendu final, et une liste courte. Deux niveaux, comme chez les imprimeurs sérieux [25] :
**ce qui bloque** et **ce qui mérite un regard**.

| Contrôle | Niveau | Comment |
|---|---|---|
| Photo trop peu définie pour sa taille imprimée | Bloque sous 150 points par pouce, signale sous 200 (seuils à caler sur l'imprimeur) | Calcul |
| Page vide, texte qui déborde, nombre de pages refusé par l'imprimeur | Bloque | Calcul |
| **Visage sur le pli** (ou à moins de 10 mm ; davantage si le livre n'est pas à plat et qu'il est épais [25]) | Signale | Visages détectés, position du pli |
| Visage coupé par le bord ou par le recadrage | Signale | Idem |
| **Texte trop près du bord** (moins de 10 mm de la coupe) ou dans le fond perdu | Signale | Calcul |
| La même photo deux fois, ou deux photos presque identiques sur une double page | Signale | Ressemblance |
| **Prénom mal écrit** : « Lea » alors que la liste dit « Léa » ; prénom inconnu | Signale | Liste des prénoms |
| Date ou lieu d'une légende qui contredit la photo | Signale | Dates et lieux des photos |
| Photo très sombre (l'impression fonce) | Signale, propose d'éclaircir | Calcul |
| Recadrage qui retire plus du quart de l'image | Signale | Calcul |
| Fautes, espaces avant « ? » et « : », guillemets, apostrophes | Signale | IA, sur le texte |
| **Relecture d'ensemble des pages rendues** : tête coupée, voisinage malheureux, légende qui ne correspond pas à l'image | Signale | IA, sur l'image de chaque double page |

Puis trois gestes humains, que l'outil organise :

1. **Relire tous les textes d'un trait** (écran 4, mode lecture) : 14 titres et 20 légendes, deux minutes.
2. **Feuilleter une dernière fois en plein écran**, sans outils.
3. **Un second regard** : une épreuve PDF marquée « épreuve », à envoyer à son mari.

Et une phrase de conseil : « Laissez reposer une nuit » [25]. La première commande est d'un seul exemplaire ;
les exemplaires des grands-parents viennent après.

### Écran 7 : « Commander »

- Un bouton : **« Créer les fichiers pour l'imprimeur »**. Ils sont écrits dans le dossier de sortie.
- Trois lignes illustrées : ouvrir le site, déposer les deux fichiers, choisir « 72 pages, couverture rigide ».
- Le format, le papier et le nombre de pages à choisir sont rappelés tels que le site les nomme.
- « J'ai commandé » fige cette version (« Album 2026, commandé le 14 décembre ») : on pourra la réimprimer
  telle quelle. Une version figée ne se modifie plus ; on en fait une copie.

### Reprendre en plusieurs séances

- Tout est enregistré au fil de l'eau. À la réouverture, **la double page où elle s'était arrêtée**, avec une
  ligne : « Vous en étiez à l'été, page 34. »
- Un **marque-page**, pas un compteur de dette : dans « Tout le livre », les chapitres déjà feuilletés ont
  une coche discrète. Aucun « 8 sur 14 à faire ».
- L'unité naturelle d'une séance est **un chapitre** (cinq à dix minutes). Le livre est commandable à tout
  moment : ce qu'elle n'a pas regardé reste la proposition.

### À deux

Sans serveur, pas de travail simultané. Trois niveaux, du plus simple au plus riche :

1. **L'épreuve PDF** envoyée à l'autre, qui répond de vive voix.
2. **Le mode « Avis »** sur le même ordinateur : la seconde personne feuillette et pose seulement des
   pastilles (« j'adore », « à changer », un mot). Elle ne modifie rien. La première retrouve les pastilles
   dans ses « endroits où votre avis compte ».
3. **Les cœurs de l'autre** : ses photos préférées de l'année, importées comme des cœurs d'une autre couleur.

Je commencerais par le niveau 1 et ne ferais le niveau 2 que si elle le demande.

---

## 3. Où mettre l'effort d'IA

### 3.1 Là où elle le ressentira

| Rang | Emploi | Pourquoi elle le ressent |
|---|---|---|
| 1 | **Choisir, dans chaque moment, les photos qui se complètent** (pas les « meilleures » une à une : un plan large, un portrait, un détail, chacun des enfants) | C'est le travail qui lui prend des soirées. C'est aussi ce que les services gratuits font mal : ils notent la netteté et les sourires |
| 2 | **Regarder les 3 000 photos pour de bon**, dans le contexte de leur moment | Sans cela, pas de « photo forte », pas de quotidien, pas d'humour repéré |
| 3 | **Composer les doubles pages en regardant les images ensemble** (couleurs, sens des regards, plan large contre gros plan) | La différence entre une grille remplie et une page « jolie » |
| 4 | **Relire les pages rendues comme un correcteur** | Évite l'erreur qu'on découvre à la livraison |
| 5 | **Trois livres différents pour la même année** (chronique, « les enfants d'abord », « les grands moments ») | Choisir entre trois livres est plus facile que juger un seul |
| 6 | **Titres et questions** | Peu coûteux, très visible |

### 3.2 Là où elle ne sert à rien

- **Floues, copies, rafales évidentes** : des mesures locales suffisent ; l'IA ne départage que les cas serrés.
- **Dates, lieux, ordre** : des faits, pas des jugements.
- **Légendes sur chaque photo** : plus de risque que de valeur.
- **Embellir ou retoucher les photos** : une photo de famille modifiée par une machine est une photo fausse.
- **Décors, fonds, ornements générés** : le contraire de « jolies pages ».
- **Un assistant à qui parler** : elle veut un livre, pas une conversation.
- **Reconnaître qui est qui** : l'IA ne le fait pas ; cela se fait sur l'ordinateur.

### 3.3 Avec 30 CHF, ce que personne ne fait à 0 CHF

Prix lus le 8 décembre 2026 (table du guide de l'API, datée du 3 novembre 2026, cohérente avec la page lue
pour le premier rapport) : Claude Opus 5.5, 4 et 20 dollars par million de jetons en entrée et en sortie ;
Claude Sonnet 5.5, 2 et 10 ; Claude Haiku 5.5, 0,10 et 0,50 ; Claude Fable 5.2, 8 et 40. Traitement différé :
moitié prix. Une image coûte (largeur ÷ 28) × (hauteur ÷ 28) jetons, arrondis au-dessus. **Ce sont des
estimations à ± 50 % : à mesurer sur 50 vraies photos avant de promettre un chiffre.** La réflexion du
modèle est comptée dans la sortie.

| Passe | Quoi | Modèle | Volume estimé | Coût différé |
|---|---|---|---|---|
| 1. Tout regarder | Les 3 000 photos, par lots de 10 d'un même moment, en 672×504 : ce qu'on voit, qui regarde, défauts, rôle (plan large, portrait, détail, action) | Sonnet 5.5 | 1,5 M en entrée, 0,55 M en sortie | ≈ 4,3 $ (≈ 8,5 $ avec Opus 5.5) |
| 2. Choisir par moment | 800 candidates en 1008×756, comparées entre elles : la photo forte, le jeu complémentaire, les voisines de rechange, la raison en une ligne | Opus 5.5 | 0,9 M et 0,23 M | ≈ 4,1 $ |
| 3. Composer | Chapitres, longueur, rythme, paires de photos, couverture ; **trois livres** | Opus 5.5 (ou Fable 5.2) | 3 × (0,15 M et 0,04 M) | ≈ 2,1 $ (≈ 4,2 $) |
| 4. Textes | Titres, questions, quelques légendes | Opus 5.5 | 0,1 M et 0,03 M | ≈ 1 $ (immédiat) |
| 5. Relire les pages rendues | 40 doubles pages en image, deux fois | Opus 5.5 | 2 × (0,1 M et 0,03 M) | ≈ 2 $ (immédiat) |
| Réserve | Une quarantaine de nouvelles propositions à sa demande | Opus 5.5 | | ≈ 6 $ |
| **Total** | | | | **≈ 20 $** ; **≈ 26 $** avec les modèles les plus forts partout |

Soit 16 à 23 CHF au cours approximatif de 0,80 à 0,90 CHF pour un dollar (**à vérifier**). Sans le
traitement différé, les mêmes passes coûtent environ 30 $ (plan recommandé : au ras du plafond, sans marge
pour l'erreur d'estimation) et environ 43 $ avec les modèles les plus forts partout (hors plafond). **Le
différé est donc ce qui laisse de la marge**, et il permet de fermer la page pendant l'analyse.

Ce que cela achète et que les services gratuits ne font pas :

1. **Un regard sur chaque photo, avec le contexte de son moment**, par un modèle du plus haut niveau. Les
   services notent chaque image seule, avec des critères techniques (netteté, visages) [3][9].
2. **Un choix comparatif et expliqué** : pas « les 200 meilleures notes », mais « de ce goûter, ces quatre-là
   parce qu'elles se complètent ».
3. **L'agenda de la famille comme source des chapitres et des titres.** Aucun produit ne l'a.
4. **Des pages composées en regardant les photos ensemble**, puis **relues une fois rendues**.
5. **Trois livres au choix**, et des nouvelles propositions à volonté dans la réserve.
6. **L'année entière en entrée** (3 000 photos), là où le plus généreux s'arrête à 1 200 [7].

### 3.4 Ce que cela change dans les règles du projet (à décider par l'auteur)

- **Règle d'or 5** (« IA à la carte », coût avant chaque lancement) : remplacée par « IA par défaut,
  consentie une fois, coût estimé une fois avant l'analyse, plafond respecté, tout en cache ». L'esprit
  (transparence, plafond, cache) reste ; le « à la carte » disparaît. Cette règle est classée intouchable :
  il faut une décision explicite.
- **« Pas de sélection automatique »** : devient « sélection proposée ». La **règle d'or 3** reste : rien
  n'est commandé sans elle, et une photo hors de l'album n'est écartée de rien d'autre.
- **Règle d'or 6** : chaque réponse de l'IA (liste de photos, disposition, texte) est validée avant usage ;
  une réponse invalide laisse la proposition précédente en place.
- **Règle d'or 8** : nouvelles consignes à calibrer sur de vraies photos ; l'essai à rebours (section 5) est
  cette calibration.
- Un mode **sans IA** reste : elle met des cœurs, l'application met en pages (variante C).

---

## 4. Ce qui fait qu'un album a de la valeur

### 4.1 Ce que disent les études et les utilisateurs

- **On garde une photo pour ce qu'elle signifie, pas pour sa qualité** (Petrelli, Bowen et Whittaker, sur les
  photos souvenirs à la maison) [26]. Une photo floue du grand-père vaut plus qu'un beau paysage. Conséquence :
  la netteté ne doit jamais décider seule.
- **Le travail sur les photos se fait surtout en vue de les montrer**, et la recherche compte moins que le
  feuilletage (Kirk, Sellen et coll., « Understanding Photowork », 2006) [27]. Conséquence : le bon écran
  est un livre qu'on feuillette, pas un moteur de recherche.
- **Les photos numériques d'il y a plus d'un an se retrouvent mal** : dans une étude sur des familles, près
  de quatre recherches sur dix échouaient (Whittaker, Bergman et Clough, 2010 ; **de mémoire**). L'album est
  ce qui reste accessible.
- **On sous-estime le plaisir de retrouver l'ordinaire** : des moments banals consignés aujourd'hui sont
  jugés bien plus intéressants quelques mois plus tard qu'on ne l'avait prévu (Zhang, Kim, Brooks, Gino et
  Norton, 2014 ; **de mémoire**). Conséquence : les intermèdes « Au fil des jours » ne sont pas du
  remplissage.
- **L'album de famille montre la famille réunie** et il est le plus souvent tenu par la mère (Rose, *Doing
  Family Photography*, 2010 ; Chalfen, 1987 ; **de mémoire**). Conséquence : les photos de groupe, et celles
  où elle figure elle-même, comptent double ; celle qui photographie est la grande absente des albums.
- **Ce qu'on a fait soi-même, on y tient davantage** (effet IKEA : Norton, Mochon et Ariely, 2012 ; **de
  mémoire**). Conséquence : un livre commandé sans y toucher risque de ne pas être « le sien ». Il faut
  qu'elle y mette la main, au moins par ses mots et quelques choix.
- **Les photos servent d'appui au souvenir raconté** (Broekhuijsen, van den Hoven et Markopoulos, 2017) [28].
  Une légende qui dit ce qui ne se voit pas (qui a dit quoi, ce qui s'est passé avant) vaut plus qu'une
  légende qui décrit l'image.
- **Équilibre entre les enfants** : je n'ai pas trouvé d'étude ; c'est une préoccupation que les parents
  expriment souvent (**non vérifié**). À lui demander, pas à supposer.
- **Humour** : pas d'étude trouvée non plus (**non vérifié**). Les grimaces et les photos ratées mais drôles
  sont précisément ce qu'un tri sur la qualité écarte.

### 4.2 Questions à lui poser avant de figer la proposition

Sur des faits, avec ses albums sur la table.

**En les feuilletant ensemble (on compte, on ne demande pas)** : nombre de pages ; photos par page ; part des
pleines pages ; présence de titres et de légendes, leur longueur, qui les a écrits ; ordre (chronologique,
par thème) ; fonds et décors ; part des photos à la maison ; nombre de photos par enfant et de photos où elle
figure.

**Puis** :

1. Lequel de tes albums préfères-tu, et pourquoi celui-là ?
2. Montre-moi une page dont tu es contente. Et une que tu referais.
3. Y a-t-il une photo que tu as regretté de ne pas avoir mise ? Laquelle ?
4. Qui regarde ces albums, et quand pour la dernière fois ? Quelle page les enfants ouvrent-ils ?
5. Le dernier album : combien de soirées ? Qu'est-ce qui a pris le plus de temps : choisir, placer, écrire,
   te battre avec le logiciel ?
6. Dans tout cela, qu'est-ce que tu aimes faire ? *On ne lui retire pas ce qu'elle aime.*
7. Comptes-tu les photos de chaque enfant ? Que fais-tu quand l'un en a moins ?
8. Mets-tu des photos de tous les jours (le petit-déjeuner, le désordre, un dessin) ? Des phrases des
   enfants ?
9. Comment choisis-tu la couverture ?
10. Pour qui d'autre l'album est-il imprimé ? Le même pour les grands-parents ?
11. Y a-t-il une date à tenir (Noël) ?
12. As-tu déjà essayé l'assistant d'ifolor ou un livre automatique ? Qu'en as-tu pensé ?
13. Si l'on te montrait un album déjà fait, préférerais-tu le corriger, ou choisir toi-même et nous laisser
    la mise en page ?
14. Tes photos préférées de l'année, tu les marques quelque part (favoris du téléphone, envoi à la famille) ?

---

## 5. La version minimale, et ce qu'on mesure

But : lui montrer, sur ses vraies photos, **un album proposé en entier**, avant de construire l'écran de
retouche.

### 5.1 Étape A : l'essai à rebours (sans elle, deux jours)

Faire tourner la proposition sur **les photos de 2025** et la comparer à **l'album 2025 qu'elle a fait**.
C'est la mesure la moins chère qui soit : aucune minute de son temps, et une vérité de terrain.

- Il faut la liste des photos de l'album 2025 : fichier de projet ifolor s'il est lisible (**non vérifié**),
  sinon photographier les pages et retrouver les photos par ressemblance, sinon un pointage à la main par
  événement (une heure).
- Mesures : part de ses photos présentes dans la proposition, **à l'identique ou par une voisine du même
  instant** ; part de ses événements présents ; longueur de chaque chapitre, proposée contre réelle.
- Elle sert aussi à régler les consignes (règle d'or 8) et à mesurer le coût réel.

### 5.2 Étape B : l'album 2026 en PDF (trois jours)

Ce qu'il faut, et rien de plus :

- les événements déjà rangés (acquis) ;
- les passes 1 à 3 de la section 3.3, lancées en une nuit ;
- **six dispositions fixes** de double page (pleine page ; une forte et deux ; une forte et quatre ; grille
  de six ; deux moitiés ; ouverture de chapitre avec titre) ;
- un PDF du livre entier, et un second PDF, **« Hors de l'album »**, une planche par chapitre ;
- titres de chapitres seulement, pas de légendes ;
- aucune interface : elle feuillette le PDF sur l'écran ou imprimé, un crayon à la main. Celui qui observe
  note et ne défend rien.

Si l'étape B est concluante, la première interface ne contient que **trois gestes** : remplacer par une
voisine, retirer, longueur d'un chapitre. Puis un PDF pour l'imprimeur d'essai.

### 5.3 Mesures et seuils

| Mesure | Bon signe | Mauvais signe |
|---|---|---|
| **Essai à rebours** : ses photos de 2025 retrouvées (à l'identique ou par une voisine) | 60 % ou plus | Moins de 40 % : la sélection n'est pas prête |
| Essai à rebours : ses événements présents | 90 % ou plus | Un grand événement absent |
| **Part des photos proposées qu'elle garde** | 70 % ou plus | Moins de 50 % : elle repart de zéro |
| Photos « qui manquent » qu'elle ajoute | 15 % ou moins du livre | Plus de 30 % |
| Doubles pages dont elle change la disposition | 20 % ou moins | Plus de 40 % : le rythme ne lui convient pas |
| Chapitres dont elle change la longueur | Un sur quatre au plus | La plupart |
| Titres gardés tels quels | 70 % ou plus | Un seul titre faux |
| **Temps de retouche** jusqu'à « je le commanderais » | Moins de 90 minutes, et surtout moins du quart de ses soirées habituelles | Plus de la moitié de son temps habituel |
| Équilibre entre les enfants, avant et après ses retouches | Écart inchangé | Elle rééquilibre à la main |
| Coût et durée réels de l'analyse | Moins de 25 CHF, une nuit | Plafond dépassé |

**La réaction**, notée mot pour mot :

- sa première phrase, et sur quelle page ;
- les pages où elle s'arrête, sourit, fronce les sourcils ;
- « Tu le commanderais tel quel pour les grands-parents ? » (de 0 à 10) ;
- « C'est ton album ? » (l'appropriation) ;
- « Si on te retirait cette proposition et que tu devais repartir de zéro, tu serais très déçue, un peu, pas
  du tout ? »

**Grille de décision** : elle corrige et commande, variante A ; elle veut tout revoir chapitre par chapitre,
variante B ; elle dit « laisse-moi choisir », variante C ; elle hausse les épaules, on s'arrête là et l'on a
dépensé une semaine, pas trois mois.

---

## 6. Trois variantes à départager avec elle

| | A. « Le livre d'un bloc » | B. « Chapitre par chapitre » | C. « Vos cœurs, nos pages » |
|---|---|---|---|
| **Ce qu'elle voit d'abord** | La couverture, puis le livre fini à feuilleter | Le sommaire, puis le premier chapitre : ses pages et, à côté, les photos laissées de côté | Les moments de l'année, les meilleures photos devant, un cœur à poser |
| **Ce qu'elle fait** | Corrige ce qui la gêne | Arrange et approuve un chapitre à la fois | Choisit ; l'application met en pages, propose les textes, relit |
| **Ce que fait l'IA** | Tout, jusqu'aux pages | Tout, mais présenté par morceaux | Réduit 3 000 photos à 500 candidates, puis met en pages ses choix |
| **Temps pour elle (hypothèse)** | 45 à 90 minutes | 14 chapitres de 5 à 10 minutes : 1 h 30 à 2 h 30, en plusieurs soirs | 1 h 30 à 3 h, dont l'essentiel à choisir |
| **Convient à** | Celle qui veut en finir, préfère réagir que créer, fait confiance | Celle qui aime revivre l'année, travaille par petites séances, veut garder la main | Celle pour qui choisir est le plaisir et la mise en page la corvée ; celle qui met déjà des favoris sur son téléphone |
| **Risque** | « Ce n'est pas mon album » ; si la sélection tombe à côté, tout est à refaire ; 72 pages à relire d'un coup | Quatorze approbations : on retombe dans les étapes | Le temps de choix reste ; c'est le moins « automatique » des trois |
| **Parade** | Ses mots (questions), trois livres au choix, « Hors de l'album » toujours à un clic | Le livre est commandable à tout moment, aucun chapitre n'est obligatoire | Les candidates d'abord, les rafales empilées, les cœurs du téléphone repris |
| **Coût d'IA** | Plein (≈ 20 $) | Plein | Réduit (≈ 6 à 10 $), ou nul en mode sans IA |

**Ma recommandation** : construire A, avec le sommaire de B comme moyen de s'y déplacer et les cœurs de C qui
l'emportent toujours sur la proposition. Les trois partagent le même moteur (classement emboîté des photos
par chapitre, dispositions, verrouillage de ses choix) ; seule l'entrée change. Mais ne pas le décider à sa
place : lui montrer les trois sur **deux chapitres réels** chacune, en maquette, et regarder laquelle elle
ouvre en premier.

---

## 7. Avocat du diable contre cette proposition

1. **Le goût.** Si moins de la moitié des photos proposées lui plaisent, tout le reste est inutile. D'où
   l'essai à rebours avant toute interface.
2. **L'appropriation.** Un livre fait par une machine peut être jugé « bien » et ne pas être aimé. Les
   questions et les cœurs sont là pour cela ; à vérifier par « c'est ton album ? ».
3. **Un moteur de mise en pages est un vrai chantier** (fonds perdus, pli, polices, profils d'imprimeur,
   PDF conforme). ifolor Designer le fait déjà. Si elle aime mettre en pages, la variante C réduite à
   « exporter ses cœurs dans l'ordre » suffit et coûte dix fois moins.
4. **L'imprimeur.** Quitter ifolor, c'est quitter une qualité connue. Un livre d'essai est indispensable.
5. **L'envoi des photos des enfants.** Trois mille photos de famille partent chez un service en ligne. Elle
   peut dire non ; le mode sans IA doit rester honorable.
6. **Les chiffres de coût sont des estimations**, et le différé dépend d'une faisabilité technique non
   vérifiée ici.
7. **Les seuils de mesure sont les miens**, pas des normes. Ils servent à décider d'avance ce qui serait un
   échec, pour ne pas se raconter d'histoire après.

---

## Sources

1. Android Central, livres suggérés de Google Photos : https://www.androidcentral.com/google-photos-now-suggests-pictures-add-your-photo-books
2. Google, impression en Europe (2022) : https://blog.google/company-news/inside-google/around-the-globe/google-europe/new-ways-to-print-your-memories-with-google-photos-in-europe-and-canada/ ; 9to5Google (2018) : https://9to5google.com/2018/11/28/google-photos-photo-books-more-countries/
3. Motif, fiche App Store : https://apps.apple.com/app/id1404636482 ; Tom's Guide : https://www.tomsguide.com/us/motif-photo-book,review-5874.html ; 9to5Mac (2018) : https://9to5mac.com/2018/12/11/motif/
4. Apple World Today, essai de Motif : https://appleworld.today/motif-offers-a-fast-with-a-couple-of-exceptions-way-to-create-photo-books-in-macos-photos
5. Popsa, fiche App Store : https://apps.apple.com/ch/app/popsa/id936799728?l=en ; avis Trustpilot : https://uk.trustpilot.com/review/popsa.com?page=3
6. Popsa, légendes : https://popsa.com/perspectives/photo-book-captions-ai-tips/ ; Digital Camera World : https://www.digitalcameraworld.com/uk/reviews/popsa-photo-book-review ; Tom's Guide : https://www.tomsguide.com/au/cameras-photography/popsa-photo-book-review (résumé de recherche, article non lu en entier)
7. Journi AI : https://www.journiapp.com/e/wijai/
8. inside-digital, essai de Journi : https://www.inside-digital.de/tests/unglaublich-clever-dank-ki-journi-das-schnellste-fotobuch-der-welt-im-test
9. Die Rheinpfalz, « Flotte Fotobücher in wenigen Minuten » : https://www.rheinpfalz.de/wirtschaft_artikel,-flotte-fotob%C3%BCcher-in-wenigen-minuten-_arid,5173706.html
10. ProVideo Coalition, Mixbook Story Mode : https://www.provideocoalition.com/mixbook-launches-story-mode-an-ai-tool-to-make-photobooks-much-more-efficient/ ; PetaPixel (non lu, accès refusé) : https://petapixel.com/2026/06/11/mixbook-story-mode-lets-you-describe-how-you-want-a-photo-book-to-look/
11. Mixbook, page Story Mode : https://www.mixbook.com/try-story-mode
12. Tom's Guide, essai de Mixbook : https://www.tomsguide.com/reviews/mixbook (résumé de recherche, article non lu en entier)
13. PCtipp, essais d'assistants : https://pctipp.ch/themen/praxis/ideale-fotobuch ; https://www.pctipp.ch/themen/praxis/fotos-in-edlem-rahmen-pctipp-testet-schweizer-fotobuchanbieter ; trusted.de : https://trusted.de/cewe-fotobuch ; https://trusted.de/fotobuecher
14. PCtipp, CEWE vainqueur : https://www.pctipp.ch/themen/tests/fuer-edle-momente
15. GIGA, livres photo avec IA : https://www.giga.de/tech/fotobuch-mit-ki-erstellen-das-sind-eure-moeglichkeiten--01K80FHE76A133S549D1RFNJJG
16. PastBook : https://apps.apple.com/us/app/id1524251801 ; https://bestreviews.net/pastbook-reviews/ ; Chatbooks (Tom's Guide) : https://www.tomsguide.com/cameras-photography/chatbooks-photo-book-review ; Once Upon (TechRadar) : https://www.techradar.com/cameras/photography/once-upon-photo-book-review (résumés de recherche, articles non lus en entier)
17. ifolor Designer, assistant : https://www.ifolor.ch/en/inspire/ifolor-designer-windows
18. ifolor, livres photo et questions fréquentes : https://www.ifolor.ch/en/photo-books
19. Bookfactory, aide : https://bookfactory-faq.gorgias.help/en-GB/articles/fotobuecher-242688
20. heise, comparatif : https://www.heise.de/download/specials/Die-besten-Fotobuch-Anbieter-im-Vergleich-6130953
21. Saal Digital, espace professionnel : https://www.saal-digital.com/photo-book/professional-zone ; https://saal-digital.com/service/professional-zone/create-your-files-in-indesign
22. Macwelt, reliures : https://www.macwelt.de/article/944821/fotobuch-fotobuecher-der-luxusklasse-fuer-hochzeit-und-feste.html
23. CEWE PDF to Book (site britannique) : https://www.cewe.co.uk/pdf2book.html ; https://cewe.co.uk/pdf-to-book-user-guide.html
24. Blurb PDF to Book : https://blurb.co.uk/pdf-to-book
25. Erreurs avant commande : Mixbook https://www.mixbook.com/inspiration/photo-book-mistakes ; Shutterfly https://www.shutterfly.com/ideas/common-photo-book-mistakes/ ; Milk Books (bloquant et à vérifier) https://support.milkbooks.com/knowledge/design-studio-errors ; ProLab (« dormir dessus ») https://prolab.helpkit.so/design--editing-help/7NLx2KPdNGGEV6vqCjvyM4/pre-order-quality-checklist-how-to-make-sure-your-photo-book-prints-perfectly/7WnU7ZYhmT1M3CfuRTKLMm
26. Petrelli, Bowen, Whittaker, photos souvenirs à la maison (résumé de recherche) : https://core.ac.uk/download/19965959.pdf
27. Kirk, Sellen, Rother, Wood, « Understanding Photowork », CHI 2006 : https://www.microsoft.com/en-us/research/wp-content/uploads/2006/04/paper_chi06_photowork.pdf (résumé de recherche ; le PDF n'a pas pu être lu)
28. Broekhuijsen, van den Hoven, Markopoulos, « From PhotoWork to PhotoUse » : https://opus.cloud1.lib.uts.edu.au/bitstream/10453/82721/4/%5bAuthor%20copy%5d%20-%20From%20PhotoWork%20to%20PhotoUse%20%5bBIT%5d.pdf
29. Tarifs et coût des images : guide de l'API Claude (table datée du 3 novembre 2026) ; page officielle à relire avant tout engagement : https://platform.claude.com/docs/en/about-claude/pricing ; vision : https://platform.claude.com/docs/en/build-with-claude/vision

De mémoire, à vérifier avant de les citer : Whittaker, Bergman, Clough, « Easy on that trigger dad » (2010) ;
Zhang, Kim, Brooks, Gino, Norton, « A "present" for the future » (2014) ; Norton, Mochon, Ariely, « The IKEA
effect » (2012) ; Rose, *Doing Family Photography* (2010) ; Chalfen, *Snapshot Versions of Life* (1987).
