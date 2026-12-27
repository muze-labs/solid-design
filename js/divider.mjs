// A vertical separator changes width. A horizontal one changes height.
export function enhanceDivider(panel, layout, limit) {
  const handle = panel.querySelector(':scope > .solid-side-handle');
  if (!handle) return;
  const height = handle.getAttribute('aria-orientation') === 'horizontal';
  const axis = height ? 'height' : 'width';
  const coordinate = height ? 'clientY' : 'clientX';
  const size = () => Math.round(panel.getBoundingClientRect()[axis]);
  const start = () => panel.classList.contains('solid-side-start');
  const direction = () => {
    if (height) return -1;
    const rtl = getComputedStyle(layout).direction === 'rtl';
    return start() !== rtl ? 1 : -1;
  };
  const initial = panel.style.getPropertyValue('--solid-side-size');
  const controls = panel.querySelectorAll('[data-solid-size]');
  function bounds() {
    const min = Number(panel.dataset.solidSideMin) || (height ? 80 : 160);
    const available = height ? layout.clientHeight : layout.clientWidth;
    const max = Number(panel.dataset.solidSideMax) || Math.round(available * 0.6);
    return { min, max: Math.max(min, Math.min(max, limit?.() ?? Infinity)) };
  }
  function describe() {
    if (!handle.getClientRects().length) return;
    const { min, max } = bounds();
    const value = size();
    handle.setAttribute('aria-valuemin', String(min));
    handle.setAttribute('aria-valuemax', String(max));
    handle.setAttribute('aria-valuenow', String(value));
    handle.setAttribute('aria-valuetext', value + ' px');
    for (const button of controls) {
      const action = button.dataset.solidSize;
      button.setAttribute('aria-disabled', String(
        (action === 'smaller' && value <= min) || (action === 'larger' && value >= max)
      ));
    }
  }
  function resize(value) {
    const { min, max } = bounds();
    const clamped = Math.round(Math.min(max, Math.max(min, value)));
    panel.style.setProperty('--solid-side-size', clamped + 'px');
    describe();
    panel.dispatchEvent(new CustomEvent('solid-side-resize', {
      bubbles: true, detail: { [axis]: size() }
    }));
  }
  for (const button of controls) {
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-disabled') === 'true') return;
      const action = button.dataset.solidSize;
      if (action === 'restore') {
        panel.style.setProperty('--solid-side-size', initial);
        resize(size());
      } else {
        resize(size() + (action === 'larger' ? 16 : -16));
      }
    });
  }
  let drag;
  handle.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    event.preventDefault();
    drag = { position: event[coordinate], size: size(), id: event.pointerId };
    handle.setPointerCapture(event.pointerId);
    handle.setAttribute('data-solid-dragging', '');
    handle.focus({ preventScroll: true });
  });
  handle.addEventListener('pointermove', event => {
    if (drag?.id === event.pointerId) {
      resize(drag.size + (event[coordinate] - drag.position) * direction());
    }
  });
  handle.addEventListener('lostpointercapture', () => {
    drag = null;
    handle.removeAttribute('data-solid-dragging');
  });
  handle.addEventListener('keydown', event => {
    const step = (event.shiftKey ? 64 : 16) * direction();
    const { min, max } = bounds();
    const next = {
      [height ? 'ArrowDown' : 'ArrowRight']: size() + step,
      [height ? 'ArrowUp' : 'ArrowLeft']: size() - step,
      Home: min, End: max
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    resize(next);
  });
  const observer = new ResizeObserver(describe);
  observer.observe(panel);
  observer.observe(layout);
  describe();
  return describe;
}
