// Example page only: Zett, showing and editing any linked data, over the
// pretend resources in zett-data.js. Like People with its address books, a
// Zett collection brings several resources together: their subjects form one
// list, grouped by kind, each note in its resource's colour, and the
// resources page filters which show. New things go into a resource you can
// change, the one you chose last unless you choose another.
//
// zett.html?file=<address> opens a single resource (Open in Zett from Files);
// with &embedded it shows inside another app, such as Files' zett view.
(() => {
  const Z = window.SolidZett;
  const F = window.SolidFiles;
  const params = new URLSearchParams(location.search);
  const single = F.find(params.get('file')) ? params.get('file') : null;
  const esc = F.escape;
  const view = document.querySelector('[data-zett-view]');
  const items = document.querySelector('[data-zett-items]');
  const master = document.getElementById('subjects');
  const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
  const commandIcon = name => `<svg class="ds-icon ds-icon-feather solid-command-icon" aria-hidden="true"><use data-solid-href="/assets/feather-icons.svg#${name}"></use></svg>`;

  // The collection: its resources (kept per collection), and which show.
  let collectionId = Z.COLLECTIONS[localStorage.getItem('zett-collection')] ? localStorage.getItem('zett-collection') : 'opening';
  const collection = () => single ? { label: Z.fileName(single), resources: [single] } : Z.COLLECTIONS[collectionId];
  const resources = () => single ? [single] : read(`zett-${collectionId}-resources`, Z.COLLECTIONS[collectionId].resources);
  const setResources = list => localStorage.setItem(`zett-${collectionId}-resources`, JSON.stringify(list));
  const hidden = () => new Set(single ? [] : read(`zett-${collectionId}-hidden`, []));
  const setHidden = set => localStorage.setItem(`zett-${collectionId}-hidden`, JSON.stringify([...set]));
  const shown = resource => !hidden().has(resource);
  const writable = resource => !F.readOnly(resource);
  const keyOf = resource => `r${resources().indexOf(resource)}`;
  // Where a resource lives: its storage, then its folders, if any.
  const where = resource => [F.PODS[F.podOf(resource)]?.label || new URL(resource).host, ...new URL(resource).pathname.split('/').slice(1, -1).map(decodeURIComponent)].join(' / ').replace(' / ', ' · ');

  // Each resource has a colour, like lines on a metro map, never the accent.
  const PALETTE = ['teal', 'amber', 'violet', 'magenta', 'crimson', 'emerald', 'orange', 'indigo', 'olive', 'pink', 'brown', 'cobalt', 'lime', 'cyan'];
  function rgbOf(name) {
    const probe = document.createElement('span');
    if (name) probe.className = `solid-accent-${name}`;
    probe.style.cssText = 'position:absolute;inline-size:0;block-size:0;background:var(--solid-accent)';
    document.body.append(probe);
    const rgb = getComputedStyle(probe).backgroundColor.match(/[\d.]+/g).slice(0, 3).map(Number);
    probe.remove();
    return rgb;
  }
  function hue([r, g, b]) {
    [r, g, b] = [r / 255, g / 255, b / 255];
    const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    if (!d) return { h: 0, s: 0 };
    const h = max === r ? 60 * (((g - b) / d) % 6) : max === g ? 60 * ((b - r) / d + 2) : 60 * ((r - g) / d + 4);
    return { h: (h + 360) % 360, s: d / (1 - Math.abs(max + min - 1)) };
  }
  function colours() {
    const accent = hue(rgbOf(''));
    const free = PALETTE.filter(name => {
      const each = hue(rgbOf(name));
      return accent.s < 0.25 || each.s < 0.25 || Math.min(Math.abs(each.h - accent.h), 360 - Math.abs(each.h - accent.h)) >= 30;
    });
    return new Map(resources().map((resource, i) => [resource, free[i % free.length]]));
  }
  let colour = colours();

  // Subjects: a stable fragment id for each, so the details survive edits.
  const ids = new Map();
  const sid = id => { if (!ids.has(id)) ids.set(id, `s${ids.size + 1}`); return ids.get(id); };

  // A value as it is written: an address in the same resource as #name, in
  // another resource relative to its folder; the thing it names as a hint.
  function written(value, resource) {
    if (!Z.isLink(value) || !/^https?:/.test(value)) return value;
    if (value.startsWith(resource + '#')) return value.slice(resource.length);
    const folder = resource.replace(/[^/]*$/, '');
    if (value.startsWith(folder)) return decodeURIComponent(value.slice(folder.length));
    // In the same storage: from its root.
    const origin = new URL(resource).origin;
    return value.startsWith(origin + '/') ? decodeURIComponent(value.slice(origin.length)) : value;
  }
  const termHint = term => `<span class="zett-term">${esc(term)}</span>`;

  // A resource as a sheet: every entry in it, one after the other, each an
  // address and a kind, then a line per property. Always editable, as the
  // Turtle would be; the keyboard moves through it as through text.
  const resourceIds = new Map();
  const rid = resource => { if (!resourceIds.has(resource)) resourceIds.set(resource, `r${resourceIds.size + 1}`); return resourceIds.get(resource); };
  function line(term, value, resource, locked) {
    const found = Z.isLink(value) && Z.find(value);
    return `<div class="zett-line solid-record-line">
      <span class="zett-prop-cell"><input class="zett-prop solid-record-prop" value="${esc(Z.termLabel(term))}" data-term="${esc(term)}" list="zett-terms" aria-label="Property" autocomplete="off"${locked ? ' readonly' : ''}>${termHint(term)}</span>
      <input class="zett-value solid-record-value" value="${esc(written(value, resource))}" aria-label="${esc(Z.termLabel(term))}" autocomplete="off"${locked ? ' readonly' : ''}${found ? ` data-link="${esc(value)}"` : ''}>${found ? `<a class="zett-follow solid-record-follow" href="#${sid(value)}" title="Follow to ${esc(Z.nameOf(found.subject))} (Ctrl+Enter)">${commandIcon('arrow-right')}<span class="solid-record-follow-name">${esc(Z.nameOf(found.subject))}</span></a>` : ''}
    </div>`;
  }
  function entry(resource, subject, locked) {
    const id = sid(subject.id);
    const type = Z.typeOf(subject);
    const others = resources().filter(each => each !== resource && writable(each));
    return `<section class="zett-entry solid-record" id="${id}" tabindex="-1" aria-label="${esc(Z.nameOf(subject))}" data-entry="${esc(subject.id)}">
      <div class="zett-entry-head">
        <input class="zett-subject" value="${esc(written(subject.id, resource))}" aria-label="Address of ${esc(Z.nameOf(subject))}" autocomplete="off"${locked ? ' readonly' : ''}>
        <input class="zett-type" value="${esc(type.label)}" aria-label="Kind of ${esc(Z.nameOf(subject))}" list="zett-types" autocomplete="off"${locked ? ' readonly' : ''}>${termHint(subject.type)}
        ${locked ? '' : `<span class="solid-menu-scope zett-entry-menu">
          <button type="button" class="solid-row-action solid-menu-trigger" popovertarget="zett-entry-${id}" aria-label="More for ${esc(Z.nameOf(subject))}">${commandIcon('more-vertical')}</button>
          <span class="solid-menu" id="zett-entry-${id}" popover><ul role="list">
            ${others.length ? `<li><button type="button" class="solid-menu-item" data-zett-move="${esc(subject.id)}">move to…</button></li>` : ''}
            <li><button type="button" class="solid-menu-item" data-zett-copy="${esc(subject.id)}">copy address</button></li>
            <li><button type="button" class="solid-menu-item" data-zett-delete="${esc(subject.id)}">delete</button></li>
          </ul></span>
        </span>`}
      </div>
      <div class="zett-lines">${subject.props.map(([term, value]) => line(term, value, resource, locked)).join('')}</div>
    </section>`;
  }
  function sheet(resource) {
    const id = rid(resource);
    const locked = !writable(resource);
    const subjects = Z.subjectsOf(resource).filter(subject => !subject.forwardedTo);
    return `<article class="solid-detail zett-sheet" tabindex="-1" id="${id}" aria-labelledby="name-${id}" data-resource="${esc(resource)}">
      <div class="solid-actions solid-actions-start">
        <a class="solid-button" href="#" data-zett-back><span class="files-wide">Back to the list</span><span class="files-narrow">Back</span></a>
        <div class="solid-menu-scope">
          <button type="button" class="solid-button solid-menu-trigger" popovertarget="zett-sheet-${id}">More</button>
          <div class="solid-menu" id="zett-sheet-${id}" popover><ul role="list">
            <li><button type="button" class="solid-menu-item" data-zett-copy="${esc(resource)}">copy address</button></li>
            <li><a class="solid-menu-item" href="files.html?folder=${encodeURIComponent(resource.replace(/[^/]*$/, ''))}">show in files</a></li>
          </ul></div>
        </div>
      </div>
      <div class="zett-trail" data-zett-trail data-locked="${locked}"><p class="solid-context">Linked data${locked ? ' · read only' : ''}</p></div>
      <h2 class="solid-section-title" id="name-${id}"><span class="solid-collection-text solid-accent-${colour.get(resource)}">${esc(Z.fileName(resource))}</span></h2>
      <p class="solid-caption zett-origin">${esc(where(resource))}${locked ? ', shared with you to read' : ''}</p>
      <div class="zett-entries">${subjects.length ? subjects.map(subject => entry(resource, subject, locked)).join('') : `
        <div class="solid-empty">
          <p class="solid-empty-title">nothing here yet</p>
          <p class="solid-empty-text">${locked ? 'This resource is empty.' : 'Add the first thing, then type on: Enter adds a line.'}</p>
          ${locked ? '' : `<button type="button" class="solid-button solid-button-primary" data-zett-new data-zett-new-in="${esc(resource)}">Add something</button>`}
        </div>`}</div>
      <nav class="solid-command-bar solid-app-bar" aria-label="${esc(Z.fileName(resource))}">
        <p class="zett-status" data-zett-status>${locked ? 'read only' : 'all saved'}</p>
        ${locked ? '' : `<button type="button" class="solid-command" data-zett-save disabled>${commandIcon('save')}save</button>`}
      </nav>
    </article>`;
  }

  function render() {
    const list = resources();
    colour = colours();
    // The list: every subject of every resource, by kind.
    const groups = new Map();
    for (const resource of list) {
      for (const subject of Z.subjectsOf(resource)) {
        if (subject.forwardedTo) continue;
        const type = Z.typeOf(subject);
        if (!groups.has(type.plural)) groups.set(type.plural, []);
        groups.get(type.plural).push({ resource, subject });
      }
    }
    // Groups start closed; the ones opened are remembered.
    const opened = new Set(read('zett-open-groups', []));
    items.innerHTML = [...groups].sort(([a], [b]) => a.localeCompare(b)).map(([plural, entries], g) => `
      <details class="solid-group" data-solid-group data-group="${esc(plural)}" aria-labelledby="zett-group-${g}"${opened.has(plural) ? ' open' : ''}>
        <summary><h2 class="solid-group-title" id="zett-group-${g}">${esc(plural)}</h2><span class="solid-group-count">${entries.length}</span></summary>
        <ul class="solid-list">${entries.sort((a, b) => Z.nameOf(a.subject).localeCompare(Z.nameOf(b.subject))).map(({ resource, subject }) =>
          `<li class="solid-row-item" data-solid-in="${keyOf(resource)}" data-subject="${esc(subject.id)}"><a class="solid-row" id="row-${sid(subject.id)}" href="#${sid(subject.id)}">${esc(Z.nameOf(subject))}<span class="solid-row-note">${esc(Z.noteOf(subject) || Z.fileName(resource))}</span></a></li>`).join('')}</ul>
      </details>`).join('');
    // A sheet per resource, updated in place so the open one stays open.
    const keep = new Set();
    for (const resource of list) {
      const template = document.createElement('template');
      template.innerHTML = sheet(resource).trim();
      const fresh = template.content.firstElementChild;
      const old = document.getElementById(fresh.id);
      if (old?.parentElement === view) {
        const scroll = old.querySelector('.zett-entries')?.scrollTop || 0;
        old.replaceChildren(...fresh.childNodes);
        old.querySelector('.zett-entries').scrollTop = scroll;
      } else view.append(fresh);
      keep.add(fresh.id);
    }
    for (const article of view.querySelectorAll(':scope > .solid-detail')) if (!keep.has(article.id)) article.remove();
    renderResources();
    renderHeader();
    renderTrail();
    SolidWorkbenchDesign.init(document);
    master.dispatchEvent(new Event('solid-filter'));
  }

  function renderHeader() {
    const list = resources().filter(shown);
    const name = collection().label;
    document.querySelector('[data-zett-title]').textContent = name.toLowerCase();
    document.querySelector('[data-zett-context]').textContent = list.length === 1 ? `Zett · ${Z.fileName(list[0])}` : `Zett · ${list.length} resources`;
    document.title = `${name} · Zett`;
    for (const place of document.querySelectorAll('[data-zett-resources-context], [data-zett-new-context]')) place.textContent = name;
    // A single file has no collection to change.
    for (const command of document.querySelectorAll('[data-zett-resources-command], [data-zett-collections-command], .solid-menu [data-zett-create-resource]')) command.closest('li, button').hidden = Boolean(single);
  }

  // The resources page: a checkbox per resource in its colour, the filter.
  function renderResources() {
    const off = hidden();
    document.querySelector('[data-zett-resource-list]').innerHTML = resources().map(resource => `
      <li class="zett-resource">
        <label class="solid-check-row"><input class="solid-choice-input" type="checkbox" data-solid-collection="${keyOf(resource)}" data-solid-accent="${colour.get(resource)}" aria-controls="subjects" data-zett-resource="${esc(resource)}"${off.has(resource) ? '' : ' checked'}>
          <span class="solid-check-text">${esc(Z.fileName(resource))}<span class="solid-row-note solid-collection-text solid-accent-${colour.get(resource)}">${esc(where(resource))} · ${Z.subjectsOf(resource).filter(s => !s.forwardedTo).length} things${writable(resource) ? '' : ' · read only'}</span></span></label>
        <button type="button" class="solid-row-action" data-zett-drop="${esc(resource)}" aria-label="Remove ${esc(Z.fileName(resource))} from this collection">${commandIcon('x')}</button>
      </li>`).join('');
  }
  document.addEventListener('change', event => {
    const box = event.target.closest('[data-zett-resource]');
    if (!box) return;
    const off = hidden();
    if (box.checked) off.delete(box.dataset.zettResource); else off.add(box.dataset.zettResource);
    setHidden(off);
    renderHeader();
  });

  // Adding a resource with the file picker, or making a new one.
  document.querySelector('[data-zett-add-resource]').addEventListener('click', async () => {
    const address = await F.pick({ mode: 'open', accept: ['data', 'profile'], acceptLabel: 'linked data', title: 'add a resource' });
    if (!address) return;
    if (!resources().includes(address)) setResources([...resources(), address]);
    render();
    SolidWorkbenchDesign.notify(`${Z.subjectsOf(address).length} things.`, { title: `${Z.fileName(address)} added` });
  });
  // A new linked data resource: saved where you choose, added to this
  // collection, and from then on where new things go.
  async function createResource() {
    const pod = F.PODS[F.podOf(resources().find(writable) || '') || F.currentPod()];
    const address = await F.pick({ mode: 'save', name: 'Untitled.ttl', title: 'new resource', start: pod?.address });
    if (!address) return null;
    const folder = F.parentOf(address);
    const made = F.add(folder, { name: decodeURIComponent(address.slice(folder.length)), kind: 'data', size: 0 });
    Z.RESOURCES[made] = [];
    setResources([...resources(), made]);
    localStorage.setItem('zett-save-to', made);
    render();
    SolidWorkbenchDesign.notify(`Added to ${collection().label}. New things you add go here.`, { title: `${Z.fileName(made)} made` });
    return made;
  }
  document.addEventListener('click', async event => {
    if (!event.target.closest('[data-zett-create-resource]')) return;
    const made = await createResource();
    // Open the new, empty resource, unless this came from a dialog.
    if (made && !event.target.closest('dialog')) location.hash = `#${rid(made)}`;
  });

  // Something new: which kind, its name, and where it goes.
  const newDialog = document.getElementById('zett-new');
  document.querySelector('[data-zett-new-types]').innerHTML = Object.entries(Z.TYPES).map(([term, type]) => `<option value="${term}">${esc(type.label)}</option>`).join('');
  const saveTo = document.querySelector('[data-zett-save-to]');
  function fillSaveTo(chosen) {
    saveTo.innerHTML = resources().filter(writable).map(resource =>
      `<option value="${esc(resource)}"${resource === chosen ? ' selected' : ''}>${esc(Z.fileName(resource))} (${esc(where(resource))})</option>`).join('')
      + '<option value="" data-zett-new-resource>a new resource…</option>';
  }
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-zett-new]');
    if (!button) return;
    fillSaveTo(button.dataset.zettNewIn || localStorage.getItem('zett-save-to'));
    newDialog.returnValue = '';
    newDialog.showModal();
    document.getElementById('zett-new-name').focus();
  });
  // Choosing "a new resource…" makes one, then chooses it.
  saveTo.addEventListener('change', async () => {
    if (!saveTo.selectedOptions[0]?.hasAttribute('data-zett-new-resource')) return;
    const made = await createResource();
    fillSaveTo(made || localStorage.getItem('zett-save-to'));
    saveTo.focus();
  });
  document.getElementById('zett-new-form').addEventListener('submit', event => { if (!event.submitter) newDialog.returnValue = 'add'; });
  newDialog.addEventListener('close', () => {
    const form = document.getElementById('zett-new-form');
    if (newDialog.returnValue !== 'add') return form.reset();
    const { type, name, resource } = Object.fromEntries(new FormData(form));
    form.reset();
    if (!name?.trim() || !resource) return;
    localStorage.setItem('zett-save-to', resource);
    const nameTerm = Z.TYPES[type].terms[0];
    const base = `${resource}#${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'new'}`;
    let id = base;
    for (let n = 2; Z.find(id); n++) id = `${base}-${n}`;
    Z.subjectsOf(resource).push({ id, type, props: [[nameTerm, name.trim()]] });
    const off = hidden();
    off.delete(resource);
    setHidden(off);
    render();
    location.hash = `#${sid(id)}`;
    // Continue typing in the new entry: Enter adds a line.
    setTimeout(() => document.querySelector(`#${sid(id)} .zett-value`)?.focus(), 50);
  });

  // The path followed through the data. Following a link adds the entry to
  // the trail; going back to an entry on it (a crumb, or Back) drops what
  // came after; choosing from the list starts a new one. It shows above the
  // resource's name, as breadcrumbs, the entry in view last.
  let trail = [];
  let following = false;
  const followTo = id => { following = true; location.hash = `#${sid(id)}`; };
  function walk() {
    const anchor = document.getElementById(location.hash.slice(1));
    if (!anchor?.matches('.zett-entry')) {
      if (anchor?.matches('.zett-sheet')) trail = [];
      return renderTrail();
    }
    const at = trail.indexOf(anchor.id);
    if (at >= 0) trail = trail.slice(0, at + 1);
    else trail = following ? [...trail, anchor.id] : [anchor.id];
    following = false;
    // Back to the list goes to the row of the entry in view.
    for (const back of anchor.closest('.zett-sheet').querySelectorAll('[data-zett-back]')) back.href = `#row-${anchor.id}`;
    renderTrail();
  }
  function renderTrail() {
    for (const place of document.querySelectorAll('[data-zett-trail]')) {
      const sheet = place.closest('.zett-sheet');
      const here = trail.length > 1 && sheet.querySelector(`#${CSS.escape(trail.at(-1))}`);
      const context = `<p class="solid-context">Linked data${place.dataset.locked === 'true' ? ' · read only' : ''}</p>`;
      if (!here) { if (!place.querySelector('.solid-context')) place.innerHTML = context; continue; }
      place.innerHTML = `<nav class="solid-breadcrumbs" aria-label="Path through the data"><ol>${trail.map(id => {
        const entryEl = document.getElementById(id);
        const name = esc(entryEl?.getAttribute('aria-label') || id);
        const file = esc(Z.fileName(entryEl?.closest('.zett-sheet')?.dataset.resource || ''));
        return id === trail.at(-1)
          ? `<li><a class="solid-crumb" aria-current="location" title="${file}">${name}</a></li>`
          : `<li><a class="solid-crumb" href="#${id}" title="In ${file}">${name}</a></li>`;
      }).join('')}</ol></nav>`;
      SolidWorkbenchDesign.init(place);
    }
  }
  addEventListener('hashchange', walk);
  document.addEventListener('click', event => {
    const followLink = event.target.closest('.zett-follow');
    if (followLink && event.button === 0 && !event.ctrlKey && !event.metaKey) following = true;
  }, true);

  document.addEventListener('click', event => {
    const target = event.target;
    const save = target.closest('[data-zett-save]');
    if (save) return saved(save.closest('.zett-sheet'));
    const drop = target.closest('[data-zett-drop]');
    if (drop) {
      setResources(resources().filter(each => each !== drop.dataset.zettDrop));
      render();
      SolidWorkbenchDesign.notify('The resource itself is unchanged.', { title: `${Z.fileName(drop.dataset.zettDrop)} removed from ${collection().label}` });
      return;
    }
    const copy = target.closest('[data-zett-copy]');
    if (copy) {
      navigator.clipboard.writeText(copy.dataset.zettCopy).then(() => SolidWorkbenchDesign.notify(copy.dataset.zettCopy, { title: 'Address copied' }), () => {});
      return;
    }
    const remove = target.closest('[data-zett-delete]');
    if (remove) return removeSubject(remove.dataset.zettDelete);
    const move = target.closest('[data-zett-move]');
    if (move) return chooseMove(move.dataset.zettMove);
  });
  // A property by its name or its prefixed term.
  const termOf = text => Object.keys(Z.TERMS).find(term => term === text || Z.TERMS[term] === text.toLowerCase()) || (/^[a-z]+:[A-Za-z-]+$/.test(text) ? text : null);
  document.body.insertAdjacentHTML('beforeend', `<datalist id="zett-types">${Object.values(Z.TYPES).map(type => `<option value="${esc(type.label)}">`).join('')}</datalist>`);
  document.querySelector('[data-zett-terms]').innerHTML = Object.entries(Z.TERMS).map(([term, label]) => `<option value="${term}">${esc(label)}</option>`).join('');

  // Typing in a sheet, as in text. Enter in a value adds a line below and
  // moves to its property; Enter in a property moves to its value. Up and
  // down move between lines in the same column, also from one entry into the
  // next: the first line of an entry is below the last line of the one before.
  // Backspace in an empty line removes it. Ctrl+Enter follows a link. (The
  // example shows the editing; it does not write the changes back.)
  const lines = sheet => [...sheet.querySelectorAll('.zett-line')];
  function changed(sheet) {
    const status = sheet.querySelector('[data-zett-status]');
    if (!sheet.querySelector('[data-zett-save]')) return;
    status.textContent = 'changed, not saved yet';
    sheet.querySelector('[data-zett-save]').disabled = false;
  }
  function saved(sheet) {
    sheet.querySelector('[data-zett-status]').textContent = 'all saved';
    sheet.querySelector('[data-zett-save]').disabled = true;
    SolidWorkbenchDesign.notify(`Saved to ${Z.fileName(sheet.dataset.resource)}.`, { title: 'Saved' });
  }
  document.addEventListener('input', event => {
    const sheet = event.target.closest('.zett-sheet');
    if (sheet && event.target.matches('input')) changed(sheet);
  });
  document.addEventListener('keydown', event => {
    const input = event.target;
    const sheet = input.closest?.('.zett-sheet');
    if (!sheet || !input.matches('.zett-prop, .zett-value') || event.isComposing) return;
    const line = input.closest('.zett-line');
    const column = input.matches('.zett-prop') ? '.zett-prop' : '.zett-value';
    if ((event.ctrlKey || event.metaKey) && (event.key === 's')) {
      event.preventDefault();
      if (!sheet.querySelector('[data-zett-save]')?.disabled) saved(sheet);
      return;
    }
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      if (input.dataset.link) { event.preventDefault(); followTo(input.dataset.link); }
      return;
    }
    if (event.key === 'Enter' && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      if (column === '.zett-prop') { line.querySelector('.zett-value').focus(); return; }
      if (input.readOnly) return;
      line.insertAdjacentHTML('afterend', `<div class="zett-line zett-line-new solid-record-line">
        <span class="zett-prop-cell"><input class="zett-prop solid-record-prop" value="" list="zett-terms" aria-label="Property" autocomplete="off" placeholder="property"></span>
        <input class="zett-value solid-record-value" value="" aria-label="Value" autocomplete="off">
      </div>`);
      line.nextElementSibling.querySelector('.zett-prop').focus();
      changed(sheet);
      return;
    }
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      const all = lines(sheet);
      const next = all[all.indexOf(line) + (event.key === 'ArrowUp' ? -1 : 1)];
      if (!next) return;
      event.preventDefault();
      const to = next.querySelector(column);
      to.focus();
      to.setSelectionRange?.(to.value.length, to.value.length);
      to.closest('.zett-entry').scrollIntoView({ block: 'nearest' });
      return;
    }
    if (event.key === 'Backspace' && !input.readOnly && [...line.querySelectorAll('input')].every(each => !each.value)) {
      event.preventDefault();
      const all = lines(sheet);
      const before = all[all.indexOf(line) - 1];
      line.remove();
      before?.querySelector('.zett-value').focus();
      changed(sheet);
    }
  });
  // A property typed as a name or a prefixed term shows its term as a hint.
  document.addEventListener('change', event => {
    if (!event.target.matches('.zett-sheet .zett-prop')) return;
    const term = termOf(event.target.value.trim());
    const cell = event.target.closest('.zett-prop-cell');
    cell.querySelector('.zett-term')?.remove();
    if (term) {
      event.target.value = Z.termLabel(term);
      event.target.dataset.term = term;
      cell.insertAdjacentHTML('beforeend', termHint(term));
    }
  });

  // Deleting keeps an undo placeholder in the list for a while.
  function removeSubject(id) {
    const found = Z.find(id);
    const item = items.querySelector(`[data-subject="${CSS.escape(id)}"]`);
    if (!found || !item) return;
    const settle = () => SolidWorkbenchDesign.removeWithUndo(item, { text: `${Z.nameOf(found.subject)} deleted` }).then(undone => {
      if (undone) return;
      const subjects = Z.subjectsOf(found.resource);
      subjects.splice(subjects.indexOf(found.subject), 1);
      document.getElementById(sid(id))?.remove();
    });
    if (location.hash === `#${sid(id)}`) {
      addEventListener('hashchange', settle, { once: true });
      location.hash = `#row-${sid(id)}`;
    } else {
      settle();
    }
  }

  // Moving to another resource leaves a forwarding note in the old one.
  const moveDialog = document.getElementById('zett-move');
  let moving = null;
  function chooseMove(id) {
    const found = Z.find(id);
    moving = found;
    document.querySelector('[data-zett-move-context]').textContent = Z.nameOf(found.subject);
    document.querySelector('[data-zett-move-list]').innerHTML = resources().filter(each => each !== found.resource && writable(each)).map(resource =>
      `<li><label class="solid-check-row"><input class="solid-choice-input" type="radio" name="zett-move-to" value="${esc(resource)}"><span class="solid-check-text">${esc(Z.fileName(resource))}<span class="solid-row-note solid-collection-text solid-accent-${colour.get(resource)}">${esc(where(resource))}</span></span></label></li>`).join('');
    moveDialog.showModal();
  }
  moveDialog.addEventListener('change', event => {
    if (!event.target.matches('[name="zett-move-to"]')) return;
    const to = event.target.value;
    const { resource: from, subject } = moving;
    SolidWorkbenchDesign.closeDialog(moveDialog);
    const fragment = subject.id.split('#').pop();
    let id = `${to}#${fragment}`;
    for (let n = 2; Z.find(id); n++) id = `${to}#${fragment}-${n}`;
    Z.subjectsOf(to).push({ ...subject, id });
    // The old place keeps a note of where it went.
    Object.assign(subject, { forwardedTo: id });
    const wasOpen = location.hash === `#${sid(subject.id)}`;
    render();
    if (wasOpen) location.hash = `#${sid(id)}`;
    SolidWorkbenchDesign.notify(`Moved to ${Z.fileName(to)}. A forwarding note stays in ${Z.fileName(from)}.`, { title: Z.nameOf(subject) });
  });

  // Remember the groups opened (not those a search opened for a while).
  items.addEventListener('toggle', event => {
    const group = event.target;
    if (!group.matches?.('details[data-group]') || group.hasAttribute('data-solid-search-opened')) return;
    const opened = new Set(read('zett-open-groups', []));
    if (group.open) opened.add(group.dataset.group); else opened.delete(group.dataset.group);
    localStorage.setItem('zett-open-groups', JSON.stringify([...opened]));
  }, true);

  // Collections: one to show.
  const collectionsDialog = document.getElementById('zett-collections');
  function renderCollections() {
    document.querySelector('[data-zett-collection-list]').innerHTML = Object.entries(Z.COLLECTIONS).map(([id, each]) =>
      `<li><label class="solid-check-row"><input class="solid-choice-input" type="radio" name="zett-collection" value="${id}"${id === collectionId ? ' checked' : ''}><span class="solid-check-text">${esc(each.label)}<span class="solid-row-note">${esc(each.address.replace(/^https:\/\//, ''))} · ${read(`zett-${id}-resources`, each.resources).length} resources</span></span></label></li>`).join('');
  }
  document.querySelector('[data-zett-collections-command]').addEventListener('click', renderCollections);
  collectionsDialog.addEventListener('change', event => {
    if (!event.target.matches('[name="zett-collection"]')) return;
    collectionId = event.target.value;
    localStorage.setItem('zett-collection', collectionId);
    SolidWorkbenchDesign.closeDialog(collectionsDialog);
    history.replaceState(null, '', location.pathname + location.search);
    render();
  });
  renderCollections();

  const scroller = document.querySelector('.solid-app-scroll');
  const header = document.querySelector('.solid-app-header');
  const collapse = () => {
    const most = -parseFloat(getComputedStyle(header).insetBlockStart) || 0;
    scroller.style.setProperty('--zett-collapsed', `${Math.min(scroller.scrollTop, most)}px`);
  };
  scroller.addEventListener('scroll', collapse, { passive: true });
  collapse();

  render();
  // Embedded for one file (a view in Notebook or Files): show just its sheet.
  // Not by changing the address: a fragment set inside a frame also scrolls
  // the page around it, such as the notebook, to the frame.
  if (single && params.has('embedded')) document.documentElement.classList.add('zett-just-sheet');
  walk();
  if (single && params.has('embedded')) document.querySelector('.solid-pane-end [data-zett-resources-command]').hidden = true;
})();
