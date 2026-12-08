import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, resolve as resoudre } from 'node:path';
export async function resolve(specifier, context, next) {
  if (specifier.startsWith('.') && context.parentURL?.startsWith('file:')) {
    const [chemin, requete] = specifier.split('?');
    const base = resoudre(dirname(fileURLToPath(context.parentURL)), chemin);
    for (const c of [base, `${base}.ts`, `${base}.tsx`, `${base}/index.ts`]) {
      if (existsSync(c) && !c.endsWith('/') && (c !== base || /\.[a-z]+$/.test(c))) return { url: pathToFileURL(c).href + (requete ? `?${requete}` : ''), shortCircuit: true };
    }
  }
  return next(specifier, context);
}
export async function load(url, context, next) {
  if (url.includes('?worker')) return { format: 'module', source: 'export default class {};', shortCircuit: true };
  if (url.includes('?raw')) return { format: 'module', source: `export default ${JSON.stringify(readFileSync(fileURLToPath(url.split('?')[0]), 'utf8'))};`, shortCircuit: true };
  if (url.endsWith('.json')) return { format: 'module', source: `export default ${readFileSync(fileURLToPath(url), 'utf8')};`, shortCircuit: true };
  return next(url, context);
}
