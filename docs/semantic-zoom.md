# Semantic zoom

[Try the three examples](../examples/index.html#semantic-zoom) in Metro and Tokamak. Semantic zoom lets someone move between the detail and the structure of the same collection. Use it when people can name a destination more easily than they can estimate its position.

## Behaviour

The heading tracks the group at the top as you scroll. Choose it to open the index over the list. The current group is marked. Choose a destination to jump, or dismiss the index without moving the list. Back returns to the row or paragraph at the previous position. Each instance has its own history. Ordinary scrolling and opening an index leave that history alone.

- **Alphabet** keeps every letter in a fixed position, including letters without entries. Use a sequence appropriate to the language of the collection.
- **Calendar** shows months for one year. Select the year to see all available years. Arrows step between years with entries. Bars compare item counts with the busiest month in the collection.
- **Outline** follows the document order and shows section names under their part headings.

Tab to the heading and use Enter or Space. Use the arrow keys, Home and End inside an index. Escape returns from years to months, then closes the index. A tap outside cancels. No gesture or dragging is required.

## Markup and scope

Load the design bundle and call `SolidWorkbenchDesign.init()`. See the [minimal markup for all three structures](../examples/parts/semantic-zoom.html) and the [full specimens](../examples/parts/semantic-zoom.demo.html). With no script the headings and their contents remain readable in order.

Each `.solid-semantic-zoom` contains one focusable, labelled `.solid-zoom-list`. Its direct children are sections with `data-zoom-key`. Start each with a heading whose text identifies the destination. Use unique keys within each parent.

| Attribute or property | Purpose |
| --- | --- |
| `data-zoom-label` | Accessible name and instruction for the index. |
| `data-zoom-keys` | Space-separated labels for a fixed grid. Omit for a document outline. |
| `data-zoom-parent` | On a section, a part title for outlines or a year for calendars. Supply years newest first. |
| `--solid-zoom-columns` | Grid column count, six by default. Use three for months. |
| `--solid-zoom-height` | Height of the scrolling area and upper bound for the index. |

## Lists in apps

Use `solid-zoom-page` on a zoom component inside `.solid-app-scroll` to share the app’s scroll area. Its heading sticks under the app title. [People](../examples/contacts.html), the [contact picker](../examples/index.html#panel) and the Saved and Tags tabs in [Bookmarks](../examples/bookmarks.html) use this layout. A compact specimen can keep its own scrolling area.

The component follows changes to the sections and their visibility. Put `data-solid-group` on each section when using collection filters. Hidden groups drop out of the available destinations. A fixed grid keeps their positions dimmed. Empty results hide the control. Keep empty states outside the zoom component. Changing the search or collection selection resets jumps and brings the first result into view. History entries also expire when their rows disappear.

The calendar counts visible list items. An unloaded collection can supply a placeholder list item with `data-zoom-count` and `data-solid-in` so filters and activity bars work before its content arrives. On a jump, the component dispatches the bubbling event `solid-zoom-jump` with `detail.group` before scrolling. Bookmarks loads that month first. A group without a year whose key falls outside the month sequence appears below the grid, so undated saves remain reachable.

## Migration

Replace `solid-letter-list` and its separate links with the Semantic Zoom wrapper and labelled list above. Put the key on each section and keep the heading as its first child. Drop the dedicated index command. The new control generates destinations from the list and keeps navigation local to it. Old guide links to `#jump-index` redirect here. The feed reader still selects a single month of content at a time.
