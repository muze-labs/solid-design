# Buttons

`src/button.css` · see it live in the [component guide](../examples/index.html#button)

Buttons are outlined in the text colour and fill with the accent when pressed. Use a filled button (`solid-button-primary`) for the main action and outlined or quiet buttons for the rest. Show one or two at a time, labelled with one or two words, usually a verb.

Use a link (`<a>`) for a destination and a `<button>` for a command. Both share the same `solid-button` class and target size (`--solid-target`).

```html
<a class="solid-button solid-button-primary" href="contacts.html">Open contacts</a>
<button type="button" class="solid-button">Cancel</button>
<a class="solid-button solid-button-quiet" href="#field">Fields</a>
```

## Variants and states

- **`solid-button`** — standard outlined button.
- **`solid-button-primary`** — filled in `--solid-accent` with `--solid-on-accent` text.
- **`solid-button-quiet`** — borderless until hovered, expanded or pressed.
- **`aria-pressed="true"`** fills the button with the accent; **`aria-expanded="true"`** shows the selected fill; **`disabled`** dims it and disables pointer events.

Group buttons in a row with `solid-actions` (right-aligned, e.g. at the end of a panel) or `solid-actions solid-actions-start` (start-aligned, following content); see [Text fields](field.md).
