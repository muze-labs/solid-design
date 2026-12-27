# Media cards

[Try the gallery](../examples/index.html#media-cards) · [Markup](../examples/parts/media-cards.html) · [Styles](../src/media-cards.css)

For a [compact build](css-bundles.md), load `core.css` followed by `media.css`.

Use a gallery when people recognise a photo, video or album by its artwork.
Use the [media list](media-list.md) to compare details and change the order.
Use [regular cards](cards.md) to keep labels outside document previews.

## Justified rows

Add `solid-media-cards` to a `solid-cards` list and `solid-media-card` to
each link. Supply the width divided by the height on each list item with
`--solid-card-ratio`, or use the existing square, landscape or portrait
classes. Use the actual image ratio to show the entire image. For a deliberate
crop, set the desired ratio and use `object-position` to keep the subject
in view.

The browser groups cards using `--solid-card-height` as a target. Each row
divides the available width after gaps in proportion to the ratios. All
pictures in a row have the same height, and every row fills both edges.
This includes the last row, so a lone portrait can become quite large.
The list keeps its reading order and requires no script or image measurements.

## Captions

Put the title and short details together in `solid-card-overlay`. The text
stays at the bottom, visible to touch and keyboard users. As a title wraps,
the gradient starts higher. A gradual fade reaches 60% black at the first
line and deepens towards the bottom. High contrast mode gives the text
an opaque backing. The same layout also works without a caption if the
link has an accessible name.

Make the whole card one link. In this example it opens the artwork.
Use descriptive alternative text when the picture adds information
beyond the caption. See [photograph credits](../examples/images/gallery/README.md).
