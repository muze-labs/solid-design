# Collections

`src/collections.css` · see it live in the [component guide](../examples/index.html#collections)

## Collection colours

In a list merged from several collections, the note below an item's name takes the colour of the first shown collection that lists it, so people see at a glance where it comes from. Give each collection one of the accent colours on its filter checkbox:

```html
<input class="solid-choice-input" type="checkbox" checked
       data-solid-collection="studio" data-solid-accent="teal"
       aria-controls="people">

<li data-solid-in="studio atelier">
  <a class="solid-row" href="#ada">Ada de Vries<span class="solid-row-note">Studio Noord</span></a>
</li>
```

The filter script adds `solid-collection-text` and solid-accent-`<name>` to each note while more than one collection shows, and removes them while only one does: then the colour would tell nothing. Use the same classes wherever a collection is named, such as on the detail page and in the filter. The colour is a quick cue, not the only one: name the collections on the detail page.

## Where a value comes from

On a record combined from several collections, such as a contact listed in two address books, say beside each value and action which collection it comes from: its name, in its colour, after the value. The name is what tells; the colour only links it to the list. Records from one collection need no source line.

```html
<li>
  <a class="solid-row" href="tel:+31621438790">call mobile
    <span class="solid-row-note">+31 6 2143 8790</span>
    <span class="solid-collection-source solid-collection-text solid-accent-violet">Atelier Zuid team</span>
  </a>
</li>
```

`solid-collection-source` sits on its own line under the value, in small type. In a property list (`solid-properties`) put it at the end of the `dd`. A source that is not a collection, such as a person's public profile, takes the same class without a colour.

## Empty states

A list merged from collections can be empty for three reasons, and each gets its own [empty state](../examples/index.html#empty), because each has its own way out:

| Why | Attribute | Title | Action |
| --- | --- | --- | --- |
| A search finds nothing | `data-solid-empty` | no one found | Suggest what to try instead |
| The shown collections hold nothing | `data-solid-none` | no one here yet | Add the first item, naming where it goes |
| No collection is shown | `data-solid-none-shown` | no address books shown | Choose the collections to show |

The filter script shows the right one. Without `data-solid-none-shown`, `data-solid-none` covers both of the last two, as before.
