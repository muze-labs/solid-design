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

`data-solid-view` is loading, ready or failed. Without it the frame simply shows. Give the view a height (or let a flex or grid parent stretch it); the frame fills it. The optional script sets loading when the frame's src changes and ready when it has loaded, announces each state, and keeps the frame out of reach while it is hidden.
