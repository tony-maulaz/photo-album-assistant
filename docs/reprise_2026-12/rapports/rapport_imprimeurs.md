# Filières d'impression pour « l'application génère l'album, elle le retouche, on l'envoie »

Recherche du 8 décembre 2026. Pages des éditeurs lues ce jour-là (adresses en fin de rapport). Aucun produit n'a été essayé, aucune commande passée.

Conventions : **NV** = non vérifié sur une source datée ; **estimé** = calculé par moi à partir de chiffres lus ; **mesuré** = prix payé par un testeur indépendant (PCtipp).

---

## 0. En bref

- **La filière A (PDF fini) n'est pas réservée aux professionnels.** Deux imprimeurs qui livrent en Suisse sans douane acceptent le PDF d'un particulier, dès un exemplaire : **Bookfactory** (suisse, service « PDF-to-Book », PDF/X-4, fond perdu de 3 mm ou ajouté par eux, RVB accepté) et **Saal Digital** (boutique suisse, papier photo véritable à plat jusqu'à 160 pages, sRVB, « PDF Upload » dans la boutique en ligne). Un amateur a publié un générateur libre de livres photo qui sort un PDF accepté tel quel par Saal Digital et dit avoir imprimé sept livres ainsi.
- **Le vrai coût de la filière A n'est pas chez l'imprimeur, il est dans l'application** : un PDF ne se retouche pas chez l'imprimeur. « La modifier et ajouter du texte » doit donc se faire dans l'application, qui devient un éditeur d'album (mise en pages, textes, couverture avec dos).
- **La filière B (éditeur de l'imprimeur) est la moins risquée et la seule où l'éditeur de retouche existe déjà**, mais l'album n'y est pas « généré par l'application » : elle fournit des photos dans l'ordre, l'assistant de l'imprimeur met en pages, et les textes se retapent. Aucun import de textes ni de projet préparé ailleurs n'a été trouvé chez aucun imprimeur.
- **Dans la filière B, ifolor a la moins bonne mise en pages automatique des tests suisses** (35 photos sur 157 à corriger en 2025, 25 sur 87 en 2026, têtes coupées) ; **CEWE la meilleure** (15 sur 157, 6 sur 87) et gagne les trois derniers tests PCtipp, mais coûte plus cher. ifolor garde la meilleure qualité d'impression selon saldo (n° 20/2024).
- **La filière C (API) n'apporte rien ici** : il faut de toute façon un PDF, aucun service à API ne propose de papier photo véritable, la production est à l'étranger (TVA à l'importation et frais de dédouanement de la Poste), et ces services visent des vendeurs, pas une commande par an.
- **Classement pour ce cas : B d'abord (dès maintenant, avec CEWE ou Bookfactory plutôt qu'ifolor si l'essai le confirme), A ensuite comme objectif (Bookfactory ou Saal Digital), C écartée.** Un livre d'essai de 24 à 26 pages chez Bookfactory et chez Saal Digital (quelques dizaines de francs chacun) lève l'essentiel des doutes sur la filière A.

---

## 1. Tableau condensé

| Imprimeur | PDF fini d'un particulier | Remplissage automatique, ordre | API | Papier photo véritable, ouverture à plat | Pages | Prix indicatif | Livraison en Suisse | Tests récents |
|---|---|---|---|---|---|---|---|---|
| **ifolor** (CH) | **Non** (« it is not possible to import PDF files into photo books ») | Oui, assistant ; ordre NV | Non trouvée | Oui : « Premium », papier FUJIFILM 340 g, reliure leporello à plat | 26 à 120 (A3 : 96) | A4 paysage Premium : 60 p. CHF 109.15, 120 p. CHF 217.15 (prix de liste) | Suisse, port dès CHF 5.95, 4 jours ouvrés | saldo 20/2024 : 1er (meilleure impression) ; PCtipp : recadrage automatique critiqué |
| **CEWE** (boutique CH) | Seulement via InDesign et le « Template Generator » (documenté au Royaume-Uni) ; en Suisse NV | Oui ; **tri au choix : date, nom de fichier, étiquettes** | Non trouvée | Oui : papier photo FUJIFILM à plat (368 à 382 g) | 26 à 202 (papier photo : 114 d'après le guide UK) | XL 30×30 dès CHF 58.90 ; A4 paysage dès CHF 32.50 ; mesuré : 62 p. CHF 167.30 (2025) | Boutique suisse, prix TVA incluse | PCtipp 2024, 2025, 2026 : vainqueur ; saldo 20/2024 : 2e |
| **Bookfactory** (CH) | **Oui : « PDF-to-Book », dès 1 exemplaire** | Oui (logiciel : « Smart Layout », remplissage automatique) ; ordre NV | Non trouvée | Papier photo véritable cité dans l'assortiment PDF-to-Book ; « Flatbook » à plat | Flatbook 16 à 100 ; collé 16 à 400 | Mesuré : 60 p. paysage CHF 97.10 port compris (2025) ; Maxi 30×29.4, 34 p. CHF 93.45 (2026) | **Suisse et Liechtenstein seulement**, port CHF 5.90 ou 8.90, 6 à 8 jours ouvrés | PCtipp 2025 : « Preistipp », 8 corrections sur 157 |
| **Saal Digital** (D, boutique CH) | **Oui : « PDF Upload » dans la boutique en ligne**, couverture et pages en deux PDF | Oui (« One Minute », Auto-Layout) ; ordre NV | Non trouvée | Oui : FUJIFILM Crystal Archive 368 g, reliure à plat gratuite | 26 à 160 selon format | 28×19 dès CHF 26.00 ; 28×28 dès 39.00 ; Professional Line 30×30 dès 98.15 | Compte suisse obligatoire (saal-digital.ch), prix TVA incluse, envoi par la Poste | CHIP 11/2025 : vainqueur catégorie papier photo (source secondaire) |
| **WhiteWall** (D) | Oui (« Coffee Table Book », deux PDF, RVB, 3 mm) | NV | Non trouvée | NV | NV | NV (haut de gamme) | NV | NV |
| **Blurb** (USA, sites européens) | **Oui : PDF/X-3:2002, CMJN, 3,18 mm** | Logiciel BookWright (NV) | Oui (« Self Service API », sans frais fixes) | Non (numérique) ; à plat jusqu'à 110 p. | 20 à 240 selon papier | 12×12, 60 p. ≈ USD 108, 100 p. ≈ 141, 150 p. ≈ 183 (estimé) | Oui (liste des pays) ; TVA et frais à l'importation à prévoir | TechRadar : apprécié pour ses outils (NV dans le détail) |
| **Pixum** | Non trouvé | Oui (logiciel CEWE, NV) | Non trouvée | NV | NV | NV | NV | netzwelt 2025 : vainqueur (source secondaire) |
| **Smartphoto, Fotocharly, Fuji.ch, Aldi Suisse Foto** | Non trouvé | Oui (testés par PCtipp) | Non trouvée | Smartphoto : leporello à plat | NV | Mesuré 2025, 60 p. : CHF 86.95 à 99.32 | Suisse | PCtipp 2026 : Smartphoto « Kauftipp » |
| **Peecho** (NL) | Oui : un seul PDF, pages simples, sans fond perdu (ajouté par eux), sans compte | Non | Oui | Non ; à plat 190 g HP Indigo | 18 à 122 | Calculateur (NV) | « Monde entier », Europe de l'Ouest 2 à 7 jours ; Suisse NV | Aucun trouvé |
| **Prodigi** (GB) | Oui : un seul PDF, RVB, 300 ppp, PDF/X-4 | Non | Oui | Non ; à plat 190 g (réseau Peecho) | Rigide 24 à 300 ; à plat 18 à 122 | NV | NV | Aucun trouvé |
| **Lulu** (USA) | Oui : PDF avec 3,18 mm de fond perdu | Non | Oui, gratuite | Non, pas d'ouverture à plat citée | NV pour le livre photo | Calculateur (NV) | « Plus de 150 pays » ; droits et taxes à la charge du destinataire | Aucun trouvé |
| **Gelato** | NV (page inaccessible) | Non | Oui | Non (papier couché 170 g) | jusqu'à 200 | NV | NV | Aucun trouvé |
| **Cloudprinter** (NL) | Oui : PDF/X-4 | Non | Oui | Non ; à plat non cité | NV | NV | NV | Aucun trouvé |
| **Mixbook** (USA) | Non trouvé | Oui, avec IA (« Story Mode », juin 2026) | Non trouvée | NV | NV | NV | **NV** | Tom's Guide 2026 : meilleur des cinq testés |
| **Printique** (USA) | NV | NV | NV | NV | NV | NV | **NV** | Tom's Guide, NBC : meilleure qualité d'image |
| **Motif** (Apple Photos) | Non | Oui | Non | NV | NV | Rigide dès CHF 29.79 | Boutique en CHF, livraison en Suisse **NV** | Aucun trouvé |
| **Google Photos** | Non | Oui (livres suggérés) | Non | Non | 20 à 140 | NV | **Non : la Suisse n'est pas dans la liste des 29 pays** | Sans objet |
| **Canva Print** | Non (éditeur Canva) | Modèles | Non | Non | NV | NV | **NV** (page inaccessible) | Aucun trouvé |

---

## 2. Fiches par imprimeur

### 2.1 Imprimeurs suisses ou avec boutique suisse (pas de douane)

#### ifolor

- **PDF fini** : non. La foire aux questions dit : « Unfortunately, it is not possible to import PDF files into photo books. »
- **Remplissage automatique** : « Assistant livre photo » d'ifolor Designer (on met les photos dans un dossier, on choisit un modèle, l'assistant remplit). L'ordre suivi (date, nom de fichier) n'est pas documenté sur les pages lues : NV. Import de textes ou de légendes : non trouvé. Un projet se transfère d'un PC à un autre du même système ; pas de passage entre Designer et l'application mobile.
- **API** : non trouvée.
- **Gammes** : Premium (papier photo FUJIFILM 340 g exposé, couverture rigide, reliure leporello à plat), Deluxe (impression numérique 170 g, collé), Soft, Spirale. Formats Premium : A5, A4, A3, 28×28. Pas de 30×30. Une lecture de la page a signalé le 28×28 Premium « currently unavailable » : à vérifier.
- **Pages** : Premium 26 à 120 (A3 : 96), paliers 26, 36, 48, 60, 72, 84, 96, 108, 120. Deluxe 26 à 180. **Un album de 150 pages sur papier photo est donc impossible chez ifolor.**
- **Prix lus (Premium, A4 paysage, brillant, prix de liste TVA incluse)** : 26 p. CHF 47.95 ; 60 p. CHF 109.15 ; 120 p. CHF 217.15. Soit environ CHF 1.80 par page supplémentaire ; 96 p. ≈ CHF 174 et 108 p. ≈ CHF 196 (estimé). Promotion affichée le jour de la lecture : environ −10 % dès un exemplaire. Port dès CHF 5.95 (7.95 pour le 120 pages). Délai : 4 jours ouvrés.
- **Tests** : saldo 20/2024 (repris par test.de le 13.01.2025) : meilleurs livres des huit, meilleure impression et meilleur logiciel. PCtipp 2025 : assistant en près de 3 minutes, **35 photos sur 157 à corriger**, têtes souvent mal cadrées, 55 minutes plus 7 d'envoi ; prix le plus bas (CHF 1.08 la page). PCtipp 2026 : **25 corrections sur 87**, « recadrage automatique » critiqué, qualité d'impression très bien notée.

#### CEWE (cewe.ch)

- **PDF fini** : le service « PDF to Book » existe et est documenté sur le site britannique. Il passe par **Adobe InDesign (CS4 ou plus récent) et le « CEWE Template Generator »**, avec des préréglages d'export à ne pas modifier : PDF 1.3, RVB (sRVB recommandé, Adobe RVB admis), polices incorporées, fond perdu de 3 mm pour les pages et de 10 mm pour la couverture, images à 300 à 360 ppp, pas de traits de coupe, deux PDF (contenu et couverture), largeur du dos selon le nombre de pages et le papier, minimum 26 pages en couverture rigide, pages par 4 (le logiciel propose par 8), papier photo jusqu'à 114 pages. Rien n'indique qu'un PDF produit par un autre logiciel soit accepté, et **aucune page équivalente n'a été trouvée sur cewe.ch** (une adresse essayée renvoie une erreur 404) : NV pour la Suisse.
- **Remplissage automatique** : assistant en six étapes. Le tutoriel dit : « The Assistant lets you sort your photos based on different criteria such as date, file name, or custom tags. » Le nombre de pages se règle avec un curseur, l'assistant répartit les photos, puis tout se retouche page par page. Import de textes : non trouvé (légendes à saisir dans l'éditeur).
- **Projet préparé ailleurs** : le fichier de projet CEWE (`.mcf`, puis `.mcfx`) est, d'après un outil libre de conversion (cewe2pdf), du XML rangé dans une base SQLite. Le générer depuis l'application est une piste théorique : format non documenté par CEWE, susceptible de changer. À ne pas retenir sans essai.
- **API** : non trouvée.
- **Formats et papiers (cewe.ch)** : grand paysage environ 28×21 cm (« environ A4 ») dès CHF 32.50 ; XL carré environ 30×30 cm dès CHF 58.90 ; 26 à 202 pages. Papiers numériques 160 à 200 g à reliure collée ; papiers photo FUJIFILM 368 à 382 g à reliure à plat.
- **Prix mesurés** : PCtipp 2025, 62 pages paysage : CHF 167.30 (CHF 2.69 la page, le plus cher du test). PCtipp 2026, XL 42 pages : CHF 2.13 la page. Prix de 100 et 150 pages : à lire dans le configurateur (NV).
- **Tests** : vainqueur PCtipp 2024, 2025 (« ausgezeichnet », « herausragende Qualität ») et 2026 (logiciel « ausgereift », 6 corrections sur 87). saldo 20/2024 : 2e, « gut » comme ifolor.

#### Bookfactory (Mönchaltorf, bookfactory.ch)

- **PDF fini : oui, service « PDF-to-Book », dès un exemplaire.** Trois outils : éditeur en ligne, logiciel Bookfactory, PDF-to-Book.
- **Exigences lues** :
  - contenu en **pages simples**, toutes de même taille et de même orientation ;
  - norme **PDF/X-4** ; polices incorporées ; pas de traits de coupe ni de repères ; pas de tons directs ;
  - **fond perdu de 3 mm, ou PDF au format fini** et fond perdu ajouté par eux (option du configurateur) ;
  - images en **RVB ou CMJN**, 300 ppp conseillés, **alerte sous 220 ppp** dans l'aperçu du configurateur ;
  - noir soutenu : 100 N, 70 C, 70 M, 70 J ;
  - **couverture dans un PDF séparé**, aux dimensions du **gabarit PDF que le configurateur délivre** une fois choisis le produit, la reliure, le format, le papier, le grammage et le nombre de pages (le dos en dépend) ;
  - gabarits de mise en pages pour InDesign, Affinity Publisher, Word et OpenOffice, avec ou sans fond perdu.
- **Formats (mm)** : 140×140, 130×190, A5, 205×150, 175×260, 205×205, 205×270, 270×205, A4 portrait, **A4 paysage 297×210**, **Maxi 300×294**, Jumbo paysage 400×294.
- **Reliures et pages** : couverture rigide collée 16 à 400 (par 2) ; cousue 24 à 400 (par 4) ; **« Hardcover Flatbook » (double page à plat) 16 à 100** ; « Flatbook open » 16 à 160. Le maximum dépend de l'épaisseur du papier.
- **Papiers** : couchés (Profibulk, Magno Satin), naturels (Munken Polar, Z-Offset, recyclé) et **« papier photo véritable » brillant ou mat** cité dans l'assortiment PDF-to-Book. Avec quelles reliures et quels formats : à lire dans le configurateur (NV). Les albums « Premium » du logiciel sont, eux, en impression numérique (papier « E-Photo Lustre » 190 g « similaire au papier photo »).
- **Remplissage automatique (logiciel Bookfactory 6.0.3, Windows et macOS)** : « Smart Layout » et remplissage automatique ; ordre suivi NV ; import de PDF dans le logiciel : non.
- **API** : non trouvée.
- **Prix** : calculateur en ligne non lisible par mes outils. Repères : album Premium dès CHF 29.90, Flat Open dès CHF 45.90 ; mesuré par PCtipp : 60 pages paysage CHF 97.10 port compris (2025, CHF 1.61 la page) ; Maxi XL 30×29.4, 34 pages, CHF 93.45 (2026, CHF 2.74 la page). Rabais fréquents (15 % jusqu'au 13.12.2026). Lot d'échantillons de papiers : CHF 25.
- **Délais et port** : collé 6 jours ouvrés, cousu 7, Flatbook 8. Port CHF 5.90 (commande jusqu'à CHF 50) ou 8.90 ; express CHF 21.90 ou 24.90. **Livraison en Suisse et au Liechtenstein seulement.**
- **Tests** : PCtipp 2025 « Preistipp », « sehr gut », 8 corrections sur 157, couleurs et détails « exzellent » ; PCtipp 2026 : logiciel stable, impression « grundsolide », 13 corrections sur 87.

#### Saal Digital (laboratoire en Allemagne, boutique saal-digital.ch)

- **PDF fini : oui.** Dans la boutique en ligne : choisir un livre photo, ses options, « Design », puis **« PDF Upload »**. Couverture et pages intérieures en **deux PDF séparés** (l'article sur InDesign dit aussi qu'un seul PDF est admis). Après l'envoi, les pages sont placées automatiquement, on relit puis on commande. Qui peut s'en servir n'est pas précisé ; le témoignage ci-dessous est celui d'un particulier.
- **Exigences lues** :
  - **sRVB** (sRGB IEC61966-2.1) pour toutes les données ; Adobe RVB et ProPhoto admis pour les images ; **CMJN refusé** ;
  - **chaque double page est une page du PDF** ; la première double page suit la couverture ;
  - **couverture en un seul PDF** (dos compris), d'après un gabarit avec repères de fond perdu, format fini, zone de sécurité, pli et dos ;
  - pas de traits de coupe ni de repères ; polices incorporées ou vectorisées ; zone de sécurité d'environ 1 cm ;
  - texte : 8 pt au moins sans empattement, 10 pt avec, 12 pt pour les graisses fines ; filets de 1 pt au moins ;
  - gabarits Photoshop et InDesign et préréglage d'export à télécharger ; dimensions exactes par format sur une page que mes outils n'ont pas pu lire (contenu chargé par script) : **valeur du fond perdu et dimensions NV**. Un outil tiers utilise 3 mm et 300 ppp et dit passer le contrôle ;
  - couvertures spéciales (lin, etc.) : pas de PDF.
- **Témoignage** : l'auteur du générateur libre « fotobuch » (GitHub, EddyXorb) écrit que son PDF (3 mm, zones MediaBox, TrimBox et BleedBox, 300 ppp) a passé l'aperçu en ligne de Saal Digital « without any issues », qu'il a imprimé **sept livres** et qu'il en est content ; **seule difficulté : la largeur du dos**, ajustée en plusieurs essais.
- **Remplissage automatique** : mode « One Minute » et « Auto-Layout » (les pages se réorganisent quand on ajoute ou retire une photo). Aucun test indépendant de ce mode trouvé.
- **API** : non trouvée.
- **Formats, papiers, pages** : 28×19, 21×28, 28×28, 19×19, 42×28 ; Professional Line 30×30, 30×21, 22×30, 40×30. Papier photo FUJIFILM Crystal Archive 368 g (brillant, mat, satiné) ou papier naturel ; **reliure à plat gratuite** ; **26 à 160 pages** selon format et papier (42×28 : 130).
- **Prix lus (« dès », CHF, TVA incluse, hors port)** : 28×19 CHF 26.00 ; 21×28 CHF 29.90 ; 28×28 CHF 39.00 ; Professional Line 30×30 CHF 98.15 ; 30×21 CHF 110.50. Prix des pages supplémentaires et port : NV (tableaux vides à la lecture).
- **Suisse** : il faut un compte suisse, créé sur saal-digital.ch, qui ne livre qu'en Suisse ; prix TVA incluse ; envoi par la Poste. Aucune mention de frais de douane. Production annoncée en 1 à 2 jours ouvrés.
- **Tests** : CHIP 11/2025, vainqueur de la catégorie papier photo, « sehr gut » (lu sur une source secondaire) ; trusted.de 2024 : 1,2, meilleure image, le plus cher, modèles jugés ternes ; Stiftung Warentest 2020 : 2,1.

#### Smartphoto, Fotocharly, Fuji.ch, Aldi Suisse Foto, Pixum

- PDF fini : non trouvé chez aucun. API : non trouvée.
- Tous ont un remplissage automatique, testé par PCtipp. Corrections à faire sur 157 photos (2025) : Fotocharly 17, Fuji environ 20. Sur 87 photos (2026) : Fotocharly 11, Fuji environ 12, Smartphoto 13, Aldi 23.
- Smartphoto : seul outil entièrement dans le navigateur ; « Kauftipp » 2026 (reliure leporello à plat, papier 300 g, 42 pages 27.6×28.1 cm pour CHF 90.10).
- Prix mesurés 2025 pour environ 60 pages paysage : Fotocharly CHF 92.40, Smartphoto CHF 86.95, Aldi CHF 99.32.

### 2.2 Imprimeurs étrangers sans boutique suisse

#### Blurb

- **PDF fini : oui (« PDF to Book »).** PDF/X-3:2002, polices incorporées, **CMJN** (un export RVB peut dévier), 300 ppp, fond perdu de 0,125 pouce (3,18 mm), marge de sécurité de 6 mm, pages simples, 2 Go au plus, **couverture en PDF séparé d'une page**. Dimensions exactes par le calculateur de formats ; sinon le contrôle après envoi échoue. Minimum 20 pages, nombre pair.
- **Formats** : 13×13, 18×18, 20×25, 25×20, **33×28 paysage, 30×30 carré**. Couvertures souple, rigide, jaquette, « ImageWrap ». Papier à plat : pas au-delà de 110 pages.
- **Prix lus (USD, « ImageWrap » rigide)** : 30×30, papier Premium Lustre 148 g : base 74.00 + 0.84 par page ; papier 190 g : 95.00 + 0.99. À plat : 149.00 + 4.50 par page. En supposant 20 pages incluses (NV) : **60 p. ≈ USD 108, 100 p. ≈ 141, 150 p. ≈ 183** (estimé) ; à plat 60 p. ≈ USD 329 (estimé).
- **API** : oui, option « Self Service » sans frais fixes (lu sur un extrait, détail NV).
- **Suisse** : dans la liste des pays livrés ; impression en 4 à 5 jours ouvrés ; port par calculateur ; droits et taxes renvoyés à une page d'aide non lue (NV).

#### WhiteWall

- **PDF fini : oui** pour le « Coffee Table Book » : deux PDF, **RVB (pas CMJN)**, 300 ppp, polices incorporées ; pages : 3 mm de fond perdu en haut, en bas et à l'extérieur, 0 mm côté reliure, marge de 5 mm ; couverture : 10 mm de fond perdu, PDF d'une page dont la taille change avec le nombre de pages ; gabarits `.idml` à télécharger après le choix du livre ; contrôle des dimensions et aperçu après l'envoi.
- Formats, papiers, prix, livraison en Suisse : NV.

#### Mixbook, Printique, Motif, Google Photos, Canva

- **Google Photos** : livres de 20 à 140 pages (souple 18 cm, rigide 23 cm) ; la page d'aide liste 29 pays, **la Suisse n'y est pas**.
- **Motif** : boutique en CHF (rigide dès CHF 29.79), « 160+ pays » annoncés, mais la Suisse n'est pas confirmée sur la page de livraison : NV.
- **Mixbook, Printique** : livraison en Suisse non confirmée par une page de l'éditeur : NV. Tom's Guide (2026) classe Mixbook premier de cinq services américains et Printique meilleur pour l'image ; Mixbook a lancé en juin 2026 un mode où l'on décrit le livre voulu et l'IA le compose (PetaPixel).
- **Canva** : imprime des livres photo rigides ou souples ; liste des pays non lisible (accès refusé) : NV.

### 2.3 Services à API (impression à la demande)

| Service | Ce qu'il imprime | Fichier attendu | Ouvert à un particulier | Limites pour ce cas |
|---|---|---|---|---|
| **Peecho** (NL) | Livres rigides, souples, à plat (190 g « E-Photo Lustre », HP Indigo, 18 à 122 p.) | Un PDF : couverture, contenu, dos de couverture en pages simples ; ni fond perdu ni traits de coupe (ajoutés par eux) ; dos calculé par eux | Oui : « No account needed », envoi d'un fichier pour un exemplaire ; API en plus | Pas de papier photo ; prix et Suisse NV |
| **Prodigi** (GB) | Rigide 24 à 300 p., à plat 18 à 122 p. (A4, 30×30, 23×23), réseau Peecho | Un PDF, pages simples, taille exacte sans fond perdu, RVB, 300 ppp, PDF/X-4 ; par API : dos fourni à part, dimensions à demander à l'API | Compte gratuit, formulaire de commande manuelle | Idem |
| **Lulu** (USA) | Livre photo rigide, papier couché 80#, « Premium Color » ; pas d'ouverture à plat citée | PDF aux dimensions du livre plus 3,18 mm de fond perdu, marge 12,7 mm ; couverture d'après formule ou gabarit | API gratuite (seuls impression, port et frais de traitement sont facturés) | Droits et taxes à la charge du destinataire |
| **Gelato** | Rigide et souple, papier couché 170 g, jusqu'à 200 p., 7 formats | NV | Orienté vendeurs | Suisse NV |
| **Cloudprinter** (NL) | Rigide et souple, 130 à 200 g, plus de 40 formats ; à plat non cité | PDF/X-4 | Compte gratuit, commande d'échantillon | Suisse NV |
| **Blurb** | Voir 2.2 | PDF/X-3 | « Self Service API » | Voir 2.2 |

---

## 3. Douane et TVA pour un imprimeur hors de Suisse

- **Boutique suisse d'un imprimeur étranger (Saal Digital, CEWE)** : prix affichés TVA incluse ; aucun frais de douane mentionné. C'est le cas simple.
- **Envoi direct de l'étranger (Blurb, Peecho, Lulu, etc.)**, d'après la Poste suisse et l'OFDF :
  - droits de douane sur les produits industriels supprimés depuis le 1er janvier 2024 (lu sur un guide de la Poste) ;
  - **TVA à l'importation de 8,1 %** sur la valeur, port compris (taux réduit de 2,6 % pour les livres : je n'ai pas pu établir qu'un livre photo personnel y a droit) ; non perçue si le montant de la taxe est inférieur à CHF 5 (soit environ CHF 62 de valeur à 8,1 %) ;
  - **frais de dédouanement de la Poste : CHF 13 pour un envoi de l'Union européenne, CHF 16 d'ailleurs, plus 3 % de la valeur**, plafonnés à CHF 70 ; les transporteurs privés ont leurs propres tarifs ;
  - ces frais sont facturés au destinataire sauf si l'expéditeur les prend en charge.
- Pour un livre à CHF 150 venant de l'Union européenne par la Poste : environ CHF 12 de TVA et CHF 17.50 de frais, soit **près de CHF 30 en plus** (estimé).

---

## 4. Ce que disent les tests indépendants

| Test | Date | Champ | Résultat |
|---|---|---|---|
| **PCtipp, « Für edle Momente »** (Daniel Bader) | 30.09.2026 | 7 prestataires suisses, 87 photos, 40 pages visées, 30×30 quand il existe | Vainqueur CEWE (6 corrections, 35 min) ; « Kauftipp » Smartphoto ; ifolor : impression très bien notée, recadrage automatique critiqué (25 corrections) ; Aldi le plus laborieux (60 min) |
| **PCtipp, « Das ideale Fotobuch »** | 18.09.2025 (essais du 26.05 au 05.06.2025) | Les mêmes 7, 157 photos, environ 60 pages paysage | Vainqueur CEWE (15 corrections, 35 min, CHF 167.30) ; « Preistipp » Bookfactory (8 corrections, CHF 97.10) ; ifolor le moins cher (CHF 70.70) et le plus à corriger (35) |
| **PCtipp, « Fotos in edlem Rahmen »** | 16.09.2024 | Les mêmes 7, 148 photos | Vainqueur CEWE ; « Preistipp » Aldi ; remplissage automatique de Bookfactory « excellent » |
| **saldo n° 20/2024** (repris par Stiftung Warentest) | 13.01.2025 | 8 prestataires, A4, 26 pages, papier photo, CHF 30 à 55 | 1er ifolor (meilleure impression, meilleur logiciel), 2e CEWE ; les six autres « genügend » ; reliure « sehr gut » partout |
| **CHIP 11/2025** (lu sur une source secondaire) | 2025 | Prestataires allemands | Papier photo : Saal Digital ; numérique : fotobuch.de ; Pixum et CEWE « sehr gut » |
| **Stiftung Warentest** | 2020 | 12 prestataires | Ancien ; Saal Digital 2,1 |
| **Tom's Guide** | 2026 | 5 services américains | Mixbook 1er, Printique meilleur pour l'image ; livraison en Suisse NV |

Tous ces tests jugent la filière B (logiciel de l'imprimeur). **Aucun test indépendant de la filière PDF (rendu des couleurs d'un PDF fourni, exactitude du dos) n'a été trouvé.**

---

## 5. Éditeurs qui font déjà « album généré puis retouché »

- **Le meilleur assistant mesuré en Suisse est celui de CEWE** : 157 photos placées sur 62 pages en moins d'une minute, 15 à reprendre (2025) ; 6 sur 87 (2026) ; tri au choix par date, nom de fichier ou étiquettes ; curseur du nombre de pages ; cartes d'après le GPS.
- **Bookfactory** : 8 corrections sur 157 (2025), remplissage « excellent » avec reconnaissance des visages (2024), nombre de photos par double page réglable.
- **ifolor** : le plus faible sur ce point dans deux tests consécutifs (35 sur 157 ; 25 sur 87), à cause du recadrage (têtes coupées, photos de groupe).
- **Jugement d'ensemble des testeurs** : ces assistants donnent une base correcte, pas une belle mise en pages ; il reste 35 à 55 minutes de retouche pour 157 photos. Un comparatif (trusted.de) décrit l'assistant CEWE comme utile « pour une base qu'on affine à la main ». Aucun test ne qualifie ces mises en pages de « belles » ; ils comptent les erreurs.
- **Saal Digital « One Minute »**, **Mixbook « Story Mode »** : promesses d'éditeur, pas de test indépendant trouvé sur la qualité des pages produites.
- **Ajout de texte** : partout, zones de texte à poser et à remplir à la main. Aucun import de textes, de légendes d'après les métadonnées ou de projet préparé ailleurs n'a été trouvé (ni chez CEWE, ni chez ifolor, ni chez Bookfactory, ni chez Saal Digital).

---

## 6. Classement des trois filières pour ce cas

Cas : une non-informaticienne, un album par an, belle reliure et belles pages exigées, envie de « générer, retoucher, ajouter du texte, envoyer ».

### 1er : filière B, éditeur de l'imprimeur avec remplissage automatique

- **Meilleur candidat : CEWE** (meilleur assistant, tri par nom de fichier documenté, papier photo à plat, vainqueur de trois tests suisses). **Second : Bookfactory** (assistant bien noté, moins cher, et le même imprimeur sert la filière A). ifolor reste le moins cher et le mieux noté pour l'impression, avec la moins bonne mise en pages automatique.
- **Ce qu'on gagne** : rien à développer ; l'éditeur de retouche et de texte existe et est fait pour le grand public ; papier photo véritable et ouverture à plat ; pas de douane ; risque d'impression presque nul (l'aperçu de l'imprimeur fait foi).
- **Ce qu'on risque ou qu'on perd** : ce n'est pas « l'application génère l'album » ; les textes préparés dans l'application se retapent ou se collent un à un ; 35 à 55 minutes de retouche ; dépendance au logiciel d'un imprimeur.
- **Avis** : c'est ce qui se fait aujourd'hui avec ifolor. Le seul progrès possible ici est de changer d'imprimeur, et il est modeste : une vingtaine de minutes gagnées par album d'après PCtipp, pour un prix plus élevé.

### 2e : filière A, PDF prêt à imprimer

- **Meilleurs candidats : Bookfactory PDF-to-Book** (suisse, exigences les plus tolérantes : RVB admis, fond perdu ajouté si absent, gabarit de couverture fourni, alerte de résolution) et **Saal Digital** (papier photo véritable à plat jusqu'à 160 pages, sRVB, précédent d'un amateur). Blurb en repli (PDF/X-3 et CMJN, plus exigeant, importation).
- **Réaliste pour un particulier ? Oui, côté imprimeur.** Les exigences sont à la portée d'un générateur de PDF : pages à la bonne taille, 3 mm de fond perdu, images en sRVB à 300 ppp, polices incorporées, couverture à part d'après un gabarit. Le PDF/X-4 demandé par Bookfactory demande un peu plus de soin (profil de sortie déclaré, zones de rognage), sans être hors de portée.
- **Ce qu'on gagne** : l'album est vraiment généré par l'application ; les textes déjà saisis (noms de sorties, légendes) arrivent dans les pages sans ressaisie ; le même PDF peut partir chez plusieurs imprimeurs ; plus de dépendance à un logiciel d'imprimeur ; mise en pages au goût de la famille.
- **Ce qu'on risque** :
  1. **l'application doit devenir un éditeur d'album** : échanger deux photos, changer la disposition d'une page, recadrer, écrire et placer un texte, composer la couverture et le dos. C'est le gros du travail et c'est là qu'une non-informaticienne jugera ; les éditeurs des imprimeurs ont des années d'avance ;
  2. **la qualité de la mise en pages automatique** est à la charge de l'application ; les testeurs trouvent déjà celle des imprimeurs tout juste correcte ;
  3. **erreurs qui coûtent un livre** : dos trop large ou trop étroit (seule difficulté du témoignage Saal Digital), texte trop près du bord, visage dans la pliure, couleurs sans épreuve ; un album raté coûte CHF 100 à 200 ;
  4. un PDF de 100 à 150 pages à 300 ppp pèse plusieurs centaines de mégaoctets : à produire dans le navigateur, puis à envoyer.
- **Avis** : c'est la seule filière qui répond à la demande telle qu'elle est formulée. Elle n'est raisonnable que si l'on accepte un éditeur volontairement simple (dispositions choisies dans une liste, pas de placement libre) et un livre d'essai avant le premier vrai album.
- **Variante de repli** : produire chaque page comme une image pleine page et la poser dans le logiciel de n'importe quel imprimeur (ifolor compris). Cela marche partout, mais le texte devient une image et la couverture reste à faire dans le logiciel.

### 3e : filière C, API d'impression à la demande

- **Meilleur candidat** : Peecho ou Prodigi (seuls avec une ouverture à plat), Blurb en second.
- **Ce qu'on gagne** : la commande part de l'application sans passer par un site.
- **Ce qu'on risque** : il faut le même PDF que pour la filière A, donc tout son travail ; pas de papier photo véritable ; fabrication à l'étranger (près de CHF 30 de TVA et de frais pour un livre à CHF 150) ; services pensés pour des vendeurs ; une application sans serveur devrait garder une clé d'API et gérer le paiement ; aucun test indépendant de qualité trouvé.
- **Avis** : sans intérêt pour un album par an. Envoyer un PDF par le formulaire de Bookfactory ou de Saal Digital prend quelques minutes et donne un aperçu avant de payer.

---

## 7. Ce qui reste incertain et comment le lever

| # | Incertitude | Comment la lever | Coût |
|---|---|---|---|
| 1 | Rendu réel d'un PDF fourni (couleurs en sRVB, netteté, rognage, dos) chez Bookfactory et Saal Digital | **Commander le même livre d'essai de 24 à 26 pages chez les deux** : mire de couleurs, portraits, texte à 5, 8 et 10 mm du bord, photo sur double page, texte sur le dos | Quelques dizaines de francs par livre |
| 2 | Bookfactory : le PDF/X-4 est-il réellement contrôlé ? Le papier photo véritable existe-t-il en Flatbook, en A4 paysage et en Maxi ? Prix à 60 et 100 pages | Ouvrir le configurateur PDF-to-Book, télécharger les gabarits, envoyer un PDF d'essai et lire l'aperçu et le prix sans commander | Gratuit |
| 3 | Saal Digital : dimensions et fond perdu exacts par format, prix des pages supplémentaires, port, présence de « PDF Upload » sur saal-digital.ch pour un compte privé | Ouvrir la boutique suisse, choisir un livre, lire les dimensions et aller jusqu'au panier | Gratuit |
| 4 | CEWE Suisse : PDF accepté ? D'un autre logiciel qu'InDesign ? | Question au service clients | Gratuit |
| 5 | Ordre suivi par les assistants d'ifolor, de Bookfactory et de Saal Digital (documenté seulement chez CEWE) | Essai avec 30 fichiers numérotés dans chaque logiciel, sans commander | Gratuit, une heure |
| 6 | Import de textes ou de légendes dans un éditeur d'imprimeur : rien trouvé | Question aux services clients ; essai de légendes dans les métadonnées | Gratuit |
| 7 | Prix à 100 et 150 pages : lus seulement chez ifolor. Sur papier photo à plat, **150 pages ne semblent possibles que chez Saal Digital** (160 au plus) : ifolor 120, CEWE 114 (guide UK), Bookfactory Flatbook 100, Blurb à plat 110 | Lire les configurateurs ; sinon prévoir deux volumes | Gratuit |
| 8 | ifolor : 28×28 Premium signalé indisponible lors d'une lecture | Vérifier sur le site | Gratuit |
| 9 | Taux de TVA à l'importation d'un livre photo (8,1 % ou 2,6 %) et frais exacts selon le transporteur | Sans objet si l'on reste chez un imprimeur suisse ou à boutique suisse | Sans objet |
| 10 | Livraison en Suisse de Mixbook, Printique, Motif, Canva, WhiteWall, Gelato, Cloudprinter | Simuler une commande avec une adresse suisse | Gratuit |
| 11 | Faisabilité dans le navigateur d'un PDF/X-4 de plusieurs centaines de mégaoctets | Prototype de 24 pages, qui sert aussi au point 1 | Temps de développement |
| 12 | Génération d'un projet CEWE (`.mcf`) par l'application | Piste non recommandée : format non documenté | Sans objet |

Pages que mes outils n'ont pas pu lire (accès refusé ou contenu chargé par script) : calculateur de prix Bookfactory, tableau des dimensions Saal Digital, guide Peecho, page Gelato, liste des pays Canva, article complet de Tom's Guide.

---

## 8. Sources (consultées le 8 décembre 2026)

### ifolor
- Foire aux questions des livres photo (PDF impossible, papiers, transfert de projet) : https://www.ifolor.ch/en/customer-service/faq/products/photo-books-faq
- Gammes : https://www.ifolor.ch/en/photo-books
- Premium papier photo, pages et prix : https://www.ifolor.ch/en/photo-book/premium-photo-paper ; https://www.ifolor.ch/en/photo-book/premium-photo-paper/a4/landscape/glossy/glossy/60-pages ; https://www.ifolor.ch/en/photo-book/premium-photo-paper/a4/landscape/glossy/glossy/120-pages ; https://www.ifolor.ch/en/photo-book/premium-photo-paper/28x28
- Assistant : https://www.ifolor.ch/en/inspire/designer-tips-for-windows

### CEWE
- Livres photo, formats et papiers (Suisse) : https://www.cewe.ch/en/photo-books/photo-album.html ; https://www.cewe.ch/en/photo-books/large-landscape.html ; https://www.cewe.ch/en/photo-books/xl-square.html
- PDF to Book (Royaume-Uni) : https://www.cewe.co.uk/pdf-to-book-user-guide.html ; https://www.cewe.co.uk/pdf-to-photobook.html ; https://www.cewe.co.uk/pdf2book.html
- Assistant : https://www.cewe.co.uk/tutorials/photo-books/the-assistant.html
- Format de projet (outil tiers) : https://github.com/bash0/cewe2pdf/

### Bookfactory
- PDF-to-Book : https://www.bookfactory.ch/fr/pdf-to-book ; premières étapes et exigences : https://pdf-to-book.bookfactory.ch/fr/lancement-de-projet-réussi ; assortiment : https://pdf-to-book.bookfactory.ch/fr/assortiment ; délais et port : https://pdf-to-book.bookfactory.ch/fr/délais-de-livraison-frais-dexpédition ; calculateur : https://pdf-to-book.bookfactory.ch/fr/calculateur-de-prix
- Aide : https://bookfactory-faq.gorgias.help/en-GB/articles/pdf-to-book-113534 ; fond perdu, résolution, couleurs : https://bookfactory-faq.gorgias.help/en-GB/what-should-i-keep-in-mind-(regarding-bleed-resolution-and-colours)-6778309 ; pages minimum et maximum : https://bookfactory-faq.gorgias.help/en-GB/min-and-max-number-of-pages-and-increments-per-product-453439 ; contenu et couverture : https://bookfactory-faq.gorgias.help/en-GB/preparing-your-book-as-a-pdf---table-of-contents-and-cover-pdf-9006498
- Albums et logiciel : https://www.bookfactory.ch/fr/albums-photo/p/premium/ ; https://www.bookfactory.ch/fr/albums-photo/p/premium-plus/ ; https://www.bookfactory.ch/fr/albums-photo/p/flat-open/ ; https://www.bookfactory.ch/fr/logiciel-bookfactory/ ; https://www.bookfactory.ch/fr/prix-et-rabais-quantitatives/

### Saal Digital
- Livres photo (Suisse) : https://www.saal-digital.ch/fotobuch/ ; port et délais : https://www.saal-digital.ch/service/versandkosten-lieferzeiten/ ; compte professionnel : https://www.saal-digital.ch/service/saal-digital-profikonto/
- Envoi d'un PDF : https://www.saal-digital.com/service/professional-zone/upload-your-pdf-in-the-online-shop/ ; création dans InDesign : https://www.saal-digital.com/service/professional-zone/create-your-files-in-indesign ; couleurs et formats de fichier : https://www.saal-digital.com/service/professional-zone/resolution-colour-space-and-file-formats/ ; zone professionnelle : https://www.saal-digital.com/service/professional-zone/ ; https://www.saal-digital.de/en/photo-book/professional-zone/
- Pays livrés, compte suisse : https://www.saal-digital.com/help-center/support-questions/to-which-countries-are-you-able-to-ship/
- Témoignage d'un générateur libre : https://eddyxorb.github.io/fotobuch/print.html

### Autres imprimeurs
- Blurb : https://www.blurb.co.uk/pdf-to-book ; https://www.blurb.co.uk/make/pdf_to_book/booksize_calculator ; https://www.blurb.com/pricing ; https://www.blurb.com/shipping
- WhiteWall : https://www.whitewall.com/us/howto/upload-pdf-affinity-publisher
- Peecho : https://peecho.com/products/books/layflat ; https://www.peecho.com/single-print ; https://support.peecho.com/hc/en-us/articles/19732208244252-Layflat-photo-books-File-set-up-guideline (lu par extrait)
- Prodigi (5 décembre 2025) : https://www.prodigi.com/blog/photo-books-technical-guide/
- Lulu : https://www.lulu.com/products ; https://help.api.lulu.com/en/support/solutions/articles/64000254609-pdf-creation-settings ; https://help.api.lulu.com/en/support/solutions/articles/64000290027-shipping-faq ; https://help.api.lulu.com/en/support/solutions/articles/64000254631-are-there-fees-to-use-lulu-s-print-api-
- Gelato (lu par extrait) : https://www.gelato.com/de/produkte/fotob%C3%BCcher
- Cloudprinter : https://www.cloudprinter.com/photobook-print-online-worldwide
- Google Photos, pays : https://support.google.com/photos/answer/9079710
- Motif : https://www.motifphotos.com/en-ch/shipping ; https://www.motifphotos.com/en-ch/shipping-production
- Canva (non lisible) : https://www.canva.com/help/where-canva-prints-ships/
- Mixbook « Story Mode » : https://petapixel.com/2026/06/11/mixbook-story-mode-lets-you-describe-how-you-want-a-photo-book-to-look/

### Tests
- PCtipp, 30.09.2026 : https://www.pctipp.ch/themen/tests/fuer-edle-momente
- PCtipp, 18.09.2025 : https://www.pctipp.ch/themen/praxis/ideale-fotobuch
- PCtipp, 16.09.2024 : https://www.pctipp.ch/themen/praxis/fotos-in-edlem-rahmen-pctipp-testet-schweizer-fotobuchanbieter
- saldo 20/2024, repris par Stiftung Warentest le 13.01.2025 : https://www.test.de/Fotobuecher-im-Test-Ifolor-und-Cewe-liegen-vorn-6186064-0/
- Stiftung Warentest 2020 : https://www.test.de/Fotobuecher-im-Test-Wer-macht-die-schoensten-Bildbaende-4932482-0/
- CHIP 11/2025 (source secondaire) : https://produkte-im-test.de/fotobuch-online-gestalten-testsieger
- trusted.de, Saal Digital et CEWE : https://trusted.de/saal-digital-fotobuch-test ; https://trusted.de/cewe-fotobuch
- Tom's Guide 2026 (article non lisible en entier) : https://www.tomsguide.com/au/best-picks/best-photo-books

### Douane et TVA
- Poste suisse, dédouanement à l'importation : https://www.post.ch/en/receiving-mail/import-customs-clearance
- Poste suisse, coûts d'importation : https://international.post.ch/en/knowledge/customs-and-taxes-what-import-costs-are-incurred-when-shipping-to-switzerland
- OFDF, achats sur Internet : https://www.bazg.admin.ch/de/interneteinkauf-postsendungen-informationen-einfuhr
- AFC, taux de TVA : https://www.estv.admin.ch/de/mwst-steuersaetze-schweiz
