import { enhanceMenu } from './menu.mjs';

// Breadcrumbs that do not fit: the places at the start are hidden and listed
// in a menu behind a "…" button in front of the trail, so the nearest places
// stay visible. The last place is always shown. Rechecked when the trail
// changes size.
let menus = 0;

export function enhanceBreadcrumbs(nav) {
  const doc = nav.ownerDocument;
  const win = doc.defaultView;
  const list = nav.querySelector(':scope > ol');
  if (!list) return;
  const places = [...list.children];
  if (places.length < 2) return;

  const more = doc.createElement('li');
  more.className = 'solid-crumbs-more';
  more.hidden = true;
  const scope = doc.createElement('div');
  scope.className = 'solid-menu-scope';
  const button = doc.createElement('button');
  button.type = 'button';
  button.className = 'solid-crumb solid-menu-trigger';
  button.textContent = '…';
  button.setAttribute('aria-label', 'Earlier places');
  const menu = doc.createElement('div');
  menu.className = 'solid-menu';
  menu.id = `solid-crumbs-menu-${++menus}`;
  menu.popover = 'auto';
  button.setAttribute('popovertarget', menu.id);
  scope.append(button, menu);
  more.append(scope);
  list.prepend(more);
  enhanceMenu(menu);

  function fit() {
    // Measure from the start, where an overflowing trail can be measured.
    list.style.justifyContent = 'flex-start';
    for (const place of places) place.hidden = false;
    more.hidden = true;
    const hidden = [];
    if (list.scrollWidth > list.clientWidth) {
      more.hidden = false;
      for (const place of places.slice(0, -1)) {
        if (list.scrollWidth <= list.clientWidth) break;
        place.hidden = true;
        hidden.push(place);
      }
    }
    list.style.justifyContent = '';
    menu.replaceChildren(...hidden.map(place => {
      const crumb = place.querySelector('.solid-crumb');
      const item = crumb.cloneNode(true);
      item.className = 'solid-menu-item';
      item.removeAttribute('id');
      return item;
    }));
  }
  new win.ResizeObserver(fit).observe(nav);
  fit();
}
