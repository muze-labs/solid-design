import { scroller, scrollIntoViewInline, navigateKeepingScroll, isPlainClick } from './scroller.mjs';

// Fragment links own navigation. This enhancement adds selection and focus, and
// keeps the list where it is when a row opens its detail.
export function enhanceListDetail(layout) {
  const doc = layout.ownerDocument;
  const win = doc.defaultView;
  const master = layout.querySelector('.solid-master');

  // The detail a fragment opens: the detail itself, or the one around it.
  const detailOf = element => {
    const detail = element?.closest('.solid-detail');
    return detail?.parentElement === layout ? detail : null;
  };

  function select(event) {
    // Rapid Back/Forward can queue several changes before the browser paints.
    if (event && event.newURL !== win.location.href) return;
    const anchor = doc.getElementById(decodeURIComponent(win.location.hash.slice(1)));
    const target = detailOf(anchor);
    const links = master?.querySelectorAll('.solid-row[href]') || [];
    let previous;
    for (const link of links) {
      if (target && link.hash === '#' + anchor.id) {
        link.setAttribute('aria-current', 'true');
        // In a group that is closed: open it, so the current row shows.
        const group = link.closest('details:not([open])');
        if (group) group.open = true;
      } else {
        link.removeAttribute('aria-current');
      }
      if (link.href === event?.oldURL) previous = link;
    }
    if (target && anchor !== target) {
      // Something inside the detail: scroll the detail pane to it, within the
      // pane only, and continue there.
      const margin = parseFloat(getComputedStyle(anchor).scrollMarginBlockStart) || 0;
      let box = anchor.parentElement;
      while (box !== target && !(/auto|scroll/.test(getComputedStyle(box).overflowY) && box.scrollHeight > box.clientHeight)) box = box.parentElement;
      box.scrollTop += anchor.getBoundingClientRect().top - box.getBoundingClientRect().top - margin;
      (anchor.matches('[tabindex], a[href], button, input, select, textarea') ? anchor : target).focus({ preventScroll: true });
    } else if (target) {
      target.focus({ preventScroll: true });
    } else if (previous) {
      const destination = doc.querySelector(':target');
      if (!destination || master.contains(destination)) previous.focus();
    }
  }

  // Opening a detail would make the browser scroll its target into view. When
  // the list scrolls with the page, that moves the list (a sticky detail is
  // measured where it would sit unstuck). Keep the list's vertical position and
  // only bring the detail pane in sideways, for the narrow strip; that scroll
  // follows the scroller's smooth or reduced-motion setting.
  master?.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || !isPlainClick(event)) return;
    const detail = detailOf(doc.getElementById(decodeURIComponent(link.hash.slice(1))));
    if (!detail) return;

    event.preventDefault();
    navigateKeepingScroll(win, link.hash, scroller(master));
    scrollIntoViewInline(detail);
  });

  win.addEventListener('hashchange', select);
  select();
}
