# Adaptive panes and dividers

[Try the workshop](../examples/index.html#workspace) · [Copy its markup](../examples/parts/workspace.html)

Add `data-solid-workspace="23"` to [a side panel layout](side-panel.md). The number requests 23 rem for the central task. Use two direct side panels and one `.solid-sides-main`. Initialise with `SolidWorkbenchDesign.init()`. Without enhancement the example reads in document order.

A deliberately closed panel stays closed. If the panels no longer fit, the last one requested has priority. The other returns as space permits. Initial priority follows the last open panel in markup. At 40 rem or less a toggle opens one panel over the page. Escape, the close button and tapping the backdrop dismiss it. Following an outline link reveals its destination. Keep the toggles outside the area that becomes inert.

The `solid-side-toggle` event carries `open` and `folded`. A hidden panel with `folded` true is still wanted. Do not persist that transition as a user closing the panel. Keep the existing content mounted so its controls retain local input.

## Divider controls

Use a focusable separator labelled for the size it controls. Set `aria-controls` to the pane ID. For a bottom pane, give the main area `.solid-workspace-page` and put a `.solid-bottom-pane` after the article. Its horizontal separator changes height. Vertical separators change width. Set `--solid-side-size` on each pane for its starting size and `--solid-workspace-height` on the layout for its available height.

Drag or use the arrow keys in the direction of movement. Shift takes larger steps. Home and End select the limits. Supply a named group of `data-solid-size` buttons with values `smaller`, `larger` and `restore`. Repeated taps adjust size without dragging. Restore uses the starting size within the available space. The bubbling `solid-side-resize` event reports width or height in pixels. The host can remember that choice.

Point the chevrons in the direction the divider moves. On the right pane the left chevron widens it. In a bottom pane put the size group directly after the header, with Up, Restore and Down in that order. The group spans the right edge, outside the scrolling content. Allow room for all three targets and the handle at minimum height. Give each icon button a descriptive `aria-label` and matching `title`.
