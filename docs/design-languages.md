# Switching designs

Metro is the default. The guide and example apps share the setting through local storage on their origin. Each app can choose its own persistence policy. Accent colour and light or dark mode are independent choices.

## Integrating an app

Load The DS first. Mark each design's stylesheet so the switch can activate it. Keep app-specific styles shared wherever possible. If the app has separate styles for each design, use the same pair of attributes for those links.

```html
<link rel="stylesheet" href="/theds.css">
<link rel="stylesheet" href="/dist/workbench.css" data-solid-sheet="metro">
<link rel="stylesheet" href="/dist/workbench.tokamak.css" data-solid-sheet="tokamak" media="not all">
<script src="/dist/workbench.js"></script>
```

```js
const design = SolidWorkbenchDesign
design.setDesignLanguage('tokamak')
design.getDesignLanguage() // 'tokamak'
design.setDesignLanguage('metro')
```

The same functions are named exports from `dist/workbench.mjs`. They accept an optional document as the last argument. The setter changes the media of marked links, sets `data-solid-design` on the document element, selects the icon set and emits `solid-design-change` on the document with `detail.language` and `detail.previous`. The current DOM stays mounted. Call the setter in each app document. The optional example code in `js/example-design.mjs` shows how to share the preference across tabs.

For hosts that manage their own CSS, the `css` objects from `dist/workbench.mjs` and `dist/tokamak.mjs` contain the Metro and Tokamak component sheets. Replace the active sheets in your host and call the setter to update behaviour and icons. Shadow roots need their own styles and sprite handling.

## Icons

Serve both sprites from the same directory on the app's origin. Existing markup works unchanged.

```html
<svg class="ds-icon ds-icon-feather" aria-hidden="true">
  <use href="/assets/feather-icons.svg#folder-plus"></use>
</svg>
```

The switch preserves the directory and symbol name. In Tokamak, a document observer also adapts newly inserted icons and changes to a use element's href. Returning to Metro disconnects the observer. Other sprite filenames and inline fragment references stay untouched. To override just the icons, call `setIconSet('feather')` or `setIconSet('tokamak')` after selecting a design. The next design change restores the matching set.

The Tokamak sprite has the same 276 IDs as Feather. It combines 128 original drawings inspired by the [proposal](https://nicco.love/tokamak/design/) with 148 Feather fallbacks. These drawings are independent of KDE. Preserve the Feather licence when distributing either sprite. Add artwork in `scripts/icons.mjs` and rebuild. The generator keeps the original symbol wherever a replacement is absent.

## Review

Open People in a second tab, search for Ada, then switch the guide twice. Check the result, search value and cloud icon each time. Change a sync state while Tokamak is selected. Check the compact and wide layouts, including the letter index and pivot navigation. The [Tokamak notes](tokamak.md) describe their differences.
