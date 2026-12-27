import { scroller, navigateKeepingScroll, isPlainClick } from './scroller.mjs';

// Keep native fragment navigation, including history, for the inline index.
// Give keyboard users a useful next Tab stop, even after filtering the list.
export function enhanceLetterList(list) {
  const index = list.querySelector(':scope > .solid-jump-index');
  if (!index) return;
  const doc = list.ownerDocument;
  const win = doc.defaultView;
  const reduceMotion = win.matchMedia('(prefers-reduced-motion: reduce)');
  const commands = [...doc.querySelectorAll('a.solid-command[href^="#"]')]
    .filter(link => link.hash === '#' + index.id);
  const firstLink = () => index.querySelector('.solid-jump[href]');
  function sync() {
    const available = !index.hidden && !!firstLink();
    const headings = list.querySelectorAll('.solid-group-letter > .solid-jump');
    for (const link of [...headings, ...commands]) {
      if (available && link.dataset.solidIndexLink) {
        link.setAttribute('href', link.dataset.solidIndexLink);
        delete link.dataset.solidIndexLink;
        if (commands.includes(link)) link.removeAttribute('aria-disabled');
      } else if (!available && link.hash === '#' + index.id) {
        link.dataset.solidIndexLink = link.getAttribute('href');
        link.removeAttribute('href');
        if (commands.includes(link)) link.setAttribute('aria-disabled', 'true');
      }
    }
  }
  sync();
  new MutationObserver(sync).observe(index, {
    attributes:true, attributeFilter:['hidden','href'], childList:true, subtree:true
  });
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
    const link = event.target.closest('.solid-jump[href]');
    if (!link || !isPlainClick(event)) return;
    if (doc.documentElement.dataset.solidDesign !== 'tokamak') {
      if (reduceMotion.matches || doc.documentElement.classList.contains('solid-reduce-motion')) return;
      const toIndex = link.hash === '#' + index.id;
      const target = doc.getElementById(link.hash.slice(1));
      if (!target || (!toIndex && !index.contains(link))) return;
      const box = scroller(list);
      if (doc.startViewTransition && box !== doc.scrollingElement) {
        event.preventDefault();
        transition(link.hash, target, toIndex ? 'index' : 'list', box);
      } else if (!toIndex) {
        event.preventDefault();
        navigateKeepingScroll(win,link.hash,box);
        target.scrollIntoView({behavior:'smooth',block:'start'});
      }
      return;
    }
    if (link.hash === '#' + index.id) {
      doc.defaultView.requestAnimationFrame(() => {
        if (index.matches(":target")) firstLink()?.focus({preventScroll:true});
      });
    } else if (index.contains(link)) {
      const group = doc.getElementById(link.hash.slice(1));
      if (!group || !list.contains(group)) return;
      if (!group.hasAttribute('tabindex')) group.tabIndex = -1;
      group.focus({preventScroll:true});
    }
  });
}
