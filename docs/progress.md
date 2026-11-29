# Progress

`src/progress.css` · see it live in the [component guide](../examples/index.html#progress)

For work of unknown length, dots in the accent colour run across: in quickly, together through the middle, out quickly. For work of known length, a native `<progress>` shows a thin bar. Label either one with what is happening, in the -ing form while it runs ("connecting…") and the past form when it stops ("paused", "canceled"). Put important progress at the top of its view, for example as the first child of `solid-app`.

```html
<div class="solid-progress" role="progressbar" aria-label="Connecting">
  <span class="solid-progress-dot"></span> (five times)
</div>
<progress class="solid-progress-bar" value="40" max="100"></progress>
```
