# Solid Design components

Use these patterns to build apps for the [Solid ecosystem](https://solid-project.org/)
and the wider web.
[Choose a design by task](choose-components.md) to find the relevant notes
and editable examples, or browse by component below.

This page describes the Metro defaults. See [switching designs](design-languages.md) and [Tokamak conventions](tokamak.md) for the alternative presentation.

How to use each component: its markup, when to use it, why it works the way it does, and any optional JavaScript hooks. The CSS in `src/` keeps only short comments that point here. The [component guide](../examples/index.html) shows each one live.

## Theme and foundations

- [Choose CSS bundles](css-bundles.md) for a page or application
- [Theme](theme.md): `src/theme.css`
- [Colors](accents.md): `src/accents.css`
- [Headings](heading.md): `src/heading.css`
- [Buttons](button.md): `src/button.css`

## App and navigation

- [App shell](app.md): `src/app.css`
- [Command bar](command-bar.md): `src/command-bar.css`
- [Menus](menu.md): `src/menu.css`
- [Breadcrumbs](breadcrumbs.md): `src/breadcrumbs.css`
- [Tabs](pivot.md): `src/pivot.css`
- [List and detail](list-detail.md): `src/list-detail.css`
- [Side panels](side-panel.md): `src/side-panel.css`
- [Semantic zoom](semantic-zoom.md) — jump by letter, month or chapter and return to your place
- [Embedded view](view.md): `src/view.css`
- [Embeds, the host's side](embed.md): `src/embed.css`

## Documents

- [Long-form text](prose.md): `src/prose.css`
- [Editable title](title-edit.md): `src/title-edit.css`

## Lists and collections

- [Grouped list](grouped-list.md): `src/grouped-list.css`
- [Threaded comments](comments.md): `src/comments.css`, `js/comments.mjs`
- [Collections](collections.md): `src/collections.css`
- [Row actions](row-actions.md): `src/row-actions.css`
- [Cards](cards.md): `src/cards.css`
- [Thumbnail strip](strip.md): `src/strip.css`
- [Reordering](reorder.md): `src/reorder.css`

## Planning and media

- [Calendar](calendar.md) — month, agenda, week and hourly day views, with [research on calendar views](calendar-research.md)
- [Media cards](media-cards.md) — a justified gallery of photos, videos and album covers with overlaid captions
- [Media list](media-list.md) — compare and reorder films in a shortlist
- [Kanban board](kanban.md) — move tasks between stages and copy titles across windows

## Records

- [Record head](record-head.md): `src/record-head.css`
- [Action rows](action-rows.md): `src/action-rows.css`
- [Editable record](record.md): `src/record.css`

## Input

- [Text fields](field.md): `src/field.css`
- [Choices](choices.md): `src/choices.css`
- [Colour picker](colour-picker.md): `src/colour-picker.css`, `js/colour-picker.mjs`
- [Forms](form.md): `src/form.css`
- [Floating toolbar](toolbar.md): `src/toolbar.css`

## Editing and review

- [Data grid](data-grid.md) — `src/data-grid.css`, `js/data-grid.mjs`
- [Dockable toolbar and scrolling command rows](context-tools.md)
- [Adaptive panes and dividers](workspace.md)
- [Compare changes](comparison.md)
- [Connected lists](trail.md)
- [Questions for later trials](interaction-research.md)


## Messages and dialogs

- [Progress](progress.md): `src/progress.css`
- [Toasts](toast.md): `src/toast.css`
- [Alerts](alert.md): `src/alert.css`
- [Sync states](sync.md): `src/sync.css`
- [Empty states](empty.md): `src/empty.css`
- [Panels and dialogs](panel.md): `src/panel.css`

Example apps with notes of their own:

- [Account, profile and sign-in](account.md): `examples/account.html` and the corner of every app
- [Sharing](sharing.md): `examples/share.html`, and share… in Files
- [Documents](documents.md): `examples/documents.html`
- [Bookmarks](bookmarks.md): `examples/bookmarks.html`
- [Presenter](presenter.md): `examples/presenter.html`
- [Notebook](notebook.md): collections and states in `examples/notebook.html`
- [Launcher icons](launcher-icons.md): shortcuts in `examples/launcher.html`

Reviews and explorations:

- [carlOS review](carlos-review.md): WP8 design-system extensions and app UX patterns from `trycarlos/carlos`
