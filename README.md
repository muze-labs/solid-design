# Solid Workbench Design

Each component's markup and use is documented in [docs/](docs/README.md); the CSS keeps only short comments.

An HTML and CSS extension for The DS. Open **[the component guide](examples/index.html)** for live examples, their markup and guidance on when to use each pattern. The example apps put the components together: [People](examples/contacts.html), [Files](examples/files.html), the [Viewer](examples/viewer.html), [Profile](examples/profile.html), [Zett](examples/zett.html), [Notebook](examples/notebook.html) and the [Launcher](examples/launcher.html). They are mockups of design and navigation, with pretend data. Agents building apps with this design system should read [AGENTS.md](AGENTS.md) first: it explains the choices that are settled, and why. Run `npm run dev` and open <http://127.0.0.1:8000/> to view them. The pages use root-relative paths such as `/assets/feather-icons.svg`, so they need the server rather than `file://`.

## Using the extension

Load your existing The DS stylesheet first and the extension second. Apply the theme to the app or to a single component boundary.

```html
<link rel="stylesheet" href="./theds.css">
<link rel="stylesheet" href="./dist/workbench.css">

<main class="solid-theme">
  <header>
    <p class="solid-context">Studio address book</p>
    <h1 class="solid-title">people</h1>
  </header>
  <a class="solid-button" href="./contacts.html">Open contacts</a>
</main>
```

The extension preserves The DS layer order. Its adapter in [src/theme.css](src/theme.css) maps host values onto Workbench properties. Components use the Workbench names. Apply overrides on the element carrying the theme. System light and dark modes work by default. Apply the existing `ds-lightmode` or `ds-darkmode` class alongside `solid-theme` for an explicit choice.

The look is flat and led by type:

- **Surfaces.** White or black surfaces, with flat grey chrome for bars and panels.
- **Accent.** One accent colour for interaction and selection, chosen from a palette of twenty.
- **Type.** Segoe type: light weights for titles and list items, an uppercase app label, and lowercase commands and group headings.
- **Controls.** Outlined buttons that fill with the accent when pressed. Text boxes are light in both modes and turn white with an accent border while editing.
- **Motion.** Short and eased: entering decelerates (`--solid-ease`), leaving accelerates (`--solid-ease-exit`).

```css
@layer page {
  .studio-theme {
    --solid-accent: #d80073; /* magenta */
    --solid-on-accent: #ffffff;
  }
}
```

The accent has two roles. `--solid-accent` is the colour as a fill, for primary buttons and index tiles, with `--solid-on-accent` (black or white, whichever reads best) as the text on it. `--solid-accent-text` is the colour as text and thin lines on the page: links, group headings, the current item, focus borders and progress. By default it follows the fill, darkened on a light page and lightened on a dark one, so it reaches at least 4.5:1; set it yourself to choose another shade. The default accent is cobalt blue in light mode and cyan in dark mode. Use `--solid-space` for density and `--solid-target` for control targets. If the app has a sticky header, set `--solid-sticky-top` to its height so the sticky group initials stop below it. Keep a generous hit area even when the glyph is small.

**Accent colours.** Add `solid-accent-<name>` to the themed element or to an ancestor such as `<html>` to pick one of the accent colours: blue (the default), lime, green, emerald, teal, cyan, cobalt, indigo, violet, pink, magenta, crimson, red, orange, amber, yellow, brown, olive, steel, mauve or taupe. Each keeps its own colour as a fill, with black or white text on it, whichever reads best. As text on the page it takes a darker shade on a light page and a lighter one on a dark page, reaching at least 4.5:1 on the page and on chrome. Offer the choice as a preference, like light and dark mode; the guide's Colors section shows how. The same class on a single element, such as a tile, colours only that element: it sets `--solid-accent` and `--solid-on-accent` there. For any other colour, set `--solid-accent` on the themed element itself (an `oklch()` colour, say) and add `solid-accent-custom`: the text on it turns black or white, whichever reads better. Embedded apps take the colour their host gives them this way.

**Fonts.** The theme uses Segoe UI where it is installed. On other platforms, load [Selawik](https://github.com/microsoft/Selawik) (Microsoft's open-source substitute) or Open Sans with your app's fonts, or set `--solid-font`. The light weight needs a 300 face.

**Elevation.** Surfaces are flat by default. Set `--solid-elevation` and `--solid-popup-elevation` on the theme element to add a shadow to floating panels and menus.

**Icons.** Icons use the Feather sprite and The DS icon classes, as in Solid Workbench. Include The DS `icons` sheet, serve [assets/feather-icons.svg](assets/feather-icons.svg) with your app (also exported as `@muze-labs/solid-workbench-design/feather-icons.svg`) and keep its [licence](assets/feather-icons.LICENSE.txt) beside it. Adjust the `href` to where you serve the sprite. The close button sizes its icon with `solid-close-icon`:

```html
<button class="solid-close" aria-label="Close reading help">
  <svg class="ds-icon ds-icon-feather solid-close-icon" aria-hidden="true">
    <use href="/assets/feather-icons.svg#x"></use>
  </svg>
</button>
```

**Motion.** Press feedback, details, dialogs, menus and toasts use `--solid-duration` with `--solid-ease` to enter, and the shorter `--solid-duration-exit` with `--solid-ease-exit` to leave. Under `prefers-reduced-motion` they change without movement.

## App shell

An app keeps its title at the top. The commands for the current view go in an application bar at the bottom. Global controls, such as account, connection and theme, sit in a slanted corner at the top right. This keeps a large title free of toolbars.

```html
<body class="solid-theme solid-app">
  <div class="solid-app-corner">…corner buttons (solid-corner-button)…</div>
  <div class="solid-app-scroll">
    <header class="solid-app-header">
      <p class="solid-context">Studio address book</p>
      <h1 class="solid-title">people</h1>
    </header>
    <div class="solid-list-detail solid-list-detail-page">…</div>
  </div>
  <nav class="solid-command-bar solid-app-bar" aria-label="People">…commands…</nav>
</body>
```

- **Corner.** Put icon buttons in the corner as `solid-corner-button`, each with an `aria-label`, and the account name as a `solid-corner-name` button, which ends long names in an ellipsis. A typical corner holds the name (opening the profile), a connection status button whose icon and label follow the state, and a menu button for account and preferences: a `solid-menu-scope` around the button and its `solid-menu`. Give that menu button `solid-corner-marker` too: it alone then takes the slanted surface, and the name and status stand beside it on the page. On a phone the header starts below a corner with a name. The [Contacts](examples/contacts.html) and [Launcher](examples/launcher.html) examples show one.
- **Scrolling.** The content scrolls as one page across the full width. The header sticks to the top, and its context line scrolls away so only the title remains. Its bottom padding (`--solid-app-header-end`) grows with the title size, so the title's descenders stay about 2px clear of the content scrolling underneath.
- **Sticky content.** Content that should stay below the header uses `--solid-sticky-top`, which the shell sets to the stuck header's height. Group initials and a `solid-list-detail-page` detail already use it.
- **List and detail.** In `solid-list-detail-page` mode, the detail sticks below the header and scrolls on its own when it is long. A `solid-search-bar` after the scrolling area stays at the bottom, however short the filtered list. Point its input's `aria-controls` at the list it filters. Its `solid-search` box shows a search icon instead of a visible label, so give the input an accessible name such as `title="Find a contact"`.
- **Application bar.** Its commands stack a Feather icon (`solid-command-icon`) above a lowercase label. A `solid-menu` for occasional commands sits at its end and opens upwards. Keep two to four commands in the bar.
- **Low screens.** On a screen wider than tall and under 30rem high, such as a phone on its side or a page zoomed in, the application bar moves to the end side, and the title and search bar take less height.
- **Dialogs.** A `solid-frame-dialog` is built from the same frame: the corner holds its close button, the header its context and a smaller title, the bars at the bottom its search and commands. In a dialog with text fields, put the close button in a `<form method="dialog">` of its own inside the corner: pressing Enter in a field runs the first command of the field's form, and without its own form that would be the close button. Add `solid-app-fit` to the frame of a short dialog so it fits its content. A list dialog, such as a picker, has a fixed height and fills a phone screen; a short one sits at the top of the screen. Use `solid-app-content` for plain content in the scrolling area.

The [Contacts example](examples/contacts.html) uses the shell.

## Cards, progress and floating toolbars

**Cards** show items best recognised by a preview. A `solid-cards` list lays them out like a justified photo grid: portrait pages, slides and square photos share a row at one preview height, each in its own format. Put `solid-card-portrait`, `solid-card-landscape` or `solid-card-square` on the list item, or set `--solid-card-ratio` to width divided by height. Inside, a `solid-card` link or button holds a `solid-card-preview` image (or an empty element), a `solid-card-title` and a `solid-card-note`. Rows aim for `--solid-card-height`.

**Progress.** For work of unknown length, a `solid-progress` element with `role="progressbar"` and five `solid-progress-dot` spans shows running dots; with reduced motion they pulse in place. For known progress, use a native `<progress class="solid-progress-bar">`. Label either with what is happening: connecting…, uploading…, then paused or canceled.

**A floating toolbar** (`solid-floating-bar`, a `popover="manual"` with `role="toolbar"`) holds commands for a selection, such as formatting. Its commands show a short lowercase label below their icon, as in the application bar, and show their pressed state with `aria-pressed`. Name it from the editable element with `data-solid-selection-bar`; the script shows it below the selection, or above it near the bottom, within the visible screen and above a phone keyboard. Below is the default because phones put their own selection tools above a selection. An accent edge and a small arrow on the side facing the selection point at it: at its middle, or for a selection over several lines at its end, where the cursor usually is. Place it right after the editable element so Tab reaches it.

## Forms

**Text fields.** Put each field in a `solid-field` with a `solid-label` connected by `for`, a `solid-control` input, and an optional `solid-hint` or `solid-error` connected by `aria-describedby`. Mark optional fields with a `solid-label-note` rather than marking required ones. Choose the input type and `autocomplete` value that bring up the right keyboard and suggestions, and check values after entry instead of blocking keys. A field reports an error with `aria-invalid="true"`; the browser's own checks show the same style once the field has been used. A `select.solid-control` shows its choice in a box with a chevron. A `solid-input-group` puts a `solid-input-action` button right after a field, outside its box, where it does not collide with the buttons that password managers and browsers add inside the box; for a password, mark it `data-solid-reveal` with `aria-label="Show password"`. Use one password field, without a confirmation copy.

**Choices.** A `solid-switch` (a checkbox with `role="switch"` in a `solid-switch-field`) is for a setting that applies at once; it shows "on" or "off" from `data-on` and `data-off`. Use a single `solid-choice` checkbox only for a choice with a clear opposite, two to seven radio buttons for exclusive options, and a select or picker beyond that. A `solid-checklist` of `solid-check-row` labels chooses several items from a list. A `solid-slider` range suits approximate values; show its value in an `<output for="…">`. Avoid the mixed checkbox state.

**Forms.** Group a longer form in `solid-form-group` fieldsets with a `solid-form-title` legend. Repeated values, such as email addresses, go in a `solid-value-list` inside a group marked `data-solid-values="Email address"`, with a `<template>` row, a `data-solid-add` button and `data-solid-remove` buttons. A `solid-file` input chooses files. Show a record that is not being edited as a `solid-properties` list of `solid-property` label and value pairs.

**Editable records.** Where editing is a mode in place of a record's view, as in People or Zett, use a `solid-record` instead of a form: lines of a property and its value that read as text until edited, with link values, locked lines and the collection's colour per line. See [docs/record.md](docs/record.md).

**Record heads and action rows.** Open a record's view with a `solid-record-head`: its picture (or initials) square beside the title. Then list what you can do with it as `solid-action-rows`: call, text, email, map, each a row with the verb and its value. See [docs/record-head.md](docs/record-head.md) and [docs/action-rows.md](docs/action-rows.md).

An edit form is a `solid-frame-dialog`: its `<form method="dialog">` is the scrolling area, and save and cancel are commands in its application bar, linked with `form="…"`; give cancel and the corner's close button `formnovalidate` and an empty value. Settings take effect as soon as they change and need no save.

## Thumbnail strips and reordering

A `solid-strip` is an ordered list of numbered previews, such as slides or pages: each item holds a `solid-thumb` button or link with a `solid-thumb-preview` image and a `solid-thumb-title`, and `aria-current="true"` marks the current one. The numbers come from the order. Set the preview format with the card classes (`solid-card-landscape` and so on) or `--solid-card-ratio`. The strip is vertical; `solid-strip-horizontal` makes a scrolling row of `--solid-thumb-size` wide items.

Reordering works on any list, strip or grid in a separate reorder mode: `data-solid-reordering` on the list shows each item's `solid-reorder-controls`, with move buttons named after the item ("Move Contacts up") and a `solid-drag-handle`. The app can set that attribute itself, or any button can switch it with `data-solid-reorder-toggle` and `aria-controls` naming the list, wherever it is, for example in an application bar.

In a SimplyFlow app, use SimplyFlow's drag and drop: `data-simply-drop` and `data-simply-sort="vertical"` (or `"horizontal"`) on the list, `draggable="true"` and `data-simply-drag` on each item, and `data-simply-drag-handle` on its `solid-drag-handle` for touch. The design system draws SimplyFlow's insertion markers (`data-simply-drop-before`, `data-simply-drop-end`) as the same accent line, and a dashed outline on a plain drop target while something is dragged over it. Point the move buttons at the same application command.

On a page without SimplyFlow, mark the list `data-solid-reorder` and use `data-solid-move="-1"` and `"1"` on the move buttons: the script moves items, keeps focus on the button, disables the buttons at the ends, draws an insertion marker while dragging with mouse, pen or touch (Escape cancels), announces the new position and fires `solid-reorder` with `{ item, from, to }`. It leaves SimplyFlow drop targets to SimplyFlow.

## Long-form text and editable titles

Put notes, documents and help pages inside `solid-prose`, as plain HTML. Lines stay at a comfortable length, headings are light like the page title (semibold from the third level), the spacing follows the text size, and links are underlined. Quotations stand beside an accent line; code, tables and figures sit on the same quiet surfaces as the rest of the app. Wrap a wide table in `<div class="solid-prose-scroll" tabindex="0" role="region" aria-label="…">` so it scrolls on its own.

An **editable title** is an `<input class="solid-title-input" aria-label="Title">` inside the `solid-title` heading. It looks like the title until pointed at or focused; while focused, an accent line marks it. The heading still reads as the title. Save on the field's change event. With the script, Enter saves, Escape puts back the old title and a `required` title is never saved empty. Use it where the title is the document's name; where renaming is part of a larger edit, use a form field.

## Side panels

A `solid-sides` layout holds a `solid-sides-main` area and `solid-side` panels on the page background, set apart by a divider and a small uppercase title (grey chrome stays with the application bar and menus): `solid-side-start` for ways through the content, such as an outline, and `solid-side-end` for details and notes. A panel has an ID, a `solid-side-header` with a `solid-side-title` and a `solid-side-close` button (`data-solid-side-close`), and a scrolling `solid-side-content`; `solid-side-links` styles a list of links, such as an outline, with the current one (`aria-current`) marked. `--solid-side-size` sets its width and the `hidden` attribute closes it.

- **Opening and closing.** Any button with `data-solid-side-toggle` and `aria-controls` naming the panel opens and closes it, for example a command in the application bar; it shows `aria-expanded` and, as a command, the accent while the panel is open.
- **Resizing.** A `solid-side-handle` with `role="separator"`, `tabindex="0"`, `aria-orientation="vertical"` and a label resizes the panel: drag it, or use Arrow Left and Right (Shift for larger steps), Home and End. Widths stay between `data-solid-side-min` and `data-solid-side-max` (in pixels; by default 160 and 60% of the layout). Each new width fires `solid-side-resize`, so the app can remember it.
- **Narrow layouts.** Below 40rem a panel lies over the content, slides in from its side and dims the content behind it; it cannot be resized there. It starts closed, takes focus when opened, closes with Escape or a tap on the dimmed content and returns focus to its button; widening the layout again restores the panels as they were.

## Embedded views

A `solid-view` shows another app or viewer in a `solid-view-frame` iframe that fills it; give the view a height or let a flex or grid parent stretch it. `data-solid-view` holds its state:

- **loading:** the frame is hidden and the `solid-view-loading` part shows progress dots along the top with a short status, such as "loading contacts…".
- **ready:** the frame fades in.
- **failed:** a `solid-alert solid-alert-error solid-view-failed` takes the frame's place. Say what failed and offer a way to try again and another way to reach the content.

Without a state the frame simply shows. The script sets loading when the frame's `src` changes and ready once it has loaded; add `data-solid-view-confirm` when the app confirms readiness itself, for example after a handshake with the embedded app. The app sets failed, for example after a timeout. Each state is announced, the hidden frame is inert, and focus that would disappear moves to the view.

The embedded app runs in **embedded mode**: `solid-embedded` on its `<html>` or app frame hides its corner and keeps its header only for assistive technology, since the host shows the account and the place. Its application bar stays.

## Embeds and widgets

Home screen widgets and views in notebooks or on contact cards are **embeds**: small views an app offers of what it holds. What the host draws is a component, `src/embed.css`: the frame, its loading, failed and blocked states, the sizes of its box, and the slot under a value with the choice of app (see [docs/embed.md](docs/embed.md)). The scripts are example code ([embeds.js](examples/embeds.js) for the host, [embed-page.js](examples/embed-page.js) for an app's side), and so is an app's own embed page ([embed.css](examples/embed.css)).

- **Iframes, from any domain.** An embed is always a cross-origin frame, so no app runs code on the host's domain.
- **Look in the address, the rest over a bus.** The embed's address carries only `mode` (light or dark) and `fill` (the colour of its box, as `oklch()`). What it shows and may read comes over a MessageChannel: the host grants it, and serves the reads with the user's session.
- **States by the host.** The host shows loading, failed (with try again) and blocked (not shared with you) over the frame.
- **Sizes.** On the home screen's grid: small 1×1, medium 2×2, wide 4×2, large 4×4. In a notebook the same heights across the column, plus full. The embed adapts to its box.
- **Shapes.** Which embed fits a value is decided by the shape in the embed's manifest, or else its app's media types. Where several fit, the reader chooses, and the choice is remembered for that set of apps.

## Breadcrumbs

A `solid-breadcrumbs` nav holds an `<ol>` of places, each a `solid-crumb` link, from the top down to the parent of the current place. In a header it replaces the `solid-context` line above the title, at the same size, and the title names the current place. Where nothing else names it, end with the current place as a `solid-crumb` with `aria-current="location"`. Names keep their own case and long ones end in an ellipsis. A trail that does not fit is cut off at the start; the script hides the earliest places and lists them in a menu behind a … button. Offer an up command too where people often move up a level.

## Tabs

Tabs show views of one subject side by side. A `solid-pivot` holds a `solid-pivot-headers` nav of `solid-pivot-header` links, one or two lowercase words each, followed by `solid-pivot-panel` sections with matching IDs. Without the script the headers are links: the panel that is, or contains, the URL target shows, otherwise the first. Keep content that pans sideways, such as a map, out of tabs.

## Collections

Apps show their own kind of data, not files. A collection is one resource in the pod that holds a set of items, such as an address book. An app loads several collections and shows them as one list, so people deal with contacts rather than with files.

- **One list.** Give each item `data-solid-in` with the IDs of the collections that list it. Show an item once when several collections list the same URI, when entries share a WebID, or when one links to the other with `owl:sameAs`; each entry stays in its own resource. Combining is only how they show: changes go back to the resource each value came from, and values from a collection the reader can only read stay locked.
- **Origin.** Give each collection one of the accent colours. While more than one collection shows, an item's note (its organisation, for a person) takes the colour of the first shown collection it is in. Colour collections like the lines on a metro map, and keep the page accent out of them: it marks links and the current item. Choose another colour for a collection whose colour is, or is close to, the accent; the Contacts example moves it to the next free one when the accent changes. The colour is a quick cue only. Name the collections on the detail page, each in its colour (`solid-collection-text` with `solid-accent-<name>`). Say there, not in the list, when entries are shown as one person. Name the owner and "read only" where the reader cannot change an entry; disable changes there, and remove only the entries the reader can change.
- **Filter.** Offer a filter page from the application bar with a checklist of collections: those of this workspace first, then other known collections, then files opened just now. Each checkbox has `data-solid-collection`, the collection's colour in `data-solid-accent` and `aria-controls` naming the list; the filter script then shows only items in checked collections, colours their notes, dims initials without items, and shows a `data-solid-none` empty state when the shown collections hold nothing. Add a `data-solid-none-shown` state as well to tell "no collections shown" apart from "the shown collections are empty" (see [empty states](docs/collections.md#empty-states)). Remember the choice. While one collection shows, the list gets `data-solid-single`, the notes keep their usual grey and the header names the collection; otherwise it says how many show.
- **Workspaces.** A workspace's default set of collections is a preference of the app, so switching workspaces switches context. Collections of other workspaces, and any file opened by its address, show until the app closes unless added to the workspace.
- **Saving.** A new item goes to a collection the reader can change: a "save to" field defaults to the app's preference.

The [Contacts](examples/contacts.html) example shows all of this; the guide's contact picker has the same filter.

## Row pictures

A row can lead with a picture, such as a person's photo: `solid-row-picture`, square as tiles are, spanning the name and the note. Where there is no photo, give initials in `data-initials` (kept out of the row's text, so search does not find them) on grey, since a picture is not a button; `solid-row-picture-plain` is a second grey, for things that are not people, such as organisations. The picture lines up with the list's edge, so in a letter list the pictures stand in one column with the initial tiles: the same size, with the same gap between all of them.

```html
<a class="solid-row" href="#ada"><img class="solid-row-picture" src="ada.jpg" alt="">Ada de Vries
  <span class="solid-row-note">Studio Noord</span></a>
<a class="solid-row" href="#bea"><span class="solid-row-picture" data-initials="BV" aria-hidden="true"></span>Bea van Dijk
  <span class="solid-row-note">Studio Noord</span></a>
```

## Row actions

A `solid-row-item` list item holds a row's link (`solid-row`), then its own actions: a `solid-row-action` button or link for one direct action, such as download, and a `solid-row-actions` menu scope with a `solid-row-action solid-menu-trigger` "more" button for the rest. Name each action after its item, such as "Download Annual report". With the script, a right click, the context menu key or a long press on the row opens the same menu, on release, without following the row's link; from the keyboard, focus moves to the first item.

After a delete, call `removeWithUndo(item, { text })` instead of asking for confirmation first: the row becomes "… deleted" with an undo button, which takes focus. The promise resolves `true` when undone, restoring the row, or `false` after ten seconds, removing it; the time pauses while the pointer or focus is on it. The app decides what deleting and restoring mean, such as writing or clearing a tombstone.

## Alerts and empty states

**Alerts** keep a message where the problem or the task is, for as long as it matters. A `solid-alert` holds a `solid-alert-icon`, a `solid-alert-body` with a `solid-alert-title` and `solid-alert-text`, and optional `solid-alert-actions`. Add `solid-alert-error`, `solid-alert-warning` or `solid-alert-success`; without one it is information, which can hold `solid-progress` dots for work in progress. Say what happened and what the reader can do, and keep their work. Announce an alert that appears or changes with `role="alert"` for an error that needs attention now, or `role="status"` otherwise, on an element that exists before its content changes. The colours are `--solid-error`, `--solid-warning` and `--solid-success`.

**Sync states** show where a change has got to, the same in every app: a `solid-sync` with a `solid-sync-icon` and `solid-sync-text`, and one of `solid-sync-local`, `solid-sync-pending` (with `solid-sync-busy` while a request runs), `solid-sync-synced`, `solid-sync-offline`, `solid-sync-signin`, `solid-sync-conflict` or `solid-sync-failed`. Only the last three take a colour, and they link to their recovery. `solid-sync-compact` shows only the icon, for list rows. The states, which one applies, where to show them and the recovery for each are in [docs/sync.md](docs/sync.md).

**An error summary** is an error alert marked `data-solid-error-summary`, with an empty `solid-error-summary-list`, at the top of a form marked `data-solid-validate`. After a failed save the script lists each field that needs attention as a link to it and moves focus to the summary; each field shows its message below it, and the message goes as soon as the field is right. The browser's own checks (`required`, input types, `pattern`) decide what is wrong, in the reader's language. Without the script, the browser shows its own messages.

**Empty states** say what a list or view would show and how to fill it: a `solid-empty` with a short lowercase `solid-empty-title`, an optional `solid-empty-text` and the action that fills it. A `data-solid-empty` element inside a filtered list shows when a search finds nothing.

## Menus and toasts

A menu is a native popover opened by a button with `popovertarget`. Wrap the pair in `solid-menu-scope`, mark the button `solid-menu-trigger` and the items `solid-menu-item`, each in a list item. The menu opens below its button and flips above it when there is no room, so the same markup works in an application bar. On a phone it spans the screen. Keep to five lowercase items of a few words.

- **Destinations** go in a `<nav class="solid-menu">` with an `aria-label`, holding a `<ul>` of links.
- **Commands** go in a `<div class="solid-menu">` holding a `<ul role="list">` of buttons, and links where a command opens something. Safari reads a list without bullets as a list only inside a `<nav>`, hence the role.
- **Groups.** Give each group its own list. Lead a group with a short lowercase `solid-menu-heading` that labels its list (`aria-labelledby`); a line divides each further group from the one before. Put the everyday commands first and a set of choices after them. Mark the current one of a set of choices, such as workspaces, with `aria-current`; it shows in the accent. Use their names as text, without icons. Show up to three choices, and an item for the full list after them when there are more.
- **No ARIA menu roles.** The items stay ordinary links and buttons, so Tab works as everywhere else; `role="menu"` would promise arrow-key-only behaviour. The list tells screen readers how many items there are and where they are. The browser handles opening, Escape, outside clicks and returning focus, and the button's `popovertarget` exposes whether the menu is open. Keep the menu right after its button, so Tab reaches it next.

```html
<div class="solid-menu-scope">
  <button type="button" class="solid-command solid-menu-trigger" popovertarget="more">more</button>
  <nav class="solid-menu" id="more" popover aria-label="More">
    <ul>
      <li><a class="solid-menu-item" href="settings.html">settings</a></li>
    </ul>
  </nav>
</div>
```

A toast is a short notice at the top of the screen, styled as a quiet card with an accent stripe. It sits at the top right below the app corner (`--solid-toast-top`, default 4rem); `--solid-toast-available-width` keeps room free beside it. Show one with the script's `notify(text, { title })`. It replaces any current toast, stays ten seconds or longer while pointed at or focused, has a dismiss button and is announced politely. While a modal dialog is open it appears in that dialog. Use it for confirmations the reader can safely miss; keep errors and anything to act on in the page. `solid-sr-only` hides its announcement visually and is available for other text meant for assistive technology only.

## Optional JavaScript

The reference guide uses native links, form controls, disclosures and a dialog. The Contacts example adds live filtering, an announced result count, current-row indication and keyboard focus restoration. Its links and alphabet index also work with scripting disabled.

Use the classic script at the end of the body:

```html
<script src="./dist/workbench.js"></script>
<script>SolidWorkbenchDesign.init();</script>
```

Or use the ES module:

```js
import { init, notify, closeDialog, placeFloatingBar, removeWithUndo, css } from './dist/workbench.mjs';

init(document);
console.log(css['solid-grouped-list']);
```

Call `init(container)` again after inserting a new component inside that container. Each instance is wired once. The `css` export contains the ordered, namespaced component sheets for consumers that compose CSS in JavaScript, like The DS. Calling `init` leaves stylesheet loading to the host.

- **Groups that open and close.** Make a group a `<details class="solid-group" open>` with its heading (`solid-group-title`) and a `solid-group-count` in the `<summary>`, and the list in it. It works without the script. The filter opens closed groups while a search finds something in them and closes them again after; opening a row in a closed group opens the group.
- **Search command.** Keep search out of the way until it is wanted, the same in every app: give the search bar an `id` and add a `search` command to the application bar with `data-solid-search-toggle`, `aria-controls` naming the bar and `aria-expanded="false"`. The command opens the bar and moves focus into the field; the command again, or Escape in the field, closes it and clears the search.
- **Filter.** Mark a list container with `data-solid-filter`. Inside it, put a search input in a hidden `data-solid-search` label, mark each group with `data-solid-group`, and supply a `data-solid-results` live status. Filtering matches text in the rows, including secondary labels. The example keeps browsing available before initialization. For merged collections, the filter also follows checkboxes with `data-solid-collection` (see Collections); dispatch a `solid-filter` event on the list after changing items or boxes from a script.
- **Alphabet index.** Inside a `.solid-letter-list`, its index lists the whole alphabet with `#` first; give initials without entries `role="link" aria-disabled="true"` and no `href`, so they show dimmed. With the script, switching between the list and its index is a view transition where the list scrolls in its own area (an app or pane), and choosing an initial lands on its group; elsewhere it scrolls smoothly. Reduced motion, and pages without the script, keep the plain jump.
- **List and detail.** Place the master and its detail sections directly inside `.solid-list-detail`. With the script, opening a detail keeps the list where it is and only slides the detail pane into view. Give every detail a unique fragment ID and `tabindex="-1"`. Each row links to its detail, or to something inside one, such as an entry in a longer document: that detail shows, scrolled within itself to the entry, which takes focus if it can (give it `tabindex="-1"`). Each detail has a plain return link to its row. Browser Back and Forward traverse the actual links. The layout uses the component's own width, so a narrow embedded view gets the phone layout on a wide display too. In the phone layout the list and the detail form a strip of two panes: swipe between them, or follow a row and the strip scrolls smoothly to its detail (instantly with reduced motion). The list and the detail each scroll on their own. The layout is at most as tall as the viewport by default; give it a height, for example as a flex item filling the app below its header, or set `--solid-list-detail-height`. The example uses the page fragment for selection. Apps with an existing hash router can use the visual components and let their router own navigation. On a page, each pane can carry its own bars, so they never stack: put the list's application bar and search bar in a `solid-pane-end` at the end of `solid-master`, where they stay at the bottom of the list and are only as wide as it, and start a detail with its actions, a row of buttons (`solid-actions`) or a `solid-command-bar solid-app-bar` toolbar, which stays at its top while it scrolls. Then a view inside the detail can keep bars of its own. The Files example works this way.
- **Editable titles.** Enter saves and Escape puts back the old title, also inside a dialog; an empty required title is put back before any change listener sees it.
- **Side panels.** Toggle buttons open and close their panel, the handle resizes it by pointer or keyboard, and in a narrow layout the panel lies over the content, starts closed and closes with Escape. Opening and closing fires `solid-side-toggle`, resizing `solid-side-resize`.
- **Embedded views.** A new frame address shows the loading state, a loaded frame the ready state (unless the app confirms it), each state is announced, and a hidden frame is inert.
- **Breadcrumbs.** Places that do not fit move from the start of the trail into a menu behind a … button, rechecked when the trail changes size.
- **Menus.** Arrow Down or Up on a menu button opens the menu at its first or last item; inside, Arrow Up and Down move and wrap, Home and End jump. Choosing an item closes the menu, also for links within the page. The browser handles Escape, outside clicks and returning focus.
- **Fields.** A `data-solid-reveal` button shows and hides its password. A `solid-slider` fills its track up to the thumb and updates its `<output>`. A `data-solid-values` group adds and removes rows, numbers their accessible names and moves focus to the new row, or to a neighbour after a removal; its buttons appear once the script runs.
- **Form checking.** A form marked `data-solid-validate` shows field messages and fills its error summary, as described under Alerts and empty states.
- **Reordering.** As described under Thumbnail strips and reordering.
- **Tabs.** The headers become ARIA tabs with one Tab stop, Arrow Left and Right, Home and End. A sideways swipe on the content switches tabs, and the panels slide with a view transition unless motion is reduced. Switching replaces the URL fragment instead of adding history, so Back leaves the page. A panel takes focus itself only when it contains nothing focusable.
- **Row actions.** Row menus open from a right click, the context menu key or a long press; `removeWithUndo(item, { text, undo, timeout })` keeps an undo placeholder in a removed row's place.
- **Toasts.** `notify(text, { title })`, also as `SolidWorkbenchDesign.notify` from the classic script.
- **Floating toolbar.** An editable element with `data-solid-selection-bar` shows its toolbar while text in it is selected and focus is in the text or the toolbar. Pressing its buttons keeps the selection; arrow keys move between them and Escape returns to the text. The toolbar fires `solid-selection` when the selection changes, so the app can update pressed states; the app decides what each command does. `placeFloatingBar(bar, rect, { below, above })` places a floating bar for other uses; `below` and `above` are the x positions the arrow points at on either side, by default the middle of `rect`.
- **Dialog closing.** A `solid-form-dialog` plays its leaving transition before it closes, in every browser, as Solid Workbench does. Escape and `method="dialog"` forms (close buttons, picker rows) go through this and keep their return value; the dialog stays modal until it has gone. Code that closes a dialog itself calls `closeDialog(dialog, value)`, which returns a promise that settles once it is closed. A `cancel` handler that calls `preventDefault()` first, for example to guard unsaved changes, keeps control. Without the script, only browsers that support `overlay` animate the close.
- **Dialog from a dialog.** A `solid-form-dialog` opened from another one takes its place, like going to another page: the one below leaves as if closing (`data-solid-covered`) and comes back as soon as the new one starts to close, with focus on the button that opened it. The page stays dimmed once: the new dialog (`data-solid-stacked`) adds no backdrop. Toasts appear in the dialog in view. Without the script, the dialogs stack and the page darkens with each.
- **Dialog.** The example uses the declarative HTML `commandfor` opener, native Escape handling and a `method="dialog"` close button. For browsers without declarative dialog commands, an app can call `showModal()` from its opener.

## Build and edit

With Node 22 or newer:

```sh
npm ci
npm run build   # write dist/ and the example pages
npm run dev     # build, serve the repository at http://127.0.0.1:8000/ and rebuild on change
```

The dev server serves the repository root and redirects `/` to the guide. Set `PORT` or `HOST` to change where it listens.

| Source | Purpose |
| --- | --- |
| `src/*.css` | One source file per component or closely related family, plus the theme adapter |
| `js/*.mjs` | Plain DOM enhancements and their entry point |
| `examples/parts/*.html` | Authored HTML fragments used for both the live examples and their displayed source |
| `examples/guide.template.html`, `examples/guide.css` | Reference page and its own layout |
| `examples/contacts.html`, `contacts*.js`, `contacts.css` | The People example: collections of address books in one list, contact cards on Zett's model, editing in place, and other apps' embeds on the cards |
| `examples/files.html`, `.css`, `.js`, `files-data.js` | The Files example and the file picker: pods linked to workspaces, a files index, views per kind of file, uploads. `files-data.js` holds the pretend pods and app manifests the other examples use too |
| `examples/files-views.js` | How a file shows, shared by Files and the Viewer: its views, open in its app, and loading, failed and try again |
| `examples/profile.html`, `profile.js`, `profile.css`, `profile-data.js` | The Profile example: your public profile, read and edited in place, with accounts elsewhere and a QR code of your WebID to share |
| `examples/viewer.html`, `viewer.js`, `viewer.css` | The Viewer example: one file on its own page or embedded, and what a link finds when there is no file: moved, deleted, not shared with you, no answer, nothing there |
| `examples/zett.html`, `.css`, `.js`, `zett-data.js` | The Zett example: editing any linked data as lines of property and value, collections of resources, and a trail through the links |
| `examples/notebook.html`, `.css`, `.js` | The Notebook example: a document of linked-data cells (text, values, code, views of files) |
| `examples/launcher.html`, `.css`, `.js` | The Launcher example: a workspace's home screen of shortcuts and widgets with an account corner, with its own styles and script |
| `examples/embeds.js` | Embeds, the host side: the embeds apps offer, their shapes, the capability bus and loading order. The frame and its states are `src/embed.css` |
| `examples/embed.html`, `embed-page.js`, `embed.css` | Embeds, an app's side: one page standing in for every app's embed pages, served from the other local address so it runs cross-origin |
| `examples/account.js` | Example-only account corner: connection and workspaces |
| `examples/images/backgrounds/` | The Launcher's background (bg6.jpg, from Solid Workbench's Launcher presets; see its README) |
| `examples/preferences.js`, `examples/images/` | Example-only light/dark and colour choices, and images |
| `assets/feather-icons.svg` | Feather icon sprite (MIT), copied from Solid Workbench |
| `scripts/serve.mjs` | Development server with rebuild on change |
| `scripts/build.mjs` | Ordered component inventory, usage descriptions and bundle generation |
| `dist/workbench.css` | Complete extension stylesheet |
| `dist/workbench.js`, `dist/workbench.mjs` | Classic script and ES module with the same public API |

The build also writes the static guide and a local example foundation assembled from the named sheets of `@muze-nl/theds` 0.2.9. Examples make no external requests. Apps already using The DS can keep their own foundation. The browser bundles have no runtime package dependencies.

## Origins

Typography, colour, flat surfaces, motion, command selection and list navigation draw on Microsoft's [Windows Phone 8 Design Library](https://learn.microsoft.com/en-us/previous-versions/windows/apps/hh202915(v=vs.105)) ([archived copy](https://aresluna.org/ui-style-guides/Windows%20Mobile/Design%20library%20for%20Windows%20Phone%208%20(2015)/hh202915.html)). Where its values fall short of WCAG AA contrast, such as subtle text and white on cyan, the theme adjusts them. The square controls, two-tone panels and slanted close button come from [Solid Workbench's existing design package](https://github.com/muze-labs/solid-workbench/tree/fb492b79892eaae4c84ed50c0e3d5333d8903124/packages/solid-design). Icons are [Feather](https://feathericons.com/) by Cole Bemis. The example foundation is drawn from [The DS](https://www.npmjs.com/package/@muze-nl/theds). Workbench sources and The DS are MIT licensed.
