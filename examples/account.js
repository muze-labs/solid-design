// Example pages only: the account corner. The connection status button's icon
// and label follow the connection, which the account dialog switches; the
// body's data-connection says it to the page (online or offline). Buttons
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
    document.body.dataset.connection = connected ? 'online' : 'offline';
  });
})();

// Example pages only: the current workspace, chosen in the corner menu
// (buttons with data-workspace) and shared by the example pages. A real app
// reads it from the Workbench. Choosing one marks it current, fills
// [data-workspace-name] with its name and sends a solid-workspace event, so a
// page can show that workspace's content.
(() => {
  const KEY = 'solid-guide-workspace';
  const buttons = () => [...document.querySelectorAll('button[data-workspace]')];
  const current = () => localStorage.getItem(KEY) || 'studio';
  const name = id => buttons().find(button => button.dataset.workspace === id)?.textContent.trim() || id;
  function show(id) {
    for (const button of buttons()) button.setAttribute('aria-current', String(button.dataset.workspace === id));
    for (const place of document.querySelectorAll('[data-workspace-name]')) place.textContent = name(id);
  }
  function choose(id) {
    show(id);
    document.dispatchEvent(new CustomEvent('solid-workspace', { detail: { id, name: name(id) } }));
  }
  document.addEventListener('click', event => {
    const button = event.target.closest('button[data-workspace]');
    if (!button || button.dataset.workspace === current()) return;
    localStorage.setItem(KEY, button.dataset.workspace);
    choose(button.dataset.workspace);
  });
  // Follow a choice made in another example page.
  addEventListener('storage', event => {
    if (event.key === KEY) choose(event.newValue || 'studio');
  });
  show(current());
})();
