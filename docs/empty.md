# Empty states

`src/empty.css` · see it live in the [component guide](../examples/index.html#empty)

When a list or view has nothing to show, say what it would show in a short lowercase title, explain why if it helps, and offer the action that fills it.

```html
<div class="solid-empty">
  <p class="solid-empty-title">no contacts yet</p>
  <p class="solid-empty-text">Add the people you work with, or import them from your phone.</p>
  <a class="solid-button solid-button-primary" href="#form">Add a contact</a>
</div>
```

## Filtered lists and collections

- Put `data-solid-empty` on an empty state inside a filtered list (`data-solid-filter`) so the optional filter script shows it when a search finds nothing. Suggest what to try instead.
- For lists merged from several collections, distinguish between a search with no matches, empty collections, and no collections shown; see [Collections](collections.md#empty-states).
