# Colors

`src/accents.css` · see it live in the [component guide](../examples/index.html#accents)

## Accent colours

A palette of twenty, plus the default blue. Each sets the colour as a fill and the black or white text that reads best on it. The accent as text on the page (`--solid-accent-text`) follows from the theme: darker on a light page, lighter on a dark one. Apply solid-accent-`<name>` to the themed element or an ancestor such as `<html>` to change the whole theme, or to one item, such as a home screen tile, to colour only that. The class is doubled so an element's own colour outranks one chosen on an ancestor, such as a swatch with its own colour on a themed page.

## Any colour

Set `--solid-accent` on the themed element itself (an oklch() colour, say) and add `solid-accent-custom`; the text on it turns black or white, whichever reads better. An embed takes the colour its host gives it this way.

```html
<body class="solid-theme solid-accent-custom"
  style="--solid-accent: oklch(0.66 0.11 195)">
```
