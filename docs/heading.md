# Headings

This page describes the Metro defaults. See [switching designs](design-languages.md) and [Tokamak conventions](tokamak.md) for the alternative presentation.

`src/heading.css` · see it live in the [component guide](../examples/index.html#heading)

Put the app or context in a small uppercase label above a large, light page title. Write collection titles in lowercase. On detail pages, give the person or document name the strongest type (`solid-section-title`).

```html
<header>
  <p class="solid-context">Address book</p>
  <h1 class="solid-title">people</h1>
</header>
```

## Classes

- **`solid-context`** — small uppercase context or application label above a title.
- **`solid-title`** — large, light page title sized by `--solid-title-size`.
- **`solid-section-title`** — light heading for detail pages and major sections.
- **`solid-caption`** — quiet muted note beneath a heading or control.
