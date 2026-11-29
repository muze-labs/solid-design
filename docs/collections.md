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
