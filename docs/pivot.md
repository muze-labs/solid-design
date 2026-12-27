# Tabs

This page describes the Metro defaults. See [switching designs](design-languages.md) and [Tokamak conventions](tokamak.md) for the alternative presentation.

`src/pivot.css` · see it live in the [component guide](../examples/index.html#pivot)

Views of one subject side by side, switched by their headers or by swiping the content sideways. Headers are one or two lowercase words in large light type; the current one is in full colour. Keep content that pans sideways, such as a map, out of tabs.

Header type follows the pivot's own width (`clamp(1.25rem, 6.5cqi, 2.5rem)`, the pivot is a size container), not the screen's, so a pivot in a list pane beside its detail sizes like one on a phone.

```html
<div class="solid-pivot">
  <nav class="solid-pivot-headers" aria-label="Settings">
    <a class="solid-pivot-header" href="#settings-general">general</a>
    <a class="solid-pivot-header" href="#settings-sync">sync</a>
  </nav>
  <section class="solid-pivot-panel" id="settings-general">…</section>
  <section class="solid-pivot-panel" id="settings-sync">…</section>
</div>
```

Without the script, the headers are plain links: the panel that is, or contains, the URL `:target` shows, otherwise the first panel shows.

## Optional script behaviour

With the optional script (`js/pivot.mjs`):

- Headers become ARIA tabs with a single Tab stop, Arrow Left/Right, Home and End.
- Sideways swiping on the content switches tabs, and panels slide with a view transition unless `prefers-reduced-motion` is set. (The transition belongs to `<html>`, outside the theme element, so motion values carry defaults as fallbacks.)
- Switching replaces the URL fragment instead of pushing history, so Back leaves the page.
- A panel takes focus itself only when it contains no focusable elements.
- **Local mode (`data-solid-pivot-local`).** When a pivot lives inside a [list-detail](list-detail.md) sidebar (such as Preferences' `system` / `applications` tabs) or inside an embedded iframe, add `data-solid-pivot-local` so panels switch via `hidden` without overwriting the page's fragment. Dispatches `solid-pivot-change` and listens for `solid-pivot-select` (`{ detail: { id } }` or `{ detail: { index } }`). Without the script, `:target` still works.
