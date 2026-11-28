// Example only: previous and next screen buttons for the Launcher example,
// [data-launcher-step="-1"] and "1" with aria-controls naming the .launcher.
// They scroll smoothly by one screen (a jump with reduced motion) and follow
// the reading direction. At an end, floating buttons (.launcher-step) are
// hidden, handing focus to the other one; buttons elsewhere, such as in a
// toolbar, are disabled. Swiping and scrolling work without them.
function enhanceLauncher(home) {
  const doc = home.ownerDocument;
  const win = doc.defaultView;
  const buttons = home.id ? [...doc.querySelectorAll(`[data-launcher-step][aria-controls~="${CSS.escape(home.id)}"]`)] : [];
  if (!buttons.length) return;

  const reduceMotion = win.matchMedia('(prefers-reduced-motion: reduce)');
  const rtl = () => getComputedStyle(home).direction === 'rtl';
  const step = () => {
    const screen = home.querySelector(':scope > .launcher-screen:not([hidden])');
    const gap = parseFloat(getComputedStyle(home).columnGap) || 0;
    return screen ? screen.getBoundingClientRect().width + gap : home.clientWidth;
  };
  // At an end when the first or last screen lines up with the edge that
  // screens snap to (the scroll padding), in either reading direction.
  function update() {
    const screens = home.querySelectorAll(':scope > .launcher-screen:not([hidden])');
    if (!screens.length) return;
    const style = getComputedStyle(home);
    const frame = home.getBoundingClientRect();
    const left = frame.left + (parseFloat(style.scrollPaddingLeft) || 0) - 1;
    const right = frame.right - (parseFloat(style.scrollPaddingRight) || 0) + 1;
    const first = screens[0].getBoundingClientRect();
    const last = screens[screens.length - 1].getBoundingClientRect();
    const atStart = rtl() ? first.right <= right : first.left >= left;
    const atEnd = rtl() ? last.left >= left : last.right <= right;
    for (const button of buttons) {
      const off = Number(button.dataset.launcherStep) < 0 ? atStart : atEnd;
      if (!button.matches('.launcher-step')) {
        button.disabled = off;
        continue;
      }
      if (off && button === doc.activeElement) {
        buttons.find(other => other !== button && other.matches('.launcher-step') && !other.hidden)?.focus();
      }
      button.hidden = off;
    }
  }
  for (const button of buttons) {
    button.addEventListener('click', () => {
      home.scrollBy({
        left: Number(button.dataset.launcherStep) * step() * (rtl() ? -1 : 1),
        behavior: reduceMotion.matches ? 'instant' : 'smooth'
      });
    });
  }
  home.addEventListener('scroll', update, { passive: true });
  new win.ResizeObserver(update).observe(home);
  update();
}

document.querySelectorAll('.launcher').forEach(enhanceLauncher);

// The background preference: the waves image or none. It takes effect at once
// and is remembered.
(() => {
  const body = document.body.classList;
  const showBackground = value => body.toggle('launcher-image', value !== 'none');
  const saved = localStorage.getItem('launcher-background');
  if (saved === 'none' || saved === 'waves') {
    document.querySelector(`input[name="background"][value="${saved}"]`).checked = true;
    showBackground(saved);
  }
  for (const choice of document.querySelectorAll('input[name="background"]')) {
    choice.addEventListener('change', () => {
      localStorage.setItem('launcher-background', choice.value);
      showBackground(choice.value);
    });
  }
})();

// The workspace: its name titles the page, and only its screens show. The
// corner menu switches it (account.js); the launcher starts again at its first
// screen.
(() => {
  const home = document.getElementById('screens');
  function showWorkspace(id, name) {
    let shown = 0;
    for (const screen of home.querySelectorAll(':scope > .launcher-screen')) {
      screen.hidden = screen.dataset.workspace !== id;
      if (!screen.hidden) screen.setAttribute('aria-label', `Screen ${++shown}`);
    }
    document.title = `${name[0].toUpperCase()}${name.slice(1)} · Solid Workbench`;
    home.scrollTo({ left: 0, behavior: 'instant' });
    // The step buttons follow the scroll position.
    home.dispatchEvent(new Event('scroll'));
  }
  const current = localStorage.getItem('solid-guide-workspace') || 'studio';
  showWorkspace(current, document.querySelector(`button[data-workspace="${current}"]`)?.textContent.trim() || current);
  document.addEventListener('solid-workspace', event => showWorkspace(event.detail.id, event.detail.name));
})();
