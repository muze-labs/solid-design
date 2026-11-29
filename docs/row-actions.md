# Row actions

`src/row-actions.css` · see it live in the [component guide](../examples/index.html#row-actions)

## A row with its own actions

The row's link, then a button for a direct action (such as download), a "more" button with a menu of the row's actions, or both. With the script, a long press or right click on the row opens the same menu.

```html
<li class="solid-row-item">
  <a class="solid-row" href="…">Annual report</a>
  <div class="solid-menu-scope solid-row-actions">
    <button class="solid-row-action solid-menu-trigger" popovertarget="report-actions"
            aria-label="More for Annual report">…icon…</button>
    <div class="solid-menu" id="report-actions" popover><ul role="list">…</ul></div>
  </div>
</li>
```
