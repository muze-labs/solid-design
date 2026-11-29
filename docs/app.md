# App shell

`src/app.css` · see it live in the [component guide](../examples/index.html#app)

The title sits at the top, the view's commands in an application bar at the bottom, and global controls (account, connection, theme) in a corner at the top right.

```html
<body class="solid-theme solid-app">
  <div class="solid-app-corner">…corner buttons…</div>
  <div class="solid-app-scroll">
    <header class="solid-app-header">…context and title…</header>
    …content…
  </div>
  <div class="solid-search-bar">…search field…</div>
  <nav class="solid-command-bar solid-app-bar">…commands…</nav>
</body>
```

The content area scrolls as one page, the full width of the app. The header sticks to the top: its context line and top spacing scroll away, so only the title stays. Content that sticks below the header (group initials, a detail pane) uses `--solid-sticky-top`, which is the stuck header's height. Bars after the scrolling area stay at the bottom, however short the content.

The same frame builds a dialog (see `.solid-frame-dialog`): the corner holds its close button, the header its title, the bars its commands. Its height comes from `--solid-app-height`; `solid-app-fit` sizes it to its content.

## `.solid-app-scroll`

One scroller for both axes, so sticky content works while scrolling down and while swiping a list-detail strip. Its height is available to content as 100cqb.

## `.solid-app-corner`

Global controls in the top-right corner, on the slanted surface of the dialog close button: for example the account name (`solid-corner-name`), the connection status and an account menu (`solid-corner-button`).

```html
<div class="solid-app-corner">
  <button class="solid-corner-name">Sam Jansen</button>
  <button class="solid-corner-button" aria-label="Signed in">…cloud…</button>
  <div class="solid-menu-scope">
    <button class="solid-corner-button solid-corner-marker solid-menu-trigger"
      popovertarget="account-menu" aria-label="Account and preferences">…user…</button>
    <div class="solid-menu" id="account-menu" popover><ul role="list">…</ul></div>
  </div>
</div>
```

## `.solid-app-corner:has(.solid-corner-marker)`

With a marker button (`solid-corner-marker`), usually the account menu, only that button sits on the slanted surface; the name and status stand beside it on the page.

## `.solid-app-corner > form`

A lone button, such as a dialog's close button, is the slanted surface itself, so pointing at it darkens the whole shape, as on the marker. In a dialog whose form has text fields, the close button has a form of its own (`<form method="dialog">`), so Enter in a field runs the form's own command, such as save, rather than closing; the form takes no space.

## Embedded

The app runs inside another app's view (`solid-embedded` on the app frame or on `<html>`). The host shows the account and the place, so the corner goes and the header stays only for assistive technology, still naming the view. The application bar stays.

## Low screens

A phone on its side, or a page zoomed in. The application bar moves to the end side so the content keeps its height, and the header and search bar take less of it.
