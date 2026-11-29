# Text fields

`src/field.css` · see it live in the [component guide](../examples/index.html#field)

Text fields sit on a light surface in both modes and turn white with an accent border while editing. Label every field above its box and keep the label visible.

```html
<div class="solid-fields">
  <div class="solid-field">
    <label class="solid-label" for="field-name">Collection name</label>
    <input class="solid-control" id="field-name" value="Studio contacts" aria-describedby="field-name-hint">
    <p class="solid-hint" id="field-name-hint">Shown in the collection switcher.</p>
  </div>
  <div class="solid-field">
    <label class="solid-label" for="field-email">Email<span class="solid-label-note">optional</span></label>
    <input class="solid-control" id="field-email" type="email" autocomplete="email" placeholder="name@example.org">
  </div>
  <div class="solid-field">
    <label class="solid-label" for="field-site">Website</label>
    <input class="solid-control" id="field-site" type="url" value="example.org" aria-invalid="true" aria-describedby="field-site-error">
    <p class="solid-error" id="field-site-error">Enter the full address, starting with https://</p>
  </div>
</div>
```

## Structure and guidance

- **Fields and layout.** Wrap each input (`solid-control`), its `<label class="solid-label">` (connected by `for`), and any `solid-hint` or `solid-error` (connected by `aria-describedby`) in a `solid-field`. Stack fields in `solid-fields`, or place related fields side by side in `solid-field-row`. Add `solid-textarea` for multi-line `<textarea>` controls.
- **Optional fields.** Mark optional fields with a `solid-label-note` inside the label rather than marking required fields.
- **Validation.** Choose the input `type` and `autocomplete` value that bring up the right keyboard and suggestions, and validate after entry rather than blocking keys. Report an error with `aria-invalid="true"`; native validation shows the same style once a field has been used (`:user-invalid`).
- **Selects.** A `<select class="solid-control">` shows its choice in a box like a text field, with a chevron.
- **Readonly fields.** A `readonly` control sits transparently on the page surface so it stays copyable without looking like an active text box.

## Input group and password reveal

A `solid-input-group` puts a `solid-input-action` button right after a field, outside its box, where it does not collide with buttons that password managers and browsers insert inside the box. Use one password field without a confirmation copy, and mark the reveal button `data-solid-reveal` with `aria-label="Show password"` (the optional script in `js/fields.mjs` shows the button and toggles visibility):

```html
<div class="solid-input-group">
  <input class="solid-control" id="field-password" type="password" autocomplete="current-password">
  <button type="button" class="solid-input-action" data-solid-reveal aria-pressed="false" aria-label="Show password" hidden>…eye icon…</button>
</div>
```

## Search box

A `solid-search` wrapper places a decorative `solid-search-icon` inside a `solid-control solid-search-input` box. Because there is no visible label, give the input an accessible name such as `title="Find a contact"` or `aria-label`.

## Action rows for buttons

`solid-actions` arranges buttons in a wrapping row (end-aligned by default; add `solid-actions-start` to align with the start of content).
