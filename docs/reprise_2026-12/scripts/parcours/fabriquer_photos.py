#!/usr/bin/env python3
"""Fabrique un dossier « en vrac » d'une année de photos de famille (fictive), pour essayer l'application.

Usage : fabriquer_photos.py DOSSIER_BASES DOSSIER_PHOTOS

Les images de base sont des photos libres de démonstration (voir telecharger.sh). Ce script leur donne des noms de
téléphone, des dates et des positions GPS (EXIF), fabrique des rafales (variantes presque identiques), des copies
exactes, des photos floues (flou gaussien), des photos sans GPS, des images « WhatsApp » sans aucune donnée, et
deux captures d'écran. Tout est fictif.
"""
import json
import os
import random
import shutil
import sys
from datetime import datetime, timedelta
from fractions import Fraction

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "pylib"))
import piexif
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter

BASES, SORTIE = sys.argv[1], sys.argv[2]
random.seed(2025)
if os.path.isdir(SORTIE):
    shutil.rmtree(SORTIE)
os.makedirs(SORTIE)

# Lieux (fictifs pour la famille ; coordonnées de lieux publics).
MAISON = (46.5000, 6.6000)  # le « domicile » du modèle config.exemple
PARENTS = (46.7780, 6.6410)  # à ~31 km au nord
LIEUX = {
    'maison': MAISON,
    'parents': PARENTS,
    'saint_malo': (48.6490, -2.0260),
    'mont_st_michel': (48.6360, -1.5110),
    'cancale': (48.6760, -1.8530),
    'dinan': (48.4550, -2.0470),
    'cap_frehel': (48.6840, -2.3170),
    'chamonix': (45.9230, 6.8690),
    'zoo': (46.4670, 6.2330),
    'gruyeres': (46.5840, 7.0820),
    'lac_joux': (46.6300, 6.2800),
    'montreux': (46.4330, 6.9110),
    'parc_ville': (46.5080, 6.6250),  # parc à 2 km de la maison
}

S25, A54 = ('samsung', 'Galaxy S25'), ('samsung', 'Galaxy A54 5G')

# Évènements : (date, heure de début, lieu, nombre de photos, options)
# options : sans_gps = nombre de photos sans GPS ; rafale = taille d'une rafale ; floues = nombre ; appareil2 = nombre
# de photos prises avec le second téléphone ; whatsapp = nombre d'images reçues (aucune donnée EXIF).
E = []


def ev(date, heure, lieu, n, **o):
    E.append(dict(date=date, heure=heure, lieu=lieu, n=n, **o))


# Vie à la maison, au fil de l'année (petites séries).
for d, h, n, o in [
    ('2025-01-04', 10, 2, {}), ('2025-01-19', 16, 3, {'sans_gps': 1}), ('2025-02-02', 11, 2, {}),
    ('2025-02-22', 17, 3, {'rafale': 3}), ('2025-03-08', 9, 1, {}), ('2025-03-15', 14, 11, {'rafale': 4, 'floues': 1, 'appareil2': 3}),  # anniversaire
    ('2025-04-05', 15, 2, {}), ('2025-04-27', 12, 3, {'sans_gps': 1}), ('2025-05-10', 18, 2, {}),
    ('2025-05-18', 10, 4, {'floues': 1}), ('2025-06-01', 13, 2, {}), ('2025-06-21', 19, 4, {'rafale': 3}),
    ('2025-07-05', 11, 2, {}), ('2025-08-02', 17, 3, {}), ('2025-08-16', 12, 2, {'sans_gps': 1}),
    ('2025-09-06', 15, 3, {}), ('2025-09-27', 10, 2, {}), ('2025-10-11', 16, 4, {'floues': 1}),
    ('2025-10-31', 18, 5, {'appareil2': 2}),  # Halloween
    ('2025-11-22', 14, 2, {}), ('2025-12-13', 17, 3, {'sans_gps': 1}),
]:
    ev(d, h, 'maison', n, **o)

# Visites chez les parents (~30 km).
for d, h, n, o in [
    ('2025-01-12', 12, 6, {'appareil2': 2}), ('2025-03-30', 11, 5, {}), ('2025-05-25', 13, 7, {'rafale': 3, 'sans_gps': 1}),
    ('2025-09-14', 12, 6, {'floues': 1}), ('2025-11-09', 12, 5, {}),
]:
    ev(d, h, 'parents', n, **o)

# Sorties d'un jour.
ev('2025-02-08', 10, 'chamonix', 9, floues=1, sans_gps=1)
ev('2025-04-19', 10, 'zoo', 8, rafale=3)
ev('2025-06-07', 11, 'gruyeres', 9, appareil2=3)
ev('2025-08-23', 14, 'lac_joux', 7, sans_gps=2)
ev('2025-12-06', 17, 'montreux', 6, floues=1)
ev('2025-05-03', 15, 'parc_ville', 4)
ev('2025-09-20', 15, 'parc_ville', 3)

# Une semaine de vacances en Bretagne (plusieurs lieux, parfois deux le même jour).
ev('2025-07-12', 17, 'saint_malo', 6)
ev('2025-07-13', 10, 'saint_malo', 9, rafale=4, appareil2=2)
ev('2025-07-14', 10, 'mont_st_michel', 10, sans_gps=2)
ev('2025-07-15', 11, 'cancale', 6)
ev('2025-07-15', 16, 'saint_malo', 3)
ev('2025-07-16', 10, 'dinan', 8, floues=1)
ev('2025-07-17', 11, 'cap_frehel', 8, rafale=3, sans_gps=1)
ev('2025-07-18', 15, 'saint_malo', 5, whatsapp=2)
ev('2025-07-19', 9, 'saint_malo', 2)

# Noël : le 24 à la maison, le 25 chez les parents.
ev('2025-12-24', 18, 'maison', 12, rafale=3, sans_gps=2, appareil2=3)
ev('2025-12-25', 12, 'parents', 10, floues=1, sans_gps=1, whatsapp=1)

bases = sorted(os.path.join(BASES, f) for f in os.listdir(BASES) if f.endswith('.jpg'))
random.shuffle(bases)
curseur = 0


def base_suivante():
    global curseur
    b = bases[curseur % len(bases)]
    curseur += 1
    return b


def dms(v):
    v = abs(v)
    d = int(v)
    m = int((v - d) * 60)
    s = round(((v - d) * 60 - m) * 60 * 10000)
    return ((d, 1), (m, 1), (s, 10000))


def exif(dt, gps, appareil):
    zeroth = {piexif.ImageIFD.Make: appareil[0], piexif.ImageIFD.Model: appareil[1], piexif.ImageIFD.Orientation: 1, piexif.ImageIFD.DateTime: dt.strftime('%Y:%m:%d %H:%M:%S')}
    ex = {piexif.ExifIFD.DateTimeOriginal: dt.strftime('%Y:%m:%d %H:%M:%S'), piexif.ExifIFD.DateTimeDigitized: dt.strftime('%Y:%m:%d %H:%M:%S')}
    g = {}
    if gps:
        lat, lon = gps
        g = {
            piexif.GPSIFD.GPSLatitudeRef: 'N' if lat >= 0 else 'S', piexif.GPSIFD.GPSLatitude: dms(lat),
            piexif.GPSIFD.GPSLongitudeRef: 'E' if lon >= 0 else 'W', piexif.GPSIFD.GPSLongitude: dms(lon),
        }
    return piexif.dump({'0th': zeroth, 'Exif': ex, 'GPS': g})


def nom_samsung(dt, suffixe=''):
    return dt.strftime('%Y%m%d_%H%M%S') + suffixe + '.jpg'


journal = []
compte = dict(photos=0, rafales=0, photos_rafale=0, floues=0, sans_gps=0, whatsapp=0, copies=0, captures=0, appareil2=0)
ecrits = []


def ecrire(img, dt, gps, appareil, nature, lieu, suffixe=''):
    nom = nom_samsung(dt, suffixe)
    while os.path.exists(os.path.join(SORTIE, nom)):
        dt += timedelta(seconds=1)
        nom = nom_samsung(dt, suffixe)
    img.save(os.path.join(SORTIE, nom), 'JPEG', quality=88, exif=exif(dt, gps, appareil))
    journal.append(dict(fichier=nom, date=dt.isoformat(), lieu=lieu, gps=bool(gps), appareil=appareil[1], nature=nature))
    ecrits.append(nom)
    compte['photos'] += 1
    return nom


for e in E:
    t = datetime.fromisoformat(e['date']) + timedelta(hours=e['heure'], minutes=random.randint(0, 40), seconds=random.randint(0, 59))
    centre = LIEUX[e['lieu']]
    # Dispersion : 30 m à la maison et chez les parents, quelques centaines de mètres ailleurs.
    disp = 0.00025 if e['lieu'] in ('maison', 'parents') else 0.004
    n = e['n']
    roles = ['normale'] * n
    indices = list(range(n))
    random.shuffle(indices)
    for _ in range(e.get('floues', 0)):
        roles[indices.pop()] = 'floue'
    for _ in range(e.get('sans_gps', 0)):
        roles[indices.pop()] = 'sans_gps'
    debut_rafale = None
    if e.get('rafale'):
        debut_rafale = min(indices) if indices else 0
    nb2 = e.get('appareil2', 0)
    i = 0
    while i < n:
        gps = (centre[0] + random.uniform(-disp, disp), centre[1] + random.uniform(-disp, disp))
        appareil = A54 if i >= n - nb2 else S25
        if appareil is A54:
            compte['appareil2'] += 1
        img = Image.open(base_suivante()).convert('RGB')
        role = roles[i]
        if debut_rafale is not None and i == debut_rafale and role == 'normale':
            # Rafale : la même scène, cadrage et lumière à peine différents, une à deux secondes d'écart.
            k = min(e['rafale'], n - i)
            l, h = img.size
            for j in range(k):
                dx, dy = random.randint(0, 24), random.randint(0, 18)
                v = img.crop((dx, dy, l - 24 + dx, h - 18 + dy))
                v = ImageEnhance.Brightness(v).enhance(1 + random.uniform(-0.03, 0.03))
                if j == k - 1 and k >= 4:
                    v = v.filter(ImageFilter.GaussianBlur(2.2))  # la dernière de la rafale a bougé
                ecrire(v, t, gps, appareil, 'rafale', e['lieu'])
                t += timedelta(seconds=random.randint(1, 2))
            compte['rafales'] += 1
            compte['photos_rafale'] += k
            i += k
            t += timedelta(minutes=random.randint(2, 25))
            continue
        if role == 'floue':
            img = img.filter(ImageFilter.GaussianBlur(random.choice([5, 7, 9])))
            compte['floues'] += 1
        if role == 'sans_gps':
            gps = None
            compte['sans_gps'] += 1
        ecrire(img, t, gps, appareil, role, e['lieu'])
        t += timedelta(minutes=random.randint(1, 30), seconds=random.randint(0, 59))
        i += 1
    # Images reçues par messagerie : aucune donnée EXIF, nom « WhatsApp ».
    for w in range(e.get('whatsapp', 0)):
        img = Image.open(base_suivante()).convert('RGB').resize((1200, 900) if w % 2 == 0 else (900, 1200))
        nom = f"IMG-{t.strftime('%Y%m%d')}-WA{random.randint(1, 60):04d}.jpg"
        img.save(os.path.join(SORTIE, nom), 'JPEG', quality=75)
        journal.append(dict(fichier=nom, date=None, lieu=e['lieu'], gps=False, appareil=None, nature='whatsapp'))
        compte['whatsapp'] += 1
        compte['photos'] += 1

# Copies exactes : le même fichier sous un autre nom (« (1) », « - Copie »), comme après deux transferts.
for k, nom in enumerate(random.sample(ecrits, 7)):
    racine = nom[:-4]
    copie = f'{racine} (1).jpg' if k % 2 == 0 else f'{racine} - Copie.jpg'
    shutil.copyfile(os.path.join(SORTIE, nom), os.path.join(SORTIE, copie))
    journal.append(dict(fichier=copie, nature='copie_exacte', de=nom))
    compte['copies'] += 1
    compte['photos'] += 1

# Deux captures d'écran de téléphone (1080×2340, aucun EXIF).
for nom, titre in [('Screenshot_20250503-101512_Chrome.jpg', 'Horaires piscine'), ('Screenshot_20250715-083045_Maps.jpg', 'Itinéraire')]:
    c = Image.new('RGB', (1080, 2340), (245, 246, 248))
    d = ImageDraw.Draw(c)
    d.rectangle((0, 0, 1080, 150), fill=(32, 96, 200))
    d.text((60, 60), titre, fill=(255, 255, 255))
    for y in range(260, 2200, 150):
        d.rectangle((60, y, 1020, y + 100), fill=(255, 255, 255), outline=(210, 214, 220))
        d.line((90, y + 50, random.randint(400, 950), y + 50), fill=(90, 96, 105), width=8)
    c.save(os.path.join(SORTIE, nom), 'JPEG', quality=85)
    journal.append(dict(fichier=nom, nature='capture_ecran'))
    compte['captures'] += 1
    compte['photos'] += 1

with open(os.path.join(os.path.dirname(SORTIE.rstrip('/')), 'jeu_photos.json'), 'w') as f:
    json.dump(dict(compte=compte, evenements=E, fichiers=journal), f, indent=1, ensure_ascii=False)
print(json.dumps(compte, ensure_ascii=False))
print('bases utilisées :', curseur, 'sur', len(bases))
