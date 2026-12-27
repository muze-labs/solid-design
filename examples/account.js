// Example pages only: the account corner and its two dialogs, as in Solid
// Workbench.
// - The name opens your public profile: the Profile app in a frame dialog
//   (#profile-dialog), the same app People links to from your own card.
// - The status button opens Account (account.html) in a frame dialog
//   (#account-dialog): connection, log out, sign in again, and the welcome for
//   someone who hasn't signed in.
// The pretend state is kept in localStorage by Account (account-app.js); the
// corner follows it on every page. body[data-connection] says to the page
// whether changes can reach the pod now (online) or wait (offline), and
// body[data-account] whether someone is signed in.
// Buttons open the dialogs with commandfor; older browsers get a fallback here.
(() => {
  if (!('commandForElement' in HTMLButtonElement.prototype)) {
    document.addEventListener('click', event => {
      const button = event.target.closest('button[commandfor][command="show-modal"]');
      const dialog = button && document.getElementById(button.getAttribute('commandfor'));
      if (dialog && !dialog.open) dialog.showModal();
    });
  }

  const KEY = 'solid-guide-account';
  const OFFLINE = 'solid-guide-offline';
  const embedded = document.documentElement.classList.contains('solid-embedded');
  const state = () => localStorage.getItem(KEY) || 'connected';
  const offline = () => localStorage.getItem(OFFLINE) === '1';
  const signedIn = () => ['connected', 'disconnected', 'expired'].includes(state());
  const icon = name => `/assets/feather-icons.svg#${name}`;

  const accountDialog = document.getElementById('account-dialog');
  const profileDialog = document.getElementById('profile-dialog');
  const name = document.querySelector('[data-account-name]');
  const status = document.querySelector('[data-connection-status]');
  // The name opens the profile where there is one to open (not in Profile).
  const nameTarget = name?.getAttribute('commandfor');

  // The corner says the connection in its icon and, for everyone, in words.
  function showCorner() {
    const s = state();
    const away = offline() ? 'offline' : s;
    const words = {
      connected: 'Connected',
      offline: 'Offline. 2 changes waiting',
      disconnected: 'Disconnected. 2 changes waiting',
      expired: 'Sign in again. 2 changes waiting'
    }[away];
    if (status) {
      status.hidden = !signedIn();
      status.classList.toggle('solid-sync-signin', away === 'expired');
      status.querySelector('use').setAttribute('data-solid-href', icon({ connected: 'cloud', expired: 'log-in' }[away] || 'cloud-off'));
      if (words) {
        status.title = words;
        status.setAttribute('aria-label', `${words}. Open account`);
      }
    }
    if (name) {
      name.textContent = signedIn() ? 'Sam Jansen' : 'sign in';
      name.title = signedIn() ? (nameTarget === 'profile-dialog' ? 'View your profile' : 'Your account') : 'Sign in, or get a pod';
      name.setAttribute('commandfor', signedIn() ? nameTarget : 'account-dialog');
    }
    for (const item of document.querySelectorAll('[data-account-signed-in]')) item.hidden = !signedIn();
    document.body.dataset.connection = s === 'connected' && !offline() ? 'online' : 'offline';
    // Pages can leave out what belongs to an account, such as your own card.
    document.body.dataset.account = signedIn() ? 'signed-in' : 'signed-out';
  }

  // A frame dialog loads its app the first time it opens.
  function frameOf(dialog) {
    return dialog?.querySelector('.solid-view-frame');
  }
  function openAccount(view) {
    const frame = frameOf(accountDialog);
    if (!frame) return;
    if (!frame.getAttribute('src')) {
      frame.setAttribute('src', `account.html?dialog${view ? `&view=${view}` : ''}`);
    } else {
      // Start from the view that fits the state now.
      frame.contentWindow?.postMessage({ type: 'solid-account-show', view }, location.origin);
    }
    if (!accountDialog.open) accountDialog.showModal();
  }
  accountDialog?.addEventListener('toggle', event => {
    if (event.newState === 'open' && !frameOf(accountDialog).getAttribute('src')) openAccount();
  });
  document.addEventListener('click', event => {
    const opener = event.target.closest('[commandfor="account-dialog"]');
    if (opener && frameOf(accountDialog)?.getAttribute('src')) openAccount();
  }, true);

  // Any button can open a step of Account, such as an app's "sign in" in its
  // sync alert: <button data-account-open="signin-again">.
  document.addEventListener('click', event => {
    const opener = event.target.closest('[data-account-open]');
    if (opener) openAccount(opener.dataset.accountOpen || undefined);
  });

  function openProfile() {
    const frame = frameOf(profileDialog);
    if (!frame) return;
    if (!frame.getAttribute('src')) frame.setAttribute('src', 'profile.html?embedded');
    if (!profileDialog.open) profileDialog.showModal();
  }
  profileDialog?.addEventListener('toggle', event => { if (event.newState === 'open') openProfile(); });
  // Links to Profile, such as "edit your public profile" on your own card in
  // People, open it in the dialog; a new tab still gets the page.
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href="profile.html"]');
    if (!link || !profileDialog || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openProfile();
  });

  // Account asks to close, to show the profile (on top of it, so closing the
  // profile returns to Account), or to confirm what it did.
  addEventListener('message', async event => {
    if (event.origin !== location.origin || event.data?.type !== 'solid-account' || event.source !== frameOf(accountDialog)?.contentWindow) return;
    const { action, notify } = event.data;
    if (action === 'profile') return openProfile();
    if (action === 'close') {
      await SolidWorkbenchDesign.closeDialog(accountDialog);
      if (notify) SolidWorkbenchDesign.notify(notify);
    }
  });

  addEventListener('storage', event => {
    if (event.key === KEY || event.key === OFFLINE) showCorner();
  });
  showCorner();

  // Someone who hasn't signed in is welcomed when an app opens; someone who
  // logged out here is asked to sign in. Choosing "not now" stops it. A
  // sign-in that has ended doesn't interrupt: the corner says it instead.
  // Only the page itself welcomes, not one inside another app's dialog.
  if (!embedded && window === top && ['new', 'signed-out'].includes(state())) openAccount();
  // Account on a page of its own left a confirmation for this page.
  const left = sessionStorage.getItem('solid-guide-notify');
  if (left) {
    sessionStorage.removeItem('solid-guide-notify');
    SolidWorkbenchDesign.notify(left);
  }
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
