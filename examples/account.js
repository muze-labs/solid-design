// Example pages only: the account corner. The connection status button's icon
// and label follow the connection, which the account dialog switches. Buttons
// open the dialogs with commandfor; older browsers get a fallback here.
(() => {
  if (!('commandForElement' in HTMLButtonElement.prototype)) {
    document.addEventListener('click', event => {
      const button = event.target.closest('button[commandfor][command="show-modal"]');
      const dialog = button && document.getElementById(button.getAttribute('commandfor'));
      if (dialog && !dialog.open) dialog.showModal();
    });
  }

  const status = document.querySelector('[data-connection-status]');
  const state = document.querySelector('[data-connection-state]');
  const toggle = document.querySelector('[data-connection-toggle]');
  if (!status || !toggle) return;
  const icon = name => `/assets/feather-icons.svg#${name}`;
  let connected = true;
  toggle.addEventListener('click', () => {
    connected = !connected;
    const text = connected ? 'Signed in' : 'Disconnected';
    status.title = text;
    status.setAttribute('aria-label', `${text}. Open connection`);
    status.querySelector('use').setAttribute('href', icon(connected ? 'cloud' : 'cloud-off'));
    if (state) state.value = text;
    toggle.querySelector('use').setAttribute('href', icon(connected ? 'cloud-off' : 'cloud'));
    toggle.querySelector('span').textContent = connected ? 'disconnect' : 'connect';
  });
})();
