// Example page only: the Files app over the pretend pods in files-data.js.
// The folder is in the address (?folder=https://studio.example/Projects/), so
// links, Back and Forward move between folders; a file's details use the
// fragment, as in People. Folders and files are listed in two groups; a file
// opens beside the list, or as the second pane on a phone, showing its
// contents with the actions below.
(() => {
  const F = window.SolidFiles;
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
  const commandIcon = name => `<svg class="ds-icon ds-icon-feather solid-command-icon" aria-hidden="true"><use href="/assets/feather-icons.svg#${name}"></use></svg>`;

  // What opening a file does: an address book opens in People, others show.
  const dataUrl = (node, address) => `data:text/plain;charset=utf-8,${encodeURIComponent(node.text || node.source || `${node.name}\n${address}`)}`;
  const download = (node, address) => node.preview || dataUrl(node, address);
  function opener(node, address) {
    if (node.kind === 'addressbook') return { href: node.book ? `contacts.html` : dataUrl(node, address), label: node.book ? 'Open in People' : 'Open' };
    return { href: node.preview || dataUrl(node, address), label: 'Open' };
  }

  // A little Markdown for the example: headings, lists, paragraphs, bold.
  function markdown(text) {
    const inline = line => esc(line).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    return text.split(/\n{2,}/).map(block => {
      if (/^# /.test(block)) return `<h3>${inline(block.slice(2))}</h3>`;
      if (/^## /.test(block)) return `<h4>${inline(block.slice(3))}</h4>`;
      if (/^- /m.test(block)) return `<ul>${block.split('\n').map(line => `<li>${inline(line.replace(/^- /, ''))}</li>`).join('')}</ul>`;
      return `<p>${block.split('\n').map(inline).join('<br>')}</p>`;
    }).join('');
  }
  // An embedded view; its frame loads when the file is opened.
  const embedded = (src, title, failText) => `<div class="solid-view" data-solid-view="loading">
      <iframe class="solid-view-frame" title="${esc(title)}" data-src="${esc(src)}"></iframe>
      <div class="solid-view-loading">
        <div class="solid-progress" aria-hidden="true"><span class="solid-progress-dot"></span><span class="solid-progress-dot"></span><span class="solid-progress-dot"></span><span class="solid-progress-dot"></span><span class="solid-progress-dot"></span></div>
        <p class="solid-status">loading ${esc(title.toLowerCase())}…</p>
      </div>
      <div class="solid-alert solid-alert-error solid-view-failed">
        <svg class="ds-icon ds-icon-feather solid-alert-icon" aria-hidden="true"><use href="/assets/feather-icons.svg#alert-circle"></use></svg>
        <div class="solid-alert-body"><p class="solid-alert-title">${esc(title)} could not be shown</p><p class="solid-alert-text">${esc(failText)}</p></div>
      </div>
    </div>`;
  // The contents, readable in full where they are text.
  function contents(node, address) {
    if (node.kind === 'markdown') return node.text ? `<div class="files-preview solid-prose">${markdown(node.text)}</div>` : '<p class="files-preview solid-caption">This file is empty.</p>';
    if (node.kind === 'image' && node.preview) return `<div class="files-preview"><img src="${esc(node.preview)}" alt="${esc(node.name)}"></div>`;
    if ((node.kind === 'pdf' || node.kind === 'slides') && node.preview) return `<div class="files-preview">${embedded(node.preview, node.name, 'Download it to read it in another app.')}</div>`;
    if (node.kind === 'addressbook' && node.book) return `<div class="files-preview">${embedded(`contacts.html?embedded&book=${node.book}`, node.title, 'Open it in People instead.')}</div>`;
    if (node.kind === 'addressbook') return `<div class="files-preview solid-prose"><p>${esc(node.title)}:</p><ul>${node.members.map(name => `<li>${esc(name)}</li>`).join('')}</ul></div>`;
    if (node.source) return `<div class="files-preview"><pre><code>${esc(node.source)}</code></pre></div>`;
    return '<p class="files-preview solid-caption">There is no preview for this kind of file. Download it to open it in another app.</p>';
  }

  function menu(node, address, id) {
    const locked = F.readOnly(address);
    const open = node.kind === 'folder'
      ? `<li><a class="solid-menu-item" href="${F.folderLink(address)}" data-folder="${esc(address)}">open</a></li>`
      : `<li><a class="solid-menu-item" href="${esc(opener(node, address).href)}">${esc(opener(node, address).label.toLowerCase())}</a></li>`;
    return `<div class="solid-menu-scope solid-row-actions">
      <button type="button" class="solid-row-action solid-menu-trigger" popovertarget="menu-${id}" aria-label="More for ${esc(node.name)}">${commandIcon('more-vertical')}</button>
      <div class="solid-menu" id="menu-${id}" popover><ul role="list">
        ${open}
        ${node.kind === 'folder' ? '' : `<li><button type="button" class="solid-menu-item" data-files-copy="${esc(address)}">copy address</button></li>`}
        ${locked ? '' : `<li><button type="button" class="solid-menu-item" data-files-move="${esc(address)}">move…</button></li>
        <li><button type="button" class="solid-menu-item" data-files-delete="${esc(address)}">delete</button></li>`}
      </ul></div>
    </div>`;
  }

  function row(node, address) {
    const id = idOf(node);
    const name = `${F.icon(node.kind, ' solid-row-icon')}${esc(node.name)}<span class="solid-row-note">${esc(F.note(node))}</span>`;
    if (node.kind === 'folder') {
      return `<li class="solid-row-item" data-address="${esc(address)}"><a class="solid-row" id="row-${id}" href="${F.folderLink(address)}" data-folder="${esc(address)}">${name}</a>${menu(node, address, id)}</li>`;
    }
    return `<li class="solid-row-item" data-address="${esc(address)}"><a class="solid-row" id="row-${id}" href="#${id}">${name}</a>${menu(node, address, id)}</li>`;
  }

  // A file's details: a toolbar at the top that stays while the contents
  // scroll, then what it is, its name and its contents.
  function detail(node, address) {
    const id = idOf(node);
    const locked = F.readOnly(address);
    const open = opener(node, address);
    const command = (icon, label, attributes) => `<${attributes.startsWith('href') ? 'a' : 'button type="button"'} class="solid-command" ${attributes}>${commandIcon(icon)}${label}</${attributes.startsWith('href') ? 'a' : 'button'}>`;
    return `<article class="solid-detail" tabindex="-1" id="${id}" aria-labelledby="name-${id}">
      <nav class="solid-command-bar solid-app-bar" aria-label="${esc(node.name)}">
        ${command('arrow-left', 'files', `href="#row-${id}"`)}
        ${command(node.book ? 'users' : 'external-link', 'open', `href="${esc(open.href)}" title="${esc(open.label)}"`)}
        ${command('download', 'download', `href="${esc(download(node, address))}" download="${esc(node.name)}"`)}
        <div class="solid-menu-scope">
          <button type="button" class="solid-command solid-menu-trigger" popovertarget="detail-menu-${id}">${commandIcon('more-horizontal')}more</button>
          <div class="solid-menu" id="detail-menu-${id}" popover><ul role="list">
            <li><button type="button" class="solid-menu-item" data-files-copy="${esc(address)}">copy address</button></li>
            ${locked ? '' : `<li><button type="button" class="solid-menu-item" data-files-move="${esc(address)}">move…</button></li>
            <li><button type="button" class="solid-menu-item" data-files-delete="${esc(address)}">delete</button></li>`}
          </ul></div>
        </div>
      </nav>
      <p class="solid-context">${esc(F.KINDS[node.kind].label)}${locked ? ' · read only' : ''}</p>
      <h2 class="solid-section-title" id="name-${id}"><input class="solid-title-input" value="${esc(node.name)}" aria-label="File name" required data-files-rename="${esc(address)}"${locked ? ' readonly' : ''}></h2>
      ${contents(node, address)}
    </article>`;
  }

  // Embedded views load once their file is opened.
  function loadOpened() {
    const article = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    for (const frame of article?.matches?.('.solid-detail') ? article.querySelectorAll('iframe[data-src]:not([src])') : []) frame.src = frame.dataset.src;
  }
  addEventListener('hashchange', loadOpened);

  function render() {
    const folder = F.find(at);
    const locked = F.readOnly(at);
    // The header: the pod and the way up, the folder as the title.
    header.querySelector('.files-location, .solid-context')?.remove();
    header.insertAdjacentHTML('afterbegin', F.location(at));
    const name = F.nameOf(at);
    header.querySelector('.solid-title').textContent = name.toLowerCase();
    document.title = `${name} · Files`;
    master.setAttribute('aria-label', `In ${name}`);
    const parent = F.parentOf(at);
    up.href = parent ? F.folderLink(parent) : F.folderLink(at);
    if (parent) { up.dataset.folder = parent; up.removeAttribute('aria-disabled'); } else { delete up.dataset.folder; up.setAttribute('aria-disabled', 'true'); }
    for (const command of document.querySelectorAll('[data-files-new], [data-files-upload]')) command.disabled = locked;

    const { folders, files } = F.list(at);
    const group = (id, label, rows) => rows.length ? `<section data-solid-group aria-labelledby="${id}"><h2 class="solid-group-title" id="${id}">${label}</h2><ul class="solid-list">${rows.join('')}</ul></section>` : '';
    items.innerHTML = group('files-folders', 'folders', folders.map(node => row(node, F.join(at, node))))
      + group('files-files', 'files', files.map(node => row(node, F.join(at, node))))
      + (folders.length || files.length ? '' : `<div class="solid-empty"><p class="solid-empty-title">this folder is empty</p><p class="solid-empty-text">${locked ? 'This storage is read only.' : 'Upload files here, or make a folder.'}</p></div>`);
    // Details are updated in place: the browser marks the open one as the
    // target (:target) only on navigation, not when an element is replaced.
    const keep = new Set();
    for (const node of files) {
      const template = document.createElement('template');
      template.innerHTML = detail(node, F.join(at, node)).trim();
      const fresh = template.content.firstElementChild;
      const old = document.getElementById(fresh.id);
      if (old?.parentElement === view) old.replaceChildren(...fresh.childNodes);
      else view.append(fresh);
      keep.add(fresh.id);
    }
    for (const article of view.querySelectorAll(':scope > .solid-detail')) if (!keep.has(article.id)) article.remove();
    SolidWorkbenchDesign.init(document);
    master.dispatchEvent(new Event('solid-filter'));
    loadOpened();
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
    const copy = event.target.closest('[data-files-copy]');
    if (copy) return copyAddress(copy.dataset.filesCopy);
    const remove = event.target.closest('[data-files-delete]');
    if (remove) return removeItem(remove.dataset.filesDelete);
    const move = event.target.closest('[data-files-move]');
    if (move) return moveItem(move.dataset.filesMove);
  });

  async function switchPod() {
    const id = await F.choosePod({ current: F.podOf(at) });
    if (!id) return;
    F.useWorkspacePod(id);
    go(F.PODS[id].address);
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

  // Renaming in the detail's title, and the preferences.
  document.addEventListener('change', event => {
    const box = event.target.closest('[data-pod-link]');
    if (box) {
      F.setLinked(box.dataset.podLink, box.checked);
      return;
    }
    const input = event.target.closest('[data-files-rename]');
    if (!input) return;
    const address = input.dataset.filesRename;
    const node = F.find(address);
    const name = input.value.trim();
    if (!node || name === node.name) return;
    if (/[/\\]/.test(name) || F.find(F.parentOf(address)).children.some(child => child !== node && child.name === name)) {
      input.value = node.name;
      SolidWorkbenchDesign.notify(/[/\\]/.test(name) ? 'A name cannot contain a slash.' : `${name} already exists here.`, { title: 'Not renamed' });
      return;
    }
    node.name = name;
    render();
  });

  document.querySelector('[data-files-new]').addEventListener('click', async () => {
    const name = await F.askName({ title: 'new folder', label: 'Folder name', action: 'create' });
    if (!name) return;
    const address = F.add(at, { name, kind: 'folder' });
    render();
    items.querySelector(`[data-address="${CSS.escape(address)}"] .solid-row`)?.focus();
  });

  const input = document.querySelector('[data-files-input]');
  document.querySelector('[data-files-upload]').addEventListener('click', () => input.click());
  input.addEventListener('change', () => {
    const added = [...input.files].map(file => F.add(at, { name: file.name, kind: F.kindOfName(file.name), size: file.size }));
    input.value = '';
    if (!added.length) return;
    render();
    SolidWorkbenchDesign.notify(`${added.length} ${added.length === 1 ? 'file' : 'files'} added to ${F.nameOf(at)}.`, { title: 'Uploaded' });
  });

  // Preferences: the pods linked to this workspace.
  function renderPreferences() {
    const linked = F.linkedPods();
    document.querySelector('[data-pod-links]').innerHTML = Object.entries(F.PODS).map(([id, pod]) =>
      `<li><label class="solid-check-row"><input class="solid-choice-input" type="checkbox" data-pod-link="${id}"${linked.includes(id) ? ' checked' : ''}><span class="solid-check-text">${esc(pod.label)}<span class="solid-row-note">${esc([pod.address.replace(/^https:\/\/|\/$/g, ''), pod.owner, pod.readOnly && 'read only'].filter(Boolean).join(' · '))}</span></span></label></li>`).join('');
  }
  document.getElementById('preferences-dialog').addEventListener('toggle', event => { if (event.newState === 'open') renderPreferences(); });
  renderPreferences();

  // Another workspace uses its own pod.
  document.addEventListener('solid-workspace', () => {
    renderPreferences();
    go(F.PODS[F.currentPod()].address);
  });

  // How far the header has collapsed, for a details pane that fills the
  // space below it (files.css).
  const scroller = document.querySelector('.solid-app-scroll');
  const collapse = () => {
    const most = -parseFloat(getComputedStyle(header).insetBlockStart) || 0;
    scroller.style.setProperty('--files-collapsed', `${Math.min(scroller.scrollTop, most)}px`);
  };
  scroller.addEventListener('scroll', collapse, { passive: true });

  history.replaceState(null, '', F.folderLink(at) + location.hash);
  render();
  collapse();
})();
