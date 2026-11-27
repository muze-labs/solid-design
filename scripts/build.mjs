import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import theds from '@muze-nl/theds';

const root = fileURLToPath(new URL('../', import.meta.url));
process.chdir(root);
await mkdir('dist', { recursive: true });

const components = [
  ['heading', 'Headings', 'Use a small context label and a prominent page title. On detail pages, give the person or document name the strongest type.'],
  ['button', 'Buttons', 'Use a filled button for the main action. Use a link for a destination and a button for a command. Both share the same target size.'],
  ['command-bar', 'Command bar', 'Keep the most frequent actions for the current view visible. Aim for two or three on a phone. Put occasional actions under More and search fields in the content pane.'],
  ['field', 'Fields', 'Keep the label visible while typing. Connect help or recovery text with aria-describedby. Use a native input, select or textarea.'],
  ['grouped-list', 'Grouped list', 'Lead with the item name. Add one detail when it helps the reader distinguish similar items. Use a letter, date or category as the group heading.'],
  ['jump-index', 'Alphabet index', 'Offer the letters present in a long list. Use ordinary links to real group headings so touch, keyboard and browser history work together.'],
  ['list-detail', 'List and detail', 'Follow a row to open its detail. On a phone the detail takes the available width. On a wide screen the list stays alongside it. Browser Back returns to the previous view.'],
  ['panel', 'Panels and dialogs', 'Keep the heading and dismissal on the light or dark surface and the controls on the second tone. Dock a persistent panel at the content edge. Use a modal dialog for a decision that must finish before the task continues.']
];
const css = {};
for (const name of ['theme', ...components.map(([id]) => id)]) {
  css['solid-' + name] = await readFile(`src/${name}.css`, 'utf8');
}
await writeFile('dist/workbench.css', Object.values(css).join('\n'));

// Both script formats expose the same named sheets and vanilla enhancements.
const entry = `export { init } from './js/index.mjs';\nexport const css = ${JSON.stringify(css)};\n`;
for (const [format, filename] of [['esm', 'workbench.mjs'], ['iife', 'workbench.js']]) {
  await build({
    stdin: { contents: entry, resolveDir: root },
    bundle: true, format, outfile: 'dist/' + filename,
    ...(format === 'iife' && { globalName: 'SolidWorkbenchDesign' })
  });
}

// A local DS foundation for opening the examples straight from the ZIP.
const foundation = ['layers', 'reset', 'fonts', 'colors', 'space', 'typography', 'forms', 'buttons'];
await writeFile('examples/theds.css', foundation.map(name => theds.css[name]).join('\n'));
const escapeHTML = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const index = [];
const sections = [];
for (const [id, title, description] of components) {
  const html = (await readFile(`examples/parts/${id}.html`, 'utf8')).trim();
  index.push(`<a class="guide-index-link" href="#${id}">${title}</a>`);
  sections.push(`<section class="guide-pattern" id="${id}">
  <h2 class="solid-section-title">${title}</h2>
  <p class="guide-description">${description}</p>
  <div class="guide-specimen">
${html}
  </div>
  <details class="guide-code"><summary>View HTML</summary><pre><code>${escapeHTML(html)}</code></pre></details>
</section>`);
}
const page = await readFile('examples/guide.template.html', 'utf8');
await writeFile('examples/index.html', page.replace('<!-- index -->', index.join('\n')).replace('<!-- sections -->', sections.join('\n')));
