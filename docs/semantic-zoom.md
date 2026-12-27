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

The examples use fully loaded, stable section lists. The calendar counts list items in the direct unordered list of each section. For a virtualised collection, supply the index and counts independently of the visible rows before adopting this pattern. The control keeps history in memory while mounted. It does not update the URL or browser history.

The existing [alphabet index](jump-index.md) remains available for comparison. People and Bookmarks still use it.
