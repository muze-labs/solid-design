# Data grid

Use a table to read and compare records. Add a grid when the work involves moving from cell to cell, editing many values or navigating a large hierarchy. Try the [film programme](../examples/film.html) or the [component guide](../examples/index.html#data-grid).

## Scrolling

**Row by row** is the default. The group sticks under the header and the text stays in place until the next row reaches it. This keeps a stable reading position when scanning columns. The final page aligns to the bottom, and a row taller than the viewport can move within the viewport so its contents remain reachable.

**Continuous** follows the pixel position of the scrollbar. Pass `scrolling: 'continuous'` to `createDataGrid` in the host options, or switch an existing grid with `grid.setScrolling('continuous')`. Use `grid.setScrolling('sticky')` to return to row steps. The active cell, selection and any draft stay mounted. Scrolling is a view preference and never changes the underlying document.

Try the [default](../examples/film.html?sample=large) or [continuous](../examples/film.html?sample=large&scroll=continuous) programme. The control below the grid changes the URL in the standalone example. The embedded guide applies the choice only to that grid.

## SimplyFlow and measured rows

The [film programme](../examples/film.html?rows=synopses&sample=large) and [virtual scrolling example](../examples/index.html#grid-virtual) now use SimplyFlow by default. See [the adapter and tracking options](simplyflow-grid.md).

Pass `{measureRows:true}` as the fourth argument to `grid.update` for naturally wrapping rows. The grid calculates offset and count from the available height. Offscreen rows begin with an estimate. As the browser measures content the scrollbar adjusts. The grid keeps the top row anchored, or stays at the end if the reader is already there. Compact mode skips the height index.

The optional host callback `window(rows, offset, count, redraw)` returns a contiguous slice from the supplied projection. A deferred model calls `redraw()` when its slice changes. The grid resolves the actual start from the first returned row ID and keeps the active cell alive independently.

## Examples in the guide

[Plain table](../examples/index.html#grid-table) · [Sort and filter](../examples/index.html#grid-sort) · [Editable cells](../examples/index.html#grid-edit) · [Tree grid](../examples/index.html#grid-tree) · [Posters](../examples/index.html#grid-posters) · [Virtual scrolling](../examples/index.html#grid-virtual) · [Film programme](../examples/index.html#data-grid)

Each small example comes from one HTML fragment in `examples/parts/`. The guide displays the same fragment as source, including its module script. Copy it into a page using the Solid theme and workbench.js. The full programme has separate source panels for its HTML, controller, data model and styles. The poster examples use the illustrations in `examples/images/northlight/`.

## Keep the document independent

A day has an introduction and an ordered sequence of screenings. Each screening refers to a film by ID. The film holds its title and synopsis. The grid only shows the fields useful at the ticket desk.

- Changing a title or a poster changes all showings. Changing a price affects one screening.
- Sorting, filtering and folding produce a temporary list. Sorting stays within a day. Filtering changes totals, folding leaves them alone.
- A document renderer can walk the original days, follow each film reference and include the prose. It never needs a row number, the current selection or the rendered HTML.

The [programme model](../examples/film-data.mjs) owns those decisions. The [example controller](../examples/film.mjs) connects it to the grid. A second view can use the same records. The demo keeps changes in memory until reload.

## Minimal example

Use a labelled wrapper around a normal table for a readable fallback. Pass the wrapper to the explicit enhancement when the records are ready. The host can rebuild the view in response to edits.

```html
<div id="shows" aria-label="Screenings">
  <table class="solid-data-grid">
    <thead><tr><th scope="col">Film</th><th scope="col">Time</th></tr></thead>
    <tbody><tr><th scope="row">Paper Moons</th><td>17:00</td></tr></tbody>
  </table>
</div>
<p id="message" role="status"></p>
<script type="module">
  import { createDataGrid } from '../dist/workbench.mjs'
  const rows = [{ id: 's-12', film: 'Paper Moons', time: '17:00' }]
  const columns = [
    { key: 'film', label: 'Film', width: 15 },
    { key: 'time', label: 'Time', width: 7, edit: true }
  ]
  const read = (row, column) => row[column.key]
  const error = text => { document.querySelector('#message').textContent = text }
  const grid = createDataGrid(document.querySelector('#shows'), {
    read, display: read, error,
    commit(cells) {
      if (cells.some(c => !/^([01]\d|2[0-3]):[0-5]\d$/.test(c.text))) {
        throw Error('Use a time such as 19:30.')
      }
      for (const cell of cells) rows.find(r => r.id === cell.id).time = cell.text
      error('')
      grid.update(rows, columns, null, { focus: true })
    }
  })
  grid.update(rows, columns)
</script>
```

## Editing a poster

Select a screening and choose **Change poster**, or tap its thumbnail. The gallery previews a choice before **Apply poster** changes the shared film record. Escape and Cancel leave the record alone. Undo and Redo apply to all its showings together. Pasting text into the title leaves the poster intact.

A local JPEG, PNG or WebP stays in this tab. The example scales its longest side to at most 1,200 pixels and stores the result in memory. Thumbnails crop to the poster frame. Reloading clears all edits.

## Interaction and application hooks

- Supply stable unique row IDs and column keys. Widths are in rem. The first column fills any spare space. Set `numeric` for alignment or `choices` for a select editor. Use `editable(row, column)` to restrict an editable column.
- `read` returns the plain text used for editing and copying. `display` formats the cell. Optional `decorate(cell, row, column)` adds a thumbnail or count.
- Supply `toggle(row)` for a tree grid. Set `level` on rows, `expanded` on branches and `parent` to the parent ID on children. The host chooses which descendants appear. Supply `sort(column)` for sortable headers. Pass the current sort as `{ key, direction: 1 }` or use −1 for descending.
- `select(row, column, bounds, editing)` reports the active cell and zero-based inclusive range. An empty view has no active row. Use `grid.go(id, key)` to jump and `grid.edit()` to start editing.
- Enter applies an edit. Escape cancels. Tab applies and advances to an editable cell. Shift with arrows or click selects a rectangle. Copy and paste use plain tab-separated values without embedded tabs or line breaks.
- Validate all `{ id, key, text }` changes synchronously in `commit(cells)` before writing any. Throw to keep an invalid draft visible. Use `grid.finish()` before changing the view and stop if it returns false. Use `grid.finish(true)` to cancel. Call `grid.destroy()` when removing the component.

The grid renders a small window plus the active row. The 100,000-screening example keeps the full dataset in memory. Server paging, persistence and spreadsheet formula evaluation are outside this example.

## Review

Change the first Free value from 0 to 1. Takings should fall from €240 to €236. Undo. Rename The Quiet Tide, then search for the new title. All three showings should match. Reset the view to recover the authored order while keeping edits. Run `npm test` to check the source relationships, independent document traversal, totals and atomic edits.

The [browser checks](../scripts/interaction-check.html) also exercise keyboard editing at phone width, invalid drafts, recalculation, undo and the last row of the virtual archive.
