# Toasts

`src/toast.css` · see it live in the [component guide](../examples/index.html#toast)

A short notice at the top of the screen, styled as a quiet card with an accent stripe. It sits at the top right below the app corner (`--solid-toast-top`, default `4rem`), and `--solid-toast-available-width` keeps room free beside it (for example, for a floating button).

Use toasts sparingly for confirmations the reader can safely miss. Keep errors and anything that requires action in the page itself (see [Alerts](alert.md)).

## Optional script API (`js/toast.mjs`)

Show a toast with `notify(text, { title })` (or `SolidWorkbenchDesign.notify` from the classic script):

- Replaces any currently visible toast.
- Stays ten seconds (pausing while pointed at or focused), includes a dismiss button, and is announced politely via a live region (`solid-sr-only` hides its announcement visually and is available for other screen-reader-only text).
- While a modal `<dialog>` is open, appears inside that dialog so it stays above the backdrop.
