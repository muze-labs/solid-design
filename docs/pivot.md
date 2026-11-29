# Tabs

`src/pivot.css` · see it live in the [component guide](../examples/index.html#pivot)

Views of one subject side by side, switched by their headers or by swiping the content sideways. Headers are one or two lowercase words in large light type; the current one is in full colour.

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

Without the script the headers are links: the panel that is (or holds) the URL target shows, otherwise the first. The script turns them into tabs with arrow keys, swiping and a sliding transition.

## Switching panels with a view transition (set up by the script)

Switching panels with a view transition (set up by the script): the old panel slides away and the new one comes in from the side it lies on. The transition belongs to `<html>`, outside the theme element, so the motion values carry their defaults as fallbacks.
