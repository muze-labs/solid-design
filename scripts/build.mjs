import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import theds from '@muze-nl/theds';

const root = fileURLToPath(new URL('../', import.meta.url));
process.chdir(root);
await mkdir('dist', { recursive: true });

const components = [
  ['accents', 'Colors', 'Choose an accent colour by adding solid-accent-<name> to the themed element or to <html>. Filled controls keep the colour itself, with black or white text on it. Links, headings and other accent text use a darker shade on a light page and a lighter one on a dark page, so they stay readable. Select one here to use it in all examples; the choice is remembered, like the light/dark switch.'],
  ['heading', 'Headings', 'Put the app or context in a small uppercase label above a large, light page title. Write collection titles in lowercase. On detail pages, give the person or document name the strongest type.'],
  ['prose', 'Long-form text', 'Set notes, documents and help pages as plain HTML inside solid-prose. Lines stay at a comfortable length for reading; headings are light like the page title; quotations stand beside an accent line; code, tables and figures follow the same quiet surfaces as the rest of the app. Put a wide table in a scrolling region so the page itself does not scroll sideways.'],
  ['title-edit', 'Editable title', 'Let people rename a note or document where its title is: a text field inside the heading, in the heading\'s own type, that looks like the title until pointed at or focused. Save the new title on change. Enter saves and Escape puts back the old title; a title cannot be saved empty. Use it where the title is the document\'s name, and a form field where renaming is part of a larger edit.'],
  ['breadcrumbs', 'Breadcrumbs', 'Show the way back up from a nested place, such as a folder, as a trail of links from the top down to its parent. In a header the trail takes the place of the small label above the title, and the title names the current place. Names keep their own case. A trail that does not fit is cut off at the start, so the nearest places stay; with the optional script the hidden places are listed in a menu behind a … button. Offer an up command as well where people move up often.'],
  ['button', 'Buttons', 'Use a filled button for the main action and outlined buttons for the rest. Show one or two at a time, labelled with one or two words, usually a verb. Use a link for a destination and a button for a command. Both share the same target size.'],
  ['command-bar', 'Command bar', 'Keep the most frequent actions for the current view visible. Aim for two or three on a phone and no more than four. Put occasional actions under More. Command labels display in lowercase. In an application bar each command shows an icon above its label. A command that does not apply stays in place, dimmed; one that is on, or has opened something, shows the accent. Search is a command too, the same in every app: it opens the search field and Escape closes it.'],
  ['menu', 'Menus', 'Open a short list of actions or destinations from a button. Put destinations in a labelled nav and actions in a plain container, each as a list of ordinary links or buttons rather than ARIA menu items, so Tab works as everywhere else. Keep to five items of a few words; they display in lowercase. The menu opens below its button, or above it from a bar at the bottom of the screen, and spans the screen on a phone. Escape, an outside click or choosing an item closes it; the optional script adds the arrow keys. A menu can have groups, a short heading over each: everyday commands first, then a set of choices such as workspaces, with the current one in the accent and their names as text, without icons.'],
  ['toolbar', 'Floating toolbar', 'Offer commands for a selection, such as formatting, in a small bar that appears below it, where phones leave room, and stays on screen, also above a phone keyboard. An accent edge and a small arrow point at the selection. Keep to a few commands, each an icon with a short label below it; a pressed command shows the accent. Tab reaches the bar after the text, arrow keys move within it and Escape returns to the text.'],
  ['field', 'Text fields', 'Label every field above its box and keep the label visible. Use text inside the box only as an example; it disappears while typing. Choose the input type that brings up the right keyboard, ask for little, and check the value afterwards rather than blocking keys. Use one password field, without a copy to confirm it, and a button to show it. Mark the optional fields. A select shows its choice in a box like a text field.'],
  ['choices', 'Choices', 'Use a switch for a setting that takes effect at once, and a checkbox for one choice with a clear opposite. Offer two to seven exclusive options as radio buttons; for more, use a select or a picker. Use a checklist to choose several items from a list, and a slider for an approximate value on a range, with the value shown beside it. Avoid the mixed checkbox state.'],
  ['record-head', 'Record head', 'Open a record that has a picture, such as a contact or a profile, with its picture beside its title, square as a tile. Above the title a small line says what kind of record it is; below it come an optional subtitle, such as a role that links to the organisation, and a quiet aside, such as pronouns. Where there is no picture, initials sit on grey, because they are not a button; things that are not people, such as organisations, take a second grey. The head stays in place while the record is edited.'],
  ['action-rows', 'Action rows', 'List what you can do with a record first on its card, as on a phone: call, text, email, visit, map, view a public profile. Each row leads with the verb in lowercase, with the kind of value where there are several, and shows the value below it as written, without its scheme. Use tel:, sms: and mailto: links so the device takes over. Leave out rows that have no value.'],
  ['record', 'Editable record', 'Edit a record, such as a contact or a profile, in place of its view: lines of a property and its value that read as text until you are on one, saved as you go. Group the lines under quiet headings, each group with a visible add, and each line a remove. A value that is another record links to it and names it. Lines from a collection shared with you to read stay in place, locked, with a note that says why; on a record combined from several collections, each line names its collection in its colour. Enter in a value adds a line and Enter in a property moves to its value; up and down move between lines, and Backspace on an empty line removes it. On a narrow record the property column makes way.'],
  ['colour-picker', 'Colour picker', 'Let people choose a colour, such as for their profile, from the palette first: the accent colours as tiles, named for screen readers, with a check on the chosen one. A last tile opens the device\'s own colour dialog for any other colour, which then becomes a tile of its own after the palette. Colours chosen before stay there, so a profile\'s own colours show even when they are not in the palette.'],
  ['form', 'Forms', 'Group a longer form under short headings. An edit form keeps save and cancel in the application bar; settings apply as soon as they change and need no save. Let people add and remove repeated values, such as email addresses. Show a record as labelled values when it is not being edited. After a failed save, a summary at the top links to each field that needs attention.'],
  ['grouped-list', 'Grouped list', 'Lead with the item name in large type. Add one detail when it helps the reader distinguish similar items. Use a letter, date or category as the group heading. It displays in the accent colour and in lowercase. A group can open and close, as a details element with its heading and count in the summary; a search opens the groups it finds something in. Where people scan by kind, such as files, a row can lead with an icon; a row that cannot be chosen here is dimmed, its note saying why.'],
  ['comments', 'Threaded comments', 'Nest discussions as ordered lists of native details elements, each with a square minus or plus tile, author, time and collapsed reply hint in its summary. Folding a comment hides its text and every nested reply directly in the browser without re-rendering. Threads stay calm with whitespace at rest, show a single guide line on hover or focus, stop indenting after five levels on wide screens (three on phones), and reveal who a deep reply answers once indentation stops.'],
  ['pivot', 'Tabs', 'Show views of one subject side by side: switch with the headers, the arrow keys or a sideways swipe on the content. Keep headers to one or two lowercase words and use a few at most. Do not put content in a tab that itself pans sideways, such as a map. Switching tabs does not add to the browser history, so Back leaves the page.'],
  ['collections', 'Collections', 'Show the items of several collections, such as address books, as one list, so people deal with contacts rather than files. Colour each collection like a line on a metro map, never in the accent colour: the note of an item takes the colour of the first shown collection it is in. When the same item appears in several collections, show it once, and say so on its detail page, which names the collections in their colours. On such a combined record, each value names the collection it comes from, under it, in its colour. An empty list says why: a search that found nothing, collections that hold no one yet (with a way to add the first), or no collections shown (with a way to choose them). Offer a filter page with a checkbox per collection: those of this workspace first, then those of other workspaces, then files opened just now. The choice is remembered. While one collection shows, the notes keep their usual grey and the header names it.'],
  ['row-actions', 'Row actions', 'Give a row its own actions when people act on items in place, such as downloading or deleting a file. Put one direct action as a button at the end of the row, and the rest in a menu behind more; a long press or right click on the row opens the same menu. Name each button after its item. After a delete, keep a placeholder with undo in the row for a while rather than asking for confirmation first.'],
  ['cards', 'Cards', 'Show items that are best recognised by a preview, such as documents, slides and photos. Portrait pages, slides and square photos can share a row: each card keeps its own format and a row lines up at one preview height. Name the item below its preview, with one detail.'],
  ['strip', 'Thumbnail strip', 'Show the parts of a sequence, such as slides or pages, as numbered previews with the current one marked. Use a vertical strip in a side panel and a horizontal one where height is short. The numbers follow the order when items move.'],
  ['reorder', 'Reordering', 'Let people change an order in a separate reorder mode, so that taps and swipes keep their usual meaning; any button can switch it, for example in a toolbar. In that mode each item has buttons to move it up or down, which also work with a keyboard and a screen reader, and a handle to drag it. The new position is announced, and the app stores the order.'],
  ['jump-index', 'Alphabet index', 'Start each group of a long list with its initial as an accent tile. The tile stays at the top while its group scrolls past. Selecting it shows the whole alphabet, with # first for everything else; initials without entries are shown dimmed and are not links. Selecting an initial returns to the list at that group. With the optional script the switch animates as a view transition where the list has its own scrolling area, or scrolls smoothly otherwise; reduced motion keeps the plain jump. Ordinary links and the URL fragment drive it, so touch, keyboard, browser history and pages without scripting work together.'],
  ['list-detail', 'List and detail', 'Follow a row to open its detail. On a phone the list and the detail form a strip of two panes: swipe between them, or follow a row and the strip scrolls to its detail. On a wide screen the list stays alongside it. The list and the detail each scroll on their own. Browser Back returns to the previous view. A row can also open part of a longer detail, such as one entry in a document, which scrolls into view. In an app page each pane keeps its own bars, so they never stack.'],
  ['side-panel', 'Side panels', 'Keep supporting views, such as an outline, thumbnails or notes, in a panel beside the content: at the start for ways to move through the content, at the end for details and notes. A command in the application bar opens and closes it, showing whether it is open. Drag its inner edge, or use the arrow keys on it, to make it wider or narrower; the app can remember the width. On the page background, a divider and the panel\'s small title set it apart. In a narrow layout the panel lies over the content and dims it, starts closed and closes with Escape or a tap outside it.'],
  ['app', 'App shell', 'Give an app its title at the top, the commands for the current view in an application bar at the bottom, and global controls such as account and theme in the top-right corner. The content scrolls as one page; the header keeps only its title once scrolled. Keep two to four commands in the bar and put occasional ones under More, which opens upwards. Add solid-list-detail-page to a list-detail that forms the view.'],
  ['view', 'Embedded view', 'Show another app or viewer inside this one, such as a document preview or an app opened from a launcher, in a frame that fills its area. While it loads, progress dots run along the top with a short status; once ready, the frame fades in. If it fails, say so in an error alert in its place, with a way to try again and another way to reach the content. When it is not shared with the reader, a warning in its place says so, where it is and whom to ask, without a try again. The embedded app runs in embedded mode: it leaves the corner and the title to the host and keeps its own commands.'],
  ['embed', 'Embeds, the host\'s side', 'Show another app\'s small live view, such as an event, a photo or a value, in a cross-origin frame inside a box of one of the launcher\'s sizes: small, medium, wide or large, as high as one, two or four rows of its cells. Until the embed says it is ready, the host draws its state over the frame, so it can be trusted: loading with the app\'s icon and the title, failed with the reason, try again and open the app, and blocked when it is not shared with you, saying where it is. The states give way as the box gets smaller. Under a value that the app cannot show itself, a slot holds the embed, with a quiet choice of app above it where several fit; the choice is remembered for that set of apps.'],
  ['progress', 'Progress', 'Show that work is going on with running dots, or how far it has come with a thin bar. Label it with what is happening: connecting…, uploading…, and when it stops, paused or canceled. Put important progress at the top of its view and less important progress next to the item it belongs to.'],
  ['toast', 'Toasts', 'Confirm something the reader can safely miss with a short notice at the top right, below the corner controls: an optional bold title and one line, on a quiet card with an accent stripe. It stays ten seconds, longer while pointed at or focused, and has a dismiss button. Keep errors and anything to act on in the page itself.'],
  ['sync', 'Sync states', 'Show where a change has got to with one set of states, the same in every app: saved on this device, waiting to sync, syncing, saved to your pod, offline, sign in to sync, changed in two places and not saved. Each is an icon and a few lowercase words. Show it under the record or document title, on a record line while that line waits, and in a list row only when the row is not synced. Only the states that need the reader take a colour, and they link to their recovery: an alert that says the change is kept, with one way forward, and for a conflict a review that keeps both values where the property allows several. Try it: change the number, then go offline, end the sign-in or edit on another device.'],
  ['alert', 'Alerts', 'Keep a message where the problem or the task is, for as long as it matters: an error with a way to try again, a warning such as working offline, or work in progress. Say what happened and what the reader can do, and keep their work. The icon and the title carry the meaning, not only the colour. Announce an alert that appears or changes: role="alert" for an error that needs attention now, role="status" otherwise.'],
  ['empty', 'Empty states', 'When a list or view has nothing to show, say so in a short lowercase line, explain why if that helps, and offer the action that fills it. A search that finds nothing suggests what to try instead.'],
  ['file-picker', 'File picker', 'Let people choose a file, a place to save one, or a folder, from their storage rather than by typing an address. The picker is a list dialog: where you are at the top (the storage pod with a button to switch to another, then the folders as breadcrumbs), folders and files below, and up, new folder and cancel in the bar. Opening a folder shows it in place; choosing a file closes the picker with its address. To open a file, files of another kind are dimmed and say why. To save, a name field sits above the bar, and choosing an existing file takes its name. To choose a folder, files are dimmed and a command in the bar takes the folder you are in. Upload puts files in the folder you are in, with their sync states in their rows; to open a file, uploading one you can open chooses it once it is sent. A folder that is not shared with you is dimmed. In a storage pod you can only read, nothing can be made, uploaded or saved.'],
  ['panel', 'Panels and dialogs', 'Keep the heading and dismissal on the light or dark surface and the controls on the second tone. Dock a persistent panel at the content edge. Use a modal dialog for a decision that must finish before the task continues. A dialog keeps the page surface throughout. On a phone it spans the top of the screen. A dialog is built like a page: the same header with a smaller title, its close button in the slanted corner and its commands in bars at the bottom. A short one fits its content; a list dialog such as a picker has a fixed height and fills a phone screen. Choosing a picker row closes it with that value. A dialog opened from another one takes its place, like a new page; the first returns when it closes.']
];
const css = {};
// A guide section built from example code (such as the file picker) has no
// stylesheet of its own.
const exampleOnly = new Set(['file-picker']);
for (const name of ['theme', ...components.map(([id]) => id)]) {
  if (exampleOnly.has(name)) continue;
  css['solid-' + name] = await readFile(`src/${name}.css`, 'utf8');
}
await writeFile('dist/workbench.css', Object.values(css).join('\n'));

// Both script formats expose the same named sheets and vanilla enhancements.
const entry = `export { init, notify, closeDialog, placeFloatingBar, removeWithUndo } from './js/index.mjs';\nexport const css = ${JSON.stringify(css)};\n`;
for (const [format, filename] of [['esm', 'workbench.mjs'], ['iife', 'workbench.js']]) {
  await build({
    stdin: { contents: entry, resolveDir: root },
    bundle: true, format, outfile: 'dist/' + filename,
    ...(format === 'iife' && { globalName: 'SolidWorkbenchDesign' })
  });
}

// A local DS foundation, so the examples make no external requests.
const foundation = ['layers', 'reset', 'fonts', 'colors', 'space', 'typography', 'icons', 'forms', 'buttons'];
await writeFile('examples/theds.css', foundation.map(name => theds.css[name]).join('\n'));
const escapeHTML = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

// The guide's index groups, which also set the order of its sections. The
// stylesheet keeps the component order above.
const groups = [
  ['Foundations', ['accents', 'heading', 'button']],
  ['App and navigation', ['app', 'view', 'embed', 'breadcrumbs', 'pivot', 'menu', 'command-bar', 'list-detail', 'side-panel', 'jump-index']],
  ['Documents', ['prose', 'title-edit']],
  ['Lists and collections', ['grouped-list', 'comments', 'collections', 'row-actions', 'cards', 'strip', 'reorder']],
  ['Records', ['record-head', 'action-rows', 'record']],
  ['Input', ['field', 'choices', 'colour-picker', 'form', 'toolbar']],
  ['Messages and dialogs', ['progress', 'toast', 'alert', 'sync', 'empty', 'panel', 'file-picker']]
];
const grouped = groups.flatMap(([, ids]) => ids);
for (const [id] of components) {
  if (grouped.filter(each => each === id).length !== 1) throw new Error(`Put ${id} in exactly one guide group`);
}
if (grouped.length !== components.length) throw new Error('A guide group names an unknown component');

const index = [];
const sections = [];
for (const [group, ids] of groups) {
  const links = ids.map(id => `<a class="guide-index-link" href="#${id}">${components.find(([each]) => each === id)[1]}</a>`);
  index.push(`<details class="guide-group" name="guide-group"><summary class="guide-group-title">${group}</summary>\n${links.join('\n')}\n</details>`);
}
for (const id of grouped) {
  const [, title, description] = components.find(([each]) => each === id);
  const html = (await readFile(`examples/parts/${id}.html`, 'utf8')).trim();
  // A pattern that cannot run inside the guide page shows a demo instead of its markup.
  const live = (await readFile(`examples/parts/${id}.demo.html`, 'utf8').catch(() => html)).trim();
  sections.push(`<section class="guide-pattern" id="${id}">
  <h2 class="solid-section-title">${title}</h2>
  <p class="guide-description">${escapeHTML(description)}</p>
  <div class="guide-specimen">
${live}
  </div>
  <details class="guide-code"><summary>View HTML</summary><pre><code>${escapeHTML(html)}</code></pre></details>
</section>`);
}
const page = await readFile('examples/guide.template.html', 'utf8');
await writeFile('examples/index.html', page.replace('<!-- index -->', index.join('\n')).replace('<!-- sections -->', sections.join('\n')));
