# Solid Design

Solid Design is a style guide for building applications in the
[Solid ecosystem](https://solid-project.org/) and on the wider web.
It shows how to organise a screen, choose controls and help people move
between tasks. Use the patterns in your own design system or build with
the HTML, CSS and JavaScript examples provided here.

Here, **Solid** refers to the ecosystem of apps and data pods. **SolidJS**
is a JavaScript framework. You can use this guide with any framework or
with plain HTML, CSS and JavaScript.

Start with [Choose components by task](docs/choose-components.md) or explore
the [live component guide](examples/index.html). Try the same interaction in
**Metro** (the default), **Tokamak**, **Material**, **Pearl** and **Fluent**.
All five designs share the same component markup.

Run `npm ci` and `npm run dev`, then open <http://127.0.0.1:8000/>. The
examples use root-relative paths and need a web server. Run `npm test` to
check all five designs or `npm run site` to build the website and starter kit.
See [Switching designs](docs/design-languages.md) and [Tokamak conventions](docs/tokamak.md).

Example apps show how the components work together. Try [Film programme](examples/film.html), [People](examples/contacts.html), [Files](examples/files.html), the [Viewer](examples/viewer.html), [Profile](examples/profile.html), [Zett](examples/zett.html), [Notebook](examples/notebook.html), the [Launcher](examples/launcher.html), [Preferences](examples/preferences.html), [Account](examples/account.html), [Sharing](examples/share.html) and [Bookmarks](examples/bookmarks.html).

## Find a design for your task

To help someone find a contact, start with a grouped list and semantic zoom.
To explain why a change is still on their device, use a sync indicator.
If they need to sign in again, pair it with an alert and a sign-in action.

The [Solid Design skill](skills/solid-design/SKILL.md) helps coding agents
use these examples in other projects. To make it available across Codex
projects, run the following once from a persistent Solid Design checkout.

```sh
mkdir -p "${CODEX_HOME:-$HOME/.codex}/skills"
ln -s "$PWD/skills/solid-design" "${CODEX_HOME:-$HOME/.codex}/skills/"
```

Codex can select it automatically or you can name `$solid-design`. For
projects that require an explicit reminder, or agents without skill support,
adapt this line in the consuming project's `AGENTS.md` to the checkout location.

```md
For UI work, start with [Solid Design's task guide](../solid-design/docs/choose-components.md).
Read the matching example and check the components available in this app
before designing a new control.
```

## Goals and scope

- **Patterns.** Use the guide for navigation, editing, feedback and recovery in any web app. Each pattern explains when to use it and how it behaves.
- **Solid apps.** The examples show how to present identity, sharing and storage across pods. They simulate these services. Your app supplies the data, permissions and sync behaviour.
- **Components.** The styles extend [The DS](https://www.npmjs.com/package/@muze-nl/theds). Use the HTML and CSS directly or adapt them to your framework. Check the component notes for JavaScript that handles keyboard navigation, focus and other interactions.
- **Origins.** The patterns grew out of [Solid Workbench](https://github.com/muze-labs/solid-workbench). You can use them independently of Workbench or a Solid connection.
- **Readiness.** The guide and components are in active development. Check the examples against the needs of your app.
- **Browser support.** Targets current latest browsers for now; a fixed support baseline will be set at a stable release. Currently tested in Chrome and Firefox (Safari has not yet been tested).

Agents building apps with this design system should also read [AGENTS.md](AGENTS.md), which summarises settled design decisions and open items.

## Using the extension

Load The DS first, then the shared core for your design. Put `solid-theme` on the app root or a single component boundary.

```html
<link rel="stylesheet" href="./theds.css">
<link rel="stylesheet" href="./dist/css/metro/core.css">

<main class="solid-theme">
  <header>
    <p class="solid-context">Studio address book</p>
    <h1 class="solid-title">people</h1>
  </header>
  <a class="solid-button" href="./contacts.html">Open contacts</a>
</main>
```

For extra components, [choose a CSS bundle](docs/css-bundles.md). Add one feature sheet after core, or use `full.css` alone for all components. Existing `dist/workbench.css` links still work. Run `npm run css:report` to compare compressed sizes.

- **Layers and overrides.** Preserves The DS layer order (`reset`, `setup`, `theme`, `base`, `component`, `page`, `utility`). Put app styles in `@layer page` and token overrides on the element carrying `solid-theme`.
- **Light and dark mode.** Follows the system setting by default; add `ds-lightmode` or `ds-darkmode` alongside `solid-theme` to force a mode.
- **Theme, colours, fonts and motion.** See [Theme](docs/theme.md) and [Colors](docs/accents.md) for tokens, the twenty accent colours (`solid-accent-<name>` or `solid-accent-custom`), Segoe UI / Selawik typography, elevation and motion.
- **Icons.** Uses the Feather sprite (`assets/feather-icons.svg`, exported as `@muze-labs/solid-workbench-design/feather-icons.svg`; keep `assets/feather-icons.LICENSE.txt` beside it) with The DS `icons` sheet.

## Components

Each component has its own documentation file in [docs/](docs/README.md) covering its markup, usage, design rationale and any optional JavaScript hooks.

### Theme and foundations

- [Theme](docs/theme.md) (`src/theme.css`) — tokens, The DS adapter, light/dark mode, motion and icons
- [Colors](docs/accents.md) (`src/accents.css`) — twenty accent colours and custom accents
- [Headings](docs/heading.md) (`src/heading.css`) — context labels, page titles, section titles and captions
- [Buttons](docs/button.md) (`src/button.css`) — primary, outlined and quiet buttons

### App and navigation

- [App shell](docs/app.md) (`src/app.css`) — sticky header, scrolling area, slanted corner, bottom bar and dialog frames
- [Command bar](docs/command-bar.md) (`src/command-bar.css`) — bottom application bar, commands, More menu and search toggle
- [Menus](docs/menu.md) (`src/menu.css`) — native popover menus and grouped choices
- [Breadcrumbs](docs/breadcrumbs.md) (`src/breadcrumbs.css`) — location trails with overflow menu
- [Tabs](docs/pivot.md) (`src/pivot.css`) — pivot headers and swipeable panels
- [List and detail](docs/list-detail.md) (`src/list-detail.css`) — responsive master/detail layout and per-pane bars
- [Side panels](docs/side-panel.md) (`src/side-panel.css`) — resizable start/end panels and narrow overlays
- [Semantic zoom](docs/semantic-zoom.md) — jump by letter, month or chapter and return to your place
- [Embedded view](docs/view.md) (`src/view.css`) — full iframe views with loading, failed and blocked states
- [Embeds, the host's side](docs/embed.md) (`src/embed.css`) — cross-origin widget frames, sizes, host-drawn states and value slots

### Documents

- [Long-form text](docs/prose.md) (`src/prose.css`) — typography for notes, documents and help pages
- [Editable title](docs/title-edit.md) (`src/title-edit.css`) — inline document title editing

### Lists and collections

- [Grouped list](docs/grouped-list.md) (`src/grouped-list.css`) — rows, icons, pictures/initials, collapsible groups and filtering
- [Threaded comments](docs/comments.md) (`src/comments.css`, `js/comments.mjs`) — nested discussions using native `<details>`/`<summary>` with square fold tiles and thread lines
- [Collections](docs/collections.md) (`src/collections.css`) — multi-collection merging, colours, sources and empty states
- [Row actions](docs/row-actions.md) (`src/row-actions.css`) — per-row actions, context menus and delete-with-undo
- [Cards](docs/cards.md) (`src/cards.css`) — justified preview grids across aspect ratios
- [Thumbnail strip](docs/strip.md) (`src/strip.css`) — numbered vertical or horizontal preview strips
- [Reordering](docs/reorder.md) (`src/reorder.css`) — reorder mode, move buttons, drag handles and SimplyFlow drop markers

### Planning and media

- [Calendar](docs/calendar.md) — month, agenda, week and hourly day views, with [research on calendar views](docs/calendar-research.md)
- [Media cards](docs/media-cards.md) — a justified gallery of photos, videos and album covers with overlaid captions
- [Media list](docs/media-list.md) — compare and reorder films in a shortlist
- [Kanban board](docs/kanban.md) — move tasks between stages and copy titles across windows

### Records

- [Record head](docs/record-head.md) (`src/record-head.css`) — square photo/initials beside record title and metadata
- [Action rows](docs/action-rows.md) (`src/action-rows.css`) — verb-first rows for call, text, email, visit and map
- [Editable record](docs/record.md) (`src/record.css`) — in-place Zett-style property/value editor

### Input

- [Text fields](docs/field.md) (`src/field.css`) — inputs, selects, textareas, password reveal, search boxes and button rows
- [Choices](docs/choices.md) (`src/choices.css`) — switches, checkboxes, radios, checklists and sliders
- [Colour picker](docs/colour-picker.md) (`src/colour-picker.css`, `js/colour-picker.mjs`) — palette tiles plus native colour picker
- [Forms](docs/form.md) (`src/form.css`) — form groups, repeated values, file inputs, property lists and edit dialogs
- [Floating toolbar](docs/toolbar.md) (`src/toolbar.css`) — selection-anchored popover toolbar

### Editing and review

- [Data grid](docs/data-grid.md) — editable, grouped rows with keyboard selection, row-by-row scrolling and continuous scrolling
- [Dockable toolbar and scrolling command rows](docs/context-tools.md)
- [Adaptive panes and dividers](docs/workspace.md)
- [Compare changes](docs/comparison.md)
- [Connected lists](docs/trail.md)
- [Questions for later trials](docs/interaction-research.md)


### Messages and dialogs

- [Progress](docs/progress.md) (`src/progress.css`) — indeterminate running dots, progress bars and per-row upload progress
- [Toasts](docs/toast.md) (`src/toast.css`) — quiet top-right confirmation notices
- [Alerts](docs/alert.md) (`src/alert.css`) — inline status/error/warning alerts and form error summaries
- [Sync states](docs/sync.md) (`src/sync.css`) — local-first sync indicators and recovery flows
- [Empty states](docs/empty.md) (`src/empty.css`) — empty list and search messages
- [Panels and dialogs](docs/panel.md) (`src/panel.css`) — docked panels, modal dialogs and dialog-from-dialog transitions

## Optional JavaScript

All components work without JavaScript using native HTML and CSS. To add progressive enhancements (focus management, keyboard navigation, live filtering, smooth transitions and helpers), include either the classic script or the ES module:

```html
<script src="./dist/workbench.js"></script>
<script>SolidWorkbenchDesign.init();</script>
```

```js
import { init, notify, closeDialog, placeFloatingBar, removeWithUndo } from './dist/workbench.mjs';

init(document);
```

- Call `init(container)` again after inserting new markup; each component is wired once.
- For CSS strings, use `import { css } from "./dist/metro.mjs"` or the [selected design module](docs/design-languages.md). This replaces the former `workbench.mjs` CSS export and `SolidWorkbenchDesign.css`. Each module exports the ordered, namespaced CSS strings (`solid-theme`, `solid-accents`, …) for consumers that compose CSS in JavaScript, like The DS. `init()` does not load stylesheets.
- Details for each enhancement and helper (`notify`, `closeDialog`, `placeFloatingBar`, `removeWithUndo`) are in the corresponding component file under [docs/](docs/README.md).

## Build and edit

With Node 22 or newer:

```sh
npm ci
npm run build   # write dist/ and the example pages
npm run dev     # build, serve the repository at http://127.0.0.1:8000/ and rebuild on change
```

The dev server serves the repository root and redirects `/` to the component guide. Set `PORT` or `HOST` to change where it listens.

| Source | Purpose |
| --- | --- |
| `src/*.css` | One source file per component or closely related family, plus the theme adapter |
| `docs/*.md` | One documentation file per component |
| `js/*.mjs` | Optional plain-DOM enhancements and their entry point |
| `examples/parts/*.html` | Authored HTML fragments used for both the live guide and displayed source |
| `examples/guide.template.html`, `examples/guide.css` | Reference guide page and its own layout |
| `examples/contacts.html`, `contacts*.js`, `contacts.css` | People mockup: merged address books, Zett-model cards, in-place editing and embeds |
| `examples/files.html`, `.css`, `.js`, `files-data.js` | Files and file picker mockup: workspace pods, index, views and uploads (`files-data.js` holds shared pretend pods and manifests) |
| `examples/files-views.js` | Shared file-view switching and loading/failure states for Files and Viewer |
| `examples/profile.html`, `profile.js`, `profile.css`, `profile-data.js` | Profile mockup: public profile viewed and edited in place, accounts and WebID QR code |
| `examples/viewer.html`, `viewer.js`, `viewer.css` | Viewer mockup: standalone or embedded file viewer and missing-file states |
| `examples/zett.html`, `.css`, `.js`, `zett-data.js` | Zett mockup: generic linked-data property/value editor and link trail |
| `examples/notebook.html`, `.css`, `.js` | Notebook mockup: document of linked-data cells (text, values, code, views) |
| `examples/launcher.html`, `.css`, `.js` | Launcher mockup: workspace home screen of shortcuts and widgets, opening Preferences in a wide dialog |
| `examples/preferences.html`, `preferences-app.css`, `preferences-app.js` | Preferences mockup: WP8 `system` / `applications` pivot in list-detail, 20-colour + custom highlight picker, accessibility, workspaces, language & region, default apps, storage, about & diagnostics and per-app settings |
| `examples/embeds.js` | Example host side of embeds: manifests, shapes, capability bus and loading order |
| `examples/embed.html`, `embed-page.js`, `embed.css` | Example app side of embeds, served cross-origin from a second local address |
| `examples/account.html`, `account-app.js`, `account.css` | Account mockup, a dialog-only app: connection, disconnect, switch account, log out, sign in again, and the welcome with sign in and get a pod |
| `examples/share.html`, `share-app.js`, `share-data.js`, `share.css`, `share-dialog.js` | Sharing mockup: one share dialog for a file or folder (people by WebID, levels, folder inheritance, public), and an overview by person and thing |
| `examples/bookmarks.html`, `bookmarks.js`, `bookmarks-data.js`, `bookmarks.css` | Bookmarks mockup: your saves, tags merged with those you follow, feeds and following, saving to a collection with one audience, editing in place ([notes](docs/bookmarks.md)) |
| `examples/account.js` | Example-only account corner: its connection states, the profile and account dialogs, the welcome on load, and workspaces |
| `examples/images/backgrounds/` | Launcher background preset (`bg6.jpg`, from Solid Workbench's Launcher presets; see its [README](examples/images/backgrounds/README.md)) |
| `examples/preferences.js`, `examples/images/` | Example-only light/dark and accent preferences, and sample images |
| `assets/feather-icons.svg` | Feather icon sprite (MIT), copied from Solid Workbench |
| `scripts/serve.mjs` | Development server with rebuild on change |
| `scripts/build.mjs` | Ordered component inventory, guide generation and bundle build |
| `dist/css/` | Minified core, features, standalone sheets and [module manifest](dist/css/manifest.json) |
| `dist/workbench.css` | Complete extension stylesheet |
| `dist/workbench.js`, `dist/workbench.mjs` | Classic script and ES module with the same public API |

The build also writes the static guide and a local example foundation assembled from `@muze-nl/theds` 0.2.9 so examples make no external requests. Apps already using The DS can keep their own foundation. The browser bundles have no runtime package dependencies.

## Origins

Typography, colour, flat surfaces, motion, command selection and list navigation draw on Microsoft's [Windows Phone 8 Design Library](https://learn.microsoft.com/en-us/previous-versions/windows/apps/hh202915(v=vs.105)) ([archived copy](https://aresluna.org/ui-style-guides/Windows%20Mobile/Design%20library%20for%20Windows%20Phone%208%20(2015)/hh202915.html)). Where its values fall short of WCAG AA contrast, such as subtle text and white on cyan, the theme adjusts them. The square controls, two-tone panels and slanted close button come from [Solid Workbench's existing design package](https://github.com/muze-labs/solid-workbench/tree/fb492b79892eaae4c84ed50c0e3d5333d8903124/packages/solid-design). Icons are [Feather](https://feathericons.com/) by Cole Bemis. The example foundation is drawn from [The DS](https://www.npmjs.com/package/@muze-nl/theds). Workbench sources and The DS are MIT licensed.
