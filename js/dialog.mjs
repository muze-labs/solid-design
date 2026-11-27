// Animated closing for dialogs, as in Solid Workbench: play the dialog's
// leaving transition first (data-solid-closing), then really close it. This
// works in every browser, also where CSS cannot animate a closing dialog. The
// dialog stays modal until it has gone. Opening is animated by CSS alone.
//
// Escape and <form method="dialog"> (close buttons, picker rows) go through
// this automatically and keep their return value. Code that closes a dialog
// itself can call closeDialog(dialog, value).
const closing = new WeakMap();

export function enhanceDialog(dialog) {
  dialog.addEventListener('cancel', event => {
    // Another handler (for example an unsaved-changes guard) may own this close.
    if (event.defaultPrevented) return;
    event.preventDefault();
    closeDialog(dialog);
  });

  dialog.addEventListener('submit', event => {
    const form = event.target;
    const method = event.submitter?.getAttribute('formmethod') || form.getAttribute('method');
    if (event.defaultPrevented || method?.toLowerCase() !== 'dialog' || form.closest('dialog') !== dialog) return;
    event.preventDefault();
    // Like the native close: a submitter's value becomes the return value.
    closeDialog(dialog, event.submitter ? event.submitter.value : undefined);
  });
}

// Close after the leaving transition. Returns a promise that settles once the
// dialog is closed and focus has returned.
export function closeDialog(dialog, value) {
  if (!dialog.open) return Promise.resolve();
  if (closing.has(dialog)) return closing.get(dialog);

  let resolve;
  const done = new Promise(settle => { resolve = settle; });
  closing.set(dialog, done);

  let deadline = 0;
  const finish = () => {
    clearTimeout(deadline);
    dialog.removeEventListener('transitionend', onEnd);
    dialog.close(value);
    // Closed looks the same as closing, so nothing animates twice.
    dialog.removeAttribute('data-solid-closing');
    closing.delete(dialog);
    resolve();
  };
  const onEnd = event => {
    if (event.target === dialog && event.propertyName === 'opacity') finish();
  };

  dialog.setAttribute('data-solid-closing', '');
  const ms = parseFloat(getComputedStyle(dialog).transitionDuration) * 1000 || 0;
  if (ms) {
    dialog.addEventListener('transitionend', onEnd);
    // Background tabs may not deliver transitionend; close regardless.
    deadline = setTimeout(finish, ms + 100);
  } else {
    // Reduced motion (or no transition): close at once.
    finish();
  }
  return done;
}
