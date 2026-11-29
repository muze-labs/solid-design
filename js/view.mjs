// Embedded views. A view becomes "loading" when its frame gets a new address
// and "ready" once the frame has loaded, unless it has data-solid-view-confirm:
// then the app sets ready itself, for example after a handshake with the
// embedded app. The app sets "failed", or "blocked" when the reader may not
// see what the view shows. Each state is announced, using the view's own
// loading status or its alert for that state, and the frame is inert while it
// is hidden. Focus inside the view that would disappear moves to the view.
let views = 0;

export function enhanceView(view) {
  const doc = view.ownerDocument;
  const win = doc.defaultView;
  const frame = view.querySelector(':scope > .solid-view-frame');
  if (!frame) return;

  const live = doc.createElement('p');
  live.className = 'solid-sr-only';
  live.setAttribute('role', 'status');
  live.id = `solid-view-status-${++views}`;
  view.append(live);
  if (!view.hasAttribute('tabindex')) view.tabIndex = -1;

  const textOf = selector => (view.querySelector(selector)?.textContent || '').replace(/\s+/g, ' ').trim();
  let last = null;
  function update() {
    const state = view.dataset.solidView || 'ready';
    if (state === last) return;
    last = state;
    const hidden = state !== 'ready';
    frame.inert = hidden;
    view.setAttribute('aria-busy', String(state === 'loading'));
    // Keep focus in place when what holds it is hidden: the frame while
    // loading, the alert's buttons once the view is ready again.
    const active = doc.activeElement;
    if (view.contains(active) && active !== view && (active === frame ? hidden : !['failed', 'blocked'].includes(state))) {
      view.focus({ preventScroll: true });
    }
    live.textContent = state === 'loading' ? textOf('.solid-view-loading')
      : ['failed', 'blocked'].includes(state) ? (textOf(`.solid-view-${state} .solid-alert-body`) || textOf(`.solid-view-${state}`)) : '';
  }

  new win.MutationObserver(update).observe(view, { attributes: true, attributeFilter: ['data-solid-view'] });
  new win.MutationObserver(() => {
    if (frame.getAttribute('src')) view.dataset.solidView = 'loading';
  }).observe(frame, { attributes: true, attributeFilter: ['src'] });
  frame.addEventListener('load', () => {
    if (!frame.getAttribute('src') || view.hasAttribute('data-solid-view-confirm')) return;
    if (view.dataset.solidView === 'loading') view.dataset.solidView = 'ready';
  });
  update();
}
