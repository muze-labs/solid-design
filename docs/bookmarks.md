# Bookmarks (example app)

This page describes the Metro defaults. See [switching designs](design-languages.md) and [Tokamak conventions](tokamak.md) for the alternative presentation.

Saving links and places in documents, with a note on why, and seeing what the people you follow save. The example is [Bookmarks](../examples/bookmarks.html); its styles are in `examples/bookmarks.css`, its pretend data in `examples/bookmarks-data.js` and the behaviour shown in `examples/bookmarks.js`.

It draws the screens for Workbench's [Social Bookmarks design](https://github.com/muze-labs/solid-workbench/blob/main/design/solid-social-bookmarks-design.md), which says what the app does and why. This page says how it looks and which components it uses.

## Who can read a bookmark: its collection

A bookmark is kept in a **collection**: one file in a pod, like an address book. Everyone who can read the collection can read every bookmark in it, with its note, summary and tags. There is no audience per bookmark.

- **Why per collection.** Access in a pod is per resource, so one file has one audience. Saving to a collection chooses who reads it; moving a bookmark to another collection is how its audience changes. Nothing has to be split or copied behind the reader's back when sharing changes.
- **The audience is the collection's sharing.** It comes from the same access the [Share dialog](sharing.md) edits: only you, people chosen by WebID, or public. **Share collection** opens that dialog for the collection's file. The example's collections show all three: Reading list (only you), Studio research (shared with two people) and Sam's links (public, because it follows its folder).
- **Collections are coloured** like address books ([collections](collections.md)), never in the accent. A row's note takes its collection's colour; the bookmark's page names the collection in it.
- **Saving says who will read it** under **Save to**, in a sentence. Saving to a public collection also shows exactly what anyone will read before **save**.
- **Inviting people without a WebID** is left to Sharing's later invitation design; Bookmarks only uses the Share dialog.

## The screen

A [list and detail](list-detail.md) page. The list is a [pivot](pivot.md) of four views (local mode, so the detail keeps the fragment). It opens on **recent**.

| View | What it shows | Ordered by |
| --- | --- | --- |
| **recent** | **opened lately**: what you opened on this device, kept there only. **popular**: pages saved by more than one of you and the people you follow in the last 30 days | Last opened; most saves |
| **saved** | All your own bookmarks: web pages, places in documents and feeds, each with an icon for its kind | A [jump list](jump-index.md) of months, newest first; **date unknown** (`?`) last, in the order they came |
| **tags** | Your tags and those of collections you show from people you follow. The same word in any case is one tag | A jump list of initials, as People |
| **feeds** | **following** first: your own feed, the people you follow and the feeds you saved, each saying how it is doing (a feed that didn't answer says when it last refreshed), and **Follow someone**. Then their saves and entries | Following as followed; what's new by the source's own date |

The app bar has **search**, **filter** (your collections, as in People), **save** and **more**. Search looks in your own bookmarks: titles, sites, tags, notes and summaries. It is always one tap away, but not where the app starts: recent and the jump lists come first.

## Hundreds of bookmarks

The example has about 270 bookmarks over two years, to show how the app stays usable as a collection grows.

- **A jump list of months.** Each month's heading is an accent tile that stays at the top while its month scrolls past. A tile from another year carries the year. Choosing a tile shows every month as tiles, a row per year, and months without bookmarks are dimmed, as initials are in People. Choosing a month goes there.
- **Months load as they come into view.** On the pod, each month of a collection is a resource of its own (see the Workbench design). The app starts with the newest months. A month further down shows running dots and "loading march 2025…" until it arrives, and a month chosen in the index loads first. The pod's listing says which months exist, so the index is complete before anything else loads.
- **Search loads what it needs.** In the example, opening search loads every month. A real app asks the index in the pod instead, so search doesn't fetch the whole archive.
- **Tags** are a jump list of initials, as People's names are.

## Reading a feed

A saved feed, a person you follow, your own feed and a tag each open as a **reader** in the detail: entries one under another at reading width, a month at a time.

- **An entry** has where it is from (the site's icon and host) and its date, the title, which opens the page, and what it is about. A feed entry has **discussion** where there is one, and **save**. A save from someone also has their note, set apart from what the page says, their tags, **details** (the bookmark's own page) and **save**.
- **Any month, two taps away.** The month is an accent tile, as in saved, with how many entries it has and how many months the feed has. Choosing it shows every month as tiles, a row per year; months without entries are dimmed, and the month shown is outlined. **older** and **newer** under the entries go one month on. Escape closes the index.
- **Search** works as in the list: the detail ends with its own application bar with a **search** command, and the search field opens directly above it, at the bottom of the detail ([bars per pane](list-detail.md#bars-per-pane)). It looks in every month of the reader (titles, summaries, notes, tags, sites and who saved it) and says how many it found in how many months. Escape in an empty field, or **search** again, closes it and returns to the month. A real app asks the collection's index, or the kept entries of a feed, rather than loading every month.
- **A month loads when chosen.** A collection's month is a resource of its own; so is a month of a feed's entries, which the app keeps as it reads them. A feed itself only carries its latest entries, so its older months are those kept since you first read it.
- **A saved feed** starts with how it is doing: refreshed when, or that it didn't answer and what is shown. Under the reader, **about this feed** has the bookmark's own lines. An email-only newsletter says there is no feed to read yet.
- **A person** opens on their reader, with following (their saves in feeds, and which of their collections show) under it.
- **Your own feed** is first under following. **read as**, a quiet menu, shows it as you, anyone, or each person a collection is shared with sees it, because each reader sees only the collections they may read. A bookmark without a date isn't in a feed.

## Titles, summaries and icons from the page

A bookmark keeps its page's title, a summary and the site's icon in its collection, so its readers see them without visiting the page or asking a service.

- **Reading the page.** Typing an address asks the link metadata service (the Launcher's, chosen in Preferences) for the page's title, description and icon. The title fills the field until you type your own; the icon shows beside the address.
- **A summary is suggested, never written for you.** With an assistant set up, **suggest a summary** asks it to draft one from the page's public text, never from your note. Without one, **use the page's description** offers the page's own words when it has them; otherwise the summary is yours to write. A suggestion shows apart, with **use** and **dismiss**, and only what you use is saved. Editing has the same button.
- **Who wrote it is kept** with the summary: drafted by the assistant and accepted, the page's own description, or your own words (any summary changed by hand). The bookmark says so under it, as do others' bookmarks.
- **Icons** are the site's own, normalised by the service and kept once per site in the collection (`icons/`), so they have the collection's audience. A site without one shows the kind of bookmark (a globe, a page, a feed). Rows of web pages show the icon in the kind icon's place.
- `?assistant=none` shows the app without an assistant.

## Details

**Moving between details keeps the view.** A link from one detail to another, such as a bookmark's tag, opens that detail and leaves the list's view as it was. In WP8 a pivot is views of one page, not a step in history; a tapped link is a new page, and Back returns to the page you came from. So **Back** goes back: to the bookmark, in the view you left. A detail opened straight from its address goes back to its row, switching to the view it is in. The detail's context line (tag, person, web page) says what it is.

- **A bookmark** opens with its kind (web page, place in a document, feed) and title, its [sync mark](sync.md) after a change, then [action rows](action-rows.md): **open**, **open in documents** for a place in a PDF, **open where you found it** when it came from a feed or someone else, and **visit site** for a feed, whose page is its reader. Below them the note, summary with who wrote it, tags, save date and collection, with who can read it. **also saved by** lists others' saves of the same page, each with their own words and date.
- **Someone else's bookmark** looks the same, says whose it is, and has **Save** instead of **Edit**. Saving it makes a bookmark of your own, dated today, that keeps a link to where you found it.
- **A tag** reads by month too: in each month each page once, with that month's saves of it underneath (who, when, their note and their spelling of the tags). Saves without a date are the last month, **?**. **saved by**, a quiet button with a menu of the people in it, narrows it to one person, and the months follow.
- **A person** opens with a [record head](record-head.md), a switch for their saves in feeds, and a checklist of their collections you can read. A checked collection adds its bookmarks, old ones too, to tags and search. Following asks nothing of them and doesn't tell them.
- **A feed entry** has **open**, the discussion where there is one, and **Save**. Reading it saves nothing.

## Editing

**Edit** turns the bookmark's lines into fields in place, saved as each changes, as editing is everywhere else. The save date stays: editing, moving or retagging a bookmark never changes when it was saved. A place in a document is changed in Documents too, as it is the same bookmark.

## Dates

A save keeps the date it was made. Bookmarks brought over from Documents' reader, which kept no date, show **date unknown** and say when they came. Feed entries show the source's date.

## States

- `?state=empty`: someone who has saved nothing yet. The list says how to start; tags and feeds still show who you follow.
- The [collections](collections.md#empty-states) empty states: a search that finds nothing, and no collections shown.
- A feed source that didn't answer says so and when it last refreshed, so a quiet feed is not mistaken for a broken one. An email-only newsletter says it has no feed to read.

## In the data

The example's data stands in for Web Annotations (`oa:bookmarking`): the target is the page, or a place in a PDF with the selectors Documents' notes use, tags are `oa:tagging` bodies, and the note and summary are text bodies. The summary's body says who made it (`summaryBy` in the example: the assistant, the page, or its owner), and the icon is the collection's copy of the site's. The example's icons and the service's answers are made up (`B.siteIcon`, `B.readPage`). Each save is its own record with its own address; grouping by page is only how tags and **also saved by** show them.

## Still open

These are in the Workbench design and not drawn yet; **more** says so where they would start.

- Importing a browser's bookmarks, with its preview.
- Suggesting topics with the assistant, and reviewing them.
- Checking links, and updating a summary when what a page holds changes.
- Search by date range and across followed collections; the search index in the pod.
- Bookmarks in the Launcher: a shortcut, and a widget of a collection or tag.
- Delete, with undo in the row.
