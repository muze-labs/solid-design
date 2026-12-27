import { buildBundles } from './css-bundles.mjs';
import {gridExamples, gridGuide} from './grid-guide.mjs';
import { designLanguages } from '../js/languages.mjs';
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import theds from '@muze-nl/theds';

const root = fileURLToPath(new URL('../', import.meta.url));
process.chdir(root);
await mkdir('dist', { recursive: true });
await import('./icons.mjs');

const components = [
  ...gridExamples,
  ['calendar', 'Calendar', 'In Week or Day, drag an event to move it or pull its top or bottom edge to resize it. On touch screens use the dotted grip to move. For exact times, select the event and choose Move.'],
  ['media-list', 'Media list', 'Open a film to read its synopsis. Drag the films into viewing order or choose Move from the More menu.'],
  ['kanban', 'Kanban board', 'Move a task between stages or reorder it in its column. Drag a title here from another window to make a copy. Choose Move from the More menu or add a task at the foot of any column.'],
  ['context-tools', 'Dockable toolbar', 'Select a few words or press Ctrl+Space at the cursor. Open Text and try a style. Dock the tools to keep them in one place. Float puts them back beside the selection.'],
  ['workspace', 'Adaptive panes', 'Open the outline and notes. Narrow the window and widen it again. Panels that made room for the page return, while panels you closed stay closed.'],
  ['comparison', 'Compare changes', 'Follow the changes to a workshop quotation. Check the original rate and its effect on the fee. Switch views without losing the current change.'],
  ['trail', 'Connected lists', 'Follow a branch of the quotation history or trace a fee back to its inputs. Circles mark steps. A square stands for a folded branch. Open it to follow the line.'],
  ["accents", "Colours", "Choose an accent for selections, actions and focus. This choice also applies to the example apps. Set a custom colour from Appearance."],
  ["heading", "Typography", "Name the current place in a clear heading. A smaller context line helps distinguish records with similar names. Keep the original spelling of names and file titles."],
  ["prose", "Long-form Text", "Wrap notes and documentation in solid-prose to keep long lines comfortable. Give wide tables their own scrolling region."],
  ['title-edit', 'Editable title', 'Let people rename a note or document where its title is: a text field inside the heading, in the heading\'s own type, that looks like the title until pointed at or focused. Save the new title on change. Enter saves and Escape puts back the old title; a title cannot be saved empty. Use it where the title is the document\'s name, and a form field where renaming is part of a larger edit.'],
  ['breadcrumbs', 'Breadcrumbs', 'Show the way back up from a nested place, such as a folder, as a trail of links from the top down to its parent. In a header the trail takes the place of the small label above the title, and the title names the current place. Names keep their own case. A trail that does not fit is cut off at the start, so the nearest places stay; with the optional script the hidden places are listed in a menu behind a … button. Offer an up command as well where people move up often.'],
  ["button", "Buttons", "Give the main action one accent button. Keep other actions neutral and use a quiet button for low emphasis. Use a link when the action takes the reader somewhere else."],
  ["command-bar", "Command Bar", "Group frequent actions on a toolbar. Use icons with short labels, keep unavailable commands in place and move occasional actions to More. On compact screens the app bar sits within thumb reach."],
  ["menu", "Menus", "Use a short menu for related commands or destinations. Choose an item or click outside to close it. The optional script adds arrow keys, Home and End. Escape returns focus to the trigger."],
  ["toolbar", "Floating Toolbar", "Keep actions near the selection they affect. Use a pressed state for a persistent choice. Tab reaches the toolbar, the arrow keys move between actions and Escape returns to the text."],
  ['field', 'Text fields', 'Label every field above its box and keep the label visible. Use text inside the box only as an example; it disappears while typing. Choose the input type that brings up the right keyboard, ask for little, and check the value afterwards rather than blocking keys. Use one password field, without a copy to confirm it, and a button to show it. Mark the optional fields. A select shows its choice in a box like a text field.'],
  ['choices', 'Choices', 'Use a switch for a setting that takes effect at once, and a checkbox for one choice with a clear opposite. Offer two to seven exclusive options as radio buttons; for more, use a select or a picker. Use a checklist to choose several items from a list, and a slider for an approximate value on a range, with the value shown beside it. Avoid the mixed checkbox state.'],
  ["record-head", "Record Head", "Place a picture or initials alongside a record name. Use the subtitle for a role or organisation. Keep the header stable during edits."],
  ["action-rows", "Action Rows", "Put the actions most useful for a record first. Keep phone numbers and addresses visible so readers know exactly what they are opening."],
  ['record', 'Editable record', 'Edit a record, such as a contact or a profile, in place of its view: lines of a property and its value that read as text until you are on one, saved as you go. Group the lines under quiet headings, each group with a visible add, and each line a remove. A value that is another record links to it and names it. Lines from a collection shared with you to read stay in place, locked, with a note that says why; on a record combined from several collections, each line names its collection in its colour. Enter in a value adds a line and Enter in a property moves to its value; up and down move between lines, and Backspace on an empty line removes it. On a narrow record the property column makes way.'],
  ['colour-picker', 'Colour picker', 'Let people choose a colour, such as for their profile, from the palette first: the accent colours as tiles, named for screen readers, with a check on the chosen one. A last tile opens the device\'s own colour dialog for any other colour, which then becomes a tile of its own after the palette. Colours chosen before stay there, so a profile\'s own colours show even when they are not in the palette.'],
  ['form', 'Forms', 'Group a longer form under short headings. An edit form keeps save and cancel in the application bar; settings apply as soon as they change and need no save. Let people add and remove repeated values, such as email addresses. Show a record as labelled values when it is not being edited. After a failed save, a summary at the top links to each field that needs attention.'],
  ["grouped-list", "Grouped List", "Group similar items by letter, date or category. Lead with the item and include a secondary line only when it distinguishes similar entries."],
  ["comments", "Threaded Comments", "Use the plus and minus controls to expand or collapse a discussion. Keep the author, time and reply count visible when the thread is folded. Limit indentation so that long replies remain readable."],
  ["pivot", "Tabs", "Switch between related views of one subject. The existing solid-pivot links become fixed navigation tabs. Use Left, Right, Home or End. On narrow screens page tabs move below the content. Keep a single view unlabelled by a redundant tab."],
  ['collections', 'Collections', 'Show the items of several collections, such as address books, as one list, so people deal with contacts rather than files. Colour each collection like a line on a metro map, never in the accent colour: the note of an item takes the colour of the first shown collection it is in. When the same item appears in several collections, show it once, and say so on its detail page, which names the collections in their colours. On such a combined record, each value names the collection it comes from, under it, in its colour. An empty list says why: a search that found nothing, collections that hold no one yet (with a way to add the first), or no collections shown (with a way to choose them). Offer a filter page with a checkbox per collection: those of this workspace first, then those of other workspaces, then files opened just now. The choice is remembered. While one collection shows, the notes keep their usual grey and the header names it.'],
  ['row-actions', 'Row actions', 'Give a row its own actions when people act on items in place, such as downloading or deleting a file. Put one direct action as a button at the end of the row, and the rest in a menu behind more; a long press or right click on the row opens the same menu. Name each button after its item. After a delete, keep a placeholder with undo in the row for a while rather than asking for confirmation first.'],
  ['cards', 'Cards', 'Show items that are best recognised by a preview, such as documents, slides and photos. Portrait pages, slides and square photos can share a row: each card keeps its own format and a row lines up at one preview height. Name the item below its preview, with one detail.'],
  ['media-cards', 'Media cards', 'Browse photos, videos and albums by their artwork. Choose a card to open the full image.'],
  ['strip', 'Thumbnail strip', 'Show the parts of a sequence, such as slides or pages, as numbered previews with the current one marked. Use a vertical strip in a side panel and a horizontal one where height is short. The numbers follow the order when items move.'],
  ['reorder', 'Reordering', 'Let people change an order in a separate reorder mode, so that taps and swipes keep their usual meaning; any button can switch it, for example in a toolbar. In that mode each item has buttons to move it up or down, which also work with a keyboard and a screen reader, and a handle to drag it. The new position is announced, and the app stores the order.'],
  ["semantic-zoom", "Semantic zoom", "Select the heading above each list to see the whole collection. Choose a letter, a month or a chapter to jump straight there."],
  ['list-detail', 'List and detail', 'Follow a row to open its detail. On a phone the list and the detail form a strip of two panes: swipe between them, or follow a row and the strip scrolls to its detail. On a wide screen the list stays alongside it. The list and the detail each scroll on their own. Browser Back returns to the previous view. A row can also open part of a longer detail, such as one entry in a document, which scrolls into view. In an app page each pane keeps its own bars, so they never stack.'],
  ['side-panel', 'Side panels', 'Keep supporting views, such as an outline, thumbnails or notes, in a panel beside the content: at the start for ways to move through the content, at the end for details and notes. A command in the application bar opens and closes it, showing whether it is open. Drag its inner edge, or use the arrow keys on it, to make it wider or narrower; the app can remember the width. On the page background, a divider and the panel\'s small title set it apart. In a narrow layout the panel lies over the content and dims it, starts closed and closes with Escape or a tap outside it.'],
  ["app", "App Shell", "Keep the title and context visible above the content. On wide screens use a top toolbar for shell actions. Keep commands for a single pane inside that pane. The account controls stay at the top right."],
  ['view', 'Embedded view', 'Show another app or viewer inside this one, such as a document preview or an app opened from a launcher, in a frame that fills its area. While it loads, progress dots run along the top with a short status; once ready, the frame fades in. If it fails, say so in an error alert in its place, with a way to try again and another way to reach the content. When it is not shared with the reader, a warning in its place says so, where it is and whom to ask, without a try again. The embedded app runs in embedded mode: it leaves the corner and the title to the host and keeps its own commands.'],
  ["embed", "Embeds", "Show a small live view from another app. The host owns loading, failure and access messages. Each example uses a separate frame."],
  ['progress', 'Progress', 'Show that work is going on with running dots, or how far it has come with a thin bar. Label it with what is happening: connecting…, uploading…, and when it stops, paused or canceled. Put important progress at the top of its view and less important progress next to the item it belongs to.'],
  ['toast', 'Toasts', 'Confirm something the reader can safely miss with a short notice at the top right, below the corner controls: an optional bold title and one line, on a quiet card with an accent stripe. It stays ten seconds, longer while pointed at or focused, and has a dismiss button. Keep errors and anything to act on in the page itself.'],
  ['sync', 'Sync states', 'Show where a change has got to with one set of states, the same in every app: saved on this device, waiting to sync, syncing, saved to your pod, offline, sign in to sync, changed in two places and not saved. Each is an icon and a few lowercase words. Show it under the record or document title, on a record line while that line waits, and in a list row only when the row is not synced. Only the states that need the reader take a colour, and they link to their recovery: an alert that says the change is kept, with one way forward, and for a conflict a review that keeps both values where the property allows several. Try it: change the number, then go offline, end the sign-in or edit on another device.'],
  ['alert', 'Alerts', 'Keep a message where the problem or the task is, for as long as it matters: an error with a way to try again, a warning such as working offline, or work in progress. Say what happened and what the reader can do, and keep their work. The icon and the title carry the meaning, not only the colour. Announce an alert that appears or changes: role="alert" for an error that needs attention now, role="status" otherwise.'],
  ["empty", "Empty States", "Explain why there is nothing to show. Offer a concrete next step where the reader can do something about it."],
  ['file-picker', 'File picker', 'Let people choose a file, a place to save one, or a folder, from their storage rather than by typing an address. The picker is a list dialog: where you are at the top (the storage pod with a button to switch to another, then the folders as breadcrumbs), folders and files below, and up, new folder and cancel in the bar. Opening a folder shows it in place; choosing a file closes the picker with its address. To open a file, files of another kind are dimmed and say why. To save, a name field sits above the bar, and choosing an existing file takes its name. To choose a folder, files are dimmed and a command in the bar takes the folder you are in. Upload puts files in the folder you are in, with their sync states in their rows; to open a file, uploading one you can open chooses it once it is sent. A folder that is not shared with you is dimmed. In a storage pod you can only read, nothing can be made, uploaded or saved.'],
  ["panel", "Panels and Dialogs", "Use a panel for related controls. Open a modal dialog when a decision must be made before continuing. Keep the active dialog distinct from the surrounding page."],
];
// Share the responsive layout and controls. Each design can replace a
// component or extend its rules, keeping every named sheet standalone.
const sheets = {};
async function buildDesign(language, base) {
  const css = {};
  const folder = language === 'metro' ? 'src' : 'themes/' + language;
  const variants = new Set(await readdir(folder));
  // A guide section built from example code (such as the file picker) has no
  // stylesheet of its own.
  const exampleOnly = new Set(['file-picker', ...gridExamples.slice(1).map(([id]) => id)]);
  for (const name of ['theme', ...components.map(([id]) => id)]) {
    if (exampleOnly.has(name)) continue;
    const id = 'solid-' + name;
    css[id] = variants.has(name+'.css') ? await readFile(folder+'/'+name+'.css','utf8') : base[id];
    if (variants.has(name+'.extra.css')) css[id] += '\n'+await readFile(folder+'/'+name+'.extra.css','utf8');
  }
  sheets[language] = css;
  const suffix = language === 'metro' ? '' : '.'+language;
  await writeFile('dist/workbench'+suffix+'.css', Object.values(css).join('\n'));
  await writeFile('dist/'+language+'.mjs', 'export const css = '+JSON.stringify(css)+';\n');
}
await buildDesign('metro');
await buildDesign('tokamak',sheets.metro);
const editions = Object.keys(designLanguages).filter(id=>id!=='metro');
for (const id of editions) if (id!=='tokamak') await buildDesign(id,sheets.tokamak);
const cssFiles = await buildBundles(sheets);

await build({entryPoints:['js/example-design.mjs'],bundle:true,format:'iife',outfile:'dist/example-design.js'});

// Keep the example's model and state separate from the design bundle.
await build({
  stdin: {contents: `
    export * from '@muze-labs/simplyflow-model'
    export {batch,effect,destroy,raw} from '@muze-labs/simplyflow-state'
  `,resolveDir:root,sourcefile:'simplyflow.mjs'},
  bundle:true, format:'esm', outfile:'dist/simplyflow.mjs',
  banner:{js:'// SimplyFlow Model and State · MIT · https://github.com/muze-labs/simplyflow'}
});

// The planning examples load native drag and drop only when opened.
await build({
  stdin: {contents: "export {app} from '@muze-labs/simplyflow-app'", resolveDir:root},
  bundle:true, format:'esm', outfile:'dist/simplyflow-app.mjs',
  banner:{js:'// SimplyFlow App · MIT · https://github.com/muze-labs/simplyflow'}
});

// Both script formats expose the same vanilla enhancements.
const entry = `export { init, createDataGrid, designLanguages, getDesignLanguage, setDesignLanguage, getIconSet, setIconSet, notify, closeDialog, placeFloatingBar, removeWithUndo } from './js/index.mjs';\n`;
for (const [format, filename] of [['esm', 'workbench.mjs'], ['iife', 'workbench.js']]) {
  await build({
    stdin: { contents: entry, resolveDir: root },
    bundle: true, format, outfile: 'dist/' + filename,
    ...(format === 'iife' && { globalName: 'SolidWorkbenchDesign' })
  });
}

// A local DS foundation, so the examples make no external requests.
const foundation = ['layers', 'reset', 'fonts', 'colors', 'space', 'typography', 'icons', 'forms', 'buttons'];
await writeFile('examples/theds.css', '@font-face{font-family:"Noto Sans";src:url(/assets/noto-sans.woff2) format("woff2");font-weight:100 900;font-display:swap}\n' + foundation.map(name => theds.css[name]).join('\n'));
const escapeHTML = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

// The guide's index groups, which also set the order of its sections. The
// stylesheet keeps the component order above.
const groups = [
  ['Foundations', ['principles','accents','heading','prose']],
  ['Controls', ['button','field','choices','colour-picker','form','title-edit','toolbar']],
  ['Navigation', ['pivot','menu','command-bar','breadcrumbs','list-detail','side-panel','semantic-zoom']],
  ['Lists and records', ['grouped-list','cards','strip','reorder','collections','row-actions','record-head','action-rows','record','comments']],
  ['Feedback', ['progress','toast','alert','sync','empty','panel']],
  ['Applications', ['app','view','embed','file-picker']],
  ['Editing and review', ['context-tools','workspace','comparison','trail']],
  ['Planning and media', ['calendar','media-cards','media-list','kanban']],
  ['Data grids',gridExamples.map(([id])=>id)]
];
const grouped=groups.flatMap(([,ids])=>ids).filter(k=>k!=='principles');
if(new Set(grouped).size!==components.length || !components.every(([key])=>grouped.includes(key))) throw Error('Each example belongs to one group');
const icons='layers droplet type align-left mouse-pointer edit-3 check-square aperture clipboard edit settings server menu command git-branch layout sidebar maximize list grid film move archive more-horizontal user phone file-text message-square activity bell alert-circle refresh-cw inbox copy monitor external-link box folder edit-3 sidebar copy git-branch calendar image film layout film grid filter edit-3 git-branch image list layers'.split(' ');
const icon=name=>`<svg class="ds-icon ds-icon-feather glyph" aria-hidden="true"><use href="/assets/feather-icons.svg#${name}"></use></svg>`;
const sprite=await readFile('assets/feather-icons.svg','utf8');
const metroDescriptions = {
  'pivot':'Use large, light pivot headings for related views. Choose a heading, swipe, or use the arrow keys to switch panels.',
  'app':'Keep the page title prominent and common commands within reach in the bottom bar. The corner holds account and window controls.',
  'command-bar':'Keep frequent actions visible. The application bar stacks icons above short labels. Use More for occasional commands.',
  'heading':'Use a small uppercase context above a large, light page title. Preserve the spelling of names and user content.'
};
const index=[],sections=[];
let i=0;
for(const [group,ids] of groups){
 const links=[];
 for(const id of ids){
  const [,title,description]=components.find(([key])=>key===id)||[id,'Design Principles',''];
  const label=title.replace(/\b[a-z]/g,(c,at)=>at&&/^(and|of|the)\b/.test(title.slice(at))?c:c.toUpperCase());
  const heading=id==='pivot'?'<span class="metro-only">Pivots</span><span class="tabs-only">Tabs</span>':label;
  const intro=metroDescriptions[id]?`<span class="metro-only">${escapeHTML(metroDescriptions[id])}</span><span class="tabs-only">${escapeHTML(description)}</span>`:escapeHTML(description);
  links.push(`<a class="guide-index-link solid-glaze" href="#${id}">${icon(icons[i++])}${heading}</a>`);
  if(id==='principles')continue;
  let specimen;
  if(gridExamples.some(([key])=>key===id)) {
    specimen=await gridGuide(id,icon,escapeHTML);
  } else {
    const html=(await readFile(`examples/parts/${id}.html`,'utf8')).trim();
    const live=(await readFile(`examples/parts/${id}.demo.html`,'utf8').catch(()=>html)).trim();
    specimen=`<div class="guide-specimen">${live}</div>
    <details class="guide-code"><summary>${icon('code')} View HTML</summary><button class="solid-button" data-copy>${icon('copy')} Copy HTML</button><pre><code>${escapeHTML(html)}</code></pre></details>`;
  }
  if (['calendar', 'media-list', 'kanban'].includes(id)) {
    const script = id === 'calendar' ? 'calendar.mjs' : 'planning-lists.mjs';
    specimen += `<p class="grid-note">The HTML uses <a href="${script}">example JavaScript</a> and SimplyFlow for interaction. Reload to reset the sample data.</p>`;
  }
  sections.push(`<section class="guide-pattern" id="${id}">
    <p class="solid-context">${group}</p>
    <h2 class="solid-section-title">${heading}</h2>
    <p class="guide-description">${intro}</p>
    ${specimen}
  </section>`);
 }
 index.push(`<div class="guide-group"><h2 class="guide-group-title">${group}</h2>${links.join('\n')}</div>`);
}
const materials=[
 ['Pastel','Use opaque surfaces for the page and sidebar. Recess fields and groups into shallow wells.','--solid-surface','layers'],
 ['Frost','Tint a blurred background for menus, toolbars and floating surfaces.','--solid-frost','cloud'],
 ['Glaze','Light buttons, tabs and list items from the pointer. Focus stays visible with a keyboard.','--solid-glaze','mouse-pointer'],
 ['Veil','Soften surrounding detail under a modal. Keep the active surface sharp.','--solid-veil','maximize']
];
const illustration=([title,,,glyph])=>`<span class="material m-${title}"><span>${icon(glyph)}</span></span>`;
const palette=['blue','violet','magenta','red','orange','emerald','teal'].map(k=>`<button class="solid-theme solid-accent-${k}" title="${k}" aria-label="${k}" data-accent="${k}"></button>`).join('');
const starter=await readFile('scripts/starter.html','utf8');
const page=(await readFile('examples/guide.template.html','utf8'))
 .replace(/@([a-z0-9-]+)@/g,(_,name)=>icon(name))
 .replace('<!-- index -->',index.join('\n'))
 .replace('<!-- palette -->',palette)
 .replace('<!-- symbols -->',['folder-plus','save','search','cloud-off','upload-cloud','alert-circle','check-circle','user','settings','calendar','mail','book-open'].map(name=>`<span>${icon(name)}${name}</span>`).join(''))
 .replace('<!-- plates -->', materials.map(m=>`<a href="#mat-${m[0]}">${illustration(m)}<span>${m[0]}</span></a>`).join(''))
 .replace('<!-- material-info -->',materials.map(m=>`<article id="mat-${m[0]}">${illustration(m)}<div><h3>${m[0]}</h3><p>${m[1]}</p><code>${m[2]}</code></div></article>`).join(''))
 .replace('<!-- starter -->',`<div class="guide-code"><button class="solid-button" data-copy>${icon('copy')} Copy HTML</button><pre><code>${escapeHTML(starter)}</code></pre></div>`)
 .replace('<!-- sections -->',()=>sections.join('\n'));
for(const [,glyph] of page.matchAll(/<use href="\/assets\/feather-icons.svg#([a-z0-9-]+)"/g)) if(!sprite.includes('id="'+glyph+'"')) console.warn('Missing icon',glyph);
await writeFile('examples/index.html',page.replaceAll('<use href="/assets/feather-icons.svg#',
  '<use data-solid-href="/assets/feather-icons.svg#'));

// Make the starter available to both the local development server and static sites.
const {zipSync}=await import('fflate');
const kit={'index.html':new TextEncoder().encode(starter)};
for(const path of ['LICENSE',...cssFiles,'dist/metro.mjs',...editions.flatMap(id=>['dist/workbench.'+id+'.css','dist/'+id+'.mjs']),'dist/workbench.css','dist/workbench.js','dist/workbench.mjs','examples/theds.css',
  'assets/noto-sans.woff2','assets/noto-sans.LICENSE.txt',...Object.values(designLanguages).map(name=>'assets/'+name+'-icons.svg'),
  ...(await readdir('assets')).filter(n=>n.endsWith('-icons.LICENSE.txt')).map(n=>'assets/'+n),'assets/theds.LICENSE.txt']){
  kit[path.replace(/^(dist|examples)\//,'')]=new Uint8Array(await readFile(path));
}
// A fixed timestamp keeps identical rebuilds byte-for-byte stable.
await writeFile('solid-design-kit.zip',zipSync(kit,{mtime:new Date(2026,0,1)}));
