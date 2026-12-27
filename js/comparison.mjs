// The host supplies matched pairs and the reason for each change.
export function enhanceComparison(root) {
  const changes = [...root.querySelectorAll('.solid-change')];
  const status = root.querySelector('[data-solid-change-status]');
  const choices = root.querySelectorAll('[data-solid-view-change]');
  if (!changes.length || !status) return;
  let current = 0;
  function select(index, reveal) {
    current = (index + changes.length) % changes.length;
    const change = changes[current];
    for (const item of changes) {
      if (item === change) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
    }
    const label = change.querySelector('h2,h3,h4,h5,h6').textContent;
    status.textContent = (current + 1) + ' of ' + changes.length + ' · ' + label;
    if (reveal) change.scrollIntoView({ block: 'nearest' });
  }
  function show(view) {
    root.dataset.solidComparison = view;
    for (const button of choices) {
      button.setAttribute('aria-pressed', String(button.dataset.solidViewChange === view));
    }
  }
  for (const button of choices) {
    button.addEventListener('click', () => {
      show(button.dataset.solidViewChange);
      changes[current].scrollIntoView({ block: 'nearest' });
    });
  }
  for (const button of root.querySelectorAll('[data-solid-change-step]')) {
    button.addEventListener('click', () => {
      select(current + Number(button.dataset.solidChangeStep), true);
    });
  }
  for (const [index, item] of changes.entries()) {
    item.addEventListener('focusin', () => select(index, false));
    item.addEventListener('click', () => {
      if (current !== index) select(index, false);
    });
  }
  show(root.dataset.solidComparison || 'both');
  select(0, false);
  root.querySelector('[data-solid-review-controls]').hidden = false;
}
