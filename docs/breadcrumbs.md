# Breadcrumbs

`src/breadcrumbs.css` · see it live in the [component guide](../examples/index.html#breadcrumbs)

The way back up, from the top to the parent of the current place. In a header it takes the place of the context line above the title, which names the current place. Names keep their own case.

```html
<nav class="solid-breadcrumbs" aria-label="Folder location">
  <ol>
    <li><a class="solid-crumb" href="/">pod</a></li>
    <li><a class="solid-crumb" href="/projects/">projects</a></li>
  </ol>
</nav>
<h1 class="solid-title">studio</h1>
```

Where the title does not name the current place, end with it as `<li>``<a class="`solid-crumb`" `aria-current="location"`>`studio</a></li>. A trail that does not fit is cut off at the start, so the nearest places stay; the optional script puts the cut-off ones in a menu.
