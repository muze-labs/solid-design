# Panels and dialogs

`src/panel.css` · see it live in the [component guide](../examples/index.html#panel)

## Panels and dialogs

Keep persistent panel headings and dismissal on the page surface and controls on the second tone (`--solid-chrome`). Use a modal `<dialog class="solid-form-dialog">` for a decision that must finish before the task continues.

A dialog uses the page surface throughout, for header and body alike. It slides in decelerating and leaves accelerating, as all motion here does. On a phone a short dialog spans the top of the screen.

Open dialogs declaratively with HTML `commandfor` / `command="show-modal"`, or call `showModal()` for browsers without declarative dialog commands. Close with a `<form method="dialog">` button and native Escape handling.

## App-frame dialogs (`solid-frame-dialog`)

Build rich dialogs (edit forms, pickers, preferences) from the [App shell](app.md) frame: add `solid-frame-dialog` to `<dialog class="solid-form-dialog">` and put `.solid-app` inside it, with the close button in `.solid-app-corner`, the header and smaller title in `.solid-app-header`, and commands in bars at the bottom. A list dialog (such as a picker) has a fixed height and fills a phone screen; add `solid-app-fit` to a short dialog's `.solid-app` so it fits its content. Add `solid-dialog-wide` for wider split-pane dialogs (such as Preferences, up to `56rem` wide and `44rem` tall on desktop, still filling the screen on phones).

## Background scrolling

While a dialog is modal, the page behind it does not scroll, including when the wheel is used over a non-scrolling dialog. The scrollbar's space stays so the page does not shift. An app (`solid-app` on `<body>`) is left alone because it scrolls in its own container, and toggling `overflow` on the root would make Firefox rebuild the scroll container and momentarily lose scroll position.

## Optional script behaviour (`js/dialog.mjs`)

- **Animated close in every browser.** Plays the leaving transition (`data-solid-closing`) before closing the dialog, preserving return values from Escape and `method="dialog"` forms while keeping the dialog modal until gone. Call `closeDialog(dialog, value)` from script for a promise that settles once closed. A `cancel` listener that calls `preventDefault()` (for example to guard unsaved changes) keeps control. Without the script, only browsers supporting CSS `overlay` animate closing; others close immediately.
- **Dialog from a dialog.** Opening a `solid-form-dialog` from another one replaces it visually like navigating to a new page: the lower dialog leaves (`data-solid-covered`) and returns as soon as the upper one starts to close, restoring focus to the button that opened it. The upper dialog (`data-solid-stacked`) adds no second backdrop so the page stays dimmed once. [Toasts](toast.md) appear inside the active dialog. Without the script, dialogs stack normally with separate backdrops.
