# Colors

`src/accents.css` · see it live in the [component guide](../examples/index.html#accents)

## Accent colours

Add `solid-accent-<name>` to the themed element or to an ancestor such as `<html>` to pick one of the twenty accent colours (plus the default blue, which is cobalt in light mode and cyan in dark mode):

`blue`, `lime`, `green`, `emerald`, `teal`, `cyan`, `cobalt`, `indigo`, `violet`, `pink`, `magenta`, `crimson`, `red`, `orange`, `amber`, `yellow`, `brown`, `olive`, `steel`, `mauve`, `taupe`.

Each keeps its own colour as a fill (`--solid-accent`) with black or white text (`--solid-on-accent`), whichever reads best. As text on the page (`--solid-accent-text`), it takes a darker shade on a light page and a lighter one on a dark page, reaching at least 4.5:1 on the page and on chrome.

Apply the same class on a single element, such as a home screen tile or swatch, to colour only that element. The selector is doubled so an element's own colour outranks one chosen on an ancestor.

## Any colour

For any colour outside the palette, set `--solid-accent` on the themed element itself (an `oklch()` or hex colour, for example) and add `solid-accent-custom`: the text on it turns black or white, whichever reads better. Embedded apps take the colour their host gives them this way.

```html
<body class="solid-theme solid-accent-custom"
  style="--solid-accent: oklch(0.66 0.11 195)">
```

To apply a custom highlight colour from an ancestor element such as `<html>` (for example from a saved user preference before first paint), add `solid-accent-custom` and set `--solid-custom-accent`:

```html
<html class="solid-accent-custom" style="--solid-custom-accent: #2a7b6f">
```
