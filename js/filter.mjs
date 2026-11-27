// A filter owns one grouped list. Reveal the search field after wiring it up.
export function enhanceFilter(list) {
  const field = list.querySelector('[data-solid-search]');
  const input = field?.querySelector('input[type="search"]');
  if (!input) return;

  function filter() {
    const query = input.value.trim().toLocaleLowerCase();
    let count = 0;
    for (const group of list.querySelectorAll('[data-solid-group]')) {
      let matches = 0;
      for (const item of group.querySelectorAll('.solid-list > li')) {
        item.hidden = !item.textContent.toLocaleLowerCase().includes(query);
        if (!item.hidden) matches++;
      }
      group.hidden = matches === 0;
      count += matches;
    }
    const index = list.querySelector('.solid-jump-index');
    if (index) index.hidden = Boolean(query);
    const feedback = list.querySelector('[data-solid-results]');
    if (feedback) feedback.textContent = query ? `${count} ${count === 1 ? 'match' : 'matches'}` : '';
  }

  input.addEventListener('input', filter);
  field.hidden = false;
  filter();
}
