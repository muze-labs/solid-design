// A floating toolbar for a text selection. Mark the editable element with
// data-solid-selection-bar naming the toolbar (a solid-floating-bar popover):
// the toolbar shows while text in it is selected, placed by placeFloatingBar.
// Pressing its buttons keeps the selection. Tab reaches it after the text,
// arrow keys move between its buttons and Escape returns to the text. The
// toolbar fires "solid-selection" whenever the selection changes, so the app
// can update pressed states; what each command does stays with the app.
export function enhanceSelectionBar(editable) {
  const doc = editable.ownerDocument;
  const win = doc.defaultView;
  const bar = doc.getElementById(editable.dataset.solidSelectionBar);
  if (!bar) return;

  const open = () => bar.matches(':popover-open');
  const hide = () => { if (open()) bar.hidePopover(); };

  function selectionRect() {
    const selection = doc.getSelection();
    if (!selection?.rangeCount || selection.isCollapsed) return null;
    const range = selection.getRangeAt(0);
    if (!editable.contains(range.commonAncestorContainer)) return null;
    const rect = range.getBoundingClientRect();
    return rect.width || rect.height ? rect : null;
  }

  function update() {
    // Only while editing here: a selection outlives focus moving elsewhere.
    const active = doc.activeElement;
    const rect = (editable.contains(active) || bar.contains(active)) && selectionRect();
    if (!rect) {
      // Keep it while the keyboard user works in the toolbar.
      if (!bar.contains(doc.activeElement)) hide();
      return;
    }
    if (!open()) bar.showPopover();
    placeFloatingBar(bar, rect);
    bar.dispatchEvent(new CustomEvent('solid-selection', { bubbles: true }));
  }
  const reposition = () => {
    const rect = open() && selectionRect();
    if (rect) placeFloatingBar(bar, rect);
  };

  doc.addEventListener('selectionchange', update);
  win.addEventListener('scroll', reposition, { capture: true, passive: true });
  win.addEventListener('resize', reposition);
  win.visualViewport?.addEventListener('resize', reposition);
  win.visualViewport?.addEventListener('scroll', reposition);
  doc.addEventListener('focusin', event => {
    if (!editable.contains(event.target) && !bar.contains(event.target)) hide();
  });

  // A pointer press on a button would otherwise move focus and lose the selection.
  bar.addEventListener('mousedown', event => {
    if (event.target.closest('button')) event.preventDefault();
  });
  bar.addEventListener('keydown', event => {
    const buttons = [...bar.querySelectorAll('button:not(:disabled)')];
    const index = buttons.indexOf(doc.activeElement);
    if (event.key === 'Escape') {
      event.preventDefault();
      hide();
      editable.focus();
    } else if ((event.key === 'ArrowRight' || event.key === 'ArrowLeft') && index !== -1) {
      event.preventDefault();
      const step = (event.key === 'ArrowRight') === (getComputedStyle(bar).direction !== 'rtl') ? 1 : -1;
      buttons[(index + step + buttons.length) % buttons.length].focus();
    }
  });
}

// Place a fixed toolbar above `rect` (client coordinates), or below it when
// there is no room, inside the visual viewport: the part of the page actually
// on screen, which excludes a phone keyboard and follows pinch zoom.
export function placeFloatingBar(bar, rect) {
  const win = bar.ownerDocument.defaultView;
  const viewport = win.visualViewport;
  const view = viewport
    ? { left: viewport.offsetLeft, top: viewport.offsetTop, width: viewport.width, height: viewport.height }
    : { left: 0, top: 0, width: win.innerWidth, height: win.innerHeight };
  const gap = 8;
  const width = bar.offsetWidth;
  const height = bar.offsetHeight;
  let top = rect.top - height - gap;
  if (top < view.top + gap) top = rect.bottom + gap;
  top = Math.max(view.top + gap, Math.min(top, view.top + view.height - height - gap));
  let left = rect.left + rect.width / 2 - width / 2;
  left = Math.max(view.left + gap, Math.min(left, view.left + view.width - width - gap));
  bar.style.top = `${Math.round(top)}px`;
  bar.style.left = `${Math.round(left)}px`;
}
