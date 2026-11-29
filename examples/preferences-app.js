// Example page only: the Preferences app. Choices take effect at once and
// are kept here; a real app saves them on the device and syncs them to the
// preferences document in the pod (the sync mark under each title).
(() => {
  // Text size: the value beside the slider, and the sample under it.
  const size = document.querySelector('[data-text-size]');
  size?.addEventListener('input', () => {
    document.querySelector('[data-text-size-value]').value = size.value;
    document.querySelector('[data-text-sample]').style.setProperty('--preferences-scale', size.value / 100);
  });

  const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
  const esc = text => String(text).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  const current = () => localStorage.getItem('solid-guide-workspace') || 'studio';

  // People's address books per workspace. The People example reads the same
  // stored choices (contacts.js), with the same defaults.
  const BOOKS = {
    studio: { name: 'Studio address book', owner: 'yours' },
    clients: { name: 'Clients', owner: 'yours' },
    werkplaats: { name: 'Werkplaats West suppliers', owner: 'yours' },
    atelier: { name: 'Atelier Zuid team', owner: 'from Julia Hendriks', readOnly: true },
    family: { name: 'Family', owner: 'yours' }
  };
  const PEOPLE = {
    studio: { books: ['studio', 'clients', 'werkplaats', 'atelier'], saveTo: 'studio' },
    home: { books: ['family'], saveTo: 'family' }
  };
  const booksOf = ws => read(`people-${ws}-books`, PEOPLE[ws].books).filter(id => BOOKS[id]);
  const saveToOf = ws => localStorage.getItem(`people-${ws}-save-to`) || PEOPLE[ws].saveTo;
  const people = document.querySelector('[data-people-preferences]');
  function renderPeople() {
    const ws = people.querySelector('[data-scope-select]').value;
    const books = booksOf(ws);
    people.querySelector('[data-people-books]').innerHTML = Object.entries(BOOKS).map(([id, book]) =>
      `<li><label class="solid-check-row"><input class="solid-choice-input" type="checkbox" data-book="${id}"${books.includes(id) ? ' checked' : ''}><span class="solid-check-text">${esc(book.name)}<span class="solid-row-note">${esc([book.owner, book.readOnly && 'read only'].filter(Boolean).join(' · '))}</span></span></label></li>`).join('');
    const writable = books.filter(id => !BOOKS[id].readOnly);
    const saveTo = people.querySelector('[data-people-save-to]');
    saveTo.innerHTML = writable.map(id => `<option value="${id}"${id === saveToOf(ws) ? ' selected' : ''}>${esc(BOOKS[id].name)}</option>`).join('');
    saveTo.disabled = !writable.length;
    for (const link of document.querySelectorAll('[data-books-of]')) link.textContent = booksOf(link.dataset.booksOf).map(id => BOOKS[id].name).join(', ') || 'none yet';
  }
  people.addEventListener('change', event => {
    const ws = people.querySelector('[data-scope-select]').value;
    if (event.target.dataset.book) {
      const books = new Set(booksOf(ws));
      if (event.target.checked) books.add(event.target.dataset.book); else books.delete(event.target.dataset.book);
      localStorage.setItem(`people-${ws}-books`, JSON.stringify(Object.keys(BOOKS).filter(id => books.has(id))));
    } else if (event.target.matches('[data-people-save-to]')) {
      localStorage.setItem(`people-${ws}-save-to`, event.target.value);
    }
    renderPeople();
  });

  // Files: the storage linked to each workspace, and the files index
  // (files-data.js, shared with the Files example).
  const F = window.SolidFiles;
  const files = document.querySelector('[data-files-preferences]');
  function renderFiles() {
    const ws = files.querySelector('[data-scope-select]').value;
    const linked = F.linkedPods(ws);
    files.querySelector('[data-files-pods]').innerHTML = Object.entries(F.PODS).map(([id, pod]) =>
      `<li><label class="solid-check-row"><input class="solid-choice-input" type="checkbox" data-pod="${id}"${linked.includes(id) ? ' checked' : ''}><span class="solid-check-text">${esc(pod.label)}<span class="solid-row-note">${esc([pod.address.replace(/^https:\/\/|\/$/g, ''), pod.owner, pod.readOnly && 'read only'].filter(Boolean).join(' · '))}</span></span></label></li>`).join('');
    let all = 0, known = 0;
    F.eachFile((address, node) => { if (F.typeOf(node) === 'text/turtle') { all++; if (F.indexEntry(address)) known++; } });
    files.querySelector('[data-files-index]').textContent = `Kept in your personal storage, at sam.example/settings/files-index.ttl, with a copy in this browser. It knows what ${known} of ${all} linked data files hold.`;
    for (const link of document.querySelectorAll('[data-pods-of]')) link.textContent = F.linkedPods(link.dataset.podsOf).map(id => F.PODS[id].address.replace(/^https:\/\/|\/$/g, '')).join(', ') || 'none yet';
  }
  files.addEventListener('change', event => {
    if (event.target.dataset.pod) F.setLinked(event.target.dataset.pod, event.target.checked, files.querySelector('[data-scope-select]').value);
    renderFiles();
  });
  files.querySelector('[data-files-index-update]').addEventListener('click', () => {
    let n = 0;
    F.eachFile((address, node) => { if (F.typeOf(node) === 'text/turtle') { F.indexFile(address, node); n++; } });
    renderFiles();
    SolidWorkbenchDesign.notify(`${n} linked data files matched against the apps' shapes.`, { title: 'Index updated' });
  });

  // Sections for one workspace start at the one you're in; a link from a
  // workspace's page starts at that one.
  for (const select of document.querySelectorAll('[data-scope-select]')) select.value = current();
  document.addEventListener('click', event => {
    const link = event.target.closest('[data-scope-to]');
    if (!link) return;
    const select = document.querySelector(`${link.getAttribute('href')} [data-scope-select]`);
    select.value = link.dataset.scopeTo;
    select.dispatchEvent(new Event('change', { bubbles: true }));
  });
  renderPeople();
  renderFiles();

  // A workspace's background, shown by the Launcher. Your own picture asks
  // for the file.
  for (const radio of document.querySelectorAll('.preferences-bg-input')) {
    const ws = radio.name.slice('bg-'.length);
    const saved = localStorage.getItem(`launcher-${ws}-background`);
    if (saved) radio.checked = radio.value === saved;
    radio.addEventListener('change', () => {
      localStorage.setItem(`launcher-${ws}-background`, radio.value);
      radio.closest('.solid-detail').querySelector('[data-own-background]').hidden = radio.value !== 'own';
    });
  }

  // Changed in two places: the choice kept replaces the review.
  const review = document.querySelector('[data-opening-review]');
  review?.addEventListener('submit', event => {
    event.preventDefault();
    const kept = new FormData(review).get('opening');
    const detail = review.closest('.solid-detail');
    detail.querySelector('[data-opening-alert]').remove();
    const mark = detail.querySelector('[data-opening-mark]');
    mark.outerHTML = '<p class="solid-sync solid-sync-pending" role="status"><svg class="ds-icon ds-icon-feather solid-sync-icon" aria-hidden="true"><use href="/assets/feather-icons.svg#upload-cloud"></use></svg><span class="solid-sync-text">waiting to sync</span></p>';
    review.remove();
    const settled = detail.querySelector('[data-opening-settled]');
    settled.hidden = false;
    settled.querySelector(`input[value="${kept}"]`).checked = true;
    document.querySelector('#row-opening .solid-row-note').textContent = kept === 'tab' ? 'in a new tab' : 'in a new window';
  });

  // New workspace: not made in this example.
  document.querySelector('[data-new-workspace]')?.addEventListener('submit', event => {
    event.preventDefault();
    event.target.querySelector('button').disabled = true;
    event.target.insertAdjacentHTML('beforeend', '<p class="solid-hint" role="status">Not in this example yet.</p>');
  });

  // The appearance row says what is chosen.
  const note = document.querySelector('[data-appearance-note]');
  const showNote = () => {
    const mode = document.querySelector('input[data-mode-choice]:checked')?.value;
    const accent = document.querySelector('[data-accent-picker] input[type=radio]:checked');
    const label = accent?.dataset.accent || 'your colour';
    note.textContent = `${{ system: 'same as this device', light: 'light', dark: 'dark' }[mode] || 'same as this device'} · ${label}`;
  };
  document.addEventListener('change', showNote);
  showNote();
})();
