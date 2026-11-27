// Side panels (.solid-side in .solid-sides).
//
// - Buttons with data-solid-side-toggle and aria-controls naming the panel
//   open and close it and show its state with aria-expanded; a button with
//   data-solid-side-close inside it closes it. Opening it over the content
//   moves focus into it; closing it while focus is inside returns focus to
//   the button that opened it.
// - Over the content (a narrow layout), Escape or a tap on the dimmed content
//   closes it. Switching to the
//   narrow layout closes it; switching back restores the wide state.
// - The handle (role="separator") resizes it: drag with mouse, pen or touch,
//   or use Arrow Left and Right (16px, Shift for 64px), Home and End. Widths
//   stay between data-solid-side-min (default 160) and data-solid-side-max
//   (default 60% of the layout), in pixels. Each new width fires
//   "solid-side-resize" with { width } so the app can remember it.
// Each open or close fires "solid-side-toggle" with { open }.
export function enhanceSidePanel(panel) {
  const doc = panel.ownerDocument;
  const win = doc.defaultView;
  const layout = panel.closest('.solid-sides');
  if (!layout || !panel.id) return;
  const toggles = () => [...doc.querySelectorAll(`[data-solid-side-toggle][aria-controls~="${CSS.escape(panel.id)}"]`)];
  // The same width as the stylesheet's container query: below it, panels lie
  // over the content.
  const overlay = () => layout.clientWidth <= 40 * parseFloat(getComputedStyle(doc.documentElement).fontSize);
  let opener = null;

  function show(open, { focus = true } = {}) {
    for (const toggle of toggles()) toggle.setAttribute('aria-expanded', String(open));
    if (open === !panel.hidden) return;
    const hadFocus = panel.contains(doc.activeElement);
    panel.hidden = !open;
    if (open && focus && overlay()) {
      const first = panel.querySelector('.solid-side-content :is(a[href], button, input, select, textarea, [tabindex])');
      if (first) first.focus();
      else {
        panel.tabIndex = -1;
        panel.focus();
      }
    }
    if (!open && hadFocus) (opener?.isConnected ? opener : toggles()[0])?.focus();
    panel.dispatchEvent(new CustomEvent('solid-side-toggle', { bubbles: true, detail: { open } }));
  }

  doc.addEventListener('click', event => {
    const toggle = event.target.closest('[data-solid-side-toggle]');
    if (toggle && toggles().includes(toggle)) {
      opener = toggle;
      show(panel.hidden);
    }
  });
  panel.addEventListener('click', event => {
    if (event.target.closest('[data-solid-side-close]')) show(false);
  });
  // Over the content, a tap on the dimmed content (the layout itself, under
  // its dimming layer) closes the panel and returns focus to its button.
  layout.addEventListener('click', event => {
    if (event.target !== layout || !overlay() || panel.hidden) return;
    show(false);
    (opener?.isConnected ? opener : toggles()[0])?.focus();
  });
  panel.addEventListener('keydown', event => {
    if (event.key === 'Escape' && overlay() && !panel.hidden) {
      event.preventDefault();
      show(false);
    }
  });

  // Narrow layouts start with the panel closed; wide ones get their state back.
  let narrow = overlay();
  let wideOpen = !panel.hidden;
  show(narrow ? false : !panel.hidden, { focus: false });
  new win.ResizeObserver(() => {
    if (overlay() === narrow) return;
    narrow = overlay();
    if (narrow) {
      wideOpen = !panel.hidden;
      show(false, { focus: false });
    } else {
      show(wideOpen, { focus: false });
    }
  }).observe(layout);

  // Resizing.
  const handle = panel.querySelector(':scope > .solid-side-handle');
  if (!handle) return;
  const atEnd = panel.classList.contains('solid-side-end');
  const bounds = () => {
    const min = Number(panel.dataset.solidSideMin) || 160;
    const max = Number(panel.dataset.solidSideMax) || Math.round(layout.clientWidth * 0.6);
    return { min, max: Math.max(min, max) };
  };
  // Only a panel that can be resized (open, beside the content) has a width
  // to report.
  function describe(width = Math.round(panel.getBoundingClientRect().width)) {
    if (panel.hidden || overlay()) return;
    const { min, max } = bounds();
    handle.setAttribute('aria-valuemin', String(min));
    handle.setAttribute('aria-valuemax', String(max));
    handle.setAttribute('aria-valuenow', String(width));
  }
  function resize(width) {
    const { min, max } = bounds();
    const value = Math.round(Math.min(max, Math.max(min, width)));
    panel.style.setProperty('--solid-side-size', `${value}px`);
    describe(value);
    panel.dispatchEvent(new CustomEvent('solid-side-resize', { bubbles: true, detail: { width: value } }));
  }
  // Moving toward the content widens the panel: right for a start panel in a
  // left-to-right layout, left for an end panel; mirrored right to left.
  const grow = () => (atEnd ? -1 : 1) * (getComputedStyle(layout).direction === 'rtl' ? -1 : 1);

  let drag = null;
  handle.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    event.preventDefault();
    drag = { x: event.clientX, width: panel.getBoundingClientRect().width, id: event.pointerId };
    handle.setPointerCapture(event.pointerId);
    handle.setAttribute('data-solid-dragging', '');
    handle.focus({ preventScroll: true });
  });
  handle.addEventListener('pointermove', event => {
    if (drag && event.pointerId === drag.id) resize(drag.width + (event.clientX - drag.x) * grow());
  });
  handle.addEventListener('lostpointercapture', () => {
    drag = null;
    handle.removeAttribute('data-solid-dragging');
  });
  handle.addEventListener('keydown', event => {
    const width = panel.getBoundingClientRect().width;
    const step = (event.shiftKey ? 64 : 16) * grow();
    const { min, max } = bounds();
    const next = { ArrowRight: width + step, ArrowLeft: width - step, Home: min, End: max }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    resize(next);
  });
  new win.ResizeObserver(() => describe()).observe(panel);
  describe();
}
