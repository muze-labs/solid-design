# Thumbnail strip

`src/strip.css` · see it live in the [component guide](../examples/index.html#strip)

## A thumbnail strip

Numbered previews in order, such as slides or pages, with the current one marked (`aria-current`). Vertical by default, for a side panel; `solid-strip-horizontal` makes a scrolling row. The numbers come from the order, so they follow reordering. Set the preview format like a card's, with `solid-card-portrait`, -landscape, -square or `--solid-card-ratio` on the strip or an item.

```html
<ol class="solid-strip solid-card-landscape" aria-label="Slides">
  <li><button class="solid-thumb" aria-current="true">
    <img class="solid-thumb-preview" src="…" alt="">
    <span class="solid-thumb-title">Studio kick-off</span>
  </button></li>
</ol>
```
