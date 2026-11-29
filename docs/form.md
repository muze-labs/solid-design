# Forms

`src/form.css` · see it live in the [component guide](../examples/index.html#form)

Structures for longer forms, repeated values, file inputs and read-only property lists. For individual inputs see [Text fields](field.md) and [Choices](choices.md). Where editing is a mode in place of a record's view rather than a save/cancel step, use an [Editable record](record.md) instead.

## Form groups

Group related fields in a `solid-form-group` fieldset with a `solid-form-title` legend:

```html
<fieldset class="solid-form-group">
  <legend class="solid-form-title">Name</legend>
  <div class="solid-field-row">…</div>
</fieldset>
```

## Repeated values

Repeated values, such as several email addresses, go in a `solid-value-list` inside a group marked `data-solid-values="Email address"`, with a `<template>` row, a `data-solid-add` button (`solid-value-add`) and `data-solid-remove` buttons:

```html
<fieldset class="solid-form-group" data-solid-values="Email address">
  <legend class="solid-form-title">Email addresses</legend>
  <ul class="solid-value-list">
    <li class="solid-value-row">
      <input class="solid-control" type="email" name="email" autocomplete="email" value="ada@example.org">
      <button type="button" class="solid-button solid-button-quiet" data-solid-remove hidden>…x icon…</button>
    </li>
  </ul>
  <template>
    <li class="solid-value-row">
      <input class="solid-control" type="email" name="email" autocomplete="email">
      <button type="button" class="solid-button solid-button-quiet" data-solid-remove hidden>…x icon…</button>
    </li>
  </template>
  <button type="button" class="solid-button solid-button-quiet solid-value-add" data-solid-add hidden>…plus icon…Add email address</button>
</fieldset>
```

With the optional script (`js/fields.mjs`), the add and remove buttons appear, rows are added from the `<template>`, accessible names are numbered automatically, and focus moves to the new row (or to a neighbour after removal). Without the script, the existing rows stay plain fields.

## File input

A `solid-file` input styles the native file selector button to match `solid-button`:

```html
<div class="solid-field">
  <label class="solid-label" for="edit-photo">Photo<span class="solid-label-note">optional</span></label>
  <input class="solid-file" id="edit-photo" name="photo" type="file" accept="image/*">
</div>
```

## Labelled values

Show a record that is not being edited as a `solid-properties` definition list of `solid-property` label and value pairs:

```html
<dl class="solid-properties">
  <div class="solid-property"><dt>Email</dt><dd><a href="mailto:ada@example.org">ada@example.org</a></dd></div>
  <div class="solid-property"><dt>Organisation</dt><dd>Studio Noord</dd></div>
</dl>
```

## Edit forms and validation

An edit form is a `solid-frame-dialog` (see [Panels and dialogs](panel.md)): its `<form method="dialog">` is the scrolling area, and save and cancel are commands in its application bar linked with `form="…"`. Give cancel and the corner's close button `formnovalidate` and an empty `value=""`. Settings take effect as soon as they change and need no save.

Mark the form `data-solid-validate` with an error summary alert (`data-solid-error-summary`) at the top to list invalid fields as links after a failed save; see [Alerts](alert.md).
