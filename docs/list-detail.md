# List and detail

`src/list-detail.css` · see it live in the [component guide](../examples/index.html#list-detail)

## A list and its detail

Place the master section (`.solid-master`) and its detail sections (`.solid-detail`) directly inside `.solid-list-detail`. Give every detail a unique fragment ID and `tabindex="-1"`, and a plain return link back to its row.

- Each row links to its detail (`href="#ada"`), or to an element inside a longer detail (give that target `tabindex="-1"` so it scrolls into view and receives focus).
- Browser Back and Forward traverse the actual links. Apps with an existing hash router can use the visual classes and let their router own navigation.
- On a narrow container (measured by the component's own width, so a narrow embedded view also gets the phone layout on a wide screen), list and detail form a horizontal strip of two panes: swipe between them, or follow a row and the strip scrolls smoothly to its detail (instantly with `prefers-reduced-motion`).
- On a wide container they sit side by side, and each pane scrolls vertically on its own.

The layout is at most as tall as the viewport by default. Give it a height—for example as a flex item filling the app below its header, or by setting `--solid-list-detail-height`.

## `.solid-list-detail-page`

Inside `.solid-app-scroll` (see [App shell](app.md)), the app scrolls the list and, on a narrow layout, the strip. The detail sticks below the app header (`--solid-sticky-top`) and scrolls on its own when it is longer than the remaining height.

## Bars per pane

On a page, each pane can carry its own bars so toolbars never stack—not with each other, and not with a view shown inside the detail that has bars of its own:

- Put the list's search bar and application bar in `.solid-pane-end` at the end of `.solid-master`. The list fills the height below the header, so its bars sit at the bottom even when the list is short and match only the list's width.
- Start a `.solid-detail` with a row of text buttons (`solid-actions`) or a `solid-command-bar solid-app-bar` toolbar, which sticks to the top of the detail while it scrolls.
- A detail can also end with `.solid-pane-end`, for commands about what it shows, such as searching a long detail: a search bar opening directly above an application bar, as in the list. It stays at the bottom of the detail, however short the detail is. Keep its actions on the item (Back, Edit) at the top.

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

## Optional script behaviour

With the optional script (`js/list-detail.mjs`):

- Opening a detail keeps the list's scroll position in place, slides only the detail pane into view, manages focus on open and return, tracks the current row, and dispatches `solid-detail-change`.
- **Keyboard navigation.** When focus is on a `.solid-row[href]` in `.solid-master`, `ArrowDown`, `ArrowUp`, `Home` and `End` move focus between visible rows.
- **Local mode (`data-solid-list-local`).** Inside an embedded iframe or dialog where changing `location.hash` would scroll the outer page or conflict with the host's fragment, add `data-solid-list-local` to `.solid-list-detail`: details switch via `data-solid-current` instead of `:target`.
