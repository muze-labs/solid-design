import { enhanceDivider } from './divider.mjs';

export function enhanceWorkspace(layout) {
  const doc = layout.ownerDocument;
  const main = layout.querySelector(':scope > .solid-sides-main');
  if (!main) return;
  const panels = [...layout.querySelectorAll(':scope > .solid-side')];
  const toggles = panel => [...doc.querySelectorAll(
    '[data-solid-side-toggle][aria-controls~="' + CSS.escape(panel.id) + '"]'
  )];
  // Requested panels survive a shortage of space. The last request wins
  // when the main task can share room with only one of them.
  const wanted = new Set(panels.filter(panel => !panel.hidden));
  const refresh = new Map();
  const focus = new Map();
  const rem = () => parseFloat(getComputedStyle(doc.documentElement).fontSize);
  const narrow = () => layout.clientWidth <= 40 * rem();
  const spare = () => layout.clientWidth -
    (Number(layout.dataset.solidWorkspace) || 24) * rem();
  let overlay = null;
  layout.setAttribute('data-solid-ready', '');

  function arrange() {
    if (!layout.clientWidth) return;
    if (!narrow()) overlay = null;
    const visible = new Set();
    if (overlay) visible.add(overlay);
    if (!narrow()) {
      let remaining = spare();
      for (const panel of [...wanted].reverse()) {
        // Measure the requested width even if this panel was folded.
        const width = parseFloat(getComputedStyle(panel).inlineSize);
        const minimum = Number(panel.dataset.solidSideMin) || 160;
        if (width <= remaining || !visible.size) {
          visible.add(panel);
          const available = Math.max(minimum, remaining);
          panel.style.setProperty('--solid-side-limit', available + 'px');
          remaining -= Math.min(width, available);
        }
      }
    }
    main.inert = Boolean(overlay);
    for (const panel of panels) {
      const open = visible.has(panel);
      for (const toggle of toggles(panel)) {
        toggle.setAttribute('aria-expanded', String(open));
      }
      if (!panel.hidden && !open) {
        if (panel.contains(doc.activeElement)) toggles(panel)[0]?.focus();
      }
      if (panel.hidden === open) {
        panel.hidden = !open;
        panel.dispatchEvent(new CustomEvent('solid-side-toggle', {
          bubbles: true, detail: { open, folded: !open && wanted.has(panel) }
        }));
      }
    }
    for (const panel of visible) {
      const other = panels.find(item => item !== panel && visible.has(item));
      const limit = Math.max(160, spare() - (other?.offsetWidth || 0));
      panel.style.setProperty('--solid-side-limit', limit + 'px');
    }
    for (const describe of refresh.values()) describe?.();
  }
  function close(panel) {
    wanted.delete(panel);
    if (overlay === panel) overlay = null;
    arrange();
    toggles(panel)[0]?.focus();
  }
  for (const panel of panels) {
    panel.addEventListener('focusin', event => {
      focus.set(panel, event.target);
    });
    for (const button of toggles(panel)) {
      button.addEventListener('click', () => {
        if (!panel.hidden) {
          close(panel);
          return;
        }
        wanted.delete(panel);
        wanted.add(panel);
        if (narrow()) overlay = panel;
        arrange();
        if (overlay) {
          const last = focus.get(panel);
          const target = last?.getClientRects().length ? last :
            panel.querySelector('[data-solid-side-close]');
          target?.focus();
        }
      });
    }
    panel.addEventListener('click', event => {
      if (event.target.closest('[data-solid-side-close]')) close(panel);
      const link = event.target.closest('a[href^="#"]');
      const target = link && doc.getElementById(link.hash.slice(1));
      if (target && main.contains(target)) {
        event.preventDefault();
        if (overlay) {
          overlay = null;
          arrange();
        }
        target.focus({ preventScroll: true });
        target.scrollIntoView({ block: 'nearest' });
      }
    });
    panel.addEventListener('keydown', event => {
      if (event.key === 'Escape' && overlay === panel) {
        event.preventDefault();
        close(panel);
      }
    });
    refresh.set(panel, enhanceDivider(panel, layout, () => {
      const other = panels.find(item => item !== panel && !item.hidden);
      return spare() - (other?.offsetWidth || 0);
    }));
  }
  layout.addEventListener('click', event => {
    if (event.target === layout && overlay) close(overlay);
  });
  for (const pane of main.querySelectorAll(':scope > .solid-bottom-pane')) {
    enhanceDivider(pane, main);
  }
  layout.addEventListener('solid-side-resize', arrange);
  new ResizeObserver(arrange).observe(layout);
  arrange();
}
