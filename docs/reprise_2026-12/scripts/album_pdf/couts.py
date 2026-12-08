# Chiffrage de la chaîne IA (prix relevés le 08.12.2026 sur platform.claude.com/docs/en/about-claude/pricing)
import math
P = {'haiku': (0.10, 0.50), 'sonnet': (2, 10), 'opus': (4, 20), 'fable': (8, 40)}
CHF = 0.80
def img(l, h): return math.ceil(l/28)*math.ceil(h/28)
def cout(m, entree, sortie): return (entree*P[m][0] + sortie*P[m][1])/1e6
N = 3000
print('jetons image 768x576', img(768,576), '1024x768', img(1024,768), '1568x1176', img(1568,1176), '2576x1932 (plafond 4784)', min(img(2576,1932), 4784))
planche12 = img(4*384+5*6, 3*384+4*6); planche24 = img(6*240+7*6, 4*240+5*6)
print('planche 12 x 384 px', planche12, '; planche 24 x 240 px', planche24)
def fiche(m, cote, sortie, n=N):
    i = {768: img(768,576), 1024: img(1024,768), 1568: img(1568,1176)}[cote]
    return cout(m, n*(i+51), n*sortie)
def rafales(m, groupes=257, photos=2.2): return groupes*cout(m, photos*img(1568,1176)+400, 450)
def evenements(m, n=90): return n*cout(m, 1200+planche24+600, 400)
def selection(m, pres=700, evts=60): return cout(m, pres*planche12/12 + pres*45 + evts*600, evts*1800)
def arbitrage(m): return cout(m, 250*60 + 11*planche24 + 3000, 20000)
def textes(m, chap=30, photos=8): return chap*cout(m, photos*img(1024,768)+1000, 1200)
def titres_seuls(m, chap=30): return chap*cout(m, planche24+1100, 600)
def web(m, recherches=20): return recherches*0.01 + cout(m, recherches*8000, 0)
def couverture(m): return cout(m, 3*img(1230,1230)+6*img(1024,768)+1000, 1800)
def relecture(m, doubles=40, jetons=2500): return cout(m, doubles*jetons+6000, 15000)
def retouche(m): return cout(m, 15000, 2500)
lignes = {}
lignes['économe'] = [('fiches Haiku 1024', fiche('haiku',1024,150)), ('rafales Haiku 1568', rafales('haiku')), ('événements Haiku', evenements('haiku')), ('sélection Sonnet', selection('sonnet')), ('arbitrage Sonnet', arbitrage('sonnet')), ('titres Sonnet', titres_seuls('sonnet'))]
lignes['équilibré'] = [('fiches Haiku 1568', fiche('haiku',1568,150)), ('2e avis Sonnet 1024 sur 700', fiche('sonnet',1024,200,700)), ('rafales Haiku 1568', rafales('haiku')), ('événements Sonnet', evenements('sonnet')), ('sélection Opus', selection('opus')), ('arbitrage Opus', arbitrage('opus')), ('textes Opus', textes('opus')), ('web', web('opus')), ('couverture Opus', couverture('opus')), ('relecture Opus x2', 2*relecture('opus')), ('10 retouches Opus', 10*retouche('opus'))]
lignes['maximal'] = [('fiches Sonnet 1024', fiche('sonnet',1024,250)), ('rafales Sonnet 1568', rafales('sonnet')), ('événements Opus', evenements('opus')), ('web événements', web('opus',30)), ('sélection Fable', selection('fable')), ('arbitrage Fable', arbitrage('fable')), ('textes Opus', textes('opus')), ('web textes', web('opus')), ('couverture Opus', couverture('opus')), ('relecture Fable x3', 3*relecture('fable')), ('20 retouches Opus', 20*retouche('opus'))]
for k, l in lignes.items():
    t = sum(v for _, v in l)
    print(f'\n== {k} : {t:.2f} USD = {t*CHF:.2f} CHF')
    for nom, v in l: print(f'   {nom:32s} {v:6.2f} USD  {v*CHF:6.2f} CHF')
print('\nvariantes fiches (3000 photos) :')
for m, c, s in [('haiku',768,150),('haiku',1024,150),('haiku',1568,150),('sonnet',768,250),('sonnet',1024,250),('sonnet',1568,250),('opus',1024,250)]:
    print(f'   {m} {c}px : {fiche(m,c,s):.2f} USD')
print('rafales : haiku %.2f sonnet %.2f opus %.2f' % (rafales('haiku'), rafales('sonnet'), rafales('opus')))
print('relecture 1 passe : sonnet %.2f opus %.2f fable %.2f' % (relecture('sonnet'), relecture('opus'), relecture('fable')))
print('lot (-50 %) inaccessible depuis le navigateur ; gain théorique équilibré :', round(sum(v for _, v in lignes['équilibré'])*0.5*CHF, 2), 'CHF')
