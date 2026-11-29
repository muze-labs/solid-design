# Menus

`src/menu.css` · see it live in the [component guide](../examples/index.html#menu)

## An anchored menu

A native popover opened by its button with `popovertarget`. It sits below the button and flips above it when there is no room, so the same menu opens upwards from an application bar at the bottom. Items are short lowercase text: keep to five items of up to about twenty characters.

Destinations go in a labelled `<nav>` with a list of links:

```html
<div class="solid-menu-scope">
  <button class="solid-command solid-menu-trigger" popovertarget="more">more</button>
  <nav class="solid-menu" id="more" popover aria-label="More">
    <ul>
      <li><a class="solid-menu-item" href="settings.html">settings</a></li>
    </ul>
  </nav>
</div>
```

Commands go in a `<div>` with a list of buttons. The list needs `role="list"` there: without bullets, Safari reads it as a list only inside a `<nav>`.

```html
<div class="solid-menu" id="actions" popover>
  <ul role="list">
    <li><button class="solid-menu-item">delete</button></li>
  </ul>
</div>
```

A menu can hold groups: a list per group, any of them led by a short lowercase heading that labels its list. Put the everyday commands first and a set of choices, such as workspaces, after them. Choices of one kind, such as workspaces, mark the current one with `aria-current`; use their names as text, without icons, as on Windows Phone. A line divides each further group from the one before it.

```html
<div class="solid-menu" id="account-menu" popover>
  <ul role="list">
    <li><button class="solid-menu-item">preferences</button></li>
  </ul>
  <p class="solid-menu-heading" id="workspaces-heading">workspaces</p>
  <ul role="list" aria-labelledby="workspaces-heading">
    <li><button class="solid-menu-item" aria-current="true">studio</button></li>
    <li><button class="solid-menu-item">home</button></li>
  </ul>
</div>
```

The items stay ordinary links and buttons rather than ARIA menu items, so Tab works as everywhere else. The browser opens and closes the menu: Escape, an outside click or choosing an item closes it and returns focus to the button, whose `popovertarget` tells assistive technology whether it is open. The optional script adds Arrow Up and Down. Without anchor positioning the menu opens centred.
