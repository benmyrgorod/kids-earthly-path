import { readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const output = fileURLToPath(new URL('../dist/', import.meta.url));
const base = new URL('https://example.invalid/kids-earthly-path/');
const html = await readFile(resolve(output, 'index.html'), 'utf8');
const css = await readFile(resolve(output, 'styles.css'), 'utf8');
const references = new Set([
  ...Array.from(html.matchAll(/\b(?:href|src)=["']([^"']+)["']/g), match => match[1]),
  ...Array.from(css.matchAll(/url\(\s*["']?([^\s"')]+)["']?\s*\)/g), match => match[1]),
]);

let checked = 0;
for (const reference of references) {
  if (reference.startsWith('#')) continue;
  const url = new URL(reference, base);
  if (url.origin !== base.origin) continue;
  if (!url.pathname.startsWith(base.pathname)) {
    throw new Error(`Reference leaves the GitHub Pages project path: ${reference}`);
  }
  const path = resolve(output, decodeURIComponent(url.pathname.slice(base.pathname.length)));
  if (!(await stat(path)).isFile()) throw new Error(`Missing built file: ${reference}`);
  checked += 1;
}

console.log(`Verified ${checked} local asset references under the GitHub Pages project path.`);
