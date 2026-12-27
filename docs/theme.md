# Theme

This page describes the Metro defaults. See [switching designs](design-languages.md) and [Tokamak conventions](tokamak.md) for the alternative presentation.

`src/theme.css`

The theme adapter maps host tokens from `@muze-nl/theds` onto Workbench custom properties (`--solid-*`), preserving The DS layer order (`reset`, `setup`, `theme`, `base`, `component`, `page`, `utility`). Apply `solid-theme` to the app root or to an independently themed component boundary; apply overrides in `@layer page` on the element carrying `solid-theme`.

System light and dark modes work by default. Add `ds-lightmode` or `ds-darkmode` alongside `solid-theme` (or on an ancestor such as `<html>`) for an explicit choice.

Accessibility and density overrides follow the same pattern on `solid-theme` or an ancestor:

- `solid-density-compact` — tighter spacing (`--solid-space: 1.15rem`) while preserving hit targets.
- `solid-reduce-motion` — disables motion (`--solid-duration: 0s`, `--solid-press: 1`) regardless of the system setting.
- `solid-high-contrast` — raises muted text, dividers and borders to full foreground contrast.

## Look and tokens

- **Surfaces.** White or black surfaces, with flat grey chrome for bars and panels.
- **Accent.** One accent colour for interaction and selection (cobalt blue in light mode, cyan in dark mode by default), chosen from a palette of twenty (see [Colors](accents.md)).
  - `--solid-accent` is the fill colour (primary buttons, index tiles) with `--solid-on-accent` (black or white, whichever reads best) as the text on it.
  - `--solid-accent-text` is the colour for text and thin lines on the page (links, group headings, current item, focus borders, progress). By default it follows the fill, darkened on a light page and lightened on a dark one, reaching at least 4.5:1 contrast; set it directly to choose another shade.
- **Type and fonts.** Uses Segoe UI where installed, with light weights for titles and list items, an uppercase context label, and lowercase commands and group headings. On other platforms, load [Selawik](https://github.com/microsoft/Selawik) or Open Sans, or set `--solid-font`. The light weight needs a 300 face.
- **Spacing and targets.** Use `--solid-space` for density and `--solid-target` for control hit targets (keeping a generous hit area even when a glyph is small). If the app has a sticky header, set `--solid-sticky-top` to its height so sticky group initials stop below it.
- **Elevation.** Surfaces are flat by default. Set `--solid-elevation` and `--solid-popup-elevation` on the themed element to add a shadow to floating panels and menus.
- **Motion.** Press feedback, details, dialogs, menus and toasts use `--solid-duration` with `--solid-ease` to enter (decelerating), and `--solid-duration-exit` with `--solid-ease-exit` to leave (accelerating). Under `prefers-reduced-motion`, changes happen without movement.
- **Icons.** Icons use the Feather sprite and The DS `icons` sheet (`assets/feather-icons.svg`, exported as `@muze-labs/solid-workbench-design/feather-icons.svg`; keep `assets/feather-icons.LICENSE.txt` beside it). Size a close button's icon with `solid-close-icon`.

```css
@layer page {
  .studio-theme {
    --solid-accent: #d80073; /* magenta */
    --solid-on-accent: #ffffff;
  }
}
```

## Registered colours and The DS adapter

Registered colours resolve `light-dark()` on the theme element so text boxes (which use `color-scheme: light` in both modes) still receive dark-mode values where needed, and `--solid-accent-text` can be derived from the chosen accent.

All `--ds-*` references stay inside `src/theme.css`; components use `--solid-*` tokens. Values from Windows Phone 8 that fall short of WCAG AA contrast (such as subtle text and white on cyan) are adjusted here.

## Metro and Material contrast checks

Run the [browser contrast checks](../scripts/contrast-check.html) from the development server. They measure highlighted photo captions, the selected Compare command and the email field's keyboard focus outline in both modes, with and without increased contrast, using the default and named accents. The checks cover flat backgrounds in these examples. Custom accents and other surfaces need separate testing.

In both designs a highlighted caption uses black text in light mode and white text in dark mode. Material mixes some main text colour into selected command labels to keep them distinct from the tinted selection. Metro resolves the focus colour on the theme so a light input on a dark page keeps a visible outer ring.

Caption highlights take their hue from the accent. The styles limit lightness and chroma in LCH so the text stays readable against the highlight (4.5:1 minimum) and the highlight stands out against the surrounding surface (3:1 design target). Metro dark starts from a 65% accent tint over black. Material dark uses a lighter highlight to stand out against its tinted surface. Native text selection remains under browser control.
