# Which calendar view helps with which question?

A calendar has at least three jobs. Start with the question the person
is asking. Keep the date they are looking at when they change views.

| Question | View to start with | What must remain visible |
| --- | --- | --- |
| What's next, including after this weekend? | Agenda grouped by weekday and date | Times, titles, location and the next day with events, even across a month boundary |
| Which Thursday did we meet? | Month with a linked agenda | Weekday columns, marked dates, the selected day and a way back to today |
| Can I fit an hour between two meetings? | Day or week with a time axis | Duration, gaps, concurrent events and which calendars are visible |
| What date should I enter in this form? | Date input or date picker | The field, the chosen value and any constraints |

## What the evidence tells us

**Search depends on the clue.** [Hund, Dowell and Mueller (2014)](https://discovery.ucl.ac.uk/id/eprint/1408077/)
compared a grid with a continuous list in a web experiment using a fictional
calendar on participants' computers. The list helped with date searches
and searches across month boundaries. The grid helped with weekday searches
until the list highlighted weekdays. Give weekdays a strong place in agenda
headings. Keep the next event visible even if it falls in a new month.
The study does not establish a universal mobile default.

**Overview helps with longer spans.** The two [DateLens studies](https://www.microsoft.com/en-us/research/publication/datelens-fisheye-calendar-interface-pdas/)
found speed advantages on complex tasks. Preferences varied with the task.
These were early handheld devices. Try keeping a familiar overview next
to detail before introducing a zoom gesture or a distorted grid. The
[exploratory calendar study from Google Research](https://research.google/pubs/an-exploratory-study-of-calendar-use/)
also found retrospective use, including reporting. Navigating into the past
deserves the same care as looking ahead.

**Density is a choice.** [Apple Calendar](https://support.apple.com/en-asia/guide/iphone/iphfd1054569/ios)
offers different amounts of information within the month, from a presence
mark to event titles. [Google Calendar on Android](https://support.google.com/calendar/answer/6110849/?co=GENIE.Platform%3DAndroid)
combines an upcoming list, a month control and a direct route back to today.
These are precedents. Neither establishes which presentation people prefer.
On a narrow screen, try a presence mark with an exact count in the accessible
name and full text in the agenda. A dot means there is an event. It says
nothing about how busy the day is.

**An empty slot can be misleading.** [Availability Bars](https://www.cs.cmu.edu/~faulring/papers/availability-bars-chi06.pdf)
describes the difference between an unoccupied time and a good time to meet.
A shared calendar may omit private events, hide a calendar or lack fresh
data. Say “No events shown” and distinguish unavailable data from an empty
result. Show the source and time zone where they affect the decision.

## First design to try

Use the month as an index into a chronological agenda. On a wide screen
put them side by side. On a phone put the month above the list and let
the reader collapse it. Keep Today, the active date and navigation available.
Distinguish today, selected date and keyboard focus. Only a deliberate
selection should replace the reader's agenda. Keep a day without events
selectable and show what comes next.

For the next design, test a **time grid** separately. Give days the same
time scale, put all-day spans above the hours and give simultaneous events
parallel lanes. When a lane gets too narrow, offer an explicit count leading
to the full list, as in [FullCalendar's overflow pattern](https://fullcalendar.io/docs/event-popover).
On a phone try one day with an adjacent-day control. Measure whether people
can find a gap and spot a clash before deciding how many days to squeeze in.

## Interaction and calendar semantics

- Follow the [WAI-ARIA calendar keyboard example](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/)
  for one tab stop in the grid, arrows, week edges, month and year jumps.
  An inline calendar stays open when a date is chosen. Test spoken dates,
  event counts, month changes and focus with assistive technology.
- Keep cells at least 24 by 24 CSS pixels under the
  [WCAG 2.2 target size rule](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)
  where no exception applies. Aim for larger touch targets. For every drag
  offer an explicit Move action usable by tap and keyboard, following
  [WCAG 2.2 dragging movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html).
- For a dated event, dropping on a day changes its date. Preview the
  destination and keep the original time. For a recurring event, ask
  which occurrences should change. Cross-window drops should default to
  copying and never silently invite people or disclose private notes.
- In an iCalendar adapter, keep a date separate from a timestamp.
  [RFC 5545 §3.6.1](https://www.rfc-editor.org/rfc/rfc5545#section-3.6.1)
  gives VEVENT an exclusive end. An all-day event ending on May 3 last
  appears on May 2. Adjacent meetings that share an end and start do not
  overlap. Preserve [floating, UTC and zoned times](https://www.rfc-editor.org/rfc/rfc5545#section-3.3.5).
  Moving one local day across a clock change can differ from adding 24 hours.

## What to test with people

Compare the same data with the month open and collapsed on a phone, then
with a time grid on desktop. Rotate the starting view between participants.
Record the first action, wrong dates, missed events, time to answer and
whether people can return to their starting place.

1. Find the first screening after the last Friday of the month.
2. Find an event remembered only as “a Thursday last month”.
3. On a day with eight events, identify two that overlap and find a
   45-minute opening. Compare this with a day showing only one long event.
4. Move an event to next Tuesday without dragging. Verify the time and
   return to today. Repeat with a keyboard and a screen reader.
5. Turn off a shared calendar and ask whether a slot is actually available.

These are proposed usability tests. Browser checks alone cannot answer them.
