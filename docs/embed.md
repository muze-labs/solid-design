# Embeds, the host's side

`src/embed.css` · classes `solid-embed-frame`, `solid-embed-box`, `solid-embed-slot` · live in the [component guide](../examples/index.html#embed)

An embed is a small live view that one app offers of what it holds: a home screen widget, a view in a notebook, an event under a value on a contact card. It always runs in a cross-origin iframe, so an app's code never runs on the host's origin. This component is what the host draws around that frame: the frame itself, the states it shows until the embed is ready, the sizes of its box, and the slot under a value with the choice of which app shows it.

The embed's own page (the app's side) is not part of this component. The [embed example](../examples/embed.css) is a starting point for app authors. How the host and the embed talk, over the capability bus, is documented in [embed-page.js](../examples/embed-page.js); the host side of that is in [embeds.js](../examples/embeds.js), which is example code.

## The frame

```html
<div class="solid-embed-frame" data-state="loading">
  <iframe class="solid-embed-iframe" title="Agenda: Opening" sandbox="allow-scripts allow-same-origin" referrerpolicy="no-referrer"></iframe>
  <div class="solid-embed-state" role="status">…the state…</div>
</div>
```

The example host passes the design ID in the initial `grant` and later `changed` messages. The widget loads that design independently of its own origin’s saved preferences.

The frame fills the box it is given. Its background is the fill colour, `--solid-embed-fill` (the accent unless the host sets another), with text in `--solid-embed-on-fill`. The host tells the embed the same colour in its address, as `fill`, so the two match. The frame is a size container, so the states adapt to the box as the embed does.

`data-state` is `waiting` or `loading` until the embed says it is ready, then `ready`; the frame hides the iframe until then, and fades it in. It can also be `failed` or `blocked`.

## States

The host draws the states rather than the embed, because people must be able to trust them: an embed can't fake an error or a sign-in. Each is the content of `solid-embed-state`, which is a live region.

**Loading:** dots along the top, the app's icon, and the title of what it shows.

```html
<span class="solid-progress" aria-hidden="true">…five solid-progress-dot…</span>
<span class="solid-embed-state-icon">…app icon…</span>
<span class="solid-sr-only">Loading Opening</span>
<span class="solid-embed-state-label">Opening</span>
```

**Failed:** what didn't load and why, try again, and a link that opens the app.

```html
<span class="solid-embed-state-icon">…alert-triangle icon…</span>
<span class="solid-embed-state-text">
  <span class="solid-embed-state-title">Agenda did not load</span>
  <span class="solid-embed-state-note">It did not answer.</span>
</span>
<span class="solid-embed-state-actions">
  <button type="button" class="solid-embed-state-action" aria-label="Try agenda again">…rotate-cw icon…<span>try again</span></button>
  <a class="solid-embed-state-action solid-embed-state-open" href="…">…external-link icon…<span>open agenda</span></a>
</span>
<span class="solid-embed-state-label">Opening</span>
```

**Blocked:** what it shows isn't shared with you. Say where it is and whom to ask, with a lock icon and no actions.

### Smaller boxes

The states give way in this order as the box shrinks:

1. Lower than 12rem: the label goes from failed and blocked.
2. Narrower than 16rem: opening the app goes, and so does the reason a failure gave. Where a file is and whom to ask stay.
3. One cell, narrower than 7.5rem: only the icon shows, and a failure is a single try again button.
4. Low and wide (lower than 7.5rem): everything on one line, the icon first.

## Sizes

Sizes come from the launcher's grid of square cells: small 1×1, medium 2×2, wide 4×2 and large 4×4. On the home screen the launcher's grid places them. Elsewhere, such as in a notebook column or under a value, an embed spans the width it has and takes the height of the same rows. Put the frame in a `solid-embed-box` with `data-size`:

```html
<div class="solid-embed-box" data-size="medium">
  <div class="solid-embed-frame" …>…</div>
</div>
```

| `data-size` | Height |
| --- | --- |
| `small` (or none) | one row (5.5rem) |
| `medium`, `wide` | two rows and the gap between them (11.75rem) |
| `large` | four rows and their gaps (24.25rem) |

Set `--solid-embed-cell` and `--solid-embed-gap` on the box to change the scale. Changing the size changes only the box: the frame stays and the embed adapts to it, without reloading. A notebook's "full" size is the app's own view (see [Embedded view](view.md)), not an embed.

## Under a value

Where an app can't show a value itself, such as an event or a document linked from a contact, another app's embed can, under the value. A `solid-embed-slot` holds the box and, where more than one app can show the value, a choice of which one does:

```html
<div class="solid-embed-slot">
  <div class="solid-embed-choices" role="group" aria-label="Show with">
    <button type="button" class="solid-embed-choice" aria-pressed="true">photos</button>
    <button type="button" class="solid-embed-choice" aria-pressed="false">documents</button>
  </div>
  <div class="solid-embed-box" data-size="medium">…frame…</div>
</div>
```

- **The slot** is as wide as the value, up to 36rem. In an [editable record](record.md) it goes after the line's value and lines up with its text.
- **The choice** is a quiet row of app names in lowercase. The chosen one has an accent underline. Leave the choice out where only one app fits.
- **The app remembers the choice** for that set of apps, so it holds for every value they all fit, as a view chosen in Files holds for its kind of file.
- **Keep it low.** A card shows embeds at small or medium height at most, so a contact doesn't become a dashboard.

## Loading order

The host decides when each frame loads; this is behaviour, not style, and the example script shows it. Embeds on screen load first. As soon as none of those is still loading, the rest start, three at a time. A sliver at the edge doesn't count as on screen.
