# Menus

`src/menu.css` · see it live in the [component guide](../examples/index.html#menu)

## An anchored menu

A native popover opened by a button with `popovertarget`. Wrap the trigger (`solid-menu-trigger`) and menu (`solid-menu`) in `solid-menu-scope`, and mark each link or button `solid-menu-item`. The menu opens below its button and flips above it when there is no room, so the same markup works in an application bar at the bottom. On a phone it spans the screen. Keep to five lowercase items of up to about twenty characters.

**Destinations** go in a labelled `<nav>` with a `<ul>` of links:

```html
<div class="solid-menu-scope">
  <button type="button" class="solid-command solid-menu-trigger" popovertarget="more">more</button>
  <nav class="solid-menu" id="more" popover aria-label="More">
    <ul>
      <li><a class="solid-menu-item" href="settings.html">settings</a></li>
    </ul>
  </nav>
</div>
```

**Commands** go in a `<div>` with `<ul role="list">` of buttons (and links where a command opens something). Without bullets, Safari only exposes a list as a list inside `<nav>`, hence `role="list"`.

```html
<div class="solid-menu" id="actions" popover>
  <ul role="list">
    <li><button type="button" class="solid-menu-item">delete</button></li>
  </ul>
</div>
```

## Groups

Give each group its own list, led by a short lowercase `solid-menu-heading` that labels its list (`aria-labelledby`). A line divides each further group from the one before it. Put everyday commands first and a set of choices (such as workspaces) after them. Mark the current choice with `aria-current` (shown in the accent); use names as plain text, without icons. Show up to three choices, with an item for the full list after them when there are more.

```html
<div class="solid-menu" id="account-menu" popover>
  <ul role="list">
    <li><button type="button" class="solid-menu-item">preferences</button></li>
  </ul>
  <p class="solid-menu-heading" id="workspaces-heading">workspaces</p>
  <ul role="list" aria-labelledby="workspaces-heading">
    <li><button type="button" class="solid-menu-item" aria-current="true">studio</button></li>
    <li><button type="button" class="solid-menu-item">home</button></li>
  </ul>
</div>
```

## Accessibility and optional script

Do not add ARIA menu roles (`role="menu"`, `role="menuitem"`): items stay ordinary links and buttons so Tab works as everywhere else, and the list announces item count and position. Place the menu right after its button so Tab reaches it next. The browser handles opening, Escape, outside clicks and focus return; `popovertarget` exposes open state. Without CSS anchor positioning, the menu opens centred.

With the optional script (`js/menu.mjs`), Arrow Down or Up on the trigger opens the menu at its first or last item; inside, Arrow Up and Down move and wrap, Home and End jump, and choosing an item closes the menu (including in-page links).
