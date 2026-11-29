# Embedded view

`src/view.css` · see it live in the [component guide](../examples/index.html#view)

## An embedded view

Another app or viewer shown in a frame inside this one, such as a document preview or an app opened from the launcher. While it loads, progress dots run along its top with a short status; once it is ready, the frame fades in. If it fails, an error alert takes its place, with a way to try again.

```html
<div class="solid-view" data-solid-view="loading">
  <iframe class="solid-view-frame" title="Opening plan.md" src="…"></iframe>
  <div class="solid-view-loading">
    <div class="solid-progress" aria-hidden="true">…five dots…</div>
    <p class="solid-status">loading opening plan…</p>
  </div>
  <div class="solid-alert solid-alert-error solid-view-failed">…</div>
</div>
```

When the reader may not see what the view would show, a warning alert takes its place instead: `data-solid-view="blocked"` with a `solid-view-blocked` alert. Say that it is not shared with them, where it is and who keeps it, and offer what they can do: copy the address to ask for access, or open what they can see. Blocked is not a failure: trying again won't change it, so it has no try again.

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

A failed view always says what the reader can do instead: try again, and open the content another way, such as in its own app or by downloading it.

`data-solid-view` is loading, ready, failed or blocked. Without it the frame simply shows. Give the view a height (or let a flex or grid parent stretch it); the frame fills it. The optional script sets loading when the frame's src changes and ready when it has loaded, announces each state, and keeps the frame out of reach while it is hidden.
