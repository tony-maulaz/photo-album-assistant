// Lit le tableau des dimensions de la zone professionnelle de Saal Digital (contenu chargé par script).
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { existsSync, writeFileSync } from 'node:fs';
const require = createRequire('/home/tony/photo-album-assistant/app/package.json');
const { chromium } = require('playwright');
const BIB = join(homedir(), '.cache/ms-playwright/bibliotheques/racine/usr/lib/x86_64-linux-gnu');
const env = existsSync(BIB) ? { ...process.env, LD_LIBRARY_PATH: [BIB, process.env.LD_LIBRARY_PATH].filter(Boolean).join(':') } : { ...process.env };
const url = process.argv[2];
const sortie = process.argv[3];
const nav = await chromium.launch({ env, executablePath: process.env.EXE });
const page = await nav.newPage({ viewport: { width: 1440, height: 2400 } });
const reponses = [];
page.on('response', async (r) => {
  const u = r.url();
  if (!/\.(png|jpg|jpeg|webp|svg|css|woff2?|gif|ico)(\?|$)/.test(u)) {
    let corps = '';
    try { corps = await r.text(); } catch {}
    reponses.push({ u, statut: r.status(), taille: corps.length, corps: corps.slice(0, 200000) });
  }
});
await page.goto(url, { waitUntil: 'load', timeout: 60000 });
page.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE', m.text().slice(0, 300)); });
page.on('requestfailed', (r) => console.log('ECHEC', r.url().slice(0, 200), r.failure()?.errorText));
await page.mouse.wheel(0, 600);
await page.waitForTimeout(25000);
const texte = await page.evaluate(() => document.querySelector('#c2')?.innerText ?? '');
const html = await page.evaluate(() => document.querySelector('#c2')?.innerHTML ?? '');
writeFileSync(sortie + '.txt', texte);
writeFileSync(sortie + '.html', html);
writeFileSync(sortie + '.json', JSON.stringify(reponses, null, 1));
console.log('texte', texte.length, 'reponses', reponses.map((r) => r.statut + ' ' + r.taille + ' ' + r.u).join('\n'));
await page.screenshot({ path: sortie + '.png', fullPage: false });
await nav.close();
