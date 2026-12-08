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
    await page.click('.ph[data-cle="zoo-86"] .pile-nb');
    await page.click('.ph[data-cle="zoo-91"] .coche'); await page.click('.ph[data-cle="zoo-55"] .coche');
    await cap('2_sortie_cochees');
    await page.click('[data-lot="ensemble"]');
    await page.click('#cotesTete'); await page.waitForTimeout(100);
    await cap('2_sortie_gestes');
    await page.click('[data-cote="zoo-c0"]'); const apres3 = await lire();
    await page.keyboard.press('Control+z'); const apres4 = await lire();
    console.log(`compteur ${l}:\n  ${avant}\n  clic sur une photo gardée -> ${apres1}\n  clic sur une estompée -> ${apres2}\n  repêchage -> ${apres3}\n  annuler -> ${apres4}`);
    // clavier
    await page.click('#cotesTete');
    await page.focus('.ph[data-cle="zoo-152"]'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('Space'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('g'); await page.keyboard.press('c');
    console.log('  clavier ->', await lire(), '| focus :', await page.evaluate(() => document.activeElement.dataset.cle));
    await cap('2_sortie_clavier');
    await page.focus('.ph[data-cle="zoo-105"]'); await page.keyboard.press('s'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('s'); await page.keyboard.press('e');
    console.log('  touches S, S, E -> photos « ensemble » :', await page.evaluate(() => document.querySelectorAll('#grille .ens').length));
    await page.click('[data-filtre="album"]'); console.log('  filtre « Pour l’album » ->', await page.evaluate(() => document.querySelectorAll('#grille .ph').length), 'photos affichées'); await page.click('[data-filtre="toutes"]');
    await page.hover('.ph[data-cle="zoo-54"]'); await page.click('.ph[data-cle="zoo-54"] .loupe'); await cap('2_sortie_en_grand'); await page.keyboard.press('Escape');
    await page.click('#suiv'); await page.waitForTimeout(150); console.log('  sortie suivante ->', await page.evaluate(() => document.querySelector('#ligne2 h1').textContent));
    await page.goto(F + '#/sortie/bretagne'); await page.reload(); await page.waitForTimeout(300); await cap('2_sortie_voyage'); await controle('voyage');
  }
  // écran 3
  await page.goto(F + '#/album'); await page.reload(); await page.waitForTimeout(400);
  await cap('3_album'); await controle('album');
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
    const iv = await page.evaluate(() => [...document.querySelectorAll('.fr')].findIndex(b => b.title.includes('Saint-Aubry')));
    await page.click(`.fr[data-d="${iv}"]`); await page.click('#autres'); await cap('3_album_voyage_idee2'); await page.click('#autres'); await cap('3_album_voyage_idee3');
    await page.click('.alerte'); await cap('3_album_alerte');
  }
  await ctx.close();
}
await nav.close();
console.log(erreurs.length ? 'ERREURS CONSOLE :\n' + erreurs.join('\n') : 'Console : aucune erreur.');
