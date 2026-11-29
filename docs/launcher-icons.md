# Launcher icons (example app)

How shortcuts look on the [Launcher](../examples/launcher.html) home screen. The styles are in `examples/launcher.css`, as the home screen is particular to the Launcher; the behaviour shown is in `examples/launcher-shortcuts.js`.

## What a shortcut shows

Decided on 29 November: **any app's icon in full colour, on a transparent cell.** A background shows only when the app or link gives one.

| The link gives | The cell shows | Markup |
| --- | --- | --- |
| A large icon (a suite app, or a web app manifest's `icons`) | The icon in its own colours, the name below it, the home screen through the cell | `<span class="launcher-shortcut-icon"><img src="…" alt=""></span>` |
| A large icon and a background (the manifest's `background_color`, or `msapplication-TileColor`) | The cell in that colour, the icon on it, the name inside | `launcher-shortcut-tile` on the link; `solid-accent-custom` and `--solid-accent: <colour>` on its item, so the name is black or white, whichever reads better |
| Only a favicon (16 to 32 pixels) | The favicon at its own size (2rem), not blown up | `launcher-shortcut-icon launcher-shortcut-icon-small` |
| No icon | The first letter, as a capital, in light type | `<span class="launcher-shortcut-letter" aria-hidden="true">O</span>` |
| A picture you chose | The picture filling the cell, the name over its foot | `launcher-shortcut-picture` with `<img class="launcher-shortcut-cover">` |

- **Over a background photo** names turn white with a dark edge, as before. Full-colour icons keep their colours and get only a soft shadow; recolouring them would undo the choice.
- **Suite icons** are the Maya set in `examples/images/apps/` (from Workbench's `apps/*/src/icon.svg` and the Maya icon set). Preferences and Viewer, which had no artwork in the set, have stand-ins drawn in the same palette and grid; they need the icon designer's eye.
- **The image is decoration** (`alt=""`): the name is the link's text.

## Changing a shortcut

Each shortcut has options, as a widget has: a `⋮` button that shows on hover or focus, and always on touch screens. Its menu has **name, icon and colour…** and **unpin**.

The dialog shows the shortcut as it will look, on the home screen's own background, and changes apply at once, as settings do in Preferences:

- **Name**, edited in place.
- **Icon:** the app's icon, the site's icon (only when it has one), the first letter, or a picture of your own (the device's file picker).
- **Background:** none (the home screen shows through), the app's own (only when it gives one), or a colour with the [colour picker](colour-picker.md): the palette first, any colour through the device's colour dialog.

## Adding a link

**add a link…** in the corner menu opens a dialog with one address field. Pasting a link anywhere on the home screen, or dropping one on the screens, opens the same dialog with the address filled in, so a stray paste never adds anything by itself. The dialog previews what the link says about itself (its name, icon and background, read from its manifest or page) and says when the site gives only a small icon or none. **Add** puts it on the screen in view and says so in a toast.

## Still open

- Reading the metadata for real: which icon to prefer from a manifest (the largest `any` purpose icon, then `maskable` with its safe zone, then `apple-touch-icon`, then the favicon), and what to show while it loads.
- Where a picture of your own is kept (in the pod, beside the workspace) and how it syncs.
- Moving shortcuts by keyboard and touch, which Workbench already has.
