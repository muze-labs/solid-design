# Editable title

`src/title-edit.css` · see it live in the [component guide](../examples/index.html#title-edit)

## An editable title

A text field inside the heading, in the heading's own type. It looks like the title until pointed at or focused; while it is focused an accent line marks it as editable. The heading reads as the title and the field as a text field named by its label.

```html
<h1 class="solid-title">
  <input class="solid-title-input" value="Opening plan" aria-label="Title" required>
</h1>
```

The change event saves it. With the optional script, Enter saves and Escape puts back the title from before editing; a required title cannot be saved empty.

## A title's tight leading would clip descenders

A title's tight leading would clip descenders, as a field clips its text to its own line. The field takes a line just roomy enough for them. Above, a negative margin as large as the extra room keeps the space over the title, and the fill starts at the heading's top, so it does not reach over the line above. Below, the heading grows by that room, so what follows clears the descenders and the accent line.
