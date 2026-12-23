import { readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const output = fileURLToPath(new URL('../dist/', import.meta.url));
const base = new URL('https://example.invalid/kids-earthly-path/');
const html = await readFile(resolve(output, 'index.html'), 'utf8');
const css = await readFile(resolve(output, 'styles.css'), 'utf8');
const javascript = (await Promise.all(['site.js', 'reader.js'].map(name => readFile(resolve(output, name), 'utf8')))).join('\n');
const references = new Set([
  ...Array.from(html.matchAll(/\b(?:href|src)=["']([^"']+)["']/g), match => match[1]),
  ...Array.from(css.matchAll(/url\(\s*["']?([^\s"')]+)["']?\s*\)/g), match => match[1]),
  ...Array.from(javascript.matchAll(/(?:import\(\s*|new URL\(\s*)['"]([^'"]+)['"]/g), match => match[1]),
]);

// Social crawlers read absolute metadata URLs; verify their assets are deployed too.
for (const match of html.matchAll(/<meta\s+(?:property|name)=["'](?:og:image|twitter:image)["']\s+content=["']([^"']+)["']/g)) {
  const image = new URL(match[1]);
  if (image.origin !== 'https://kidsearthlypath.com') {
    throw new Error(`Social image must use the public HTTPS site URL: ${match[1]}`);
  }
  references.add(`.${image.pathname}`);
}

let checked = 0;
for (const reference of references) {
  if (reference.startsWith('#')) continue;
  const url = new URL(reference, base);
  if (url.origin !== base.origin) continue;
  if (!url.pathname.startsWith(base.pathname)) {
    throw new Error(`Reference leaves the GitHub Pages project path: ${reference}`);
  }
  const path = resolve(output, decodeURIComponent(url.pathname.slice(base.pathname.length)));
  const asset = await stat(path);
  if (!(reference.endsWith('/') ? asset.isDirectory() : asset.isFile())) {
    throw new Error(`Missing built asset: ${reference}`);
  }
  checked += 1;
}

console.log(`Verified ${checked} local asset references under the GitHub Pages project path.`);
