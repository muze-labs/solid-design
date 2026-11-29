# Presenter (example app)

A deck of slides, edited in place and presented on this screen. The example is [Presenter](../examples/presenter.html); its styles are in `examples/presenter.css` and the behaviour shown in `examples/presenter.js`.

## The screen

- **The filmstrip on the start side** ([side panel](side-panel.md) with a [strip](strip.md)): every slide as a 16:9 thumbnail with its number, the one being edited marked. Arrow keys move between slides. On a phone it is a drawer, and the screen starts on the slide.
- **The slide in the middle,** as large as the space allows. What you see is what is presented: text is sized to the slide, so the thumbnail, the editor and the full screen show the same thing.
- **The deck's title** above it ([editable title](title-edit.md)), with the deck's [sync mark](sync.md).
- **The app bar:** slides, **new slide**, **present** and **more** (this slide: move earlier or later, duplicate, delete; the deck: background, show in files, new deck).

## Slides and regions

A slide has a title and one more region. There are three layouts, picked from **new slide**, and a new slide goes after the one in view:

| Layout | Regions |
| --- | --- |
| title | A large title and a line under it, centred |
| title and text | A title, and text under it |
| title and a view | A title, and a view of something in a pod |

- **Text edits in place.** An empty region says what goes there; the thumbnail follows as you type.
- **A view is drawn by the app that keeps it,** as an [embed](embed.md): the opening's programme by Agenda, a picture by Photos, an address book by People. It stays up to date: change the programme in Agenda and the slide follows. Its tools (**change…**, **open in Agenda**) show on hover or focus, always on touch screens.
- **show from your pod** lists things that fit, with the app that will draw each one, and leads to Files for anything else.
- **Thumbnails don't load embeds:** a view shows as its app's icon and name.

## The background

One colour for the whole deck, from **background…** in **more**, with the [colour picker](colour-picker.md): Presenter's own dark blue and the style guide's colours first, any other colour from the last tile. Text turns black or white, whichever reads better, as on an accent. Slides keep their colours in light and dark mode: they are what the audience sees.

## Presenting

**present** shows the slide in view alone, on black, as large as it fits: full screen where the browser allows, otherwise the whole window. Arrow keys, Page Up and Down, space, a click or a swipe move between slides; Home and End go to the first and last; Escape ends, on the slide you ended at. The controls (previous, the count, next, stop) show when the pointer moves or a control has focus.

This is presenting **on this device**. Presenting to other screens, and a presenter view with notes, are later steps.

## A new deck

Opening Presenter without a deck (`presenter.html?new`, and **new deck**) starts one **on this device only**, as its sync mark says, beginning with **start with**: Blank, Talk, Show and tell, or Meeting, each shown as its first slide with how many slides it has. **save to your pod…** in **more** gives it a name (its first slide's title, until it has one of its own) and a folder; from then on it syncs like any other document.

## States

Shown from **more**, under **in this example**:

- `?new`: opened without a deck, with the templates.
- `?state=offline`: changes are kept on the device and wait to sync.
- `?state=blocked`: a slide shows something not shared with you; the embed's own state says whose it is and to ask its owner.
- `?state=failed`: the deck didn't load and this device has no copy.

## Still open

- Reordering by dragging in the filmstrip, and by keyboard with the [reorder](reorder.md) pattern.
- Speaker notes, and a presenter view on a second screen.
- Whether templates come from the pod (a folder of decks to start from) as well as with the app.
