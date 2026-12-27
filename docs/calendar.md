# Calendar

[Try the calendar](../examples/index.html#calendar) · [Markup](../examples/parts/calendar.html) · [Styles](../src/calendar.css) · [Example behaviour](../examples/calendar.mjs)

For a [compact build](css-bundles.md), load `core.css` followed by `calendar.css`.

Use a month to answer “Which Thursday?” and an agenda to answer “What's
next?”. The month stays visible beside the agenda when both fit. In a
narrow pane, collapse it with the month heading. For choosing one date
in a form, use a labelled date input. To find a free hour, compare days in
Week or turn on Show hours in Day. See [calendar view research](calendar-research.md).

## Reading and navigation

The dot below a day means there is at least one event. The accessible name
includes the exact count. An underline marks today, a fill marks selection
and an outline follows keyboard focus. Previous and Next move by a month,
week or day to match the current view. Today returns to the local date.
Switching views keeps the chosen date.

Tab enters the month once. Arrows move by day or week, Home and End go to
the week edges, Page Up and Page Down move by month, and Shift with either
moves by year. Enter or Space selects the focused date. Passing through
the grid leaves the agenda in place until selection.

Show all entries on the selected day, then the remaining event days in
the next seven-day span, crossing month and year boundaries. If there are
no later entries in that span, include the next occupied day. A date
with no events still has a heading. Overlaps are labelled in text.
All-day entries have their own label and appear first.

## Comparing hours

Week puts Monday to Sunday on one time scale. On narrow screens scroll
sideways to compare adjacent days. The hour labels stay at the side and
the weekday headings stay at the top. Choose a weekday heading to open
that date in Day. Switch Show hours off to read the day's full list.
The switch retains its state as you change dates and views.

All-day items sit above the clock. Each timed block starts at its minute
and its height represents duration. Overlapping items sit in parallel
lanes. A lane becomes available as soon as its event ends. A new group
starts at full width once all earlier events have finished. The example
opens about an hour before the earliest visible appointment. Scroll to
reach the rest of the 24 hours. An empty day opens at 08:00.

Choose a block to open its full title, time, place and overlap information.
For very short or densely overlapping events use the day list to reach
each event at full size. The example uses single-day intervals and
wall-clock times. Layout helpers live in [calendar-dates.mjs](../examples/calendar-dates.mjs).

## Moving and resizing events

In Week or Day with hours visible, drag a timed event up or down to
move it without changing its duration. In Week you can also drag across
days. Drop on a weekday heading to change only the date. All-day events
stay all day. In Month, drag from the agenda to a date.

On touch screens, drag the dotted grip to move an event. Drag the top or
bottom edge to change just the start or end. The preview shows the new
times before you release. Moves use 15-minute steps and a resized edge
snaps to the nearest quarter hour. Events stay within one day.

For keyboard access or exact times, select a block or choose More on a
list row, then choose Move. Enter a date and, for timed events, a start
and end. An end of 00:00 means midnight at the end of the chosen day.
Focus returns to the moved event and the calendar announces the change.

The [drag and resize example](../examples/calendar-drag.mjs) accepts
moves from this calendar only. The sample events are fictional and
changes last until reload.

To try the sample outside the guide, load the example module and call
`calendar(root, events)` on the copied section. The optional array holds
unique string IDs, `title`, `place`, a local `day` (YYYY-MM-DD) and
`start` and `end` (HH:mm or both empty for all day). The demo updates
this array in memory. It uses a Monday-first week and British English.
Adapt the weekday order, formatting and Home/End keys together for other
locales. The host supplies permission checks, recurrence, time zones,
overnight spans, storage and sync. The example module imports SimplyFlow
from the repository build. The UI kit contains the styles.
