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
  const txt3 = sel => page.evaluate(q => { const e = document.querySelector(q); return e ? e.innerText.replace(/\s+/g, ' ').trim() : null; }, sel);
  const taille = () => page.evaluate(() => { const r = document.querySelector('#dp').getBoundingClientRect(); return `${r.width.toFixed(0)} × ${r.height.toFixed(0)}`; });
  const centre = async sel => { const b = await page.locator(sel).first().boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2, b]; };
  // ---- cinquième version : l'écran « L'album » ----
  // toutes les doubles pages, toutes leurs dispositions, dans les deux formats : textes dans la zone sûre, barres qui ne dépassent pas
  const tour = await page.evaluate(() => {
    const out = [], resume = [];
    for (const format of ['paysage', 'portrait']) {
      recommencer(format); etat.marges = true; etat.vue = 2; let nb = 0;
      const n = doubles().length;
      for (let d = 0; d < n; d++) for (const cle of disposDe(doubles()[d])) {
        nb++; etat.double = d; etat.idees[doubles()[d].cle] = cle; etat.planche = null; etat.panneau = null; rendre3();
        const sp = doubles()[d], nom = nomDispo(cle), ou = `${format} ${nomPages(sp)} « ${nom} »`;
        for (const q of ['#outils5', '#sousPage', '.app']) { const barre = document.querySelector(q), dernier = barre.lastElementChild.getBoundingClientRect().right, bord = barre.getBoundingClientRect().right - 8; if (dernier > bord + 0.5) out.push(`${ou} : ${q} dépasse de ${(dernier - bord).toFixed(0)} px`); }
        if (sp.type === 'couv') continue;
        const dp = document.querySelector('#dp'), rd = dp.getBoundingClientRect(), u = rd.height / PH, b = etat.bord * MM * u, pli = etat.pli * MM * u, mil = rd.left + rd.width / 2;
        let mesure = 0;
        for (const el of dp.querySelectorAll('.tx, .tx .legende')) {
          // en largeur : l'encre du texte ; en hauteur : la boîte de ligne (la police manuscrite a une zone de contenu bien plus haute que ses lettres)
          const b0 = el.getBoundingClientRect(); let r = { left: b0.left, right: b0.right, top: b0.top, bottom: b0.bottom };
          if (el.textContent.trim() && !el.matches('.legende')) { const g = document.createRange(); g.selectNodeContents(el); const q = g.getBoundingClientRect(); r.left = q.left; r.right = q.right; }
          const droite = (r.left + r.right) / 2 >= mil, z = droite ? { left: mil + pli, right: rd.right - b } : { left: rd.left + b, right: mil - pli };
          const dep = Math.max(z.left - r.left, r.right - z.right, rd.top + b - r.top, r.bottom - (rd.bottom - b));
          if (dep > 0.6) { mesure++; if (!(sp.cle === 'duo-q03' && !droite)) out.push(`${ou} : « ${(el.textContent.trim() || el.dataset.vide).slice(0, 24)} » dépasse de ${dep.toFixed(1)} px`); }
        }
        if ((mesure > 0) !== (textesHors(sp).length > 0)) out.push(`${ou} : avertissement calculé (${textesHors(sp).length}) et mesure (${mesure}) ne concordent pas`);
        // aucune photo hors de la page (sauf fonds et photos inclinées)
        for (const e of disposer(sp, cle)) if (e.t === 'photo' && !e.rot && (e.x < -0.01 || e.y < -0.01 || e.x + e.w > 2 * PW + 0.01 || e.y + e.h > PH + 0.01 || e.w < 6 || e.h < 6)) out.push(`${ou} : photo hors page ou trop petite (${e.x.toFixed(0)},${e.y.toFixed(0)} ${e.w.toFixed(0)}×${e.h.toFixed(0)})`);
      }
      resume.push(`${format} : ${nb} dispositions sur ${n} doubles pages`);
    }
    recommencer('paysage'); etat.marges = false; etat.double = doubleDe('zoo'); rendre3();
    return { out, resume };
  });
  console.log(`  ${tour.resume.join(' ; ')} — anomalies (${l}×${h}) :`, tour.out.length ? '\n    ' + tour.out.join('\n    ') : 'aucune (hors l’exemple voulu de la page « Mars »)');
  // dimensions de la page affichée
  const dims = await page.evaluate(() => {
    const cas = [['paysage', 2, null], ['paysage', 2, 'photos'], ['paysage', 2, 'dispo'], ['paysage', 1, null], ['paysage', 1, 'photos'], ['portrait', 2, null], ['portrait', 2, 'photos'], ['portrait', 1, 'photos']], out = [];
    for (const [f, v, pan] of cas) {
      if (etat.format !== f) recommencer(f); etat.vue = v; etat.double = doubleDe('zoo'); etat.planche = null; etat.panneau = null; if (pan === 'dispo') ouvrirPlanche(); else etat.panneau = pan; rendre3();
      const r = document.querySelector('#dp').getBoundingClientRect(), m = mesures();
      out.push(`${f} ${v} page${v > 1 ? 's' : ''}, ${pan === 'photos' ? 'panneau Photos ouvert' + (m.dessus ? ' (par-dessus la page)' : '') : pan === 'dispo' ? 'panneau Disposition ouvert' : 'panneau fermé'} : ${r.width.toFixed(0)} × ${r.height.toFixed(0)}`);
    }
    recommencer('paysage'); etat.vue = 2; etat.panneau = null; etat.planche = null; etat.double = doubleDe('zoo'); rendre3();
    return out;
  });
  console.log(`  dimensions de la page (${l}×${h}) :\n    ` + dims.join('\n    '));
  if (quoi === 'tout') {
    await page.goto(F + '#/album'); await page.reload(); await page.waitForTimeout(400);
    console.log('  arrivée :', await txt3('#sousPage b'), '| barres :', await page.evaluate(() => `titre « L’album » : ${!!document.querySelector('#ligne3')}, rail : ${!!document.querySelector('.rail')}, barre du bas : ${!!document.querySelector('#bas3')}`), '| plein :', await page.evaluate(() => [...document.querySelectorAll('#ecran3 .plein, #appAlbum .plein')].map(e => e.innerText.trim()).join(', ')), '| marges visibles :', await page.evaluate(() => document.querySelector('#dp').classList.contains('avec-marges')));
    // M. manipulation directe
    let [x, y, b] = await centre('#dp .photo[data-cle="zoo-86"]');
    await page.mouse.move(x, y); await page.waitForTimeout(80); await cap('3_album_survol_recadrer');
    await page.mouse.click(x, y); await page.waitForTimeout(100); await cap('3_album_photo_choisie'); await controle('photo choisie');
    console.log('  photo choisie : poignées', await page.evaluate(() => document.querySelectorAll('#dp .photo.choisie .poignee').length), '| mini-barre :', await page.evaluate(() => [...document.querySelectorAll('.mini-barre button')].map(e => e.title.split(' :')[0]).join(' · ')), '| simple clic : déplacée ?', await page.evaluate(() => Object.keys(etat.manuel).length > 0));
    await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + 70, y - 30, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(100);
    let [rx, ry] = await centre('#dp .photo.choisie .poignee.rot'); await page.mouse.move(rx, ry); await page.mouse.down(); await page.mouse.move(rx - 22, ry + 6, { steps: 5 }); await cap('3_album_incliner_geste'); await page.mouse.up(); await page.waitForTimeout(100);
    let [px0, py0] = await centre('#dp .photo.choisie .poignee'); [x, y] = await centre('#dp .photo.choisie'); await page.mouse.move(px0, py0); await page.mouse.down(); await page.mouse.move(px0 - (x - px0) * 0.5, py0 - (y - py0) * 0.5, { steps: 5 }); await page.mouse.up(); await page.waitForTimeout(100);
    await cap('3_album_photo_deplacee_inclinee');
    console.log('  les autres photos n’ont pas bougé :', await page.evaluate(() => { const avant = disposerLibre(doubles()[etat.double], 'grande').filter(e => e.t === 'photo' && e.p.cle !== 'zoo-86'); return avant.every(e => { const el = document.querySelector(`#dp .photo[data-cle="${e.p.cle}"]`), b = el.dataset.b.split(',').map(Number); return Math.abs(b[0] - e.x) < 0.01 && Math.abs(b[1] - e.y) < 0.01 && Math.abs(b[2] - e.w) < 0.01; }); }));
    console.log('  après déplacer, incliner, agrandir :', await page.evaluate(() => JSON.stringify(etat.manuel['zoo-0'])), '| annuler :', await page.evaluate(() => etat.annuler.map(a => a.nom).join(' ; ')));
    await page.keyboard.press('Escape');
    const [ax, ay] = await centre('#dp .photo[data-cle="zoo-57"]'), [bx, by] = await centre('#dp .photo[data-cle="zoo-54"]');
    await page.mouse.move(ax, ay); await page.mouse.down(); await page.mouse.move(bx, by, { steps: 8 }); await cap('3_album_echanger_geste'); await page.mouse.up(); await page.waitForTimeout(100);
    console.log('  glissée sur une autre :', await txt3('#toast'));
    await page.click('[data-outil="dispo"]'); await page.waitForTimeout(100); console.log('  panneau Disposition, page modifiée :', await txt3('#panneau .garde')); await page.click('.prop:nth-child(2)'); await cap('3_album_disposition_apres_gestes');
    console.log('    la photo déplacée garde sa place :', await page.evaluate(() => { const m = etat.manuel['zoo-0']['zoo-86']; const b = document.querySelector('#dp .photo[data-cle="zoo-86"]').dataset.b.split(',').map(Number); return Math.abs(b[0] - m.x) < 0.01 && Math.abs(b[4] - m.rot) < 0.01; }));
    await page.click('[data-pan="annulerDispo"]');
    for (let k = 0; k < 4; k++) await page.keyboard.press('Control+z');
    console.log('  après 4 Ctrl+Z :', await page.evaluate(() => JSON.stringify(etat.manuel)), '|', await txt3('#toast'));
    [x, y] = await centre('#dp .photo[data-cle="zoo-86"]'); await page.mouse.click(x, y); await page.click('.mini-barre [data-mb="recadrer"]'); await cap('3_album_recadrer'); await controle('recadrer'); await page.click('#recNon');
    await page.click('.mini-barre [data-mb="fond"]'); await cap('3_album_mise_en_fond'); await page.keyboard.press('Control+z');
    // N. panneau « Photos »
    await page.click('[data-outil="photos"]'); await page.waitForTimeout(150); await cap('3_album_photos'); await controle('panneau photos');
    console.log('  panneau Photos :', await txt3('#panneau h2'), '|', await txt3('#panneau .compte'), '|', await txt3('#panneau .case'), '| vignettes de', await page.evaluate(() => Math.round(document.querySelector('.pv').getBoundingClientRect().width)), 'px | largeur', await page.evaluate(() => document.querySelector('#panneau').getBoundingClientRect().width), '| page :', await taille(), '| par-dessus :', await page.evaluate(() => document.querySelector('#atelier').classList.contains('dessus')));
    const [hx, hy] = await centre('#poigneeL'); await page.mouse.move(hx, hy); await page.mouse.down(); await page.mouse.move(hx + 300, hy, { steps: 4 }); await page.mouse.up();
    console.log('    bord tiré à fond :', await page.evaluate(() => document.querySelector('#panneau').getBoundingClientRect().width), 'px ; page', await taille());
    await page.mouse.move(hx + 120, hy); await page.mouse.down(); await page.mouse.move(40, hy, { steps: 4 }); await page.mouse.up(); console.log('    bord tiré au plus étroit :', await page.evaluate(() => document.querySelector('#panneau').getBoundingClientRect().width), 'px');
    await page.evaluate(() => { etat.lPanneau = 300; rendre3(); });
    for (const v of ['1', '4']) { await page.fill('#tailleV', v); await page.dispatchEvent('#tailleV', 'input'); console.log(`    curseur de taille à ${v} :`, await page.evaluate(() => Math.round(document.querySelector('.pv').getBoundingClientRect().width)), 'px'); }
    await page.evaluate(() => { etat.tv = 3; rendre3(); });
    await page.click('[data-portee="toutes"]'); await cap('3_album_photos_toutes'); await controle('toutes les photos'); console.log('    toutes les photos :', await txt3('#panneau h2'), '|', await txt3('#panneau .compte'), '| sorties :', await page.evaluate(() => document.querySelectorAll('#panneau h3').length));
    await page.selectOption('#sauter', 'zoo'); await page.waitForTimeout(100);
    // retirer des photos de la page, puis les reposer à plusieurs
    await page.evaluate(() => { etat.panneau = null; rendre3(); });
    for (const c of ['zoo-57', 'zoo-55', 'zoo-91']) { [x, y] = await centre(`#dp .photo[data-cle="${c}"]`); await page.mouse.click(x, y); await page.click('.mini-barre [data-mb="retirer"]'); }
    await cap('3_album_photos_retirees');
    await page.click('[data-outil="photos"]'); await page.click('[data-portee="sortie"]'); await page.click('#filtreNon');
    console.log('  après 3 photos retirées :', await txt3('#panneau .compte'), '|', await txt3('#panneau .case'), '| vignettes :', await page.evaluate(() => document.querySelectorAll('.pv').length));
    await page.click('.pv:nth-child(1)'); await page.waitForTimeout(450); await page.click('.pv:nth-child(3)', { modifiers: ['Shift'] }); await cap('3_album_selection_multiple'); await controle('sélection multiple');
    console.log('    sélection (clic puis Maj+clic) :', await txt3('#panneau .p-pied'));
    const autres = () => page.evaluate(() => JSON.stringify([...document.querySelectorAll('#dp .photo')].filter(e => !(etat.manuel[doubles()[etat.double].cle] || {})[e.dataset.cle]).map(e => e.dataset.cle + ':' + e.dataset.b)));
    const avantPose = await autres();
    await page.click('[data-pan="ici"]'); await page.waitForTimeout(150); await cap('3_album_selection_posee'); await controle('après la pose');
    console.log('    après « Mettre sur cette page » :', await txt3('#toast'), '| panneau Disposition ouvert tout seul :', await page.evaluate(() => etat.panneau === 'dispo'), '| photos sur la double page :', await page.evaluate(() => document.querySelectorAll('#dp .photo').length), '| les autres ont bougé :', (await autres()) !== avantPose, '| posées :', await page.evaluate(() => Object.entries(etat.manuel[doubles()[etat.double].cle] || {}).map(([c, m]) => `${c} en ${m.x.toFixed(0)},${m.y.toFixed(0)}`).join(' ; ')));
    await page.click('[data-outil="dispo"]'); await page.waitForTimeout(120); await cap('3_album_redistribuee'); console.log('    « Changer la disposition » demandé : photos encore figées', await page.evaluate(() => Object.keys(etat.manuel[doubles()[etat.double].cle] || {}).length), '| dans la disposition :', await page.evaluate(() => document.querySelectorAll('#dp .photo').length));
    await page.click('[data-pan="annulerDispo"]'); console.log('    « Annuler » : photos de nouveau là où elle les avait posées', await page.evaluate(() => Object.keys(etat.manuel[doubles()[etat.double].cle] || {}).length));
    await page.keyboard.press('Control+z'); console.log('    Ctrl+Z :', await txt3('#toast'));
    await page.evaluate(() => { etat.panneau = 'photos'; rendre3(); }); await page.click('.pv:nth-child(1)'); await page.waitForTimeout(450); await page.click('.pv:nth-child(2)'); await page.click('[data-pan="nouvelle"]'); await page.waitForTimeout(150); await cap('3_album_nouvelle_page');
    console.log('    « Mettre sur une nouvelle page » :', await txt3('#sousPage b'), '| frise :', await txt3('.fr[aria-current] .lg'), '|', await txt3('#toast'), '| dos :', await page.evaluate(() => dosMm() + ' mm pour ' + totalPages() + ' pages'));
    // R. le lâcher tombe sous le pointeur : 1 et 2 pages, paysage et portrait
    for (const [format, vue] of [['paysage', 2], ['paysage', 1], ['portrait', 2], ['portrait', 1]]) {
      await page.goto(F + '#/album'); await page.reload(); await page.waitForTimeout(300);
      await page.evaluate(([f, v]) => { if (f !== etat.format) recommencer(f); etat.vue = v; etat.cote = 'D'; etat.double = doubleDe('zoo'); etat.panneau = 'photos'; etat.portee = 'toutes'; rendre3(); }, [format, vue]);
      const bd = await page.locator('#dp').boundingBox(), fx = vue === 2 && format === 'paysage' ? 0.74 : 0.62, fy = 0.36, av2 = await autres();
      await page.dragAndDrop('.pv >> nth=3', '#dp', { targetPosition: { x: bd.width * fx, y: bd.height * fy } }); await page.waitForTimeout(150);
      const ecartPx = await page.evaluate(([fx2, fy2]) => { const d = document.querySelector('#dp').getBoundingClientRect(), r = document.querySelector('#dp .photo.choisie').getBoundingClientRect(); return [Math.abs(r.left + r.width / 2 - d.left - d.width * fx2), Math.abs(r.top + r.height / 2 - d.top - d.height * fy2)].map(v => v.toFixed(1)).join(' / '); }, [fx, fy]);
      console.log(`    lâcher, ${format} ${vue} page${vue > 1 ? 's' : ''} : écart entre le pointeur et le centre de la photo ${ecartPx} px | choisie avec poignées : ${await page.evaluate(() => document.querySelectorAll('#dp .photo.choisie .poignee').length)} | les autres ont bougé : ${(await autres()) !== av2}`);
      if (format === 'paysage' && vue === 2) {
        await cap('3_album_photo_lachee'); await controle('photo lâchée');
        await page.evaluate(() => { etat.panneau = 'photos'; rendre3(); }); for (const k of [6, 7, 8]) await page.click(`.pv >> nth=${k}`, { delay: 0 }).then(() => page.waitForTimeout(430));
        const bd2 = await page.locator('#dp').boundingBox(); await page.dragAndDrop('.pv >> nth=7', '#dp', { targetPosition: { x: bd2.width * 0.7, y: bd2.height * 0.7 } }); await page.waitForTimeout(150);
        await cap('3_album_lot_lache'); console.log('    lot de 3 lâché :', await txt3('#toast'), '| inclinaisons :', await page.evaluate(() => Object.values(etat.manuel[doubles()[etat.double].cle]).map(m => m.rot).join(', ')));
      }
      if (format === 'portrait' && vue === 1) await cap('3_album_portrait_photo_lachee');
    }
    await page.goto(F + '#/album'); await page.reload(); await page.waitForTimeout(400);
    // O. une page, deux pages
    await page.click('[data-vue="1"]'); await page.waitForTimeout(120); await cap('3_album_une_page'); await controle('une page'); console.log('  1 page :', await txt3('#sousPage b'), '| page', await taille(), '| frise :', await txt3('.fr[aria-current] .lg'));
    await page.click('#dSuiv'); console.log('    flèche ->', await txt3('#sousPage b')); await page.click('#dSuiv'); console.log('    flèche ->', await txt3('#sousPage b')); await page.click('#dPrec');
    await page.click('[data-outil="photos"]'); await page.waitForTimeout(100); await cap('3_album_une_page_photos'); await controle('une page, photos'); console.log('    panneau ouvert : page', await taille(), '| par-dessus :', await page.evaluate(() => document.querySelector('#atelier').classList.contains('dessus')));
    await page.click('[data-outil="dispo"]'); await page.waitForTimeout(100); await cap('3_album_une_page_dispositions'); console.log('    propositions pour une page :', await page.evaluate(() => [...document.querySelectorAll('.prop > span')].map(e => e.textContent).join(' | ')));
    await page.click('.prop:nth-child(3)'); await page.click('[data-pan="garder"]'); await page.click('[data-vue="2"]'); await cap('3_album_deux_pages_apres');
    console.log('    retour à 2 pages : disposition', await page.evaluate(() => dispoDe(doubles()[etat.double])));
    await page.goto(F + '#/album'); await page.reload(); await page.waitForTimeout(400);
    // P. changer la disposition
    await cap('3_album'); await controle('album');
    await page.click('[data-outil="dispo"]'); await page.waitForTimeout(150); await cap('3_album_dispositions'); await controle('dispositions');
    console.log('  dispositions :', await page.evaluate(() => [...document.querySelectorAll('.prop > span')].map(e => e.textContent).join(' | ')), '| vignette de', await page.evaluate(() => Math.round(document.querySelector('.prop .dp').getBoundingClientRect().width)), 'px | page', await taille(), '| message :', await txt3('#panneau .garde'));
    const np = await page.evaluate(() => document.querySelectorAll('.prop').length);
    for (let k = 1; k < np; k++) { await page.click(`.prop:nth-child(${k + 1})`); await page.waitForTimeout(80); await cap(`3_album_disposition_${k + 1}`); }
    await page.click('[data-pan="encore"]'); console.log('    « Encore d’autres » :', await page.evaluate(() => [...document.querySelectorAll('.prop > span')].map(e => e.textContent).join(' | ')), '|', await txt3('#toast')); await cap('3_album_dispositions_encore');
    await page.click('[data-pan="annulerDispo"]'); console.log('    « Annuler » ->', await page.evaluate(() => dispoDe(doubles()[etat.double])));
    await page.click('[data-outil="dispo"]'); await page.click('.prop:nth-child(3)'); await page.click('[data-pan="garder"]'); console.log('    « Garder » ->', await page.evaluate(() => dispoDe(doubles()[etat.double])), '|', await txt3('#toast')); await page.keyboard.press('Control+z'); console.log('    Ctrl+Z ->', await page.evaluate(() => dispoDe(doubles()[etat.double])));
    // Q. marges
    await page.click('#dp .legende'); await page.keyboard.type('Le coyote nous a suivis du regard !'); await cap('3_album_texte_tape_marges'); console.log('  texte tapé : marges visibles', await page.evaluate(() => document.querySelector('#dp').classList.contains('avec-marges')));
    await page.keyboard.press('Enter'); await page.click('#dp .titre'); await cap('3_album_texte_choisi_marges'); console.log('    titre choisi : marges visibles', await page.evaluate(() => document.querySelector('#dp').classList.contains('avec-marges')), '| bande du pli :', await page.evaluate(() => getComputedStyle(document.querySelector('#dp .bande-pli')).display));
    await page.keyboard.press('Escape'); console.log('    rien de choisi : marges visibles', await page.evaluate(() => document.querySelector('#dp').classList.contains('avec-marges')));
    await page.click('#marges'); await cap('3_album_marges');
    const n = await page.evaluate(() => document.querySelectorAll('.fr').length);
    const nomCap = () => page.evaluate(() => { const d = doubles()[etat.double]; return d.type === 'couv' ? 'couverture' : d.type === 'un' ? 'page_01' : 'pages_' + d.pages.map(x => String(x).padStart(2, '0')).join('-'); });
    for (let i = 0; i < n; i++) { await page.click(`.fr[data-d="${i}"] .dp`, { position: { x: 5, y: 5 }, force: true }); await cap('3_album_' + await nomCap()); await controle('double ' + (i + 1)); }
    await page.click('#marges');
    // I. avertissements, impression
    await page.click('#alertes'); await cap('3_album_alertes_liste'); console.log('  avertissements :', await page.evaluate(() => [...document.querySelectorAll('.menu .point')].map(e => e.innerText.trim()).join(' | ')));
    await page.click('.menu .point:nth-of-type(2)'); await page.waitForTimeout(100); console.log('    clic sur le 2e ->', await txt3('#sousPage b'), '| repère :', await txt3('#dp .repere span')); await cap('3_album_alerte');
    await page.click('#imprimer'); await cap('3_album_preparer_impression'); await controle('préparer l’impression'); await page.click('#fermerImp');
    // O. format : choisi avant, changer = recommencer
    await page.click('#regler'); await page.waitForTimeout(150); await cap('3_impression'); await controle('impression');
    await page.screenshot({ path: `${OUT}3_impression_entiere_${l}x${h}.png`, fullPage: true });
    await page.fill('#bord5', '18'); console.log('  page Impression, bords à 18 mm :', await txt3('#effet5')); await page.click('.profil input[value="bf-rigide"]');
    await page.click('#changerFormat'); await cap('3_impression_changer_format'); await controle('changer de format'); console.log('  confirmation :', await txt3('.fenetre'));
    await page.click('#formatOui'); await page.waitForTimeout(200); await cap('3_album_portrait'); await controle('portrait');
    console.log('    après confirmation :', await txt3('#toast'), '| format', await page.evaluate(() => etat.format), '| page', await taille(), '| légende gardée :', await page.evaluate(() => parId.zoo.textes['zoo-l0']));
    await page.evaluate(() => { etat.marges = false; rendre3(); });
    const np2 = await page.evaluate(() => document.querySelectorAll('.fr').length);
    for (let i = 0; i < np2; i++) { await page.click(`.fr[data-d="${i}"] .dp`, { position: { x: 5, y: 5 }, force: true }); await cap('3_album_portrait_' + await nomCap()); await controle('portrait double ' + (i + 1)); }
    await page.click('.fr[data-d="7"] .dp', { position: { x: 5, y: 5 }, force: true }); await page.click('[data-outil="photos"]'); await page.waitForTimeout(100); await cap('3_album_portrait_photos'); await controle('portrait, photos');
    await page.click('[data-outil="dispo"]'); await page.waitForTimeout(100); await cap('3_album_portrait_dispositions'); console.log('    dispositions en portrait :', await page.evaluate(() => [...document.querySelectorAll('.prop > span')].map(e => e.textContent).join(' | '))); await page.click('[data-pan="garder"]');
    await page.click('[data-vue="1"]'); await page.waitForTimeout(100); await cap('3_album_portrait_une_page'); await page.click('#marges'); await cap('3_album_portrait_une_page_marges'); await page.click('[data-vue="2"]'); await cap('3_album_portrait_marges'); await page.click('#marges');
    // S. la couverture et le texte du dos
    await page.goto(F + '#/album/1'); await page.reload(); await page.waitForTimeout(400);
    await cap('3_album_couverture'); await controle('couverture');
    console.log('  couverture :', await txt3('#sousPage'), '| étiquettes :', await page.evaluate(() => [...document.querySelectorAll('#dp .et-couv')].map(e => e.textContent).join(' · ')), '| page', await taille(), '| avertissements :', await txt3('#alertes'), '| frise :', await page.evaluate(() => [...document.querySelectorAll('.fr .lg')].slice(0, 3).map(e => e.innerText.replace(/\s+/g, ' ').trim()).join(' | ')));
    console.log('    géométrie :', await page.evaluate(() => { const g = geoCouv(), d = document.querySelector('#dp').getBoundingClientRect(), mm = d.height / (g.H / MM); return `dos ${dosMm()} mm = ${(g.dos / MM * mm).toFixed(1)} px ; rembord ${(g.R / MM).toFixed(0)} mm ; à plat ${(g.L / MM).toFixed(0)} × ${(g.H / MM).toFixed(0)} mm`; }));
    await page.click('#marges'); await cap('3_album_couverture_marges'); await controle('couverture, marges'); console.log('    repères :', await page.evaluate(() => `rembord ${document.querySelectorAll('#dp .rembord').length}, zones sûres ${document.querySelectorAll('#dp .marge').length}, traits du dos ${document.querySelectorAll('#dp .trait-dos').length}`)); await page.click('#marges');
    await page.click('#alertes'); await cap('3_album_couverture_avertissements'); console.log('    liste :', await page.evaluate(() => [...document.querySelectorAll('.menu .point')].map(e => e.innerText.trim()).join(' | '))); await page.keyboard.press('Escape');
    await page.fill('#texteDos', 'Famille Dupré · Nos aventures 2025'); await cap('3_album_couverture_dos_modifie'); console.log('    texte du dos tapé ->', await txt3('#dp .dos'), '| avertissements :', await txt3('#alertes'));
    await page.fill('#texteDos', 'Famille Dupré · ' + 'Nos aventures de l’année, au fil des saisons et des sorties · '.repeat(4) + '2025'); console.log('    texte très long -> avertissements :', await txt3('#alertes'), '|', await page.evaluate(() => avertCouv(dispoDe(doubles()[0])).map(v => v.court).join(' | '))); await cap('3_album_couverture_dos_trop_long');
    await page.fill('#texteDos', 'Famille Dupré · 2025');
    await page.click('#dp .titre-couv'); await page.keyboard.press('Control+a'); await page.keyboard.type('Notre année 2025'); await page.keyboard.press('Enter'); console.log('    titre tapé ->', await page.evaluate(() => etat.couv.titre));
    await page.click('[data-outil="dispo"]'); await page.waitForTimeout(150); await cap('3_album_couverture_dispositions'); await controle('couverture, dispositions'); console.log('    dispositions de couverture :', await page.evaluate(() => [...document.querySelectorAll('.prop > span')].map(e => e.textContent).join(' | ')));
    for (const k of [2, 3, 4]) { await page.click(`.prop:nth-child(${k})`); await page.waitForTimeout(80); await cap(`3_album_couverture_disposition_${k}`); console.log(`      ${k} : avertissements`, await txt3('#alertes')); }
    await page.click('[data-pan="annulerDispo"]');
    [x, y] = await centre('#dp .photo[data-cle="bretagne-14"]'); await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + 60, y + 40, { steps: 5 }); await page.mouse.up(); await page.waitForTimeout(100);
    [rx, ry] = await centre('#dp .photo.choisie .poignee.rot'); await page.mouse.move(rx, ry); await page.mouse.down(); await page.mouse.move(rx + 18, ry + 5, { steps: 4 }); await page.mouse.up(); await page.waitForTimeout(100);
    await cap('3_album_couverture_photo_deplacee'); console.log('    gestes sur la couverture :', await page.evaluate(() => JSON.stringify(etat.manuel.couv)));
    await page.keyboard.press('Escape'); await page.click('[data-outil="photos"]'); await page.waitForTimeout(100); const bc = await page.locator('#dp').boundingBox();
    await page.dragAndDrop('.pv >> nth=12', '#dp', { targetPosition: { x: bc.width * 0.8, y: bc.height * 0.72 } }); await page.waitForTimeout(150); await cap('3_album_couverture_photo_lachee');
    console.log('    photo lâchée sur la couverture :', await txt3('#toast'), '| elle reste aussi sur sa page :', await page.evaluate(() => { const c = etat.couv.extras[0]; return c + ' p. ' + (pagesDesPhotos().get(c) || {}).page; }));
    await page.click('.fr[data-d="1"] .dp', { position: { x: 5, y: 5 }, force: true }); await cap('3_album_page_01_titre'); console.log('    page 1 :', await txt3('#sousPage b'), '|', await txt3('#dp .titre'));
    await page.click('#regler'); await page.waitForTimeout(100); console.log('    page Impression :', await page.evaluate(() => [...document.querySelectorAll('.champ-r')].map(e => e.innerText.replace(/\s+/g, ' ')).find(t => t.startsWith('Dos du livre')))); await cap('3_impression_dos');
    // le premier choix du format
    await page.goto(F + '#/annee'); await page.reload(); await page.waitForTimeout(300); await page.click('.nav button[data-vers="3"]'); await page.waitForTimeout(200); await cap('3_album_choix_format'); await controle('choix du format');
    console.log('  première ouverture de « L’album » :', await txt3('.choix-boite h1'), '| brouillon visible :', await page.evaluate(() => !document.querySelector('#atelier').hidden), '| aperçus dans leur carte :', await page.evaluate(() => [...document.querySelectorAll('.carte-format')].every(c => { const a = c.querySelector('.illus').getBoundingClientRect(), d = c.querySelector('.dp').getBoundingClientRect(); return d.left >= a.left && d.right <= a.right && d.top >= a.top && d.bottom <= a.bottom; })));
    await page.click('[data-choix="portrait"]'); await cap('3_album_choix_format_portrait'); await page.click('[data-choix="paysage"]'); await page.click('#composer'); await page.waitForTimeout(200);
    console.log('    « Composer l’album » ->', await txt3('#sousPage b'), '| format', await page.evaluate(() => etat.format));
  }
  if (quoi === 'tout') {
    // ---- quatrième version : créer les dossiers, renommer, fichiers renommés ----
    const txt = sel => page.evaluate(q => { const e = document.querySelector(q); return e ? e.innerText.replace(/\s+/g, ' ').trim() : null; }, sel);
    await page.goto(F + '#/annee'); await page.reload(); await page.waitForTimeout(300);
    console.log('  avant :', await txt('.etat-dossiers'), '| bouton plein :', await txt('#bas1 .plein'));
    await cap('1_annee_avant_dossiers'); await controle('année avant dossiers');
    await page.click('#creer'); await cap('1_annee_creer_dossiers'); await controle('fenêtre créer');
    console.log('  fenêtre :', await txt('.fenetre > p'), '|', await txt('.fenetre .regle'));
    console.log('  arbre :', await page.evaluate(() => [...document.querySelectorAll('.arbre .ar .chemin')].map(e => e.textContent).join(' ; ')));
    await page.click('#toutArbre'); await cap('1_annee_creer_dossiers_tout'); await controle('fenêtre créer, tout');
    console.log('  plus long dossier :', await page.evaluate(() => [...document.querySelectorAll('.arbre .ar .chemin')].map(e => e.textContent).sort((x, y) => y.length - x.length)[0]));
    await page.click('#toutArbre'); await page.click('#creerOui'); await page.waitForTimeout(500); await cap('1_annee_creation_en_cours'); await page.waitForTimeout(2200);
    console.log('  après :', await txt('.etat-dossiers'), '| bouton plein :', await txt('#bas1 .plein'), '| « Créer les dossiers » encore là :', await page.evaluate(() => !!document.querySelector('#creer')));
    await cap('1_annee_dossiers_crees'); await controle('année après dossiers');
    // renommer depuis le menu d'une carte
    await page.click('.carte[data-sortie="paques"] .plus'); await page.click('.menu button[data-q="Renommer"]');
    await page.fill('#champNom', 'Chasse aux œufs chez Papi Georges, 21 avril'); await cap('1_annee_renommer'); await controle('renommer une carte');
    console.log('  renommer (carte) : sur le disque', await txt('#apDossier'), '|', await txt('#apFichiers'));
    await page.keyboard.press('Enter'); console.log('  carte ->', await txt('.carte[data-sortie="paques"] h3'), '| message :', await txt('#toast'));
    // renommer depuis le crayon du titre, puis vérifier la carte, le titre, les fichiers, le plateau et l'album
    await page.click('.carte[data-sortie="zoo"] h3'); await page.waitForTimeout(150);
    console.log('  bande :', await txt('#cotes .quoi'), '| infobulle de « Sortie suivante » :', JSON.stringify(await page.evaluate(() => document.querySelector('#suiv').title)));
    await page.click('#noms');
    const debord = async () => page.evaluate(() => [...document.querySelectorAll('.nom-f')].filter(e => e.scrollWidth > e.clientWidth + 1).length);
    console.log('  noms sous les photos :', await page.evaluate(() => [...document.querySelectorAll('.nom-f')].slice(0, 4).map(e => e.textContent).join(', ')), '| qui débordent :', await debord());
    console.log('  infobulle d’une photo :', JSON.stringify(await page.evaluate(() => document.querySelector('.ph[data-cle="zoo-54"]').title)));
    await cap('2_sortie_noms'); await controle('noms renommés');
    await page.click('[data-filtre="cotes"]'); await cap('2_sortie_mises_de_cote_noms'); await controle('mises de côté, noms'); console.log('  mises de côté :', await page.evaluate(() => [...document.querySelectorAll('.nom-f')].slice(0, 3).map(e => e.title).join(' | ')), '| qui débordent :', await debord());
    await page.click('[data-filtre="toutes"]');
    await page.hover('.ph[data-cle="zoo-54"]'); await page.click('.ph[data-cle="zoo-54"] .loupe'); console.log('  voir en grand :', await txt('.visio .haut')); await cap('2_sortie_en_grand_nom'); await page.keyboard.press('Escape');
    await page.click('.ph[data-cle="zoo-86"] .pile-nb'); await page.click('[data-raf-act="comparer"]'); console.log('  comparer :', await page.evaluate(() => [...document.querySelectorAll('.nom-c')].map(e => e.textContent).join(', '))); await cap('2_sortie_comparer'); await controle('comparer'); await page.keyboard.press('Escape');
    await page.click('#renommer'); await cap('2_sortie_renommer'); await controle('renommer la sortie');
    await page.fill('#champNom', 'Zoo de Servane avec les cousins, 19 avril'); await cap('2_sortie_renommer_frappe');
    console.log('  renommer (crayon) : sur le disque', await txt('#apDossier'));
    await page.fill('#champNom', 'Zoo de Servane avec les cousins'); console.log('  sans date :', await txt('#apDossier'), '|', await txt('#apDate'));
    await page.fill('#champNom', 'Zoo de Servane avec les cousins, 19 avril'); await page.click('.bulle [data-r="oui"]');
    console.log('  titre ->', await txt('#ligne2 h1'), '| fichiers ->', await page.evaluate(() => [...document.querySelectorAll('.nom-f')].slice(0, 2).map(e => e.title.split(' · ')[0] + ' = ' + e.textContent).join(' ; ')), '| qui débordent :', await debord());
    await cap('2_sortie_renommee'); await controle('sortie renommée');
    await page.click('.nav button[data-vers="3"]'); await page.waitForTimeout(200); await page.click('#composer'); await page.waitForTimeout(200);
    console.log('  album ->', await txt('#dp .titre'), '| frise ->', await txt('.fr[aria-current] .lg'));
    await cap('3_album_sortie_renommee'); await controle('album après renommage');
    await page.click('.nav button[data-vers="1"]'); console.log('  carte ->', await txt('.carte[data-sortie="zoo"] h3'));
    // une sortie du voyage, renommée depuis son menu
    await page.click('.dans-voyage [data-etape="1"]'); await page.waitForTimeout(150); await page.click('[data-etape-menu="1"]'); await page.click('.menu button[data-q="Renommer"]');
    await page.fill('#champNom', 'Grande plage de Saint-Aubry, 13 juillet'); await cap('2_sortie_voyage_renommer'); await page.keyboard.press('Enter');
    console.log('  sortie du voyage ->', await txt('#etape-1 h3'), '| fichier :', await page.evaluate(() => document.querySelector('#etape-1 + .ph').title.split('\n')[0]));
    // « Sortie suivante » met les dossiers à jour
    await page.goto(F + '#/annee'); await page.reload(); await page.waitForTimeout(300);
    await page.click('#creer'); await page.click('#creerOui'); await page.waitForTimeout(2700);
    await page.click('.carte[data-sortie="zoo"] h3'); await page.waitForTimeout(150); await cap('2_sortie_dossiers_a_jour'); await controle('sortie, dossiers créés');
    await page.click('#suiv'); await page.waitForTimeout(150); console.log('  après « Sortie suivante » :', await txt('#toast'));
    await page.click('.nav button[data-vers="1"]'); console.log('  année :', await txt('.etat-dossiers'));
  }
  await ctx.close();
}
await nav.close();
console.log(erreurs.length ? 'ERREURS CONSOLE :\n' + erreurs.join('\n') : 'Console : aucune erreur.');
