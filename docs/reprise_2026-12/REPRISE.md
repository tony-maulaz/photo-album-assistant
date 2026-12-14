# Reprise de zéro (décembre 2026) : où on en est

À lire en premier pour reprendre le travail sur un autre ordinateur, par une
personne ou par une nouvelle session de Claude Code (qui n'aura ni la mémoire
ni le dossier temporaire de la session du 8 décembre 2026).

Dans l'application, seul le tri automatique a changé (section 4 ter) ; les
trois écrans de la section 4 ne sont pas codés. Le reste de cette branche est
de la documentation : ce fichier, les rapports d'analyse (`rapports/`), des
scripts d'essai (`scripts/`) et les demandes du jour dans
`docs/ux/DEMANDES.md`.

## 0. Mode de travail pendant la reprise

Décision de l'auteur du 09.12.2026 : **« on est toujours en mode reprise de
zéro, sans contrôle des chartes et autres règlements que l'on avait posés »**.

Tant qu'il n'a pas dit que la reprise est finie, les idées, les maquettes et
les propositions ne sont pas vérifiées contre `docs/ux/CHARTE.md`, le
glossaire, l'inventaire des fonctions, `docs/DECISIONS.md`,
`docs/SPEC_APP.md` ni la méthode à agents de `CLAUDE.md`. Quand la forme du
nouvel outil sera choisie, ce sont ces documents qui seront récrits d'après
lui, et non l'inverse.

Deux protections restent, parce qu'elles protègent les photos : le dossier
d'origine n'est jamais modifié, et rien n'est supprimé.

La section 7 et les « points de vigilance » écrits dans les lignes de
`docs/ux/DEMANDES.md` sont donc gardés pour mémoire, pas comme des
conditions.

## 1. Le point de départ

L'utilisatrice visée a vu l'application en treize étapes et n'est pas
convaincue du gain de temps. L'auteur a demandé une analyse reprise de zéro,
sans s'appuyer sur la documentation de décision.

Quatre regards indépendants (parcours réel sur 231 photos d'essai, lecture du
code, étude des outils existants, conception faite sans voir le dépôt)
concluent la même chose :

- **Le moteur de tri est bon**, et rapide (une vingtaine de secondes).
- **L'application rend ce temps sous forme de vérifications** : 14 actions
  obligatoires avant le premier fichier écrit, environ 95 petites décisions
  pour 231 photos, des dossiers qui n'existent sur le disque qu'au dernier
  écran, derrière la sélection et l'album.
- **Ces validations ne protègent de rien** : la source n'est jamais modifiée
  et rien n'est supprimé, tout est déjà réversible.
- **Le tri découpe trop** : sur une année simulée de 3 125 photos, 218
  dossiers dont 48 % de moins de 5 photos (hypothèses de l'agent, pas de
  vraies photos). Trois étapes servent à réparer cela à la main.
- **L'effort est allé à l'apparence** : depuis le 27 octobre, presque tous les
  commits portent sur la charte et la place des boutons ; le regroupement n'a
  plus bougé depuis le 26.

Détail : `rapports/rapport_parcours.md`, `rapport_technique.md`,
`rapport_marche.md`, `rapport_conception.md`.

## 2. Ce que l'auteur a dit le 8 décembre 2026

Dans l'ordre ; la dernière formulation fait foi.

- **Budget IA** : jusqu'à 30 CHF de jetons « si on peut vraiment optimiser le
  boulot et la qualité » (unité non précisée ; compris comme : par album).
- **Imprimeur** : « on peut changer d'ifolor ».
- **But de l'album** : le générer, le modifier, ajouter du texte, puis
  l'envoyer à imprimer, relié, avec de jolies pages. Imprimeur acceptant un
  PDF, couverture cartonnée ; un fond mis dans le PDF doit couvrir toute la
  page à l'impression.
- **Flux souhaité** : trier très vite par sortie (dossiers vacances, etc.),
  éliminer doublons, rafales et floues, choisir les meilleures pour l'album
  « avec peut-être même une présélection », puis un outil pour faire l'album.
- **Mise en pages** : elle voudrait un outil qui **propose déjà des mises en
  pages, qu'elle n'a plus qu'à finaliser**. Idée : pendant la sélection,
  marquer une photo « en grand » ou « en petit » pour diriger la mise en
  pages.
- **Sa méthode actuelle** : elle n'utilise jamais la mise en pages automatique
  d'ifolor, qu'elle juge nulle. Elle copie tout le dossier de l'année,
  **supprime dans la copie ce qu'elle ne veut pas, dossier par dossier**, puis
  place à la main ce qui reste. Sa sélection est soustractive. Pour 2025, elle
  a pioché directement depuis ifolor : il n'existe pas de dossier témoin.
- **`BESTOF`** n'est pas la sélection de l'album : il sert plus tard, pour
  retrouver une belle photo de l'année.
- **Direction retenue** : « un outil qui permet de nettoyer les moches,
  choisir les bestof, sélectionner pour l'album et faire l'album ».
- **Photos de test** : le dossier de l'année 2026, pas encore trié, est sur
  l'autre ordinateur.

## 3. La référence de style : l'album 2024

Observé sur 19 photos de doubles pages (prises de biais : ce sont des
constats, pas des mesures). Les photos elles-mêmes ne sont pas dans le dépôt.

- **Livre** : A4 paysage, couverture rigide imprimée (photo pleine page et
  titre), reliure collée.
- **Fond** : noir sur toutes les pages ; chaque photo cernée d'un filet blanc
  fin.
- **Texte** : police d'allure manuscrite ; titres en turquoise au format
  « Lieu, date » ou « Événement à Lieu, date » ; légendes en blanc,
  personnelles et drôles (prénoms, anecdotes, une flèche posée sur une photo).
- **Ordre** : chronologique, par sortie ; des pages de mois ou de saison
  réunissent le quotidien et listent ce qui s'est passé.
- **Densité** : de 1 à environ 8 photos par page, 8 à 9 par double page en
  moyenne sur ce qui a été compté. La sélection vise donc plusieurs centaines
  de photos.
- **Dispositions** : des grilles régulières (2×2, 2×4 de portraits, une grande
  et une bande de petits carrés, une grande photo seule), mais aussi du
  **placement libre** : photo pleine page à bords perdus servant de fond avec
  de petites photos posées dessus, photos inclinées, chevauchements, panorama
  à cheval sur le pli, affiche scannée.

Conséquences : un brouillon d'album doit reprendre ce style par défaut ;
l'outil de finalisation doit permettre déplacement libre, rotation,
superposition et photo en fond de page, pas seulement des gabarits ; les
légendes restent les siennes. Les titres « Lieu, date » et les listes des
pages de mois peuvent être pré-remplis (lieu, date, calendrier).

## 4. L'outil proposé : trois écrans

Proposition en cours, **pas encore validée par l'auteur**. Une maquette
cliquable est dans `maquette/maquette.html` : un seul fichier, à ouvrir par
double-clic dans Chrome ou Edge (photos de démonstration libres, aucun nom
réel ; 220 photos et 26 sorties inventées, pas la densité d'une vraie année).
Elle n'est pas encore passée par les agents de revue d'interface du projet.

C'est la **sixième version**. Elle ajoute à la cinquième : une photo glissée
de la liste reste là où on la lâche, sans recomposition de la page (un lot
se pose en éventail, « Mettre sur cette page » en cascade au centre) ; la
couverture à plat (derrière, dos, devant) en tête de la frise, avec le titre
et le texte du dos à taper, la largeur du dos calculée d'après le nombre de
pages (formule d'exemple), quatre dispositions et trois avertissements.
Défauts connus de la sixième : la page que quitte une photo se recompose
encore toute seule ; à 36 pages le dos fait 6,5 mm et son texte est
illisible à l'écran ; une photo qui court sur toute la couverture peut
mettre un visage sur le dos sans que rien le signale ; le sens du texte du
dos (de bas en haut) est à confirmer avec l'imprimeur.

Description de la cinquième version, qui intègre les réactions listées plus
bas.
Par rapport à la quatrième, l'écran « L'album » est refondu : choix du format
(paysage ou portrait) avant le brouillon, deux barres au lieu de trois,
panneau « Photos » large et réglable (cette sortie ou toutes les photos,
sélection multiple, « Mettre sur cette page »), gestes réels sur les photos
(déplacer, changer la taille, incliner, échanger, passer devant ou derrière,
mettre en fond, retirer), affichage d'une ou deux pages, « Changer la
disposition » en grandes vignettes, cadre de marge ambre affiché seulement
quand on travaille un texte, Annuler et Refaire. Seulement dessinés :
« Texte », « Flèche », « Fond », « Page », le recadrage et l'impression.
Défauts connus : sur l'écran du choix de format, l'aperçu « Paysage »
déborde de sa carte ; à 1280×580 le panneau « Photos » passe par-dessus la
page en vue deux pages ; une photo déplacée laisse sa place vide ; les
variantes de disposition en portrait ne sont contrôlées que par la
géométrie.

Description de la quatrième version, pour mémoire. Par
rapport au paragraphe suivant, elle ajoute, réellement utilisables : « Créer
les dossiers » avec son aperçu de l'arborescence, le renommage d'une sortie
(nom sur le disque et noms des fichiers qui suivent), sur « L'album » la
liste des photos à gauche, l'icône d'avertissements et « Préparer
l'impression » en haut, la page « Impression » (profil d'imprimeur, zones
sûres réglables qui redessinent le cadre) et les « Propositions » en six à
huit vignettes. Les profils d'imprimeur y portent des valeurs d'exemple.
Défauts connus de cette version : à 1280×580, la barre d'outils d'une photo
sélectionnée recouvre le haut de la page ; les vignettes des propositions
sont petites dans une colonne de 200 px ; certaines propositions se
ressemblent (miroirs) ; le renommage n'est pas annulable.

Ce qui y marche réellement : la navigation entre les trois écrans ; sur
« Votre année », la carte du voyage qui liste ses sorties et la page des
mises de côté de l'année ; sur « Une sortie », le clic qui fait entrer ou
sortir une photo de l'album avec les compteurs, les piles de rafales (choisir
une autre photo, comparer), l'onglet « Mises de côté » groupé par raison avec
repêchage, les tailles, le coup de cœur, « garder ensemble », les noms de
fichiers (infobulle, « Voir en grand », interrupteur « Noms »), l'annulation
et le clavier ; sur « L'album », dix doubles pages composées d'après ces
choix, « Autres idées » (trois dispositions), le cadre de marge avec son
interrupteur, la frise des pages, le plateau et les légendes à taper.
Ce qui est seulement dessiné : renommer, réunir et couper une sortie,
déplacer une photo vers une autre sortie, le réglage du flou, les outils de
finalisation libre (déplacer, incliner, superposer, mettre en fond, recadrer,
texte, flèche) et « Préparer l'impression ».

Réserves de l'agent qui l'a construite : le cadre de marge est net sur le
fond noir mais faible sur une photo pleine page de teinte moyenne, et ses
deux traits près du pli peuvent se confondre avec lui (une bande teintée se
lirait mieux) ; à 1280×580, l'écran d'un voyage ne laisse qu'une rangée de
photos visible à l'arrivée ; les sorties d'un voyage ne se valident pas une à
une ; l'onglet dit « Mises de côté » alors que la bande dit « à mettre de
côté » avant validation.

Réponses reçues le 08.12.2026 après la maquette (« c'est hyper cool ») :

1. **Pas de confirmation** : un seul clic sort une photo de l'album ou l'y
   remet.
2. **Les marques dès le tri** : taille et « ensemble » se posent pendant le
   passage par dossier.
3. **Petites photos, avec un zoom** comme dans la maquette (« Voir en
   grand »).
4. **Un livre déjà composé**, qu'elle corrige.

Demandes nées de la maquette :

- **Une marge affichée tout autour de la page** de l'album, pour montrer
  jusqu'où mettre du texte sans risquer la coupe (zone sûre : 10 mm des
  bords d'après `rapport_fond_perdu.md`, davantage côté pli en reliure
  collée).
- **« C'est où que l'on peut trier doublons, rafales ou floues ? »** : dans
  la maquette, c'est sur « Une sortie » (le « +2 » d'une pile de rafale, et
  la bande « mises de côté » en bas), mais l'auteur ne l'a pas trouvé : cet
  endroit doit être plus visible.

- **Les mises de côté sur un onglet entier**, pas dans une bande qui se
  déplie sur une demi-page : un quatrième onglet « Mises de côté » à côté de
  « Toutes · Pour l'album · Hors album », groupé par raison (floues,
  doublons, ratées), avec le réglage du flou. La bande du bas reste une ligne
  de résumé dont le bouton « Vérifier » ouvre cet onglet. Pour tenir la règle
  d'or 3, les photos sont « à mettre de côté » tant que la sortie n'est pas
  quittée ; une photo repêchée revient « hors album ».
- **Un voyage contient ses sorties** : « un dossier vacances Belgique et
  dedans des répertoires avec les sorties que l'on a faites pendant les
  vacances ». Le moteur le fait déjà (`lib/tri.ts` : un dossier `Voyage_…`
  avec un sous-dossier par étape, deux niveaux au plus) ; à montrer dans les
  écrans. À améliorer : nommer le voyage par pays ou région (« Vacances en
  Belgique ») plutôt que par son lieu principal, et ne plus couper un voyage
  en deux pour un jour sans photo (`rapport_technique.md` § 2).
- **Le nom du fichier de chaque photo** visible pendant le tri, « soit sous
  la photo soit en tooltip » : infobulle au survol, nom dans « Voir en
  grand », et un interrupteur « Noms » pour l'écrire sous les photos.

- **Créer les dossiers** (09.12) : « c'est quand que l'on renomme et crée
  les dossiers ? » La maquette ne le montrait pas. Proposé : un bouton
  « Créer les dossiers » sur « Votre année » dès la fin du tri automatique,
  avec un aperçu, puis une mise à jour à chaque « Sortie suivante ».
  L'écriture actuelle (copies, relançable, ne touche que ce qui a changé)
  suffit : il s'agit de l'avancer au début du parcours.
- **Nom des dossiers** (09.12, décidé) : « on garde le nom en premier »,
  donc le format actuel `Lieu_JJ.MM.AA`.
- **Renommer aussi les fichiers photos** (09.12) : fonction nouvelle. Proposé
  dans la maquette, à confirmer : nom du dossier et numéro dans l'ordre de
  prise de vue (`Lieu_JJ.MM.AA_007.jpg`) ; l'autre possibilité est l'heure à
  la place du numéro. Vérifié dans le code : le bilan suit chaque photo par
  son chemin d'origine, sa taille et sa date, pas par son nom, donc il reste
  valable. À prévoir : une table « nom d'origine → nouveau nom » dans le
  rapport, des numéros fixés une fois et gardés, les dossiers de mises de
  côté et d'autres fichiers laissés avec leurs noms d'origine.

- **Écran « L'album », disposition** (09.12, accepté) :
  - la liste des photos à placer passe **à gauche**, à la place de la
    colonne d'outils (les outils apparaissent dans une barre quand une photo
    est sélectionnée), pour que la double page ne rétrécisse pas ;
  - **plus de barre en bas** : les avertissements deviennent une icône avec
    un compteur en haut à droite, complétée par une marque sur la page
    concernée (frise et élément entouré) et un rappel au moment d'imprimer ;
    « Préparer l'impression » monte en haut à droite ; en bas, seulement la
    frise des pages ;
  - **les marges sont un paramètre**, dans une page « Impression » : un
    profil d'imprimeur qui remplit les valeurs, zones sûres des bords et du
    pli modifiables (plancher vers 5 mm), débord du fond imposé ; à ajuster
    après un premier livre imprimé ;
  - **les propositions de mise en pages en petits visuels** : un bouton
    ouvre six à huit vignettes composées avec ses vraies photos, affichées
    dans la colonne de gauche ; un clic applique la proposition en grand sur
    la page avant de valider. Remplace « Autres idées ».

- **Écran « L'album », seconde passe** (09.12, après un regard neuf sur la
  quatrième version ; accepté, en cours dans la cinquième) :
  - deux barres au lieu de trois (plus de rangée de titre), flèches de pages
    de part et d'autre de la page, Annuler et Refaire, « Préparer
    l'impression » en bouton simple ;
  - **les outils sur la photo elle-même** (décision finale, après avoir
    envisagé un rail à gauche puis l'avoir écarté pour garder la place aux
    photos) : poignées pour déplacer, changer la taille et incliner ; une
    petite icône « Recadrer » au survol ; une mini-barre accrochée à la
    photo sélectionnée (devant ou derrière, mettre en fond, retirer) ;
    « Texte », « Flèche », « Fond » et « Page » dans la barre au-dessus de
    la page ;
  - **des photos plus grandes** dans un panneau à largeur réglable ; on y
    choisit entre **toutes les photos ou une sortie**, on en **sélectionne
    plusieurs** et on les envoie d'un coup sur la page ; deux états
    seulement (sur une page ou non) ; le brouillon place toutes les photos
    choisies ;
  - **le livre peut être en portrait ou en paysage** ; ce choix se fait
    **avant la mise en pages**, et le changer ensuite prévient que la mise
    en pages sera perdue et recommence ; les photos choisies, leurs tailles
    et les textes déjà tapés sont gardés (accepté par l'auteur) ;
  - **affichage d'une ou deux pages** (au moins en paysage) : en « 1 page »,
    c'est la hauteur qui limite, donc le panneau des photos tient à côté
    d'une grande page ;
  - le bouton s'appelle « Changer la disposition » et ses vignettes sont
    plus grandes ; le cadre de marge prend une teinte distincte et ne
    s'affiche que lorsqu'on travaille un texte, ou à la demande.

- **Une photo posée reste où on la pose** (09.12) : glissée de la liste sur
  la page, elle reste à l'endroit du lâcher, sans mise en pages
  automatique ; pour redistribuer la page, elle clique elle-même sur
  « Changer la disposition ». Seule une page neuve et vide reçoit une
  première disposition.
- **La couverture et le texte du dos** (09.12) : à prévoir. Proposé : une
  case « Couverture » en tête de la frise, montrée à plat (derrière, dos,
  devant), le texte du dos pré-rempli et modifiable, la largeur du dos
  calculée d'après le nombre de pages (chez Bookfactory en A4 paysage collé,
  mesuré sur leurs gabarits : 6,0 mm à 28 pages, 8,0 à 60, 10,8 à 100, 14,4
  à 150), des avertissements (texte du dos trop long, dos trop étroit pour
  un texte, dos d'une autre couleur que les plats). La couverture se termine
  en dernier, une fois le nombre de pages arrêté ; voir
  `rapport_fond_perdu.md` § couverture.

Reste à lui demander : les pages de mois avec leur liste d'événements
doivent-elles être proposées par l'application, ou toujours créées par elle ?

`maquette/outils/` permet de la reconstruire (chemins à adapter).

Avant ces écrans, le tri par sorties se fait seul, sans étape.

1. **« Votre année »** : les sorties en cartes, dans l'ordre de l'année, avec
   leur état. Corrections sur place : renommer, réunir, couper. Seules les
   sorties douteuses sont signalées.
2. **« Une sortie »** : nettoyer, choisir les coups de cœur et sélectionner
   pour l'album en **un seul passage par dossier**, dans sa logique
   soustractive.
   - Floues, copies et ratées sont déjà dans une bande repliée « mises de
     côté », avec repêchage en un clic (rien n'est supprimé).
   - Les rafales sont une pile, la meilleure dessus.
   - Les photos que l'application ne mettrait pas dans l'album sont
     estompées ; un clic fait entrer ou sortir une photo.
   - Sur une photo gardée : taille (grande, normale, petite, pré-remplie),
     coup de cœur (copié aussi dans `BESTOF`), « ensemble » (même page).
3. **« L'album »** : un brouillon complet dans le style de la section 3, un
   bouton « Autres idées » par double page, les outils de finalisation libre,
   « ce que vous avez modifié ne bouge plus », une relecture avant impression
   (visage dans le pli, texte trop près du bord, photo trop petite), puis le
   PDF.

Idées notées, non décidées : un choix de style une fois au début (montré sur
un vrai chapitre) ; apprendre son goût au fil des dossiers pour ajuster la
présélection ; une dizaine de questions posées par l'IA dont les réponses
deviennent des noms de dossiers et des légendes ; un rythme mensuel plutôt
qu'annuel ; une édition courte pour les grands-parents.

## 4 bis. Le tri automatique : analyse du 9 décembre

L'auteur a demandé si le tri restait « comme avant » et si l'on pouvait faire
mieux avec tout ce dont on dispose. Deux analyses indépendantes :
`rapports/rapport_tri_conception.md` (conçu sans voir le code, avec l'état de
l'art) et `rapports/rapport_tri_existant.md` (depuis le code, avec un
prototype). **Rien n'est encore changé dans `app/src/lib/tri.ts`.**

Ce sur quoi elles s'accordent :

- **Le tri entièrement automatique est la bonne idée, s'il est prudent** :
  réunir plutôt que couper. Un dossier trop réuni se voit et se coupe sur
  place ; un dossier en trop coûte une ouverture et oblige à retrouver
  l'autre morceau.
- **Pas de petit dossier par défaut** : en dessous de quelques photos, on
  rattache à la sortie voisine ou au quotidien du mois.
- **Les images reçues par messagerie et les captures** sortent du tri (un
  dossier « Reçues » par mois, ou attachées au jour).
- **Tenir compte de l'appareil** : deux téléphones à deux endroits ne doivent
  pas hacher une sortie ; les photos d'un appareil sans GPS se rattachent par
  l'heure.
- **Dire quand il n'est pas sûr**, par une marque sur le dossier, au lieu des
  trois étapes de réparation à la main.
- **L'IA ne fait pas le regroupement** ; elle tranche les cas que les règles
  ne voient pas. Montage conseillé : une fiche par photo par le petit modèle
  avant le tri, puis un grand modèle qui raisonne sur le texte des fiches.
  Environ 2 à 3 CHF par année pour le tri ; cette fiche sert aussi au ménage
  et à la présélection.

Ce qui différait : le calendrier. L'analyse « à blanc » en faisait une
contrainte de découpage ; le prototype ne lui trouve presque aucun effet sur
son année synthétique une fois le reste durci.

**Position de l'auteur (09.12)** : « pour moi le calendrier sert surtout à
donner un nom sur un dossier ». Son exemple : une série de photos à la maison
à une date où le calendrier dit « 16 ans de … » donne un dossier nommé
correctement. Et l'IA peut faire le lien entre le type d'entrée du calendrier
(concert, dîner, anniversaire) et ce qu'on voit sur les photos. Conséquence :
le calendrier ne découpe pas, mais une entrée du jour suffit à sortir une
série de photos prises à la maison du « quotidien » du mois pour en faire un
dossier à son nom ; la fiche par photo (activité visible) sert à confirmer le
rapprochement.

Mesures du prototype, sur une année **synthétique** de 3 604 photos (les
proportions sont des hypothèses de l'agent, les mécanismes sont vérifiés sur
le code réel) :

| | Dossiers | Moins de 5 photos | Fusions et coupes à faire | Accord (F1) |
|---|---|---|---|---|
| Application actuelle | 304 | 150 (49 %) | 354 | 0,81 |
| Trois premières règles | 175 | 27 (15 %) | 181 | 0,87 |
| Toutes les règles | 139 | 1 | 125 | 0,93 |

Les trois premières règles, par ordre de gain : taille minimale d'une sortie,
images sans heure à part, prise en compte de l'appareil. Effort estimé pour
durcir `tri.ts` : 4 à 5 jours ; 3 à 5 de plus pour un seul passage avec un
niveau de confiance par dossier. Seul recul mesuré : sur les 231 photos
d'essai, le prototype fait un peu moins bien (0,94 contre 0,97), ses seuils
n'étant pas calibrés.

**L'outil de mesure sur de vraies années** est dans
`scripts/mesure_tri/mesurer_tri.mjs` (mode d'emploi en tête du fichier). Il
prend une année déjà rangée à la main, fait comme si tout était en vrac,
lance le tri de l'application (et les variantes du prototype `tri_durci.ts`
posé à côté) et compare au rangement réel. Lecture seule, aucun réseau.

```
cd app && nvm use
node ../docs/reprise_2026-12/scripts/mesure_tri/mesurer_tri.mjs \
  "ANNEE_RANGEE" "DOSSIER_DE_RESULTATS" --maison auto
```

Non essayé : HEIC, gros volumes, Windows. L'auteur prévoit de fournir les
années 2024 et 2025 rangées par l'utilisatrice : mesure faite les 10 et 11
décembre, voir la section 4 ter.

## 4 ter. Mesures et essais sur de vraies années (10 et 11 décembre)

Faits sur l'ordinateur qui a les photos. Les dossiers de photos, le
calendrier et les résultats sont hors du dépôt ; aucun nom de personne ni de
lieu privé n'est repris ici. Les seuls dossiers utilisés, à la demande de
l'auteur : l'année 2024 rangée, sa copie pour l'album, 2025 et 2026.

### Ce que sont les dossiers

- **2024** est entièrement rangée à la main : 105 dossiers de premier niveau,
  3 654 photos comparables. **2025 et 2026 sont à moitié rangées** : des
  dossiers déjà faits et nommés, et le reste en vrac à la racine (1 258 photos
  en 2025, 2 378 en 2026). C'est la vraie situation de départ de l'outil.
- **La copie « album » de 2024 n'est pas la sélection de l'album** : 88 % des
  photos y sont (431 retirées sur 3 561), presque toutes les vidéos sont
  enlevées, 93 dossiers sur 108 sont repris tels quels. Les retraits se
  concentrent sur une quinzaine de dossiers trop fournis. La sélection photo
  par photo se fait donc pendant la mise en pages, chez l'imprimeur : **il
  n'existe pas de dossier témoin pour mesurer une présélection**.
- Le dossier des préférées est rangé **par personne** (un sous-dossier par
  membre de la famille) et ne contient que des copies.
- Une copie depuis Windows laisse des fichiers parasites (un
  `:Zone.Identifier` par photo, des `.db`) : l'outil doit les ignorer, sinon
  ils doublent les comptes et entrent dans le bilan.
- Aucun HEIC dans ces trois années ; 97 % des photos de 2026 ont une position.

### Le tri mesuré contre le rangement réel

`mesurer_tri.mjs`, niveau haut (un voyage compte pour un dossier) :

| Année | Dossiers réels | Variante | Dossiers proposés | Moins de 5 photos | Accord (F1) |
|---|---|---|---|---|---|
| 2024 | 105 | actuel | 157 | 59 | 0,90 |
| | | trois règles | 116 | 22 | 0,76 |
| | | toutes | 115 | 19 | 0,75 |
| 2025 (partie rangée) | 61 | actuel | 96 | 37 | 0,91 |
| | | trois règles | 79 | 17 | 0,90 |
| | | toutes | 78 | 14 | 0,90 |
| 2026 (partie rangée) | 12 | actuel | 21 | 10 | 1,00 |
| | | toutes | 15 | 5 | 1,00 |

- **Le tri actuel coupe trop, sur du réel aussi** : une fois et demie le
  nombre de dossiers réels, et la plupart de ses petits dossiers sont des
  morceaux d'une sortie plus grosse (48 sur 59 en 2024, 35 sur 37 en 2025).
  L'utilisatrice, elle, fait peu de petits dossiers (5 à 14 %).
- **La chute du prototype en 2024 est un effet de la mesure.** 963 photos
  (26 %) n'ont aucun EXIF : reçues d'autres personnes, elle les avait déjà
  rangées dans la sortie du jour. La règle « images sans heure à part » les
  renvoie dans un dossier du mois. Sur les seules photos horodatées, le
  prototype fait jeu égal (0,88 contre 0,88) avec trois fois moins de petits
  dossiers (20 au lieu de 61). **Pour noter le tri, mesurer sur les photos
  horodatées.**
- Les étapes d'un voyage restent le point faible (niveau fin : 0,61 sur 2026,
  0,69 avec le prototype complet).
- Le calendrier couvre bien les sorties : en 2024, 63 dossiers réels d'au
  moins 5 photos sur 78 ont un événement qui couvre la moitié de leurs photos.

### Décisions de l'auteur

- **Un dossier qui existe déjà est une sortie faite** : l'outil ne le
  redécoupe pas ; il y reste le ménage et la sélection. **Le tri automatique
  ne s'applique qu'aux photos en vrac.**
- **Une photo en vrac peut rejoindre un dossier existant** (mêmes dates, même
  région) au lieu de créer un dossier à côté.
- **Photos reçues encore en vrac** : placées automatiquement si le jour est
  connu (nom du fichier), proposées avec une marque si seule la date du
  fichier existe, sinon mises dans un tas « à placer » qu'elle dépose par lot
  sur une sortie. Cas rare en pratique : 34 photos sur 1 258 en 2025, aucune
  en 2026.
- **Un lieu où l'on revient souvent se nomme une fois** et donne un dossier
  (répétitions, cours d'un enfant, lieu de travail).
- **Une petite série sans sujet clair est laissée à trier à la main** ; on ne
  devine pas.
- Un week-end sur plusieurs lieux proches reste un seul dossier.

### Essai en conditions réelles : le vrac de 2026

Tri lancé sur les 2 378 photos en vrac (janvier à octobre), dossiers existants
laissés de côté : 145 dossiers avec le tri actuel dont 64 de moins de 5
photos ; **95 avec le prototype, dont 18 petits** (10 voyages, 66 sorties, 16
dossiers « maison », 3 lieux habituels). Environ 130 photos tombaient dans les
dates de dossiers déjà faits, et 90 fichiers en vrac étaient des copies
exactes de fichiers déjà rangés : le rattachement et la recherche de doublons
doivent regarder aussi les dossiers existants.

### Essai de nommage : calendrier, lieu, photos, Internet

Demande de l'auteur : nommer les dossiers d'après le calendrier et une
recherche sur Internet. Fait à la main sur les 95 dossiers, en donnant à
chaque nom ses sources, puis relu par l'auteur dossier par dossier.

- **Résultat** : 88 lignes pour 2 378 photos. Tous les noms proposés ont été
  acceptés, un seul à préciser. Restent à la main 10 petites séries (74
  photos), presque toutes utilitaires.
- **Le calendrier nomme environ deux dossiers sur trois**, à condition de
  choisir la bonne entrée : un jour porte souvent quatre à neuf rendez-vous
  sans rapport. Ce qui tranche : l'heure des photos, le lieu, et ce qu'on voit
  dessus. Une heure de passage notée dans le calendrier tombait au milieu des
  photos.
- **Quand le calendrier est muet, le lieu suffit souvent** : le plus gros
  dossier de l'année (246 photos, trois jours) n'y figure pas.
- **Internet confirme les événements publics** (six sur sept cherchés :
  festival, salon, concerts) et précise ce qu'il y avait à voir ; il ne sait
  rien des événements privés. À garder comme confirmation facultative.
- **Relire la position plus finement** donne le nom d'une station ou d'un
  hameau quand la commune est trop large.
- **Ses dossiers des années passées servent de modèle** : mêmes événements,
  mêmes lieux, même forme de nom (`Evenement_Lieu_JJ.MM.AA`).
- **Quatre lieux habituels nommés une fois rangent 140 photos** sur l'année.
- **Erreurs de découpage relevées (2)**, de la même famille : deux occasions
  différentes le même jour. Un cours l'après-midi et un souper le soir à
  moins de deux kilomètres, réunis en une sortie ; un concert près de la
  maison collé au voyage parti le soir même. L'heure et le calendrier les
  séparent.
- **Environ 70 photos sont utilitaires** (documents, constats, salles vides,
  pièce d'identité). Proposé, non décidé : un tas « documents et constats »
  mis à part d'office.
- Un dossier nommé d'après un fichier de messagerie (`VID-…-WA0011`) : ce
  n'était pas le prototype mais l'application (voir la section 8, corrigé).

**Réserve** : dans cet essai, le choix de l'entrée du calendrier a été fait
par l'assistant en regardant les vignettes, sur une seule année. Cela montre
que ces quatre sources suffisent, pas qu'un appel automatique à l'IA fera
aussi bien, ni ce qu'il coûtera. Il suppose aussi l'envoi de vignettes en
ligne (accord de l'utilisatrice, question 4 de la section 10).

### Prototype corrigé et remesuré (11 décembre)

Trois ajouts dans `tri_durci.ts`, allumés dans la variante « durci » :

- **Départ de voyage** : un saut qui franchit la distance de voyage coupe le
  moment même s'il n'y a qu'une photo d'un côté (le concert du soir n'est
  plus la première étape du voyage).
- **Deux occasions le même jour** : deux groupes de photos à plus de 500 m,
  séparés d'une heure, pris pendant deux événements à l'heure différents du
  calendrier, font deux sorties. Un événement « journée entière » d'un seul
  jour qui les couvre tous les deux l'empêche ; un événement de plusieurs
  jours non (c'est souvent l'agenda d'un autre membre de la famille). Il a
  fallu aussi empêcher la règle « un événement court réunit les sorties » de
  recoller ce que celle-ci sépare.
- Les dossiers dont le nom commence par BESTOF ou Best-Of sont ignorés par
  l'outil de mesure (ce sont des copies ; seul le nom exact l'était).

Et dans `mesurer_tri.mjs`, trois options : `--horodatees` (ne compare que les
photos qui ont une heure), `--vrac` (trie seulement la racine et dit quels
dossiers proposés rejoindraient un dossier déjà fait) et
`--essai-rattachement` (remet une photo sur deux de chaque dossier en vrac et
compte celles qui retrouvent leur dossier).

Mesures, photos horodatées seulement, niveau haut :

| Année | Dossiers réels | Variante | Dossiers proposés | Moins de 5 photos | Accord (F1) |
|---|---|---|---|---|---|
| 2024 | 99 | actuel | 144 | 61 | 0,91 |
| | | durci | 103 | 17 | 0,90 |
| 2025 (partie rangée) | 59 | actuel | 93 | 34 | 0,94 |
| | | durci | 73 | 11 | 0,94 |

Le prototype garde donc l'accord du tri actuel avec trois à quatre fois moins
de petits dossiers. Au niveau fin (étapes des voyages), rien ne bouge : 0,58
contre 0,59 en 2024, 0,85 des deux côtés en 2025.

**Rattachement aux dossiers déjà faits** (règle : la moitié au moins des
photos du dossier proposé sont prises un jour du dossier existant, centres à
30 km au plus ; un dossier de mois ne reçoit que du quotidien) :

| Année | Photos remises en vrac | Retrouvent leur dossier | Vont dans un autre | Restent dans un nouveau dossier |
|---|---|---|---|---|
| 2024 | 1 253 | 85 % | 4 % | 12 % |
| 2025 | 887 | 85 % | 3 % | 12 % |

Les erreurs viennent surtout du tri et non du rattachement : un festival le
lendemain d'un voyage reste collé au voyage, et rejoint donc son dossier.

Sur le vrac de 2026 : 100 dossiers proposés dont 19 petits ; 4 rejoignent un
dossier existant (103 photos) ; les deux erreurs de découpage relevées par
l'auteur sont corrigées.

Limites : les seuils (500 m, une heure, 30 km, la moitié des photos) ne sont
réglés que sur ces trois années d'une seule famille ; la règle des deux
occasions dépend d'un calendrier tenu à l'heure.

### Portage dans l'application (13 décembre)

Les règles du prototype sont dans `decouper()` de `app/src/lib/tri.ts`
(`ReglesTri`, toutes allumées par défaut ; `AUCUNE_REGLE` rend le découpage
d'avant, pour mesurer et pour les tests de la mécanique de base). Ne sont pas
portées : « images sans heure à part » (sans effet utile, voir plus haut) et
la maison trouvée toute seule (l'application la demande).

- `decouper(photos, lieux, options, evts, regles)` reçoit le calendrier ; une
  photo du tri porte le modèle de son appareil ; le résultat a un `journal`
  (combien de fois chaque règle a joué), utile pour dire un jour « ici je ne
  suis pas sûr ».
- Un lieu habituel trouvé par le tri s'appelle `Lieu_habituel_1` (ou
  `Usual_place_1`) en attendant d'être nommé.
- Vérifié photo par photo sur 2024 et 2025 : l'application range exactement
  comme le prototype (mêmes chiffres que le tableau ci-dessus). Dans
  `mesurer_tri.mjs`, « actuel » est désormais l'application avec ses règles et
  « ancien » l'application règles éteintes.
- Tests : dix tests des règles ajoutés (`app/tests/tri.test.ts`) ; les tests
  d'avant portent sur la mécanique de base, règles éteintes. 623 tests
  passent, types et build aussi.
- Essais dans Chromium, avec les photos de référence copiées dans
  `tests/photos_reelles/` : `essai_vrac.mjs` (323 vérifications) et
  `essai_application.mjs` (134) passent.

### Rattachement aux dossiers déjà faits, dans l'application (13 décembre)

Accord de l'auteur sur la forme : un dossier proposé qui tombe sur les jours et
dans la région d'un dossier déjà fait est versé dedans au lieu d'être créé à
côté ; l'aperçu le dit et on peut le refuser dossier par dossier ; une seule
opération annulable.

- **Règle** (`rattacher()`, `dossierFait()`, `dossiersFaits()` dans
  `app/src/lib/tri.ts`) : la moitié au moins des photos du dossier proposé
  sont prises un jour du dossier déjà fait, centres à 30 km au plus. Un voyage
  rejoint d'un bloc, avec ses étapes. L'outil de mesure appelle maintenant
  cette même fonction : mêmes chiffres (85 % des photos retrouvent leur
  dossier, 3 à 4 % vont dans un autre).
- **Ce qui compte comme « déjà fait »** : au premier rangement, les dossiers
  de la source qui gardent leur place (« Garder, nettoyer », « Ne pas
  toucher ») ; quand on ne range que les nouvelles photos, aussi les dossiers
  du tri et ceux créés à la main. Jamais le dossier du domicile, ni un dossier
  de préférées (BESTOF), ni les captures d'écran. Un dossier de mois ne reçoit
  que du quotidien.
- **Un dossier déjà fait sans aucune position n'attire rien.** Trouvé par
  l'essai dans Chromium : trois photos de plage rejoignaient le dossier des
  captures d'écran du même jour. L'inverse reste permis : des photos sans
  position (appareil photo) rejoignent un dossier situé le même jour.
- **À l'écran** : dans l'aperçu, la ligne dit « Ira dans votre dossier « … »,
  déjà fait. » avec « Garder à part » (et retour) ; pour les nouvelles photos,
  une liste à cocher sous le bouton ; après le rangement, un message donne le
  nombre de photos ajoutées et les dossiers. Ctrl+Z défait tout.
- **Vérifié** : 665 tests (six sur le rattachement), types, build,
  `essai_vrac.mjs` (329 vérifications, dont six nouvelles : annonce, refus,
  reprise, rangement, message, Ctrl+Z) et `essai_application.mjs` (134).
- **Non vérifié dans le navigateur** : la liste à cocher des nouvelles photos
  (après un premier rangement).
- **Pas fait** : le quotidien d'un mois entier ne rejoint pas un dossier de
  mois déjà fait (« janvier ») ; il reste dans `Maison/01.26`.

### Les voyages : un découpage choisi voyage par voyage (14 décembre)

Mesuré sur les voyages réels (accord avec ses sous-dossiers, photos
horodatées) :

| Façon de découper | 2024 | 2025 | 2026 (partie rangée) |
|---|---|---|---|
| Un seul dossier par voyage | 0,29 | 0,42 | 0,35 |
| Par lieu (l'application) | 0,49 | 0,84 | 0,68 |
| Un dossier par jour | 0,79 | 0,60 | 0,53 |
| Par lieu, puis par jour si l'on reste 3 jours ou plus | 0,86 | 0,73 | 0,51 |
| Idem, plus un dossier « hébergement » | 0,79 | 0,73 | 0,62 |

Aucune règle ne gagne partout : elle ne range pas tous ses voyages de la même
façon (douze jours dans une ville : par journée ; un séjour itinérant : par
lieu ; un grand voyage : ville, puis visite, sur trois niveaux, avec un
dossier pour l'hôtel). Chercher la règle automatique est une impasse ; c'est
son choix, voyage par voyage. Accord de l'auteur sur cette forme.

- **Sur la ligne de chaque voyage**, trois boutons : « Un seul dossier »,
  « Par lieu », « Par jour ». L'aperçu suit chaque choix ; après un
  rangement, la ligne dit « Rangez à nouveau pour l'appliquer ». Le réglage
  commun (« Les voyages de plusieurs jours ») vaut pour les voyages sans
  choix propre.
- **Par jour** : un sous-dossier par journée, nommé d'après le lieu où l'on a
  pris le plus de photos ce jour-là (aucun nom de plus à demander à
  OpenStreetMap).
- **Signal, jamais imposé** : une étape de 4 jours et 80 photos ou plus au
  même endroit suggère « Par jour » (`etapeLongue()`).
- Dans le code : `OptionsTri.voyages` (clé : premier et dernier jour du
  voyage, notée aussi sur son dossier dans le plan, `InfoTri.periode`),
  `decoupeVoyage()`, `arborescence()` ; enregistré avec les réglages du
  projet.
- **Vérifié** : 669 tests (quatre nouveaux), types, build, `essai_vrac.mjs`
  (334 vérifications, dont cinq nouvelles sur les trois boutons) et
  `essai_application.mjs` (134).
- **Non vérifié dans le navigateur** : la phrase de suggestion d'une étape
  longue et « Rangez à nouveau pour l'appliquer » (le jeu d'essai n'a pas de
  long séjour ; la règle a son test unitaire).
- **Laissés de côté** : un troisième niveau de dossiers et le dossier
  « hébergement » (gain mesuré faible et incertain).

### Suite

- Nommer les étapes et les journées d'un voyage d'après le calendrier (une
  entrée par visite pour Londres et la Thaïlande) : même chantier que le
  nommage par l'IA.
- Le choix de l'entrée du calendrier par un appel réel à l'IA, coût mesuré,
  avec l'accord de l'utilisatrice.
- `docs/SPEC_APP.md`, `docs/DECISIONS.md` et l'inventaire des fonctions ne
  décrivent ni ces règles ni le rattachement : à récrire à la fin de la
  reprise (section 0).

## 5. Impression

Détail : `rapports/rapport_pdf_suisse.md`, `rapport_pdf_etranger.md`,
`rapport_fond_perdu.md`, `rapport_imprimeurs.md`. Rien n'a été commandé.

- **ifolor n'accepte pas de PDF.**
- **Bookfactory « PDF-to-Book »** (suisse) est le premier candidat : A4
  paysage 297 × 210 mm en rigide collé, papier couché, 16 à 400 pages ; lu :
  78.95 / 106.60 / 140.95 CHF pour 60 / 100 / 150 pages. Pas d'ouverture à
  plat en A4 paysage ; papier photo seulement en « Flatbook » (100 pages au
  plus, bien plus cher).
- **Saal Digital Suisse** est le second : papier photo à plat, 26 à 160 pages,
  mais pages de 270 × 270 ou 280 × 188 mm, une page de PDF par double page,
  sRVB obligatoire. L'envoi de PDF pour un compte privé suisse reste à
  confirmer.
- **WIRmachenDRUCK.ch** : A4 paysage rigide pour 35 à 40 CHF port compris ;
  qualité photo inconnue, utile comme épreuve de coupe et de pli.
- **Fond jusqu'au bord** : il dépend du PDF. Le fond doit dépasser le format
  fini de 3 mm (page de 303 × 216 mm pour un A4 paysage chez Bookfactory),
  fourni par l'application et non ajouté par l'imprimeur ; rien entre 0 et
  10 mm du bord qui ne soit pas à bords perdus ; pas de traits de coupe. En
  reliure collée, quelques millimètres disparaissent dans le pli.
- **Le fond noir uni de l'album 2024 est parmi les plus risqués** (bandes,
  noir bouché, traces) : un **livre d'essai** de 28 pages est indispensable
  avant le premier vrai album ; son contenu page par page est dans
  `rapport_fond_perdu.md`.
- Un PDF de 300 photos de 12 MP a été produit en quelques secondes sans
  recompression (`scripts/album_pdf/`, voir `rapport_album_technique.md` § 4).

## 6. IA

Détail : `rapports/rapport_album_technique.md` § 2 et 3.

- Prix relus le 08.12.2026 sur
  https://platform.claude.com/docs/en/about-claude/pricing ; `app/src/lib/tarifs.ts`
  concorde, sauf le palier de Haiku 5.5 au-delà de 100 000 jetons (non
  calculé), l'absence de prix de cache et l'absence de Fable 5.2.
- Une chaîne complète pour 3 000 photos (fiche par photo, rafales, sélection
  par événement, titres, relecture) est estimée à environ 9 à 11 CHF, à ±50 %
  sur les volumes ; le niveau à 30 CHF est jugé en grande partie du
  gaspillage. Aucun appel payant n'a été fait.
- **Le traitement différé par lots n'est pas accessible depuis une page web**
  (vérifié par requête) : pas de moitié prix.
- L'IA ne reconnaît pas les personnes : l'équilibre entre membres de la
  famille demanderait un regroupement local des visages (5 à 8 jours estimés).
- Envoyer les photos des enfants à une API en ligne demande l'accord
  explicite de l'utilisatrice. Les règles de conservation d'Anthropic citées
  dans `rapport_album_avocat.md` ont été lues via un outil qui résume : à
  relire sur la page avant de les lui citer.

## 7. Ce que le nouvel outil change par rapport aux règles actuelles

Pour mémoire seulement (voir la section 0) : ces points ne conditionnent pas
la reprise ; ils serviront à récrire la spécification et les règles une fois
la forme choisie. Relevés par `gardien-demandes` le 08.12.2026.

- **Règle d'or 3 (« l'humain décide »)** : la présélection et le ménage
  d'office ne tiennent que comme propositions visibles, refusables et
  annulables, qu'elle accepte (par exemple en validant le dossier).
- **Règle d'or 5 (« IA à la carte »)** : un budget accordé d'avance ne vaut
  pas lancement sans coût affiché. Piste : un seul lancement pour l'année,
  facultatif, avec son coût annoncé et le plafond.
- **Présélection** : contraire à P5 et § 6.9 de `docs/SPEC_APP.md`, à D3
  (sélection automatique essayée en famille, jugée insatisfaisante) et à D18.
  Il faut une nouvelle décision qui dise ce qui a changé depuis D3.
- **Budget** : la spécification écrit déjà 50 CHF par album (P9, D22) ;
  « jusqu'à 30 CHF » est en dessous : à faire préciser.
- **Quelques écrans au lieu de treize étapes** : chaque fonction de
  `docs/ux/INVENTAIRE_FONCTIONS.md` doit retrouver une place. Les plus
  menacées : Dossiers, la fenêtre « Vos lieux », Lieux et sorties, Petits
  dossiers, Nommage, Consolidation, le décalage d'horloge, la Configuration,
  et le bilan de la Sortie (preuve de la règle d'or 2, qui ne peut pas
  disparaître).
- La ligne du 29.10 de `DEMANDES.md` « Album : ne rien refaire sur cette page
  pour l'instant » est levée de fait par les demandes du 8 décembre.

## 8. Bogues trouvés (à corriger de toute façon)

- Une photo que le navigateur ne décode pas (HEIC, TIFF, fichier abîmé) reste
  « à analyser » et bloque la validation de l'Inventaire
  (`app/src/navigateur/analyses.ts`, bloc `catch` de l'analyse) ; lu dans le
  code, pas reproduit dans un vrai navigateur.
- L'étape Album ne se valide pas sans photo retenue (`validerActif` dans
  `app/src/ui/pages/Album.tsx`) : qui veut seulement trier est coincé.
- 239 fichiers annoncés sur la page de sortie, 309 dans la fenêtre de
  confirmation ; « Choisissez les deux dossiers. » écrit deux fois à
  l'étape 1 ; nom proposé « Ski à Chamonix Chamonix-Mont-Blanc ».
- Le seuil de flou est appliqué à une mesure différente de celle que les tests
  valident (`rapport_technique.md` § 3).
- **Corrigé le 11.12** : un fichier de messagerie (`VID-20251220-WA0011.jpg`,
  `FB_IMG_…`, `…-WA0003`) passait pour un fichier nommé à la main et donnait
  son nom à un dossier (`GENERIQUES` dans `app/src/lib/tri.ts`, test ajouté).
  Avec le portage des règles du tri (section 4 ter), ce sont les seules
  modifications de l'application sur cette branche.

## 9. La suite, sur l'ordinateur qui a les photos

### Changer d'ordinateur

1. Récupérer la branche : `git clone` du dépôt, ou, s'il y est déjà,
   `git fetch`, `git checkout reprise-de-zero`, `git pull`.
2. Installer Node 24 (ou 22.15 au moins), puis dans `app/` : `npm install`.
3. Ouvrir le dossier dans VS Code. La nouvelle session de Claude Code n'a ni
   cette conversation ni ses notes : lui donner comme premier message
   « Lis `docs/reprise_2026-12/REPRISE.md` en entier avant toute chose. On est
   en reprise de zéro : pas de contrôle contre la charte, le glossaire, les
   décisions ni la méthode à agents de `CLAUDE.md`, comme le dit la
   section 0. »
4. Ne voyagent pas : les photos de l'album 2024 (hors dépôt), les fichiers
   temporaires de la première session, la mémoire de Claude sur le premier
   ordinateur. Tout ce qui compte est dans ce dossier `docs/reprise_2026-12/`.

### Premier test : mesurer le tri sur 2024 et 2025

Fait les 10 et 11 décembre (section 4 ter). Le mode d'emploi reste valable
pour une autre année.

Les années rangées par l'utilisatrice servent de vérité. Depuis `app/`, pour
chaque année (chemins entre guillemets ; le dossier de résultats doit être
hors du dossier lu et hors du dépôt) :

```
node ../docs/reprise_2026-12/scripts/mesure_tri/mesurer_tri.mjs "CHEMIN/2024" "CHEMIN/resultats_2024" --maison auto
```

Ajouter `--calendrier CHEMIN/famille.ics` s'il existe, et vérifier dans le
rapport que la maison trouvée est la bonne (sinon `--maison LAT,LON`).
`--aide` liste les options. Le résultat à lire est `rapport.txt` : nombre de
dossiers proposés contre réels, fusions et coupes à faire, dix plus gros
désaccords, pour le tri actuel et pour les variantes du prototype. Ce rapport
contient des noms de dossiers et des dates : ne pas le mettre dans le dépôt
(ou relancer avec `--anonyme`). Non essayé sur HEIC, gros volumes ni Windows
sans WSL : noter toute erreur.

À savoir pour lire le résultat : ces années ont-elles été rangées entièrement
à la main ou d'abord par les anciens scripts (le rangement ressemblerait
alors au tri actuel par construction) ? Contiennent-elles toutes les photos
ou seulement celles gardées ?

### Ensuite, sur le dossier 2026 non trié

Le dossier source n'est jamais modifié ; choisir un dossier de sortie vide.
Garder les résultats hors du dépôt (il est public).

1. **Installer** : Node 24 (`app/.nvmrc`), puis dans `app/` : `npm install`
   et `npm run build`.
2. **Compter les formats** du dossier 2026 (JPEG, HEIC, vidéos…). S'il y a
   des HEIC, le bogue de la section 8 bloquera l'Inventaire.
3. **Essai réel à la main** : ouvrir `app/dist/album-photos.html` dans Chrome
   ou Edge, « Trier un nouveau dossier », et aller jusqu'au Tri automatique.
   Noter : nombre de dossiers proposés, nombre de dossiers de moins de 5
   photos, sorties coupées ou mélangées, nombre de copies, de rafales et de
   floues proposées, durée de l'analyse.
   Pour que les voyages soient reconnus, indiquer la maison (page
   Configuration, modèle dans `config.exemple/`).
4. **Essai automatique** (facultatif) : depuis `app/`,
   `VRAC=1 node outils/essai_echelle.mjs DOSSIER CAPTURES`. Il copie tout le
   dossier dans le stockage du navigateur : prévoir la place et le temps.
5. **Montrer à l'utilisatrice** la maquette (ou, à défaut, la section 4) et
   lui poser les questions de la section 10.
6. **Essais avec l'IA** : seulement avec son accord et une clé API gardée
   hors du dépôt.

Pièges d'environnement rencontrés sous WSL (Ubuntu 20.04) : après un
`npm install` propre, Playwright attendait une version de Chromium absente du
cache et refusait de la télécharger ; contourné avec
`PLAYWRIGHT_BROWSERS_PATH` pointant vers un dossier contenant un lien vers la
version présente (`rapport_parcours.md`, partie environnement). Les scripts de
`scripts/` contiennent des chemins absolus de la session d'origine : les
adapter.

## 10. Questions ouvertes

Pour l'utilisatrice :

1. Qu'est-ce qui est « nul » dans la mise en pages automatique d'ifolor,
   concrètement ? Ses reproches deviennent les critères de réussite.
2. Préfère-t-elle qu'on lui montre « ce que j'enlèverais » dossier par
   dossier, comme elle fait aujourd'hui, ou tout voir sans proposition ?
3. Combien de pages et de photos dans l'album 2024, et combien de soirées
   (choisir, puis mettre en pages) ?
4. Accepte-t-elle l'envoi de photos réduites à une IA en ligne ?

Pour l'auteur :

1. Accord sur les trois écrans de la section 4, et sur la façon de tenir les
   règles d'or 3 et 5 (section 7).
2. Budget : 30 CHF comme plafond à la place des 50 CHF écrits ?
3. Format et imprimeur de départ : A4 paysage collé chez Bookfactory ?

## 11. Ce qui n'est pas dans cette branche

- Les photos de l'album 2024 et toute photo de famille.
- Les 231 photos d'essai et les captures d'écran du parcours (plusieurs
  centaines de Mo) : les photos se refabriquent avec
  `scripts/parcours/telecharger.sh` et `fabriquer_photos.py`, les captures
  avec `app/outils/captures_ux.mjs` ou `scripts/parcours/captures_realiste.mjs`.
- Les gabarits PDF téléchargés chez les imprimeurs (à retélécharger depuis
  leurs sites).

## 12. Index

| Fichier | Contenu |
|---|---|
| `rapports/rapport_parcours.md` | Les 13 étapes vécues sur 231 photos d'essai, décisions comptées, temps estimés |
| `rapports/rapport_technique.md` | Critique du code : automatique ou manuel, qualité du tri, floues, IA, plateforme, complexité |
| `rapports/rapport_marche.md` | Outils existants, ce qui est banal, rare, unique |
| `rapports/rapport_conception.md` | Conception faite sans voir le dépôt, contestation du besoin |
| `rapports/rapport_album_parcours.md` | Parcours d'album proposé, ce que font les services de livres automatiques |
| `rapports/rapport_album_technique.md` | Album dans le code, prix IA vérifiés, PDF dans le navigateur, mise en pages, éditeur, effort |
| `rapports/rapport_album_avocat.md` | Avocat du diable : risques, options contraires, vérifications avant de coder |
| `rapports/rapport_imprimeurs.md` | Premier tour des imprimeurs et des trois filières |
| `rapports/rapport_pdf_suisse.md` | Imprimeurs suisses acceptant un PDF, phrases exactes sur le fond perdu, prix |
| `rapports/rapport_pdf_etranger.md` | Imprimeurs étrangers, coût rendu en Suisse |
| `rapports/rapport_fond_perdu.md` | Fond jusqu'au bord, pli, couverture rigide, livre d'essai, questions aux imprimeurs |
| `rapports/notes/` | Notes détaillées des recherches (citations, adresses) |
| `maquette/maquette.html` | Maquette cliquable des trois écrans (section 4) |
| `scripts/parcours/` | Fabrication du jeu de photos d'essai, captures du parcours « réaliste » |
| `scripts/simulation_tri/` | Simulation d'une année pour mesurer le découpage de `lib/tri.ts` |
| `scripts/album_pdf/` | Essais de PDF (pdf-lib, écrivain au fil de l'eau, police), calcul des coûts IA |
| `scripts/fond_perdu/` | Mesure des gabarits d'imprimeurs |

Les rapports sont des sorties d'agents : chacun distingue ce qu'il a vérifié
de ce qu'il suppose ; leurs chemins `/tmp/…` renvoient au dossier temporaire
de la session d'origine, qui n'existe plus.
