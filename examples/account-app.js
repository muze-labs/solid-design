// Example page only: the Account app. Signing in, out and up are pretend:
// a real app hands the sign-in to the provider (Solid-OIDC), which sends the
// reader back to the page they were on. Everything the apps have not synced
// is kept on the device meanwhile, so nothing is lost on the way.
(() => {
  const sync = document.querySelector('[data-account-sync]');
  const icon = name => `/assets/feather-icons.svg#${name}`;

  // Signing in: here it goes straight back, and the waiting changes sync.
  for (const link of document.querySelectorAll('[data-sign-in-as]')) {
    link.addEventListener('click', () => setTimeout(syncNow, 600));
  }
  document.querySelector('[data-sign-in]').addEventListener('submit', event => {
    event.preventDefault();
    location.hash = 'account';
  });
  function syncNow() {
    sync.className = 'solid-record-aside solid-sync solid-sync-pending solid-sync-busy';
    sync.querySelector('.solid-sync-text').textContent = 'syncing…';
    setTimeout(() => {
      sync.className = 'solid-record-aside solid-sync solid-sync-synced';
      sync.querySelector('use').setAttribute('href', icon('check'));
      sync.querySelector('.solid-sync-text').textContent = 'everything saved to your pods';
    }, 1200);
  }

  // Disconnect pauses reading and writing pods; changes wait on the device.
  let connected = true;
  const disconnect = document.querySelector('[data-account-disconnect]');
  disconnect.addEventListener('click', () => {
    connected = !connected;
    disconnect.querySelector('use').setAttribute('href', icon(connected ? 'cloud-off' : 'cloud'));
    disconnect.querySelector('span').textContent = connected ? 'disconnect' : 'connect';
    sync.className = `solid-record-aside solid-sync ${connected ? 'solid-sync-pending' : 'solid-sync-offline'}`;
    sync.querySelector('use').setAttribute('href', icon(connected ? 'upload-cloud' : 'cloud-off'));
    sync.querySelector('.solid-sync-text').textContent = connected ? '3 changes waiting to sync' : 'disconnected · 3 changes waiting';
    if (connected) setTimeout(syncNow, 600);
  });

  // Signing out: removing the data from the device says what is lost.
  const dialog = document.getElementById('sign-out');
  dialog.querySelector('[data-forget]').addEventListener('change', event => {
    dialog.querySelector('[data-forget-note]').hidden = !event.target.checked;
  });
  dialog.addEventListener('close', () => {
    if (dialog.returnValue === 'sign-out') location.hash = 'sign-in';
  });
})();
