# Progress

`src/progress.css` · see it live in the [component guide](../examples/index.html#progress)

For work of unknown length, dots in the accent colour run across: in quickly, together through the middle, out quickly. For work of known length, a native `<progress>` shows a thin bar. Label either one with what is happening, in the -ing form while it runs ("connecting…") and the past form when it stops ("paused", "canceled"). Put important progress at the top of its view, for example as the first child of `solid-app`.

```html
<div class="solid-progress" role="progressbar" aria-label="Connecting">
  <span class="solid-progress-dot"></span> (five times)
</div>
<progress class="solid-progress-bar" value="40" max="100"></progress>
```

## Progress of one item in a list

Progress that belongs to one item, such as a file being uploaded, goes in that item's row, under its note: `solid-row-progress` on the bar. The note says what is happening with the [sync states](sync.md) ("syncing…"), and how far in words ("1.2 MB of 3 MB"), so the bar is not the only cue.

```html
<li class="solid-row-item">
  <div class="solid-row">
    <svg class="ds-icon ds-icon-feather solid-row-icon" aria-hidden="true">…</svg>
    Site photo.jpg
    <span class="solid-row-note"><span class="solid-sync solid-sync-pending solid-sync-busy">…syncing…</span> 1.2 MB of 3 MB</span>
    <progress class="solid-progress-bar solid-row-progress" max="3000000" value="1200000" aria-label="Sent of Site photo.jpg"></progress>
  </div>
</li>
```

A row that is not a link or a button yet, because there is nothing to open, doesn't react to the pointer. Update the bar's value in place, so focus and the screen reader's place stay where they are; draw the row again only when its state changes, such as when the file has arrived.
