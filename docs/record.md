# Editable record

`src/record.css` · class `solid-record` · live in the [component guide](../examples/index.html#record)

An editable record shows lines of a property and its value, as in a contact, a profile or any linked data. The fields read as text, like the data they stand for, until you are on one. Then the field is marked as the place you type.

Use it where editing is a mode in place of the record's view and changes save as they are made. Use a form where editing is a separate step with save and cancel. When the record is not being edited, show it as labelled values (`solid-properties`).

People's editor and Zett's sheet both use it.

## Markup

```html
<div class="solid-record">
  <section class="solid-record-group" aria-labelledby="ada-phone">
    <h3 class="solid-record-heading" id="ada-phone">phone</h3>
    <div class="solid-record-lines">
      <div class="solid-record-line">
        <input class="solid-record-prop" value="mobile" list="phone-kinds"
               aria-label="Kind of phone number" autocomplete="off">
        <input class="solid-record-value" type="tel" value="+31 6 1234 5678"
               aria-label="Phone number" autocomplete="off">
        <button type="button" class="solid-record-remove" aria-label="Remove mobile">…x icon…</button>
      </div>
    </div>
    <button type="button" class="solid-record-add">…plus icon…add phone number</button>
  </section>
</div>
```

Group the lines under a quiet heading. Each group keeps a visible add button, and each line that can go has a remove button.

## A line

A line holds these, in this order:

1. **The property.** Use a field with suggestions (an `<input>` with a `<datalist>`) where people choose it, or a `<label>` or `<span>` where it is fixed. An app may wrap the property in an element of its own, for example to add a hint, as Zett does with its terms.
2. **The value.** Use a field, or text on a locked line.
3. **Optionally, a `solid-record-follow` link**, where the value links to another record, and **a `solid-record-remove` button**.
4. **Anything after these** goes below the value. That covers a `solid-record-note`, a hint, or another app's view of the value.

## Link values

Records link to each other rather than only naming each other. A value that is another record, such as an organisation or a person, keeps its address in the data and shows its name. The follow link opens it, and its title names the target. Put a `solid-record-follow-name` inside the link to show that name as well where the field shows the address. The name gives way on a narrow record.

```html
<a class="solid-record-follow" href="#studio-noord" title="Open Studio Noord">
  …arrow-right icon…<span class="solid-record-follow-name">Studio Noord</span>
</a>
```

## Locked lines

A line from a collection shared with you to read, such as a read-only address book, is shown but locked. Its value is text after a lock, and a note says why. Keep the line in place among the lines it belongs with.

```html
<div class="solid-record-line solid-record-locked">
  <span class="solid-record-prop">work</span>
  <span class="solid-record-value">…lock icon…+31 20 123 4567</span>
  <p class="solid-record-note"><span class="solid-collection-text solid-accent-violet">Atelier Zuid team</span> is shared with you to read.</p>
</div>
```

A field with `readonly`, as in a resource you may only read, can still be reached and copied. It isn't marked as a place to type.

## Collection colour

On a record combined from several collections, each line says where it comes from in a note. The note gives the collection's name in its colour (`solid-collection-text` with its accent class, as in Collections). Leave the note out where the record comes from one collection, because then the colour tells nothing.

## Width

The record is its own container (`solid-record`), so it adapts wherever it is placed. On a record narrower than 30rem, as on a phone, the property column and the gaps narrow, and a follow link shows only its arrow. To change the property column's width, set these on the record:

| Property | Default | Use |
| --- | --- | --- |
| `--solid-record-prop` | `10rem` | Wide |
| `--solid-record-prop-narrow` | `6.5rem` | Narrow |

The record has no outer margins of its own, so space it from the page. With a coarse pointer, fields and buttons grow to the full target size.

## Keyboard

Typing follows the lines, as in text. The app implements this, and the guide demonstrates it.

- **Enter** in a value adds a line below it and moves to its property. In a property, it moves to the value.
- **Up and down** move between lines in the same column, skipping locked lines.
- **Backspace** on an empty line removes it.
- **Ctrl+Enter** follows a link.
- Once someone has typed in a field and its suggestions match, up, down and Enter belong to the browser's list. So do Alt with up or down.
