// Cold external CSS response bodies. Count each link once, compressed separately.
import { readFileSync, readdirSync } from 'node:fs';
import { gzipSync, brotliCompressSync, constants } from 'node:zlib';
import { designLanguages } from '../js/languages.mjs';

const cache = new Map();
function size(path) {
  if (!cache.has(path)) {
    const data = readFileSync(path);
    cache.set(path, {
      gzip: gzipSync(data, { level: 6 }).length,
      br: brotliCompressSync(data, { params: { [constants.BROTLI_PARAM_QUALITY]: 6 } }).length
    });
  }
  return cache.get(path);
}
const rows = [];
for (const name of readdirSync('examples').filter(n => n.endsWith('.html') && !['index.html','guide.template.html'].includes(n))) {
  const head = readFileSync('examples/' + name, 'utf8').split('</head>')[0].replace(/<noscript>.*?<\/noscript>/gs, '');
  for (const design of Object.keys(designLanguages)) {
    const urls = new Set();
    for (const [link] of head.matchAll(/<link rel="stylesheet"[^>]+>/g)) {
      const designs = link.match(/data-solid-sheet="([^"]+)"/)?.[1].split(' ');
      if (!designs || designs.includes(design)) urls.add(link.match(/href="([^"]+)"/)[1]);
    }
    const selected = [...urls].filter(path => path.startsWith('../dist/css/'));
    const other = [...urls].filter(path => !selected.includes(path));
    const legacy = size('dist/workbench' + (design === 'metro' ? '' : '.' + design) + '.css');
    const sum = (paths, key) => paths.reduce((total, path) => total + size('examples/' + path)[key], 0);
    const extra = sum(other, 'br');
    rows.push({ app: name.slice(0,-5), files: selected.length, gzip: sum(selected,'gzip'),
      old: legacy.br, br: sum(selected,'br'), before: legacy.br + extra, after: sum(selected,'br') + extra });
  }
}
function report(label, group) {
  const mean = key => group.reduce((n, item) => n + item[key], 0) / group.length;
  console.log(label.padEnd(16), mean('files').toFixed(2), ...['gzip','old','br','before','after'].map(key =>
    (mean(key)/1024).toFixed(2).padStart(8)));
}
console.log('KiB per app, averaged across designs. Solid Design files, gzip 6, Brotli 6 before/after, then all linked CSS before/after (Brotli 6).');
console.log('App              Files    gzip   old Br   new Br  all old  all new');
for (const app of new Set(rows.map(r => r.app))) report(app, rows.filter(r => r.app === app));
report('Workbench mean', rows.filter(r => !['embed','film'].includes(r.app)));

// Guide specimens have no separate app document. Report their optional cost separately.
const designs = Object.keys(designLanguages);
const { features } = JSON.parse(readFileSync('dist/css/manifest.json', 'utf8'));
const meanBr = name => designs.reduce((n, id) => n + size('dist/css/' + id + '/' + name + '.css').br, 0) / designs.length;
const core = meanBr('core');
console.log('\nSolid Design only, mean Brotli 6 KiB across designs. Core alone', (core / 1024).toFixed(2), '· full minified', (meanBr('full') / 1024).toFixed(2));
console.log('Feature             alone   with core');
for (const name of Object.keys(features)) {
  const extra = meanBr(name);
  console.log(name.padEnd(16), (extra / 1024).toFixed(2).padStart(8), ((core + extra) / 1024).toFixed(2).padStart(11));
}
