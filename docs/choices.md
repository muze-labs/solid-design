# Choices

`src/choices.css` · see it live in the [component guide](../examples/index.html#choices)

## An on/off switch for a setting that takes effect at once

An on/off switch for a setting that takes effect at once: its label above, the current state ("on" or "off", from `data-on` and `data-off` so they can be translated) and the switch below. The input is a native checkbox with `role="switch"`; the drawing uses backgrounds only.

```html
<label class="solid-switch-field">
  <span class="solid-switch-label">Show section headings</span>
  <span class="solid-switch-state" data-on="on" data-off="off" aria-hidden="true"></span>
  <input class="solid-switch" type="checkbox" role="switch" checked>
</label>
```

## A slider for a value on a range where an approximate value is fine

A slider for a value on a range where an approximate value is fine. Show the value next to it (an `<output>`); the finger hides the thumb. The script fills the track up to the thumb in browsers that do not do so themselves.
