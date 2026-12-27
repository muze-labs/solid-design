// Example page only: the Files app over the pretend pods in files-data.js.
// The folder is in the address (?folder=https://studio.example/Projects/), so
// links, Back and Forward move between folders; a file's details use the
// fragment, as in People. Folders and files are listed in two groups; a file
// opens beside the list, or as the second pane on a phone, showing its
// contents with the actions below.
(() => {
  const F = window.SolidFiles;
  const { viewsOf, viewOf, chooseView, viewLabel, opener, download, contents } = window.SolidFileViews;
  const view = document.querySelector('[data-files-view]');
  const items = document.querySelector('[data-files-items]');
  const master = document.getElementById('files');
  const header = document.querySelector('[data-files-header]');
  const up = document.querySelector('[data-files-up]');
  const ids = new WeakMap();
  let count = 0;
  const idOf = node => { if (!ids.has(node)) ids.set(node, `item-${++count}`); return ids.get(node); };
  const fromUrl = () => {
    const folder = new URLSearchParams(location.search).get('folder');
    return F.find(folder)?.kind === 'folder' ? folder : F.PODS[F.currentPod()].address;
  };
  let at = fromUrl();
  const esc = F.escape;
  const commandIcon = name => `<svg class="ds-icon ds-icon-feather solid-command-icon" aria-hidden="true"><use data-solid-href="/assets/feather-icons.svg#${name}"></use></svg>`;

  // Pin to home: a widget on the current workspace's home screen, for each
  // embed the apps offer of this file or folder (embeds.js).
  function pinItems(node, address) {
    const embeds = window.SolidEmbeds?.forFile(node, address) || [];
    return embeds.map(name => `<li><button type="button" class="solid-menu-item" data-files-pin="${name}" data-address="${esc(address)}">${embeds.length > 1 ? `pin ${esc(window.SolidEmbeds.EMBEDS[name].label)} to home` : 'pin to home'}</button></li>`).join('');
  }

  // Sharing is the shared Share dialog (share-dialog.js), for what is yours.
  const S = window.SolidSharing;
  const shareItem = address => S?.owned(address) && !F.blocked(address)
    ? `<li><button type="button" class="solid-menu-item" data-share="${esc(address)}">share…</button></li>` : '';
  // Who can open it, as the context line above its name: a button to the
  // same dialog. A file you may not change says so on the same line.
  function sharedLine(address, locked) {
    let who = '';
    if (S?.owned(address)) {
      const { text, shared } = S.summary(address);
      who = `<button type="button" class="files-shared-button" data-share="${esc(address)}">${commandIcon(shared ? 'users' : 'lock')}<span>${esc(text)}</span></button>`;
    }
    const readOnly = locked ? 'read only' : '';
    if (!who && !readOnly) return '';
    return `<p class="solid-detail-context files-shared">${who}${who && readOnly ? ' · ' : ''}${readOnly}</p>`;
  }

  // A row says "shared" where sharing starts, not on everything below it.
  const sharedNote = address => {
    const now = S?.owned(address) && S.summary(address);
    return now && now.own && now.shared ? ' · shared' : '';
  };

  function menu(node, address, id) {
    const locked = F.readOnly(address);
    const open = node.kind === 'folder'
      ? `<li><a class="solid-menu-item" href="${F.folderLink(address)}" data-folder="${esc(address)}">open</a></li>`
      : opener(node, address).href ? `<li><a class="solid-menu-item" href="${esc(opener(node, address).href)}">${esc(opener(node, address).label.toLowerCase())}</a></li>` : '';
    return `<div class="solid-menu-scope solid-row-actions">
      <button type="button" class="solid-row-action solid-menu-trigger" popovertarget="menu-${id}" aria-label="More for ${esc(node.name)}">${commandIcon('more-vertical')}</button>
      <div class="solid-menu" id="menu-${id}" popover><ul role="list">
        ${open}
        ${shareItem(address)}
        ${node.kind === 'folder' ? pinItems(node, address) : `<li><button type="button" class="solid-menu-item" data-files-copy="${esc(address)}">copy address</button></li>`}
        ${locked ? '' : `<li><button type="button" class="solid-menu-item" data-files-rename-ask="${esc(address)}">rename…</button></li>
        <li><button type="button" class="solid-menu-item" data-files-move="${esc(address)}">move…</button></li>
        <li><button type="button" class="solid-menu-item" data-files-delete="${esc(address)}">delete</button></li>`}
      </ul></div>
    </div>`;
  }

  // A file on its way shows its sync state and progress in its row; one the
  // pod refused keeps its row, saying why, with a way to remove it.
  function row(node, address) {
    const id = idOf(node);
    const name = `${F.nodeIcon(node, address, ' solid-row-icon')}${esc(node.name)}<span class="solid-row-note">${node.upload ? F.uploadNote(node) : esc(F.note(node, address)) + sharedNote(address)}</span>${F.uploadProgress(node)}`;
    if (node.upload?.state === 'failed') {
      return `<li class="solid-row-item" data-address="${esc(address)}"><div class="solid-row" id="row-${id}">${name}</div><div class="solid-row-actions"><button type="button" class="solid-row-action" data-upload-remove="${esc(address)}" aria-label="Remove ${esc(node.name)}" title="Remove">${commandIcon('x')}</button></div></li>`;
    }
    if (node.kind === 'folder') {
      return `<li class="solid-row-item" data-address="${esc(address)}"><a class="solid-row" id="row-${id}" href="${F.folderLink(address)}" data-folder="${esc(address)}">${name}</a>${menu(node, address, id)}</li>`;
    }
    return `<li class="solid-row-item" data-address="${esc(address)}"><a class="solid-row" id="row-${id}" href="#${id}">${name}</a>${menu(node, address, id)}</li>`;
  }

  // A file's details: its head at the top, as a page title (who can open it
  // as the context line, beside the corner; its name; then its views with
  // its actions on the same line), then its contents. Actions that don't
  // fit fold into More (solid-fold-item). Back shows on a phone, and beside
  // the list only once it has keyboard focus. Its kind shows in the list and
  // in its views.
  function detail(node, address) {
    const id = idOf(node);
    const locked = F.readOnly(address);
    const open = opener(node, address);
    const views = viewsOf(node, address);
    return `<article class="solid-detail" tabindex="-1" id="${id}" aria-labelledby="name-${id}">
      <header class="solid-detail-head">
      ${sharedLine(address, locked)}
      <h2 class="solid-section-title" id="name-${id}" title="${esc(node.name)}">${esc(node.name)}</h2>
      ${views.length > 1 ? `<nav class="solid-pivot-headers files-views" aria-label="Show as">${views.map(view => `<button type="button" class="solid-pivot-header" data-files-show="${view}" aria-pressed="${view === viewOf(node, address)}">${esc(viewLabel(view))}</button>`).join('')}</nav>` : ''}
      <div class="solid-actions">
        <a class="solid-button solid-detail-back" href="#row-${id}"><span class="files-wide">Back to files</span><span class="files-narrow">Back</span></a>
        ${open.href
          ? `<a class="solid-button solid-button-primary" href="${esc(open.href)}">${open.short ? `<span class="files-wide">${esc(open.label)}</span><span class="files-narrow">${esc(open.short)}</span>` : esc(open.label)}</a>`
          : `<button type="button" class="solid-button solid-button-primary" disabled title="Not available in this example">${open.short ? `<span class="files-wide">${esc(open.label)}</span><span class="files-narrow">${esc(open.short)}</span>` : esc(open.label)}</button>`}
        <a class="solid-button" href="${esc(download(node, address))}" download="${esc(node.name)}">Download</a>
        <div class="solid-menu-scope">
          <button type="button" class="solid-button solid-menu-trigger solid-fold-trigger" popovertarget="detail-menu-${id}">${commandIcon('more-vertical')}<span>More</span></button>
          <div class="solid-menu" id="detail-menu-${id}" popover><ul role="list">
            <li class="solid-fold-item"><a class="solid-menu-item" href="#row-${id}">back to files</a></li>
            ${open.href ? `<li class="solid-fold-item"><a class="solid-menu-item" href="${esc(open.href)}">${esc(open.label.toLowerCase())}</a></li>` : ''}
            <li class="solid-fold-item"><a class="solid-menu-item" href="${esc(download(node, address))}" download="${esc(node.name)}">download</a></li>
            ${shareItem(address)}
            ${pinItems(node, address)}
            <li><a class="solid-menu-item" href="viewer.html?file=${encodeURIComponent(address)}">open in viewer</a></li>
            <li><button type="button" class="solid-menu-item" data-files-copy="${esc(address)}">copy address</button></li>
            ${locked ? '' : `<li><button type="button" class="solid-menu-item" data-files-rename-ask="${esc(address)}">rename…</button></li>
            <li><button type="button" class="solid-menu-item" data-files-move="${esc(address)}">move…</button></li>
            <li><button type="button" class="solid-menu-item" data-files-delete="${esc(address)}">delete</button></li>`}
          </ul></div>
        </div>
      </div>
      </header>
      ${(() => {
        const annotated = F.typeOf(node) === 'application/pdf' && F.annotationsOf(address);
        return annotated ? `<p class="solid-caption files-annotated">${esc(F.annotationText(annotated))} by you, in ${esc(annotated.files.map(at => at.replace(/^https:\/\//, '').replace(/[^/]+$/, '')).join(', '))}. Documents shows them on the pages.</p>` : '';
      })()}
      ${contents(node, address)}
    </article>`;
  }

  // Embedded views load once their file is opened. A linked data file the
  // index does not know yet (or that changed since) is matched now, and the
  // index updated, so the list says what it holds.
  function loadOpened() {
    const article = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    const opened = article?.matches?.('.solid-detail') && items.querySelector(`#row-${CSS.escape(article.id)}`)?.closest('[data-address]')?.dataset.address;
    if (opened && F.typeOf(F.find(opened)) === 'text/turtle' && !F.indexEntry(opened)) {
      F.indexFile(opened);
      return render();
    }
    if (article?.matches?.('.solid-detail')) window.SolidFileViews.load(article);
  }
  addEventListener('hashchange', loadOpened);

  function render() {
    const folder = F.find(at);
    const locked = F.readOnly(at);
    // The header: the pod and the way up, the folder as the title.
    header.querySelector('.files-location, .solid-context')?.remove();
    header.insertAdjacentHTML('afterbegin', F.location(at));
    const name = F.nameOf(at);
    header.querySelector('.solid-title').textContent = F.parentOf(at) ? name : 'Files';
    document.querySelector('[data-files-scope] option[value="pod"]').textContent = `all of ${F.PODS[F.podOf(at)].label}`;
    document.title = `${name} · Files`;
    master.setAttribute('aria-label', `In ${name}`);
    const parent = F.parentOf(at);
    up.href = parent ? F.folderLink(parent) : F.folderLink(at);
    if (parent) { up.dataset.folder = parent; up.removeAttribute('aria-disabled'); } else { delete up.dataset.folder; up.setAttribute('aria-disabled', 'true'); }
    const shut = F.blocked(at);
    for (const command of document.querySelectorAll('[data-files-new], [data-files-upload]')) command.disabled = locked || shut;

    const { folders, files } = F.list(at);
    const group = (id, label, rows) => rows.length ? `<section data-solid-group aria-labelledby="${id}"><h2 class="solid-group-title" id="${id}">${label}</h2><ul class="solid-list">${rows.join('')}</ul></section>` : '';
    items.innerHTML = group('files-folders', 'folders', folders.map(node => row(node, F.join(at, node))))
      + group('files-files', 'files', files.map(node => row(node, F.join(at, node))))
      + (shut ? blockedHTML(at)
        : folders.length || files.length ? '' : `<div class="solid-empty"><p class="solid-empty-title">this folder is empty</p><p class="solid-empty-text">${locked ? 'This storage is read only.' : 'Upload files here, or make a folder.'}</p></div>`);
    // Details are updated in place: the browser marks the open one as the
    // target (:target) only on navigation, not when an element is replaced.
    const keep = new Set();
    for (const node of files) {
      const template = document.createElement('template');
      template.innerHTML = detail(node, F.join(at, node)).trim();
      const fresh = template.content.firstElementChild;
      const old = document.getElementById(fresh.id);
      if (old?.parentElement === view) {
        // New contents start at their top, so the head is full size again.
        old.replaceChildren(...fresh.childNodes);
        old.removeAttribute('data-solid-scrolled');
      }
      else view.append(fresh);
      keep.add(fresh.id);
    }
    for (const article of view.querySelectorAll(':scope > .solid-detail')) if (!keep.has(article.id)) article.remove();
    SolidWorkbenchDesign.init(document);
    master.dispatchEvent(new Event('solid-filter'));
    loadOpened();
  }

  // A folder you may not read: listed where it is, but what it holds is
  // not shown. Say whose it is, and offer the address to ask for access.
  function blockedHTML(address) {
    const pod = F.PODS[F.podOf(address)];
    return `<div class="solid-empty">
      <p class="solid-empty-title">not shared with you</p>
      <p class="solid-empty-text">${esc(F.nameOf(address))} is in ${esc(pod.label)}, the storage of ${esc(pod.ownerName || 'someone else')}, who has not shared it with you. To ask for access, send them its address.</p>
      <button type="button" class="solid-button" data-files-copy="${esc(address)}">Copy address</button>
    </div>`;
  }

  function go(address, { push = true } = {}) {
    at = address;
    if (F.podOf(at) !== F.currentPod()) F.useWorkspacePod(F.podOf(at));
    if (push) history.pushState(null, '', F.folderLink(at));
    render();
    master.scrollTop = 0;
    document.querySelector('.solid-app-scroll').scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }
  addEventListener('popstate', () => { if (fromUrl() !== at) go(fromUrl(), { push: false }); });

  document.addEventListener('click', event => {
    if (event.target.closest('dialog')) return;
    // Folders open in place; the links also work on their own.
    const folderLink = event.target.closest('[data-folder]');
    if (folderLink && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey) {
      event.preventDefault();
      folderLink.closest('.solid-menu')?.hidePopover();
      if (folderLink.dataset.folder !== at) go(folderLink.dataset.folder);
      return;
    }
    if (event.target.closest('[data-switch-pod]')) return switchPod();
    const view = event.target.closest('[data-files-show]');
    if (view) {
      const shown = view.closest('.solid-detail');
      const node = F.find(items.querySelector(`#row-${CSS.escape(shown.id)}`)?.closest('[data-address]')?.dataset.address);
      if (node) chooseView(node, view.dataset.filesShow);
      render();
      document.querySelector(`.solid-detail:target [data-files-show="${view.dataset.filesShow}"]`)?.focus();
      return;
    }
    const copy = event.target.closest('[data-files-copy]');
    if (copy) return copyAddress(copy.dataset.filesCopy);
    const pin = event.target.closest('[data-files-pin]');
    if (pin) return pinToHome(pin.dataset.filesPin, pin.dataset.address);
    const remove = event.target.closest('[data-files-delete]');
    if (remove) return removeItem(remove.dataset.filesDelete);
    const move = event.target.closest('[data-files-move]');
    if (move) return moveItem(move.dataset.filesMove);
    const ask = event.target.closest('[data-files-rename-ask]');
    if (ask) return askRename(ask.dataset.filesRenameAsk);
  });

  async function switchPod() {
    const id = await F.choosePod({ current: F.podOf(at) });
    if (!id) return;
    F.useWorkspacePod(id);
    go(F.PODS[id].address);
  }

  function pinToHome(embed, address) {
    const workspace = localStorage.getItem('solid-guide-workspace') || 'studio';
    let pins = [];
    try { pins = JSON.parse(localStorage.getItem('launcher-pins')) || []; } catch {}
    pins.push({ id: `pin-${Date.now()}`, embed, source: address, size: window.SolidEmbeds.EMBEDS[embed].size, workspace });
    localStorage.setItem('launcher-pins', JSON.stringify(pins));
    SolidWorkbenchDesign.notify(`${F.nameOf(address)} is on the ${workspace} home screen.`, { title: 'Pinned to home' });
  }

  async function copyAddress(address) {
    try {
      await navigator.clipboard.writeText(address);
      SolidWorkbenchDesign.notify(address, { title: 'Address copied' });
    } catch {
      SolidWorkbenchDesign.notify(address, { title: 'Copy this address' });
    }
  }

  // Deleting keeps an undo placeholder in the list for a while.
  function removeItem(address) {
    const node = F.find(address);
    const item = items.querySelector(`[data-address="${CSS.escape(address)}"]`);
    if (!node || !item) return;
    const id = idOf(node);
    const settle = () => SolidWorkbenchDesign.removeWithUndo(item, { text: `${node.name} deleted` }).then(undone => {
      if (undone) return;
      F.remove(address);
      document.getElementById(id)?.remove();
    });
    if (location.hash === `#${id}`) {
      addEventListener('hashchange', settle, { once: true });
      location.hash = `#row-${id}`;
    } else {
      settle();
    }
  }

  // Moving asks for the folder with the picker.
  async function moveItem(address) {
    const node = F.find(address);
    const to = await F.pick({ mode: 'folder', start: at, title: `move ${node.name}`, chooseLabel: 'move here' });
    if (!to || to === F.parentOf(address)) return;
    const moved = F.move(address, to);
    if (!moved) {
      SolidWorkbenchDesign.notify('A folder cannot go inside itself.', { title: `${node.name} not moved` });
      return;
    }
    render();
    SolidWorkbenchDesign.notify(`Moved to ${F.nameOf(to)}.`, { title: node.name });
  }

  // Renaming, from a row's menu or the detail's More: the name in a dialog,
  // as for a new folder. Says why a name is refused.
  async function askRename(address) {
    const node = F.find(address);
    const name = (await F.askName({ title: `rename ${node.name}`, label: node.kind === 'folder' ? 'Folder name' : 'File name', action: 'rename', value: node.name }))?.trim();
    if (!name || name === node.name) return;
    if (/[/\\]/.test(name) || F.find(F.parentOf(address)).children.some(child => child !== node && child.name === name)) {
      SolidWorkbenchDesign.notify(/[/\\]/.test(name) ? 'A name cannot contain a slash.' : `${name} already exists here.`, { title: 'Not renamed' });
      return;
    }
    node.name = name;
    render();
  }

  document.querySelector('[data-files-new]').addEventListener('click', async () => {
    const name = await F.askName({ title: 'new folder', label: 'Folder name', action: 'create' });
    if (!name) return;
    const address = F.add(at, { name, kind: 'folder' });
    render();
    items.querySelector(`[data-address="${CSS.escape(address)}"] .solid-row`)?.focus();
  });

  const input = document.querySelector('[data-files-input]');
  document.querySelector('[data-files-upload]').addEventListener('click', () => input.click());
  input.addEventListener('change', async () => {
    const added = await F.upload(at, [...input.files], { context: 'Files' });
    input.value = '';
    if (!added.length) return;
    render();
    items.querySelector(`[data-address="${CSS.escape(added[0])}"] .solid-row`)?.focus();
  });
  // A row on its way changes in place while it is sent; once sent or
  // refused it is drawn again, with what it can do now.
  document.addEventListener('solid-upload', event => {
    const address = event.detail.address;
    const node = F.find(address);
    const item = items.querySelector(`[data-address="${CSS.escape(address)}"]`);
    if (!node || !item) return;
    if (node.upload?.state === 'busy' && item.querySelector('.solid-row-progress')) {
      item.querySelector('.solid-row-note').innerHTML = F.uploadNote(node);
      item.querySelector('.solid-row-progress').value = node.upload.sent;
      return;
    }
    const focused = item.contains(document.activeElement);
    item.outerHTML = row(node, address);
    const fresh = items.querySelector(`[data-address="${CSS.escape(address)}"]`);
    SolidWorkbenchDesign.init(fresh);
    if (focused) fresh.querySelector('.solid-row, .solid-row-action')?.focus();
    if (!node.upload) render();
  });
  document.addEventListener('click', event => {
    const remove = event.target.closest('[data-upload-remove]');
    if (!remove) return;
    F.remove(remove.dataset.uploadRemove, { note: false });
    render();
  });

  // Searching the whole storage: names, and what the index and the files
  // hold (people, events, text). Results say where they are and why.
  const searchInput = document.getElementById('files-search');
  const scope = document.querySelector('[data-files-scope]');
  let searching = false;
  function searchPod() {
    const query = searchInput.value.trim().toLocaleLowerCase();
    if (scope.value !== 'pod' || !query) {
      if (searching) { searching = false; render(); }
      return;
    }
    searching = true;
    const pod = F.PODS[F.podOf(at)];
    const rows = [];
    (function walk(folderAddress, folderNode) {
      for (const child of folderNode.children) {
        const address = F.join(folderAddress, child);
        const facts = child.facts ? [...(child.facts.people || []), ...(child.facts.events || []), ...(child.facts.groups || [])] : [];
        const fact = facts.find(item => item.toLocaleLowerCase().includes(query));
        const named = child.name.toLocaleLowerCase().includes(query);
        const said = !named && !fact && child.text?.toLocaleLowerCase().includes(query);
        if (named || fact || said) {
          const where = [pod.label, ...folderAddress.slice(pod.address.length).split('/').filter(Boolean).map(decodeURIComponent)].join(' / ');
          const why = fact ? `contains ${fact}` : said ? `mentions “${searchInput.value.trim()}”` : F.note(child, address);
          const href = child.kind === 'folder' ? F.folderLink(address) : `${F.folderLink(folderAddress)}#${idOf(child)}`;
          rows.push(`<li class="solid-row-item"><a class="solid-row" href="${href}" data-result="${esc(address)}">${F.nodeIcon(child, address, ' solid-row-icon')}${esc(child.name)}<span class="solid-row-note">${esc(where)} · ${esc(why)}</span></a></li>`);
        }
        if (child.kind === 'folder' && !child.blocked) walk(address, child);
      }
    })(pod.address, pod.root);
    items.innerHTML = rows.length ? `<section data-solid-group aria-labelledby="files-results"><h2 class="solid-group-title" id="files-results">in ${esc(pod.label)}</h2><ul class="solid-list">${rows.join('')}</ul></section>` : '';
  }
  searchInput.addEventListener('input', searchPod);
  scope.addEventListener('change', () => { searchPod(); master.dispatchEvent(new Event('solid-filter')); searchInput.focus(); });
  // Closing the search clears it: back to the folder.
  new MutationObserver(() => { if (document.getElementById('files-search-bar').hidden && searching) { searching = false; render(); } })
    .observe(document.getElementById('files-search-bar'), { attributes: true, attributeFilter: ['hidden'] });
  document.addEventListener('click', event => {
    const result = event.target.closest('[data-result]');
    if (!result || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    const address = result.dataset.result;
    const node = F.find(address);
    const searchBar = document.getElementById('files-search-bar');
    searching = false;
    // Close the search and go to the place, with the file open.
    document.querySelector('[data-solid-search-toggle][aria-expanded="true"]')?.click();
    if (node.kind === 'folder') return go(address);
    go(F.parentOf(address));
    location.hash = `#${idOf(node)}`;
    searchBar.hidden = true;
  }, true);

  // Preferences: the pods linked to this workspace, and the files index.
  // Another workspace uses its own pod.
  document.addEventListener('solid-workspace', () => {
    go(F.PODS[F.currentPod()].address);
  });

  history.replaceState(null, '', F.folderLink(at) + location.hash);
  render();
  // Sharing changed, here or in Share: rows and details follow.
  document.addEventListener('solid-sharing', () => render());
})();
