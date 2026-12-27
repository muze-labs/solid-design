// Example page only: Contacts with several address books (collections) in one
// list. A real app reads the registered address books from the pod's type
// index and the workspace's set from its preferences; here they are fixed.
//
// - The studio workspace has a default set of address books, a People
//   preference. The filter shows or hides each of them and is remembered.
// - Address books of other workspaces, and files opened by address, can be
//   shown too, until People closes (this tab's session).
// - A contact is one row even when several address books list it: the same
//   contact URI, or entries with the same WebID. The rows here are written
//   that way already; each entry stays in its own address book.
// The design system's filter script does the showing and hiding: it follows
// the checkboxes with data-solid-collection. This script keeps them in step
// with the stored choices and names the address books on each contact.
(() => {
  // The current workspace, chosen in the corner menu (account.js). Each has
  // its own address books, filter and place for new contacts.
  let WORKSPACE = localStorage.getItem('solid-guide-workspace') || 'studio';
  const DEFAULTS = {
    // Clients is new and still empty; it starts hidden.
    studio: { books: ['studio', 'clients', 'werkplaats', 'atelier'], hidden: ['clients'], saveTo: 'studio' },
    home: { books: ['family'], hidden: [], saveTo: 'family' }
  };
  const workspaceName = () => document.querySelector(`button[data-workspace="${WORKSPACE}"]`)?.textContent.trim() || WORKSPACE;
  const BOOKS = {
    studio: { name: 'Studio address book', colour: 'teal', owner: 'yours', home: 'studio', file: 'https://studio.example/Contacts/studio.ttl' },
    clients: { name: 'Clients', colour: 'emerald', owner: 'yours', home: 'studio', file: 'https://studio.example/Contacts/clients.ttl' },
    werkplaats: { name: 'Werkplaats West suppliers', colour: 'amber', owner: 'yours', home: 'studio', file: 'https://studio.example/Contacts/werkplaats.ttl' },
    atelier: { name: 'Atelier Zuid team', colour: 'violet', owner: 'from Julia Hendriks', readOnly: true, home: 'studio', file: 'https://atelier-zuid.example/Team/contacts.ttl' },
    family: { name: 'Family', colour: 'magenta', owner: 'yours', home: 'home', file: 'https://sam.example/Contacts/family.ttl' },
    // Not registered: known only once opened by its address.
    conference: { name: 'Conference attendees', colour: 'crimson', owner: 'from events.example', readOnly: true, shared: true }
  };
  const ORDER = Object.keys(BOOKS);
  const list = document.getElementById('people');
  const refilter = () => list.dispatchEvent(new Event('solid-filter'));

  // Address books are coloured like lines on a metro map. The accent stays
  // for links and the current item, so no address book takes the accent or
  // a colour close to it: it moves to the next free colour instead.
  const PALETTE = ['teal', 'amber', 'violet', 'magenta', 'crimson', 'emerald', 'orange', 'indigo',
    'olive', 'pink', 'brown', 'cobalt', 'lime', 'cyan', 'red', 'green', 'steel', 'mauve', 'yellow', 'taupe'];
  for (const book of Object.values(BOOKS)) book.preferred = book.colour;
  function rgbOf(name) {
    const probe = document.createElement('span');
    if (name) probe.className = `solid-accent-${name}`;
    probe.style.cssText = 'position:absolute;inline-size:0;block-size:0;background:var(--solid-accent)';
    document.body.append(probe);
    const channels = getComputedStyle(probe).backgroundColor.match(/[\d.]+/g);
    probe.remove();
    return channels?.length >= 3 ? channels.slice(0, 3).map(Number) : null;
  }
  function hsl([r, g, b]) {
    [r, g, b] = [r / 255, g / 255, b / 255];
    const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    const l = (max + min) / 2;
    const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
    const h = d === 0 ? 0 : max === r ? 60 * (((g - b) / d) % 6) : max === g ? 60 * ((b - r) / d + 2) : 60 * ((r - g) / d + 4);
    return { h: (h + 360) % 360, s, l };
  }
  function closeTo(a, b) {
    const [x, y] = [hsl(a), hsl(b)];
    if (x.s < 0.25 || y.s < 0.25) return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 60;
    const dh = Math.abs(x.h - y.h);
    return Math.min(dh, 360 - dh) < 30;
  }
  // Firefox can return empty computed colours in a hidden iframe. Keep
  // the existing book colours and retry when the frame gets a layout.
  const whenVisible = new ResizeObserver(refreshColours);
  function assignColours() {
    const accent = rgbOf('');
    if (!accent) {
      whenVisible.observe(document.body);
      return;
    }
    whenVisible.disconnect();
    const free = name => {
      const colour = rgbOf(name);
      return colour && !closeTo(colour, accent);
    };
    // Each keeps its own colour where it can; only those near the accent move.
    const books = ORDER.map(id => BOOKS[id]);
    const used = new Set(books.map(book => book.preferred));
    for (const book of books) {
      if (free(book.preferred)) { book.colour = book.preferred; continue; }
      book.colour = PALETTE.find(name => !used.has(name) && free(name)) || book.preferred;
      used.add(book.colour);
    }
  }
  assignColours();

  const read = (storage, key, fallback) => {
    try { return JSON.parse(storage.getItem(key)) ?? fallback; } catch { return fallback; }
  };
  const state = {
    registered: new Set(read(localStorage, 'people-registered', [])),
    session: new Set(read(sessionStorage, 'people-session-books', [])),
    opened: new Set(read(sessionStorage, 'people-opened', []))
  };
  function loadWorkspace() {
    const defaults = DEFAULTS[WORKSPACE] || { books: [], hidden: [], saveTo: '' };
    state.workspace = new Set(read(localStorage, `people-${WORKSPACE}-books`, defaults.books));
    state.hidden = new Set(read(localStorage, `people-${WORKSPACE}-hidden`, defaults.hidden));
    state.saveTo = localStorage.getItem(`people-${WORKSPACE}-save-to`) || defaults.saveTo;
  }
  loadWorkspace();
  function save() {
    if (only) return;
    localStorage.setItem(`people-${WORKSPACE}-books`, JSON.stringify([...state.workspace]));
    localStorage.setItem(`people-${WORKSPACE}-hidden`, JSON.stringify([...state.hidden]));
    localStorage.setItem('people-registered', JSON.stringify([...state.registered]));
    localStorage.setItem(`people-${WORKSPACE}-save-to`, state.saveTo);
    sessionStorage.setItem('people-session-books', JSON.stringify([...state.session]));
    sessionStorage.setItem('people-opened', JSON.stringify([...state.opened]));
  }

  const known = id => !BOOKS[id].shared || state.workspace.has(id) || state.registered.has(id) || state.opened.has(id);
  const groupOf = id => state.workspace.has(id) ? 'workspace'
    : (!BOOKS[id].shared || state.registered.has(id)) ? 'other' : 'opened';
  // Shown inside Files for one address book (?book=family): only that one,
  // and nothing is remembered.
  const only = BOOKS[new URLSearchParams(location.search).get('book')] ? new URLSearchParams(location.search).get('book') : null;
  const shown = id => only ? id === only : known(id) && (state.workspace.has(id) ? !state.hidden.has(id) : state.session.has(id));
  const writable = id => !BOOKS[id].readOnly;
  const entriesIn = id => list.querySelectorAll(`li[data-solid-in~="${id}"]`).length;
  const people = n => `${n} ${n === 1 ? 'person' : 'people'}`;
  const escape = text => text.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  const coloured = id => `solid-collection-text solid-accent-${BOOKS[id].colour}`;
  const named = id => `<span class="${coloured(id)}">${escape(BOOKS[id].name)}</span>`;

  function checkRow(id, input, note) {
    return `<li><label class="solid-check-row">${input}<span class="solid-check-text">${escape(BOOKS[id].name)}<span class="solid-row-note ${coloured(id)}">${escape(note)}</span></span></label></li>`;
  }

  // The filter page: this workspace's address books, then the others, then
  // files opened just now.
  function renderBooks() {
    for (const group of ['workspace', 'other', 'opened']) {
      const ids = ORDER.filter(id => known(id) && groupOf(id) === group);
      const ul = document.querySelector(`[data-books="${group}"]`);
      ul.innerHTML = ids.map(id => {
        const book = BOOKS[id];
        const note = [book.owner, book.readOnly && 'read only',
          group === 'other' && (book.home && book.home !== WORKSPACE ? `${book.home} workspace` : 'in no other workspace'),
          people(entriesIn(id))].filter(Boolean).join(' · ');
        return checkRow(id, `<input class="solid-choice-input" type="checkbox" data-solid-collection="${id}" data-solid-accent="${BOOKS[id].colour}" aria-controls="people"${shown(id) ? ' checked' : ''}>`, note);
      }).join('');
      const fieldset = document.querySelector(`[data-books-group="${group}"]`);
      if (fieldset) fieldset.hidden = ids.length === 0;
    }
    // Preferences: which known address books belong to this workspace.
    const workspaceBooks = document.querySelector('[data-workspace-books]');
    if (workspaceBooks) workspaceBooks.innerHTML = ORDER.filter(known).map(id =>
      checkRow(id, `<input class="solid-choice-input" type="checkbox" data-workspace-book="${id}"${state.workspace.has(id) ? ' checked' : ''}>`,
        [BOOKS[id].owner, BOOKS[id].readOnly && 'read only'].filter(Boolean).join(' · '))
    ).join('');
  }

  // Where new contacts go: an address book you can change. The preference
  // offers this workspace's; a new contact also those shown just now.
  function renderSaveTo() {
    const fill = (select, ids) => {
      const value = ids.includes(state.saveTo) ? state.saveTo : ids[0];
      select.innerHTML = ids.map(id => `<option value="${id}"${id === value ? ' selected' : ''}>${escape(BOOKS[id].name)}</option>`).join('');
      select.disabled = ids.length === 0;
    };
    const saveToDefault = document.querySelector('[data-save-to-default]');
    if (saveToDefault) fill(saveToDefault, ORDER.filter(id => known(id) && writable(id) && state.workspace.has(id)));
    const choices = ORDER.filter(id => writable(id) && shown(id));
    fill(document.querySelector('[data-save-to]'), choices);
    for (const button of document.querySelectorAll('[commandfor="new-contact"]')) button.disabled = choices.length === 0;
  }

  // The header names the one address book shown, or how many there are.
  // When those hold no one, the empty list says which they are and where a
  // new contact would go.
  function renderContext() {
    const ids = ORDER.filter(shown);
    document.querySelector('[data-collection-context]').textContent = ids.length === 1 ? BOOKS[ids[0]].name
      : `${workspaceName()} · ${ids.length ? `${ids.length} address books` : 'no address books'}`;
    const names = ids.map(id => BOOKS[id].name);
    const listed = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0] || '';
    const into = ORDER.filter(id => shown(id) && writable(id));
    const empty = document.querySelector('[data-solid-none]');
    empty.querySelector('.solid-empty-text').textContent = `${listed} ${names.length > 1 ? 'have' : 'has'} no people yet.${into.length && names.length > 1 ? ` New contacts go to ${BOOKS[into.includes(state.saveTo) ? state.saveTo : into[0]].name}.` : ''}`;
    empty.querySelector('[commandfor="new-contact"]').hidden = !into.length;
  }

  // Each contact names the shown address books it is in.
  function renderDetail(article) {
    const item = document.getElementById(`row-${article.id}`)?.closest('li');
    const box = article.querySelector('[data-origins]');
    if (!item || !box) return;
    const ids = item.dataset.solidIn.split(/\s+/).filter(shown);
    const combine = article.dataset.combine || '';
    const notes = [];
    if (ids.length > 1 && combine === 'uri') notes.push('The same contact, listed in each address book.');
    if (ids.length > 1 && combine.startsWith('webid:')) notes.push(`Shown as one person: these entries share the WebID ${escape(combine.slice(6))}.`);
    const mine = ids.filter(writable);
    if (ids.length && !mine.length) notes.push('Shared with you to read. You cannot change or delete it.');
    else if (mine.length && mine.length < ids.length) notes.push(`Delete removes it from ${mine.map(id => BOOKS[id].name).join(' and ')} only.`);
    const html = ids.length ? `<dl class="solid-properties"><div class="solid-property"><dt>${ids.length > 1 ? 'Address books' : 'Address book'}</dt><dd>${ids.map(named).join('<br>')}${notes.map(note => `<p class="solid-caption">${note}</p>`).join('')}</dd></div></dl>` : '';
    box.innerHTML = html;
    const remove = article.querySelector('[data-contact-delete]');
    if (remove) remove.disabled = !mine.length;
    const change = article.querySelector('[data-contact-edit]');
    if (change) {
      change.disabled = !mine.length;
      change.title = mine.length ? '' : 'Shared with you to read';
    }
    // Lines from one address book: hidden while it is not shown. Where the
    // card combines several, each value and action names its address book,
    // in its colour; a line without one comes from the first.
    for (const part of article.querySelectorAll('li[data-in], .solid-property[data-in]')) {
      part.hidden = !part.dataset.in.split(/\s+/).some(shown);
    }
    for (const source of article.querySelectorAll('[data-source]')) source.remove();
    if (ids.length > 1) {
      const first = item.dataset.solidIn.split(/\s+/)[0];
      for (const value of article.querySelectorAll('.solid-action-rows > li > .solid-row, .contact-section .solid-property > dd')) {
        const book = value.closest('[data-in]')?.dataset.in || first;
        if (shown(book)) value.insertAdjacentHTML('beforeend', `<span class="solid-collection-source ${coloured(book)}" data-source>${escape(BOOKS[book].name)}</span>`);
      }
    }
  }

  function update() {
    renderContext();
    renderSaveTo();
    for (const article of list.parentElement.querySelectorAll('.solid-detail')) renderDetail(article);
  }

  // Changes on the filter page and in preferences take effect at once.
  document.addEventListener('change', event => {
    const box = event.target;
    if (box.matches('[data-solid-collection][aria-controls="people"]')) {
      const id = box.dataset.solidCollection;
      const set = state.workspace.has(id) ? state.hidden : state.session;
      if (state.workspace.has(id) === box.checked) set.delete(id); else set.add(id);
      save();
      update();
    } else if (box.matches('[data-workspace-book]')) {
      const id = box.dataset.workspaceBook;
      if (box.checked) {
        state.workspace.add(id);
        state.hidden.delete(id);
        state.session.delete(id);
        if (BOOKS[id].shared) state.registered.add(id);
      } else {
        state.workspace.delete(id);
      }
      save();
      renderBooks();
      refilter();
      update();
    } else if (box.matches('[data-save-to-default]')) {
      state.saveTo = box.value;
      save();
      renderSaveTo();
    }
  });

  // Opening a file by its address, typed or chosen with the file picker. Your
  // own address books are found by their file; any other address finds, in
  // this mock, a conference list someone shared.
  const openDialog = document.getElementById('open-book');
  const urlField = document.getElementById('open-url');
  document.querySelector('[data-browse-books]').addEventListener('click', async () => {
    // Start in the Contacts folder of the storage this workspace uses.
    const pod = SolidFiles.PODS[SolidFiles.currentPod()].address;
    const address = await SolidFiles.pick({ mode: 'open', accept: 'people', acceptLabel: 'an address book', start: SolidFiles.find(pod + 'Contacts/') ? pod + 'Contacts/' : pod });
    if (address) urlField.value = address;
    urlField.focus();
  });
  openDialog.addEventListener('close', () => {
    const form = document.getElementById('open-form');
    if (openDialog.returnValue !== 'open') return form.reset();
    const url = urlField.value.trim();
    const id = ORDER.find(each => BOOKS[each].file === url) || 'conference';
    const keep = form.elements.keep.checked;
    form.reset();
    if (shown(id)) {
      SolidWorkbenchDesign.notify(`${BOOKS[id].name} is already shown.`);
      return;
    }
    if (BOOKS[id].shared) state.opened.add(id);
    if (keep || state.workspace.has(id)) {
      state.workspace.add(id);
      if (BOOKS[id].shared) state.registered.add(id);
      state.hidden.delete(id);
    } else {
      state.session.add(id);
    }
    save();
    renderBooks();
    refilter();
    update();
    SolidWorkbenchDesign.notify(`${people(entriesIn(id))}${keep ? `, added to the ${workspaceName()} workspace` : ''}.`, { title: `${BOOKS[id].name} opened` });
  });

  // A new contact goes into the chosen address book: a person, or an
  // organisation. A person's organisation is a link to its record; a name
  // no record has yet adds one, in the same address book.
  const C = window.SolidContacts;
  const Cards = window.SolidContactCards;
  const newDialog = document.getElementById('new-contact');
  const newForm = document.getElementById('new-form');
  let added = 0;
  const organisations = () => C.CONTACTS.filter(contact => contact.type === 'organisation');
  function fillOrganisations() {
    newForm.querySelector('[data-organisations]').innerHTML = organisations().map(each => `<option value="${escape(each.name)}"></option>`).join('');
  }
  function showKind() {
    const kind = newForm.elements.kind.value;
    for (const part of newForm.querySelectorAll('[data-new-for]')) {
      part.hidden = part.dataset.newFor !== kind;
      for (const field of part.querySelectorAll('input')) field.disabled = part.hidden;
    }
  }
  newForm.addEventListener('change', event => { if (event.target.name === 'kind') showKind(); });
  newForm.elements.org.addEventListener('input', () => {
    const name = newForm.elements.org.value.trim();
    const known = organisations().find(each => each.name.toLowerCase() === name.toLowerCase());
    newForm.querySelector('[data-org-hint]').textContent = !name ? 'Links to its record; a new name adds one.'
      : known ? `Links to ${known.name}.` : `Adds ${name} as a new organisation.`;
  });
  newDialog.addEventListener('toggle', () => { if (newDialog.open) { fillOrganisations(); showKind(); } });

  function insert(contact) {
    C.CONTACTS.push(contact);
    C.byId[contact.id] = contact;
    insertRow(contact);
    list.parentElement.insertAdjacentHTML('beforeend', Cards.card(contact));
    SolidWorkbenchDesign.init(document.getElementById(contact.id));
  }
  // A contact's row, in its group and in order.
  function insertRow(contact) {
    const letter = Cards.letterOf(contact.name);
    const groupId = Cards.groupId(letter);
    let group = list.querySelector(`[aria-labelledby="${groupId}"]`);
    if (!group) {
      const groups = [...list.querySelectorAll('[data-solid-group]')];
      // # comes first, then the initials in order.
      const after = groupId === 'group-other' ? groups[0]
        : groups.find(each => each.getAttribute('aria-labelledby') !== 'group-other' && each.getAttribute('aria-labelledby') > groupId);
      (after || list.querySelector('.solid-zoom-list')).insertAdjacentHTML(after ? 'beforebegin' : 'beforeend', Cards.groupHTML(letter, ''));
      group = list.querySelector(`[aria-labelledby="${groupId}"]`);
    }
    const rows = group.querySelector('.solid-list');
    const before = [...rows.children].find(each => each.querySelector('.solid-row').dataset.name.localeCompare(contact.name) > 0);
    (before || rows.appendChild(document.createElement('template'))).insertAdjacentHTML('beforebegin', Cards.row(contact));
    rows.querySelector(':scope > template')?.remove();
  }
  // A changed contact: its row moves to its place, and stays the current one.
  function redrawRow(contact) {
    const row = document.getElementById(`row-${contact.id}`);
    const current = row?.getAttribute('aria-current');
    const group = row?.closest('[data-solid-group]');
    row?.closest('li').remove();
    if (group && !group.querySelector('li')) group.remove();
    insertRow(contact);
    if (current) document.getElementById(`row-${contact.id}`)?.setAttribute('aria-current', current);
    refilter();
  }
  // A card drawn again in the same element, so it stays the open one: as a
  // card, or as given (the editor's form).
  function drawCard(contact, html = Cards.card(contact)) {
    const article = document.getElementById(contact.id);
    const fresh = document.createElement('template');
    fresh.innerHTML = html;
    const made = fresh.content.firstElementChild;
    article.replaceChildren(...(made.matches('article') ? made.childNodes : fresh.content.childNodes));
    SolidWorkbenchDesign.init(article);
    window.SolidEmbeds?.watch(article);
    update();
  }

  newDialog.addEventListener('close', () => {
    if (newDialog.returnValue !== 'save') return newForm.reset();
    const book = newForm.elements.book.value;
    const kind = newForm.elements.kind.value;
    const notes = [];
    let contact;
    if (kind === 'organisation') {
      contact = { id: `new-${++added}`, type: 'organisation', name: newForm.elements.name.value.trim(), kind: newForm.elements.orgKind.value.trim(), in: [book] };
    } else {
      const orgName = newForm.elements.org.value.trim();
      let organisation = orgName && organisations().find(each => each.name.toLowerCase() === orgName.toLowerCase());
      if (orgName && !organisation) {
        organisation = { id: `new-${++added}`, type: 'organisation', name: orgName, in: [book] };
        insert(organisation);
        notes.push(`${orgName} added as an organisation.`);
      }
      const name = [newForm.elements.first.value, newForm.elements.last.value].map(part => part.trim()).filter(Boolean).join(' ');
      contact = { id: `new-${++added}`, type: 'person', name, role: newForm.elements.role.value.trim(), organisation: organisation?.id || null, in: [book] };
    }
    newForm.reset();
    insert(contact);
    renderBooks();
    refilter();
    update();
    location.hash = `#${contact.id}`;
    SolidWorkbenchDesign.notify(`Saved to ${BOOKS[book].name}. ${notes.join(' ')}`.trim(), { title: contact.name });
  });

  // Deleting removes the contact's entries from the shown address books you
  // can change. Where nothing shown is left, the row keeps an undo
  // placeholder for a while; entries in other address books stay there.
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-contact-delete]');
    if (!button) return;
    const id = button.dataset.contactDelete;
    const row = document.getElementById(`row-${id}`);
    const item = row.closest('li');
    const name = row.dataset.name;
    const ids = item.dataset.solidIn.split(/\s+/);
    const removed = ids.filter(each => shown(each) && writable(each));
    const kept = ids.filter(each => !removed.includes(each));
    const names = removed.map(each => BOOKS[each].name).join(' and ');
    const keep = () => {
      item.dataset.solidIn = kept.join(' ');
      refilter();
      renderBooks();
      update();
    };
    if (kept.some(shown)) {
      keep();
      SolidWorkbenchDesign.notify(`Removed from ${names}.`, { title: name });
      return;
    }
    const parent = item.parentElement;
    const original = [...item.childNodes];
    addEventListener('hashchange', () => {
      const place = item.nextElementSibling;
      SolidWorkbenchDesign.removeWithUndo(item, { text: `${name} deleted` }).then(undone => {
        if (undone) return;
        if (!kept.length) {
          document.getElementById(id)?.remove();
          renderBooks();
          refilter();
          update();
          return;
        }
        // Still in an address book that is not shown: keep it there.
        parent.insertBefore(item, place?.isConnected ? place : null);
        item.replaceChildren(...original);
        keep();
      });
    }, { once: true });
    location.hash = `#row-${id}`;
  });

  // For the editor (contacts-edit.js).
  window.SolidPeople = { BOOKS, shown, writable, redrawRow, drawCard, organisations, insert };

  renderBooks();
  update();
  if (only) document.querySelector('.solid-command[commandfor="books-dialog"]').hidden = true;

  // Switching workspace switches context: its own address books and filter.
  // Address books shown only for now are left behind.
  document.addEventListener('solid-workspace', event => {
    state.session.clear();
    save();
    WORKSPACE = event.detail.id;
    loadWorkspace();
    renderBooks();
    refilter();
    update();
  });

  // Choosing another accent, here or in another example page, can move an
  // address book to another colour.
  function refreshColours() {
    const before = ORDER.map(id => BOOKS[id].colour).join();
    assignColours();
    if (ORDER.map(id => BOOKS[id].colour).join() === before) return;
    renderBooks();
    refilter();
    update();
  }
  new MutationObserver(refreshColours).observe(document.documentElement, {
    attributes: true, attributeFilter: ['class']
  });
  // Your own row stays out of a search: it finds people in the books.
  document.getElementById('contact-search')?.addEventListener('input', event => {
    const me = document.querySelector('[data-contact-me]');
    if (me) me.hidden = Boolean(event.target.value.trim());
  });
})();
