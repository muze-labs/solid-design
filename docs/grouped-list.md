# Grouped list

`src/grouped-list.css` · see it live in the [component guide](../examples/index.html#grouped-list)

## A group that opens and closes

A `<details>` with its heading in the summary, and how many it holds after it. Open by default; it closes without a script, and the keyboard and screen readers know it.

```html
<details class="solid-group" open>
  <summary><h2 class="solid-group-title">events</h2><span class="solid-group-count">6</span></summary>
  <ul class="solid-list">…</ul>
</details>
```

With the filter script, a search opens the groups it finds something in, and closes them again when it is cleared.

## `.solid-row:has(> .solid-row-icon)`

A row can lead with an icon for its kind, such as a folder or a file type, where people scan by kind: the icon spans the name and the note.

```html
<a class="solid-row" href="…"><svg class="ds-icon ds-icon-feather solid-row-icon"
  aria-hidden="true">…</svg>Opening plan.md<span class="solid-row-note">Markdown · 2 KB</span></a>
```

## A row can lead with a picture instead, such as a person's photo

A row can lead with a picture instead, such as a person's photo: square, as tiles are. Where there is none, give initials (`data-initials`, kept out of the row's text so search does not find them) on grey: these are not buttons. `solid-row-picture-plain` is a second grey, for things that are not people, such as organisations. Colours someone chose in their profile go on their initials with `--solid-picture-background` and `--solid-picture-text`, as on the [record head](record-head.md).

The picture lines up with the list's edge, so in a letter list the pictures stand in one column with the initial tiles, the same size, with the same gap between all of them: 0.625rem, a little more than between the tiles of the index, as rows carry two lines of text.

```html
<a class="solid-row" href="…"><img class="solid-row-picture" src="…" alt="">Ada de Vries
  <span class="solid-row-note">Studio Noord</span></a>
<a class="solid-row" href="…"><span class="solid-row-picture" data-initials="BV"
  aria-hidden="true"></span>Bea van Dijk<span class="solid-row-note">…</span></a>
```
