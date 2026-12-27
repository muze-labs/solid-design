// A return link can point into a folded branch. Open only its ancestors.
export function enhanceTrail(root) {
  root.addEventListener('click', event => {
    const link = event.target.closest('a[data-solid-return]');
    if (!link || event.button || event.altKey || event.metaKey ||
        event.ctrlKey || event.shiftKey) return;
    const step = root.ownerDocument.getElementById(link.hash.slice(1));
    if (!step || !root.contains(step)) return;
    event.preventDefault();
    for (let branch = step.parentElement; branch !== root; branch = branch.parentElement) {
      if (branch.matches('details')) branch.open = true;
    }
    step.focus({ preventScroll: true });
    step.scrollIntoView({ block: 'nearest' });
  });
}
