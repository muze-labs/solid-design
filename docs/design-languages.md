# Switching designs

Metro is the default. The guide and example apps share the setting through local storage on their origin. Each app can choose its own persistence policy. Accent colour and light or dark mode are independent choices.

| ID | Inspiration | Navigation | Symbol artwork |
| --- | --- | --- | --- |
| metro | Windows Phone 8 | Pivot headings | Feather |
| tokamak | KDE | Raised tabs | Solid Design drawings |
| material | Android | Underlined tabs and tonal selection | Rounded Material Icons |
| pearl | iOS | Segmented controls and grouped rows | Ionicons and Solid Design drawings |
| fluent | Windows | Compact tabs and a selection stripe | Fluent System Icons |

These are independent adaptations. All five retain the same Semantic Zoom behaviour, keyboard commands and HTML. The setting is independent of the operating system. Try the five buttons in the guide header, the compact selector on a phone, or Appearance in Preferences.

## Integrating an app

For a fixed design, link its CSS and sprite directly. For a switcher, put these links in the head after The DS. The browser can download a stylesheet even when its media query does not match, so keep the URL in `data-solid-href` until the user needs it.

```html
<link rel="stylesheet" href="/theds.css">
<noscript><link rel="stylesheet" href="/dist/workbench.css"></noscript>
<link rel="stylesheet" data-solid-href="/dist/workbench.css" data-solid-sheet="metro">
<link rel="stylesheet" data-solid-href="/dist/workbench.tokamak.css" data-solid-sheet="tokamak">
<link rel="stylesheet" data-solid-href="/dist/workbench.material.css" data-solid-sheet="material">
<link rel="stylesheet" data-solid-href="/dist/workbench.pearl.css" data-solid-sheet="pearl">
<link rel="stylesheet" data-solid-href="/dist/workbench.fluent.css" data-solid-sheet="fluent">
<script src="/dist/workbench.js"></script>
<script>
  const design = SolidWorkbenchDesign
  design.setDesignLanguage('tokamak').catch(console.error)
</script>
```

Call the setter in the head with the initial preference so it can select the sprite before the body is parsed. For later choices, use `await design.setDesignLanguage('pearl')`. The current design stays active until every selected sheet loads. A failed load rejects the promise and allows a retry. The most recent request wins. Superseded calls resolve to `undefined`. Loaded sheets stay available for the lifetime of the document. Ordinary links with `href` retain the synchronous API.

The same functions are named exports from `dist/workbench.mjs`. They accept an optional document as the last argument. The setter changes the media of marked sheets, sets `data-solid-design` on the document element, selects the icon set and emits `solid-design-change` on the document with `detail.language` and `detail.previous`. The current DOM stays mounted. Call the setter in each app document. The optional example code in `js/example-design.mjs` shows how to share the preference across tabs.

Offer only the styles you ship. The exported `designLanguages` object maps IDs to sprite basenames. Each design can use a complete stylesheet or [core and an optional feature sheet](css-bundles.md). Give all its links the same design ID and keep core first. A supporting app stylesheet may list multiple IDs, such as `data-solid-sheet="tokamak material pearl fluent"`. Unmarked links stay active. Unknown identifiers fall back to Metro. When marked links exist, a missing design sheet throws before changing the current selection.

For hosts that manage CSS directly, each module exports a `css` object with the same component keys. Import `css` from `dist/<id>.mjs` for the chosen design. Metro now lives in `dist/metro.mjs` (package subpath `./metro`). Both standard scripts omit embedded CSS. Install the selected sheets in your host and call the setter to update behaviour and icons. Shadow roots need their own styles and sprite handling.

Each CSS bundle stands alone. The build starts with Metro, applies Tokamak’s responsive shell and component rules, then derives each of the three other editions separately. In a theme folder, `button.css` replaces the inherited button sheet and `button.extra.css` extends it. Some components such as the sync indicators use shared rules with the current design’s colour and spacing tokens.

## Icons

Serve the selected sprites from the same directory on the app's origin. With deferred design links, use `data-solid-href` on SVG references too. This prevents a speculative Feather download. For static HTML without JavaScript, use ordinary `href` pointing to the chosen sprite.

```html
<svg class="ds-icon ds-icon-feather" aria-hidden="true">
  <use data-solid-href="/assets/feather-icons.svg#folder-plus"></use>
</svg>
```

The switch preserves the directory and symbol name. A document observer resolves deferred URLs on insertion and adapts changes to existing references. With ordinary stylesheet links it runs only for designs other than Metro. Other sprite filenames and inline fragment references stay untouched. To override just the icons, call `setIconSet('feather')` or pass any other sprite basename after selecting a design. The next design change restores the matching set.

The Tokamak sprite has the same 276 IDs as Feather. It combines 128 original drawings inspired by the [proposal](https://nicco.love/tokamak/design/) with 148 Feather fallbacks. These drawings are independent of KDE. Preserve the Feather licence when distributing any sprite. Add artwork in `scripts/icons.mjs` and rebuild. The generator keeps the original symbol wherever a replacement is absent.

## Redistribution

Each new sprite adapts 128 symbols and keeps the remaining 148 Feather drawings. Every sprite uses the same IDs. The packaged artwork includes the following sources.

- [Google Material Icons](https://github.com/google/material-design-icons) via `@material-design-icons/svg` 0.14.15, Apache 2.0. Use the rounded variant and retain `material-icons.LICENSE.txt`.
- [Ionicons](https://github.com/ionic-team/ionicons) 8.1.1, MIT. Retain `pearl-icons.LICENSE.txt`. Original line drawings supplement missing commands.
- [Fluent System Icons](https://github.com/microsoft/fluentui-system-icons) via `@fluentui/svg-icons` 1.1.348, MIT. Retain `fluent-icons.LICENSE.txt`.

Keep the Feather licence alongside these files. The sprites adapt the original SVGs to symbol elements, shared IDs and currentColor. The optional import procedure is in `scripts/import-icons.mjs`. Regenerate and review the drawings when changing a mapping or package version. The regular build reads the committed files. No vendor UI framework runs in the browser. The guide bundles Noto Sans with its licence and uses system fonts where available.

## Review

Open People in a second tab, search for Ada and switch through all five styles in the guide. Check the result, search value and cloud icon each time. Change a sync state with a non-default design selected. Jump to S in Semantic Zoom, switch designs and use Back. Repeat in narrow and wide layouts. Check the controls in dark mode, with a custom accent and in high contrast.

## Pearl in an app

Use a normal app header with a context line followed by the title. On a scrolling page the context moves out of view and the title contracts into a fixed-height strip in browsers supporting CSS scroll timelines. Other browsers keep the larger title. This also applies when reduced motion is selected. Group jumps and the detail pane use the same sticky offset in both states.

A list is one inset surface. Separators align with the label after the leading image. Put the row link directly inside its list item and keep the icon or picture inside that link. For settings, keep the heading outside the control surface and show a summary under the destination name. See the [Preferences example](../examples/preferences.html).

Pearl selects a filled drawing when the immediate parent of the SVG is a current destination, a selected tab or a pressed button. Set the normal ARIA state on the control. Keep the same sprite reference and symbol ID in both states. Where Ionicons supplies identical drawings or there is only one symbol, the icon stays unchanged. Colour, weight or a selection background also signals the active item.

On narrow screens the list and detail share a horizontal strip. Back moves towards the list. A modal task uses the normal dialog element and appears from the bottom at widths up to 40rem. The task sheet keeps the dialog’s keyboard and dismissal behaviour. The letter, month and outline choosers open from their heading with a solid background so text behind the controls stays hidden.

### Preferences navigation check

Start with a fresh Preferences URL. In a split view Appearance should be both selected and visible. On a phone the list should have no selected row. Open Appearance on the first tap, then use Sections. Watch for a single smooth slide each way, with focus back on Appearance. Repeat with browser Back and Forward. With Reduce Motion on, both moves should be immediate. In a narrow embedded dialog, check that an explicit app link opens its section and that returning clears the selection without changing the host URL.
