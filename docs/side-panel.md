# Side panels

`src/side-panel.css` · see it live in the [component guide](../examples/index.html#side-panel)

## `.solid-sides`

Side panels beside the main content, such as an outline at the start and notes at the end. A panel is content, so it sits on the page background like the rest, set apart by a divider and its small uppercase title; the grey chrome stays with the application bar and menus. Buttons elsewhere open and close it, and its inner edge can be dragged to resize it.

```html
<div class="solid-sides">
  <aside class="solid-side solid-side-start" id="outline" aria-labelledby="outline-title">
    <header class="solid-side-header">
      <h2 class="solid-side-title" id="outline-title">outline</h2>
      <button class="solid-side-close" data-solid-side-close aria-label="Close outline">…x…</button>
    </header>
    <div class="solid-side-content">…</div>
    <div class="solid-side-handle" role="separator" tabindex="0"
         aria-orientation="vertical" aria-controls="outline" aria-label="Outline width"></div>
  </aside>
  <main class="solid-sides-main">…</main>
</div>

<button class="solid-command" data-solid-side-toggle aria-controls="outline"
        aria-expanded="true">outline</button>
```

A panel with the hidden attribute is closed. In a narrow layout (below 40rem) a panel lies over the content instead, at most 85% wide, slides in from its side and dims the content behind it; it cannot be resized there. `--solid-side-size` sets a panel's width.

## Narrow

A panel lies over the content, as wide as it can be up to 20rem, slides in from its side and dims the content behind it. Tapping the dimmed content closes it (with the script).
