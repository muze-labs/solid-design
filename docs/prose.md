# Long-form text

`src/prose.css` · see it live in the [component guide](../examples/index.html#prose)

Notes, documents and help pages written as plain HTML inside `solid-prose`. Lines stay at a comfortable reading length, headings are light like the page title (semibold from the third level), spacing follows the text size, and links are underlined. Quotations stand beside an accent line; code, tables and figures sit on the same quiet surfaces as the rest of the app.

```html
<article class="solid-prose">
  <h2>Opening</h2>
  <p>…</p>
</article>
```

Wrap a wide table in `<div class="solid-prose-scroll" tabindex="0" role="region" aria-label="…">` so it scrolls on its own on narrow screens and keyboard users can scroll it too.
