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
  const txt3 = sel => page.evaluate(q => { const e = document.querySelector(q); return e ? e.innerText.replace(/\s+/g, ' ').trim() : null; }, sel);
  const larg = () => page.evaluate(() => { const r = document.querySelector('#dp').getBoundingClientRect(); return `${r.width.toFixed(0)} × ${r.height.toFixed(0)} px`; });
  // toutes les doubles pages, dans toutes leurs dispositions : textes dans la zone sûre, barres qui ne dépassent pas
  const tour = await page.evaluate(() => {
    const out = []; const n = doubles().length; let nb = 0; const parPage = [];
    for (let d = 0; d < n; d++) { parPage.push(doubles()[d].pages[0] + ':' + disposDe(doubles()[d]).length); for (const [cle, nom] of disposDe(doubles()[d])) {
      nb++; etat.double = d; etat.idees[doubles()[d].cle] = cle; etat.marges = true; etat.planche = null; rendre3();
      for (const q of ['#outilsIdees', '#ligne3']) { const barre = document.querySelector(q), dernier = barre.lastElementChild.getBoundingClientRect().right, bord = barre.getBoundingClientRect().right - 12;
        if (dernier > bord + 0.5) out.push(`p. ${doubles()[d].pages.join('–')} « ${nom} » : ${q} dépasse de ${(dernier - bord).toFixed(0)} px`); }
      const dp = document.querySelector('#dp'), m = [...dp.querySelectorAll('.marge')].map(x => x.getBoundingClientRect()), milieu = dp.getBoundingClientRect().left + dp.getBoundingClientRect().width / 2;
      let mesure = 0;
      for (const el of dp.querySelectorAll('.tx, .tx .legende')) {
        // en largeur : l'encre du texte ; en hauteur : la boîte de ligne (la police manuscrite a une zone de contenu bien plus haute que ses lettres)
        const b0 = el.getBoundingClientRect(); let r = { left: b0.left, right: b0.right, top: b0.top, bottom: b0.bottom };
        if (el.textContent.trim() && !el.matches('.legende')) { const g = document.createRange(); g.selectNodeContents(el); const q = g.getBoundingClientRect(); r.left = q.left; r.right = q.right; }
        const z = m[(r.left + r.right) / 2 < milieu ? 0 : 1];
        const dep = Math.max(z.left - r.left, r.right - z.right, z.top - r.top, r.bottom - z.bottom);
        if (dep > 0.6) { mesure++; out.push(`p. ${doubles()[d].pages.join('–')} « ${nom} » : « ${(el.textContent.trim() || el.dataset.vide).slice(0, 24)} » dépasse de ${dep.toFixed(1)} px`); }
      }
      if ((mesure > 0) !== (textesHors(doubles()[d]).length > 0)) out.push(`p. ${doubles()[d].pages.join('–')} « ${nom} » : l’avertissement calculé (${textesHors(doubles()[d]).length}) ne correspond pas à la mesure (${mesure})`);
    } }
    for (const d of doubles()) delete etat.idees[d.cle];
    etat.double = doubleDe('zoo'); rendre3();
    return { out, nb, parPage };
  });
  console.log(`  ${tour.nb} dispositions essayées (page:nombre ${tour.parPage.join(' ')}) ; textes hors de la zone sûre ou barres qui dépassent (${l}) :`, tour.out.length ? '\n    ' + tour.out.join('\n    ') : 'aucun');
  console.log(`  double page (${l}×${h}), sans barre du bas : colonne ouverte`, await larg(), '| colonne :', await page.evaluate(() => document.querySelector('#plateau').getBoundingClientRect().width), 'px | frise :', await page.evaluate(() => document.querySelector('#frise').getBoundingClientRect().height), 'px | barre du bas :', await page.evaluate(() => !!document.querySelector('#bas3')));
  if (quoi === 'tout') {
    console.log('  cadre (px) :', await page.evaluate(() => { const dp = document.querySelector('#dp').getBoundingClientRect(); return [...document.querySelectorAll('#dp .marge')].map(x => { const r = x.getBoundingClientRect(); return `bords ${(r.left - dp.left).toFixed(1)}/${(r.top - dp.top).toFixed(1)}, largeur ${r.width.toFixed(1)}`; }).join(' ; ') + ` ; page ${(dp.width / 2).toFixed(1)}×${dp.height.toFixed(1)}`; }));
    await page.click('#marges'); await cap('3_album_sans_marges'); await page.click('#marges');
    await page.click('#replierListe'); await cap('3_album_colonne_repliee'); await controle('album, colonne repliée'); console.log('    colonne repliée', await larg());
    await page.click('#deplierListe');
    await page.dragAndDrop('.pl.non', '#dp'); await page.waitForTimeout(150); console.log('    glisser une photo vers la page ->', await txt3('#plateau .compte'), '|', await txt3('#ligne3 b'));
    await page.goto(F + '#/album'); await page.reload(); await page.waitForTimeout(400);
    // K. propositions
    const dispo = () => page.evaluate(() => dispoDe(doubles()[etat.double]));
    await page.click('#propositions'); await page.waitForTimeout(150); await cap('3_album_propositions'); await controle('propositions');
    console.log('  propositions :', await page.evaluate(() => [...document.querySelectorAll('.prop span')].map(e => e.textContent).join(' | ')), '| double page pendant la planche :', await larg(), '| bouton « Autres idées » :', await page.evaluate(() => !!document.querySelector('#autres')), '| message :', await txt3('.plateau .garde'));
    const np = await page.evaluate(() => document.querySelectorAll('.prop').length);
    for (let k = 1; k < np; k++) { await page.click(`.prop:nth-child(${k + 1})`); await page.waitForTimeout(80); await cap(`3_album_proposition_${k + 1}`); }
    console.log('    après un clic sur la dernière :', await dispo(), '| marquée :', await txt3('.prop.choisie span'));
    await page.click('#encoreProp'); console.log('    « Encore d’autres » :', await page.evaluate(() => [...document.querySelectorAll('.prop span')].map(e => e.textContent).join(' | ')), '|', await txt3('#toast')); await cap('3_album_propositions_encore');
    await page.click('#annulerProp'); console.log('    « Annuler » -> disposition', await dispo(), '| liste des photos revenue :', await page.evaluate(() => !!document.querySelector('.pl')));
    await page.click('#propositions'); await page.click('.prop[data-prop="fond"]'); await page.click('#garderProp'); console.log('    « Garder » -> disposition', await dispo(), '|', await txt3('#toast'));
    await page.click('#dp .legende'); await page.keyboard.type('Le coyote nous a suivis du regard !'); await page.click('#propositions'); await page.waitForTimeout(100);
    console.log('    page avec un texte tapé :', await txt3('.plateau .garde')); await cap('3_album_propositions_texte');
    await page.click('.prop[data-prop="grille"]'); console.log('    légende après une autre proposition :', await page.evaluate(() => document.querySelector('#dp .legende').textContent), '| cadenas :', await page.evaluate(() => !!document.querySelector('#dp .cadenas')));
    await cap('3_album_legende'); await page.click('.prop[data-prop="grande"]'); await page.click('#garderProp');
    await page.click('#dp .photo'); await cap('3_album_photo_choisie'); await controle('photo choisie');
    await page.click('#rail button'); console.log('  outil :', await txt3('#toast'));
    await page.click('#rail .fermer'); await page.click('.pl.non'); await cap('3_album_photo_posee');
    const n = await page.evaluate(() => document.querySelectorAll('.fr').length);
    for (let i = 0; i < n; i++) { await page.click(`.fr[data-d="${i}"]`); await cap(`3_album_double_${String(i + 1).padStart(2, '0')}`); await controle('double ' + (i + 1)); }
    const iv = await page.evaluate(() => [...document.querySelectorAll('.fr')].findIndex(b => b.title.includes('Morvane')));
    for (const [d, nom] of [[0, 'double_01'], [4, 'double_05'], [iv, 'voyage']]) {
      await page.click(`.fr[data-d="${d}"]`); await page.click('#propositions'); await page.waitForTimeout(120); await cap(`3_album_${nom}_propositions`); await controle(nom + ' propositions');
      await page.click('.prop:nth-child(2)'); await cap(`3_album_${nom}_proposition_2`); await page.click('.prop:nth-child(3)'); await cap(`3_album_${nom}_proposition_3`); await page.click('#annulerProp');
    }
    // I. avertissements en icône, « Préparer l'impression » en haut
    console.log('  signes sur la frise :', await page.evaluate(() => [...document.querySelectorAll('.fr .signe')].map(e => e.parentElement.querySelector('.lg').innerText.replace(/\s+/g, ' ')).join(' | ')));
    await page.click('#alertes'); await cap('3_album_alertes_liste'); console.log('  liste :', await page.evaluate(() => [...document.querySelectorAll('.menu .point')].map(e => e.innerText.trim()).join(' | ')));
    await page.click('.menu .point:nth-of-type(2)'); await page.waitForTimeout(100); console.log('    clic sur la 2e ->', await txt3('#ligne3 b'), '| repère :', await txt3('#dp .repere span')); await cap('3_album_alerte');
    await page.click('#imprimer'); await cap('3_album_preparer_impression'); await controle('préparer l’impression'); console.log('  fenêtre d’impression :', await txt3('.fenetre'));
    await page.click('#creerPdf'); console.log('    « Créer le PDF » :', await txt3('#toast')); await page.click('#fermerImp');
    // J. page « Impression »
    await page.click('#regler'); await page.waitForTimeout(150); await cap('3_impression'); await controle('impression');
    await page.screenshot({ path: `${OUT}3_impression_entiere_${l}x${h}.png`, fullPage: true });
    console.log('  page Impression :', await txt3('#ligne5 h1'), '| profils :', await page.evaluate(() => [...document.querySelectorAll('.profil span')].map(e => e.textContent).join(' | ')), '|', await txt3('#effet5'));
    await page.fill('#bord5', '4'); console.log('    bords à 4 mm : alerte visible', await page.evaluate(() => !document.querySelector('#alerte5').hidden), '|', await txt3('#alerte5')); await cap('3_impression_4mm');
    await page.fill('#bord5', '1'); await page.locator('#bord5').blur(); console.log('    1 mm tapé ->', await page.inputValue('#bord5'), 'mm');
    await page.fill('#bord5', '18'); console.log('    bords à 18 mm :', await txt3('#effet5'), '|', await txt3('#modifie5'));
    await page.click('#retour5b'); await page.waitForTimeout(150); console.log('    dans l’album :', await page.evaluate(() => { const dp = document.querySelector('#dp').getBoundingClientRect(), r = document.querySelector('#dp .marge').getBoundingClientRect(); return `cadre à ${((r.left - dp.left) / dp.height * 210).toFixed(1)} mm du bord`; }), '| avertissements :', await txt3('#alertes'), '| repères sur la page :', await page.evaluate(() => document.querySelectorAll('#dp .repere').length)); await cap('3_album_marges_18mm');
    await page.click('#reglages'); await page.waitForTimeout(100); await page.click('.profil input[value="saal"]'); console.log('    profil Saal Digital ->', await page.inputValue('#bord5'), 'et', await page.inputValue('#pli5'), 'mm'); await cap('3_impression_autre_profil');
    await page.click('.profil input[value="bf-rigide"]'); await page.click('[data-pas="pli5:1"]'); console.log('    bouton + du pli ->', await page.inputValue('#pli5'), 'mm'); await page.click('.profil input[value="bf-rigide"]'); console.log('    reclic sur le profil ->', await page.inputValue('#pli5'), 'mm');
    await page.click('#retour5'); await page.waitForTimeout(100); console.log('    retour :', await txt3('#alertes'));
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
    await page.click('.nav button[data-vers="3"]'); await page.waitForTimeout(200);
    console.log('  album ->', await txt('#dp .titre'), '| liste ->', await txt('.plateau h3'), '| frise ->', await txt('.fr[aria-current] .lg'));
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
