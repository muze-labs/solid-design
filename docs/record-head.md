# Record head

`src/record-head.css` · class `solid-record-head` · live in the [component guide](../examples/index.html#record-head)

A record head opens the view of a record, such as a contact or a profile. Its picture stands beside its title, square as a tile on the home screen, so a person is recognised before their name is read. The same head stays in place when the record is edited ([editable record](record.md)), so editing doesn't move what people know where to find.

People's card and editor use it. Use it for any record that has a picture or can show initials; a document or file opens with an ordinary header instead.

## Markup

```html
<header class="solid-record-head">
  <img class="solid-record-picture" src="ada.jpg" alt="">
  <div class="solid-record-titles">
    <p class="solid-context">person</p>
    <h2 class="solid-section-title">Ada de Vries</h2>
    <p class="solid-record-subtitle">Designer at <a href="#studio-noord">Studio Noord</a></p>
    <p class="solid-record-aside">she/her</p>
  </div>
</header>
```

- **The picture** is an `<img>` with an empty `alt`, because the title already names the record.
- **Where there is no picture,** use a `<span class="solid-record-picture" data-initials="AV" aria-hidden="true">`. The initials stay out of the text, as on [rows](grouped-list.md), so search and screen readers don't meet them twice. They sit on grey, because they aren't a button. Add `solid-record-picture-plain`, a second grey, for things that are not people, such as organisations.
- **Colours someone chose** in their profile go on the initials: set `--solid-picture-background` and `--solid-picture-text` on the picture, as a `style`. They stay the same in dark mode, as they are that person's. Check their contrast first, and where it is too low use dark or light text on their background instead. Rows take the same properties, so the person looks the same in a list.
- **The titles** are the context line (what kind of record), the title, then an optional subtitle, such as a role that links to the organisation's record, and an optional quiet aside, such as pronouns. The text lines up with the bottom of the picture.

An app can put its own controls in the titles, as People's editor puts its photo commands under the name.

## Size

The picture is `6.5rem` square, and its initials scale with it. Set `--solid-record-picture` on the head to change it. A long title wraps beside the picture rather than pushing it away.

The head has its own vertical margins (0.5rem above, 1rem below), so it can follow a row of detail actions directly.
