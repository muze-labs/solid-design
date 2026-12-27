# App shell

This page describes the Metro defaults. See [switching designs](design-languages.md) and [Tokamak conventions](tokamak.md) for the alternative presentation.

`src/app.css` · see it live in the [component guide](../examples/index.html#app)

The title sits at the top, the view's commands in an application bar ([Command bar](command-bar.md)) at the bottom, and global controls (account, connection, theme) in a slanted corner at the top right. This keeps a large title free of toolbars.

```html
<body class="solid-theme solid-app">
  <div class="solid-app-corner">…corner buttons…</div>
  <div class="solid-app-scroll">
    <header class="solid-app-header">
      <p class="solid-context">Studio address book</p>
      <h1 class="solid-title">people</h1>
    </header>
    …content…
  </div>
  <div class="solid-search-bar" id="search-bar" hidden>…search field…</div>
  <nav class="solid-command-bar solid-app-bar" aria-label="People">…commands…</nav>
</body>
```

## Scrolling and sticky header

`.solid-app-scroll` is one scroller for both axes, so sticky content works while scrolling down and while swiping a list-detail strip. Its height is available to content as `100cqb`.

The header sticks to the top: its context line and top spacing scroll away, so only the title remains. Its bottom padding (`--solid-app-header-end`) grows with the title size so descenders stay about 2px clear of content scrolling underneath. Content that sticks below the header (group initials, a `solid-list-detail-page` detail pane) uses `--solid-sticky-top`, which the shell sets to the stuck header's height.

Bars after `.solid-app-scroll` (such as `.solid-search-bar` and `.solid-app-bar`) stay at the bottom, however short the content. Point a search bar input's `aria-controls` at the list it filters, and open it from a `search` command in the application bar (see [Command bar](command-bar.md#search-command)).

Use `solid-app-content` for plain padded content inside the scrolling area.

## Corner (`.solid-app-corner`)

Global controls in the top-right corner, on the slanted surface of the dialog close button:

- `solid-corner-name` — button showing the account name (opening the profile), truncating long names with an ellipsis. On a phone, the header starts below a corner with a name.
- `solid-corner-button` — icon buttons with an `aria-label`, such as connection status and the account menu.
- `solid-corner-marker` — when placed on one button (usually the account menu), only that button sits on the slanted surface while the name and status stand beside it on the page.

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

What sits beside the corner rather than below it, such as a detail's title at the top of the screen (see [List and detail](list-detail.md#the-header-in-the-list-pane)), keeps clear of it with `--solid-corner-inline-size`. The optional script (`js/app.mjs`) measures the corner as it is; without it the stylesheet leaves room for a marker alone, or for the longest name when the corner shows one. An embedded app hides its corner, so the value is 0.

## Dialogs built from the shell

The same frame builds a `solid-frame-dialog` (see [Panels and dialogs](panel.md)): the corner holds its close button, the header its context and a smaller title, and the bars at the bottom its search and commands.

- A list dialog (such as a picker) has a fixed height (`--solid-app-height`) and fills a phone screen.
- Add `solid-app-fit` to a short dialog's frame so it fits its content and sits at the top of the screen.
- In a dialog with text fields, put the close button in a `<form method="dialog">` of its own inside `.solid-app-corner`. Otherwise pressing Enter in a field runs the close button instead of the form's primary command. The wrapper form takes no space.

## Embedded mode

When an app runs inside another app's view (see [Embedded view](view.md)), add `solid-embedded` on the app frame or `<html>`. The host shows the account and the place, so the corner is hidden and the header stays only for assistive technology, still naming the view. The application bar stays.

## Low screens

On a screen wider than tall and under `30rem` high (such as a phone on its side or a zoomed-in page), the application bar moves to the end side so content keeps its vertical space, and the title and search bar take less height.
