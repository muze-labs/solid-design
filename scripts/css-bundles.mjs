import { mkdir, writeFile } from 'node:fs/promises';
import { transformSync } from 'esbuild';

// Keep the core stable across apps. Feature sheets follow core, standalone sheets replace it.
const core = [
  'theme', 'accents', 'heading', 'button', 'command-bar', 'menu', 'field', 'choices',
  'action-rows', 'form', 'grouped-list', 'app', 'view', 'progress', 'toast', 'sync',
  'alert', 'empty', 'panel', 'breadcrumbs', 'collections', 'embed', 'list-detail',
  'pivot', 'row-actions', 'colour-picker', 'record', 'record-head'
];
const features = {
  'semantic-zoom': ['semantic-zoom'],
  prose: ['prose'],
  reorder: ['reorder'],
  // The draggable examples need reorder for grips and drop markers.
  calendar: ['calendar', 'reorder'],
  media: ['media-list', 'cards', 'media-cards', 'reorder'],
  kanban: ['kanban', 'reorder'],
  notebook: ['prose', 'title-edit'],
  documents: ['cards', 'side-panel', 'strip', 'toolbar'],
  presenter: ['side-panel', 'strip', 'title-edit']
};
const standalone = {
  grid: ['theme', 'accents', 'button', 'data-grid'],
  'embed-page': ['theme', 'accents']
};

// The resolved design map owns cascade order, regardless of the caller's list order.
export function composeCSS(css, modules) {
  const keys = new Set(modules.map(name => 'solid-' + name));
  if (!keys.size || keys.size !== modules.length) throw Error('Expected a non-empty list of unique CSS modules');
  for (const key of keys) if (!Object.hasOwn(css, key)) throw Error('Unknown CSS module ' + key);
  const source = Object.keys(css).filter(key => keys.has(key)).map(key => css[key]).join('\n');
  return transformSync(source, { loader: 'css', minify: true, target: 'esnext', legalComments: 'none' }).code;
}

export async function buildBundles(sheets) {
  const full = Object.keys(sheets.metro).map(key => key.slice(6));
  const manifest = { core, features, standalone: { ...standalone, full } };
  const files = ['dist/css/manifest.json'];
  await mkdir('dist/css', { recursive: true });
  await writeFile(files[0], JSON.stringify(manifest, null, 2) + '\n');
  for (const [design, css] of Object.entries(sheets)) {
    const dir = 'dist/css/' + design;
    await mkdir(dir, { recursive: true });
    for (const [name, modules] of Object.entries({ core, ...features, ...manifest.standalone })) {
      const file = dir + '/' + name + '.css';
      await writeFile(file, composeCSS(css, modules));
      files.push(file);
    }
  }
  return files;
}
