# Reordering

`src/reorder.css` · see it live in the [component guide](../examples/index.html#reorder)

## Reordering a list, strip or grid

In reorder mode (`data-solid-reordering` on the list, set by the app or by any [`data-solid-reorder-toggle`] button, for example in a toolbar), each item shows its move buttons and a drag handle; otherwise taps and swipes work as usual.

In a SimplyFlow app, dragging is SimplyFlow's (see below) and the move buttons call the app's commands. On a page without it, the optional script moves items, draws the insertion marker and announces the new position.

```html
<ul class="solid-list" id="apps" data-solid-reorder aria-label="Pinned apps">
  <li class="solid-reorder-item">
    <a class="solid-row" href="…">Contacts</a>
    <div class="solid-reorder-controls">
      <button class="solid-row-action" data-solid-move="-1" aria-label="Move Contacts up">…</button>
      <button class="solid-row-action" data-solid-move="1" aria-label="Move Contacts down">…</button>
      <span class="solid-drag-handle" aria-hidden="true">…</span>
    </div>
  </li>
</ul>
```

## SimplyFlow drag and drop

A sorting drop target (`data-simply-drop` with `data-simply-sort`) marks where a drop will land: `data-simply-drop-before` on the item that will follow it, or `data-simply-drop-end` on the list itself. Both show the same insertion line. A plain drop target, such as a folder, shows a dashed outline while something is dragged over it.
