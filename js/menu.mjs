// Anchored menus. The browser already opens and closes the
// popover, moves focus back to its button and handles Escape and Tab. Arrow
// Down on the button opens the menu at its first item; Arrow Up at its last.
// Inside, Arrow Up and Down move through the items and wrap; Home and End jump.
const enhancedMenus = new WeakSet();
let anchors = 0;

export function enhanceMenu(menu) {
  // Menus made by other scripts (breadcrumbs) may already be set up.
  if (enhancedMenus.has(menu)) return;
  enhancedMenus.add(menu);
  const doc = menu.ownerDocument;
  const items = () => [...menu.querySelectorAll('.solid-menu-item')]
    .filter(item => !item.matches(':disabled') && item.getClientRects().length);

  function focusItem(index) {
    const list = items();
    if (list.length) list[(index + list.length) % list.length].focus();
  }

  // Choosing an item closes the menu, also for links within the page and for
  // buttons that run a command; the browser returns focus to the menu button.
  menu.addEventListener('click', event => {
    if (event.target.closest('.solid-menu-item') && menu.matches(':popover-open')) menu.hidePopover();
  });

  menu.addEventListener('keydown', event => {
    const list = items();
    const index = list.indexOf(doc.activeElement);
    const moves = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: list.length - 1 };
    if (!(event.key in moves)) return;
    event.preventDefault();
    focusItem(index === -1 && event.key === 'ArrowUp' ? -1 : moves[event.key]);
  });

  // Each menu gets an anchor of its own. The shared name in the stylesheet
  // relies on anchor-scope to find the right button, which browsers do not
  // all honour when several menus are on the page (Chrome attached a list's
  // menu to the button of a menu in the open detail).
  const anchor = `--solid-menu-${++anchors}`;
  menu.style.positionAnchor = anchor;
  for (const trigger of doc.querySelectorAll(`[popovertarget="${CSS.escape(menu.id)}"]`)) {
    trigger.style.anchorName = anchor;
    trigger.addEventListener('keydown', event => {
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
      event.preventDefault();
      if (!menu.matches(':popover-open')) menu.showPopover();
      focusItem(event.key === 'ArrowDown' ? 0 : -1);
    });
  }
}
