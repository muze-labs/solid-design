// The element that scrolls an element vertically: the element itself (a
// list-detail pane), a scrolling panel or app area around it, or the page.
export function scroller(element) {
  for (let node = element; node; node = node.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(node).overflowY)) return node;
  }
  return element.ownerDocument.scrollingElement;
}

// Scroll `element`'s nearest horizontal scroller so the element starts at its
// edge. Only the horizontal position changes; the scroller's smooth or
// reduced-motion setting applies.
export function scrollIntoViewInline(element) {
  let box = element.parentElement;
  while (box && !/auto|scroll/.test(getComputedStyle(box).overflowX)) box = box.parentElement;
  if (!box) return;
  const offset = element.getBoundingClientRect().left - box.getBoundingClientRect().left - box.clientLeft;
  box.scrollTo({ left: box.scrollLeft + offset });
}

// Navigate to a fragment without the browser's vertical jump in `box`.
export function navigateKeepingScroll(win, hash, box) {
  const top = box.scrollTop;
  win.location.hash = hash;
  box.scrollTo({ top, behavior: 'instant' });
}

export function isPlainClick(event) {
  return event.button === 0 && !event.defaultPrevented
    && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}
