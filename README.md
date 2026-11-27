# Solid Workbench Design

An HTML and CSS extension for The DS. Open **[the component guide](examples/index.html)** for live examples, their markup and guidance on when to use each pattern. The [Contacts example](examples/contacts.html) puts the components together. Both pages open directly from a checkout or extracted ZIP.

## Using the extension

Load your existing The DS stylesheet first and the extension second. Apply the theme to the app or to a single component boundary.

```html
<link rel="stylesheet" href="./theds.css">
<link rel="stylesheet" href="./dist/workbench.css">

<main class="solid-theme">
  <header>
    <p class="solid-context">Studio address book</p>
    <h1 class="solid-title">People</h1>
  </header>
  <a class="solid-button" href="./contacts.html">Open contacts</a>
</main>
```

The extension preserves The DS layer order. Its adapter in [src/theme.css](src/theme.css) maps host values onto Workbench properties. Components use the Workbench names. Apply overrides on the element carrying the theme. System light and dark modes work by default. Apply the existing `ds-lightmode` or `ds-darkmode` class alongside `solid-theme` for an explicit choice.

```css
@layer page {
  .studio-theme {
    --solid-font: system-ui, sans-serif;
    --solid-accent: light-dark(#155789, #a3d3ff);
  }
}
```

Pair `--solid-accent` with `--solid-on-accent` when changing filled buttons. Use `--solid-space` for density and `--solid-target` for control targets. Keep a generous hit area even when the glyph is small. Floating panels use shadow in light mode and glow in dark mode.

## Optional JavaScript

The reference guide uses native links, form controls, disclosures and a dialog. The Contacts example adds live filtering, an announced result count, current-row indication and keyboard focus restoration. Its links and alphabet index also work with scripting disabled.

Use the classic script at the end of the body:

```html
<script src="./dist/workbench.js"></script>
<script>SolidWorkbenchDesign.init();</script>
```

Or use the ES module:

```js
import { init, css } from './dist/workbench.mjs';

init(document);
console.log(css['solid-grouped-list']);
```

Call `init(container)` again after inserting a new component inside that container. Each instance is wired once. The `css` export contains the ordered, namespaced component sheets for consumers that compose CSS in JavaScript, like The DS. Calling `init` leaves stylesheet loading to the host.

- **Filter.** Mark a list container with `data-solid-filter`. Inside it, put a search input in a hidden `data-solid-search` label, mark each group with `data-solid-group`, and supply a `data-solid-results` live status. Filtering matches text in the rows, including secondary labels. The example keeps browsing available before initialization.
- **List and detail.** Place the master and its detail sections directly inside `.solid-list-detail`. Give every detail a unique fragment ID and `tabindex="-1"`. Each row links to its detail. Each detail has a plain return link to its row. Browser Back and Forward traverse the actual links. The layout uses the component's own width, so a narrow embedded view gets the phone layout on a wide display too. The example uses the page fragment for selection. Apps with an existing hash router can use the visual components and let their router own navigation.
- **Dialog.** The example uses the declarative HTML `commandfor` opener, native Escape handling and a `method="dialog"` close button. For browsers without declarative dialog commands, an app can call `showModal()` from its opener.

## Build and edit

With Node 22 or newer:

```sh
npm ci
npm run build
```

| Source | Purpose |
| --- | --- |
| `src/*.css` | One source file per component or closely related family, plus the theme adapter |
| `js/*.mjs` | Plain DOM enhancements and their entry point |
| `examples/parts/*.html` | Authored HTML fragments used for both the live examples and their displayed source |
| `examples/guide.template.html`, `examples/guide.css` | Reference page and its own layout |
| `examples/contacts.html` | Standalone list/detail composition |
| `scripts/build.mjs` | Ordered component inventory, usage descriptions and bundle generation |
| `dist/workbench.css` | Complete extension stylesheet |
| `dist/workbench.js`, `dist/workbench.mjs` | Classic script and ES module with the same public API |

The build also writes the static guide and a local example foundation assembled from the named sheets of `@muze-nl/theds` 0.2.7. Examples make no external requests. Apps already using The DS can keep their own foundation. The browser bundles have no runtime package dependencies.

## Origins

Typography, command selection and list navigation draw on Microsoft's [Windows Phone 8 Design Library](https://learn.microsoft.com/en-us/previous-versions/windows/apps/hh202915(v=vs.105)). The square controls, blue accent, two-tone panels and dark-mode elevation come from [Solid Workbench's existing design package](https://github.com/muze-labs/solid-workbench/tree/fb492b79892eaae4c84ed50c0e3d5333d8903124/packages/solid-design). The example foundation is drawn from [The DS](https://www.npmjs.com/package/@muze-nl/theds). Workbench sources and The DS are MIT licensed.
