# Command bar

This page describes the Metro defaults. See [switching designs](design-languages.md) and [Tokamak conventions](tokamak.md) for the alternative presentation.

`src/command-bar.css` · see it live in the [component guide](../examples/index.html#command-bar)

An application bar on flat grey chrome holding the most frequent actions for the current view. Aim for two or three commands on a phone and no more than four; put occasional actions in a [menu](menu.md) behind `more` at the end of the bar. Command labels display in lowercase.

```html
<nav class="solid-command-bar solid-app-bar" aria-label="Files">
  <a class="solid-command" aria-disabled="true">
    <svg class="ds-icon ds-icon-feather solid-command-icon" aria-hidden="true"><use href="/assets/feather-icons.svg#arrow-up"></use></svg>up
  </a>
  <button type="button" class="solid-command">
    <svg class="ds-icon ds-icon-feather solid-command-icon" aria-hidden="true"><use href="/assets/feather-icons.svg#folder-plus"></use></svg>new folder
  </button>
  <button type="button" class="solid-command" aria-pressed="true">
    <svg class="ds-icon ds-icon-feather solid-command-icon" aria-hidden="true"><use href="/assets/feather-icons.svg#sidebar"></use></svg>outline
  </button>
  <div class="solid-menu-scope">
    <button type="button" class="solid-command solid-menu-trigger" popovertarget="more">more</button>
    <nav class="solid-menu" id="more" popover aria-label="More">…</nav>
  </div>
</nav>
```

## Layout and states

- **Icons above labels.** Add `solid-app-bar` (see [App shell](app.md)) or set `--solid-command-flow: column` to stack a `solid-command-icon` Feather icon above its label.
- **More menu.** A `solid-menu-scope` child is pushed to the end of the bar (`margin-inline-start: auto`) and opens upwards when at the bottom of the screen.
- **Active and on states.** `aria-current="page"`, `aria-pressed="true"` and `aria-expanded="true"` mark the command in the accent colour with a bottom bar.
- **Unavailable commands.** Keep a command that does not apply (such as `up` in the top folder) in its place, dimmed with `disabled` (on a button) or `aria-disabled="true"` (on a link).

## Search command

Keep search out of the way until wanted, the same in every app: give the search bar an `id` and add a `search` command with `data-solid-search-toggle`, `aria-controls` naming the bar, and `aria-expanded="false"`. With the optional script (`js/filter.mjs`), the command opens the bar and moves focus into the field; activating it again, or pressing Escape in the field, closes the bar and clears the search.
