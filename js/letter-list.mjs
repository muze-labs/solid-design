import { scroller, navigateKeepingScroll, isPlainClick } from './scroller.mjs';

// Choosing an initial navigates to its group, which closes the index. Instead of
// the browser's instant jump, scroll smoothly from the top of the list to the
// group. With reduced motion, or without this script, the jump stays.
export function enhanceLetterList(list) {
  const doc = list.ownerDocument;
  const win = doc.defaultView;
  const reduceMotion = win.matchMedia('(prefers-reduced-motion: reduce)');

  list.addEventListener('click', event => {
    const link = event.target.closest('.solid-jump-index a[href^="#"]');
    if (!link || reduceMotion.matches || !isPlainClick(event)) return;
    const target = doc.getElementById(decodeURIComponent(link.hash.slice(1)));
    if (!target) return;

    event.preventDefault();
    navigateKeepingScroll(win, link.hash, scroller(list));
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}
