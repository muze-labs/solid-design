# Solid Workbench Design

An HTML and CSS extension for The DS. Open **[the component guide](examples/index.html)** for live examples, their markup and guidance on when to use each pattern. The [Contacts example](examples/contacts.html) puts the components together. Run `npm run dev` and open <http://127.0.0.1:8000/> to view them. The pages use root-relative paths such as `/assets/feather-icons.svg`, so they need the server rather than `file://`.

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

The look follows the Windows Phone 8 ("Metro") design library:

- **Surfaces.** White or black surfaces, with flat grey chrome for bars and panels.
- **Accent.** One accent colour for interaction and selection.
- **Type.** Segoe type: light weights for titles and list items, an uppercase app label, and lowercase commands and group headings.
- **Controls.** Outlined buttons that fill with the accent when pressed. Text boxes are light in both modes and turn white with an accent border while editing.
- **Motion.** Short and eased as on Windows Phone: entering decelerates (`--solid-ease`), leaving accelerates (`--solid-ease-exit`).

```css
@layer page {
  .studio-theme {
    --solid-accent: light-dark(#d80073, #f472d0); /* magenta, pink */
    --solid-on-accent: light-dark(#ffffff, #000000);
  }
}
```

The default accent is Windows Phone cobalt in light mode and cyan in dark mode. Choose an accent pair that reaches 4.5:1 against the surface, because it also colours links and group headings. Pair `--solid-accent` with `--solid-on-accent` for filled buttons and index tiles. Use `--solid-space` for density and `--solid-target` for control targets. If the app has a sticky header, set `--solid-sticky-top` to its height so the sticky group initials stop below it. Keep a generous hit area even when the glyph is small.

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

An app follows the Windows Phone page model. The title sits at the top. The commands for the current view go in an application bar at the bottom. Global controls, such as account, connection and theme, sit in a slanted corner at the top right. This keeps a large title free of toolbars.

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

- **Scrolling.** The content scrolls as one page across the full width. The header sticks to the top, and its context line scrolls away so only the title remains.
- **Sticky content.** Content that should stay below the header uses `--solid-sticky-top`, which the shell sets to the stuck header's height. Group initials and a `solid-list-detail-page` detail already use it.
- **List and detail.** In `solid-list-detail-page` mode, the detail sticks below the header and scrolls on its own when it is long. A `solid-search-bar` after the scrolling area stays at the bottom, however short the filtered list. Point its input's `aria-controls` at the list it filters. Its `solid-search` box shows a search icon instead of a visible label, so give the input an accessible name such as `title="Find a contact"`.
- **Application bar.** Its commands stack a Feather icon (`solid-command-icon`) above a lowercase label. A `solid-menu` for occasional commands sits at its end and opens upwards. Keep two to four commands in the bar.
- **Dialogs.** A `solid-frame-dialog` is built from the same frame: the corner holds its close button, the header its context and a smaller title, the bars at the bottom its search and commands. Add `solid-app-fit` to the frame of a short dialog so it fits its content. A list dialog, such as a picker, has a fixed height and fills a phone screen; a short one sits at the top, like a Windows Phone message box. Use `solid-app-content` for plain content in the scrolling area.

The [Contacts example](examples/contacts.html) uses the shell.

## Menus and toasts

A menu is a native popover opened by a button with `popovertarget`. Wrap the pair in `solid-menu-scope`, mark the button `solid-menu-trigger` and the items `solid-menu-item`. The menu opens below its button and flips above it when there is no room, so the same markup works in an application bar. On a phone it spans the screen. As on Windows Phone, keep to five lowercase items of a few words.

```html
<div class="solid-menu-scope">
  <button type="button" class="solid-command solid-menu-trigger" popovertarget="more">more</button>
  <div class="solid-menu" id="more" popover>
    <a class="solid-menu-item" href="settings.html">settings</a>
  </div>
</div>
```

A toast is a short notice at the top of the screen, as on Windows Phone, styled as a quiet card with an accent stripe. It sits at the top right below the app corner (`--solid-toast-top`, default 4rem); `--solid-toast-available-width` keeps room free beside it. Show one with the script's `notify(text, { title })`. It replaces any current toast, stays ten seconds or longer while pointed at or focused, has a dismiss button and is announced politely. While a modal dialog is open it appears in that dialog. Use it for confirmations the reader can safely miss; keep errors and anything to act on in the page. `solid-sr-only` hides its announcement visually and is available for other text meant for assistive technology only.

## Optional JavaScript

The reference guide uses native links, form controls, disclosures and a dialog. The Contacts example adds live filtering, an announced result count, current-row indication and keyboard focus restoration. Its links and alphabet index also work with scripting disabled.

Use the classic script at the end of the body:

```html
<script src="./dist/workbench.js"></script>
<script>SolidWorkbenchDesign.init();</script>
```

Or use the ES module:

```js
import { init, notify, closeDialog, css } from './dist/workbench.mjs';

init(document);
console.log(css['solid-grouped-list']);
```

Call `init(container)` again after inserting a new component inside that container. Each instance is wired once. The `css` export contains the ordered, namespaced component sheets for consumers that compose CSS in JavaScript, like The DS. Calling `init` leaves stylesheet loading to the host.

- **Filter.** Mark a list container with `data-solid-filter`. Inside it, put a search input in a hidden `data-solid-search` label, mark each group with `data-solid-group`, and supply a `data-solid-results` live status. Filtering matches text in the rows, including secondary labels. The example keeps browsing available before initialization.
- **Alphabet index.** Inside a `.solid-letter-list`, choosing an initial scrolls smoothly to its group instead of jumping. It keeps the jump when the reader prefers reduced motion. Without the script the links jump as usual.
- **List and detail.** Place the master and its detail sections directly inside `.solid-list-detail`. With the script, opening a detail keeps the list where it is and only slides the detail pane into view. Give every detail a unique fragment ID and `tabindex="-1"`. Each row links to its detail. Each detail has a plain return link to its row. Browser Back and Forward traverse the actual links. The layout uses the component's own width, so a narrow embedded view gets the phone layout on a wide display too. In the phone layout the list and the detail form a strip of two panes, as in a Windows Phone panorama: swipe between them, or follow a row and the strip scrolls smoothly to its detail (instantly with reduced motion). The list and the detail each scroll on their own. The layout is at most as tall as the viewport by default; give it a height, for example as a flex item filling the app below its header, or set `--solid-list-detail-height`. The example uses the page fragment for selection. Apps with an existing hash router can use the visual components and let their router own navigation.
- **Menus.** Arrow Down or Up on a menu button opens the menu at its first or last item; inside, Arrow Up and Down move and wrap, Home and End jump. Choosing an item closes the menu, also for links within the page. The browser handles Escape, outside clicks and returning focus.
- **Toasts.** `notify(text, { title })`, also as `SolidWorkbenchDesign.notify` from the classic script.
- **Dialog closing.** A `solid-form-dialog` plays its leaving transition before it closes, in every browser, as Solid Workbench does. Escape and `method="dialog"` forms (close buttons, picker rows) go through this and keep their return value; the dialog stays modal until it has gone. Code that closes a dialog itself calls `closeDialog(dialog, value)`, which returns a promise that settles once it is closed. A `cancel` handler that calls `preventDefault()` first, for example to guard unsaved changes, keeps control. Without the script, only browsers that support `overlay` animate the close.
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
| `examples/contacts.html` | Standalone list/detail composition |
| `assets/feather-icons.svg` | Feather icon sprite (MIT), copied from Solid Workbench |
| `scripts/serve.mjs` | Development server with rebuild on change |
| `scripts/build.mjs` | Ordered component inventory, usage descriptions and bundle generation |
| `dist/workbench.css` | Complete extension stylesheet |
| `dist/workbench.js`, `dist/workbench.mjs` | Classic script and ES module with the same public API |

The build also writes the static guide and a local example foundation assembled from the named sheets of `@muze-nl/theds` 0.2.9. Examples make no external requests. Apps already using The DS can keep their own foundation. The browser bundles have no runtime package dependencies.

## Origins

Typography, colour, flat surfaces, motion, command selection and list navigation draw on Microsoft's [Windows Phone 8 Design Library](https://learn.microsoft.com/en-us/previous-versions/windows/apps/hh202915(v=vs.105)) ([archived copy](https://aresluna.org/ui-style-guides/Windows%20Mobile/Design%20library%20for%20Windows%20Phone%208%20(2015)/hh202915.html)). Where its values fall short of WCAG AA contrast, such as subtle text and white on cyan, the theme adjusts them. The square controls, two-tone panels and slanted close button come from [Solid Workbench's existing design package](https://github.com/muze-labs/solid-workbench/tree/fb492b79892eaae4c84ed50c0e3d5333d8903124/packages/solid-design). Icons are [Feather](https://feathericons.com/) by Cole Bemis. The example foundation is drawn from [The DS](https://www.npmjs.com/package/@muze-nl/theds). Workbench sources and The DS are MIT licensed.
