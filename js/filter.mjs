import { scrollIntoViewInline } from './scroller.mjs';

// A filter owns one grouped list. Its search field sits inside the list, or
// elsewhere (such as a bar at the bottom of the app) with aria-controls naming
// the list. Reveal the search field after wiring it up.
//
// A list can merge items from several collections, such as address books.
// Each item names its collections in data-solid-in; checkboxes with
// data-solid-collection and aria-controls naming the list show or hide a
// collection. An item shows while one of its collections is checked; a
// collection without a checked box is not shown. While more than one
// collection shows, each item's note (.solid-row-note) takes the colour of
// its first shown collection, named by data-solid-accent on that box; the
// list gets data-solid-single while only one collection shows.
// Dispatch a solid-filter event on the list after changing the boxes or
// items from a script.
//
// A search command (data-solid-search-toggle, aria-controls naming the search
// field's container) keeps the field out of the way until it is wanted: the
// command opens it and moves focus into it; the command again, or Escape in
// the field, closes it and clears the search.
export function enhanceFilter(list) {
  const doc = list.ownerDocument;
  const controls = list.id ? `[aria-controls~="${CSS.escape(list.id)}"]` : ':not(*)';
  const input = list.querySelector('[data-solid-search] input[type="search"]')
    || doc.querySelector(`[data-solid-search] input[type="search"]${controls}`);
  const field = input?.closest('[data-solid-search]');

  const accents = new Map();
  function shownCollections() {
    const boxes = [...doc.querySelectorAll(`input[data-solid-collection]${controls}`)];
    if (!boxes.length) return null;
    accents.clear();
    for (const box of boxes) if (box.dataset.solidAccent) accents.set(box.dataset.solidCollection, box.dataset.solidAccent);
    return new Set(boxes.filter(box => box.checked).map(box => box.dataset.solidCollection));
  }

  // The note shows where the item comes from while several collections show.
  function colourNote(item, shown) {
    const note = item.querySelector('.solid-row-note');
    if (!note) return;
    const first = shown && shown.size > 1 && item.dataset.solidIn?.split(/\s+/).find(id => shown.has(id));
    const accent = first && accents.get(first);
    for (const name of [...note.classList]) if (name.startsWith('solid-accent-')) note.classList.remove(name);
    note.classList.toggle('solid-collection-text', Boolean(accent));
    if (accent) note.classList.add(`solid-accent-${accent}`);
  }

  function filter() {
    const query = input ? input.value.trim().toLocaleLowerCase() : '';
    const shown = shownCollections();
    const inShown = element => !shown || !element.dataset.solidIn
      || element.dataset.solidIn.split(/\s+/).some(id => shown.has(id));
    let count = 0;
    let inCollections = 0;
    for (const group of list.querySelectorAll('[data-solid-group]')) {
      let matches = 0;
      for (const item of group.querySelectorAll('.solid-list > li')) {
        // Match the row itself, not the names in its actions menu.
        const text = (item.querySelector('.solid-row') || item).textContent;
        const collected = inShown(item);
        if (collected) inCollections++;
        item.hidden = !collected || !text.toLocaleLowerCase().includes(query);
        if (shown) colourNote(item, shown);
        if (!item.hidden) matches++;
      }
      group.hidden = matches === 0;
      count += matches;
      // A closed group (details) opens while a search finds something in it.
      if (group.matches('details')) {
        if (query && matches && !group.open) {
          group.open = true;
          group.dataset.solidSearchOpened = '';
        } else if (!query && group.hasAttribute('data-solid-search-opened')) {
          group.open = false;
          delete group.dataset.solidSearchOpened;
        }
      }
    }
    list.toggleAttribute('data-solid-single', Boolean(shown) && shown.size <= 1);

    const index = list.querySelector('.solid-jump-index');
    if (index) {
      index.hidden = Boolean(query);
      if (shown) updateIndex(index);
    }
    // An empty state in the list shows when a search finds nothing; another
    // (data-solid-none) when the shown collections hold nothing. Where the
    // list also has data-solid-none-shown, that one takes over while no
    // collection is shown at all.
    const empty = list.querySelector('[data-solid-empty]');
    if (empty) empty.hidden = !query || count > 0 || inCollections === 0;
    const noneShown = list.querySelector('[data-solid-none-shown]');
    const nothingShown = Boolean(noneShown) && Boolean(shown) && shown.size === 0;
    if (noneShown) noneShown.hidden = !nothingShown;
    const none = list.querySelector('[data-solid-none]');
    if (none) none.hidden = inCollections > 0 || nothingShown;
    const feedback = field?.querySelector('[data-solid-results]') || list.querySelector('[data-solid-results]');
    if (feedback) feedback.textContent = query ? `${count} ${count === 1 ? 'match' : 'matches'}` : '';
  }

  // Initials link to their group while it shows and are dimmed otherwise.
  function updateIndex(index) {
    const targets = new Map();
    for (const group of list.querySelectorAll('[data-solid-group]')) {
      const heading = doc.getElementById(group.getAttribute('aria-labelledby'));
      if (heading && !group.hidden) targets.set(heading.textContent.trim(), heading.id);
    }
    for (const jump of index.querySelectorAll('.solid-jump')) {
      const id = targets.get(jump.textContent.trim());
      if (id) {
        jump.href = `#${id}`;
        jump.removeAttribute('role');
        jump.removeAttribute('aria-disabled');
      } else {
        jump.removeAttribute('href');
        jump.setAttribute('role', 'link');
        jump.setAttribute('aria-disabled', 'true');
      }
    }
  }

  input?.addEventListener('input', () => {
    filter();
    // In a narrow list-detail strip, show the list being filtered.
    scrollIntoViewInline(list);
  });
  const toggles = field?.id ? [...doc.querySelectorAll(`[data-solid-search-toggle][aria-controls~="${CSS.escape(field.id)}"]`)] : [];
  function showSearch(open, { focus = true } = {}) {
    field.hidden = !open;
    for (const toggle of toggles) toggle.setAttribute('aria-expanded', String(open));
    if (open) {
      if (focus) input.focus();
      scrollIntoViewInline(list);
    } else if (input.value) {
      input.value = '';
      filter();
    }
  }
  for (const toggle of toggles) {
    toggle.addEventListener('click', () => {
      const open = field.hidden;
      showSearch(open);
      if (!open) toggle.focus();
    });
  }
  if (toggles.length) {
    input.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || event.isComposing) return;
      // Close the search, not a dialog around it.
      event.preventDefault();
      showSearch(false);
      toggles[0].focus();
    });
  }
  doc.addEventListener('change', event => {
    if (event.target.matches?.(`input[data-solid-collection]${controls}`)) filter();
  });
  list.addEventListener('solid-filter', filter);
  if (field && !toggles.length) field.hidden = false;
  if (toggles.length) showSearch(false, { focus: false });
  filter();
}
