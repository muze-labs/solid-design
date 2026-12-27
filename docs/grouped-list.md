# Grouped list

This page describes the Metro defaults. See [switching designs](design-languages.md) and [Tokamak conventions](tokamak.md) for the alternative presentation.

`src/grouped-list.css` · see it live in the [component guide](../examples/index.html#grouped-list)

Lead with the item name in large light type (`solid-row`), with an optional secondary detail (`solid-row-note`) when it helps distinguish similar items. Group headings (`solid-group-title`) display in the accent colour and in lowercase.

## Collapsible groups

Make a group a `<details class="solid-group" open>` with its heading (`solid-group-title`) and count (`solid-group-count`) in the `<summary>`, and the list inside. It opens and closes without a script, and keyboard and screen readers understand it natively.

```html
<details class="solid-group" open>
  <summary><h2 class="solid-group-title">events</h2><span class="solid-group-count">6</span></summary>
  <ul class="solid-list">…</ul>
</details>
```

## Row icons

A row can lead with a `solid-row-icon` for its kind, such as a folder or file type, where people scan by kind: the icon spans the name and the note.

```html
<a class="solid-row" href="…">
  <svg class="ds-icon ds-icon-feather solid-row-icon" aria-hidden="true">…</svg>
  Opening plan.md
  <span class="solid-row-note">Markdown · 2 KB</span>
</a>
```

## Row pictures

A row can lead with a picture instead, such as a person's photo (`solid-row-picture`): square, as tiles are, spanning the name and the note. Where there is no photo, put initials in `data-initials` (kept out of the row's text so search does not match them) on grey, since a picture is not a button. `solid-row-picture-plain` is a second grey for things that are not people, such as organisations. Colours someone chose in their profile go on their initials with `--solid-picture-background` and `--solid-picture-text`, as on the [record head](record-head.md).

The picture lines up with the list's edge, so in a letter list pictures stand in one column with the initial tiles: the same size, with the same `0.625rem` gap throughout.

```html
<a class="solid-row" href="…">
  <img class="solid-row-picture" src="…" alt="">Ada de Vries
  <span class="solid-row-note">Studio Noord</span>
</a>
<a class="solid-row" href="…">
  <span class="solid-row-picture" data-initials="BV" aria-hidden="true"></span>Bea van Dijk
  <span class="solid-row-note">Studio Noord</span>
</a>
```

## Optional filtering

Mark a list container with `data-solid-filter` to enable live filtering with the optional script (`js/filter.mjs`):

- Put the search input inside a hidden `data-solid-search` label (or in a `solid-search-bar` opened by a `data-solid-search-toggle` command).
- Mark each group with `data-solid-group` and supply a `data-solid-results` live status element for announced counts.
- Add a `data-solid-empty` [empty state](empty.md) for when a search finds nothing.

Filtering matches row text including secondary notes, opens closed `<details class="solid-group">` elements while matches exist (and restores them when cleared), and opens a closed group if a row inside it is targeted. For merged collections, it also listens to checkboxes with `data-solid-collection` (see [Collections](collections.md)); dispatch a `solid-filter` event on the list after updating items or checkboxes from script.
