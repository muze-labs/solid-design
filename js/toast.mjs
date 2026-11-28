// notify(text, { title }) shows a toast: a quiet card at the top right of the screen.
// A new notice replaces the current one. It stays ten seconds, paused while the
// pointer or focus is on it, and has a dismiss button. Screen readers hear it
// through a polite status message. While a modal dialog is open the toast
// appears in that dialog, above it, so it stays visible and usable.
const DURATION = 10000;
const hosts = new WeakMap();
// Feather's "x", inline so the toast needs no sprite path.
const X = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';

function hostFor(doc) {
  // The dialog in view: one opened from another covers it.
  const parent = [...doc.querySelectorAll('dialog:modal')].filter(dialog => !dialog.hasAttribute('data-solid-covered')).at(-1) || doc.body;
  let host = hosts.get(parent);
  if (!host) {
    const status = doc.createElement('p');
    status.className = 'solid-sr-only';
    status.setAttribute('role', 'status');
    const region = doc.createElement('div');
    region.className = 'solid-toasts';
    region.setAttribute('popover', 'manual');
    parent.append(status, region);
    host = { status, region, toast: null };
    hosts.set(parent, host);
  }
  return host;
}

export function notify(text, { title = '', document: doc = globalThis.document } = {}) {
  const host = hostFor(doc);
  if (host.toast) host.toast.remove();

  const toast = doc.createElement('div');
  toast.className = 'solid-toast';
  const body = doc.createElement('div');
  body.className = 'solid-toast-body';
  if (title) {
    const heading = doc.createElement('p');
    heading.className = 'solid-toast-title';
    heading.textContent = title;
    body.append(heading);
  }
  const message = doc.createElement('p');
  message.className = 'solid-toast-text';
  message.textContent = text;
  body.append(message);
  const dismiss = doc.createElement('button');
  dismiss.type = 'button';
  dismiss.className = 'solid-toast-dismiss';
  dismiss.setAttribute('aria-label', 'Dismiss notification');
  dismiss.innerHTML = X;
  toast.append(body, dismiss);

  host.toast = toast;
  host.region.append(toast);
  if (!host.region.matches(':popover-open')) host.region.showPopover();
  const returnFocus = doc.activeElement;

  // Let the status element settle before changing it, so it is announced.
  host.status.textContent = '';
  setTimeout(() => { host.status.textContent = title ? `${title}. ${text}` : text; }, 100);

  let remaining = DURATION;
  let started = 0;
  let timer = 0;
  const run = () => {
    if (timer || toast.dataset.solidClosing !== undefined) return;
    started = Date.now();
    timer = setTimeout(close, remaining);
  };
  const pause = () => {
    if (!timer) return;
    clearTimeout(timer);
    timer = 0;
    remaining = Math.max(2000, remaining - (Date.now() - started));
  };
  function close() {
    pause();
    if (toast.dataset.solidClosing !== undefined) return;
    const hadFocus = toast.contains(doc.activeElement);
    toast.dataset.solidClosing = '';
    const ms = parseFloat(getComputedStyle(toast).transitionDuration) * 1000 || 0;
    setTimeout(() => {
      toast.remove();
      if (host.toast === toast) {
        host.toast = null;
        host.region.hidePopover();
      }
      if (hadFocus && returnFocus?.isConnected) returnFocus.focus();
    }, ms + 20);
  }

  toast.addEventListener('pointerenter', pause);
  toast.addEventListener('pointerleave', run);
  toast.addEventListener('focusin', pause);
  toast.addEventListener('focusout', event => {
    if (!toast.contains(event.relatedTarget)) run();
  });
  dismiss.addEventListener('click', close);
  run();
  return { close };
}
