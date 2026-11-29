# Choices

`src/choices.css` · see it live in the [component guide](../examples/index.html#choices)

Controls for binary settings, exclusive options, multi-select lists and approximate ranges. Avoid the mixed (indeterminate) checkbox state.

## Switch

Use a `solid-switch` (a native checkbox with `role="switch"` in a `solid-switch-field`) for a setting that applies at once. It shows its label above, the current state (`"on"` or `"off"`, from `data-on` and `data-off` so they can be translated) and the switch below.

```html
<label class="solid-switch-field">
  <span class="solid-switch-label">Show section headings</span>
  <span class="solid-switch-state" data-on="on" data-off="off" aria-hidden="true"></span>
  <input class="solid-switch" type="checkbox" role="switch" checked>
</label>
```

## Checkboxes and radio buttons

Use a single `solid-choice` checkbox only for a choice with a clear opposite, two to seven radio buttons inside a `solid-choices` fieldset (with `solid-legend`) for exclusive options, and a `<select>` or picker beyond that.

```html
<fieldset class="solid-choices">
  <legend class="solid-legend">Sort people by</legend>
  <label class="solid-choice"><input class="solid-choice-input" type="radio" name="sort" checked> First name</label>
  <label class="solid-choice"><input class="solid-choice-input" type="radio" name="sort"> Last name</label>
</fieldset>
```

## Checklist

A `solid-checklist` of `solid-check-row` labels chooses several items from a list, each with a `solid-choice-input` checkbox, a `solid-check-text` name and an optional `solid-row-note`:

```html
<ul class="solid-checklist">
  <li>
    <label class="solid-check-row">
      <input class="solid-choice-input" type="checkbox" name="group" value="studio" checked>
      <span class="solid-check-text">Studio<span class="solid-row-note">12 people</span></span>
    </label>
  </li>
</ul>
```

## Slider

Use a `solid-slider` range input where an approximate value is fine, and show its value beside it in a `solid-slider-value` wrapping an `<output for="…">` (the finger hides the thumb on touch devices).

```html
<div class="solid-field">
  <label class="solid-label" for="choice-size">Text size</label>
  <span class="solid-slider-value"><output for="choice-size">100</output>%</span>
  <input class="solid-slider" id="choice-size" type="range" min="80" max="200" step="10" value="100">
</div>
```

With the optional script (`js/fields.mjs`), the slider fills its track up to the thumb in browsers that do not do so themselves, and keeps the `<output>` updated.
