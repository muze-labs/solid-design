import { scroller } from './scroller.mjs';

// Tabs from a pivot's header links. The headers become ARIA tabs: one Tab stop,
// Arrow Left and Right (mirrored right to left), Home and End. A sideways
// swipe on the content moves to the next or previous tab. By default the URL
// fragment stays the state, replaced rather than added to history, so Back
// leaves the page instead of stepping through tabs. With data-solid-pivot-local
// (for pivots inside a list-detail sidebar or embedded view), panels switch
// locally with hidden so they do not overwrite the page's fragment.
export function enhancePivot(pivot) {
  const doc = pivot.ownerDocument;
  const win = doc.defaultView;
  const reduceMotion = win.matchMedia('(prefers-reduced-motion: reduce)');
  const local = pivot.hasAttribute('data-solid-pivot-local');
  const nav = pivot.querySelector(':scope > .solid-pivot-headers');
  const headers = [...(nav?.querySelectorAll('.solid-pivot-header') || [])];
  const panels = headers.map(header => doc.getElementById(decodeURIComponent(header.hash.slice(1))));
  if (!headers.length || panels.includes(null)) return;

  nav.setAttribute('role', 'tablist');
  headers.forEach((header, index) => {
    const panel = panels[index];
    header.id ||= `${panel.id}-tab`;
    header.setAttribute('role', 'tab');
    header.setAttribute('aria-controls', panel.id);
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', header.id);
    // A panel takes focus itself only when nothing in it can.
    if (!panel.querySelector('a[href], button, input, select, textarea, [tabindex]')) panel.tabIndex = 0;
  });

  // The panel shown by CSS: the one that is or holds the target, else the
  // first. Read from the address: :target is not set yet while the page loads.
  const hashIndex = () => {
    const target = doc.getElementById(decodeURIComponent(win.location.hash.slice(1)));
    return Math.max(0, panels.findIndex(panel => target && panel.contains(target)));
  };
  let localIndex = Math.max(0, headers.findIndex(header => header.getAttribute('aria-selected') === 'true'));
  if (!local) localIndex = hashIndex();
  else {
    const fromHash = hashIndex();
    if (fromHash > 0) localIndex = fromHash;
    pivot.dataset.solidPivotReady = '';
  }

  const shown = () => (local ? localIndex : hashIndex());

  function mark(current) {
    headers.forEach((header, index) => {
      header.setAttribute('aria-selected', String(index === current));
      header.tabIndex = index === current ? 0 : -1;
      if (local) panels[index].hidden = index !== current;
    });
    // Bring the current header into the header row, without scrolling the page.
    const strip = nav.getBoundingClientRect();
    const box = headers[current].getBoundingClientRect();
    if (box.left < strip.left || box.right > strip.right) nav.scrollLeft += box.left - strip.left;
  }

  function select(index, { focus = false, animate = true } = {}) {
    const from = shown();
    if (index === from || index < 0 || index >= panels.length) return;
    const show = () => {
      if (local) {
        localIndex = index;
        mark(index);
        if (focus) headers[index].focus({ preventScroll: true });
      } else {
        // Change the target without the browser's jump to it, and without the
        // focus move to the panel that a fragment navigation makes.
        const box = scroller(pivot);
        const top = box.scrollTop;
        const active = doc.activeElement;
        win.location.replace(`#${panels[index].id}`);
        box.scrollTo({ top, behavior: 'instant' });
        mark(index);
        if (focus) headers[index].focus({ preventScroll: true });
        else if (doc.activeElement !== active) active?.focus({ preventScroll: true });
      }
      pivot.dispatchEvent(new CustomEvent('solid-pivot-change', {
        bubbles: true,
        detail: { index, id: panels[index].id, panel: panels[index] }
      }));
    };
    const reduced = reduceMotion.matches || doc.documentElement.classList.contains('solid-reduce-motion');
    if (!animate || !doc.startViewTransition || reduced) {
      show();
      return;
    }
    const root = doc.documentElement;
    const rtl = getComputedStyle(pivot).direction === 'rtl';
    const shift = root.dataset.solidDesign === 'tokamak' ? 4.5 : 3;
    root.style.setProperty('--solid-pivot-shift', `${(index > from) !== rtl ? shift : -shift}rem`);
    root.dataset.solidPivot = '';
    panels[from].style.viewTransitionName = 'solid-pivot-panel';
    const switching = doc.startViewTransition(() => {
      panels[from].style.viewTransitionName = '';
      panels[index].style.viewTransitionName = 'solid-pivot-panel';
      show();
    });
    switching.finished.finally(() => {
      panels[index].style.viewTransitionName = '';
      delete root.dataset.solidPivot;
      root.style.removeProperty('--solid-pivot-shift');
    });
  }

  nav.addEventListener('click', event => {
    const header = event.target.closest('.solid-pivot-header');
    if (!header) return;
    event.preventDefault();
    select(headers.indexOf(header));
  });
  nav.addEventListener('keydown', event => {
    const current = headers.indexOf(doc.activeElement);
    if (current === -1) return;
    const rtl = getComputedStyle(pivot).direction === 'rtl';
    const step = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[event.key];
    let next = step === undefined ? null : (current + step + headers.length) % headers.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = headers.length - 1;
    if (next === null) return;
    event.preventDefault();
    select(next, { focus: true });
  });

  // Sideways swipes on the content.
  let swipe = null;
  pivot.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse' || !panels.some(panel => panel.contains(event.target))) return;
    swipe = { x: event.clientX, y: event.clientY };
  });
  pivot.addEventListener('pointerup', event => {
    if (!swipe) return;
    const dx = event.clientX - swipe.x;
    const dy = event.clientY - swipe.y;
    swipe = null;
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    const rtl = getComputedStyle(pivot).direction === 'rtl';
    select(shown() + ((dx < 0) !== rtl ? 1 : -1));
  });
  pivot.addEventListener('pointercancel', () => { swipe = null; });

  // Allow programmatic tab selection (e.g. from search or opening an app's section).
  pivot.addEventListener('solid-pivot-select', event => {
    const id = event.detail?.id;
    const index = typeof event.detail?.index === 'number'
      ? event.detail.index
      : panels.findIndex(panel => panel.id === id);
    if (index >= 0) select(index, { focus: Boolean(event.detail?.focus), animate: event.detail?.animate !== false });
  });

  // Back, Forward and links into a panel's content.
  if (!local) win.addEventListener('hashchange', () => mark(shown()));
  mark(shown());
}
