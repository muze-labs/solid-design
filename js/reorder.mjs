// Reordering for a [data-solid-reorder] container whose children are the
// items. A [data-solid-reorder-toggle] button (aria-controls naming the
// container) switches reorder mode, which shows each item's controls:
//
// - Move buttons ([data-solid-move="-1"] and "1") move an item one place and
//   keep focus on the button; they are disabled at the ends.
// - Dragging the .solid-drag-handle with mouse, pen or touch shows an
//   insertion marker and moves the item on release; Escape cancels.
//
// Each move is announced ("Contacts, 2 of 5") and fires "solid-reorder" on
// the container with { item, from, to }, so the app can store the order.
//
// This is for pages without SimplyFlow. On a SimplyFlow drop target
// ([data-simply-drop]) SimplyFlow's own drag and drop takes the drags, and
// this script leaves them alone.
let statuses = 0;

export function enhanceReorder(list) {
  const doc = list.ownerDocument;
  const win = doc.defaultView;
  const items = () => [...list.children].filter(child => !child.matches('.solid-reorder-marker'));

  const status = doc.createElement('p');
  status.className = 'solid-sr-only';
  status.setAttribute('role', 'status');
  status.id = `solid-reorder-status-${++statuses}`;
  list.after(status);

  // An item's name: a thumbnail's title, or the first text of its row or link.
  const nameOf = item => {
    const title = item.querySelector('.solid-thumb-title');
    if (title) return title.textContent.trim();
    const link = item.querySelector('.solid-row, a, button');
    return (link?.firstChild?.textContent || link?.textContent || '').trim();
  };
  function refresh() {
    const all = items();
    all.forEach((item, index) => {
      for (const button of item.querySelectorAll('[data-solid-move]')) {
        const to = index + Number(button.dataset.solidMove);
        button.disabled = to < 0 || to >= all.length;
      }
    });
  }

  // Put `item` before `reference` (null: at the end), then report it.
  function place(item, reference) {
    const from = items().indexOf(item);
    if (reference === item || reference === item.nextElementSibling) return false;
    list.insertBefore(item, reference);
    const all = items();
    const to = all.indexOf(item);
    refresh();
    status.textContent = `${nameOf(item)}, ${to + 1} of ${all.length}`;
    list.dispatchEvent(new CustomEvent('solid-reorder', { bubbles: true, detail: { item, from, to } }));
    return true;
  }

  // Move buttons.
  list.addEventListener('click', event => {
    const button = event.target.closest('[data-solid-move]');
    if (!button || !list.contains(button)) return;
    const item = items().find(each => each.contains(button));
    const all = items();
    const to = all.indexOf(item) + Number(button.dataset.solidMove);
    if (to < 0 || to >= all.length) return;
    place(item, to > all.indexOf(item) ? all[to].nextElementSibling : all[to]);
    // Moving an element drops its focus; keep it on the button, or its
    // partner once this one is disabled at an end.
    const partner = item.querySelector(`[data-solid-move]:not([data-solid-move="${button.dataset.solidMove}"])`);
    (button.disabled ? partner : button)?.focus();
  });

  // Reorder mode.
  const toggles = list.id ? doc.querySelectorAll(`[data-solid-reorder-toggle][aria-controls~="${CSS.escape(list.id)}"]`) : [];
  for (const toggle of toggles) {
    toggle.addEventListener('click', () => {
      const on = !list.hasAttribute('data-solid-reordering');
      list.toggleAttribute('data-solid-reordering', on);
      for (const each of toggles) each.setAttribute('aria-pressed', String(on));
    });
  }

  // Dragging by the handle.
  let drag = null;
  const marker = doc.createElement('div');
  marker.className = 'solid-reorder-marker';

  // Items side by side (a strip or grid row) take the marker beside them;
  // stacked items take it above or below.
  const sideBySide = item => {
    const other = item.nextElementSibling?.matches('.solid-reorder-marker') ? item.previousElementSibling : (item.nextElementSibling || item.previousElementSibling);
    return Boolean(other) && Math.abs(other.getBoundingClientRect().top - item.getBoundingClientRect().top) < 4;
  };
  function slot(x, y) {
    let best = null;
    for (const item of items()) {
      if (item === drag.item) continue;
      const box = item.getBoundingClientRect();
      const distance = Math.hypot(x - (box.left + box.width / 2), y - (box.top + box.height / 2));
      if (!best || distance < best.distance) best = { item, box, distance };
    }
    if (!best) return null;
    const across = sideBySide(best.item);
    const rtl = getComputedStyle(list).direction === 'rtl';
    const after = across ? (x > best.box.left + best.box.width / 2) !== rtl : y > best.box.top + best.box.height / 2;
    return { ...best, across, after, reference: after ? best.item.nextElementSibling : best.item };
  }
  function showMarker(target) {
    const frame = list.getBoundingClientRect();
    const { box, across, after } = target;
    const style = marker.style;
    if (across) {
      const rtl = getComputedStyle(list).direction === 'rtl';
      const edge = (after !== rtl) ? box.right : box.left;
      Object.assign(style, { left: `${edge - frame.left + list.scrollLeft - 2}px`, top: `${box.top - frame.top + list.scrollTop}px`, width: '4px', height: `${box.height}px` });
    } else {
      const edge = after ? box.bottom : box.top;
      Object.assign(style, { left: `${box.left - frame.left + list.scrollLeft}px`, top: `${edge - frame.top + list.scrollTop - 2}px`, width: `${box.width}px`, height: '4px' });
    }
    if (!marker.isConnected) list.append(marker);
  }
  function end(commit) {
    if (!drag) return;
    const { item, handle, pointerId, target } = drag;
    drag = null;
    marker.remove();
    item.removeAttribute('data-solid-dragging');
    list.removeAttribute('data-solid-dragging-active');
    if (handle.hasPointerCapture(pointerId)) handle.releasePointerCapture(pointerId);
    if (commit && target) place(item, target.reference);
  }

  list.addEventListener('pointerdown', event => {
    if (list.matches('[data-simply-drop]')) return;
    const handle = event.target.closest('.solid-drag-handle');
    if (!handle || !list.contains(handle) || event.button !== 0) return;
    const item = items().find(each => each.contains(handle));
    event.preventDefault();
    handle.setPointerCapture(event.pointerId);
    drag = { item, handle, pointerId: event.pointerId, target: null };
    item.setAttribute('data-solid-dragging', '');
    list.setAttribute('data-solid-dragging-active', '');
  });
  list.addEventListener('pointermove', event => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    drag.target = slot(event.clientX, event.clientY);
    if (drag.target) showMarker(drag.target);
  });
  list.addEventListener('pointerup', event => {
    if (drag && event.pointerId === drag.pointerId) end(true);
  });
  list.addEventListener('pointercancel', () => end(false));
  win.addEventListener('keydown', event => {
    if (drag && event.key === 'Escape') end(false);
  });

  refresh();
}
