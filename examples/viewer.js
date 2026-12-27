// Example page only: the Viewer, one file on its own page (viewer.html?file=
// <address>), or inside another app's view with ?embedded, which leaves the
// corner and the title to the host. It shows a file as Files does beside its
// list (files-views.js): its actions as buttons at the top, as on a detail
// page, so a view's own bar (text, PDF) is the only one at the bottom.
//
// A link does not always find a file. The Viewer says which case it is, as
// each needs something else from the reader:
// - moved: a note where it was says where it went. The Viewer follows it
//   and says so; the old address keeps working.
// - deleted: a note in its folder says when. Nothing to try again.
// - not shared with you: whose it is, and its address to ask for access.
// - a pod that does not answer: not a failure; try again later.
// - nothing there, and no note: perhaps a wrong address.
// Without ?file it lists example addresses for each case.
(() => {
  const F = window.SolidFiles;
  const V = window.SolidFileViews;
  const esc = F.escape;
  const main = document.querySelector('[data-viewer]');
  const header = document.querySelector('[data-viewer-header]');
  // A button, or a link where it goes somewhere.
  const button = (label, attributes, kind = '') => attributes.startsWith('href')
    ? `<a class="solid-button${kind}" ${attributes}>${esc(label)}</a>`
    : `<button type="button" class="solid-button${kind}" ${attributes}>${esc(label)}</button>`;
  const actions = (...items) => `<div class="solid-actions solid-actions-start">${items.filter(Boolean).join('')}</div>`;
  const viewerLink = address => `viewer.html?file=${encodeURIComponent(address)}`;
  const placeOf = address => {
    const pod = F.PODS[F.podOf(address)];
    return [pod.label, ...address.slice(pod.address.length).split('/').slice(0, -1).filter(Boolean).map(decodeURIComponent)].join(' / ');
  };
  let address = new URLSearchParams(location.search).get('file');
  let movedFrom = null;

  // The header: where the file is, as in Files, and its name.
  function setHeader(context, title) {
    header.querySelector('.files-location, .solid-context')?.remove();
    if (context.startsWith('<')) header.insertAdjacentHTML('afterbegin', context);
    else header.insertAdjacentHTML('afterbegin', `<p class="solid-context">${esc(context)}</p>`);
    header.querySelector('.files-pod-switch')?.remove();
    header.querySelector('.solid-title').textContent = title;
    document.title = `${title} · Viewer`;
  }
  const nameFrom = value => decodeURIComponent(value.replace(/\/$/, '').split('/').pop() || value);

  // A state in place of the file: a title, what happened and what to do.
  // Facts (moved, deleted, nothing there) are plain; what needs the
  // reader is an alert.
  function state({ title, text, alert = null, actions = '' }) {
    main.innerHTML = !alert && actions ? actions : '';
    main.innerHTML += alert
      ? `<div class="solid-alert solid-alert-${alert.kind}" role="${alert.kind === 'error' ? 'alert' : 'status'}">
          <svg class="ds-icon ds-icon-feather solid-alert-icon" aria-hidden="true"><use data-solid-href="/assets/feather-icons.svg#${alert.icon}"></use></svg>
          <div class="solid-alert-body"><p class="solid-alert-title">${esc(title)}</p><p class="solid-alert-text">${text}</p></div>
          ${actions ? `<div class="solid-alert-actions">${actions}</div>` : ''}
        </div>`
      : `<div class="solid-empty"><p class="solid-empty-title">${esc(title)}</p><p class="solid-empty-text">${text}</p></div>`;
  }

  function render() {
    if (!address) return renderIndex();
    const found = F.status(address);
    if (found.state === 'moved') {
      movedFrom = movedFrom || address;
      address = found.moved;
      history.replaceState(null, '', viewerLink(address) + (document.documentElement.classList.contains('solid-embedded') ? '&embedded' : ''));
      return render();
    }
    const name = nameFrom(address);
    const folder = F.podOf(address) ? address.replace(/[^/]*$/, '') : null;
    const toFolder = folder && F.find(folder) && !F.blocked(folder) ? button('Show folder', `href="${F.folderLink(folder)}"`) : '';
    const copy = button('Copy address', `data-viewer-copy="${esc(address)}"`);
    if (found.state === 'deleted') {
      setHeader(F.location(address), name);
      state({ title: 'deleted', text: `${esc(name)} was deleted on ${esc(F.when(found.deleted))}. A note in ${esc(F.nameOf(folder))} says so, so links to it end here rather than at nothing.`, actions: actions(toFolder) });
      return;
    }
    if (found.state === 'blocked') {
      const pod = F.PODS[F.podOf(address)];
      setHeader(`${pod.label} · not shared with you`, name);
      state({
        title: `${name} is not shared with you`,
        text: `It is in ${esc(placeOf(address))}, the storage of ${esc(pod.ownerName || 'someone else')}. To ask for access, send them its address.`,
        alert: { kind: 'warning', icon: 'lock' },
        actions: copy
      });
      return;
    }
    if (found.state === 'unreachable') {
      const host = new URL(address).host;
      setHeader(host, name);
      state({
        title: `${host} does not answer`,
        text: `The storage may be offline for a while. Nothing is lost: try again later${main.dataset.tried ? `; last tried at ${esc(main.dataset.tried)}` : ''}.`,
        alert: { kind: 'warning', icon: 'cloud-off' },
        actions: button('Try again', 'data-viewer-retry') + button('Copy address', `data-viewer-copy="${esc(address)}"`, ' solid-button-quiet')
      });
      return;
    }
    if (found.state === 'missing') {
      setHeader(F.location(address), name);
      state({ title: 'nothing here', text: `There is no file at this address, and no note that it moved or was deleted. Check the address, or look in ${esc(F.nameOf(folder) || 'its folder')}.`, actions: actions(toFolder) });
      return;
    }
    renderFile(F.find(address), folder, toFolder);
  }

  // A file: its actions, what it is, how it was found, its views and its
  // contents. The main action opens it in its app; the rest go under more.
  function renderFile(node, folder, toFolder) {
    setHeader(F.location(address), node.name);
    const views = V.viewsOf(node, address);
    const open = V.opener(node, address);
    const item = (label, attributes) => `<li>${attributes.startsWith('href') ? `<a class="solid-menu-item" ${attributes}>${esc(label)}</a>` : `<button type="button" class="solid-menu-item" ${attributes}>${esc(label)}</button>`}</li>`;
    main.innerHTML = `
      ${actions(
        open.href ? button(open.label, `href="${esc(open.href)}"`, ' solid-button-primary') : '',
        button('Download', `href="${esc(V.download(node, address))}" download="${esc(node.name)}"`),
        `<div class="solid-menu-scope">
          <button type="button" class="solid-button solid-menu-trigger" popovertarget="viewer-more">More</button>
          <div class="solid-menu" id="viewer-more" popover><ul role="list">
            ${toFolder ? item('show folder', `href="${F.folderLink(folder)}"`) : ''}
            ${item('copy address', `data-viewer-copy="${esc(address)}"`)}
          </ul></div>
        </div>`)}
      <p class="solid-context">${esc(F.kindOf(node, address).label)}${F.readOnly(address) ? ' · read only' : ''}</p>
      ${movedFrom ? `<p class="solid-caption viewer-moved">Moved here from ${esc(placeOf(movedFrom))} / ${esc(nameFrom(movedFrom))}. Links to the old address lead here.</p>` : ''}
      ${views.length > 1 ? `<nav class="files-views" aria-label="Show as">${views.map(view => `<button type="button" class="solid-pivot-header" data-viewer-show="${view}" aria-pressed="${view === V.viewOf(node, address)}">${esc(V.viewLabel(view))}</button>`).join('')}</nav>` : ''}
      ${V.contents(node, address)}`;
    SolidWorkbenchDesign.init(main);
    V.load(main);
  }

  // Without a file: example addresses, one for each case.
  const EXAMPLES = [
    ['https://studio.example/Documents/Opening%20plan.md', 'a note', 'Markdown, with its text view'],
    ['https://studio.example/Documents/Annual%20report.pdf', 'a document', 'pages, with find'],
    ['https://atelier-zuid.example/Notebooks/Rota.ttl', 'a notebook that fails at first', 'try again'],
    ['https://studio.example/Floor%20plan.svg', 'a file that moved', 'followed, and said so'],
    ['https://studio.example/Documents/Old%20budget.md', 'a file that was deleted', 'a note in its folder says when'],
    ['https://atelier-zuid.example/Clients/Offer.pdf', 'a file not shared with you', 'whose it is, and its address'],
    ['https://old-studio.example/Documents/Plan.md', 'a storage that does not answer', 'not a failure: try again later'],
    ['https://studio.example/Documents/Plna.md', 'a wrong address', 'nothing there, and no note']
  ];
  function renderIndex() {
    setHeader('Workbench', 'viewer');
    main.innerHTML = `<p>Open a file by its address, from Files or from any app. Try one of these:</p>
      <ul class="solid-list">${EXAMPLES.map(([href, label, note]) => `<li><a class="solid-row" href="${viewerLink(href)}">${esc(label)}<span class="solid-row-note">${esc(note)}</span></a></li>`).join('')}</ul>
      ${actions(button('Choose a file…', 'data-viewer-pick'))}`;
  }

  document.addEventListener('click', async event => {
    const show = event.target.closest('[data-viewer-show]');
    if (show) {
      V.chooseView(F.find(address), show.dataset.viewerShow);
      render();
      main.querySelector(`[data-viewer-show="${show.dataset.viewerShow}"]`)?.focus();
      return;
    }
    const copy = event.target.closest('[data-viewer-copy]');
    if (copy) {
      try {
        await navigator.clipboard.writeText(copy.dataset.viewerCopy);
        SolidWorkbenchDesign.notify(copy.dataset.viewerCopy, { title: 'Address copied' });
      } catch {
        SolidWorkbenchDesign.notify(copy.dataset.viewerCopy, { title: 'Copy this address' });
      }
      return;
    }
    // Trying again: the pod still does not answer in this example.
    if (event.target.closest('[data-viewer-retry]')) {
      main.innerHTML = '<div class="solid-progress" role="progressbar" aria-label="Trying again"><span class="solid-progress-dot"></span><span class="solid-progress-dot"></span><span class="solid-progress-dot"></span><span class="solid-progress-dot"></span><span class="solid-progress-dot"></span></div>';
      setTimeout(() => {
        main.dataset.tried = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
        render();
        main.querySelector('[data-viewer-retry]')?.focus();
      }, 1500);
      return;
    }
    if (event.target.closest('[data-viewer-pick]')) {
      const picked = await F.pick({ mode: 'open', title: 'open in the viewer' });
      if (picked) location.href = viewerLink(picked);
    }
  });

  // How far down the content starts, for a view that fills the rest.
  new ResizeObserver(() => main.style.setProperty('--viewer-top', `${main.offsetTop}px`)).observe(header);

  render();
})();
