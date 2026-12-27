# SimplyFlow and measured rows

Solid Design uses SimplyFlow for the [film programme](../examples/film.html?rows=synopses) and [virtual scrolling example](../examples/index.html#grid-virtual). The programme opens in compact mode unless its URL requests synopses. Try [100,000 screenings with wrapped notes](../examples/film.html?sample=large&rows=synopses). Original remains available for comparison.

## Which part belongs where

Compact mode uses the header height as the row height. For wrapping content both scrolling modes use a [height index](../js/row-heights.mjs).

1. The browser lays out a small set of rows. The grid measures their heights and observes subsequent changes. A width change or a new projection starts a fresh estimate.
2. A Fenwick tree stores corrections to the estimate. A measurement, an index-to-pixel lookup and a pixel-to-index lookup each take logarithmic time. The two typed arrays use about 1.6 MB for 101,000 rows. Fixed mode allocates neither array.
3. When measurements change, the grid preserves the top row and the relative position within it, or keeps the bottom aligned. It rechecks a long jump once the destination has been rendered. Before all relevant rows have been seen, the scrollbar can change size.
4. The grid supplies the visible offset and count, with a small margin, to SimplyFlow. The active cell stays mounted for editing and accessibility. Page Up and Page Down use the viewport height. Arrow keys move by record.

[The adapter](../examples/film-flow.mjs) projects ordered days and screenings after each transaction or view change. This preserves the day hierarchy, original document order and shared films. A second model selects the window. It consumes explicit indices so the published document never needs to know anything about pixels. The [flat table](../examples/index.html#grid-simplyflow) instead lets the built-in scroll effect manage a fixed-height container, following [SimplyFlow’s original example](https://github.com/muze-labs/simplyflow/blob/dda8b8001d6470e1c4aebd6c73aa3012d5c257f0/examples/datagrid/virtual-scroll.html).

## SimplyFlow releases and tracking

The demonstration bundles the published Model 0.10.5 and State 0.10.4 packages directly. The design system and starter kit retain the independent grid host API.

The flat example uses `sort()`. A built-in sort tracks its key and array membership automatically. Custom comparators and filters use signal reads by default. For overrides, use `track: 'indexed'` with all the fields a callback reads, `track: 'field'` for ordinary signal reads, or `track: 'collection'` with explicit replacements or revision updates. See the [model reference](https://github.com/muze-labs/simplyflow/blob/13477f2025e82f095522826c118871e8bc952f55/packages/model/README.md).

The film programme keeps its grouping and transaction logic. It supplies explicit offsets and counts to SimplyFlow, so the grid can measure variable-height rows. The model may backfill the last window to return the requested count. In row-by-row mode the grid omits those extra leading records and aligns the final record with the lower edge. Continuous scrolling can use them as extra rows above the viewport.

## Reproduce

Run `npm ci`, `npm test` and `npm run dev`. Open [the scrolling checks](../scripts/sticky-check.html) and select **Run comparison**. This tests each mode with compact and measured rows on 100,000 screenings. It covers the first row boundary, jumps in both directions, a mode change during editing, cancellation, keyboard paging, the last record, a narrower viewport, the pinned column, sorting and collapsing days. Keep the tab visible until the checks finish.

Use [the model probe](../scripts/flow-probe.html) or `node --expose-gc scripts/flow-probe.mjs` to compare sorting methods and check the window and column effects. The timings exclude rendering.
