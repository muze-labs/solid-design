# Alphabet index

`src/jump-index.css` · see it live in the [component guide](../examples/index.html#jump-index)

## A list grouped by initial

Each group heading holds its initial as a tile that stays at the top while the group scrolls past. The tile links to the alphabet index. While the index is the URL target it replaces the list; choosing an initial targets that group and brings the list back.

## Rows with pictures (solid-row-picture)

Tiles and pictures form one column, with the same gap between all of them (half above, half below each row's picture).

## Switching between a letter list and its index with a view transition (set up by the script)

Switching between a letter list and its index with a view transition (set up by the script): the list steps back as the index comes forward, and the other way round when an initial is chosen. Entering reverses the leaving motion, so it decelerates. The transition belongs to `<html>`, outside the theme element, so the motion values carry their defaults as fallbacks.
