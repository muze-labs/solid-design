# Alerts

`src/alert.css` · see it live in the [component guide](../examples/index.html#alert)

## An alert

A message kept where the problem or the task is, for as long as it matters. A stripe and an icon in its colour mark the kind: an error, a warning (such as working offline), a success, or information, which may hold progress dots while work runs. The title says the same without colour.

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

Announce an alert that appears or changes: `role="alert"` for an error that needs attention now, `role="status"` otherwise, on an element that exists before its content changes.

## An error summary

An error alert at the top of a form, listing the fields that need attention as links to them. The optional script fills it after a failed save and moves focus to it.
