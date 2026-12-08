import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire('/home/tony/photo-album-assistant/app/package.json');
const { chromium } = require('playwright');
const BIB = join(homedir(), '.cache/ms-playwright/bibliotheques/racine/usr/lib/x86_64-linux-gnu');
const env = existsSync(BIB) ? { ...process.env, LD_LIBRARY_PATH: [BIB, process.env.LD_LIBRARY_PATH].filter(Boolean).join(':') } : process.env;
const nav = await chromium.launch({ env, executablePath: process.env.EXE });
const page = await nav.newPage();
page.on('pageerror', (e) => console.log('ERREUR PAGE', e.message));
page.on('crash', () => console.log('ONGLET PLANTÉ'));
await page.goto(pathToFileURL(process.argv[2]).href);
try {
  const r = await page.evaluate((t) => window.lancer(t), JSON.parse(process.argv[3] ?? '[50,150,300]'));
  console.log(r.join('\n'));
} catch (e) {
  console.log('ÉCHEC', e.message.slice(0, 300));
  console.log(await page.locator('#j').textContent().catch(() => '(page perdue)'));
}
await nav.close();
