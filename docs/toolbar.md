# Floating toolbar

`src/toolbar.css` · see it live in the [component guide](../examples/index.html#toolbar)

A floating toolbar (`solid-floating-bar`, a `popover="manual"` with `role="toolbar"`) holds commands for a selection, such as text formatting, in the application bar's chrome. Its `solid-command` buttons show a short lowercase label below their icon and reflect active state with `aria-pressed`.

```html
<div contenteditable data-solid-selection-bar="format-bar">…</div>
<div class="solid-floating-bar" id="format-bar" popover="manual"
     role="toolbar" aria-label="Format text">
  <button type="button" class="solid-command" aria-pressed="false">…icon…bold</button>
</div>
```

Place the toolbar immediately after the editable element so Tab reaches it next.

## Optional script behaviour (`js/selection-bar.mjs`)

- Name the toolbar's ID on the editable element with `data-solid-selection-bar`. The script shows the toolbar while text is selected and focus is in the text or the toolbar.
- Appears below the selection by default (because phones show their own selection tools above a selection), flipping above near the bottom of the screen, always staying within the viewport and above a phone keyboard.
- An accent edge and small arrow point at the selection (its middle, or its end for multi-line selections where the cursor usually sits).
- Pressing buttons preserves the text selection; Arrow keys move between commands; Escape returns focus to the text.
- Fires `solid-selection` when the selection changes so the app can update `aria-pressed` states; the app implements what each command does.
- For non-selection positioning, call `placeFloatingBar(bar, rect, { below, above })` (`below` and `above` are optional x coordinates for the arrow, defaulting to the middle of `rect`).

For grouped tools with a dock and extra scroll room below selected text, see [Dockable toolbar](context-tools.md).
