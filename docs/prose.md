# Long-form text

`src/prose.css` · see it live in the [component guide](../examples/index.html#prose)

Notes, documents and help pages, written as plain HTML. Lines stay at a comfortable length, headings are light like the page title, and the spacing follows the text size.

```html
<article class="solid-prose">
  <h2>Opening</h2>
  <p>…</p>
</article>
```

A wide table goes in `<div class="`solid-prose-scroll`" tabindex="0" `role="region"` `aria-label="…"`>`, so it scrolls on its own on a phone and keyboard users can scroll it too.
