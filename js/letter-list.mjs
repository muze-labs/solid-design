// Choosing an initial navigates to its group, which closes the index. Instead of
// the browser's instant jump, scroll smoothly from the top of the list to the
// group. With reduced motion, or without this script, the jump stays.
export function enhanceLetterList(list) {
  const doc = list.ownerDocument;
  const win = doc.defaultView;
  const reduceMotion = win.matchMedia('(prefers-reduced-motion: reduce)');
  const box = scroller(list);

  list.addEventListener('click', event => {
    const link = event.target.closest('.solid-jump-index a[href^="#"]');
    if (!link || reduceMotion.matches || event.defaultPrevented) return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = doc.getElementById(decodeURIComponent(link.hash.slice(1)));
    if (!target) return;

    event.preventDefault();
    const top = box.scrollTop;
    win.location.hash = link.hash;
    box.scrollTop = top;
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

// The list may scroll itself (a list-detail pane), sit inside a scrolling
// panel, or scroll with the page.
function scroller(element) {
  for (let node = element; node; node = node.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(node).overflowY)) return node;
  }
  return element.ownerDocument.scrollingElement;
}
