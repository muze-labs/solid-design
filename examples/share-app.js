// Example pages only: the Share app (share.html). With ?resource= it shares
// one file or folder; inside an app's share dialog (?dialog) it tells the
// host to close with a message. Without a resource it is the overview of
// everything you share. ?person=<WebID> opens one person.
(() => {
  const S = window.SolidSharing;
  const F = window.SolidFiles;
  const C = window.SolidContacts;
  const params = new URLSearchParams(location.search);
  const inDialog = document.documentElement.classList.contains('share-in-dialog');
  const esc = value => String(value ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const icon = (name, extra = '') => `<svg class="ds-icon ds-icon-feather${extra}" aria-hidden="true"><use data-solid-href="/assets/feather-icons.svg#${name}"></use></svg>`;
  const level = id => S.LEVELS[id]?.label || id;
  const first = name => name.split(' ')[0];

  // A person's picture: their photo, or initials on grey in their colours.
  function picture(who, cls = 'solid-row-picture') {
    const contact = who.contact;
    if (contact?.photo) return `<img class="${cls}" src="${esc(contact.photo)}" alt="">`;
    const initials = contact ? C.initials(contact.name) : who.name.slice(0, 2).toUpperCase();
    // pictureStyle gives the whole style attribute, already escaped.
    const style = contact ? C.pictureStyle(contact) : '';
    return `<span class="${cls}" data-initials="${esc(initials)}" aria-hidden="true"${style}></span>`;
  }
  const itemIcon = address => icon(S.isFolder(address) ? 'folder' : 'file', ' solid-row-icon');

  // --- Views: one at a time, Back returns to the one before ---
  const views = [...document.querySelectorAll('[data-share-view]')];
  const trail = [];
  let current = { view: null };
  function show(view, options = {}, { replace = false } = {}) {
    if (current.view && !replace) trail.push(current);
    current = { view, ...options };
    for (const each of views) each.hidden = each.dataset.shareView !== view;
    render();
    const title = views.find(each => each.dataset.shareView === view).querySelector('.solid-title');
    title.tabIndex = -1;
    if (trail.length) title.focus({ preventScroll: true });
    for (const back of document.querySelectorAll('[data-share-back]')) back.closest('.share-back').hidden = inDialog || !trail.length;
  }
  function back() {
    current = { view: null };
    const previous = trail.pop() || { view: 'overview' };
    show(previous.view, previous, { replace: true });
  }
  function render() {
    if (current.view === 'item') renderItem();
    if (current.view === 'overview') renderOverview();
    if (current.view === 'person') renderPerson();
  }

  // --- One file or folder ---
  function renderItem() {
    const address = current.address;
    const view = document.querySelector('[data-share-view="item"]');
    const node = F?.find(address);
    const folder = S.isFolder(address);
    const name = S.nameOf(address);
    view.querySelector('[data-item-context]').textContent = `${folder ? 'folder' : node ? F.kindOf(node, address).label.toLowerCase() : 'file'} · ${S.nameOf(S.rootOf(address))}`;
    view.querySelector('[data-item-icon]').innerHTML = icon(folder ? 'folder' : 'file');
    view.querySelector('[data-item-name]').textContent = name;
    document.title = `Share ${name} · Solid Workbench`;
    renderSync();

    const mine = S.owned(address);
    view.querySelector('[data-share-sync]').hidden = !mine;
    view.querySelector('[data-share-mine]').hidden = !mine;
    const theirs = view.querySelector('[data-share-theirs]');
    theirs.hidden = mine;
    if (!mine) {
      const share = S.WITH_YOU.find(each => address.startsWith(each.address));
      const by = share ? S.person(share.by) : null;
      theirs.innerHTML = `<div class="solid-alert solid-alert-info" role="status">${icon('lock', ' solid-alert-icon')}<div class="solid-alert-body">
        <p class="solid-alert-title">${by ? `${esc(by.name)} shares this with you` : 'Not yours to share'}</p>
        <p class="solid-alert-text">${by ? `You ${esc(level(share.level))} it. Only someone who may share it can change who opens it: ask ${esc(first(by.name))}.` : 'Only someone who may share it can change who opens it.'}</p></div></div>`;
      return;
    }

    const now = S.effective(address);
    const fromName = now.from ? S.nameOf(now.from) : '';
    // Following a folder, or its own: say which, and what a change does.
    view.querySelector('[data-share-follow]').innerHTML = now.own
      ? ownNote(address)
      : `<p class="share-note">${icon('corner-left-up')}<span>Shared like <button type="button" class="share-link" data-share-open="${esc(now.from)}">${esc(fromName)}</button>. A change here gives ${esc(name)} sharing of its own, and changes to ${esc(fromName)} no longer reach it.</span></p>`;

    const rows = [`<li><div class="solid-row share-row">${picture(S.person(S.ME))}you<span class="solid-row-note">owner · can edit and share</span></div></li>`];
    for (const [webid, id] of Object.entries(now.people)) {
      const who = S.person(webid);
      rows.push(`<li class="share-person" data-webid="${esc(webid)}"><div class="solid-row share-row">${picture(who)}${esc(who.name)}<span class="solid-row-note">${esc(who.short)}${now.own ? '' : ` · through ${esc(fromName)}`}</span></div>
        <select class="solid-control share-row-level" data-share-level aria-label="What ${esc(who.name)} may do">${Object.entries(S.LEVELS).map(([value, each]) => `<option value="${value}"${value === id ? ' selected' : ''}>${each.label}</option>`).join('')}</select>
        <button type="button" class="solid-row-action" data-share-remove aria-label="Stop sharing with ${esc(who.name)}" title="Stop sharing">${icon('x')}</button></li>`);
    }
    view.querySelector('[data-share-who]').innerHTML = rows.join('');
    view.querySelector('[data-share-public]').checked = Boolean(now.public);

    const scope = view.querySelector('[data-share-scope]');
    const exceptions = folder ? S.exceptions(address) : [];
    scope.hidden = !folder;
    scope.innerHTML = folder
      ? `Everything in ${esc(name)} is shared this way, also what is added later.${exceptions.length ? ` Except ${exceptions.map(at => `<button type="button" class="share-link" data-share-open="${esc(at)}">${esc(S.nameOf(at))}</button>`).join(', ')}, which ${exceptions.length === 1 ? 'has' : 'have'} sharing of ${exceptions.length === 1 ? 'its' : 'their'} own.` : ''}`
      : '';
  }
  function ownNote(address) {
    if (address === S.rootOf(address)) return '';
    const above = S.effective(S.parentOf(address));
    if (!above.from) return '';
    return `<p class="share-note">${icon('git-branch')}<span>Has sharing of its own: changes to <button type="button" class="share-link" data-share-open="${esc(above.from)}">${esc(S.nameOf(above.from))}</button> don't reach it.</span>
      <button type="button" class="solid-button solid-button-quiet" data-share-follow-again>Share like ${esc(S.nameOf(above.from))} again</button></p>`;
  }
  function renderSync() {
    const state = S.state();
    const mark = {
      synced: ['solid-sync-synced', 'check', 'saved to your pod'],
      pending: ['solid-sync-pending solid-sync-busy', 'upload-cloud', 'syncing…'],
      offline: ['solid-sync-offline', 'cloud-off', 'offline · waiting to sync']
    }[state];
    const place = document.querySelector('[data-share-sync]');
    place.innerHTML = `<span class="solid-sync ${mark[0]}" role="status">${icon(mark[1], ' solid-sync-icon')}<span class="solid-sync-text">${mark[2]}</span></span>${state === 'offline' ? '<span class="share-sync-note">Changes to who can open it take effect once they reach your pod.</span>' : ''}`;
  }

  // People to share with: those in People with a WebID. Typing the name of
  // someone without one still says what to do.
  document.getElementById('share-people').innerHTML = S.people().filter(each => each.webid)
    .map(each => `<option value="${esc(each.name)}" label="${esc(each.webid.replace(/^https?:\/\//, ''))}"></option>`).join('');

  const form = document.querySelector('[data-share-add]');
  const field = form.elements.who;
  function showError(text) {
    const error = document.getElementById('share-who-error');
    error.hidden = !text;
    error.textContent = text;
    document.getElementById('share-who-hint').hidden = Boolean(text);
    if (text) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
  }
  field.addEventListener('input', () => showError(''));
  form.addEventListener('submit', event => {
    event.preventDefault();
    const raw = field.value.trim();
    const contact = S.people().find(each => each.name.toLowerCase() === raw.toLowerCase());
    let webid = contact?.webid;
    if (!raw) return showError('Enter a name from People, or a WebID.'), field.focus();
    if (contact && !webid) {
      return showError(`${contact.name} has no WebID in People yet. Ask ${first(contact.name)} for it and add it to their card. Sharing by email comes later.`), field.focus();
    }
    if (!contact) {
      if (/\s/.test(raw) || !raw.includes('.')) return showError(`No one called ${raw} in People. Enter a name as it is in People, or a WebID, such as ada.example/profile/card#me.`), field.focus();
      webid = /^https?:\/\//.test(raw) ? raw : `https://${raw}`;
    }
    if (webid === S.ME) return showError('That is you: you can already open it.'), field.focus();
    const chosen = form.elements.level.value;
    const before = S.effective(current.address).people[webid];
    S.share(current.address, webid, chosen);
    const who = S.person(webid);
    form.reset();
    SolidWorkbenchDesign.notify(before
      ? `${who.name} ${level(chosen)} ${S.nameOf(current.address)} now.`
      : `Shared with ${who.name}: ${level(chosen)}. They aren't told: send them the address.`);
    field.focus();
  });

  document.addEventListener('change', event => {
    const select = event.target.closest('[data-share-level]');
    if (select) {
      const webid = select.closest('[data-webid]').dataset.webid;
      S.share(current.address, webid, select.value);
      SolidWorkbenchDesign.notify(`${S.person(webid).name} ${level(select.value)} ${S.nameOf(current.address)} now.`);
    }
    if (event.target.matches('[data-share-public]')) {
      S.setPublic(current.address, event.target.checked ? 'view' : null);
      SolidWorkbenchDesign.notify(event.target.checked ? `Anyone with the address can view ${S.nameOf(current.address)} now.` : `${S.nameOf(current.address)} is no longer public.`);
    }
  });

  // Stopping takes effect at once; undo shares it again, as it was.
  let undoing = 0;
  async function remove(item) {
    const webid = item.dataset.webid;
    const address = current.address;
    const was = S.effective(address).people[webid];
    const who = S.person(webid);
    undoing++;
    S.unshare(address, webid);
    const still = S.effective(address).public ? ' Anyone with the address still can: it is public.' : '';
    const undone = await SolidWorkbenchDesign.removeWithUndo(item, { text: `${who.name} can no longer open it.${still}` });
    undoing--;
    if (undone) S.share(address, webid, was);
    render();
  }

  document.addEventListener('click', event => {
    const open = event.target.closest('[data-share-open]');
    if (open) return show('item', { address: open.dataset.shareOpen });
    const removing = event.target.closest('[data-share-remove]');
    if (removing) return remove(removing.closest('[data-webid]'));
    if (event.target.closest('[data-share-follow-again]')) {
      S.follow(current.address);
      return SolidWorkbenchDesign.notify(`${S.nameOf(current.address)} is shared like ${S.nameOf(S.effective(current.address).from || '')} again.`);
    }
    if (event.target.closest('[data-share-copy]')) {
      navigator.clipboard?.writeText(current.address).catch(() => {});
      return SolidWorkbenchDesign.notify(`Copied the address of ${S.nameOf(current.address)}.`);
    }
    if (event.target.closest('[data-share-back]')) return back();
    const person = event.target.closest('[data-share-person]');
    if (person) return show('person', { webid: person.dataset.sharePerson });
    const stop = event.target.closest('[data-share-stop-all]');
    if (stop) return stopAll(stop);
  });

  // --- The overview ---
  function renderOverview() {
    const people = [...S.byPerson()].sort(([a], [b]) => S.person(a).name.localeCompare(S.person(b).name));
    document.querySelector('[data-share-people]').innerHTML = people.length
      ? people.map(([webid, items]) => {
        const who = S.person(webid);
        return `<li><button type="button" class="solid-row" data-share-person="${esc(webid)}">${picture(who)}${esc(who.name)}<span class="solid-row-note">${items.length} ${items.length === 1 ? 'thing' : 'things'} · ${esc(items.map(item => S.nameOf(item.address)).join(', '))}</span></button></li>`;
      }).join('')
      : '<li class="solid-empty"><p class="solid-empty-title">you share nothing with anyone</p><p class="solid-empty-text">Share a file or folder from Files, with share in its menu.</p></li>';

    document.querySelector('[data-share-things]').innerHTML = S.sharedItems().map(item => {
      const names = Object.keys(item.people).map(webid => S.person(webid).name);
      const note = [names.length > 2 ? `${names.slice(0, 2).join(', ')} and ${names.length - 2} more` : names.join(', '), item.public && 'public'].filter(Boolean).join(' · ');
      return `<li><button type="button" class="solid-row" data-share-open="${esc(item.address)}">${itemIcon(item.address)}${esc(S.nameOf(item.address))}<span class="solid-row-note">${esc(note)} · in ${esc(S.nameOf(S.parentOf(item.address)) || S.nameOf(S.rootOf(item.address)))}</span></button></li>`;
    }).join('');

    document.querySelector('[data-share-with-you]').innerHTML = S.WITH_YOU.map(share => {
      const by = S.person(share.by);
      return `<li><a class="solid-row" href="files.html?folder=${encodeURIComponent(share.address)}">${itemIcon(share.address)}${esc(S.nameOf(share.address))}<span class="solid-row-note">shared by ${esc(by.name)} · you ${esc(level(share.level))}${share.except ? ` · not ${esc(share.except)}` : ''}</span></a></li>`;
    }).join('');
  }

  // --- One person ---
  function renderPerson() {
    const who = S.person(current.webid);
    const view = document.querySelector('[data-share-view="person"]');
    view.querySelector('[data-person-title]').textContent = who.name;
    document.title = `${who.name} · Sharing · Solid Workbench`;
    view.querySelector('[data-person-head]').innerHTML = who.contact
      ? `<a class="solid-row" href="contacts.html#${esc(who.contact.id)}">${picture(who)}${esc(who.short)}<span class="solid-row-note">their WebID · open their card in People</span></a>`
      : `<div class="solid-row">${picture(who)}${esc(who.short)}<span class="solid-row-note">their WebID · not in People</span></div>`;
    const items = S.byPerson().get(current.webid) || [];
    view.querySelector('[data-person-items]').innerHTML = items.length
      ? `<h3 class="solid-legend share-heading">${esc(first(who.name))} can open</h3>
        <ul class="solid-list">${items.map(item => `<li><button type="button" class="solid-row" data-share-open="${esc(item.address)}">${itemIcon(item.address)}${esc(S.nameOf(item.address))}<span class="solid-row-note">${esc(level(item.level))}${S.isFolder(item.address) ? ' · and everything in it' : ''}</span></button></li>`).join('')}</ul>
        <div class="share-stop" data-share-stop><button type="button" class="solid-button" data-share-stop-all>Stop sharing everything with ${esc(first(who.name))}</button></div>`
      : `<div class="solid-empty"><p class="solid-empty-title">you share nothing with ${esc(first(who.name))}</p><p class="solid-empty-text">Share a file or folder from Files, with share in its menu.</p></div>`;
  }
  async function stopAll(button) {
    const webid = current.webid;
    const who = S.person(webid);
    undoing++;
    const touched = S.stopAll(webid);
    const undone = await SolidWorkbenchDesign.removeWithUndo(button.closest('[data-share-stop]'), { text: `${who.name} can no longer open any of these.` });
    undoing--;
    if (undone) S.restore(webid, touched);
    render();
  }

  // Changes from here or elsewhere; a row waiting for undo stays as it is.
  document.addEventListener('solid-sharing', () => {
    if (current.view === 'item') renderSync();
    if (!undoing) render();
  });

  if (inDialog) {
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || event.defaultPrevented || document.querySelector(':popover-open:not(.solid-toasts)')) return;
      event.preventDefault();
      parent.postMessage({ type: 'solid-share', action: 'close' }, location.origin);
    });
  }

  const resource = params.get('resource');
  const person = params.get('person');
  if (resource) show('item', { address: resource });
  else if (person) { show('overview'); show('person', { webid: person }); }
  else show('overview');
})();
