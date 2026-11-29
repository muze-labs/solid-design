# Colour picker

`src/colour-picker.css`, `js/colour-picker.mjs` · see it live in the [component guide](../examples/index.html#colour-picker)

Choose a colour from the palette first: the twenty [accent colours](accents.md) as tiles, in their order. People who want another colour use the last tile, which opens the device's own colour dialog. The colour they pick becomes a tile of its own after the palette, and is chosen. Colours chosen before, such as a profile's own, show as such tiles too, so the current choice is always one of the tiles.

The tiles are radio buttons: arrow keys move between them, and the chosen one has a check in black or white, whichever reads better on it. Each tile names its colour for screen readers (`aria-label`) and as a tooltip (`title`); a colour from outside the palette is named by its value. A tile from outside the palette gets a thin edge (`solid-colour-added`), so a colour close to the page still shows.

```html
<fieldset class="solid-colour-picker">
  <legend class="solid-legend">Background</legend>
  <div class="solid-colours">
    <label class="solid-colour" style="--solid-colour: #a4c400" title="lime">
      <input type="radio" name="background" value="#a4c400" aria-label="lime">
    </label>
    <!-- … the rest of the palette … -->
    <label class="solid-colour solid-colour-added" style="--solid-colour: #f4efe6" title="#f4efe6">
      <input type="radio" name="background" value="#f4efe6" aria-label="#f4efe6" checked>
    </label>
    <label class="solid-colour solid-colour-other" title="Other colour…">
      <input type="color" aria-label="Other colour…">
      <svg class="ds-icon ds-icon-feather" aria-hidden="true"><use href="/assets/feather-icons.svg#plus"></use></svg>
    </label>
  </div>
</fieldset>
```

`init()` enhances each `.solid-colour-picker`: the dialog opens at the chosen colour, and the colour it gives is added as a tile, checked, with a `change` event on its radio. The colour input's own events stay inside the picker, so a form listening for `change` hears only the radio. Without the script, the tiles still work, and the last tile only sets the colour input's own value.

Keep the palette's colours as they are in dark mode: they are the person's choice, not the theme's.
