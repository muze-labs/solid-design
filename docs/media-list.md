# Media list

[Try the shortlist](../examples/index.html#media-list) · [Markup](../examples/parts/media-list.html) · [Styles](../src/media-list.css) · [Example behaviour](../examples/planning-lists.mjs)

For a [compact build](css-bundles.md), load `core.css` followed by `media.css`.

Choose a list when people compare titles, creators, durations and order.
For browsing by artwork, use [media cards](media-cards.md). A
[thumbnail strip](strip.md) works well beside a larger preview.

The poster and title share a disclosure that reveals the synopsis. Keep
the duration visible when space gets tight by moving it under the creator.
Use empty alt text for redundant artwork. Describe any information conveyed
only by the image. Keep the More menu outside the disclosure.

Choose Move from More to pick a position. The grip supports touch, and native dragging
can also transfer a title to the [Kanban board](kanban.md). An expanded
synopsis travels with its row. In a player, keep the current item by its
stable identity when the order changes.

The example is a viewing shortlist with fictional films. It uses
`planningList(root)` from the example module and the built SimplyFlow App
module. The UI kit includes the styles. Reloading resets the order.
