# Cards

`src/cards.css` · see it live in the [component guide](../examples/index.html#cards)

Items shown by a preview, such as documents, slides or photos. Cards of different formats share a row at the same preview height, like a justified photo grid: each grows in proportion to its preview's aspect ratio, so rows fill the width without cropping a page or a slide. The last row keeps the natural height.

For a photo gallery with captions over the artwork and a justified final
row, use [media cards](media-cards.md).

Put the format on the list item: `solid-card-portrait` (a page, 1:√2), `solid-card-landscape` (16:9), `solid-card-square`, or `--solid-card-ratio` set to width divided by height (a number, such as 0.75). Rows aim for `--solid-card-height`.

```html
<ul class="solid-cards" aria-label="Recent documents">
  <li class="solid-card-portrait">
    <a class="solid-card" href="report.pdf">
      <img class="solid-card-preview" src="report.png" alt="">
      <span class="solid-card-title">Annual report</span>
      <span class="solid-card-note">PDF · 12 pages</span>
    </a>
  </li>
</ul>
```
