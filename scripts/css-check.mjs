import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { composeCSS } from './css-bundles.mjs';
import { designLanguages } from '../js/languages.mjs';

const read = path => readFileSync(path, 'utf8');
const designs = Object.keys(designLanguages);
const manifest = JSON.parse(read('dist/css/manifest.json'));
const { core, features, standalone } = manifest;

export async function checkBundles(kit) {
  const decoder = new TextDecoder();
  assert.equal(decoder.decode(kit['css/manifest.json']), read('dist/css/manifest.json'));
  for (const extra of Object.values(features)) assert.ok(extra.every(name => !core.includes(name)));
  // Check each feature independently. Full guide CSS can conceal missing dependencies.
  assert.deepEqual(features.calendar, ['calendar', 'reorder']);
  assert.deepEqual(features.kanban, ['kanban', 'reorder']);
  assert.deepEqual(features.media, ['media-list', 'cards', 'media-cards', 'reorder']);
  for (const design of designs) {
    const { css } = await import('../dist/' + design + '.mjs');
    assert.deepEqual(standalone.full, Object.keys(css).map(key => key.slice(6)));
    assert.throws(() => composeCSS(css, ['missing']), /Unknown CSS/);
    assert.throws(() => composeCSS(css, ['theme','theme']), /unique/);
    for (const [name, modules] of Object.entries({ core, ...features, ...standalone })) {
      const file = 'css/' + design + '/' + name + '.css';
      const text = read('dist/' + file);
      assert.equal(decoder.decode(kit[file]), text, file);
      assert.doesNotMatch(text, /@import\b/);
      assert.equal(text, composeCSS(css, modules.slice().reverse()), file + ' must follow source order');
    }
  }

  // Verify app choices independently of the link markup, including dynamic views.
  const expected = {
    account: 'core', preferences: 'core', profile: 'core', share: 'core', zett: 'core',
    contacts: 'core semantic-zoom', bookmarks: 'core semantic-zoom',
    files: 'core prose', viewer: 'core prose', launcher: 'core reorder',
    notebook: 'core notebook', documents: 'core documents', presenter: 'core presenter',
    film: 'grid', embed: 'embed-page', index: 'full', 'guide.template': 'full'
  };
  function checkHead(path, prefix, plan) {
    const head = read(path).split('</head>')[0];
    assert.doesNotMatch(head, /workbench(?:\.\w+)?\.css/);
    const links = [...head.matchAll(/<link [^>]*href="([^"]+)"[^>]*>/g)]
      .filter(([,url]) => url.startsWith(prefix + 'css/'));
    const urls = design => plan.split(' ').map(part => prefix + 'css/' + design + '/' + part + '.css');
    const fallbacks = [...head.matchAll(/<noscript>(.*?)<\/noscript>/gs)].map(m => m[1]).join('');
    assert.deepEqual(links.filter(([link]) => fallbacks.includes(link)).map(m => m[1]), urls('metro'), path);
    for (const design of designs) {
      const active = links.filter(([link]) => link.includes('data-solid-sheet="' + design + '"'));
      assert.deepEqual(active.map(m => m[1]), urls(design), path);
      assert.ok(active.every(([link]) => link.includes(' data-solid-href=') && !link.includes(' href=')));
    }
    assert.equal(links.length, (designs.length + 1) * urls('metro').length);
  }
  const pages = readdirSync('examples').filter(name => name.endsWith('.html')).sort();
  assert.deepEqual(pages, Object.keys(expected).map(name => name + '.html').sort());
  for (const [name, plan] of Object.entries(expected)) checkHead('examples/' + name + '.html', '../dist/', plan);
  checkHead('scripts/starter.html', '', 'core');
  console.log('Verified CSS bundle order, kit contents, app choices, deferred links and Metro fallbacks.');
}
