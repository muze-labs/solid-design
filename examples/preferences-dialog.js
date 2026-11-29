// Example pages only: an app's preferences are its section of the Preferences
// app, shown in a wide dialog (as the Launcher does). The frame loads when
// the dialog first opens, at the app's section (data-preferences-src).
(() => {
  const dialog = document.getElementById('preferences-dialog');
  const view = dialog?.querySelector('[data-preferences-src]');
  const frame = view?.querySelector('iframe');
  if (!frame) return;
  function load() {
    if (frame.getAttribute('src')) return;
    view.dataset.solidView = 'loading';
    frame.setAttribute('src', view.dataset.preferencesSrc);
  }
  dialog.addEventListener('toggle', event => { if (event.newState === 'open') load(); });
  for (const opener of document.querySelectorAll('[commandfor="preferences-dialog"]')) opener.addEventListener('click', load);
})();
