# Row actions

`src/row-actions.css` · see it live in the [component guide](../examples/index.html#row-actions)

Give a row its own actions when people act on items in place, such as downloading or deleting a file. Inside a `solid-row-item`, place the row's link (`solid-row`), an optional `solid-row-action` button or link for one direct action, and a `solid-row-actions` menu scope with a `solid-row-action solid-menu-trigger` "more" button for the rest. Name each action after its item (for example, `"Download Annual report"` or `"More for Annual report"`).

```html
<li class="solid-row-item">
  <a class="solid-row" href="…">Annual report</a>
  <div class="solid-menu-scope solid-row-actions">
    <button type="button" class="solid-row-action solid-menu-trigger" popovertarget="report-actions"
            aria-label="More for Annual report">…icon…</button>
    <div class="solid-menu" id="report-actions" popover><ul role="list">…</ul></div>
  </div>
</li>
```

## Optional script behaviour (`js/row-actions.mjs`)

- **Context menu and long press.** Right click, the context menu key, or a long press on the row opens the row's menu on release without following the row's link; from the keyboard, focus moves to the first item.
- **Undo on delete.** Instead of asking for confirmation before deleting, call `removeWithUndo(item, { text, undo, timeout })`: the row becomes `"… deleted"` with a focused undo button. The returned promise resolves `true` if undone (restoring the row) or `false` after ten seconds by default (removing it; the timer pauses while hovered or focused). The app decides what deleting and restoring mean, such as writing or clearing a tombstone.
