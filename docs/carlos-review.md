# Review: `trycarlos/carlos` for Solid Workbench Design

Reviewed on 3 December 2026 against [trycarlos/carlos](https://github.com/trycarlos/carlos)
(`main`, MIT licence; bundled Selawik fonts under SIL OFL).

`carlOS` is a web-first Linux mobile and desktop OS built around a modernized
Windows Phone 8 (Metro) design language (`design/GUIDELINES.md`,
`design/system/`, `MOTION.md`, and `shell/app/src/`). Its visual philosophy —
square corners, flat solid surfaces, lowercase light typography, and calm,
content-first chrome — aligns closely with Solid Workbench Design.

## Verdict

- **Do not copy the implementation or OS chrome.** `carlOS` builds its shell on
  `@lightstart/light` (`lc-*` custom elements), uses `px`-fixed typography and
  heights, and includes OS-level chrome (lock screens, status bar, Android-style
  navigation bar, desktop window manager). Solid Workbench Design's plain
  semantic HTML, `@layer` CSS, `rem`-based text scaling, `light-dark()` /
  `oklch` auto-contrast, and native `<dialog>` / `popover` primitives are
  lighter, more accessible, and better suited to our web/SimplyFlow stack.
- **Do borrow and adapt its strongest WP8 extensions and app UX patterns —
  with a multi-device, multi-input filter.** Several pieces directly extend
  classic WP8 without breaking our settled principles, provided we generalize
  them beyond `carlOS`'s phone-only implementations.

## Important caveat: mobile-phone bias in `carlOS`

Although `carlOS` has a `design/desktop/` folder, its design center of gravity
is firmly a **phone OS**, and many of its nicest details are explicitly
phone-only or split along an OS-shell boundary that does not fit web apps:

- **Mobile-only features in code:** wallpaper-aware tile themes (`themes.css`),
  3D live-tile flips (`start-compact.css`), long-press selection
  (`carlos-app-files.js`), and entire apps (`Photos`, `Messages`, `RunsAsk` /
  `Workshop`) exist only for `Compact` / mobile touch.
- **Desktop assumes a window manager:** on `Expanded` screens `carlOS` switches
  to floating OS windows with title bars, caption buttons, and a taskbar —
  which does not translate to responsive browser apps using `solid-design`'s
  `list-detail`, `side-panel`, and `app` layouts.
- **Width is conflated with input method:** `carlOS` ties touch vs. pointer
  ergonomics mostly to viewport width (`Compact` vs. `Expanded`). Solid
  Workbench Design targets **any screen size** with **keyboard, mouse, and
  touch/gestures** as equal inputs (including touch laptops, desktop narrow
  windows, and phones with keyboards).

Every item adopted from `carlOS` into `solid-design` must therefore work across
all viewport sizes and all three input modes (keyboard, mouse, and touch),
following `AGENTS.md`'s rule that **gestures never replace visible controls**
and using `@media (pointer: fine)` / `@media (hover: hover)` alongside
container-width breakpoints rather than assuming narrow = touch-only.

---

## 1. Design system and WP8 extensions worth adopting

### 1.1 Metro motion language (`MOTION.md`, `design/system/tokens.mjs`, `shell/app/src/styles/motion.css`)

Solid Workbench Design currently keeps motion minimal (`solid-enter`,
`scale(0.97)` press, and dialog enter/exit). `carlOS` codifies a restrained,
CSS-friendly WP8 motion system with three reusable patterns:

- **List and grid turnstile cascade (`motion.css`):** staggers the first 8 items
  of a `[data-cascade]` list or grid by `20ms` (`translateY(16px)` + opacity
  fade; items 9+ enter with item 8; cross-fade only under
  `prefers-reduced-motion`). Around 20 lines of CSS with zero JS.
- **Build-time CSS `linear()` springs (`tokens.mjs` `springCurve`):** samples
  spring physics (`snappy`, `smooth`, `bouncy`) into pure CSS `linear()` easing
  tokens (`--motion-spring-*` and `--motion-spring-*-duration`) at build time,
  giving natural spring settle curves with no animation runtime.
- **3D live tile flip (`start-compact.css`):** `perspective: 600px` with
  `.face.front` / `.face.back`, `rotateY(180deg)`, `backface-visibility: hidden`
  over `600ms`, turning one tile at a time and never while scrolling (disabled
  under reduced motion). *Adaptation:* do not restrict to phone viewports as
  `carlOS` does, and pause flips while a tile is hovered or keyboard-focused so
  mouse and keyboard users never lose a target mid-interaction.

### 1.2 Tonal surface stepping without borders (`design/GUIDELINES.md`, `tokens.mjs`)

Classic WP8 (and current `src/theme.css`) relies primarily on two surfaces
(`--solid-surface` and `--solid-chrome`). For denser desktop and multi-pane
views without introducing hairline borders or rounded corners, `carlOS` defines
a stepped tonal scale:

- `ground` → `bar` → `pane` → `surface` → `chrome` → `raised` (plus `field`).
- **Dark-mode elevation:** because shadows barely read on dark backgrounds,
  floating layers (menus, dialogs, docked bars) step up one lightness level
  above what they float over.
- *Alignment with settled choices:* `AGENTS.md` forbids rounded corners,
  shadows, or gradients on app surfaces. Adding 1–2 optional tonal surface
  tokens (such as `--solid-pane` and `--solid-raised`) gives multi-pane apps
  (Files, Documents, People, Preferences) clearer separation while keeping
  surfaces completely flat and borderless. Floating-only elevation shadows
  remain optional via `--solid-popup-elevation` / `--solid-elevation`.

### 1.3 Three size classes by container width (`design/GUIDELINES.md`, `design/system/SizeClasses.dc.html`)

`carlOS` formalizes how every WP8 concept maps across `Compact` (`< 600px`),
`Medium` (`600–1199px`), and `Expanded` (`≥ 1200px`) **based on container width
rather than viewport width**, keeping names, order, and behaviour identical:

| Concept | Compact | Medium | Expanded |
| --- | --- | --- | --- |
| Places | Swiped pivots | Pivots or nav pane | Left nav pane |
| Commands | Bottom command bar | Bottom command bar | Flat labelled row / pane bar |
| Flyout | Full-width bottom sheet | Anchored popover | Anchored popover |
| Dialog | Full-width bottom sheet | Centred dialog | Centred dialog |
| Row heights | 56px touch / 64px rich | 56px touch | 44px pointer |

Documenting an equivalent container-query size-class matrix in `solid-design`
(using `rem` rather than `px` so 90%–120% and 200% text scaling stay intact,
and pairing container queries with `@media (pointer: fine)` / `(hover: hover)`
rather than assuming width implies input method) would give app authors a
single clear responsive reference across phone, tablet, and desktop.

### 1.4 Wallpaper-aware tile themes (`shell/app/src/styles/themes.css`)

Inspired by WP8.1's wallpaper-behind-tiles look, `carlOS` defines four pure-CSS
Launcher tile modes that distinguish `door` tiles (app links), `live` tiles
(live status/content), and `content` tiles (photos/covers):

- **Solid:** classic opaque coloured tiles.
- **Glass:** translucent `door` tiles letting the continuous background image
  show through, keeping icon mark colours.
- **Tinted:** `live` tiles keep their colour at `color-mix(in srgb, var(--tile) 66%, transparent)`.
- **Dark glass:** near-black ground where tiles act as sharp windows onto the
  continuous wallpaper with a subtle bottom darkening veil and soft text shadow
  for label contrast.

Directly relevant to Solid Workbench's Launcher wallpaper support. *Adaptation:*
`carlOS` restricts these rules to `Compact` (`[data-size="compact"]`); in
`solid-design` they should work at every screen size with clear hover and
`:focus-visible` states on top of any wallpaper.

### 1.5 Optional local Selawik font pack (`design/assets/fonts/`)

`src/theme.css` already names `Selawik` immediately after `Segoe UI` in
`--solid-font`, so Linux and macOS users fall back to Noto Sans / Helvetica /
Arial unless Selawik is installed. `carlOS` bundles Microsoft's OFL **Selawik**
in 5 weights (`300`, `350`, `400`, `600`, `700`, ~44 KB TTF each; ~20–25 KB as
WOFF2). Worth evaluating as an optional local font asset (weighing cold
first-load cost per Workbench's slow-connection guardrail).

### 1.6 Per-app signature colour (`tokens.mjs` `apps`)

Each core app owns one solid WP8 palette colour for its tile, icon, and
optionally its own internal accent (for example Files = amber, Photos = emerald,
Tasks = crimson, Messages = teal, Notes = violet, Music = magenta, Settings =
steel). Worth evaluating against our settled rule that the system accent is
chosen by the person and collections take non-accent metro-map colours.

---

## 2. Application UI/UX patterns worth adapting

| `carlOS` area | Reusable UX pattern | Fit with Solid Workbench / `solid-design` |
| --- | --- | --- |
| **Made apps / Workshop** (`MakeAsk`, `RunsAsk`, `RunsChanged`, `Workshop`) | **"Point at this" in-app modification without AI gimmicks** (*"no sparkle, no face; the assistant is content in the system's own type"*): describe a request, target an element in the live app to mean *"this"*, preview the plan whole before applying, land changes with **Undo**, and keep version history in Workshop. | Strong UX blueprint for Solid Workbench's future **Moldable Solid Apps IDE**; generalize beyond `carlOS`'s phone-only bottom sheet to support a docked `side-panel` on wide screens, pointer hover targeting, and keyboard focus/breadcrumb targeting. |
| **Files selection** (`FilesSelected`, `carlos-app-files.js`) | **Contextual command-bar swap:** entering multi-select mode swaps the folder bar (`New folder`, `Search`, `Sort`, `Select`) for selection actions (`Move`, `Delete`, `Share`). *(Do **not** adopt `carlOS`'s in-place row rename; `AGENTS.md` settles rename as a dialog.)* | Useful pattern for multi-file actions across all screen sizes; never rely on `carlOS`'s mobile-only 500ms long-press alone — pair it with a visible `Select` button, native checkboxes, `Shift+Click`/keyboard range selection, and direct mouse/keyboard row menus. |
| **Today / Tasks** (`TasksToday`, `TasksProjects`, `TasksDuties`) | Three pivots (`today`, `projects`, `duties`/recurring), projects as coloured live tiles with progress counts, and a **`Today` summary tile** leading Start. | Reference for Workbench's planned **Calendar** app and future **Launcher live tiles / widgets**, laid out with `solid-design`'s `list-detail` / `pivot` panes across all widths rather than a desktop window shell. |
| **Photos** (`Photos`, `PhotoViewer`, `photos.css`) | Date-grouped square thumbnail grid (`2px` gap) opening into a full-bleed black photo viewer (date/metadata above, Info and Delete below). | Clean pattern for a Solid Photos view or Files image gallery; expand from `carlOS`'s fixed 4-column phone grid to responsive `auto-fill` columns (`minmax`), arrow-key navigation, and desktop side-by-side info panel. |
| **Store** (`Store`, `StoreApp`, `StoreInstall`) | `discover` / `categories` / `installed` pivots; split app detail page (coloured app tile + Install beside metadata facts); install dialog with explicit permission toggles. | Reference for expanding Workbench's **App Catalog** UX across phone and wide desktop dialogs. |
| **Messages** (`Messages`, `Conversation`, `messages.css`) | Square-corner chat bubbles (`--raised` vs. app accent), timestamp captions per group, square initials avatars, and small square unread badges. | Reference if Solid Workbench adds Solid messaging/chat later, paired with `solid-design`'s responsive `list-detail` pane on wider screens. |

---

## 3. Recommended order if adopted

1. **Motion tokens & CSS turnstile cascade** (`[data-cascade]`, `20ms` stagger,
   and optional build-time `linear()` spring tokens in `src/theme.css`).
2. **Tonal surface tokens** (`--solid-pane`, `--solid-raised`) for multi-pane
   separation without borders, plus a `rem`-based container-width size-class
   guide in `docs/`.
3. **Launcher tile glass / tinted / live-flip styles** for wallpapered home
   screens.
4. **Multi-select contextual command bar** documented in `docs/command-bar.md`
   and `docs/grouped-list.md`.
5. **App-level blueprints** (Photos grid/viewer, Store split detail, Today/Tasks
   live tiles, and "point at this" Workshop editing for the future Moldable IDE).
