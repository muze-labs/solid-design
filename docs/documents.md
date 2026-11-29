# Documents (example app)

Reading a PDF, with notes in layers. The example is [Documents](../examples/documents.html); its styles are in `examples/documents.css` and the behaviour shown in `examples/documents.js`. The pages are HTML standing in for a rendered PDF and its text layer.

## The screen

- **The pages in the middle,** as paper: white in light and dark alike, since that is what the document looks like. Text on a page is sized to the page, so it keeps its place at any zoom.
- **Contents on the start side** ([side panel](side-panel.md)), as a pivot: **outline** (the PDF's own outline), **pages** (thumbnails in a [strip](strip.md)) and **bookmarks**. The page in view is marked in each.
- **Notes on the end side.** Layers to show, the composer, and the notes in document order. Both panels start open on wide screens and closed on phones, where they are drawers.
- **The app bar:** where you are (`page 3 of 6`, or `pages 3–4 of 6`), contents, find, notes, **view** and **more**.

## Reading

**view** chooses how pages show, and remembers it on the device:

| Choice | What it does |
| --- | --- |
| one after another | Scroll through all pages, the default |
| one at a time | A row of pages that snaps, one per screen; arrow keys and swipes turn pages |
| two side by side | As above, odd pages on the left |
| page width / whole page | How large a page is |

Changing either keeps you on the page you were reading.

**find** opens a bar above the app bar. Every match is marked and the current one is in the accent; the bar says how many and on which pages, and those pages are marked among the thumbnails. Enter and Shift+Enter step through them; Escape closes the bar and clears the marks.

## Notes

Notes are Web Annotations, kept in **layers**: collections of notes with their own colour, as [collections](collections.md) have.

- **My notes** is private, in your pod. **Project review** is shared: everyone in it reads and adds to it. Each layer can be hidden; its marks and notes go together.
- **Selecting text** shows a floating toolbar ([floating toolbar](toolbar.md)) with **highlight** and **note**. Highlight adds a mark right away; note opens the composer with the quote. **note on the document** in **more** makes a note without a quote.
- **The composer says who reads it:** "Only you can read it" for My notes, the names of the members for a shared layer. A draft stays on the device while you type.
- **A note syncs like any other change** ([sync](sync.md)): it is on the device first, then in its layer, and says so.
- **A mark leads to its note and a note to its mark.** On a phone, going to the page closes the panel.
- **Shared notes take replies.** A private note can be **copied to Project review**; the private one stays as it is.
- **Regions** (a box on a figure) are notes too, for things that are not text.

## States

Shown with `?state=`:

- `loading`: notes are still loading. The document is readable meanwhile.
- `layer-failed`: one layer did not load. The other layers show; new notes to the failed one wait on the device.
- `unsupported`: a file Documents can't show, with **Open with…** and **Download**.

## Still open

- **Paper pages and the text view** stay in Files for now (decided 29 November). Once Documents is settled, the page and its text layer may become a shared component that Files uses too.
- Where a new layer is made (here or in the collection) and who may join it.
- Notes on a version of the document that has since changed: Web Annotation selectors (quote and position) find most again; the rest need a place to show.
