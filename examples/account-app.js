// Example pages only: the Account app (account.html). The signed-in state is
// pretend, kept in localStorage so every example page follows it (account.js
// draws the corner from it):
//   solid-guide-account   connected (the default), disconnected, expired,
//                         signed-out, new (first visit) or local (not now)
//   solid-guide-offline   '1' while the device is pretend offline
//   solid-guide-account-kept  'no' once Sam's things were removed on log out
// Inside an app's account dialog (?dialog) it tells the host to close, or to
// open the profile, with a message; on its own page it goes to the Launcher.
(() => {
  const KEY = 'solid-guide-account';
  const OFFLINE = 'solid-guide-offline';
  const KEPT = 'solid-guide-account-kept';
  const inDialog = document.documentElement.classList.contains('account-in-dialog');
  const params = new URLSearchParams(location.search);

  const state = () => localStorage.getItem(KEY) || 'connected';
  const offline = () => localStorage.getItem(OFFLINE) === '1';
  const kept = () => localStorage.getItem(KEPT) !== 'no';
  const signedIn = () => ['connected', 'disconnected', 'expired'].includes(state());
  // Pretend: two changes wait whenever they can't be sent.
  const waiting = () => signedIn() && (state() !== 'connected' || offline()) ? 2 : 0;
  const set = (key, value) => value === null ? localStorage.removeItem(key) : localStorage.setItem(key, value);

  const icon = name => `<svg class="ds-icon ds-icon-feather" aria-hidden="true"><use data-solid-href="/assets/feather-icons.svg#${name}"></use></svg>`;
  const syncIcon = name => `<svg class="ds-icon ds-icon-feather solid-sync-icon" aria-hidden="true"><use data-solid-href="/assets/feather-icons.svg#${name}"></use></svg>`;
  const alertHTML = (kind, iconName, title, text, action = '') =>
    `<div class="solid-alert solid-alert-${kind}" role="status"><svg class="ds-icon ds-icon-feather solid-alert-icon" aria-hidden="true"><use data-solid-href="/assets/feather-icons.svg#${iconName}"></use></svg><div class="solid-alert-body"><p class="solid-alert-title">${title}</p><p class="solid-alert-text">${text}</p></div>${action && `<div class="solid-alert-actions">${action}</div>`}</div>`;
  const row = (action, verb, note) => `<li><button type="button" class="solid-row" data-action="${action}">${verb}<span class="solid-row-note">${note}</span></button></li>`;
  const changes = n => `${n} change${n === 1 ? '' : 's'}`;

  // Talk to the app around this dialog, or act alone on a page of its own.
  function host(action, notify) {
    if (inDialog && parent !== window) {
      parent.postMessage({ type: 'solid-account', action, notify }, location.origin);
    } else if (action === 'profile') {
      location.href = 'profile.html';
    } else {
      if (notify) sessionStorage.setItem('solid-guide-notify', notify);
      location.href = 'launcher.html';
    }
  }

  // Views: one shows at a time; Back returns to the one before.
  const views = [...document.querySelectorAll('[data-account-view]')];
  const trail = [];
  function show(name, { replace = false } = {}) {
    const current = views.find(view => !view.hidden)?.dataset.accountView;
    if (current && !replace && current !== name) trail.push(current);
    for (const view of views) view.hidden = view.dataset.accountView !== name;
    render(name);
    const view = views.find(each => each.dataset.accountView === name);
    view.querySelector('.solid-title').setAttribute('tabindex', '-1');
    // Focus the title, so a screen reader starts at the new step.
    if (current) view.querySelector('.solid-title').focus({ preventScroll: true });
    document.title = `${view.querySelector('.solid-title').textContent.trim().replace(/^./, c => c.toUpperCase())} · Solid Workbench`;
  }
  function back() {
    const current = views.find(view => !view.hidden)?.dataset.accountView;
    // Back from the first step goes to where it starts: the account, or the
    // welcome for someone who isn't signed in.
    const first = signedIn() ? 'connection' : current === 'welcome' ? start() : 'welcome';
    show(trail.pop() || first, { replace: true });
  }
  // An ended sign-in opens on the account, which says so with a way to sign
  // in; apps' own "sign in" buttons open the signin-again step directly.
  function start() {
    return { connected: 'connection', disconnected: 'connection', expired: 'connection', 'signed-out': 'signin' }[state()] || 'welcome';
  }

  function render(name) {
    if (name === 'connection') renderConnection();
    if (name === 'logout') renderLogout();
    if (name === 'signin') renderSignin();
  }

  function renderConnection() {
    const view = document.querySelector('[data-account-view="connection"]');
    const s = state();
    const n = waiting();
    view.querySelector('[data-account-kind]').textContent =
      s === 'disconnected' ? 'disconnected' : s === 'expired' ? 'sign-in ended' : 'signed in as';
    view.querySelector('[data-account-sync]').innerHTML =
      s === 'expired' ? `<button type="button" class="solid-sync solid-sync-signin" data-sign-in="sam">${syncIcon('log-in')}<span class="solid-sync-text">sign in to sync</span></button>`
      : offline() ? `<span class="solid-sync solid-sync-offline">${syncIcon('cloud-off')}<span class="solid-sync-text">offline · waiting to sync</span></span>`
      : s === 'disconnected' ? `<span class="solid-sync solid-sync-pending">${syncIcon('upload-cloud')}<span class="solid-sync-text">waiting to sync</span></span>`
      : `<span class="solid-sync solid-sync-synced">${syncIcon('check')}<span class="solid-sync-text">saved to your pod</span></span>`;
    view.querySelector('[data-account-alert]').innerHTML =
      s === 'expired' ? alertHTML('warning', 'log-in', 'Sign in to sync', `Your sign-in has ended. ${changes(n)} are kept on this device, and sync once you sign in again.`, '<button type="button" class="solid-button" data-sign-in="sam">Sign in</button>')
      : offline() ? alertHTML('warning', 'cloud-off', 'Working offline', `This device is offline. ${n ? `${changes(n)} are kept here, and sync` : 'Everything has synced. New changes are kept here, and sync'} when it's back.`)
      : '';
    view.querySelector('[data-account-actions]').innerHTML = [
      row('profile', 'view your public profile', 'What anyone can read about you, and edit it.'),
      row('sharing', 'see what you share', 'Who can open what in your pods, and what others share with you.'),
      s === 'disconnected'
        ? row('connect', 'connect', n ? `Sync with your pod again: ${changes(n)} are waiting.` : 'Sync with your pod again.')
        : s === 'connected' ? row('disconnect', 'disconnect', 'Pause syncing on this device. Your changes stay here until you connect.') : '',
      row('switch', 'switch account', 'Sign in as someone else. Each account keeps its own things, here and in its pod.'),
      row('logout', 'log out', 'Of Solid Workbench on this device.')
    ].join('');
    view.querySelector('[data-account-device]').textContent = n
      ? `${changes(n)} waiting to sync · kept for offline use`
      : 'everything synced · kept for offline use';
    const offlineItem = view.querySelector('[data-example="offline"]');
    offlineItem.textContent = offline() ? 'go online' : 'go offline';
  }

  function renderLogout() {
    const view = document.querySelector('[data-account-view="logout"]');
    const n = waiting();
    view.querySelector('[data-account-waiting-alert]').innerHTML = n
      ? alertHTML('warning', 'upload-cloud', `${changes(n)} haven't reached your pod yet`, 'Keep them on this device, and they sync the next time you sign in as Sam Jansen.')
      : '';
    updateRemoveWarning();
  }
  function updateRemoveWarning() {
    const form = document.querySelector('[data-account-logout]');
    const remove = form.elements.device.value === 'remove';
    const n = waiting();
    const warning = form.querySelector('[data-account-remove-warning]');
    warning.hidden = !(remove && n);
    warning.textContent = `The ${changes(n)} that haven't reached your pod are removed too.`;
    form.querySelector('[data-account-logout-submit]').textContent = remove ? 'Remove and log out' : 'Log out';
  }

  function renderSignin() {
    const view = document.querySelector('[data-account-view="signin"]');
    view.querySelector('[data-account-known]').hidden = !kept() || state() === 'connected';
    const context = view.querySelector('[data-account-signin-context]');
    context.textContent = state() === 'signed-out' ? 'logged out' : signedIn() ? 'switch account' : 'welcome';
    showError('');
  }

  // Signing in: the address is a WebID, or a provider's, and either leads to
  // the provider's own sign-in in a window of its own.
  const field = document.getElementById('signin-address');
  function showError(text) {
    const error = document.getElementById('signin-error');
    error.hidden = !text;
    error.textContent = text;
    if (text) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
  }
  let timer = 0;
  function signIn(provider) {
    for (const each of document.querySelectorAll('[data-account-provider]')) each.textContent = provider;
    show('waiting');
    clearTimeout(timer);
    // Pretend the provider answers after a moment.
    timer = setTimeout(() => {
      set(KEY, null);
      set(KEPT, null);
      host('close', 'Signed in as Sam Jansen.');
      trail.length = 0;
      show('connection', { replace: true });
    }, 2500);
  }
  document.querySelector('[data-account-signin]').addEventListener('submit', event => {
    event.preventDefault();
    const raw = field.value.trim();
    const address = raw.replace(/^https?:\/\//, '').replace(/[/#?].*$/, '');
    if (!raw) showError('Enter your WebID, or the address of your provider.');
    else if (!address.includes('.')) showError(`${raw} doesn't look like an address: it has a dot in it, such as sam.example.`);
    else if (/nobody/.test(address)) showError(`No Solid account or provider answers at ${address}. Check the address, or ask your provider for it.`);
    else return signIn(/sam\.example$/.test(address) ? 'login.sam.example' : address);
    field.focus();
  });
  field.addEventListener('input', () => showError(''));

  // Getting a pod: a provider is chosen, never preselected.
  const getpod = document.querySelector('[data-account-getpod]');
  getpod.addEventListener('submit', event => {
    event.preventDefault();
    const choice = getpod.elements.provider.value;
    const error = document.getElementById('provider-error');
    error.hidden = Boolean(choice);
    if (!choice) return getpod.querySelector('input[name="provider"]').focus();
    if (choice === 'organisation' || choice === 'own') {
      show('signin');
      field.value = '';
      field.focus();
      return;
    }
    for (const each of document.querySelectorAll('[data-account-chosen]')) each.textContent = choice;
    document.querySelector('[data-account-open-provider]').textContent = `Open ${choice}`;
    document.querySelector('[data-account-made]').hidden = true;
    show('handoff');
  });
  getpod.addEventListener('change', () => { document.getElementById('provider-error').hidden = true; });

  document.querySelector('[data-account-logout]').addEventListener('change', updateRemoveWarning);
  document.querySelector('[data-account-logout]').addEventListener('submit', event => {
    event.preventDefault();
    if (event.target.elements.device.value === 'remove') set(KEPT, 'no');
    set(KEY, 'signed-out');
    trail.length = 0;
    show('signin', { replace: true });
    SolidWorkbenchDesign.notify(kept() ? 'Logged out. Your things are kept on this device.' : 'Logged out, and your things are removed from this device.');
  });

  document.addEventListener('click', event => {
    const go = event.target.closest('[data-go]');
    if (go) return go.dataset.go === 'back' ? (clearTimeout(timer), back()) : show(go.dataset.go);
    const action = event.target.closest('[data-action]')?.dataset.action;
    if (action === 'profile') return host('profile');
    // Sharing is a page of its own, so it leaves the dialog.
    if (action === 'sharing') { (inDialog ? parent : window).location.href = 'share.html'; return; }
    if (action === 'connect') { set(KEY, null); return renderConnection(); }
    if (action === 'disconnect') { set(KEY, 'disconnected'); return renderConnection(); }
    if (action === 'switch') return show('signin');
    if (action === 'logout') return show('logout');
    const signInAs = event.target.closest('[data-sign-in]');
    if (signInAs) return signIn('login.sam.example');
    if (event.target.closest('[data-account-reopen]')) return signIn(document.querySelector('[data-account-provider]').textContent);
    if (event.target.closest('[data-account-close]')) return host('close');
    if (event.target.closest('[data-account-local]')) {
      set(KEY, 'local');
      return host('close', 'Working on this device. Sign in when you want your things in a pod.');
    }
    if (event.target.closest('[data-account-open-provider]')) {
      SolidWorkbenchDesign.notify(`Not in this example: ${document.querySelector('[data-account-chosen]').textContent} would open in a new tab.`);
      document.querySelector('[data-account-made]').hidden = false;
      return;
    }
    if (event.target.closest('[data-account-made-signin]')) {
      show('signin');
      field.value = document.querySelector('[data-account-chosen]').textContent;
      return field.focus();
    }
    const example = event.target.closest('[data-example]')?.dataset.example;
    if (example) {
      document.getElementById('account-example').hidePopover();
      if (example === 'offline') set(OFFLINE, offline() ? null : '1');
      if (example === 'expire') set(KEY, 'expired');
      if (example === 'new') { set(KEY, 'new'); set(KEPT, 'no'); set(OFFLINE, null); trail.length = 0; return show('welcome', { replace: true }); }
      renderConnection();
    }
  });

  // Escape inside the frame doesn't reach the host's dialog.
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.defaultPrevented || !inDialog || document.querySelector(':popover-open:not(.solid-toasts)')) return;
    event.preventDefault();
    host('close');
  });

  // Another page (or the host) changed the state: show it.
  addEventListener('storage', event => {
    if ([KEY, OFFLINE, KEPT].includes(event.key)) {
      const current = views.find(view => !view.hidden)?.dataset.accountView;
      if (current) render(current);
    }
  });

  // The host asks for a view when it opens the dialog.
  addEventListener('message', event => {
    if (event.origin !== location.origin || event.data?.type !== 'solid-account-show') return;
    trail.length = 0;
    clearTimeout(timer);
    show(event.data.view || start(), { replace: true });
  });

  show(params.get('view') || start(), { replace: true });
})();
