# Collections

`src/collections.css` · see it live in the [component guide](../examples/index.html#collections)

Apps show their own kind of data rather than files. A collection is one resource in a pod that holds a set of items, such as an address book. An app loads several collections and presents them as one list.

## One list and visual combining

- Give each item `data-solid-in` with the IDs of the collections that list it.
- Show an item once when several collections list the same URI, share a WebID, or link entries with `owl:sameAs`. Combining is visual only: each entry stays in its own resource, changes write back to the resource each value came from, and values from a read-only collection stay locked.
- Say on the detail page (not in the list) when entries are combined into one record, naming each collection in its colour. Name the owner and "read only" where the reader cannot change an entry.

## Collection colours

Give each collection one of the twenty accent colours—like lines on a metro map, never the current page accent (which marks links and the current item). If a collection's colour matches or is close to the page accent, move it to another colour.

In a list showing more than one collection, an item's note takes the colour of the first shown collection that lists it. Put the collection's ID and colour on its filter checkbox:

```html
<input class="solid-choice-input" type="checkbox" checked
       data-solid-collection="studio" data-solid-accent="teal"
       aria-controls="people">

<li data-solid-in="studio atelier">
  <a class="solid-row" href="#ada">Ada de Vries<span class="solid-row-note">Studio Noord</span></a>
</li>
```

With the optional filter script (`js/filter.mjs`):

- Checking or unchecking collections filters the list, colours notes with `solid-collection-text` and `solid-accent-<name>`, updates the available letters in [Semantic Zoom](semantic-zoom.md), and updates empty states.
- While only one collection is shown, the list receives `data-solid-single` so notes stay muted grey (colour would tell nothing) and the header can name the collection; otherwise the header says how many collections show.
- Offer a filter checklist from the application bar ordered as: collections of the current workspace first, then other known collections, then files opened just now. Remember the selection per workspace.
- New items default to a writable collection via a "save to" choice.

The colour is a quick cue only; always name the collections in text on the detail page using `solid-collection-text solid-accent-<name>`.

## Where a value comes from

On a record combined from several collections, show which collection each value and action comes from using `solid-collection-source` on its own line below the value, in small type:

```html
<li>
  <a class="solid-row" href="tel:+31621438790">call mobile
    <span class="solid-row-note">+31 6 2143 8790</span>
    <span class="solid-collection-source solid-collection-text solid-accent-violet">Atelier Zuid team</span>
  </a>
</li>
```

In a property list (`solid-properties`), place `solid-collection-source` at the end of the `<dd>`. A source that is not a collection, such as a person's public profile, uses `solid-collection-source` without a colour class. Records from a single collection need no source line.

## Empty states

A list merged from collections can be empty for three reasons, and each gets its own [empty state](empty.md), because each has its own way out:

| Why | Attribute | Title | Action |
| --- | --- | --- | --- |
| A search finds nothing | `data-solid-empty` | no one found | Suggest what to try instead |
| The shown collections hold nothing | `data-solid-none` | no one here yet | Add the first item, naming where it goes |
| No collection is shown | `data-solid-none-shown` | no address books shown | Choose the collections to show |

The filter script shows the matching state automatically. Without `data-solid-none-shown`, `data-solid-none` covers both of the last two.
