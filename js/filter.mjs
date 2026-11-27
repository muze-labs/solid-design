import { scrollIntoViewInline } from './scroller.mjs';

// A filter owns one grouped list. Its search field sits inside the list, or
// elsewhere (such as a bar at the bottom of the app) with aria-controls naming
// the list. Reveal the search field after wiring it up.
export function enhanceFilter(list) {
  const doc = list.ownerDocument;
  const input = list.querySelector('[data-solid-search] input[type="search"]')
    || (list.id && doc.querySelector(`[data-solid-search] input[type="search"][aria-controls~="${CSS.escape(list.id)}"]`));
  if (!input) return;
  const field = input.closest('[data-solid-search]');

  function filter() {
    const query = input.value.trim().toLocaleLowerCase();
    let count = 0;
    for (const group of list.querySelectorAll('[data-solid-group]')) {
      let matches = 0;
      for (const item of group.querySelectorAll('.solid-list > li')) {
        // Match the row itself, not the names in its actions menu.
        const text = (item.querySelector('.solid-row') || item).textContent;
        item.hidden = !text.toLocaleLowerCase().includes(query);
        if (!item.hidden) matches++;
      }
      group.hidden = matches === 0;
      count += matches;
    }
    const index = list.querySelector('.solid-jump-index');
    if (index) index.hidden = Boolean(query);
    // An empty state in the list shows when a search finds nothing.
    const empty = list.querySelector('[data-solid-empty]');
    if (empty) empty.hidden = !query || count > 0;
    const feedback = field.querySelector('[data-solid-results]') || list.querySelector('[data-solid-results]');
    if (feedback) feedback.textContent = query ? `${count} ${count === 1 ? 'match' : 'matches'}` : '';
  }

  input.addEventListener('input', () => {
    filter();
    // In a narrow list-detail strip, show the list being filtered.
    scrollIntoViewInline(list);
  });
  field.hidden = false;
  filter();
}
