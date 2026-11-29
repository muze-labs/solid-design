# Embedded view

`src/view.css` · see it live in the [component guide](../examples/index.html#view)

Another app or viewer shown in a `solid-view-frame` iframe inside this one, such as a document preview or an app opened from the launcher. Give the `solid-view` container a height (or let a flex or grid parent stretch it); the frame fills it.

`data-solid-view` holds its state (`loading`, `ready`, `failed` or `blocked`). Without a state, the frame simply shows.

```html
<div class="solid-view" data-solid-view="loading">
  <iframe class="solid-view-frame" title="Opening plan.md" src="…"></iframe>
  <div class="solid-view-loading">
    <div class="solid-progress" aria-hidden="true">…five solid-progress-dot…</div>
    <p class="solid-status">loading opening plan…</p>
  </div>
  <div class="solid-alert solid-alert-error solid-view-failed">…</div>
</div>
```

## States

- **Loading (`loading`):** the frame is hidden and `.solid-view-loading` shows running progress dots along the top with a short status.
- **Ready (`ready`):** the frame fades in.
- **Failed (`failed`):** a `solid-alert solid-alert-error solid-view-failed` replaces the frame. Say what failed and offer both **try again** and another way to reach the content (such as opening it in its own app or downloading it).
- **Blocked (`blocked`):** when the reader may not see the content, show a `solid-alert solid-alert-warning solid-view-blocked` alert instead. Say that it is not shared with them, where it is and who keeps it, and offer what they can do (such as copying the address to ask for access). Blocked is not a failure, so omit try again.

```html
<div class="solid-alert solid-alert-warning solid-view-blocked">
  <svg class="ds-icon ds-icon-feather solid-alert-icon" aria-hidden="true"><use href="/assets/feather-icons.svg#lock"></use></svg>
  <div class="solid-alert-body">
    <p class="solid-alert-title">Offer.pdf is not shared with you</p>
    <p class="solid-alert-text">It is in Clients, in the atelier zuid storage of Julia Hendriks. Ask Julia for access.</p>
  </div>
  <div class="solid-alert-actions"><button type="button" class="solid-button">Copy address</button></div>
</div>
```

## Embedded mode

An app shown inside a `solid-view` runs with `solid-embedded` on its `<html>` or `.solid-app` frame (see [App shell](app.md#embedded-mode)): its corner is hidden and its header stays only for assistive technology, while its application bar remains.

## Optional script behaviour (`js/view.mjs`)

Changing the iframe's `src` sets `loading`, and load sets `ready` (add `data-solid-view-confirm` when the host confirms readiness itself, for example after a handshake). The host sets `failed` (e.g. on timeout) or `blocked`. Each state change is announced, the hidden frame is made `inert`, and focus that would vanish moves to the view.
