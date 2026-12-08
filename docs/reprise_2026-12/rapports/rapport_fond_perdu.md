# Un fond qui couvre toute la page chez l'imprimeur : fond perdu, pli, couverture, couleurs, livre d'essai

Recherche du 8 décembre 2026. Rôle tenu : prépresse, critique (chercher ce qui peut mal tourner).

Conventions :

- **[lu]** : lu ce jour sur la page citée (adresse en fin de rapport).
- **[mesuré]** : mesuré par moi dans un fichier téléchargé chez l'imprimeur (gabarits PDF de Bookfactory, dossier `/tmp/claude-1000/s/237942810752/scratchpad/fondperdu_dl/`).
- **[extrait]** : lu seulement dans l'extrait d'un moteur de recherche, page non ouverte (accès refusé ou non tenté).
- **[déduit]** : raisonnement ou calcul de ma part à partir de choses lues ; à confirmer par le livre d'essai.
- **NV** : non vérifié sur une source.

Limites de cette recherche : le quota de recherches sur Internet de la session a été atteint avant la fin (les témoignages de particuliers en ont souffert) ; le tableau des dimensions de Saal Digital est chargé par un service qui a refusé mes outils ; aucune commande n'a été passée.

---

## 0. En bref

1. **Le fond couvre la page si, et seulement si, il dépasse du format fini.** Le massicot coupe à 1 à 3 mm près. L'application doit donc peindre le fond (et toute photo « bord à bord ») 3 mm au-delà de la coupe, sur les côtés que l'imprimeur demande, et livrer un PDF dont **la taille de page est exactement « format fini + fond perdu »**. C'est cette taille de page que les sites d'imprimeurs contrôlent ; les zones `TrimBox` et `BleedBox` sont à écrire en plus, sans jamais contredire la taille de page.
2. **Ne jamais livrer un PDF au format fini en comptant sur l'imprimeur pour « ajouter le fond perdu »** : selon l'imprimeur, il obtient un liseré blanc (Lulu), un agrandissement de toute la page qui rapproche les textes du bord (Mixam), un miroir, ou un refus. Bookfactory l'accepte mais ne dit pas comment il fabrique le bord manquant.
3. **Il n'existe pas un PDF universel, mais trois familles** : pages simples avec fond perdu sur les quatre côtés (Bookfactory, Blurb, Lulu), pages simples avec fond perdu sur trois côtés et rien côté reliure (WhiteWall, Amazon KDP), **doubles pages d'un seul tenant** (Saal Digital). Plus une quatrième : format fini exact sans fond perdu (Peecho, Prodigi). L'application doit avoir **un modèle de page unique et un profil d'export par imprimeur**.
4. **Le pli est l'endroit où le fond « ne couvre pas » le plus souvent**, et cela dépend de la reliure, pas du PDF :
   - reliure collée ou cousue : environ **6 à 7 mm disparaissent** de chaque côté du pli, les deux moitiés d'une photo en double page « peuvent ne pas se raccorder exactement » (Blurb), et certains imprimeurs **ajoutent une marge blanche côté pli** (Amazon KDP : 3,3 mm) ;
   - ouverture à plat sur papier photo : rien ne disparaît, mais la jonction se voit sur un fond foncé (rainage) et la première page n'est pas au même endroit selon l'imprimeur (**à droite chez Bookfactory, à gauche et collée au carton de couverture chez Saal Digital**).
5. **Découverte dans le configurateur de Bookfactory** [mesuré] : le « Hardcover Flatbook » (ouverture à plat) **n'existe pas en A4 paysage** (seulement A5, Panorama 205×150, Carré 205×205, Standard 205×270, A4 portrait, **Maxi 300×294**, Jumbo 400×294) et il s'arrête à **100 pages** ; le **papier photo véritable n'existe que dans cette reliure**. L'A4 paysage n'existe qu'en reliure collée, sur papier couché, donc avec perte dans le pli. Un album de 150 pages à plat sur papier photo n'est donc pas faisable chez Bookfactory.
6. **Couverture rigide** [mesuré sur les gabarits Bookfactory] : un seul PDF d'une page, **17 mm de rembord** tout autour, plats plus grands que la page (2,5 mm de chasse en haut et en bas), **mors de 10 mm** de chaque côté du dos, dos de 14,5 mm pour 60 pages à plat sur papier photo et de 8 mm pour 60 pages collées sur papier couché 170 g. Le fond doit aller jusqu'au bord du fichier, sinon le carton apparaît sur la tranche.
7. **Fonds sûrs et fonds risqués** : le plus sûr est le blanc du papier ; ensuite un fond clair mais franc (pas en dessous de 5 à 7 % d'encre), ou légèrement texturé. Risqués : gris neutre uni (dérive de teinte, bandes), noir uni (traces de doigts, pli qui marque, noir bouché), teintes très pâles, grands dégradés.
8. **Un livre d'essai de 28 pages** chez chacun des deux imprimeurs, avec des règles graduées imprimées sur chaque bord et au pli, donne en une commande toutes les mesures qui manquent. Contenu page par page au § 7.

---

## 1. Obtenir à coup sûr un fond jusqu'au bord

### 1.1 Les quatre mots à connaître

| Mot | Ce que c'est | Valeurs lues |
|---|---|---|
| **Format fini** (format rogné, *Endformat*, *trim size*) | La taille de la page une fois le livre coupé. | Bookfactory : A4 paysage 297×210 mm, Maxi 300×294 mm [mesuré] |
| **Fond perdu** (*Beschnitt*, *bleed*) | La bande imprimée en plus, autour du format fini, que le massicot enlève. Elle n'existe que pour absorber l'imprécision de la coupe. | 3 mm : Bookfactory, CEWE, WhiteWall, wir-machen-druck ; 3,18 mm (0,125 pouce) : Blurb, Lulu, Amazon KDP ; 2 mm : certains produits [extrait] |
| **Tolérance de coupe** | L'écart admis entre la coupe prévue et la coupe réelle. | CEWE : « The cutting position can vary from this within a production tolerance of 3mm. » ; Lulu : « Allow for a printing trim variance of 0.125 in (3.17 mm). » ; Amazon KDP : « Our allowable variance is 0.125" (3.2mm). » ; Prodigi : environ ±1 mm |
| **Zone de sécurité** | La bande intérieure où l'on ne met ni texte ni visage, parce que la coupe peut y entrer. | WhiteWall et wir-machen-druck : 5 mm ; Blurb : 6 mm ; Amazon KDP : 9,6 mm ; Saal Digital et Prodigi : 10 mm ; Lulu : 12,7 mm |

La règle qui en découle, formulée par Saal Digital [lu] : « please cover the whole page or leave a gap of about 1 cm from the bleed line. Otherwise, you might get edge halos or cut off important elements from your image. » Autrement dit : **un élément va soit jusqu'au bout du fond perdu, soit il reste à 1 cm du bord. Jamais entre les deux.** Dans l'éditeur en ligne de Saal Digital, un objet posé exactement sur la ligne de coupe déclenche cet avertissement : « The image is directly on the bleed line. Avoid this position. White edges may appear in the final product. »

Ce que cela veut dire pour un fond : s'il s'arrête au format fini, il suffit que la coupe tombe 0,5 mm trop à l'extérieur pour qu'un filet blanc apparaisse. Avec 3 mm de fond perdu, il faut une erreur de plus de 3 mm, hors tolérance chez tous les imprimeurs lus.

### 1.2 Les zones du PDF et ce que les imprimeurs lisent vraiment

Un PDF décrit chaque page par des rectangles (page de référence : prepressure.com [lu]) :

| Zone | Rôle | Qui s'en sert |
|---|---|---|
| `MediaBox` | « The MediaBox is used to specify the width and height of the page. » Toujours présente. C'est la « taille de page » qu'affiche n'importe quel lecteur. | Tous les sites d'imprimeurs lus raisonnent en taille de page. |
| `CropBox` | Ce que le lecteur affiche. « For prepress use, the CropBox is pretty irrelevant. » Le groupe GWG recommande de ne pas l'utiliser. | À ne pas écrire (voir plus bas). |
| `TrimBox` | « The TrimBox defines the intended dimensions of the finished page. » | « The imposition programs and workflows that I know all use the TrimBox as the basis for positioning pages on a press sheet. » |
| `BleedBox` | La zone jusqu'où le contenu est gardé. | La plupart des systèmes fixent eux-mêmes le fond perdu et l'ignorent. |
| `ArtBox` | Zone du dessin. | Inutile ici ; PDF/X-4 interdit d'avoir à la fois `TrimBox` et `ArtBox`. |

Valeurs par défaut si une zone manque : `TrimBox` = `CropBox` = `MediaBox`. PDF/X-1a et PDF/X-3 exigent `MediaBox`, `TrimBox` et `BleedBox` ; PDF/X-4 exige `MediaBox` et `TrimBox`.

**Ce que font réellement les imprimeurs lus** :

- **Bookfactory** : ses propres gabarits de contenu (fichiers « Inhalts-PDF-Musterdatei » générés par son site) n'ont **que la `MediaBox`** : 306×300 mm pour le Maxi 300×294, 303×216 mm pour l'A4 paysage, avec le texte « Endformat 300 x 294 mm / PDF-Grösse: 306 x 300 mm / 3 mm Beschnitt » [mesuré]. Ni `TrimBox` ni `BleedBox`. La consigne est : « Richte anschliessend in deinem Layoutprogramm die Seitengrösse so ein, dass sie mit dem Muster-PDF übereinstimmt. » Bookfactory juge donc sur la **taille de page**.
- **Lulu** : « Page size must be 0.25 in (6.35 mm) larger in both width and height than the book's trim size. » et « If the system recognizes that your PDF does not include the bleed, it automatically adds the missing bleed area. » Détection par la taille de page.
- **Blurb** : « Your PDF's page size must match your chosen trim size exactly. » (la taille donnée par son calculateur, fond perdu compris).
- **Amazon KDP** : « set the page size to 6.125 x 9.25 inches » pour un format fini de 6×9.
- **WhiteWall** : après l'envoi, « If the dimensions differ, the required and uploaded dimensions will be displayed so that you can recognize the difference. »
- **Saal Digital** : gabarits dont la ligne 1 est « the raw format of the inner pages including bleed » et la ligne 2 « the final format ». Le générateur libre « fotobuch » écrit `MediaBox`, `TrimBox` et `BleedBox` « matching what InDesign would produce » et son auteur dit que l'aperçu de Saal Digital l'a accepté « without any issues ».

**Conclusion pratique** [déduit] :

1. `MediaBox` = format fini + fond perdu demandé par l'imprimeur, au dixième de millimètre. C'est la zone qui décide.
2. `TrimBox` = le format fini, centré comme il faut dans la `MediaBox`. Elle sert à l'imposition chez les imprimeurs qui la lisent, et elle est obligatoire en PDF/X-4.
3. `BleedBox` = `MediaBox`.
4. **Pas de `CropBox`.** Un générateur qui écrit une `CropBox` égale au format fini fait afficher une page « sans fond perdu » par tous les lecteurs, et un site qui lit la `CropBox` conclura qu'il n'y en a pas. C'est un piège connu des exports maison. NV sur un cas réel chez un imprimeur de livres photo.
5. Toutes les pages à la même taille et dans le même sens (exigence de Bookfactory, déjà notée dans le rapport des imprimeurs).

### 1.3 Faut-il des traits de coupe ?

**Non, chez aucun imprimeur de livres photo lu.**

- Bookfactory : « keine Schnitt-, Druck- oder Passermarken ».
- Saal Digital : « Please do not use register or crop marks ».
- CEWE : « Do not use/set any cut marks when designing your book - they might be printed and shown in your book. »
- Prodigi : « Don't add bleed or crop marks — our system generates these automatically. »

Les traits de coupe servent à un imprimeur qui pose lui-même les pages sur une grande feuille. Les services automatisés posent les pages d'après la taille du PDF ; des traits agrandissent la page (elle n'a plus la bonne taille) ou s'impriment.

### 1.4 Que se passe-t-il quand le PDF arrive au format fini, sans fond perdu ?

| Imprimeur | Ce qu'il fait | Phrase |
|---|---|---|
| **Lulu** | **Liseré blanc** | « Because the system cannot generate new content, this results in a white 0.125 in (3.17 mm) border around your page. » et « If there is trim variance during binding, the white border from the non-bleed file will show at your book's edge. » |
| **Bookfactory** | Accepte, fabrique le bord lui-même | « Nach dem Hochladen der Druckdaten wird von uns das PDF analysiert und der benötigte Beschnitt automatisch hinzugefügt. » Il faut cocher « automatisch Beschnitt generieren ». « Sind keine Elemente an der Endformatkante platziert, wird der Beschnittbereich weiss, bzw. in der Hintergrundfarbe deines Dokuments generiert. » **Ce qu'il fait d'une photo ou d'un fond qui touche le bord n'est pas dit** (agrandissement, miroir, étirement) : NV. |
| **Mixam** | Agrandit ou met en miroir | Agrandissement automatique du fichier à la taille avec fond perdu [extrait] ; sur demande, miroir : « duplicat[ing] the outer 3mm of your artwork and reflect[ing] it into the bleed area », avec cette réserve : « on complex images or artwork, the mirror can create angles, especially if you have linear objects falling into the bleed area » [extrait, page inaccessible à mes outils]. |
| **Peecho, Prodigi** | Demandent le format fini exact | « Do not add bleed or cut marks, as our system will automatically generate these. » Méthode non dite : NV. Prodigi impose en contrepartie « a 10mm safety margin on all sides of every page ». |
| **Blurb** | Échec ou impression fausse | « Files that don't meet these specs may fail to upload or print incorrectly. » |
| **WhiteWall** | Signale l'écart | Affiche dimensions demandées et dimensions reçues ; pas de coche verte. |
| **Amazon KDP** | Marge blanche | Sans fond perdu, bord blanc ; et même avec, voir § 2.1. |

**Pourquoi l'agrandissement automatique est dangereux** [déduit, calcul] : une page A4 paysage de 297×210 mm agrandie pour remplir 303×216 mm grossit de 2,0 % en largeur et de 2,9 % en hauteur. Si l'agrandissement est proportionnel et calé sur le plus grand des deux (2,9 %), un texte placé à 5 mm du bord gauche se retrouve à **0,9 mm** de la coupe ; calé sur 2,0 %, à 2,1 mm. Pour le Maxi 300×294 (2,0 % dans les deux sens), un texte à 5 mm se retrouve à 2,0 mm. Une marge de sécurité de 5 mm ne survit donc pas à un agrandissement automatique ; une marge de 10 mm, si (il reste 6 à 7 mm).

**Pourquoi le miroir est dangereux** : sans effet sur un aplat uni, visible sur une photo (un coude, une main dédoublée) et sur toute ligne qui arrive en biais au bord.

**Règle** : l'application fournit toujours elle-même le fond perdu. L'option « format fini » n'est à utiliser que pour un imprimeur qui l'exige (Peecho, Prodigi), et alors avec 10 mm de zone de sécurité.

---

## 2. Le côté du pli, selon la reliure

### 2.1 Dos carré collé (reliure collée ; « Klebebindung » chez Bookfactory)

Les feuilles sont fraisées et collées par la tranche. La page ne s'ouvre pas jusqu'au fond.

- **Ce qui disparaît** :
  - Prodigi : « The binding gutter will hide approximately 6mm of content where pages meet the spine. »
  - wir-machen-druck (gabarit de livre à couverture rigide, A4) : « Bitte beachten Sie, dass der Umschlag direkt an der ersten und letzten Inhaltsseite verklebt wird. Legen Sie innerhalb der ersten 7 mm bitte keine wichtigen Daten wie Texte oder Bilder an. Für ein gelungenes Druckergebnis ist dieser Abstand auf allen Inhaltsseiten einzuhalten. » La première et la dernière page sont donc **collées sur 7 mm** à la garde.
  - Guides américains : environ 6 mm perdus, et davantage en apparence parce que la page se courbe ; fourchette de 6 à 13 mm selon l'épaisseur [extrait].
- **Marges conseillées côté pli selon l'épaisseur** :
  - Lulu : moins de 60 pages, 13 mm ; 61 à 150 pages, 16 mm (19 mm si fond perdu) ; 151 à 400 pages, 25 mm (29 mm).
  - Amazon KDP : 24 à 150 pages, 9,6 mm ; 151 à 300 pages, 12,7 mm.
- **Marge blanche imposée** : Amazon KDP écrit « To accommodate the binding process, we add about .13" (3.3 mm) of white space to the inside margin for full bleed color ink books. » et « The white space is an expected part of printing and may appear even if the margins are set correctly. » C'est exactement le cas redouté : **un fond prévu jusqu'au pli, et un filet blanc au pli ajouté par l'imprimeur.** Rien de tel n'est écrit chez Bookfactory : NV, à demander.
- **Fond perdu côté pli** : les usages divergent.
  - Bookfactory : gabarit avec 3 mm sur les **quatre** côtés, pli compris [mesuré].
  - WhiteWall : « The inner pages have a bleed of 3 mm at the top, bottom, and outside. » et « On the respective page facing inward, both the bleed and the margin are 0 mm. » ; « no bleed should be added on the binding side ».
  - Amazon KDP : largeur = format fini + un seul fond perdu (côté extérieur).
- **Photo sur double page** : Blurb prévient que ses pages sont imprimées en feuilles séparées et que « two-page spreads may not match up precisely ». Avec 6 mm cachés de chaque côté, un visage au pli est perdu, un horizon se décale.
- **Fond uni** : c'est le cas favorable. Si les deux pages ont la même couleur et que le fond va jusqu'au pli (et dans le fond perdu intérieur quand l'imprimeur en demande un), le pli est couvert, sauf marge blanche imposée (à demander) et sauf écart de teinte entre deux feuilles (§ 4).

### 2.2 Cousu (« Fadenheftung »)

Cahiers pliés et cousus. S'ouvre mieux que le collé, mais pas à plat ; la perte au pli est plus faible, du même ordre pour un papier épais. Bookfactory : 24 à 400 pages par 4 ; **ni A4 paysage ni Maxi dans cette reliure** (formats proposés : A5, Panorama, Carré, Standard, A4 portrait) [mesuré dans le configurateur] ; pas de papier photo. Sans intérêt pour l'album visé. Valeur de la perte au pli : NV.

### 2.3 Ouverture à plat sur papier photo (« Flatbook », « Layflat », « leporello »)

- **Construction** : chaque double page est un seul tirage, rainé ou plié au milieu, et les tirages sont contrecollés dos à dos.
  - Saal Digital : « two pages are glued together, giving each page a thickness of 0.36 mm » ; « there is no fold, curve, or visible gutter where the two pages meet ».
  - Bookfactory : « Flatbook — Moderne et stylé — double page plate et continue sans couture » ; l'épaisseur que j'ai déduite de ses gabarits est la même que chez Saal Digital : 0,18 mm par page, soit 0,36 mm par feuillet [mesuré, § 3.2].
  - Red Tree Albums : « Our layflat album spreads are creased rather than cut in the center. »
- **Rien ne disparaît dans le pli.** Prodigi : « Layflat books eliminate gutter loss ».
- **Ce qui peut quand même mal tourner au pli** :
  - **Rainage visible sur fond foncé.** Red Tree Albums : « Silver-halide photographic papers […] are susceptible to slight tonal shifts in the crease when photos span the centerline. This is most commonly seen in dark shadows or where the crease may show a slight blue tint. To avoid the possibility of this, simply leave the center of your spreads white. » et « Creases can experience wear over time as an album is repeatedly opened and closed. » Un avis de client affiché par Saal Digital (17.10.2026) parle d'un livre avec « almost no visible crease » : presque.
  - **Jonction décalée quand le PDF est en pages simples** (Bookfactory) [déduit] : l'imprimeur doit réunir la page de gauche et la page de droite sur un même tirage ; il jette pour cela les 3 mm de fond perdu intérieurs de chacune. Si la pose ou le rainage se décale d'un millimètre, le pli ne tombe plus sur la jonction : une bande d'un millimètre de la page voisine passe de l'autre côté. Invisible si les deux pages ont le même fond ; visible si le fond change au pli. Tolérance réelle : NV, à mesurer (page 20-21 du livre d'essai).
  - **Ce que l'application doit mettre dans le fond perdu intérieur** [déduit] : la suite de la page voisine (c'est ce que fait un logiciel de mise en pages en « pages en vis-à-vis »), jamais un miroir, jamais du blanc.
- **Première et dernière pages** :
  - **Bookfactory, Hardcover Flatbook** : le schéma du site ne montre **aucune page de garde** ; la « première page de contenu » est le premier feuillet après le carton de couverture. Le gabarit de contenu de 60 pages contient 60 pages simples numérotées « Seite 1 » à « Seite 60 » [mesuré]. Lecture la plus probable [déduit] : page 1 seule à droite, face à l'intérieur de la couverture, puis doubles pages 2-3, 4-5, …, page 60 seule à gauche. Si la page 1 est collée ou non au carton : NV.
  - **Saal Digital** : « The inside of the front and back cover will also be printed. If you want it to be white, please leave the first page of the first spread and the last page of the last spread empty. » et « begin your Photo Book design directly on the first left-hand page ». Donc **la première page est à gauche, collée à l'intérieur de la couverture**, et tout le livre est fait de doubles pages : 1-2, 3-4, … Le PDF contient une page par double page : « It is important that we receive every double page as a page in the PDF. »
  - **Conséquence** : entre les deux imprimeurs, **toutes les doubles pages sont décalées d'une page**. Une photo panoramique prévue sur 2-3 chez Bookfactory tombe sur deux doubles pages différentes chez Saal Digital si l'on envoie le même contenu. Le profil d'imprimeur doit porter cette règle.

### 2.4 Reliure collée à couverture rigide chez Bookfactory : pages de garde

Schéma « Hardcover — Klebebindung oder Fadenheftung » [lu sur l'image du site] : une **page de garde** (*Vorsatzpapier*, « Feuillet de garde ») relie le bloc à chaque plat ; la « première page de contenu » est une **page de droite**, face à la garde volante. L'assortiment précise : « Papiers de garde — Relie le corps du livre à la couverture : Blanc pur, noir ». Les gardes ne s'impriment donc pas : **le fond de l'album ne peut pas couvrir l'intérieur de la couverture ni la garde** ; on choisit seulement blanc ou noir. À comparer à die Umweltdruckerei : les faces intérieures de la couverture « komplett unbedruckt bleiben, da dort das Vor- und Nachsatzpapier verklebt wird », et à Blurb : « all Blurb hardcover books come with a white end sheet at the front and back of the book ».

Autres règles lues sur la première page : CEWE, « The first content page of your book will be a single page on the right […] the last page in your book will be a single page on the left » ; Blurb, « Your book should start with a single page, followed by two-page spreads, and end with a single page. »

### 2.5 Tableau des pièges par reliure

| Reliure | Fond uni jusqu'au pli | Photo traversant le pli | Texte et visages | Première page | Pièges propres |
|---|---|---|---|---|---|
| **Collée, couverture rigide** (Bookfactory A4 paysage, papier couché, 16 à 400 p.) | Possible si l'imprimeur n'ajoute pas de blanc au pli (NV chez Bookfactory ; 3,3 mm chez KDP) | À éviter : environ 6 mm cachés de chaque côté, raccord imprécis | À 15 mm du pli au moins de 60 à 150 pages | À droite, face à une garde blanche ou noire | Première et dernière pages collées sur environ 7 mm ; garde non imprimable ; pas de papier photo |
| **Cousue** | Comme collée | Un peu mieux, pas à plat | 12 à 15 mm | À droite | Pas en A4 paysage ni en Maxi chez Bookfactory |
| **À plat, pages simples dans le PDF** (Bookfactory Flatbook, Maxi 300×294, papier photo, 16 à 100 p.) | Oui | Oui ; le fond perdu intérieur doit contenir la suite de la page voisine | À 10 mm du pli (rainage) | À droite (très probable), sans garde | Jonction décalée si le fond change au pli ; rainage visible sur le foncé ; 100 pages au plus |
| **À plat, doubles pages dans le PDF** (Saal Digital, papier photo, 26 à 160 p.) | Oui, par construction | Oui, d'un seul tenant | À 10 mm du pli | **À gauche, collée au carton** | Doubles pages décalées d'une page par rapport à Bookfactory ; valeur du fond perdu NV |
| **À plat, trois côtés** (WhiteWall) | Oui si le fond va exactement au bord intérieur | NV | 5 mm | NV | 0 mm de fond perdu côté reliure : un PDF à quatre côtés est refusé ou mal lu |

---

## 3. La couverture rigide

### 3.1 Les types

- **Imprimée et pelliculée** (« Laminé mat », « Laminé doux au toucher », « Laminé brillant » chez Bookfactory) : c'est la seule qui se fournit en PDF. L'image est imprimée sur une feuille, pelliculée, collée sur trois cartons (plat arrière, dos, plat avant) et **rabattue** autour.
- **Pleine toile, cuir, « reliure deluxe »** : pas de PDF. Bookfactory : « Les couvertures de luxe ne peuvent être conçues que dans le Cover Designer. » Saal Digital : « special covers only allow text and clipart, not image files » et pas d'envoi en PDF.
- **Jaquette** : non mentionnée chez Bookfactory ni chez Saal Digital sur les pages lues ; proposée par Blurb. NV ailleurs.

### 3.2 Construction du fichier chez Bookfactory [mesuré sur les gabarits]

Gabarit « Umschlags-PDF-Musterdatei », une seule page, texte du gabarit : « 17 mm Beschnitt », « Falz / Gelenk 10 mm », « Umschlag Rückseite aussen », « Umschlag Vorderseite aussen », « Achten Sie darauf, dass Sie Bilder und Gestaltungsobjekte bis in den Beschnitt (Aussenkannte des orangen Bereich) ziehen. »

Exemple : Hardcover Flatbook, Maxi 300×294, papier photo mat, 60 pages. Fichier de 656,46 × 333 mm ; de gauche à droite :

| Zone | De … à … (mm) | Largeur |
|---|---|---|
| Rembord gauche | 0 à 17 | 17 |
| Plat arrière (4e de couverture) | 17 à 311 | 294 |
| Mors arrière | 311 à 321 | 10 |
| **Dos** | 321 à 335,46 | 14,46 |
| Mors avant | 335,46 à 345,46 | 10 |
| Plat avant (1re de couverture) | 345,46 à 639,46 | 294 |
| Rembord droit | 639,46 à 656,46 | 17 |

En hauteur : 17 mm de rembord, 299 mm visibles, 17 mm de rembord. Le « format fini » de la couverture (622,5 × 299 mm) est donc **plus grand que deux pages** : 299 mm de haut pour une page de 294 (**chasse de 2,5 mm** en haut et en bas [déduit]) et 304 mm par plat, mors compris, pour une page de 300.

Formule que l'application peut reproduire, à vérifier à chaque fois contre le gabarit :

- largeur du fichier = 2 × 17 + 2 × (largeur de page + 4) + dos ;
- hauteur du fichier = 2 × 17 + hauteur de page + 5.

Vérifiée sur l'A4 paysage collé, 60 pages : 2 × 17 + 2 × 301 + 8 = 644 mm ; 34 + 215 = 249 mm [mesuré : 643,95 × 249].

**Largeur du dos lue dans les gabarits** [mesuré] :

| Produit | Pages | Dos (mm) |
|---|---|---|
| Flatbook, Maxi, papier photo 180 g | 16 | 6,5 |
| | 24 | 8,0 |
| | 28 | 8,7 |
| | 60 | 14,5 |
| | 100 | 21,7 |
| Collé, A4 paysage, Magno Satin 170 g | 28 | 6,0 |
| | 60 | 8,0 |
| | 100 | 10,8 |
| | 150 | 14,4 |
| Collé, A4 paysage, Magno Satin 200 g | 100 | 11,8 |

Soit environ **3,6 mm + 0,18 mm par page** à plat sur papier photo, et environ **3,8 mm + 0,07 mm par page** en collé sur 170 g (pas tout à fait linéaire) [déduit]. Ces formules ne servent qu'à l'aperçu dans l'application : **la valeur à utiliser est celle du gabarit**, que l'on télécharge une fois le nombre de pages arrêté (« Die finale Grösse des Umschlags kannst du somit erst ermitteln, wenn die exakte Seitenzahl und die Produktkonfiguration bekannt ist. »).

### 3.3 Chez les autres, pour situer

| Imprimeur | Rembord | Mors | Divers |
|---|---|---|---|
| Bookfactory [mesuré] | 17 mm | 10 mm | Chasse 2,5 mm |
| Amazon KDP | « 0.51" (15 mm) past the edge of the front cover » | « a 0.4" (10 mm) space between the spine and safe area » | Textes à 16 mm du bord ; carton de 2 mm |
| Lulu | 0,75 pouce (19 mm) | « a fold about 0.25" (6mm) from the spine » | Chasse 3 mm, pouvant aller jusqu'à 6 mm |
| wir-machen-druck | 15 mm | NV | Sécurité 5 mm |
| die Umweltdruckerei | 20 mm | « Einbrennfalz je 8 mm » | Hauteur = page + 5 mm ; dos imprimable en entier |
| WhiteWall | 10 mm | « protrudes 10 to 12 mm from the spine onto the cover » | Sécurité 5 mm ; 2 mm de chaque côté du dos ; corps 11 pt au moins sur le dos |
| CEWE | 10 mm | NV | |
| Mixam [extrait] | 20 mm | 0,2 pouce (5 mm) | Chasse 3 mm |
| IngramSpark [extrait] | 15 mm | 13 mm | |
| Saal Digital | NV | Gabarit avec « the fold area of the cover » et « the spine of the book » | Un seul PDF pour toute la couverture |

Les valeurs diffèrent d'un imprimeur à l'autre : **la couverture est toujours un profil par imprimeur**, jamais une formule générale.

### 3.4 Ce qui bouge à la fabrication

- Lulu : « the images on your cover can shift up to 0.125 inches in any direction » ; Lulu ne peut pas « guarantee perfect centering », l'image arrive « within 0.25 inches of its designed position ».
- Bookvault : « Small manufacturing tolerances during printing and binding can cause the spine artwork to move slightly to either side. » ; texte sur le dos à partir d'un dos « of around 10mm or more » ; « text placed on a narrow spine may shift slightly onto the front or back cover ».
- Une erreur de 1 à 2 mm sur la largeur du dos suffit à décaler visiblement tout le décor [extrait].
- Témoignage (générateur « fotobuch », Saal Digital) : « The only issue I had sometimes was that I did not know their spine widths exactly, so I had to tweak the `config.book.spine_mm` setting a few times to get the preview to look right. »

### 3.5 Erreurs classiques

1. **Le fond ne tourne pas autour du carton** : le fond s'arrête au bord du plat au lieu d'aller au bord du fichier. Lulu : sans prolongement dans le rembord, « the outside edge may be visible ». Règle : fond et image jusqu'au bord extérieur du fichier, sur les quatre côtés.
2. **Titre décentré sur le plat avant** [déduit du gabarit] : le plat avant visible va du mors au bord (345,46 à 639,46 dans l'exemple, centre à 492,5 mm). Centrer le titre sur « la moitié droite de la couverture finie », c'est-à-dire du milieu du dos au bord du plat (328,23 à 639,46, centre à 483,8 mm), le décale de **8,6 mm vers le dos** ; l'écart vaut la moitié de (demi-dos + mors) et grandit avec le nombre de pages. Il faut centrer sur le plat, mors exclu.
3. **Texte du dos décentré ou qui déborde** : garder 2 mm (WhiteWall) à 3 mm (Lulu) de chaque côté du texte ; pas de texte sur un dos de moins de 10 mm (Bookvault). Dos de 8 mm pour 60 pages collées : pas de texte, ou très petit.
4. **Dos d'une autre couleur que les plats** : le moindre décalage se voit comme une bande de travers. Bookvault : les changements francs de couleur entre le dos et les plats, et les cadres qui dépendent d'un alignement précis, rendent le décalage plus visible. Pour l'album : **même fond sur les plats, les mors et le dos**.
5. **Texte ou visage dans le mors** : la couverture y est creusée et pliée à chaque ouverture.
6. **Couverture faite avant d'arrêter le nombre de pages** : le dos change, donc tout le fichier.
7. **Cadre ou filet près du bord du plat** : Lulu, « Avoid designing with borders placed close to your book's edge. »

---

## 4. Les couleurs d'un fond plein

Un aplat est ce qui révèle le plus les défauts : l'œil n'a rien d'autre à regarder.

### 4.1 sRVB ou CMJN

| Imprimeur | Demande | Phrase ou fait |
|---|---|---|
| Saal Digital (papier photo) | sRVB | « Always use sRGB for your data. » ; refuse « Image files in CMYK or ECI colour space » |
| CEWE (papier photo) | sRVB | « RGB silver halide printing » ; « you should work in sRGB colour mode » |
| WhiteWall | sRVB | « Change color space to RGB (not CMYK!) » |
| Prodigi | RVB | « Submitting CMYK files instead of RGB causes colour shifts. » |
| Bookfactory | RVB ou CMJN | « Wenn du ein PDF mit RGB-Bildern übermittelst, führen wir eine automatische Konvertierung in den CMYK-Farbraum (ISO coated V2 300%) durch. » Profil fourni : `ISOcoated_v2_300_eci.icc`. |
| Blurb | CMJN | « Convert colors to CMYK. » ; profil fondé sur GRACoL2006 |

**Pour l'application : tout en sRVB, profil déclaré, aucune conversion en CMJN dans le navigateur** (ce que disait déjà le rapport technique). C'est ce que demandent quatre imprimeurs sur six et ce qu'accepte Bookfactory. Un point reste à éclaircir : Bookfactory annonce une conversion en CMJN pour tout PDF en RVB ; est-ce vrai aussi pour son **papier photo véritable**, qui s'expose normalement en RVB ? NV, question à poser.

Écran contre papier, pour fixer les attentes : Saal Digital, « the final product will never match the brightness and brilliance of a monitor » ; Bookfactory, « Bei normalen Desktop-Bildschirmen wird es immer Abweichungen zum Druck geben. »

### 4.2 Papier photo argentique contre impression numérique

- **Papier photo (exposition d'un papier Fujifilm)** : ton continu, pas de trame, donc pas de bandes de trame dans un aplat ; en revanche la neutralité dépend de la chimie du jour. Saal Digital : « If a greyscale image in the RGB colour space does not have identical colour values, a colour cast can occur in the image. » Dérive de teinte d'une double page à l'autre : NV, à mesurer (pages 2-3, 16-17 et 26-27 du livre d'essai).
- **Impression numérique (HP Indigo, papiers couchés de Bookfactory en reliure collée)** : quatre encres tramées. Les bandes y sont le défaut typique des aplats : « especially acute on areas of flat tints » (article technique de Global Graphics, à propos des presses numériques) ; lors d'une conversion de couleur, « the rounding off of color values can lead to visible banding ». Certaines presses ont du mal à tenir une teinte unie sur de grandes surfaces (Mohawk) [extrait]. Un gris fait de quatre encres peut tirer vers une couleur ; Bookfactory affirme l'inverse pour ses images en noir et blanc : « Wir garantieren das beste Grauerlebnis ohne Farbstiche. » NV pour un aplat.
- Blurb reconnaît la variabilité : « Digital printing is still a mechanical process, and each machine is different. »

### 4.3 Noir

- **Bookfactory** : « Wenn du in deinem Projekt schwarze Flächen verwenden willst, achte bitte darauf, dass diese 4-farbig anlegt werden. […] 100% Black, 70% Cyan, 70% Magenta, 70% Yellow » ; « Ein einfarbiges Schwarz (100% Black im CMYK-Farbraum) wirkt im Druck eher gräulich. » Cela concerne un fichier en CMJN. Un noir sRVB (0, 0, 0) est converti par l'imprimeur en noir à quatre encres [déduit] ; résultat réel NV.
- **Blurb** : texte en noir seul, « Set body text to 100% black ink, not rich (four-color) black » (un texte en quatre encres bave au moindre défaut de repérage).
- **Noir bouché** : un utilisateur de Blurb (forum Adobe, 1er juin 2020) a reçu un fond « much darker » qu'à l'écran, avec un texte presque illisible ; Blurb a répondu que les couleurs hors gamme « may not always print in the same way » et « please always order a single proof copy before placing a large order ».
- **Fragilité d'une page noire** : traces de doigts, rayures, transfert d'encre sur la page d'en face (signalés dans des tests de livres) [extrait] ; rainage qui blanchit ou bleuit au pli sur papier photo (Red Tree Albums, § 2.3).

### 4.4 Aplats très clairs

- Un imprimeur britannique : « We cannot guarantee that ink below 5% will appear on the final output so we recommend using a tint between 5% and 7% for best results. » [extrait]
- Conseils pour presses numériques : éviter les grandes surfaces d'un seul gris, partir de 20 % plutôt que de 10 % (CreativePro) [extrait, page inaccessible].
- Sur papier photo, une teinte très pâle s'imprime, mais la moindre dominante se voit : NV.

### 4.5 Fonds sûrs, fonds risqués [synthèse, en partie déduite]

| Fond | Risque | Avis |
|---|---|---|
| **Blanc du papier** (pas de fond) | Aucun | Le plus sûr. Et le seul qui rende sans objet la question du liseré blanc. |
| **Clair et franc** (beige, crème, gris chaud dont chaque composante sRVB reste sous 235 environ) | Faible ; légère dérive d'une feuille à l'autre | Bon choix par défaut si l'on veut un fond. À confirmer par l'essai. |
| **Clair légèrement texturé** (grain de papier, bruit très léger) | Très faible | Le grain casse les bandes et masque les petites dérives. Remède classique contre les bandes [extrait]. |
| **Très pâle** (moins de 5 % d'encre, par exemple sRVB 250, 248, 245) | Teinte absente, inégale ou différente d'une page à l'autre en numérique | À éviter. |
| **Gris neutre uni** | Dominante colorée, bandes en numérique | Risqué. Si l'on y tient : R = V = B strictement égaux (Saal Digital), jamais sur tout le livre. |
| **Noir ou très foncé uni** | Doigts, rayures, pli marqué, noir bouché, transfert | À réserver à quelques pages ; pas de photo sombre posée dessus ; rien de foncé au pli sur papier photo. |
| **Grand dégradé** | Bandes | À éviter comme fond. |
| **Fond différent à gauche et à droite** | Jonction décalée au pli | À éviter en ouverture à plat tant que l'essai n'a pas mesuré le décalage. |
| **Cadre ou filet le long du bord** | Coupe de travers visible | À éviter à moins de 10 mm du bord. |

### 4.6 Profil incorporé

Le PDF doit dire que ses couleurs sont en sRVB (profil incorporé ou espace `ICCBased`), et les photos qui portent un autre profil (Display P3, Adobe RVB) doivent le garder ou être converties : c'est déjà le point 2 du rapport technique. Un aplat dessiné par l'application doit être écrit **dans le même espace que les photos** ; sinon un beige « DeviceRGB » et une photo sRVB peuvent être traités différemment par l'imprimeur [déduit]. Les profils de simulation que Saal Digital fournit pour son papier Fujifilm servent à l'aperçu à l'écran et ne s'incorporent pas : « For soft proofing, the ICC profile should not be embedded in the file. »

---

## 5. Retours d'expérience

Honnêtement : **peu de témoignages de particuliers ayant fourni leur propre PDF à un imprimeur de livres photo sont accessibles**, et aucun pour Bookfactory « PDF-to-Book » ni pour WhiteWall. Ce qui a été trouvé :

| Qui, où, quand | Ce qui s'est passé |
|---|---|
| Auteur du générateur libre « fotobuch », PDF maison chez **Saal Digital** (documentation en ligne) | Fond perdu de 3 mm, trois zones écrites ; « I tested the output with Saal Digital's online preview tool and it passed without any issues. » ; sept livres imprimés. **Seule difficulté : la largeur du dos**, réglée en plusieurs essais d'aperçu. |
| Forum Adobe, Lightroom et **Blurb / CreateSpace**, 22 janvier au 2 février 2018 | L'export PDF du module Livre de Lightroom fait 7,875 × 10 pouces, « and has no bleed or trim lines », quand l'imprimeur demande 8,125 × 10,25. Un PDF **plus petit que le format fini** : le cas typique d'un export qui semble bon à l'écran. Corrigé en refaisant la page à la bonne taille. |
| Forum Adobe, **Blurb**, 1er au 11 juin 2020 | Fond imprimé « much darker » que prévu, texte illisible ; Blurb : couleurs hors gamme remplacées sans avertissement, l'aperçu PDF « is not what is sent to our printer », commander d'abord un exemplaire d'épreuve. |
| **Amazon KDP**, page d'aide sur les défauts d'impression | Bord blanc côté pli considéré comme normal (3,3 mm ajoutés) ; décalage admis de 3,2 mm ; « Spine not centered » parmi les défauts courants. |
| **Lulu**, page d'aide | Liseré blanc de 3,17 mm si le fichier n'a pas de fond perdu ; image de couverture pouvant bouger de 3,2 mm. |
| Test du livre **Blurb** par Tom's Guide | Couverture qui commence à se fendre, transfert d'encre entre pages, noirs trop denses [extrait ; article non lisible par mes outils]. |
| Blog d'un courtier en impression | Texte du dos décentré, jugé « pas assez grave pour réimprimer », déjà présent l'année précédente [extrait]. |
| Réponse d'**Onlineprinters** à un client (Trusted Shops) | Écart de coupe reconnu, « dans la tolérance annoncée » [extrait]. |
| **PCtipp** 2025 et 2026 (livres faits avec les logiciels des imprimeurs, pas en PDF) | Bookfactory : « Das gelieferte Buch wirkt äusserst beständig », matériaux « ein grosser Pluspunkt » ; aucun défaut de coupe ou de pli signalé chez les sept imprimeurs. Smartphoto (leporello) : « Es gibt somit keine Wölbung im Falz, durch die Bildinhalte verschwinden. » |
| Forum de PrestoPhoto, « Disappointed with how the book was put together » | Fil repéré, illisible par mes outils : NV. |

Ce que ces retours ont en commun : **les accidents viennent de la taille du fichier (page trop petite, fond perdu absent), du dos, et des couleurs foncées** ; aucun ne rapporte un liseré blanc avec un fichier correctement doté de fond perdu.

---

## 6. La recette : ce que l'application doit produire

### 6.1 Un modèle de page unique

| Règle | Valeur | D'où elle vient |
|---|---|---|
| Format fini | Celui du produit de l'imprimeur, au dixième de millimètre | Gabarit |
| **Débord interne** | Tout fond et toute photo « bord à bord » sont composés **5 mm au-delà du format fini, sur les quatre côtés** ; chaque profil d'export n'en garde que ce qu'il lui faut | Couvre 3 mm, 3,18 mm et un éventuel 5 mm [déduit] |
| Débord côté pli | Il contient **la suite de la page voisine** (pour une photo en double page) ou le même fond ; jamais de miroir ni de blanc | § 2.3 |
| Zone de sécurité, bords extérieurs | **10 mm** pour les textes, visages et bords de photos non perdues ; plancher absolu 5 mm | Saal Digital et Prodigi 10 mm ; WhiteWall 5 mm ; résiste à un agrandissement automatique |
| Zone interdite | Rien entre 0 et 5 mm du bord : un élément va au bout du débord ou reste en deçà de la zone de sécurité | Saal Digital |
| Zone de sécurité côté pli, reliure collée | **15 mm** de 60 à 150 pages (20 mm au-delà) ; aucun élément important sur la bande de 7 mm | Lulu 16 à 19 mm, KDP 9,6 à 12,7 mm, Prodigi 6 mm cachés, wir-machen-druck 7 mm |
| Zone de sécurité côté pli, ouverture à plat | **10 mm** pour les textes et les visages ; les photos peuvent traverser | Rainage ; [déduit] |
| Cadres et filets parallèles au bord | Interdits à moins de 10 mm du bord | Lulu ; coupe de travers |
| Photo sur double page, reliure collée | Refusée par défaut, ou acceptée avec avertissement et sans sujet à moins de 15 mm du pli | Blurb, Prodigi |
| Photo sur double page, à plat | Autorisée ; pas de visage à moins de 10 mm du pli ; éviter les zones très sombres au pli | Red Tree Albums |
| Fond | Le même sur les deux pages d'une double page, par défaut | § 2.3 |
| Résolution | 300 ppp au format posé, débord compris ; alerte sous 220 ppp | Bookfactory |
| Couleur | sRVB partout, profil déclaré ; aplats dans le même espace que les photos ; gris à R = V = B | § 4 |
| Texte | 8 pt au moins (10 pt avec empattements), filets de 1 pt au moins ; texte noir en (0, 0, 0) | Saal Digital (déjà au rapport des imprimeurs) |
| Marques | Aucune : ni traits de coupe, ni repères, ni barres de couleur | Tous |
| Nombre de pages | Pair ; multiple imposé par le profil (2 chez Bookfactory en collé et à plat, 4 en cousu et chez WhiteWall) | Configurateur [mesuré] |

### 6.2 Un profil par imprimeur

Chaque profil dit : pages simples ou doubles pages ; fond perdu par côté ; première page à droite ou à gauche ; pages de garde imposées ; pas du nombre de pages, minimum et maximum ; géométrie de la couverture ; largeur du dos (table ou saisie d'après le gabarit).

**Profil A — Bookfactory, Hardcover Flatbook, Maxi 300×294, papier photo** [mesuré sauf mention]

- Contenu : pages simples. `MediaBox` 306 × 300 mm ; `TrimBox` en retrait de 3 mm sur les quatre côtés ; `BleedBox` = `MediaBox` ; pas de `CropBox`.
- Fond perdu de 3 mm **sur les quatre côtés, pli compris**.
- Première page à droite [déduit du schéma], sans garde ; doubles pages 2-3, 4-5, … ; 16 à 100 pages par 2.
- PDF/X-4 demandé ; contrôle réel NV.
- Couverture : PDF d'une page de (2 × 17 + 2 × 304 + dos) × 333 mm ; mors de 10 mm de part et d'autre du dos ; fond jusqu'au bord du fichier ; dos lu dans le gabarit (14,5 mm à 60 pages, 21,7 mm à 100).

**Profil B — Bookfactory, Hardcover collé, A4 paysage 297×210, papier couché** [mesuré sauf mention]

- Contenu : `MediaBox` 303 × 216 mm, mêmes zones ; fond perdu de 3 mm sur les quatre côtés.
- Première page à droite, face à une garde blanche ou noire non imprimable ; 16 à 400 pages par 2 (370 au plus en 200 g).
- Sécurité de 15 mm côté pli ; pas de photo sur double page par défaut.
- Couverture : (2 × 17 + 2 × 301 + dos) × 249 mm ; dos de 8 mm à 60 pages, 10,8 à 100, 14,4 à 150 (Magno Satin 170 g).

**Profil C — Saal Digital, ouverture à plat sur papier photo**

- Contenu : **une page de PDF par double page** ; largeur = 2 × largeur de page + fond perdu extérieur de chaque côté ; hauteur = hauteur + fond perdu en haut et en bas. Aucun fond perdu au pli (il est au milieu de la page).
- Valeur du fond perdu et dimensions exactes par format : **NV** (tableau illisible par mes outils). Un outil tiers utilise 3 mm et passe l'aperçu ; un extrait de recherche parle de 2 mm pour « tous les produits » sans que j'aie retrouvé la page. À lire dans le gabarit avant d'écrire le profil.
- Première page à gauche, collée au carton ; dernière page à droite, collée au carton ; 26 à 160 pages.
- Couverture : un PDF, dos compris, d'après le gabarit ; largeur du dos NV.

**Profil D — trois côtés (WhiteWall, Amazon KDP)** : pages simples, fond perdu en haut, en bas et à l'extérieur, 0 côté reliure ; la `MediaBox` est donc décalée selon que la page est à gauche ou à droite. Non prioritaire.

**Profil E — format fini exact (Peecho, Prodigi)** : `MediaBox` = `TrimBox` = format fini ; zone de sécurité de 10 mm. Non prioritaire.

### 6.3 Contrôles automatiques avant d'écrire le PDF

1. Chaque page : fond et images « bord à bord » couvrent toute la `MediaBox` (aucun pixel blanc sur le pourtour, sauf page sans fond).
2. Aucun élément dont un bord tombe entre 0 et 5 mm du format fini.
3. Aucun texte ni visage détecté dans les zones de sécurité (bords, pli).
4. Toutes les pages à la même `MediaBox` ; nombre de pages admis par le profil.
5. Couverture : dimensions égales à celles du gabarit à 0,1 mm près ; fond jusqu'au bord ; texte du dos centré, avec 2 mm de marge de chaque côté, absent si le dos fait moins de 10 mm ; rien dans les mors.
6. Message clair si l'utilisateur change le nombre de pages après avoir fait la couverture : le dos change.

Et un contrôle humain : **l'aperçu en ligne de l'imprimeur avant de payer**. Saal Digital prévient : « We are not responsible for any mistakes in the product if they were visible to you in the preview. »

---

## 7. Le livre d'essai

**Format** : 28 pages (minimum de Saal Digital : 26 ; Bookfactory : 16 ; 28 est un multiple de 2 et de 4). Chez Bookfactory : Hardcover Flatbook, Maxi 300×294, papier photo mat (dos de 8,7 mm) ; si l'A4 paysage reste envisagé, un second essai en Hardcover collé A4 paysage (dos de 6 mm). Chez Saal Digital : le format carré le plus proche, papier photo mat, 28 pages. Même contenu, exporté par le profil de chacun.

**Principe** : chaque page porte, près de chaque bord et du pli, une **règle graduée au millimètre** dont le zéro est sur la coupe prévue et qui se prolonge dans le fond perdu (de −3 à +15 mm). À la réception, on lit directement sur le papier où la coupe est tombée. Chaque page porte aussi, à 12 mm du bord, son numéro et les mots « bord extérieur », « pli », « haut ».

Numérotation de Bookfactory (page 1 à droite). Chez Saal Digital, les mêmes contenus sont décalés d'une page : y laisser la première et la dernière page en aplat du fond.

| Pages | Contenu | Ce que la page prouve |
|---|---|---|
| **1** (droite) | Fiche : imprimeur, date, produit, profil, version du générateur, tailles des zones du PDF. Fond blanc. Cadres concentriques en filets de 0,25 mm à 1, 2, 3, 5 et 10 mm du format fini, chacun étiqueté. | Où est la page 1 ; si elle est collée ; quels filets survivent à la coupe ; si la coupe est parallèle. |
| **2-3** | **Aplat clair de référence** (le beige prévu pour l'album) à fond perdu sur toute la double page. Rien d'autre que les règles. | Le fond couvre-t-il jusqu'aux quatre bords et au pli ? Uniformité, bandes. |
| **4-5** | Gauche : gris moyen neutre (128, 128, 128) plein. Droite : gris clair neutre (200, 200, 200) plein. | Dominante colorée du gris ; bandes ; jonction au pli de deux teintes. |
| **6-7** | Gauche : noir (0, 0, 0) plein, avec textes blancs en réserve de 6, 8 et 10 pt. Droite : échelle de presque-noirs (0, 8, 16, 24, 32, 48, 64) et de presque-blancs (255, 250, 245, 240, 235, 230), en bandes à fond perdu. | Noir bouché ; traces et rayures ; à partir de quelle valeur une teinte pâle existe. |
| **8-9** | **Photo panoramique traversant le pli**, à fond perdu : horizon droit, une diagonale, un mot écrit en grand à cheval sur le pli, une grille millimétrée de 20 mm de large centrée sur le pli. | Ce qui disparaît au pli, en millimètres ; raccord gauche-droite. |
| **10-11** | Fond blanc. Lignes de texte de 9 pt à 2, 3, 5, 8, 10 et 15 mm de chaque bord extérieur et du pli, chacune disant sa distance. | La zone de sécurité réelle, bord par bord et au pli. |
| **12-13** | Dégradés à fond perdu : gris de 0 à 100 % ; clair de 0 à 20 % ; bleu de ciel. Chacun deux fois : brut, et avec un grain très léger. | Bandes ; effet du grain. |
| **14-15** | Bandes à fond perdu de teintes à 2, 4, 6, 8, 10, 15 et 20 % en beige, en gris neutre et en gris bleuté. | Quel fond clair est fiable chez cet imprimeur. |
| **16-17** | **Le même aplat qu'en 2-3**, avec une photo posée au centre de chaque page (marges de 20 mm). | Dérive de teinte entre le début et le milieu du livre ; halo autour d'une photo. |
| **18-19** | Portraits : peau claire, peau foncée, enfant, groupe ; une photo en noir et blanc ; la même photo sur fond blanc, beige et noir. | Tons chair ; neutralité du noir et blanc ; influence du fond sur la perception. |
| **20-21** | **Fonds différents** : beige à gauche, gris foncé à droite, chacun allant jusqu'au pli et dans le fond perdu intérieur. Filets verticaux à 0, 1, 2 et 3 mm de part et d'autre du pli. | Décalage de la jonction au pli, en millimètres. |
| **22-23** | Mire : couleurs primaires et secondaires, saturées et moyennes ; échelle de gris par pas de 5 % ; filets de 0,1 à 1 pt, noirs et en réserve ; textes de 5 à 12 pt ; la même photo à 150, 200 et 300 ppp. | Finesse, lisibilité, seuil de résolution, couleurs hors gamme. |
| **24-25** | Une vraie double page de l'album : grille de photos, légendes, fond prévu. | Le rendu réel. |
| **26-27** | **Le même aplat qu'en 2-3**, seul. | Dérive de teinte entre le début et la fin. |
| **28** (gauche) | Aplat de référence, cadres comme en page 1, mention « dernière page ». | Si la dernière page est collée ; coupe. |
| **Couverture** | Fond de référence jusqu'au bord du fichier. Sur le dos : titre centré et **graduation au millimètre en travers du dos et des mors**. Sur le plat avant : titre centré sur le plat (mors exclu), repère en croix au centre du plat, filet à 10 mm des bords. Sur le plat arrière : fiche technique. Pour cet essai seulement, une étroite bande d'une autre teinte de part et d'autre du dos théorique. | Décalage du dos, centrage du titre, ce qui part dans le rembord, tenue du pelliculage. |

**À mesurer à la réception** (règle métallique ou pied à coulisse, lumière du jour) :

1. Format réel des pages, à comparer au format fini ; équerrage (différence entre les diagonales).
2. Sur chaque bord des pages 1, 2-3 et 28 : valeur lue sur la règle graduée à la coupe (attendu : 0 ± 1 mm) ; dernier cadre intact.
3. **Liseré blanc** : sur chaque double page d'aplat, examiner les quatre bords et le pli à la loupe. Aucun n'est admis.
4. Au pli, pages 8-9 : millimètres de grille invisibles de chaque côté ; décalage vertical et horizontal de l'horizon et du mot.
5. Au pli, pages 20-21 : position de la jonction des deux fonds par rapport au creux du pli.
6. Pages 10-11 : dernière ligne de texte entière et lisible, par bord.
7. Teinte : poser côte à côte 2-3, 16-17 et 26-27 (plier le livre) ; noter tout écart visible. Gris des pages 4-5 : neutre, rosé, verdâtre, bleuté ?
8. Bandes : pages 2-3, 4-5, 12-13, à lumière rasante. Dans quel sens ?
9. Noir : niveaux distincts dans l'échelle de la page 7 ; lisibilité des textes en réserve ; traces après manipulation ; transfert sur la page d'en face après une semaine fermé.
10. Rainage : visible sur le noir, sur le gris foncé ? Blanchit-il après vingt ouvertures ?
11. Première et dernière pages : collées au carton ou libres ? Garde présente ? De quelle couleur est l'intérieur de la couverture ?
12. Couverture : largeur réelle du dos ; valeur lue au centre du dos sur la graduation ; position de la croix du plat avant ; fond présent sur les chants et à l'intérieur du rembord ; mors propres.
13. Comparer le livre à l'aperçu en ligne de l'imprimeur, capturé avant de payer.

Critère de réussite pour l'exigence de l'auteur : **aucun blanc sur aucun bord ni au pli des doubles pages d'aplat, chez les deux imprimeurs.**

---

## 8. Questions à poser au service clients avant de commander

### 8.1 En français

**Aux deux imprimeurs**

1. Quelle est votre tolérance de coupe, en millimètres, pour ce produit ?
2. Votre système lit-il la taille de la page (`MediaBox`) ou la `TrimBox` ? Que fait-il d'un PDF qui contient les deux, avec `TrimBox` = format fini et `MediaBox` = format fini + fond perdu ?
3. Ajoutez-vous une marge blanche, une réduction ou un agrandissement quelconque à mes pages, en particulier du côté du pli ?
4. Un fond de couleur allant jusqu'au fond perdu sera-t-il imprimé jusqu'au pli, sans filet blanc ?
5. La première page de mon PDF est-elle une page de droite ou de gauche ? La première et la dernière pages sont-elles collées à la couverture, entièrement ou sur une bande ?
6. Imprimez-vous le PDF tel quel, ou le convertissez-vous (couleurs, compression des images) ? Dans quel espace de couleur ?
7. Pour un aplat de fond uni sur toutes les pages, quelle teinte déconseillez-vous ? Quelle différence de teinte entre deux pages considérez-vous comme normale ?
8. Si le livre reçu a un liseré blanc ou un dos décalé, à partir de quel écart le refaites-vous ?

**À Bookfactory (PDF-to-Book)**

9. Quand je coche « générer automatiquement le fond perdu », comment le bord est-il fabriqué quand une photo ou un fond touche le bord : agrandissement de la page, miroir, étirement ?
10. Dans le Hardcover Flatbook, mon PDF est en pages simples avec 3 mm de fond perdu sur les quatre côtés. Comment assemblez-vous les pages 2 et 3 sur une même feuille ? Que devient le fond perdu intérieur ? Quelle est la précision de la jonction au pli ?
11. Le papier photo véritable est-il exposé à partir de données RVB, ou mon PDF est-il d'abord converti en CMJN (ISO Coated v2 300 %) comme pour les autres papiers ?
12. Le format A4 paysage existe-t-il en ouverture à plat ? Sinon, en reliure collée, combien de millimètres sont cachés dans le pli pour 60, 100 et 150 pages en Magno Satin 170 g ?
13. Vérifiez-vous réellement la norme PDF/X-4 ? Un PDF 1.7 ordinaire, en sRVB, polices incorporées, est-il accepté ?
14. Les feuilles de garde (blanches ou noires) peuvent-elles être imprimées ? L'intérieur de la couverture du Flatbook est-il blanc ?
15. La couverture pelliculée mate marque-t-elle sur un fond foncé ? Recommandez-vous un pelliculage pour un fond uni ?

**À Saal Digital (PDF Upload)**

16. Quelles sont, pour le livre [format], les dimensions exactes d'une double page avec fond perdu, et la valeur du fond perdu en millimètres ?
17. Le « PDF Upload » est-il ouvert à un compte privé sur saal-digital.ch ?
18. Comment obtenir la largeur exacte du dos pour [nombre] pages et [papier] avant de composer la couverture ?
19. La première page (à gauche) est collée à l'intérieur de la couverture : jusqu'où est-elle visible ? Y a-t-il une zone près du pli de la couverture où il ne faut rien mettre ?
20. Le pli d'une double page est-il rainé ou plié ? Se voit-il sur un fond foncé ?

### 8.2 Auf Deutsch

**An beide Anbieter**

1. Wie gross ist Ihre Schneidetoleranz in Millimetern bei diesem Produkt?
2. Wertet Ihr System die Seitengrösse (`MediaBox`) oder die `TrimBox` aus? Was geschieht mit einem PDF, das beides enthält: `TrimBox` = Endformat und `MediaBox` = Endformat plus Beschnitt?
3. Fügen Sie meinen Seiten irgendwo einen weissen Rand hinzu, oder werden sie verkleinert oder vergrössert, insbesondere auf der Bundseite?
4. Wird eine Hintergrundfläche, die bis in den Beschnitt reicht, bis in den Falz gedruckt, ohne weissen Streifen (Blitzer)?
5. Ist die erste Seite meines PDFs eine rechte oder eine linke Seite? Werden die erste und die letzte Seite mit dem Buchdeckel verklebt, vollflächig oder nur auf einem Streifen?
6. Drucken Sie das PDF unverändert, oder wird es umgerechnet (Farben, Bildkompression)? In welchen Farbraum?
7. Von welchen Farbtönen raten Sie bei einer einfarbigen Hintergrundfläche auf allen Seiten ab? Welche Farbabweichung zwischen zwei Seiten gilt bei Ihnen als normal?
8. Ab welcher Abweichung drucken Sie ein Buch mit weissem Rand oder verschobenem Buchrücken kostenlos neu?

**An Bookfactory (PDF-to-Book)**

9. Wie wird der Beschnitt mit der Funktion «automatisch Beschnitt generieren» erzeugt, wenn ein Bild oder eine Hintergrundfläche bis an die Endformatkante reicht: Skalierung der Seite, Spiegelung oder Streckung des Randes?
10. Beim Hardcover Flatbook liefere ich Einzelseiten mit 3 mm Beschnitt auf allen vier Seiten. Wie werden die Seiten 2 und 3 auf einem Bogen zusammengeführt? Was geschieht mit dem Beschnitt im Bund? Wie genau trifft der Falz die Nahtstelle der beiden Seiten?
11. Wird das Echtfotopapier aus RGB-Daten belichtet, oder wird mein PDF wie bei den anderen Papieren zuerst nach CMYK (ISO Coated v2 300 %) konvertiert?
12. Gibt es das Format A4 quer als Flatbook? Falls nicht: Wie viele Millimeter verschwinden bei der Klebebindung im Bund, bei 60, 100 und 150 Seiten auf Magno Satin 170 g?
13. Wird der Standard PDF/X-4 tatsächlich geprüft? Wird ein gewöhnliches PDF 1.7 in sRGB mit eingebetteten Schriften angenommen?
14. Kann das Vorsatzpapier (weiss oder schwarz) bedruckt werden? Ist die Innenseite des Buchdeckels beim Flatbook weiss?
15. Ist die matte Folienkaschierung des Umschlags bei dunklen Flächen empfindlich? Welche Kaschierung empfehlen Sie für eine einfarbige Fläche?

**An Saal Digital (PDF Upload)**

16. Welche genauen Masse hat beim Fotobuch [Format] eine Doppelseite inklusive Beschnitt, und wie viele Millimeter beträgt der Beschnitt?
17. Steht der «PDF Upload» einem Privatkonto auf saal-digital.ch zur Verfügung?
18. Wie erfahre ich die genaue Buchrückenbreite für [Anzahl] Seiten und [Papier], bevor ich den Umschlag gestalte?
19. Die erste (linke) Seite wird auf die Innenseite des Buchdeckels geklebt: Bis wohin ist sie sichtbar? Gibt es am Falz des Deckels einen Bereich, den man freilassen sollte?
20. Wird die Doppelseite in der Mitte gerillt oder gefalzt? Ist die Linie auf dunklem Hintergrund sichtbar?

---

## 9. Ce qui reste non vérifié

| # | Point | Comment le lever |
|---|---|---|
| 1 | Saal Digital : valeur du fond perdu, dimensions exactes des doubles pages, largeur du dos, géométrie de la couverture | Ouvrir le tableau de la zone professionnelle dans un navigateur ordinaire ; questions 16 et 18 |
| 2 | Bookfactory : méthode de l'ajout automatique du fond perdu | Question 9 (sans objet si l'application le fournit toujours) |
| 3 | Bookfactory Flatbook : assemblage des pages simples en double page, précision de la jonction, sort de la page 1 et de la dernière | Question 10 ; pages 1, 20-21 et 28 du livre d'essai |
| 4 | Bookfactory : marge blanche ou perte au pli en reliure collée | Question 12 ; second livre d'essai en A4 paysage |
| 5 | Bookfactory : conversion en CMJN aussi pour le papier photo véritable ? | Question 11 |
| 6 | Bookfactory : contrôle réel du PDF/X-4 ; lecture de la `TrimBox` | Envoyer un PDF d'essai dans le configurateur et lire l'aperçu, sans commander ; questions 2 et 13 |
| 7 | Tolérance de coupe de Bookfactory et de Saal Digital (aucun chiffre sur leurs pages) | Questions 1 et 8 ; mesures 2 et 3 |
| 8 | Dérive de teinte d'un aplat entre pages, sur papier photo et en numérique ; bandes | Pages 2-3, 16-17, 26-27, 4-5, 12-13 du livre d'essai |
| 9 | Seuil des teintes pâles chez chaque imprimeur | Pages 6-7 et 14-15 |
| 10 | Rainage visible sur fond foncé chez Bookfactory et Saal Digital | Pages 6-7 et 20-21 ; question 20 |
| 11 | Effet d'une `CropBox` chez ces imprimeurs | Ne pas en écrire |
| 12 | Jaquette ; pleine toile avec PDF | Non proposées sur les pages lues |
| 13 | Témoignages de particuliers ayant envoyé un PDF à Bookfactory, WhiteWall ou CEWE | Aucun trouvé ; quota de recherche atteint |
| 14 | Pages non lues (accès refusé) : Mixam (fond perdu, couverture rigide), Peecho (guides), IngramSpark, CreativePro, Mohawk, Tom's Guide, forum PrestoPhoto, forum Leica | Citées seulement d'après des extraits |

---

## 10. Sources (consultées le 8 décembre 2026)

### Bookfactory
- Premières étapes, exigences, fond perdu, couleurs, noir : https://pdf-to-book.bookfactory.ch/de/gelungener-projektstart ; https://pdf-to-book.bookfactory.ch/fr/lancement-de-projet-réussi
- Schémas des types de produits (gardes, première page) : https://pdf-to-book.bookfactory.ch/img/04_gelungener_projektstart/01_produkttypen/hardcover_int.jpg ; https://pdf-to-book.bookfactory.ch/img/04_gelungener_projektstart/01_produkttypen/hardcover_flat_int.jpg
- Gabarits PDF du contenu et de la couverture (formulaire « PDF-Musterdatei herunterladen » de la page ci-dessus) : fichiers téléchargés dans `/tmp/claude-1000/s/237942810752/scratchpad/fondperdu_dl/`
- Conception de la couverture : https://pdf-to-book.bookfactory.ch/de/umschlaggestaltung ; https://pdf-to-book.bookfactory.ch/fr/conception-de-couverture
- Gestion des couleurs et profils : https://pdf-to-book.bookfactory.ch/de/farbmanagement-und-profile
- Export depuis Affinity Publisher : https://pdf-to-book.bookfactory.ch/de/export-affinity
- Assortiment (reliures, gardes, papiers, finitions) : https://pdf-to-book.bookfactory.ch/fr/assortiment
- Aide : https://bookfactory-faq.gorgias.help/en-GB/what-should-i-keep-in-mind-(regarding-bleed-resolution-and-colours)-6778309 ; https://bookfactory-faq.gorgias.help/en-GB/error-message-invalid-page-number-cover-pdf-406789

### Saal Digital
- Création des fichiers dans InDesign (lignes du gabarit, doubles pages, première page) : https://www.saal-digital.eu/service/professional-zone/create-your-files-in-indesign/
- Création dans Photoshop : https://www.saal-digital.com/service/professional-zone/create-your-files-in-photoshop/
- Envoi d'un PDF : https://www.saal-digital.com/service/professional-zone/upload-your-pdf-in-the-online-shop/
- Ligne de coupe dans les logiciels : https://www.saal-digital.com/help-center/bleed-line/ ; https://www.saal-digital.com/help-center/online-designer/bleed-line/
- Reliure à plat : https://www.saal-digital.de/en/photo-book/layflat-binding/
- Épaisseur des pages : https://www.saal-digital.com/photo-book/xt-pages/
- Couleurs et formats de fichier : https://www.saal-digital.com/service/professional-zone/resolution-colour-space-and-file-formats/
- Profils et aperçu à l'écran : https://www.saal-digital.eu/service/professional-zone/softproof-and-icc-profile/
- Zone professionnelle (tableau non lisible par mes outils) : https://www.saal-digital.de/en/photo-book/professional-zone/
- Témoignage, générateur « fotobuch » : https://eddyxorb.github.io/fotobuch/print.html

### Autres imprimeurs
- CEWE, guide « PDF to Book » : https://www.cewe.co.uk/pdf-to-book-user-guide.html
- WhiteWall : https://www.whitewall.com/us/howto/upload-pdf-affinity-publisher ; https://www.whitewall.com/eu/coffee-table-book/pdf-upload ; https://service.whitewall.com/hc/en-us/articles/4411250911377-03-Setting-the-correct-dimensions-for-cover-and-content-pages ; https://service.whitewall.com/hc/en-us/articles/4411236486929-04-Notes-on-design
- Blurb : https://www.blurb.co.uk/pdf-to-book ; https://blurb.com/downloads/pdf_to_book/FewThingsToKnow.pdf ; https://www.blurb.com/blog/color-management-printing/
- Lulu : https://help.lulu.com/en/support/solutions/articles/64000255584 (fond perdu) ; https://help.lulu.com/en/support/solutions/articles/64000308572-creating-your-hardcover-casewrap-cover ; https://help.api.lulu.com/en/support/solutions/articles/64000254615-what-is-a-gutter-
- Amazon KDP : https://kdp.amazon.com/en_US/help/topic/GVBQ3CMEQW3W2VL6 (format, fond perdu, marges) ; https://kdp.amazon.com/en_US/help/topic/GUU6HFZG3BZ5GRTY (défauts admis) ; https://kdp.amazon.com/en_US/help/topic/GDTKFJPNQCBTMRV6 (couverture rigide)
- Prodigi : https://www.prodigi.com/blog/photo-books-technical-guide/
- Peecho (extrait) : https://support.peecho.com/hc/en-us/articles/19732208244252-Layflat-photo-books-File-set-up-guideline
- Mixam (extraits, pages inaccessibles) : https://mixam.co.uk/support/bleed ; https://mixam.co.uk/blog/Education/mixams-quick-guide-to-bleed-and-why-you-need-it ; https://mixam.co.uk/support/hardcoversetup
- wir-machen-druck, gabarit de livre à couverture rigide A4 : https://wir-machen-druck.de/tpl/manns-partner/media/ddb/druckdatenskizzen/0/buecher_mit_hardcover_DIN_A4hoch_2.pdf
- die Umweltdruckerei, fiche du livre cousu à couverture rigide : https://www.dieumweltdruckerei.de/system/products/buecher/documents/datasheet/Datenblatt_Hardcover-Buch_Fadenheftung_allgemein.pdf
- Bookvault, dos décalé : https://help.bookvault.app/my-cover-is-slightly-misaligned-/-off-centre
- IngramSpark (extrait) : https://help.ingramspark.com/hc/en-us/articles/35304333693837-Case-Laminate-and-Digital-Cloth-Hard-Cover
- Red Tree Albums, rainage et coupe : https://redtreealbums.helpscoutdocs.com/article/59-quality ; https://redtreealbums.helpscoutdocs.com/article/60-trim-gutter-and-file-size

### Prépresse
- Zones d'une page PDF : https://www.prepressure.com/pdf/basics/page-boxes
- Bandes en impression numérique (Global Graphics) : https://www.globalgraphics.com/assets/documents/articles/article-banding-in-digital-print-gray-level-handling.pdf
- Conseils pour presses numériques (extraits) : https://creativepro.com/printing-tips-designing-for-digital-presses/ ; https://alb.mohawkconnects.com/article/mohawk-blog/key-considerations-when-designing-digital-print
- Marge au pli en reliure collée (extraits) : https://www.printivity.com/insights/designing-perfect-bound-books ; https://campus.collegeforcreativestudies.edu/imaging-center/2022/01/21/file-preparation-for-perfect-binding/

### Témoignages et tests
- Forum Adobe, export Lightroom sans fond perdu (2018) : https://community.adobe.com/t5/lightroom-classic-discussions/how-to-quot-export-book-to-pdf-quot-with-quot-bleed-quot/m-p/9570752/highlight/true
- Forum Adobe, fond trop sombre chez Blurb (2020) : https://community.adobe.com/questions-675/blurb-problem-print-947396
- Tom's Guide, test du livre Blurb (extrait) : https://www.tomsguide.com/cameras-photography/blurb-photo-book-review
- PCtipp 2026 et 2025 : https://www.pctipp.ch/themen/tests/fuer-edle-momente ; https://www.pctipp.ch/themen/praxis/ideale-fotobuch
- Forum PrestoPhoto (non lu) : https://www.prestophoto.com/forums/index.php?t=26523
