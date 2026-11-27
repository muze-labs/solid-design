import { scroller, navigateKeepingScroll, isPlainClick } from './scroller.mjs';

// Switching between a letter list and its index of initials. Where the list
// scrolls in its own area and the browser has view transitions, the switch
// animates: the list steps back as the index comes forward, and the other way
// round, landing on the chosen group. Otherwise choosing an initial scrolls
// smoothly to its group. With reduced motion, or without this script, the
// links simply jump.
export function enhanceLetterList(list) {
  const doc = list.ownerDocument;
  const win = doc.defaultView;
  const reduceMotion = win.matchMedia('(prefers-reduced-motion: reduce)');
  const index = list.querySelector(':scope > .solid-jump-index');
  if (!index) return;

  function transition(hash, target, direction, box) {
    const root = doc.documentElement;
    // Animate a snapshot of the scrolling area: a fixed box, unlike the list.
    box.style.viewTransitionName = 'solid-letter-list';
    root.dataset.solidLetters = direction;
    const switching = doc.startViewTransition(() => {
      win.location.hash = hash;
      target.scrollIntoView({ block: 'start', behavior: 'instant' });
    });
    switching.finished.finally(() => {
      box.style.viewTransitionName = '';
      delete root.dataset.solidLetters;
    });
  }

  list.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || reduceMotion.matches || !isPlainClick(event)) return;
    const toIndex = link.hash === `#${index.id}`;
    const toGroup = index.contains(link);
    if (!toIndex && !toGroup) return;
    const target = doc.getElementById(decodeURIComponent(link.hash.slice(1)));
    if (!target) return;

    const box = scroller(list);
    if (doc.startViewTransition && box !== doc.scrollingElement) {
      event.preventDefault();
      transition(link.hash, target, toIndex ? 'index' : 'list', box);
    } else if (toGroup) {
      event.preventDefault();
      navigateKeepingScroll(win, link.hash, box);
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
}
