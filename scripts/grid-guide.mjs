import {readFile} from 'node:fs/promises';

export const gridExamples = [
  ['data-grid','Film programme','Try the complete spreadsheet. Tap a poster to change it, or select a cell and press Enter to edit. Choose an example below to see how each part works.'],
  ['grid-table','Plain table','Use a native HTML table to compare a few records. Row and column headings give the numbers context. This example works with CSS alone.'],
  ['grid-sort','Sort and filter','Choose a screen and sort by any heading. A third click restores the programme order. Filtering and sorting leave the original records intact.'],
  ['grid-edit','Editable cells','Edit Screen with a menu or enter a number in Free. Paid updates automatically. Try pasting a column of numbers, or enter too many free tickets and correct the draft.'],
  ['grid-tree','Tree grid','Fold a day by clicking its name or pressing Space in its first cell. The totals include every screening, including the ones hidden from view.'],
  ['grid-posters','Posters','Select a screening and cycle through the artwork. Both showings of The Quiet Tide share one film record. The full programme also lets you choose your own image.'],
  ['grid-virtual','Virtual scrolling','Jump through 100,000 screenings. The browser renders the visible rows, a small margin and the active row. Select a range with Shift and the arrow keys.']
];

export async function gridGuide(id, icon, escape) {
  const read = async file => (await readFile('examples/' + file, 'utf8')).trim();
  const code = (source, label, type) => `<details class="guide-code">
    <summary>${icon('code')} View ${label}</summary>
    <button class="solid-button" data-copy="${type}">${icon('copy')} Copy ${type}</button>
    <pre><code>${escape(source)}</code></pre>
  </details>`;
  const links = gridExamples.map(([key,title]) =>
    `<a href="#${key}"${key===id?' aria-current="page"':''}>${title}</a>`).join('');
  const nav = `<nav class="grid-examples" aria-label="Data grid examples">${links}</nav>`;
  if (id !== 'data-grid') {
    const source = await read('parts/' + id + '.html');
    const plain = id === 'grid-table';
    const note = plain ? '' : `<p class="grid-note">Use inside a solid-theme page with workbench.css and workbench.js loaded.${id==='grid-posters'?' The poster paths refer to the example images in images/northlight/.':''}</p>`;
    return nav + `<div class="guide-specimen grid-sample">${source}</div>` +
      note + code(source,plain?'HTML':'HTML and JavaScript','HTML');
  }
  // The guide embeds the same desk and module as the standalone programme.
  const page = await read('film.html');
  const desk = page.slice(page.indexOf('<div class="film-desk"'),page.indexOf('</main>')).trim();
  return nav + `<div class="guide-specimen">
    <a class="film-link" href="film.html">Open the full film programme ↗</a>
    ${desk}
  </div>` + code(page,'HTML · film.html','HTML') +
    code(await read('film.mjs'),'JavaScript · film.mjs','JavaScript') +
    code(await read('film-data.mjs'),'data and calculations · film-data.mjs','JavaScript') +
    code(await read('film.css'),'CSS · film.css','CSS');
}
