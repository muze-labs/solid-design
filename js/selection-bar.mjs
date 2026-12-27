import { enhanceContextTools } from './context-tools.mjs';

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

  // The selection's box, and where the arrow points: the middle of a
  // selection on one line; for several lines, its end (where the cursor
  // usually is) when the bar is below it, its start when above.
  function selectionPlace(allowCaret = false) {
    const selection = doc.getSelection();
    if (!selection?.rangeCount || (!allowCaret && selection.isCollapsed)) return null;
    const range = selection.getRangeAt(0);
    if (!editable.contains(range.commonAncestorContainer)) return null;
    const rect = range.getBoundingClientRect();
    if (!rect.width && !rect.height) {
      // An empty paragraph may have no caret rectangle.
      if (!range.collapsed) return null;
      const node = range.startContainer;
      const block = node.nodeType === 1 ? node : node.parentElement;
      return { rect: block.getBoundingClientRect() };
    }
    const lines = [...range.getClientRects()].filter(line => line.width || line.height);
    if (!lines.length || rect.height < lines[0].height * 1.5) return { rect };
    const rtl = getComputedStyle(editable).direction === 'rtl';
    const edge = (atEnd, line) => {
      const caret = range.cloneRange();
      caret.collapse(!atEnd);
      const box = caret.getBoundingClientRect();
      if (box.height) return box.left;
      return (atEnd !== rtl) ? line.right : line.left;
    };
    return { rect, below: edge(true, lines.at(-1)), above: edge(false, lines[0]) };
  }
  if (bar.hasAttribute('data-solid-context-tools')) {
    enhanceContextTools(editable, bar, selectionPlace, placeFloatingBar);
    return;
  }
  function update() {
    // Only while editing here: a selection outlives focus moving elsewhere.
    const active = doc.activeElement;
    const place = (editable.contains(active) || bar.contains(active)) && selectionPlace();
    if (!place) {
      // Keep it while the keyboard user works in the toolbar.
      if (!bar.contains(doc.activeElement)) hide();
      return;
    }
    if (!open()) bar.showPopover();
    placeFloatingBar(bar, place.rect, place);
    bar.dispatchEvent(new CustomEvent('solid-selection', { bubbles: true }));
  }
  const reposition = () => {
    const place = open() && selectionPlace();
    if (place) placeFloatingBar(bar, place.rect, place);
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

// Place a fixed toolbar below `rect` (client coordinates), or above it when
// there is no room below, inside the visual viewport: the part of the page
// actually on screen, which excludes a phone keyboard and follows pinch zoom.
// Below is the default because phones show their own selection tools above
// a selection. The bar's arrow points at `below` or `above` (a client x), or
// at the middle of `rect`; data-solid-side tells the styles which side the
// bar is on.
export function placeFloatingBar(bar, rect, { below, above, belowOnly = false } = {}) {
  const win = bar.ownerDocument.defaultView;
  const viewport = win.visualViewport;
  const view = viewport
    ? { left: viewport.offsetLeft, top: viewport.offsetTop, width: viewport.width, height: viewport.height }
    : { left: 0, top: 0, width: win.innerWidth, height: win.innerHeight };
  const edge = 8;
  // Room for the arrow between the selection and the bar.
  const gap = 12;
  const width = bar.offsetWidth;
  const height = bar.offsetHeight;
  let side = 'below';
  let top = rect.bottom + gap;
  if (!belowOnly && top + height > view.top + view.height - edge && rect.top - gap - height >= view.top + edge) {
    side = 'above';
    top = rect.top - gap - height;
  }
  top = Math.max(view.top + edge, Math.min(top, view.top + view.height - height - edge));
  const middle = rect.left + rect.width / 2;
  const target = (side === 'below' ? below : above) ?? middle;
  let left = target - width / 2;
  left = Math.max(view.left + edge, Math.min(left, view.left + view.width - width - edge));
  // Keep the arrow on the bar, clear of its ends.
  const arrow = Math.max(12, Math.min(target - left, width - 12));
  bar.dataset.solidSide = side;
  bar.style.top = `${Math.round(top)}px`;
  bar.style.left = `${Math.round(left)}px`;
  bar.style.setProperty('--solid-arrow-x', `${Math.round(arrow)}px`);
}
