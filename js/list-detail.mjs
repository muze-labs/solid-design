import { scroller, scrollIntoViewInline, navigateKeepingScroll, isPlainClick } from './scroller.mjs';

// Fragment links own navigation. This enhancement adds selection and focus, and
// keeps the list where it is when a row opens its detail.
export function enhanceListDetail(layout) {
  const doc = layout.ownerDocument;
  const win = doc.defaultView;
  const master = layout.querySelector('.solid-master');

  function select(event) {
    // Rapid Back/Forward can queue several changes before the browser paints.
    if (event && event.newURL !== win.location.href) return;
    const target = layout.querySelector('.solid-detail:target');
    const links = master?.querySelectorAll('.solid-row[href]') || [];
    let previous;
    for (const link of links) {
      if (target && link.hash === '#' + target.id) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
      if (link.href === event?.oldURL) previous = link;
    }
    if (target) {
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
    const detail = doc.getElementById(decodeURIComponent(link.hash.slice(1)));
    if (!detail || detail.parentElement !== layout || !detail.matches('.solid-detail')) return;

    event.preventDefault();
    navigateKeepingScroll(win, link.hash, scroller(master));
    scrollIntoViewInline(detail);
  });

  win.addEventListener('hashchange', select);
  select();
}
