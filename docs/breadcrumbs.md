# Breadcrumbs

`src/breadcrumbs.css` · see it live in the [component guide](../examples/index.html#breadcrumbs)

The way back up from a nested place, from the top down to the parent of the current place. In a header it takes the place of the `solid-context` line above the title, at the same size, and the title names the current place. Names keep their own case and long ones end in an ellipsis.

```html
<nav class="solid-breadcrumbs" aria-label="Folder location">
  <ol>
    <li><a class="solid-crumb" href="/">pod</a></li>
    <li><a class="solid-crumb" href="/projects/">projects</a></li>
  </ol>
</nav>
<h1 class="solid-title">studio</h1>
```

Where nothing else names the current place, end the list with it as `<li><a class="solid-crumb" aria-current="location">studio</a></li>`.

A trail that does not fit is cut off at the start so the nearest places stay visible. With the optional script (`js/breadcrumbs.mjs`), the cut-off places move into a menu behind a `…` button and recheck automatically when the trail changes size. Offer an `up` command in the application bar as well where people frequently move up a level.
