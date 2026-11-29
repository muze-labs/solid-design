# Alerts

`src/alert.css` · see it live in the [component guide](../examples/index.html#alert)

## An alert

A message kept where the problem or the task is, for as long as it matters. A stripe and an icon in its colour (`--solid-error`, `--solid-warning` or `--solid-success`) mark the kind: `solid-alert-error`, `solid-alert-warning` or `solid-alert-success`. Without a modifier it is an information alert, which may hold [progress](progress.md) dots while work runs. Say what happened and what the reader can do, and keep their work; the icon and title carry the meaning without relying on colour alone.

```html
<div class="solid-alert solid-alert-error" role="alert">
  <svg class="ds-icon ds-icon-feather solid-alert-icon" aria-hidden="true">…</svg>
  <div class="solid-alert-body">
    <p class="solid-alert-title">Contacts not saved</p>
    <p class="solid-alert-text">Your pod could not be reached.</p>
  </div>
  <div class="solid-alert-actions">…buttons…</div>
</div>
```

Announce an alert that appears or changes: `role="alert"` for an error that needs attention now, `role="status"` otherwise, on an element that exists in the DOM before its content changes.

## Error summary

An error summary is an error alert marked `data-solid-error-summary`, with an empty `<ul class="solid-error-summary-list">`, placed at the top of a form marked `data-solid-validate`.

```html
<div class="solid-alert solid-alert-error" data-solid-error-summary hidden>
  <svg class="ds-icon ds-icon-feather solid-alert-icon" aria-hidden="true">…</svg>
  <div class="solid-alert-body">
    <p class="solid-alert-title">Check these fields</p>
    <ul class="solid-error-summary-list"></ul>
  </div>
</div>
```

With the optional script (`js/validate.mjs`), a failed save lists each invalid field as a link to it and moves focus to the summary; each field shows its message below it and clears it as soon as the field becomes valid. The browser's native checks (`required`, input types, `pattern`) supply the messages in the reader's language. Without the script, the browser shows its own validation messages.
