# List and detail

`src/list-detail.css` · see it live in the [component guide](../examples/index.html#list-detail)

## A list and its detail

On a narrow layout they form a horizontal strip of two panes: swipe between them, or follow a row's link and the strip scrolls to its detail. On a wide layout they sit side by side. Either way each pane scrolls vertically on its own.

The layout is at most as tall as the viewport. Give it a height (for example as a flex item filling the app below its header) to make it fill exactly that space. Its own container query cannot restyle it, so the strip settings stay on in the wide layout, where the panes fit and nothing scrolls.

## `.solid-list-detail-page`

Inside `.solid-app-scroll` the app scrolls the list and, on a narrow layout, the strip. The detail sticks below the app header and scrolls on its own when it is longer than the space left.

## Bars per pane

On a page, the list can keep its bars (application bar, search) at its own end, in `.solid-pane-end`, and a detail its toolbar at its start. Each bar is only as wide as its pane and goes where the pane goes, so bars never stack: not with each other, and not with a view shown inside the detail that has bars of its own. A detail can start with a row of buttons (`solid-actions`) instead of a toolbar; it stays at the top in the same way.

```html
<section class="solid-master">
  …rows…
  <div class="solid-pane-end">
    <div class="solid-search-bar" …>…</div>
    <nav class="solid-command-bar solid-app-bar">…</nav>
  </div>
</section>
<article class="solid-detail" id="…">
  <nav class="solid-command-bar solid-app-bar" aria-label="…">…</nav>
  …
</article>
```

The list fills the height below the header, so its bars sit at the bottom even when it is short, and stay there while it scrolls. The detail's toolbar stays at its top while the detail scrolls.
