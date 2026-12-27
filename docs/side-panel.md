# Side panels

`src/side-panel.css` · see it live in the [component guide](../examples/index.html#side-panel)

## `.solid-sides`

A layout holding a `solid-sides-main` area and `solid-side` panels beside it: `solid-side-start` for ways through the content (such as an outline or thumbnails) and `solid-side-end` for details and notes. A panel is content, so it sits on the page background set apart by a divider and a small uppercase `solid-side-title`; grey chrome stays with the application bar and menus. Use `solid-side-links` for a list of navigation links inside a panel, with `aria-current` marking the current item.

```html
<div class="solid-sides">
  <aside class="solid-side solid-side-start" id="outline" aria-labelledby="outline-title">
    <header class="solid-side-header">
      <h2 class="solid-side-title" id="outline-title">outline</h2>
      <button type="button" class="solid-side-close" data-solid-side-close aria-label="Close outline">…x…</button>
    </header>
    <div class="solid-side-content">…</div>
    <div class="solid-side-handle" role="separator" tabindex="0"
         aria-orientation="vertical" aria-controls="outline" aria-label="Outline width"></div>
  </aside>
  <main class="solid-sides-main">…</main>
</div>

<button type="button" class="solid-command" data-solid-side-toggle aria-controls="outline"
        aria-expanded="true">outline</button>
```

`--solid-side-size` sets a panel's width, and the `hidden` attribute closes it.

## Opening, closing and resizing (`js/side-panel.mjs`)

- **Toggle buttons.** Any button with `data-solid-side-toggle` and `aria-controls` naming the panel toggles it, updates `aria-expanded` (showing the accent when used as a command), and fires `solid-side-toggle`.
- **Resizing.** Drag `.solid-side-handle`, or use Arrow Left and Right (Shift for larger steps), Home and End. Widths stay between `data-solid-side-min` and `data-solid-side-max` (in pixels; defaults are `160` and `60%` of the layout). Each new width fires `solid-side-resize` so the app can persist it.

## Narrow layouts

Below `40rem`, a panel lies over the content (at most `20rem` or `85%` wide), slides in from its side, dims the content behind it, and cannot be resized. With the script it starts closed, takes focus when opened, closes on Escape or a tap on the dimmed area, and returns focus to its toggle button. Widening the layout restores panels as they were.

For two panels that compete for room, a bottom pane and tap controls for resizing, see [Adaptive panes](workspace.md).
