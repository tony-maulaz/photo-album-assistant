#!/usr/bin/env python3
"""Construit maquette.html : données inventées + vignettes incorporées dans gabarit.html."""
import base64
import random
import re
import io
import json
import os
import sys

from PIL import Image, ImageOps

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.dirname(ICI)
SRC = '/tmp/claude-1000/s/237942810752/scratchpad/parcours/photos/'
POLICE = '/home/tony/photo-album-assistant/app/src/ui/police/inter.woff2'
FICHIERS = sorted(os.listdir(SRC))

LARGEUR = 448
QUALITE = 58
GRANDES = [189, 14, 54, 214, 170, 43, 109]  # servent en pleine page : version plus large


def sortie(id, mois, nom, photos, etat='afaire', type='sortie', **k):
    return dict(id=id, mois=mois, nom=nom, liste=photos, etat=etat, type=type, **k)


# Piles (rafales) : photo du dessus -> nombre de photos dessous
PILES = {136: 2, 22: 2, 44: 2, 65: 2, 26: 3, 86: 2, 98: 3}

ZOO = [
    # (photo, dans l'album, options)
    (152, True, {}),
    (131, False, dict(raison='de dos')),
    (86, True, dict(coeur=True)),
    (54, True, dict(taille='G')),
    (57, True, {}),
    (55, True, {}),
    (91, True, dict(coeur=True)),
    (105, True, {}),
    (214, True, dict(taille='G')),
    (7, False, dict(raison='trop près')),
    (114, True, {}),
    (50, False, dict(raison='sans personne')),
    (82, True, {}),
    (73, False, dict(raison='semblable')),
    (183, False, dict(raison='peu nette')),
    (160, True, dict(taille='P')),
    (161, False, dict(raison='détail')),
    (58, False, dict(raison='détail')),
    (98, True, {}),
    (145, True, {}),
    (18, False, dict(raison='sujet coupé')),
    (102, False, dict(raison='sujet coupé')),
    (106, True, {}),
]
ZOO_COTES = [(54, 'floue'), (57, 'floue'), (55, 'doublon'), (105, 'floue'), (214, 'floue'), (91, 'floue'),
             (114, 'doublon'), (35, 'ratee'), (82, 'floue'), (145, 'floue'), (111, 'ratee'), (106, 'doublon')]

# Le voyage est un dossier qui contient ses sorties (deux niveaux au plus)
BRETAGNE = [
    ('Sur la route, 12 juillet', [71, 179, 95]),
    ('Plage de Saint-Aubry, 13 juillet', [14, 108, 20, 52, 115, 159]),
    ('Le Rocher-aux-Moines, 14 juillet', [10, 150, 196, 26, 34, 187]),
    ('En bateau au large, 15 juillet', [13, 8, 144, 219, 61]),
    ('Port de Kerlouen, 16 juillet', [15, 213, 210, 53, 132]),
    ('Corniche de Pen-Arvor, 17 juillet', [216, 70, 36, 79, 64]),
]

SORTIES = [
    sortie('ski', 'Janvier', 'Ski aux Aiguillons, 4 janvier', [189, 170, 25, 92, 134, 116, 207, 0], 'fait'),
    sortie('galette', 'Janvier', 'Galette des rois chez Mamie Rose, 12 janvier', [121, 74, 127], 'fait'),
    sortie('q01', 'Janvier', 'Le quotidien de janvier', [93, 33, 9, 119], 'fait', 'mois', titre='Janvier',
           evenements=['Galette chez Mamie Rose', 'Première dent de lait de Malo',
                       'Jade reprend le solfège', 'De la neige jusqu’au jardin !']),
    sortie('raquettes', 'Février', 'Raquettes au col des Brumes, 8 février', [124, 186, 211, 139, 140, 166, 208, 11], 'fait'),
    sortie('jeux', 'Février', 'Soirée jeux chez les voisins, 15 février', [156, 128, 112], 'fait'),
    sortie('carnaval', 'Février', 'Carnaval de Valbourg, 22 février', [201, 62, 90], 'fait'),
    sortie('lac', 'Mars', 'Balade au lac de Sorne, 15 mars', [109, 222, 49, 167, 153, 60, 151], 'fait'),
    sortie('concert', 'Mars', 'Concert de Jade à Valbourg, 28 mars', [104, 16], 'fait'),
    sortie('q03', 'Mars', 'Le quotidien de mars', [41, 173, 97, 149], 'fait', 'mois', titre='Mars',
           evenements=['Balade au lac de Sorne', 'Concert de Jade à Valbourg',
                       'Malo roule sans les petites roues', 'Les jonquilles du jardin']),
    sortie('zoo', 'Avril', 'Zoo de Servane, 19 avril', [], 'encours'),
    sortie('paques', 'Avril', 'Pâques chez Papi Georges, 20 avril', [6, 69, 120, 4], 'afaire',
           verifier='Le lendemain du zoo, à 3 km : est-ce la même sortie ?'),
    sortie('port', 'Mai', 'Week-end à Port-Lumière, 3 et 4 mai', [81, 226, 191, 182, 192, 148, 174, 38, 51, 147]),
    sortie('ballon', 'Mai', 'Vol en montgolfière à Hauterive, 25 mai', [77, 190, 32, 78, 185, 56, 19]),
    sortie('q05', 'Mai', 'Le quotidien de mai', [176, 84, 200, 180], 'afaire', 'mois', titre='Mai', evenements=[]),
    sortie('gorges', 'Juin', 'Course d’école de Malo aux gorges du Nant, 7 juin', [136, 193, 63, 129, 126, 135]),
    sortie('anniv', 'Juin', 'Anniversaire de Jade, 21 juin', [122, 206, 158, 110], 'afaire',
           verifier='2 photos sans lieu, rangées ici d’après l’heure.'),
    sortie('pique', 'Juin', 'Pique-nique aux Prés-d’Orvin, 28 juin', [22, 155, 162, 154]),
    sortie('bretagne', 'Juillet', 'Vacances en Morvane, 12 au 19 juillet', [], 'afaire', 'voyage',
           titre='Vacances en Morvane', sous='12 au 19 juillet', ouverture=14, jours=8),
    sortie('feux', 'Août', 'Fête nationale à Valbourg, 1er août', [178, 21, 44]),
    sortie('bivouac', 'Août', 'Bivouac au mont Arvel, 9 août', [43, 39, 30, 212, 164, 221]),
    sortie('ville', 'Septembre', 'Week-end en ville à Grandval, 13 et 14 septembre',
           [72, 17, 31, 184, 198, 12, 118, 142, 146, 125, 202]),
    sortie('torree', 'Septembre', 'Torrée aux Prés-d’Orvin, 28 septembre', [2, 3, 199]),
    sortie('route', 'Octobre', 'Sur la route des Hauts-Plateaux, 19 octobre', [194, 5, 224, 85]),
    sortie('brisolee', 'Octobre', 'Brisolée chez tante Inès, 25 octobre', [165, 89, 133, 168]),
    sortie('q11', 'Novembre', 'Le quotidien de novembre', [171, 141, 195], 'afaire', 'mois', titre='Novembre', evenements=[]),
    sortie('marche', 'Décembre', 'Marché de Noël de Valbourg, 13 décembre', [65, 188, 163]),
]

RAISONS = ['semblable', 'peu nette', 'semblable', 'sombre']


def charger(i, largeur=LARGEUR, qualite=QUALITE):
    im = ImageOps.exif_transpose(Image.open(SRC + FICHIERS[i])).convert('RGB')
    w, h = im.size
    if w >= h:
        im = im.resize((largeur, round(h * largeur / w)), Image.LANCZOS)
    else:
        im = im.resize((round(w * largeur / h), largeur), Image.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, 'JPEG', quality=qualite, optimize=True, progressive=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(buf.getvalue()).decode(), round(w / h, 3)


COURTS = dict(ski='Les Aiguillons', galette='Galette des rois', raquettes='Col des Brumes', lac='Lac de Sorne', zoo='Zoo de Servane', gorges='Gorges du Nant',
              bretagne='Morvane', bivouac='Mont Arvel')


MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']
ALEA = random.Random(2025)
NUMEROS = dict(IMG=4811, DSC=1179)


def date_de(nom, mois_sortie):
    m = re.search(r'(\d+)(?:er)?(?: (?:et|au) \d+)? (' + '|'.join(MOIS) + ')$', nom)
    if m:
        return int(m.group(1)), MOIS.index(m.group(2)) + 1
    return None, MOIS.index(mois_sortie.lower()) + 1


def nommer(s, rang, photos, cotes):
    """Invente pour chaque photo un nom de fichier plausible (téléphone ou appareil photo), une date et une heure."""
    appareil = 'IMG' if rang % 5 == 1 else 'DSC' if rang % 5 == 3 else 'tel'
    zoo_appareil = {54, 57, 105, 214, 91}
    jour0, mois = date_de(s['nom'], s['mois'])
    t = ALEA.randint(9 * 60 + 30, 14 * 60 + 30)
    etape, vus = None, {}

    def nom_de(app, jour, t, sec, decal=0):
        if app == 'tel':
            sec2 = sec + decal
            return f'2025{mois:02d}{jour:02d}_{(t + sec2 // 60) // 60:02d}{(t + sec2 // 60) % 60:02d}{sec2 % 60:02d}.jpg'
        NUMEROS[app] += 1
        return f'IMG_{NUMEROS[app]}.JPG' if app == 'IMG' else f'DSC{NUMEROS[app]:05d}.JPG'

    def quand(jour, t):
        return f"{'1er' if jour == 1 else jour} {MOIS[mois - 1]} 2025 à {t // 60:02d}:{t % 60:02d}"

    for k, p in enumerate(photos):
        if p.get('etape') != etape:
            etape = p.get('etape')
            if etape:
                jour0, _ = date_de(etape, s['mois'])
                t = ALEA.randint(9 * 60 + 30, 14 * 60)
        jour = jour0 if jour0 else 3 + 6 * k
        t += ALEA.randint(2, 14)
        sec = ALEA.randint(0, 40)
        app = 'DSC' if s['id'] == 'zoo' and p['id'] in zoo_appareil else appareil
        p['nom'], p['quand'] = nom_de(app, jour, t, sec), quand(jour, t)
        vus[p['id']] = (app, jour, t, sec, p['nom'])
        if 'extras' in p:
            p['extras'] = [dict(nom=nom_de(app, jour, t, sec, x + 1), quand=p['quand']) for x in range(p['extras'])]
    for c in cotes:
        if c['id'] in vus:
            app, jour, t0, sec, nom = vus[c['id']]
            if c['genre'] == 'doublon':
                base, ext = nom.rsplit('.', 1)
                c['nom'] = f'{base} (1).{ext}'
            else:
                c['nom'] = nom_de(app, jour, t0, sec, 9)
            c['quand'] = quand(jour, t0)
        else:
            t += ALEA.randint(3, 20)
            jour = jour0 or 12
            c['nom'], c['quand'] = nom_de('tel', jour, t, ALEA.randint(0, 59)), quand(jour, t)


def main():
    utilises = []
    sorties = []
    for s in SORTIES:
        photos, cotes = [], []
        fait = s['etat'] == 'fait'
        if s['id'] == 'zoo':
            for (i, album, o) in ZOO:
                p = dict(id=i, album=album, origine='app', taille=o.get('taille', 'N'), coeur=o.get('coeur', False))
                if not album:
                    p['raison'] = o['raison']
                if 'taille' in o:
                    p['tailleOrigine'] = 'app'
                if i in PILES:
                    p['extras'] = PILES[i]
                photos.append(p)
            cotes = [dict(id=i, genre=g) for (i, g) in ZOO_COTES]
        else:
            liste = s['liste']
            jours = None
            if s['id'] == 'bretagne':
                liste, jours = [], {}
                for (nom, l) in BRETAGNE:
                    for i in l:
                        jours[i] = nom
                    liste += l
            n = len(liste)
            grande_faite = False
            for k, i in enumerate(liste):
                hors = n >= 4 and k % 3 == 2 and i != s.get('ouverture')
                p = dict(id=i, album=not hors, origine='vous' if fait else 'app', taille='N', coeur=fait and k == 0)
                if hors:
                    p['raison'] = RAISONS[(k // 3) % len(RAISONS)]
                if jours:
                    p['etape'] = jours[i]
                if i in PILES:
                    p['extras'] = PILES[i]
                photos.append(p)
            if n >= 6:
                cotes.append(dict(id=liste[1], genre='floue'))
            if n >= 8:
                cotes.append(dict(id=liste[0], genre='doublon'))
            if n >= 10:
                cotes.append(dict(id=liste[4], genre='floue'))
            if n >= 20:
                cotes += [dict(id=liste[9], genre='floue'), dict(id=liste[15], genre='doublon'),
                          dict(id=liste[22], genre='floue'), dict(id=35, genre='ratee')]
        for p in photos:
            utilises.append(p['id'])
        for c in cotes:
            utilises.append(c['id'])
        nommer(s, len(sorties), photos, cotes)
        d = {k: v for k, v in s.items() if k != 'liste'}
        if s['id'] == 'bretagne':
            d['etapes'] = [nom for (nom, _) in BRETAGNE]
        if s['id'] in COURTS:
            d['court'] = COURTS[s['id']]
        d['photos'] = photos
        d['cotes'] = cotes
        sorties.append(d)

    # contrôle : une photo n'est rangée que dans une sortie
    vues = {}
    for s in sorties:
        for p in s['photos']:
            assert p['id'] not in vues, (p['id'], s['id'], vues[p['id']])
            vues[p['id']] = s['id']

    images, meta = {}, {}
    for i in sorted(set(utilises)):
        uri, r = charger(i)
        images[str(i)] = uri
        meta[str(i)] = dict(r=r, o='p' if r < 1 else 'l')
    for i in GRANDES:
        uri, _ = charger(i, 1100, 66)
        images[f'{i}g'] = uri

    # grande photo pleine page : marquée après coup (il faut l'orientation)
    for s in sorties:
        if s['id'] == 'zoo':
            continue
        for p in s['photos']:
            if p['album'] and meta[str(p['id'])]['o'] == 'l':
                p['taille'] = 'G'
                p['tailleOrigine'] = 'vous' if s['etat'] == 'fait' else 'app'
                break

    donnees = dict(photos=meta, sorties=sorties)
    gabarit = open(os.path.join(ICI, 'gabarit.html'), encoding='utf-8').read()
    police = base64.b64encode(open(POLICE, 'rb').read()).decode()
    html = (gabarit
            .replace('/*@POLICE@*/', f"url('data:font/woff2;base64,{police}') format('woff2-variations')")
            .replace('/*@DONNEES@*/null', json.dumps(donnees, ensure_ascii=False, separators=(',', ':')))
            .replace('/*@PHOTOS@*/null', json.dumps(images, separators=(',', ':'))))
    dest = os.path.join(RACINE, 'maquette.html')
    open(dest, 'w', encoding='utf-8').write(html)
    total = sum(len(s['photos']) + sum(len(p.get('extras', [])) for p in s['photos']) + len(s['cotes']) for s in sorties)
    print(f'{dest} : {os.path.getsize(dest) / 1e6:.2f} Mo, {len(images)} images, {len(sorties)} sorties, {total} photos')


if __name__ == '__main__':
    sys.exit(main())
