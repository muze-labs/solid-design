# Dockable toolbar and scrolling command rows

[Try the invitation](../examples/index.html#context-tools) · [Copy its markup](../examples/parts/context-tools.html)

Select words in the last paragraph. Open Text, apply Bold, then Dock. Open Align. The same toolbar now occupies its slot after the editing pane. Float returns to the selection. Use the [simple floating toolbar](toolbar.md) for a single row that never docks.

## Markup

- Use a single `.solid-editor-frame` around the pane and its toolbar. Wrap the editable area in a scrolling `.solid-edit-pane`. Place a manual popover with `role="toolbar"`, an accessible name and `data-solid-context-tools` directly after the pane. Reference its ID from the editor with `data-solid-selection-bar`.
- Put group buttons and one `data-solid-dock` button in `.solid-tool-main`. Mark each group trigger with `data-solid-group-toggle`, `aria-expanded="false"` and `aria-controls`. Give the corresponding hidden `.solid-tool-group` an ID, group role and accessible name.
- Use `data-solid-apply` on commands that need the editor selection restored before the application handles the click. The application supplies commands and updates pressed states on `solid-selection`. The guide uses the browser’s legacy editing commands only for demonstration.
- Add `data-solid-scroll-row` to a flex row with a `.solid-command-track` between named `data-solid-previous` and `data-solid-next` buttons. This enhancement also works outside a toolbar. Keep commands in document order. Native scrolling, tap controls and mouse dragging all reach the far end.

## Placement and focus

Phone and tablet selection menus commonly use the space above selected text. Following SimplyEdit, the editor keeps extra scroll room below the document even with the tools closed. It belongs to the pane, outside editable and printed content. Set `--solid-editor-height` (default 17rem) and `--solid-tool-clearance` (default 10rem) on the frame. Allow enough clearance for the tallest dock and its popup.

The dock takes height from the scrolling pane inside the frame. It reduces the trailing space by the same amount, preserving the scroll limit. Keep one dock position across contexts. Replace the commands when the editing context changes, disable temporarily unavailable actions within the same context and return the space to the editor when there are no tools. Selection changes settle before scrolling. The primary row stays still as a group opens. When viewport room runs out the toolbar can use its inline slot without changing the user’s Dock preference.

Stack a decorative icon over a visible label. The default 3.75rem square target grows for longer labels. A dock fills the pane, but its popup starts at the first command and grows from the width of the primary commands to fit its contents. The open trigger shares the popup colour. A floating popup can shift sideways to stay on screen. Scroll arrows appear only when the commands need more room.

Selecting text opens the toolbar. Clearing the selection closes it, even when docked. Docking remembers the preferred location for next time. Ctrl+Space explicitly opens and focuses the tools at the selection or caret. In that case the toolbar stays available without selected text until dismissed or focus leaves the editor and toolbar.

Tab enters the toolbar. Left and Right move along a row, Home and End reach its limits. Down enters a group below and Up enters a group above. The opposite key or Escape returns to its trigger. Escape from the primary row returns to the editor. Clicking Dock or Float keeps the selection and focuses the first group. Use buttons here. Inputs with their own arrow keys need separate handling.

This example covers one text editor per toolbar. The host chooses applicable actions and owns document operations. Object selection, persistence and device-specific selection handles need [further trials](interaction-research.md).
