# Floating toolbar

`src/toolbar.css` · see it live in the [component guide](../examples/index.html#toolbar)

## `.solid-floating-bar`

A floating toolbar for commands on a selection, such as text formatting. It is a popover (popover="manual") in the application bar's chrome, holding `solid-command` buttons. The optional script shows it below the selection, or above when there is no room, inside the visible part of the screen and above a phone keyboard; below, because phones show their own selection tools above a selection. An accent edge and a small arrow on the side facing the selection point at it: at its middle, or for a selection over several lines at its end. Place it right after the content it acts on, so Tab reaches it from there.

```html
<div contenteditable data-solid-selection-bar="format-bar">…</div>
<div class="solid-floating-bar" id="format-bar" popover="manual"
     role="toolbar" aria-label="Format text">
  <button class="solid-command" aria-pressed="false">…icon…bold</button>
</div>
```
