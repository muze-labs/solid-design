// Row actions. A right click, the keyboard's context menu key, or a long
// press on touch opens a row's own menu (the .solid-menu inside a
// .solid-row-item), the same menu its "more" button opens. The long press does
// not also follow the row's link. Opened from the keyboard, focus moves to the
// first item. A menu opened by a press opens on release: opened while still
// pressed, the release would count as a click outside it and close it again.
const LONG_PRESS = 500;
const wired = new WeakSet();

export function enhanceRowMenus(doc) {
  if (wired.has(doc)) return;
  wired.add(doc);
  let press = null;
  let suppressClick = false;

  const rowOf = target => target.closest?.('.solid-row-item');
  const menuOf = item => item?.querySelector('.solid-menu[popover]');
  function open(item, focusFirst) {
    const menu = menuOf(item);
    if (!menu || menu.matches(':popover-open')) return;
    menu.showPopover();
    if (focusFirst) menu.querySelector('.solid-menu-item:not(:disabled)')?.focus();
  }
  const cancel = () => {
    if (press) clearTimeout(press.timer);
    press = null;
  };

  doc.addEventListener('contextmenu', event => {
    const item = rowOf(event.target);
    if (!menuOf(item) || event.target.closest('.solid-menu')) return;
    event.preventDefault();
    if (press?.long) return; // A long press opens it on release.
    if (event.buttons) {
      // Some systems ask for the context menu while the button is still down.
      doc.addEventListener('pointerup', () => setTimeout(() => open(item, false)), { once: true });
    } else {
      // A keyboard-opened context menu has no pointer type.
      open(item, !event.pointerType);
    }
  });

  doc.addEventListener('pointerdown', event => {
    suppressClick = false;
    if (event.pointerType !== 'touch') return;
    const item = rowOf(event.target);
    if (!menuOf(item) || event.target.closest('.solid-menu, .solid-row-action')) return;
    const current = {
      item,
      long: false,
      start: { x: event.clientX, y: event.clientY },
      timer: setTimeout(() => {
        current.long = true;
        suppressClick = true;
      }, LONG_PRESS)
    };
    press = current;
  });
  doc.addEventListener('pointermove', event => {
    if (press && !press.long && Math.hypot(event.clientX - press.start.x, event.clientY - press.start.y) > 10) cancel();
  });
  doc.addEventListener('pointerup', () => {
    if (press?.long) {
      const { item } = press;
      setTimeout(() => open(item, false));
    }
    cancel();
  });
  doc.addEventListener('pointercancel', cancel);
  doc.addEventListener('click', event => {
    if (!suppressClick) return;
    suppressClick = false;
    event.preventDefault();
    event.stopPropagation();
  }, true);
}

// Replace a removed item with "… deleted [undo]" for a while, instead of
// asking for confirmation first. Focus moves to the undo button. Resolves true
// when undone (the item comes back, focus to its first control) or false once
// the time is up (the item goes). The time pauses while the pointer or focus
// is on the placeholder. The app decides what removing and restoring mean.
let removals = 0;

export function removeWithUndo(item, { text, undo = 'undo', timeout = 10000 } = {}) {
  const doc = item.ownerDocument;
  return new Promise(resolve => {
    const original = [...item.childNodes];
    const placeholder = doc.createElement('div');
    placeholder.className = 'solid-row-removed';
    const note = doc.createElement('span');
    note.className = 'solid-row-removed-text';
    note.id = `solid-removed-${++removals}`;
    note.textContent = text;
    const button = doc.createElement('button');
    button.type = 'button';
    button.className = 'solid-button solid-button-quiet';
    button.textContent = undo;
    button.setAttribute('aria-describedby', note.id);
    placeholder.append(note, button);
    item.replaceChildren(placeholder);
    button.focus();

    let remaining = timeout;
    let started = 0;
    let timer = 0;
    // Once undone or removed, nothing restarts the time: moving focus away
    // from the placeholder (as undo does) would otherwise remove the item.
    let settled = false;
    const run = () => {
      if (timer || settled) return;
      started = Date.now();
      timer = setTimeout(commit, remaining);
    };
    const pause = () => {
      if (!timer) return;
      clearTimeout(timer);
      timer = 0;
      remaining = Math.max(2000, remaining - (Date.now() - started));
    };
    function restore() {
      settled = true;
      pause();
      item.replaceChildren(...original);
      item.querySelector('a[href], button')?.focus();
      resolve(true);
    }
    function commit() {
      settled = true;
      timer = 0;
      const hadFocus = item.contains(doc.activeElement);
      const next = item.nextElementSibling || item.previousElementSibling;
      item.remove();
      if (hadFocus) next?.querySelector('a[href], button')?.focus();
      resolve(false);
    }
    button.addEventListener('click', restore);
    placeholder.addEventListener('pointerenter', pause);
    placeholder.addEventListener('pointerleave', run);
    placeholder.addEventListener('focusin', pause);
    placeholder.addEventListener('focusout', event => {
      if (!placeholder.contains(event.relatedTarget)) run();
    });
    // Focus is on the undo button now, so the time starts once it leaves.
    if (!placeholder.contains(doc.activeElement)) run();
  });
}
