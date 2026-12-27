// The row scrolls natively. Add mouse panning without firing the command
// under the pointer when the drag ends.
export function enhanceCommandRow(row) {
  const box = row.querySelector('.solid-command-track');
  const previous = row.querySelector('[data-solid-previous]');
  const next = row.querySelector('[data-solid-next]');
  if (!box || !previous || !next) return;
  const direction = () => getComputedStyle(box).direction === 'rtl' ? -1 : 1;
  function refresh() {
    // Check the whole row so the scroll buttons never cause their own overflow.
    if (!row.clientWidth) return;
    const available = box.clientWidth + previous.offsetWidth + next.offsetWidth;
    const fits = box.scrollWidth <= available;
    previous.hidden = next.hidden = fits;
    const end = box.scrollWidth - box.clientWidth;
    const left = box.scrollLeft * direction();
    previous.setAttribute('aria-disabled', String(left < 1));
    next.setAttribute('aria-disabled', String(left >= end - 1));
  }
  for (const button of [previous, next]) {
    button.addEventListener('click', () => {
      const step = Math.max(32, box.clientWidth * 0.75);
      box.scrollBy({ left: (button === next ? step : -step) * direction() });
    });
  }
  box.addEventListener('scroll', refresh, { passive: true });
  const observer = new ResizeObserver(refresh);
  observer.observe(row);
  observer.observe(box);
  for (const item of box.children) observer.observe(item);
  let drag;
  box.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse' && event.button === 0 &&
        box.scrollWidth > box.clientWidth) {
      drag = { id: event.pointerId, x: event.clientX, start: box.scrollLeft };
      event.target.setPointerCapture(event.pointerId);
    }
  });
  box.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId || !(event.buttons & 1)) return;
    const distance = drag.x - event.clientX;
    if (Math.abs(distance) >= 5) {
      box.setPointerCapture(event.pointerId);
      drag.moved = true;
    }
    if (drag.moved) box.scrollLeft = drag.start + distance;
  });
  const stop = () => { drag = null; };
  box.addEventListener('pointerup', stop);
  box.addEventListener('pointercancel', stop);
}

export function enhanceContextTools(editor, bar, selectionPlace, place) {
  const doc = editor.ownerDocument;
  const win = doc.defaultView;
  const viewport = win.visualViewport;
  const pane = editor.closest('.solid-edit-pane');
  const frame = pane.closest('.solid-editor-frame');
  const dock = bar.querySelector('[data-solid-dock]');
  if (!pane || !dock) return;
  const toggles = [...bar.querySelectorAll('[data-solid-group-toggle]')];
  const group = toggle => bar.querySelector('#' + CSS.escape(toggle.getAttribute('aria-controls')));
  const main = bar.querySelector('.solid-tool-main');
  const floating = () => bar.matches(':popover-open');
  // Docking selects a location. Only Ctrl+Space requests tools at a caret.
  let pinned = false;
  let requested = false;
  let trigger = null;
  let timer;
  let selecting = false;
  let dismissed = false;
  let saved;

  function buttons(row) {
    return [...row.querySelectorAll('button:enabled')].filter(b => b.getClientRects().length);
  }
  function focusCommand(button) {
    if (!button) return;
    for (const b of bar.querySelectorAll('button')) b.tabIndex = b === button ? 0 : -1;
    button.focus({ preventScroll: true });
    const track = button.closest('.solid-command-track');
    if (!track) return;
    const item = button.getBoundingClientRect();
    const box = track.getBoundingClientRect();
    if (item.left < box.left) track.scrollLeft += item.left - box.left;
    if (item.right > box.right) track.scrollLeft += item.right - box.right;
  }
  function commands(row) {
    return buttons(row).filter(button => !button.matches('[data-solid-previous],[data-solid-next]'));
  }
  function expand(toggle) {
    trigger = toggle;
    for (const b of toggles) {
      b.setAttribute('aria-expanded', String(b === toggle));
      group(b).hidden = b !== toggle;
    }
  }
  function closeGroup() {
    const previous = trigger;
    expand(null);
    if (previous) focusCommand(previous);
  }
  function hide() {
    requested = false;
    saved = null;
    if (floating()) bar.hidePopover();
    pane.removeAttribute('data-solid-room');
    bar.removeAttribute('data-solid-inline');
    bar.setAttribute('popover', 'manual');
    expand(null);
    resetTabStop();
  }
  function resetTabStop() {
    for (const b of bar.querySelectorAll('button')) b.tabIndex = -1;
    main.querySelector('button:enabled').tabIndex = 0;
  }
  function inline(value) {
    if (value === bar.hasAttribute('data-solid-inline')) return;
    const focus = bar.contains(doc.activeElement) && doc.activeElement;
    if (floating()) bar.hidePopover();
    bar.toggleAttribute('data-solid-inline', value);
    if (value) {
      bar.removeAttribute('popover');
      bar.style.removeProperty('left');
      bar.style.removeProperty('top');
    } else {
      bar.setAttribute('popover', 'manual');
    }
    if (focus && value) focusCommand(focus);
  }
  function update(reveal = false) {
    if (!editor.isConnected || dismissed || selecting) return;
    if (!editor.getClientRects().length) {
      hide();
      return;
    }
    const active = doc.activeElement;
    const inside = bar.contains(active);
    const selection = selectionPlace(requested);
    if (!inside && !editor.contains(active)) {
      hide();
      return;
    }
    if (!selection) {
      if (requested) return;
      if (inside) editor.focus({ preventScroll: true });
      hide();
      return;
    }
    saved = doc.getSelection().getRangeAt(0).cloneRange();
    if (pinned) {
      inline(true);
      pane.setAttribute('data-solid-room', '');
      if (frame && reveal) {
        // Keep the selected line above the dock and its command group.
        const bounds = pane.getBoundingClientRect();
        const extra = selection.rect.bottom + main.offsetHeight + 8 - bounds.bottom;
        const available = selection.rect.top - bounds.top - 6;
        if (extra > 0 && available > 0) pane.scrollTop += Math.min(extra, available);
      }
    } else {
      const top = viewport?.offsetTop ?? 0;
      const bottom = top + (viewport?.height ?? win.innerHeight);
      pane.setAttribute('data-solid-room', '');
      const bounds = (frame || pane).getBoundingClientRect();
      let anchor = selection;
      // Leave the native selection menu above the text. Scroll only after
      // selection settles, never in response to ordinary user scrolling.
      const rowHeight = main.offsetHeight || 3.75 * parseFloat(getComputedStyle(doc.documentElement).fontSize);
      const space = rowHeight * 2 + 28;
      if (reveal && !selecting) {
        const extra = anchor.rect.bottom + space - Math.min(bounds.bottom, bottom);
        const available = anchor.rect.top - Math.max(bounds.top, top) - 6;
        if (extra > 0 && available > 0) {
          pane.scrollTop += Math.min(extra, available);
          anchor = selectionPlace(requested) || anchor;
        }
      }
      if (anchor.rect.bottom < Math.max(bounds.top, top) ||
          anchor.rect.top > Math.min(bounds.bottom, bottom)) {
        if (inside) editor.focus({ preventScroll: true });
        hide();
        return;
      }
      inline(anchor.rect.bottom + space > bottom);
      if (!bar.hasAttribute('data-solid-inline')) {
        if (!floating()) bar.showPopover();
        place(bar, anchor.rect, { ...anchor, belowOnly: true });
        const width = viewport?.width ?? win.innerWidth;
        const right = (viewport?.offsetLeft ?? 0) + width - 8;
        const room = right - main.getBoundingClientRect().left;
        bar.style.setProperty('--solid-tool-right', room + 'px');
        bar.style.setProperty('--solid-tool-available', (width - 16) + 'px');
        if (inside && doc.activeElement !== active) focusCommand(active);
      }
    }
    bar.dispatchEvent(new CustomEvent('solid-selection', { bubbles: true }));
  }
  function settle() {
    win.clearTimeout(timer);
    timer = win.setTimeout(() => update(true), 170);
  }
  editor.addEventListener('pointerdown', () => {
    dismissed = false;
    selecting = true;
  });
  editor.addEventListener('keydown', event => {
    if (event.ctrlKey && !event.altKey && !event.metaKey && !event.isComposing &&
        (event.code === 'Space' || event.key === ' ')) {
      event.preventDefault();
      dismissed = false;
      requested = true;
      update(true);
      focusCommand(buttons(main)[0]);
      return;
    }
    if (event.key === 'Tab' && !event.shiftKey && !dismissed && selectionPlace()) {
      // A quick Tab must work before the selection debounce expires.
      update(true);
    }
    if (event.key === 'Escape' && (floating() || bar.hasAttribute('data-solid-inline'))) {
      event.preventDefault();
      dismissed = true;
      hide();
    } else if (event.key !== 'Tab') {
      dismissed = false;
    }
  });
  function release() {
    if (!selecting) return;
    selecting = false;
    settle();
  }
  doc.addEventListener('pointerup', release);
  doc.addEventListener('pointercancel', release);
  doc.addEventListener('selectionchange', () => {
    if (dismissed || selecting) return;
    if (editor.contains(doc.activeElement) || bar.contains(doc.activeElement)) {
      if (!requested && !selectionPlace()) update();
      else settle();
    } else if (floating() || bar.hasAttribute('data-solid-inline')) {
      hide();
    }
  });
  function reposition() {
    if (!pinned && !selecting && (floating() || bar.hasAttribute('data-solid-inline'))) update();
  }
  new ResizeObserver(reposition).observe(pane);
  win.addEventListener('resize', reposition);
  win.addEventListener('scroll', reposition, { capture: true, passive: true });
  viewport?.addEventListener('resize', reposition);
  viewport?.addEventListener('scroll', reposition);
  doc.addEventListener('focusin', event => {
    if (bar.contains(event.target) || editor.contains(event.target)) return;
    dismissed = false;
    expand(null);
    resetTabStop();
    hide();
  });
  function returnToText() {
    editor.focus({ preventScroll: true });
    if (saved && editor.contains(saved.commonAncestorContainer)) {
      const selection = doc.getSelection();
      selection.removeAllRanges();
      selection.addRange(saved);
    }
  }
  bar.addEventListener('mousedown', event => {
    if (event.target.closest('button')) event.preventDefault();
  });
  bar.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (button === dock) {
      pinned = !pinned;
      const dockLabel = dock.querySelector('[data-solid-dock-label]');
      const floatLabel = dock.querySelector('[data-solid-float-label]');
      if (dockLabel && floatLabel) {
        dockLabel.hidden = pinned;
        floatLabel.hidden = !pinned;
      } else {
        dock.textContent = pinned ? 'Float' : 'Dock';
      }
      expand(null);
      returnToText();
      update(true);
      if (bar.getClientRects().length) focusCommand(buttons(main)[0]);
    } else if (toggles.includes(button)) {
      if (bar.contains(doc.activeElement)) focusCommand(button);
      expand(trigger === button ? null : button);
      if (!bar.contains(doc.activeElement)) resetTabStop();
      if (trigger && event.detail === 0) focusCommand(commands(group(button))[0]);
    }
  });
  // Restore the range before the app executes a formatting command.
  bar.addEventListener('click', event => {
    if (event.target.closest('[data-solid-apply]')) {
      returnToText();
      resetTabStop();
    }
  }, true);
  bar.addEventListener('keydown', event => {
    const key = event.key;
    const target = event.target;
    const above = bar.hasAttribute('data-solid-inline');
    const row = target.closest('.solid-tool-group') || main;
    if (key === 'Escape') {
      if (trigger) closeGroup();
      else {
        dismissed = true;
        returnToText();
        hide();
      }
    } else if (toggles.includes(target) && key === (above ? 'ArrowUp' : 'ArrowDown')) {
      expand(target);
      focusCommand(commands(group(target))[0]);
    } else if (row !== main && key === (above ? 'ArrowDown' : 'ArrowUp')) {
      closeGroup();
    } else if (['ArrowLeft','ArrowRight','Home','End'].includes(key)) {
      const items = buttons(row);
      const forward = (key === 'ArrowRight') !== (getComputedStyle(row).direction === 'rtl');
      const index = items.indexOf(target) + (forward ? 1 : -1);
      const next = key === 'Home' ? 0 : key === 'End' ? items.length - 1 : index;
      focusCommand(items[(next + items.length) % items.length]);
    } else return;
    event.preventDefault();
  });
  resetTabStop();
}
