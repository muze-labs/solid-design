# Alphabet index

This page describes the Metro defaults. See [switching designs](design-languages.md) and [Tokamak conventions](tokamak.md) for the alternative presentation.

`src/jump-index.css` · see it live in the [component guide](../examples/index.html#jump-index)

## A list grouped by initial

Inside a `.solid-letter-list`, each group heading holds its initial as an accent tile that stays at the top while the group scrolls past. The tile links to the alphabet index, which lists `#` first followed by `a`–`z`. Give initials without entries `role="link" aria-disabled="true"` and no `href`, so they appear dimmed and are not navigable.

While the index is the URL `:target` it replaces the list; choosing an initial targets that group and brings the list back. Ordinary links and URL fragments drive it, so touch, keyboard, browser history and pages without scripting all work.

## Rows with pictures (`solid-row-picture`)

Tiles and row pictures form one column at the list's left edge, the same size, with the same gap between all of them (half above, half below each row's picture).

## Optional script behaviour

With the optional script (`js/letter-list.mjs`), switching between the list and its index animates as a view transition where the list scrolls in its own area (an app or pane), and choosing an initial lands on its group; elsewhere it scrolls smoothly. Under `prefers-reduced-motion`, and without the script, it keeps the plain jump. The view transition belongs to `<html>`, outside the theme element, so its motion values carry defaults as fallbacks.
