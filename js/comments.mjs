// Optional collapse-all / expand-all toggle for a .solid-comments tree.
// Individual comment folding works natively via <details>/<summary>.
export function enhanceCommentsToggle(button) {
  const id = button.getAttribute('aria-controls');
  const list = id && button.ownerDocument.getElementById(id);
  if (!list) return;

  const collapseLabel = button.dataset.collapseLabel || 'Collapse all';
  const expandLabel = button.dataset.expandLabel || 'Expand all';

  const topDetails = () =>
    Array.from(list.children)
      .map(item => item.querySelector(':scope > details.solid-comment'))
      .filter(Boolean);

  const sync = () => {
    const details = topDetails();
    const allClosed = details.length > 0 && details.every(item => !item.open);
    button.textContent = allClosed ? expandLabel : collapseLabel;
    button.setAttribute('aria-expanded', String(!allClosed));
  };

  button.addEventListener('click', () => {
    const details = topDetails();
    const shouldOpen = details.length > 0 && details.every(item => !item.open);
    for (const item of details) item.open = shouldOpen;
    sync();
  });

  // Toggle events on <details> do not bubble; listen in the capture phase.
  list.addEventListener('toggle', event => {
    if (event.target?.parentElement?.parentElement === list) sync();
  }, true);

  sync();
}
