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

## The header in the list pane

On a page, the app header can head the list instead of the whole page: put `.solid-app-header` first in `.solid-master`. The detail then starts at the top of the screen and takes its full height, beside the corner. Use this where a detail shows contents that need the room, such as a file in Files.

- Beside the list, the header spans the list pane only; on a narrow layout it scrolls sideways with the list, so a detail has no header above it.
- The header still sticks while the list scrolls, and its context line scrolls away. What sticks inside the list stays below it.
- An empty detail (`solid-detail-empty`) starts below the corner.

```html
<div class="solid-app-scroll">
  <div class="solid-list-detail solid-list-detail-page">
    <section class="solid-master">
      <header class="solid-app-header">
        <p class="solid-context">studio</p>
        <h1 class="solid-title">documents</h1>
      </header>
      …rows…
      <div class="solid-pane-end">…bars…</div>
    </section>
    <article class="solid-detail" id="…">…</article>
  </div>
</div>
```

## A detail's head

`.solid-detail-head` puts what a detail is and what you can do with it in as little height as possible, in the order of a page title (as in the [app header](app.md)): a small line, the title, then the views.

1. **The context line** (`solid-detail-context`), such as who can open it. With the header in the list pane it sits at the top, level with the corner's account name, so it reads with the account and the place in the list's header as part of the system around the app.
2. **The title**, a heading, as plain text: it leads, so the views below are three quarters its size (`--solid-detail-title-size`) at any width. A long title ends in an ellipsis; put the whole of it in its `title` too.
3. **Views** of what it shows, as pivot headers (`solid-pivot-headers`), if there are several.
4. **The actions** (`solid-actions`), at the end of the views' line. Without views they share the title's line, and the context line takes the corner's height so they stay below it.

What shares the corner's height keeps clear of it (`--solid-corner-inline-size`, see [App shell](app.md#corner-solid-app-corner)). On a phone, a corner with the account name is too wide to have anything beside it, so the head starts below it. Keep the reading and focus order as listed.

Start the actions with a return link to the row, `solid-detail-back`. Beside the list, the list itself is the way back, so the link shows only once it has keyboard focus. On a narrow layout it always shows.

**Actions that don't fit fold** into their More menu, which then shows as a row's ⋮ button (see [Row actions](row-actions.md)) and lists them all. Mark the More button `solid-fold-trigger`, with a `more-vertical` icon and the word "More" (still its name when only the icon shows), and repeat the folding actions first in its menu as `solid-fold-item`s, which show only while folded. The optional script folds them when they would wrap below their line, or when the views or title beside them would be cut off; without it they wrap.

```html
<article class="solid-detail" id="item-3" tabindex="-1" aria-labelledby="name-item-3">
  <header class="solid-detail-head">
    <p class="solid-detail-context">shared with Julia Hendriks</p>
    <h2 class="solid-section-title" id="name-item-3" title="Opening plan.md">Opening plan.md</h2>
    <nav class="solid-pivot-headers" aria-label="Show as">…headers…</nav>
    <div class="solid-actions">
      <a class="solid-button solid-detail-back" href="#row-item-3">Back to files</a>
      <a class="solid-button solid-button-primary" href="…">Open</a>
      <a class="solid-button" href="…" download>Download</a>
      <div class="solid-menu-scope">
        <button type="button" class="solid-button solid-menu-trigger solid-fold-trigger" popovertarget="item-3-more">
          <svg class="ds-icon ds-icon-feather" aria-hidden="true"><use href="/assets/feather-icons.svg#more-vertical"></use></svg><span>More</span>
        </button>
        <div class="solid-menu" id="item-3-more" popover><ul role="list">
          <li class="solid-fold-item"><a class="solid-menu-item" href="#row-item-3">back to files</a></li>
          <li class="solid-fold-item"><a class="solid-menu-item" href="…">open</a></li>
          <li class="solid-fold-item"><a class="solid-menu-item" href="…" download>download</a></li>
          …the rest…
        </ul></div>
      </div>
    </div>
  </header>
  …contents…
</article>
```

While contents inside the detail scroll away from their top, such as a text or a document's pages, the optional script sets `data-solid-scrolled` on the detail, and the context line scrolls away, as the app header's does. A detail that scrolls as a whole takes its head along instead. A view in a frame from another app does not tell its host how far it has scrolled, so its context line stays.

A view that fills the detail, such as an embedded app, spans the pane, its toolbars included: it keeps its own margins, so the pane adds none.

## Optional script behaviour

With the optional script (`js/list-detail.mjs`):

- Opening a detail keeps the list's scroll position in place, slides only the detail pane into view, manages focus on open and return, tracks the current row, and dispatches `solid-detail-change`.
- Marks a detail `data-solid-scrolled` while contents inside it are scrolled away from their top, and folds a detail head's actions (`data-solid-folded`) when they don't fit (see [A detail's head](#a-details-head)).
- **Keyboard navigation.** When focus is on a `.solid-row[href]` in `.solid-master`, `ArrowDown`, `ArrowUp`, `Home` and `End` move focus between visible rows.
- **Local mode (`data-solid-list-local`).** Inside an embedded iframe or dialog where changing `location.hash` would scroll the outer page or conflict with the host's fragment, add `data-solid-list-local` to `.solid-list-detail`: details switch via `data-solid-current` instead of `:target`.
