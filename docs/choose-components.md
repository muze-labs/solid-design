# Choose components by task

Start with the action the person wants to take. Follow the design notes for
the interaction and the example for the structure. To try it in the
[component guide](../examples/index.html), use the component snippet's filename without
`.html` as the fragment, such as [#context-tools](../examples/index.html#context-tools).
For the full Film programme, use [#data-grid](../examples/index.html#data-grid).
The [component index](README.md) lists the underlying styles and scripts.
Check the [CSS bundles](css-bundles.md) for every component the app can show, including dialogs and error states.

## Edit, inspect and review a document

| What the person wants to do | Design notes | Example |
| --- | --- | --- |
| Read or write an article with headings, lists and quotations | [Prose](prose.md) | [Document](../examples/parts/prose.html) |
| Rename the current document in place | [Editable title](title-edit.md) | [Title input](../examples/parts/title-edit.html) |
| Format selected text with a single floating row | [Floating toolbar](toolbar.md) | [Selection commands](../examples/parts/toolbar.html) |
| Open Text, Align or Block groups, dock tools, or reach overflowing commands | [Dockable toolbar](context-tools.md) | [Invitation editor](../examples/parts/context-tools.html) |
| Keep the document open while showing notes, an outline or an inspector | [Side panels](side-panel.md) | [Panel toggles](../examples/parts/side-panel.html) |
| Fit outline and inspector around an editor, or resize a bottom pane | [Adaptive panes](workspace.md) | [Workshop](../examples/parts/workspace.html) |
| Follow a formula back to its inputs or explore a branch in revision history | [Connected lists](trail.md) | [Fee calculation](../examples/parts/trail.html) |
| Review changes between two revisions, including changed results | [Compare changes](comparison.md) | [Quotation](../examples/parts/comparison.html) |
| Reply to a comment or collapse a thread | [Threaded comments](comments.md) | [Discussion](../examples/parts/comments.html) |

**Review a quotation.** To answer “Why did this total change?”, show the
fees that make up the total in a connected list beside the quotation.
If both versions are available, use a comparison to highlight which fees
changed.

**Toolbar example.** A request to “add alignment to the editor” may need just
a group in the existing contextual toolbar. Keep the primary row still, the
docked popup compact and room below the last line outside exported content.
Test clearing a selection separately from opening the tools with Ctrl+Space.
See [Documents](../examples/documents.html) for the surrounding layout.

## Navigate and place commands

| What the person wants to do | Design notes | Example |
| --- | --- | --- |
| Find the title, account corner and main scrolling area | [App shell](app.md) | [Page frame](../examples/parts/app.html) |
| Run frequent actions for the current view, such as Save or Undo | [Command bar](command-bar.md) | [View commands](../examples/parts/command-bar.html) |
| Open More or choose an action from a button | [Menus](menu.md) | [Anchored popover](../examples/parts/menu.html) |
| Switch between peer views of the same subject | [Pivots](pivot.md) | [Tabs](../examples/parts/pivot.html) |
| Go back up a folder or location hierarchy | [Breadcrumbs](breadcrumbs.md) | [Path](../examples/parts/breadcrumbs.html) |
| Open a record from a list and return to the same row | [List and detail](list-detail.md) | [Master and detail](../examples/parts/list-detail.html) |
| Jump to a letter, month, year or chapter without losing the reading position | [Semantic zoom](semantic-zoom.md) | [Three indexes](../examples/parts/semantic-zoom.html) |
| Preview a file or run another app inside a pane | [Embedded view](view.md) | [Viewer frame](../examples/parts/view.html) |
| Show a small live widget from another app | [Embeds](embed.md) | [Host states](../examples/parts/embed.html) |
| Choose an existing file, a folder or a Save As destination | [App-frame dialog](panel.md) | [Example picker](../examples/parts/file-picker.html) |

Use [Files](../examples/files.html) to see a list, details and preview
together. The picker uses simulated storage. A host app supplies its own
file access. A month index in [Bookmarks](../examples/bookmarks.html)
navigates a dated list. Scheduling an appointment requires more behaviour.

## Browse and organise items

| What the person wants to do | Design notes | Example |
| --- | --- | --- |
| Scan items by letter, date or category | [Grouped list](grouped-list.md) | [Groups](../examples/parts/grouped-list.html) |
| Combine multiple sources and identify where a value came from | [Collections](collections.md) | [Collection filters](../examples/parts/collections.html) |
| Act on an item without opening its detail | [Row actions](row-actions.md) | [Row menu](../examples/parts/row-actions.html) |
| Browse previews with separate labels below each item | [Cards](cards.md) | [Preview gallery](../examples/parts/cards.html) |
| Locate the current slide or page in a sequence | [Thumbnail strip](strip.md) | [Numbered previews](../examples/parts/strip.html) |
| Reorder a list, queue or strip by dragging or using move buttons | [Reordering](reorder.md) | [Reorder mode](../examples/parts/reorder.html) |
| Identify a person or other record | [Record head](record-head.md) | [Identity and subtitle](../examples/parts/record-head.html) |
| Call, email or open a link from an individual record | [Action rows](action-rows.md) | [Actions with values](../examples/parts/action-rows.html) |

## Plan work and organise media

| What the person wants to do | Design notes | Example |
| --- | --- | --- |
| Find events, compare hourly schedules, check overlaps or move and resize events | [Calendar](calendar.md) | [Month, week and day](../examples/parts/calendar.html) |
| Browse photos, videos and album covers by their artwork with captions over the images | [Media cards](media-cards.md) | [Justified gallery](../examples/parts/media-cards.html) |
| Compare films by title, poster and duration, then order a shortlist | [Media list](media-list.md) | [Viewing order](../examples/parts/media-list.html) |
| Prioritise tasks and move them between stages | [Kanban board](kanban.md) | [Festival preparations](../examples/parts/kanban.html) |

Use a date input to fill one field. For the reasoning behind the hour scale, see the
[calendar view research](calendar-research.md). For a [slide sequence](../examples/presenter.html),
a strip keeps the main slide in view. Give every drag a tap and keyboard
alternative. Use one controller for the drop and the matching Move action.

## Read and edit structured data

| What the person wants to do | Design notes | Example |
| --- | --- | --- |
| Read a few rows or compare values without editing | [Native table](data-grid.md) | [Plain table](../examples/parts/grid-table.html) |
| Sort or filter while preserving the original order | [Data grid](data-grid.md) | [Sort and filter](../examples/parts/grid-sort.html) |
| Select cells, paste values and correct invalid edits | [Grid editing](data-grid.md) | [Editable cells](../examples/parts/grid-edit.html) |
| Fold sections of a table with totals | [Tree grid](data-grid.md) | [Grouped screenings](../examples/parts/grid-tree.html) |
| Change artwork shared by multiple records | [Grid actions](data-grid.md) | [Posters](../examples/parts/grid-posters.html) |
| Jump through many rows with wrapping text | [Measured rows](simplyflow-grid.md) | [Virtual grid](../examples/parts/grid-virtual.html) |
| Display a fixed-height window on a SimplyFlow list | [Model and scrolling](simplyflow-grid.md) | [Virtual table](../examples/parts/grid-simplyflow.html) |
| Combine editing, grouping, calculations and undo | [Grid host API](data-grid.md) | [Film programme](../examples/film.html) |

For one record with repeating properties, use the editable record below.
For spreadsheet-style interaction, inspect [the grid host](../examples/film.mjs)
and [its model adapter](../examples/film-flow.mjs). The grid needs
`createDataGrid(root, host)`. The host owns validation, transactions and data.

## Enter values and give feedback

| What the person wants to do | Design notes | Example |
| --- | --- | --- |
| Edit a contact's properties in place with automatic saving | [Editable record](record.md) | [Property lines](../examples/parts/record.html) |
| Complete a separate step with Save and Cancel | [Forms](form.md) | [Form groups](../examples/parts/form.html) |
| Type or search with a visible label | [Fields](field.md) | [Inputs](../examples/parts/field.html) |
| Choose a value or change a setting immediately | [Choices](choices.md) | [Radio, checkbox and switch](../examples/parts/choices.html) |
| Pick a palette or custom colour | [Colour picker](colour-picker.md) | [Palette](../examples/parts/colour-picker.html) |
| Make a decision before continuing | [Panels and dialogs](panel.md) | [Dialog](../examples/parts/panel.html) |
| See that an operation is running | [Progress](progress.md) | [Busy and measured states](../examples/parts/progress.html) |
| Get brief confirmation or an Undo action | [Toast](toast.md) | [Transient feedback](../examples/parts/toast.html) |
| Resolve an error that needs attention | [Alert](alert.md) | [Persistent feedback](../examples/parts/alert.html) |
| Understand local changes, sign-in or a conflict | [Sync states](sync.md) | [Status and recovery](../examples/parts/sync.html) |
| Understand an empty list or a search with no matches | [Empty states](empty.md) | [Next action](../examples/parts/empty.html) |

**Explain where an edit was saved.** A person edits a contact while offline.
If the app saved the edit locally, show “Saved on this device”. Once the
remote save succeeds, name the destination, such as “Saved to your pod” in
a [Solid](https://solid-project.org/) app or “Saved to the team address book”
in a shared directory.
If signing in is required, pair the sync indicator with a persistent alert
and a sign-in action. Reserve toasts for messages people can safely miss.

See [People](../examples/contacts.html) for records, [Preferences](../examples/preferences.html)
for settings and [Sharing](../examples/share.html) for choosing recipients.

## Match the host's visual language

Keep [the host's theme](theme.md) and [design switching](design-languages.md).
Use [headings](heading.md) with the [heading examples](../examples/parts/heading.html),
[buttons](button.md) with the [button examples](../examples/parts/button.html)
and [accent tokens](accents.md) with the [colour examples](../examples/parts/accents.html).
Check the existing markup in the host's supported designs before adding
app-specific style rules.
