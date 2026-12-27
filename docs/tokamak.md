# Solid Design · Tokamak Edition

This is an experimental web interpretation of [Niccolò Venerandi’s proposal](https://thelibre.news/a-proposal-for-a-new-kde-styling-system/). It keeps the HTML contract of [solid-design at 6e3e2d7](https://github.com/muze-labs/solid-design/tree/6e3e2d7d9471906e566a9aa4f61f00f3f433acfb). The [Tokamak design specification](https://nicco.love/tokamak/design/) guides appearance. The [KDE Human Interface Guidelines](https://develop.kde.org/hig/) guide the remaining decisions. This is an independent experiment. Use this page as the visual reference where upstream notes describe earlier styling.

## Try it

Choose Tokamak in the guide or in Preferences. Metro is the default. See [Switching designs](design-languages.md) for the API.

Run `npm ci` and `npm run dev`. Open the URL printed by the server. With prebuilt files, any HTTP server serving the project root works at `/examples/`. For a minimal installation, unpack `solid-design-kit.zip` at a web root. The kit includes a working index page, the foundation CSS, bundles, font, icons and licences.

The guide has 37 component sections, a material reference, a playground and a gallery. The playground saves its sample folders and controls in browser storage when you select Save. Its Reset affects only that sample. Appearance is shared with the demos. The apps simulate storage, identity and sharing using sample data.

## Migration

1. Keep the existing foundation stylesheet. Add the paired Workbench stylesheets and update the script. The classic script still exposes `SolidWorkbenchDesign.init()`. The module exports individual CSS sheets and enhancements.
2. Keep the `solid-theme` boundary, component names, buttons, links, input types, labels and IDs. Keep the Feather sprite path. Noto Sans is self-hosted in the guide. Consumers can use their own font through `--solid-font`.
3. Review local rules for headings, heights, command bars, corners, pivots, native controls and backgrounds. The existing named accent classes and custom accent still apply. Test custom accent contrast on raised buttons as well as text links.
4. Recheck keyboard sequence wherever visual placement changes. A browser follows DOM order, including when a toolbar or tab strip moves via CSS. The shared app shell retains its previous source order for compatibility.

## Choosing a navigation pattern

| Existing pattern | Use in this edition |
| --- | --- |
| `solid-pivot` | Fixed related views such as General, Sync and About. Keep fragment links. The enhanced tablist supports arrows, Home, End and swipe. Hide a single redundant header. |
| Page-level tabs | Above the page on wide screens. Below the content under 40rem. The bar is in the page flow. |
| `data-solid-pivot-local` | Keep a pane's tabs beside its own content, with local state independent of the selected record. |
| `solid-list-detail` | Use a leading list for many destinations or records. On compact screens open a detail and provide a way back. The guide uses a drawer for its long index. |
| `solid-command-bar` | Put primary actions above full-width desktop views. Use bottom actions on phones. Preserve scoped controls inside their own pane. |
| Open documents | A user-managed set needs distinct tab controls for closing and reordering. The fixed pivot handles navigation only. |

See [KDE layout and navigation](https://develop.kde.org/hig/layout_and_nav/) and [displaying content](https://develop.kde.org/hig/displaying_content/).

## Materials and movement

- **Pastel** uses accent-tinted opaque backgrounds and inset controls. Theme variables separate the surface, pane, chrome and well.
- **Frost** uses a tinted surface with backdrop blur for menus, headers and toolbars. Reduced transparency selects an opaque fallback.
- **Glaze** adds a restrained highlight to actionable surfaces. A shared pointer listener updates only the pointed control on animation frames. Touch and keyboard users get static feedback.
- **Veil** softens inactive content behind a modal. Focus and dismissal follow the native dialog model.
- **Motion** uses a sampled damped easing curve and a 4.5rem directional offset for tab transitions. Reduced motion suppresses transitions. The material and animation treatments approximate the proposal within browser CSS.
- **Icons** keep existing Feather symbol IDs and Workbench app art. The companion sprite supplies original drawings with thin strokes, tinted fills and action badges. Unchanged symbols retain their Feather artwork. The launcher retains Workbench widgets and their grid sizes.

## Verification

Run `npm test`. The check compares the emitted class names and SHA-256 digests of the 37 source specimens and two alternate live specimens against the reviewed baseline. It also checks guide sections, the classic CSS against the module export, and the starter archive. Captions and accessibility hints can change independently of the HTML structure. The compatibility check tracks both the reviewed text and the tag structure. A new component can add classes. An intentional change to a reference file requires reviewing and updating its digest.

For visual review try repeated arrow presses in Tabs, then the nested tabs in Preferences. In Files compare narrow and wide layouts. On the overview create a folder, filter the list, save, reload and reset. Switch the colour scheme, high contrast and reduced motion. Check the browser Back button, Ctrl/Cmd K search and phone drawer. These checks complement the automated contract test.
