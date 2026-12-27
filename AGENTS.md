# Solid Design for agents

The visual guidance below describes Metro, the default. Keep shared markup and Feather symbol IDs compatible with all five designs. See [switching designs](docs/design-languages.md) and [Tokamak conventions](docs/tokamak.md). Run `npm test` after changes.

Solid Design is a style guide for the [Solid ecosystem](https://solid-project.org/)
and the wider web. Use “Solid” for the ecosystem of apps and data pods and
“SolidJS” for the JavaScript framework. Treat these as independent choices.

Describe each pattern in terms of the task it helps
someone complete. Show how to use it with ordinary HTML and CSS, and explain
which interactions require JavaScript. Keep the guidance useful across
frameworks and storage services. The components target current browsers.

The example apps illustrate design choices. Treat details specific to Solid
Workbench as examples of applying the guide. Keep the distinction between
a UI pattern and an app's data or protocol requirements clear.

The [README](README.md) explains the goals, setup and links to every component's documentation in [docs/](docs/README.md). The [component guide](examples/index.html) shows each component live, with its markup. Run `npm run dev` and open <http://127.0.0.1:8000/>; the pages need the server, not `file://`.

## Before designing or changing UI

Start with [Choose components by task](docs/choose-components.md).
Read the matching component notes and authored example, then inspect the
enhancement if behaviour changes. Reuse the prepared interaction and its
accessibility behaviour. If it does not fit, identify the missing behaviour
before introducing a new pattern. Add a task entry for each new component.
The [Solid Design skill](skills/solid-design/SKILL.md) also covers adopting
these designs in a host app.

## Where things are

| Where | What | Notes |
| --- | --- | --- |
| `src/*.css` | The components, one file per family | Comments are short: why a rule exists, and a pointer to the component's docs. |
| `docs/*.md` | Component documentation | Markup, use and the reasons behind each component. Treat these as the API documentation. |
| `js/*.mjs` | Optional enhancements | `SolidWorkbenchDesign.init(root)` enhances everything under `root`, and is safe to call again on new content. |
| `dist/` | Built bundles | Generated: don't edit. `npm run build` writes them; `npm run dev` rebuilds on change. |
| `examples/parts/*.html` | Guide fragments | Edit these and `examples/guide.template.html`, not `examples/index.html`, which is generated. |
| `examples/*.html, *.js, *.css` | Example apps: People (`contacts`), Files, Viewer, Documents, Presenter, Profile, Account (`account.html`, `account-app.js`; the corner in `account.js`), Sharing (`share.html`, `share-app.js`, `share-data.js`; the dialog in `share-dialog.js`), Bookmarks (`bookmarks.html`, `bookmarks.js`, `bookmarks-data.js`), Zett, Notebook, Launcher, Preferences (`preferences.html`, `preferences-app.*`), and embeds (`embeds.js`, `embed.*`, `embed-page.js`) | **Mockups of design and navigation, not implementations.** |

The example apps' data, pods, files index, capability bus and saving are pretend: in-memory data, `localStorage`, one page standing in for many apps. Copy their markup, layout and interaction. Don't copy their data handling as if it were a real Solid client.

## Using it in an app

- **Load order.** Load The DS first, then [core and an optional feature sheet](docs/css-bundles.md) or the complete stylesheet. Keep a Metro fallback for each link when switching designs.
- **Theme.** Put `solid-theme` on the app's root. `ds-lightmode` or `ds-darkmode` forces a mode; otherwise the system setting applies.
- **Your styles go in `@layer page`.** The extension keeps The DS layer order: reset, setup, theme, base, component, page, utility.
- **Accent.** Change it with a `solid-accent-<name>` class (twenty names), or set any colour as `--solid-accent` together with `solid-accent-custom`. Don't hard-code colours that the tokens already provide.
- **Scripts are optional.** Everything works as plain HTML and CSS; `init()` adds focus handling, selection and keyboard support.
- **Icons** come from the Feather sprite at `/assets/feather-icons.svg`.

## Settled choices, and why

### Look

- **Windows Phone 8 (Metro), made accessible.** The look is flat and led by type: light weights, lowercase titles and commands, one accent colour, square shapes. Values that fall short of WCAG AA contrast in the original are adjusted. Don't add rounded corners, shadows or gradients to app surfaces.
- **Colour carries meaning, so use it sparingly.**
  - The accent is for interaction and the current item.
  - Collections (such as address books) are coloured like lines on a metro map, and never in the accent colour; a collection whose colour is close to the accent moves to another.
  - Initials where a photo is missing sit on grey, because they aren't buttons.
  - Show a collection's colour only where it tells something: in the list notes, and on lines of a combined record.
- **Exact alignment.** In a grouped list, line up row pictures with the Semantic Zoom heading and keep a consistent gap between each picture and its label. The header's bottom padding grows with the title size, so the title's descenders keep about 2px clear of content scrolling underneath.

### App shell and navigation

- **The title stays at the top; commands go in the app bar at the bottom.** The header sticks, and its context line scrolls away. Global controls sit in the slanted corner at the top right. The corner menu lists its common items first, then workspaces.
- **Where a detail's contents need the room, the header heads the list pane** (decided 30 November, Files first): the detail then starts at the top beside the corner, which keeps the account name on wide screens. Every bottom bar, also inside an embedded view, meets the bottom of the viewport.
- **Fragment links own navigation.** List and detail is a `:target` pattern: a row is a link to the detail's id. Scripts add focus and selection but never replace the link. Back and Forward work, and you can link to any record.
- **A detail's actions are text buttons at the top**, sticky, with a More menu (Back, the main action, More). Toolbars belong to the pane they act on; don't stack toolbars, and bars at the bottom stay at the bottom.
  - **A detail's head is frugal and reads as a WP8 page title** (`solid-detail-head`, decided 30 November): a small context line (who can open it) level with the corner's account name, so it reads as part of the system; then the title; then views (pivot headers) with the actions at the end of their line. Without views the actions share the title's line, below the corner. No separate kind line: the list and the views say what it is.
  - **Actions that don't fit fold into one ⋮ More**, as on a row, which then lists them all.
  - **Back shows only on keyboard focus beside the list**, as the list is the way back there; on a phone it always shows, or is in the folded menu.
  - **The context line scrolls away as the contents scroll** (`data-solid-scrolled`); it isn't vital. A view in a frame doesn't report its scroll, so there it stays.
  - **A view spans the detail pane, toolbars included:** it keeps its own margins, so the pane adds none.
  - **An app embedded as a view drops what the host already has:** its own actions, the way back and its list.
  - **A file's name is not edited in place.** The detail's title is plain text, larger than its views; rename is in the row menu and the detail's More, and asks for the name in a dialog, as new folder does.
- **Search sits behind a "search" command** in the app bar, the same in every app, not as a permanent field.
- **Gestures never replace visible controls.** When you add swipe or scroll gestures, keep the button that does the same thing.
- **Dialogs.**
  - A dialog opened from a dialog takes its place: one backdrop, not a darker stack.
  - A dialog's close button sits in its own `<form method="dialog">`, so Enter in a field submits the form instead of closing the dialog.

### Data: people deal with things, not files

- **Collections, not file pickers.** In an app such as People, several resources (files) together form one list, but no one should have to think about files.
  - Each entry shows where it comes from; a filter per collection is remembered per workspace.
  - Each workspace has its own default set of collections: an app preference, so switching workspace switches context.
  - Collections from other workspaces can be shown for now, and any file can be opened and optionally added.
- **Combining records is visual only.** Records with the same URI, the same WebID, or a link with `owl:sameAs` show as one contact. Each record stays in its own resource, and changes go back to the resource they came from.
  - `sameAs` links can be edited and removed.
  - Lines from a collection shared with you to read show, locked.
  - On a combined card each value and action names its collection under it, in its colour (`solid-collection-source`): the name tells, the colour links it to the list.
- **An empty list says why.** A search that found nothing, collections that hold no one yet (with a way to add the first, and where it goes) and no collections shown (with a way to choose them) each have their own state.
- **Records link, not name.** A person links to an organisation *record*, so other apps, such as project management, can follow the link.
- **Pods belong to workspaces.** Files starts at a pod; there is nothing above it, and you switch pods as you switch collections.
  - There can be several search indexes. The files index lives in your pod, with a local copy.
  - App manifests declare the media types an app opens and the **shapes** it finds in linked data. A Turtle file is matched against those shapes when it is shown, and the result is indexed.
- **Views follow what a file holds.** Every file has views from the apps that take it, plus text and Zett for linked data. The view chosen last is remembered per kind of file. Files and the Viewer share this (`examples/files-views.js`).

### Files, uploads and the Viewer

- **An upload is a change like any other.** It is kept on the device at once and synced, with the sync states in its row and a progress bar while it is sent (`solid-row-progress`). A pod that refuses it, for example because it has no room, is "not saved", with the reason and a way to remove it; offline, it waits. A name that is taken asks once: keep both, replace or skip.
- **Upload in the picker is an open request.** The picker uploads into the folder it shows; in open mode one uploaded file you can open is chosen once sent.
- **A link that finds no file says why, as each needs something else:** moved (followed, and said so), deleted (a note in its folder says when, so links end there), not shared with you (whose it is, and its address to ask for access), a storage that does not answer (not a failure: try again later), and nothing there (check the address). Deleting and moving leave those notes, following PDS Interop link metadata.
- **A folder you may not read stays in its list**, with a lock and "not shared with you", and opens to that state, not to an empty folder. Search doesn't look inside it.
- **A view that fails says so in its place** (`src/view.css`), with try again and another way to the file; a view of something not shared with you is `blocked`, without try again.
- **The Viewer** shows one file on its own page, or in another app with `?embedded`. Its actions are buttons at the top, as on a detail page, so a view's own bar is the only one at the bottom.

### Preferences

- **WP8 `system` / `applications` pivot inside a responsive list-detail layout.** Preferences works both as a standalone app (`examples/preferences.html`) and embedded inside a wide modal frame dialog (`solid-form-dialog solid-frame-dialog solid-dialog-wide`).
  - The `system` pivot holds shared and workspace-level sections (**appearance**, **accessibility**, **workspaces**, **language & region**, **opening & default apps**, **storage**, **about & diagnostics**), each row showing a live summary note (`solid-row-note`).
  - The `applications` pivot lists individual apps (Launcher, People, Files, Profile, external contributed apps via `solid-view`).
  - Search sits behind a `search` command in the bottom bar and filters across both pivots; `ArrowUp` / `ArrowDown` / `Home` / `End` navigate between sections (`js/list-detail.mjs`).
- **Highlight colour leads with the palette plus custom colour.** Appearance uses `solid-colour-picker` (default adaptive blue + 20 WP8 accent tiles + native `<input type="color">` tile wired to `solid-accent-custom` and `--solid-custom-accent`), alongside flat visual theme cards (browser default, light, dark) and workspace background presets.
- **Settings apply immediately** with the unified sync mark (`solid-sync`) and conflict review under the section heading, and always state their scope (all apps & workspaces vs. selected workspace without switching the active workspace).

- **Apps have no preferences of their own.** An app's preferences are its section of the Preferences app, opened in the same wide dialog as from the Launcher, at that section (`preferences.html?embedded&app=people`, `examples/preferences-dialog.js`). Name the section with `?app=`, not a fragment: inside the frame a fragment stays `:target`, so its section would show beside every other one.

### Launcher icons

- **Any app's icon in full colour on a transparent cell** ([docs/launcher-icons.md](docs/launcher-icons.md)). A background only when the app's manifest or the link's metadata gives one, or the person picks a colour. A favicon keeps its small size; no icon shows the first letter; a picture of your own fills the cell.
- **Adding a link always goes through the add dialog**, also when pasted or dropped on the home screen, with a preview of how it will look.

### Documents

- **Notes are kept in layers** ([docs/documents.md](docs/documents.md)): My notes, private in your pod, and shared layers such as Project review, each with its own colour and shown or hidden as one. The composer says who will read a note; a note syncs like any other change.
- **Reading modes keep your place:** one after another, one at a time, or two side by side, at page width or whole page. Pages are paper, white in light and dark alike.

### Presenter

- **A slide has a title and one more region: text, or a view drawn by the app that keeps it** ([docs/presenter.md](docs/presenter.md)), as an embed that stays up to date. Thumbnails show a view as its app's icon and name.
- **Opened without a deck, Presenter starts one on this device,** from a template, until it is saved to a pod. Presenting is on this device: full screen, slides on black.

### Profile

- **Profile is your public profile, and says so.** It is the document at your WebID, which anyone can read. It reads like a contact card and edits in place like one, with the sync states under the name and "discard changes" while a change has not reached the pod.
- **Profile stays small.** It holds what Workbench's Profile already edits (name, nickname, pronouns, role and organisation, phone, email, website, address, birthday, about me, colours), plus accounts elsewhere and a QR code of your WebID to share. A CV, skills and languages, which SolidOS also puts in the profile, wait for an app of their own. People you know (`foaf:knows`) are chosen from People. Anything else in the document shows under "more" and is kept.
- **Colours lead with the palette.** Profile's background and highlight are chosen with the colour picker (`src/colour-picker.css`): the accent colours first, then any other colour by the device's own dialog. Initials in Profile and People show a person's colours, with black or white text where their highlight would be hard to read.
- **Your own card in People** is the first row, above the index, and out of a search. It shows your public profile's lines with "public profile" as their source, and links to Profile to edit them.

### Account and sign-in

[docs/account.md](docs/account.md) has the markup and the reasons.

- **The corner's name opens your public profile; its status button opens Account.** Both are frame dialogs that host one app each (`profile.html?embedded`, `account.html?dialog`), as Solid Workbench's capability and Account dialogs do, so every app shows the same Profile and Account. The host draws only the close button and the view states. Links to Profile, such as on your own card in People, open the same dialog.
- **The corner says the connection** in icon and words: connected, offline, disconnected, sign in again (in the sign-in colour), or "sign in" in place of the name when no one is.
- **Account explains each way of leaving,** because they differ: disconnect pauses syncing, switch account signs in as someone else with their own things kept apart, log out leaves this device. Log out asks whether to keep your things on the device or remove them, and says first what hasn't synced.
- **An ended sign-in doesn't interrupt.** The corner and the sync marks say it, and their sign in goes to the provider.
- **Someone who hasn't signed in is welcomed** when an app opens: what a pod is in one sentence, then sign in, get a pod, or not now (work on this device). Signing in takes a WebID, a pod's or a provider's address in one field, with accounts used on the device first, and happens at the provider.
- **No provider is chosen for you.** Get a pod lists providers from a public directory, with who runs them and where, plus your work or school and your own server; the account is made at the provider, in a new tab, and you come back to sign in.

### Sharing

[docs/sharing.md](docs/sharing.md) has the markup and the reasons. This covers people with a WebID; inviting by email or phone, through an invitation provider as in Workbench's sharing design, comes later.

- **One Share dialog for every app,** as Workbench's sharing capability: the app gives the address (`data-share`), Share does the rest. On a page of its own, Share is the overview: people, things, and what is shared with you.
- **People are chosen from People** with a `<datalist>` of those with a WebID, labelled by it, or a pasted WebID. Typing the name of someone without one says so and what to do.
- **Levels say what someone can do, and match what the pod grants exactly:** can view (Read), can edit (Read, Write), can edit and share (Read, Write, Control). Public is a switch for viewing only, with its consequence under it.
- **Following a folder or sharing of its own is always said,** because WAC inheritance surprises people: a change to an item that follows its folder copies the folder's sharing first, and says that the folder's changes no longer reach it; "share like the folder again" undoes that. A folder lists the items its sharing doesn't reach.
- **Sharing takes a button; changes and stopping apply at once,** stopping with undo in the row. It says when someone can still open it because it is public. People aren't told yet, and the dialog says so, with the address to send.
- **Someone else's file** says who shares it with you and to ask them; there is no form.

### Bookmarks

[docs/bookmarks.md](docs/bookmarks.md) has the screens and the reasons; Workbench's Social Bookmarks design has the product.

- **Who can read a bookmark is who can read its collection** (decided 29 November). A collection is one file with one audience, set with the Share dialog; saving chooses the collection, and says who will read it. Saving to a public collection first shows exactly what anyone will read.
- **A save keeps its date.** Editing never changes it; bookmarks that never had one show "date unknown", last.
- **Each save is its own record.** Tags and "also saved by" show saves of the same page together, each with its owner's words. Someone else's bookmark is saved as your own, with a link to where you found it.
- **Large collections:** the app opens on recent (opened lately, kept on the device, and popular among those you follow). Saved and Tags use [Semantic Zoom](docs/semantic-zoom.md) by month and initial respectively. A month is a resource per collection, loaded as it comes into view. Search stays a command in the app bar.
- **Who you follow lives in feeds,** above what's new from them: people and saved feeds in one collapsible group, with no view of their own.
- **Following is reading:** their saves in feeds is a switch, and each of their collections a checkbox for tags and search. They aren't told.
- **Feeds and tags read as a reader, a month at a time:** a saved feed, a person, your own feed and a tag open in the detail as entries with icon, title, summary and, for saves, the note (a tag groups each month's saves by page). The month is an accent tile that opens every month as tiles, so any month is two taps away. Search looks in every month, as in the list: a search command in the detail's own bar at the bottom, the field opening directly above it. Your own feed can be read as anyone or as each person it is shared with.
- **Title, summary and icon come from the page and are kept in the bookmark.** The link metadata service gives title, description and icon; the assistant, when there is one, only suggests a summary, and the bookmark keeps who wrote it. Without an assistant the summary is written by hand, starting from the page's description if it has one.

### Linked data, viewing and editing

- **Cards use friendly names only.** A record shows as lines of a property and its value, the Zett card model, so any linked data can show. Technical terms (`schema:memberOf`) stay in the data for later and don't show in views. A property with several values is one line per value in the data; the card shows them together.
- **Rows that act come first** on a card (`src/action-rows.css`), under the record head (`src/record-head.css`): call, text, email, visit, map, view public profile, as on a phone.
- **Editing is a mode, in place.** Edit is a toggle (in the app bar, and Edit/Done on the card). While it's on, every record you open shows its editor where its card was. You can still navigate, and changes save as you go: no dialogs, no save button per record.
- **Editors follow Zett's model,** built with the editable record component (`src/record.css`), which People's editor and Zett's sheet both use.
  - Lines that read as text until you're on them.
  - Enter in a value adds a line; Enter in a property moves to its value.
  - Up and down move between lines in the same column; Backspace on an empty line removes it.
  - Each group keeps a visible "add" button, and each line a remove button.
- **Autocomplete is the browser's `<datalist>`.**
  - Use one list per part of the screen. Fill it with the values already in use, most used first, then defaults, and refill it after saves.
  - A property's list of values follows the property. Option labels can describe values, such as record addresses.
  - Don't build a custom suggestion popup, even though the native one can't be styled yet.
  - Once the user has typed and the list has other matches, up, down and Enter belong to the browser's list; so do Alt with up or down.
- **Notebook is not a Markdown editor.** It's a document of linked-data cells: text, values, JavaScript code (with SimplyFlow signals and effects in the real app) and views of anything Files can show. Its own header scrolls away so the cells get the room.
- **Notebooks come from collections,** as people come from address books ([docs/notebook.md](docs/notebook.md)): a group per collection, the collections dialog to choose which show, and open by address. A value changed in two places shows both under the cell until you choose.

### Sync and recovery

- **One set of states in every app** (`src/sync.css`, [docs/sync.md](docs/sync.md)): saved on this device, waiting to sync, syncing, saved to your pod, offline, sign in to sync, changed in two places, not saved. Apps can name the destination ("saved to Studio contacts") but don't rename a state. *(Draft inferred from Solid Workbench design documents; needs an explicit canonical state list and explanation from Solid Workbench.)*
- **Say where, not how:** "on this device", "in your pod". When something is stuck, always say the change is kept.
- **Quiet unless it needs the reader.** Only sign-in, conflict and not saved take a colour, and they link to their recovery. Synced rows in a list show no mark.
- **A pod that doesn't answer is pending, not failed.** Failed is a refusal that retrying won't fix.
- **A conflict keeps both** until the reader chooses, in a review of what differs. A property that can hold several values offers to keep both, by default. Never drop a change from an alert.

### Embeds and widgets

- **Embeds are cross-origin iframes, always.** Apps from any domain must never run code on the host's origin. Even static HTML over a bus would need someone's script to stay live.
- **The embed's address carries only its look:** `mode` (light or dark) and `fill`, the box's colour as `oklch()`, which the embed uses with `solid-accent-custom`. Everything else goes over the **capability bus**, a MessageChannel:
  - The embed says what it wants; the host grants what to show and which addresses it may read.
  - The host serves those reads with the user's session, so embeds need no login of their own, and storage partitioning doesn't get in the way.
  - Messages: `connect`, `hello`, `grant`, `read`, `result`, `ready`, `failed`, `open`, `changed`. They're documented in [examples/embed-page.js](examples/embed-page.js).
- **The host draws the states** (`src/embed.css`), because they must be trustworthy: loading (app icon and title), failed (the reason, try again, open the app) and blocked (not shared with you, and where it is).
- **Loading order.** Embeds on screen load first. As soon as none of those is still loading, the rest start, three at a time. A sliver at the edge doesn't count as on screen.
- **Sizes come from the launcher's grid of square cells:** small 1×1, medium 2×2, wide 4×2, large 4×4.
  - Notebooks use the same heights across the column, plus "full", the app's own view.
  - The embed adapts to its box (media queries inside the frame); resizing never reloads it.
- **Shapes decide which embed fits.** An embed's manifest declares a shape, or else its app's manifest (media types) applies. Shapes cover one thing (its class and required properties), a file holding things of a class, a file of certain media types, or a folder.
  - An app shows its own data natively, and uses other apps' embeds for what it can't show.
  - When several fit, offer a choice, and remember it for that set of apps.

## Browser pitfalls we hit

- **Nested `:has()` is invalid** and silently drops the whole rule. Write `:has(> .x:target, > .x :target)`, not `:has(> .x:is(:target, :has(:target)))`.
- **Setting `location.hash` inside an iframe scrolls the page around it.** An embedded page shows its content with a class instead.
- **Firefox:** in an iframe that starts with `visibility: hidden` and is shown later, elements with their own `opacity` may not paint. Dim with `color-mix(in oklab, currentColor 85%, transparent)`.
- **`setSelectionRange` throws on email and URL fields.**
- Test in **Chrome and Firefox**. Safari hasn't been tested yet.

## Writing

- **Interface text:** plain words, lowercase titles and commands, sentences for notes.
- **Comments** in CSS stay light: say briefly why a rule exists. Put a component's markup and use in `docs/<component>.md`, and add a link to it in `docs/README.md` and `README.md`.
- **Unfinished parts:** say so in the interface (for example, "Not in this example yet") rather than leaving a dead control.

## Still open

These aren't designed yet. Don't treat their absence as a decision.

- **People:**
  - Groups.
  - "Shared with" on a contact.
  - Recent.
  - Pin to home from People and from notebook values.
  - vCard import.
  - Showing non-contact links in the editor by name rather than address.
- **Sync states:** confirm an explicit canonical list of sync states and explanations against Solid Workbench (currently inferred from Workbench design docs in [docs/sync.md](docs/sync.md)).
- **Account and sign-in:**
  - Real provider discovery and the directory the provider list comes from.
  - Moving work started on this device ("not now") into a new pod: what is asked, and when.
  - Switching between several accounts kept on one device.
  - Forgetting an account used on this device before.
  - Choosing which provider a WebID uses when its profile names several.
- **Sharing:**
  - Inviting people without a WebID, by email or phone, through an invitation provider (Workbench's sharing design).
  - Telling people something was shared with them (notifications or an inbox), and requests for access.
  - Groups, and apps you trust (`acl:origin`), in who can open something.
  - Sharing from a contact: choosing files to share with that person.
  - ACP pods, which need their own wording where they differ from WAC.
- **Bookmarks:** browser import, suggested topics, link checks and updating summaries when a page changes, date-range search, Launcher shortcuts and widgets, delete with undo.
- **Embeds:**
  - A confirmation of what an embed may read when it is pinned or inserted.
  - `changed` updates driven by Solid notifications.
  - Unloading frames far off screen.
- **Smaller items:**
  - A toast with an action.
  - Auto-scroll while dragging.
  - Safari testing.
- **Design system & WP8 extensions ([carlos review](docs/carlos-review.md)):** *(Filter for any screen size and keyboard, mouse and touch equally — `carlOS` is largely phone-only and OS-windowed.)*
  - Metro motion language: CSS list/grid turnstile cascade (`[data-cascade]`, 20ms stagger for first 8 items, cross-fade under reduced motion), build-time CSS `linear()` spring easing tokens, and optional 3D live-tile flip (all screen sizes, paused on hover/focus).
  - Tonal surface stepping (`--solid-pane`, `--solid-raised`) for multi-pane separation without borders, plus dark-mode lightness stepping for floating layers.
  - Container-width three-size-class concept matrix (`Compact` / `Medium` / `Expanded`, in `rem`), separating container width from `@media (pointer: fine)` / `(hover: hover)` input ergonomics.
  - Wallpaper-aware Launcher tile themes (`solid`, `glass`, `tinted`, `dark` cutout) across all screen sizes with clear hover/focus states, plus optional bundled OFL Selawik font evaluation.
  - Multi-select contextual command-bar swap for Files and list apps with visible `Select` button, checkboxes, keyboard/Shift-click range selection, and direct row menus (keeping dialog-based rename as settled above).
  - App UX references to adapt into responsive `list-detail` / `side-panel` layouts with full keyboard/mouse/touch support: Today/Tasks pivots & live tiles (Calendar/widgets), responsive Photos date-grouped grid & viewer, Store split detail & permission toggles (App Catalog), Messages square-corner bubbles, and "point at this" + Undo editing (Moldable IDE, with hover/keyboard targeting and desktop side panel).
