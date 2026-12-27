# Choosing CSS for an app

Start with The DS, followed by one or two Solid Design stylesheets for the selected design. Put application overrides in `@layer page`. Existing `workbench*.css` URLs and per-design JavaScript exports still work.

For a fixed Pearl app with an alphabetic list, load these files in the head.

```html
<link rel="stylesheet" href="theds.css">
<link rel="stylesheet" href="dist/css/pearl/core.css">
<link rel="stylesheet" href="dist/css/pearl/semantic-zoom.css">
```

In the downloaded UI kit, drop the `dist/` prefix. The package exports the same paths under `@muze-labs/solid-workbench-design/css/`. Choose a directory named `metro`, `tokamak`, `material`, `pearl` or `fluent`.

## Choose a set

The shared core covers the app shell, navigation, controls, lists, records, feedback and host embeds. Check the [module list](../dist/css/manifest.json) for exact coverage. Include the controls used by dialogs, error states and content that appears later.

| Example | Load first | Then add | What the extra provides |
| --- | --- | --- | --- |
| Account, Preferences, Profile, Share, Zett | core.css | — | |
| People, Bookmarks | core.css | semantic-zoom.css | Group navigation |
| Files, Viewer | core.css | prose.css | Formatted text |
| Launcher | core.css | reorder.css | Reordering |
| [Calendar](calendar.md) | core.css | calendar.css | Month, agenda, week, day and drag controls |
| [Media cards](media-cards.md) and [media list](media-list.md) | core.css | media.css | Justified cards, captions and a reorderable list |
| [Kanban](kanban.md) | core.css | kanban.css | Lanes, tasks and drag controls |
| Notebook | core.css | notebook.css | Prose and title editing |
| Documents | core.css | documents.css | Cards, side panels, strip and toolbar |
| Presenter | core.css | presenter.css | Side panels, strip and title editing |
| Film programme | grid.css | — | Includes theme, accents, buttons and grid |
| Embedded page | embed-page.css | — | Includes theme and accents |
| Guide or open-ended host | full.css | — | All components |

The calendar, media and Kanban bundles each include the shared drag styles. Skip a separate `reorder.css` link. The media bundle includes the base card layout too. For a screen that uses several features, combine the module lists once at build time or use `full.css`. The [calendar](calendar.md) and [list](media-list.md) examples describe the JavaScript for editing and dragging.

The standalone grid is for a page like [Film](../examples/film.html). If you need a grid inside a Workbench app, use the full sheet or build a combined selection. The compact Notebook example covers only its own controls. A host that accepts arbitrary notebook extensions can use the full sheet, including comments, comparison, workspace, trail and context tools.

## Switch designs

Follow [People](../examples/contacts.html) for a two-sheet example. Give both links the same `data-solid-sheet` value, put their URLs in `data-solid-href` and repeat for each offered design. Keep both Metro links in the no-script fallback. The [design switcher](design-languages.md) loads the selected links together. It waits for the whole set before switching from the previous design.

The site build adds a content version to each bundle URL. Identical links can share a cache entry between apps when the host permits caching. Set your own cache policy when deploying the kit.

## Build a custom selection

The [build definitions](../scripts/css-bundles.mjs) use the same resolved design maps as the complete sheets, including inherited rules. Keep the shared core stable. To add a feature sheet, group the missing modules in one entry in `features`. Keep related rules in their original order within the same file when order matters. In particular, action rows precede grouped lists and forms style field legends.

For a single custom reader sheet, run this as a Node module from the repository root after `npm run build`.

```js
import { writeFile } from 'node:fs/promises'
import { css } from './dist/pearl.mjs'
import { composeCSS } from './scripts/css-bundles.mjs'

const modules = ['theme', 'accents', 'heading', 'prose', 'button']
await writeFile('reader.css', composeCSS(css, modules))
```

The helper orders the requested modules by the design map. You choose the dependencies. It rejects missing or duplicate names. A build step is optional for applications using the supplied sheets.

For example, to keep a calendar and a Kanban board on the same page, use the same imports above and add this feature sheet after Pearl core. The set includes the shared drag rules once.

```js
import { readFile } from 'node:fs/promises'
const { features } = JSON.parse(await readFile('dist/css/manifest.json', 'utf8'))
const planning = new Set([...features.calendar, ...features.kanban])
await writeFile('planning.css', composeCSS(css, [...planning]))
```

## Verify changes

- Run `npm test` to check the kit, module order, example links and fallbacks.
- Run `npm run css:report` for estimated cold CSS sizes. It compresses the linked files separately, averages the five designs equally and excludes frames, inline CSS, scripts, fonts and request headers. The baseline uses the complete readable sheet. The Workbench mean excludes Film and the embedded page. The second table reports each feature alone and with core.
- With `npm run dev`, open [the browser comparison](../scripts/css-check.html) and select **Run style checks**. It switches each example through five designs and compares computed styles with the complete sheet at 375 and 1,100 pixels. It mounts calendar, gallery, media list and Kanban examples outside the guide so the guide's full stylesheet cannot supply missing styles.
- Open [the planning and media checks](../scripts/planning-check.html) for moves, date selection, gallery layout and adding tasks.
