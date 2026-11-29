# Reordering

`src/reorder.css` · see it live in the [component guide](../examples/index.html#reorder)

## Reordering a list, strip or grid

Reordering happens in a separate reorder mode so ordinary taps and swipes keep their usual meaning. Setting `data-solid-reordering` on the list (either from app code or via any button with `data-solid-reorder-toggle` and `aria-controls` naming the list, for example in an application bar) reveals each item's `solid-reorder-controls`: move buttons named after the item (`"Move Contacts up"`) and a `solid-drag-handle`.

```html
<ul class="solid-list" id="apps" data-solid-reorder aria-label="Pinned apps">
  <li class="solid-reorder-item">
    <a class="solid-row" href="…">Contacts</a>
    <div class="solid-reorder-controls">
      <button type="button" class="solid-row-action" data-solid-move="-1" aria-label="Move Contacts up">…</button>
      <button type="button" class="solid-row-action" data-solid-move="1" aria-label="Move Contacts down">…</button>
      <span class="solid-drag-handle" aria-hidden="true">…</span>
    </div>
  </li>
</ul>
```

## Optional script (`js/reorder.mjs`)

On a page without SimplyFlow, mark the list `data-solid-reorder` and give the move buttons `data-solid-move="-1"` and `data-solid-move="1"`. The script:

- Moves items on button press, keeps focus on the button, and disables move buttons at the ends.
- Supports dragging with mouse, pen or touch, draws an insertion marker, and cancels on Escape.
- Announces the new position to assistive technology and dispatches `solid-reorder` with `{ item, from, to }`.
- Leaves SimplyFlow drop targets to SimplyFlow.

## SimplyFlow drag and drop

In a SimplyFlow app, use SimplyFlow's own attributes (`data-simply-drop` and `data-simply-sort="vertical"` or `"horizontal"` on the list, `draggable="true"` and `data-simply-drag` on each item, and `data-simply-drag-handle` on `solid-drag-handle` for touch) and point the move buttons at the same app command.

This stylesheet draws SimplyFlow's insertion markers (`data-simply-drop-before` on the following item, `data-simply-drop-end` on the list) with the same accent line, and draws a dashed outline on a plain drop target (such as a folder) while something is dragged over it.
