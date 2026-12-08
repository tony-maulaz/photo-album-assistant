// Captures et vérifications de la maquette (Chromium sans affichage).
import { createRequire } from 'node:module';
const require = createRequire('/home/tony/photo-album-assistant/app/');
const { chromium } = require('playwright');
const F = 'file:///tmp/claude-1000/s/237942810752/scratchpad/maquette/maquette.html';
const OUT = '/tmp/claude-1000/s/237942810752/scratchpad/maquette/captures/';
const quoi = process.argv[2] || 'tout';
const nav = await chromium.launch();
const erreurs = [];
for (const [l, h] of [[1440, 900], [1280, 580]]) {
  const ctx = await nav.newContext({ viewport: { width: l, height: h } });
  const page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') erreurs.push(`${l}: ${m.type()}: ${m.text()}`); });
  page.on('pageerror', e => erreurs.push(`${l}: exception: ${e.message}`));
  const cap = async nom => { await page.waitForTimeout(150); await page.screenshot({ path: `${OUT}${nom}_${l}x${h}.png` }); };
  // débordements : éléments qui dépassent la fenêtre en largeur, textes coupés
  const controle = async nom => {
    const r = await page.evaluate(() => {
      const out = [];
      if (document.documentElement.scrollWidth > innerWidth) out.push('défilement horizontal de la page : ' + document.documentElement.scrollWidth);
      for (const el of document.querySelectorAll('main:not([hidden]) *, .app *')) {
        const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') continue;
        if (el.closest('.dp.mini') || el.closest('.frise') || el.closest('.plateau .corps') || el.closest('.cotes-corps')) continue;
        const b = el.getBoundingClientRect(); if (!b.width) continue;
        if (b.right > innerWidth + 1 && !el.closest('.dp')) out.push('dépasse à droite : ' + el.className + ' ' + Math.round(b.right));
        if (el.children.length === 0 && el.scrollWidth > el.clientWidth + 1 && cs.overflow !== 'visible' && el.textContent.trim()) out.push('texte coupé : ' + el.className + ' « ' + el.textContent.trim().slice(0, 40) + ' »');
        const fs = parseFloat(cs.fontSize); if (el.children.length === 0 && el.textContent.trim() && fs < 14 && !el.closest('.dp')) out.push('texte < 14 px : ' + el.className + ' ' + fs);
      }
      return [...new Set(out)].slice(0, 12);
    });
    if (r.length) console.log(`[${nom} ${l}x${h}]`, r);
  };
  await page.goto(F + '#/annee'); await page.waitForTimeout(400);
  await cap('1_annee'); await controle('annee');
  if (quoi === 'tout') {
    await page.evaluate(() => scrollTo(0, 1100)); await cap('1_annee_defile');
    await page.evaluate(() => scrollTo(0, 0));
    await page.click('.carte[data-sortie="paques"] .plus'); await cap('1_annee_menu'); await page.keyboard.press('Escape');
    await page.click('.carte[data-sortie="paques"] .verif'); await cap('1_annee_a_verifier'); await page.keyboard.press('Escape');
    await page.evaluate(() => document.querySelector('.carte.voyage').scrollIntoView({ block: 'center' })); await cap('1_annee_voyage'); await page.evaluate(() => scrollTo(0, 0));
    await page.click('#cotesAnnee'); await cap('1_annee_mises_de_cote'); await controle('mises de côté de l’année');
    const nAv = await page.evaluate(() => document.querySelectorAll('.f-ph').length);
    await page.click('.f-ph'); const nAp = await page.evaluate(() => document.querySelectorAll('.f-ph').length);
    console.log(`  mises de côté de l’année : ${nAv} photos, après un repêchage ${nAp} ; bilan : ${await page.evaluate(() => document.querySelector('#cotesAnnee').textContent)}`);
    await page.click('.f-rang .lien'); await page.waitForTimeout(150);
    console.log('  clic sur le nom d’une sortie ->', await page.evaluate(() => document.querySelector('#ligne2 h1').textContent + ' | onglet « Mises de côté » choisi : ' + document.querySelector('[data-filtre="cotes"]').getAttribute('aria-pressed')));
    await page.goto(F + '#/annee'); await page.reload(); await page.waitForTimeout(300);
  }
  // écran 2
  await page.click('.carte[data-sortie="zoo"] h3'); await page.waitForTimeout(200);
  await cap('2_sortie'); await controle('sortie');
  if (quoi === 'tout') {
    await page.screenshot({ path: `${OUT}2_sortie_entiere_${l}x${h}.png`, fullPage: true });
    const hauteurs = await page.evaluate(() => [...new Set([...document.querySelectorAll('#grille .ph')].map(f => Math.round(f.getBoundingClientRect().height)))]);
    console.log('  hauteurs des cases de la grille :', hauteurs.join(', '));
    await page.evaluate(() => scrollTo(0, 99999)); await cap('2_sortie_fin'); await page.evaluate(() => scrollTo(0, 0));
    // interactions
    const lire = () => page.evaluate(() => document.querySelector('.bilan-sortie .l1').innerText.replace(/\s+/g, ' '));
    const avant = await lire();
    await page.click('.ph[data-cle="zoo-57"] img'); const apres1 = await lire();
    await page.click('.ph[data-cle="zoo-131"] img'); const apres2 = await lire();
    await page.click('.ph[data-cle="zoo-105"] .tG'); await page.click('.ph[data-cle="zoo-114"] .coeur');
    await page.click('.ph[data-cle="zoo-86"] .pile-nb'); await cap('2_sortie_rafale');
    await page.click('.ph[data-cle="zoo-86-x2"] .choisir'); const apresChoix = await lire();
    console.log('  rafale, « Choisir celle-ci » ->', apresChoix, '| gardée :', await page.evaluate(() => [...document.querySelectorAll('#grille .ph.rafale.album')].map(f => f.dataset.cle).join(',')), '| cœur suivi :', await page.evaluate(() => !!document.querySelector('.ph[data-cle="zoo-86-x2"] .coeur.on')));
    await page.click('[data-raf-act="comparer"]'); await cap('2_sortie_comparer'); await controle('comparer');
    await page.click('.cote-a-cote [data-choisir]'); console.log('  comparer, choisir la 1 -> gardée :', await page.evaluate(() => [...document.querySelectorAll('#grille .ph.rafale.album')].map(f => f.dataset.cle).join(',')));
    await page.keyboard.press('Escape');
    await page.click('.ph[data-cle="zoo-91"] .coche'); await page.click('.ph[data-cle="zoo-55"] .coche');
    await cap('2_sortie_cochees');
    await page.click('[data-lot="ensemble"]');
    console.log('  bande du bas :', await page.evaluate(() => document.querySelector('#cotes').innerText.replace(/\s+/g, ' ')), '| infobulle :', await page.evaluate(() => document.querySelector('#suiv').title));
    await page.click('#verifier'); await page.waitForTimeout(100);
    await cap('2_sortie_mises_de_cote'); await controle('mises de côté');
    await page.screenshot({ path: `${OUT}2_sortie_mises_de_cote_entiere_${l}x${h}.png`, fullPage: true });
    console.log('  onglet « Mises de côté » : groupes', await page.evaluate(() => [...document.querySelectorAll('.groupe-tete h3')].map(h => h.textContent.trim()).join(' | ')), '| paires de doublons :', await page.evaluate(() => document.querySelectorAll('.paire').length), '| photos de la sortie visibles :', await page.evaluate(() => document.querySelectorAll('#grille .ph[data-cle]').length), '| panneau déplié :', await page.evaluate(() => !!document.querySelector('.cotes-corps')));
    await page.hover('[data-cote="zoo-c1"]'); await page.click('[data-cote="zoo-c1"] .loupe'); await cap('2_sortie_mise_de_cote_en_grand'); await page.keyboard.press('Escape');
    await page.click('[data-cote="zoo-c0"]'); const apres3 = await lire();
    await page.keyboard.press('Control+z'); const apres4 = await lire();
    console.log(`compteur ${l}:\n  ${avant}\n  clic sur une photo gardée -> ${apres1}\n  clic sur une estompée -> ${apres2}\n  repêchage -> ${apres3}\n  annuler -> ${apres4}`);
    console.log('  onglet après repêchage et annulation :', await page.evaluate(() => document.querySelector('[data-filtre="cotes"]').innerText.replace(/\s+/g, ' ')));
    await page.click('#verifier'); console.log('  « Revenir aux photos » -> onglet', await page.evaluate(() => document.querySelector('.puce[aria-pressed="true"]').innerText.replace(/\s+/g, ' ')));
    // clavier
    await page.focus('.ph[data-cle="zoo-152"]'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('Space'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('g'); await page.keyboard.press('c');
    console.log('  clavier ->', await lire(), '| focus :', await page.evaluate(() => document.activeElement.dataset.cle));
    await cap('2_sortie_clavier');
    await page.focus('.ph[data-cle="zoo-105"]'); await page.keyboard.press('s'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('s'); await page.keyboard.press('e');
    console.log('  touches S, S, E -> photos « ensemble » :', await page.evaluate(() => document.querySelectorAll('#grille .ens').length));
    await page.click('[data-filtre="album"]'); console.log('  filtre « Pour l’album » ->', await page.evaluate(() => document.querySelectorAll('#grille .ph').length), 'photos affichées'); await page.click('[data-filtre="toutes"]');
    await page.hover('.ph[data-cle="zoo-54"]'); await page.click('.ph[data-cle="zoo-54"] .loupe'); await cap('2_sortie_en_grand'); await page.keyboard.press('Escape');
    await page.click('#suiv'); await page.waitForTimeout(150); console.log('  sortie suivante ->', await page.evaluate(() => document.querySelector('#ligne2 h1').textContent));
    // voyage : ses sorties à l'intérieur
    await page.goto(F + '#/annee'); await page.reload(); await page.waitForTimeout(300);
    await page.click('.dans-voyage [data-etape="3"]'); await page.waitForTimeout(200);
    console.log('  carte du voyage, clic sur sa 4e sortie ->', await page.evaluate(() => document.querySelector('#ligne2 h1').textContent + ' | titre en haut de la grille : ' + [...document.querySelectorAll('.jour.etape')].find(e => e.getBoundingClientRect().top > 90).querySelector('h3').textContent));
    await cap('2_sortie_voyage_etape');
    await page.evaluate(() => scrollTo(0, 0)); await cap('2_sortie_voyage'); await controle('voyage');
    console.log('  sorties du voyage :', await page.evaluate(() => [...document.querySelectorAll('.jour.etape')].map(e => e.innerText.replace(/\s+/g, ' ').trim()).join(' | ')));
    await page.click('[data-vers-etape="4"]'); await page.waitForTimeout(100); await cap('2_sortie_voyage_saut');
    await page.click('[data-etape-menu="4"]'); await cap('2_sortie_voyage_menu'); await page.keyboard.press('Escape');
    // noms de fichiers
    await page.evaluate(() => scrollTo(0, 0)); await page.click('#noms'); await cap('2_sortie_voyage_noms'); await controle('voyage avec les noms');
    await page.goto(F + '#/sortie/zoo'); await page.reload(); await page.waitForTimeout(300);
    console.log('  infobulle :', JSON.stringify(await page.evaluate(() => document.querySelector('.ph[data-cle="zoo-54"]').title)));
    await page.click('#noms'); await cap('2_sortie_noms'); await controle('noms');
    const dep = await page.evaluate(() => [...document.querySelectorAll('.nom-f')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent));
    console.log('  noms sous les photos :', await page.evaluate(() => document.querySelectorAll('.nom-f').length), '| noms qui débordent :', dep.length ? dep.join(', ') : 'aucun', '| exemples :', await page.evaluate(() => [...document.querySelectorAll('.nom-f')].slice(0, 5).map(e => e.textContent).join(', ')));
    await page.click('[data-filtre="cotes"]'); await cap('2_sortie_mises_de_cote_noms'); await controle('mises de côté avec les noms');
    await page.click('[data-filtre="toutes"]'); await page.hover('.ph[data-cle="zoo-54"]'); await page.click('.ph[data-cle="zoo-54"] .loupe'); console.log('  voir en grand :', await page.evaluate(() => document.querySelector('.visio .haut').innerText.replace(/\s+/g, ' '))); await cap('2_sortie_en_grand_nom'); await page.keyboard.press('Escape');
  }
  // écran 3
  await page.goto(F + '#/album'); await page.reload(); await page.waitForTimeout(400);
  await cap('3_album'); await controle('album');
  // marges : tout texte doit tenir dans la zone sûre, sur les dix doubles pages et les trois idées
  const hors = await page.evaluate(() => {
    const out = []; const n = doubles().length;
    for (let d = 0; d < n; d++) for (let i = 0; i < 3; i++) {
      etat.double = d; etat.idees[doubles()[d].cle] = i; etat.marges = true; rendre3();
      const dp = document.querySelector('#dp'), m = [...dp.querySelectorAll('.marge')].map(x => x.getBoundingClientRect()), milieu = dp.getBoundingClientRect().left + dp.getBoundingClientRect().width / 2;
      for (const el of dp.querySelectorAll('.tx, .tx .legende')) {
        // en largeur : l'encre du texte ; en hauteur : la boîte de ligne (la police manuscrite a une zone de contenu bien plus haute que ses lettres)
        const b0 = el.getBoundingClientRect(); let r = { left: b0.left, right: b0.right, top: b0.top, bottom: b0.bottom };
        if (el.textContent.trim() && !el.matches('.legende')) { const g = document.createRange(); g.selectNodeContents(el); const q = g.getBoundingClientRect(); r.left = q.left; r.right = q.right; }
        const z = m[(r.left + r.right) / 2 < milieu ? 0 : 1];
        const dep = Math.max(z.left - r.left, r.right - z.right, z.top - r.top, r.bottom - z.bottom);
        if (dep > 0.6) out.push(`p. ${doubles()[d].pages.join('–')} idée ${i + 1} : « ${(el.textContent.trim() || el.dataset.vide).slice(0, 28)} » dépasse de ${dep.toFixed(1)} px`);
      }
    }
    for (const d of doubles()) etat.idees[d.cle] = 0;
    etat.double = doubleDe('zoo'); rendre3();
    return out;
  });
  console.log(`  textes hors de la zone sûre (${l}) :`, hors.length ? '\n    ' + hors.join('\n    ') : 'aucun');
  if (quoi === 'tout') {
    console.log('  cadre (px) :', await page.evaluate(() => { const dp = document.querySelector('#dp').getBoundingClientRect(); return [...document.querySelectorAll('#dp .marge')].map(x => { const r = x.getBoundingClientRect(); return `bords ${(r.left - dp.left).toFixed(1)}/${(r.top - dp.top).toFixed(1)}, largeur ${r.width.toFixed(1)}`; }).join(' ; ') + ` ; page ${(dp.width / 2).toFixed(1)}×${dp.height.toFixed(1)}`; }));
    await page.click('#marges'); await cap('3_album_sans_marges'); await page.click('#marges');
  }
  if (quoi === 'tout') {
    const idee = () => page.evaluate(() => document.querySelector('.nom-idee').innerText);
    console.log('  idée :', await idee());
    await page.click('#autres'); console.log('  idée :', await idee()); await cap('3_album_idee2');
    await page.click('#autres'); console.log('  idée :', await idee()); await cap('3_album_idee3');
    await page.click('#autres');
    await page.click('#dp .legende'); await page.keyboard.type('Le coyote nous a suivis du regard !'); await page.click('#autres'); await page.waitForTimeout(100);
    console.log('  légende après « Autres idées » :', await page.evaluate(() => document.querySelector('#dp .legende').textContent), '| cadenas :', await page.evaluate(() => !!document.querySelector('#dp .cadenas')));
    await cap('3_album_legende'); await page.click('#autres'); await page.click('#autres');
    await page.click('#dp .photo'); await cap('3_album_photo_choisie');
    await page.click('#rail button'); console.log('  outil :', await page.evaluate(() => document.querySelector('#toast').textContent));
    await page.click('.pl.non'); await cap('3_album_photo_posee');
    const n = await page.evaluate(() => document.querySelectorAll('.fr').length);
    for (let i = 0; i < n; i++) {
      await page.click(`.fr[data-d="${i}"]`); await cap(`3_album_double_${String(i + 1).padStart(2, '0')}`); await controle('double ' + (i + 1));
    }
    await page.click('.fr[data-d="0"]'); await page.click('#autres'); await cap('3_album_double_01_idee2'); await page.click('#autres'); await cap('3_album_double_01_idee3');
    await page.click('.fr[data-d="4"]'); await page.click('#autres'); await cap('3_album_double_05_idee2'); await page.click('#autres'); await cap('3_album_double_05_idee3');
    const iv = await page.evaluate(() => [...document.querySelectorAll('.fr')].findIndex(b => b.title.includes('Morvane')));
    await page.click(`.fr[data-d="${iv}"]`); await page.click('#autres'); await cap('3_album_voyage_idee2'); await page.click('#autres'); await cap('3_album_voyage_idee3');
    await page.click('.alerte'); await cap('3_album_alerte');
  }
  await ctx.close();
}
await nav.close();
console.log(erreurs.length ? 'ERREURS CONSOLE :\n' + erreurs.join('\n') : 'Console : aucune erreur.');
