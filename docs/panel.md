# Panels and dialogs

`src/panel.css` · see it live in the [component guide](../examples/index.html#panel)

## A dialog uses the page surface throughout, for header and body alike

A dialog uses the page surface throughout, for header and body alike. It slides in decelerating and leaves accelerating, as all motion here does. The optional script plays the leaving transition (`data-solid-closing`) before it closes the dialog. Without it, browsers that can keep a closing dialog in the top layer (overlay) animate it in CSS; others close it at once.

## A dialog built from the app frame (solid-app)

A dialog built from the app frame (`solid-app`): the page header with a smaller title, the close button in the corner and commands in bars at the bottom. A list dialog has a fixed height; add `solid-app-fit` to the frame of a short one.

## While a dialog is modal

While a dialog is modal, the page behind it does not scroll, also when the wheel is used over a dialog with nothing to scroll. The scrollbar's space stays, so the page does not shift. An app (`solid-app` on `<body>`) is left alone: it scrolls in its own area, so there is no page to stop, and changing the root's overflow would turn `<body>` into a scroll container, which Firefox rebuilds, losing the app's scroll position for a moment.

## A dialog opened from another one takes its place, like a new page

A dialog opened from another one takes its place, like a new page: with the script, the one below leaves as if closing (`data-solid-covered`) and returns when the new one starts to close. The page stays dimmed once: the new dialog (`data-solid-stacked`) adds no backdrop of its own.

## Keep a closing dialog rendered

Keep a closing dialog rendered, and in the top layer, while it fades out. Without overlay support it would leave the top layer at once and show in the page during the fade, so those browsers close it without one.
