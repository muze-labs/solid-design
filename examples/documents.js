// Example page only: Documents, reading a PDF with notes. The pages are
// HTML standing in for a rendered PDF and its text layer. Notes are kept in
// this page only; a real app keeps each note as a Web Annotation in its
// layer (My notes in your pod, Project review in a shared collection).
(() => {
  const main = document.querySelector('[data-documents-main]');
  const pagesBox = document.querySelector('[data-documents-pages]');
  const pages = [...pagesBox.querySelectorAll('.documents-page')];
  const status = document.querySelector('[data-page-status]');
  const notes = document.querySelector('[data-notes]');
  const esc = text => String(text).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  const icon = name => `<svg class="ds-icon ds-icon-feather solid-sync-icon" aria-hidden="true"><use data-solid-href="/assets/feather-icons.svg#${name}"></use></svg>`;
  const LAYERS = { private: 'My notes', shared: 'Project review' };
  const LAYER_CLASS = { private: 'solid-accent-teal', shared: 'solid-accent-amber' };
  const narrow = () => !matchMedia('(min-width: 40rem)').matches;

  // Where you are: the page most in view. Outline, thumbnails and the page
  // count follow it.
  let current = 1;
  const seen = new Map();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) seen.set(entry.target, entry.intersectionRatio);
    const best = [...seen].sort((a, b) => b[1] - a[1])[0];
    if (best && best[1] > 0) showCurrent(Number(best[0].dataset.page));
  }, { threshold: [0, 0.25, 0.5, 0.75, 1] });
  pages.forEach(page => observer.observe(page));
  function showCurrent(n) {
    current = n;
    // Two at a time: odd pages on the left.
    if (pagesBox.dataset.mode === 'spread' && n % 2 === 0) n -= 1;
    const last = pagesBox.dataset.mode === 'spread' ? Math.min(n + 1, pages.length) : n;
    status.textContent = last > n ? `pages ${n}–${last} of ${pages.length}` : `page ${n} of ${pages.length}`;
    for (const link of document.querySelectorAll('[data-outline] a, [data-thumb]')) {
      if (link.getAttribute('href') === `#page-${n}`) link.setAttribute('aria-current', 'true'); else link.removeAttribute('aria-current');
    }
  }
  function goTo(n, behavior = 'smooth') {
    pages[n - 1]?.scrollIntoView({ block: 'start', inline: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : behavior });
  }

  // Outline, thumbnails and bookmarks go to their page; on a phone the
  // panel closes so the page shows.
  document.addEventListener('click', event => {
    const link = event.target.closest('#documents-contents a[href^="#page-"]');
    if (!link) return;
    event.preventDefault();
    goTo(Number(link.getAttribute('href').slice('#page-'.length)));
    if (narrow()) link.closest('.solid-side').querySelector('[data-solid-side-close]').click();
  });

  // Reading modes and size keep your place: the page you were on stays.
  const read = (key, fallback) => localStorage.getItem(key) || fallback;
  function setView(kind, value, keepPlace = true) {
    const at = current;
    pagesBox.dataset[kind] = value;
    localStorage.setItem(`documents-${kind}`, value);
    for (const item of document.querySelectorAll(`[data-${kind}-choice]`)) item.setAttribute('aria-current', String(item.dataset[`${kind}Choice`] === value));
    if (!keepPlace) return;
    seen.clear();
    requestAnimationFrame(() => goTo(at, 'instant'));
  }
  setView('mode', read('documents-mode', 'continuous'), false);
  setView('zoom', read('documents-zoom', 'width'), false);
  document.addEventListener('click', event => {
    const choice = event.target.closest('[data-mode-choice], [data-zoom-choice]');
    if (!choice) return;
    choice.closest('.solid-menu').hidePopover();
    if (choice.dataset.modeChoice) setView('mode', choice.dataset.modeChoice); else setView('zoom', choice.dataset.zoomChoice);
  });
  // Arrow keys turn pages when one or two show at a time.
  pagesBox.addEventListener('keydown', event => {
    if (pagesBox.dataset.mode === 'continuous' || !['ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown'].includes(event.key)) return;
    event.preventDefault();
    const step = (pagesBox.dataset.mode === 'spread' ? 2 : 1) * (['ArrowLeft', 'PageUp'].includes(event.key) ? -1 : 1);
    goTo(Math.min(pages.length, Math.max(1, current + step)));
  });

  // Find: every match marked, the current one in the accent; pages with a
  // match are marked among the thumbnails.
  const findBar = document.getElementById('documents-find');
  const findToggle = document.querySelector('[data-find-toggle]');
  const input = findBar.querySelector('[data-find-input]');
  let hits = [];
  let at = 0;
  findToggle.addEventListener('click', () => {
    findBar.hidden = !findBar.hidden;
    findToggle.setAttribute('aria-expanded', String(!findBar.hidden));
    if (!findBar.hidden) input.focus(); else { clearHits(); findToggle.focus(); }
  });
  function clearHits() {
    for (const hit of pagesBox.querySelectorAll('.documents-hit')) hit.replaceWith(...hit.childNodes);
    pagesBox.normalize();
    for (const thumb of document.querySelectorAll('[data-thumb]')) thumb.removeAttribute('data-hit');
    hits = [];
  }
  function find() {
    clearHits();
    const term = input.value.trim().toLowerCase();
    const statusText = findBar.querySelector('[data-find-status]');
    if (term.length > 1) {
      const walker = document.createTreeWalker(pagesBox, NodeFilter.SHOW_TEXT);
      const texts = [];
      while (walker.nextNode()) texts.push(walker.currentNode);
      for (const text of texts) {
        let index = text.data.toLowerCase().indexOf(term);
        let node = text;
        while (index >= 0) {
          const match = node.splitText(index);
          node = match.splitText(term.length);
          const mark = document.createElement('mark');
          mark.className = 'documents-hit';
          match.replaceWith(mark);
          mark.append(match);
          hits.push(mark);
          index = node.data.toLowerCase().indexOf(term);
        }
      }
    }
    const onPages = [...new Set(hits.map(hit => Number(hit.closest('.documents-page').dataset.page)))];
    for (const n of onPages) document.querySelector(`[data-thumb="${n}"]`)?.setAttribute('data-hit', '');
    statusText.textContent = !term ? '' : hits.length ? `${hits.length} found, on ${onPages.length === 1 ? 'page' : 'pages'} ${onPages.join(', ')}` : 'not found';
    for (const step of findBar.querySelectorAll('[data-find-step]')) step.disabled = hits.length < 2;
    at = 0;
    showHit();
  }
  function showHit() {
    hits.forEach((hit, i) => hit.classList.toggle('documents-hit-current', i === at));
    hits[at]?.scrollIntoView({ block: 'center', inline: 'center' });
  }
  input.addEventListener('input', find);
  input.addEventListener('keydown', event => {
    if (event.key === 'Enter' && hits.length) { at = (at + (event.shiftKey ? hits.length - 1 : 1)) % hits.length; showHit(); }
    if (event.key === 'Escape') findToggle.click();
  });
  for (const step of findBar.querySelectorAll('[data-find-step]')) {
    step.addEventListener('click', () => { at = (at + Number(step.dataset.findStep) + hits.length) % hits.length; showHit(); });
  }

  // Notes. Selecting text offers highlight and comment; a comment opens the
  // composer, which keeps its draft on the device while you type. Add puts
  // the note in its layer, which then syncs like any other change.
  const composer = document.querySelector('[data-composer]');
  const to = composer.querySelector('[data-composer-to]');
  const text = composer.querySelector('[data-composer-text]');
  let range = null;
  let counter = 10;
  const openNotes = () => {
    const toggle = document.querySelector('[aria-controls="documents-notes"][data-solid-side-toggle]');
    if (toggle.getAttribute('aria-expanded') !== 'true') toggle.click();
  };
  const pageOf = node => (node.nodeType === 1 ? node : node.parentElement).closest('.documents-page')?.dataset.page;
  function selectionRange() {
    const selection = getSelection();
    if (!selection.rangeCount || selection.isCollapsed) return null;
    const r = selection.getRangeAt(0);
    return pagesBox.contains(r.commonAncestorContainer) ? r.cloneRange() : null;
  }
  function wrap(r, layer, id) {
    const mark = document.createElement('mark');
    mark.className = `documents-mark documents-layer-${layer}`;
    mark.dataset.note = id;
    try { r.surroundContents(mark); } catch { mark.append(r.extractContents()); r.insertNode(mark); }
    getSelection().removeAllRanges();
    document.getElementById('documents-selection').hidePopover();
  }
  function card({ id, layer, page, quote, body }) {
    return `<li><article class="documents-note" id="note-${id}" data-note-card="${id}" data-layer="${layer}" tabindex="-1" aria-label="${body ? 'Note' : 'Highlight'} on ${page ? `page ${page}` : 'the document'}">
      <header class="documents-note-head">
        ${page ? `<a class="documents-note-anchor" href="#page-${page}" data-note-go="${id}">page ${page}</a>` : '<span class="documents-note-anchor">the document</span>'}
        <div class="solid-menu-scope">
          <button type="button" class="solid-row-action solid-menu-trigger" popovertarget="note-menu-${id}" aria-label="More for this note"><svg class="ds-icon ds-icon-feather solid-command-icon" aria-hidden="true"><use data-solid-href="/assets/feather-icons.svg#more-vertical"></use></svg></button>
          <div class="solid-menu" id="note-menu-${id}" popover><ul role="list">
            ${layer === 'private' ? `<li><button type="button" class="solid-menu-item" data-note-copy="${id}">copy to Project review…</button></li>` : ''}
            <li><button type="button" class="solid-menu-item" data-note-delete="${id}">delete</button></li>
          </ul></div>
        </div>
      </header>
      ${quote ? `<blockquote class="documents-quote">${esc(quote)}</blockquote>` : ''}
      ${body ? `<p class="documents-note-body">${esc(body)}</p>` : ''}
      <p class="documents-note-meta"><span class="solid-collection-text ${LAYER_CLASS[layer]}">${LAYERS[layer]}</span> · you · now · <span class="solid-sync solid-sync-pending solid-sync-busy" data-note-sync>${icon('upload-cloud')}<span class="solid-sync-text">syncing…</span></span></p>
      ${layer === 'shared' ? `<button type="button" class="solid-button documents-reply" data-note-reply="${id}">Reply</button>` : ''}
    </article></li>`;
  }
  // In document order: by page, notes on the whole document first.
  function addCard(note) {
    const after = [...notes.querySelectorAll(':scope > li')].find(li => {
      const page = Number(li.querySelector('[data-note-go]')?.getAttribute('href').slice('#page-'.length) || 0);
      return page > (note.page || 0);
    });
    if (after) after.insertAdjacentHTML('beforebegin', card(note)); else notes.insertAdjacentHTML('beforeend', card(note));
    const article = document.getElementById(`note-${note.id}`);
    SolidWorkbenchDesign.init(article);
    // The layer takes it: saved to the pod, or for a shared layer, to the
    // collection everyone in it reads.
    setTimeout(() => {
      const mark = article.querySelector('[data-note-sync]');
      mark.className = 'solid-sync solid-sync-synced';
      mark.querySelector('use').setAttribute('data-solid-href', '/assets/feather-icons.svg#check');
      mark.querySelector('.solid-sync-text').textContent = note.layer === 'private' ? 'saved to your pod' : 'saved to Project review';
    }, 1200);
    return article;
  }
  document.querySelector('[data-selection-highlight]').addEventListener('click', () => {
    const r = selectionRange();
    if (!r) return;
    const id = `n${counter++}`;
    const quote = r.toString();
    const page = pageOf(r.startContainer);
    wrap(r, to.value, id);
    openNotes();
    addCard({ id, layer: to.value, page, quote }).scrollIntoView({ block: 'nearest' });
  });
  function openComposer(r) {
    range = r;
    composer.hidden = false;
    composer.querySelector('[data-composer-anchor]').textContent = r ? `page ${pageOf(r.startContainer)}` : 'the document';
    const quote = composer.querySelector('[data-composer-quote]');
    quote.textContent = r ? r.toString() : '';
    quote.hidden = !r;
    openNotes();
    text.focus();
  }
  document.querySelector('[data-selection-comment]').addEventListener('click', () => {
    const r = selectionRange();
    if (r) openComposer(r);
  });
  document.querySelector('[data-comment-document]').addEventListener('click', event => {
    event.target.closest('.solid-menu').hidePopover();
    openComposer(null);
  });
  const hint = composer.querySelector('[data-composer-hint]');
  to.addEventListener('change', () => {
    hint.textContent = to.value === 'private' ? 'Only you can read it.' : 'Ada de Vries, Julia Hendriks, Bram Visser and Mo Yilmaz can read it, and you.';
  });
  text.addEventListener('input', () => { composer.querySelector('[data-composer-draft]').hidden = !text.value; });
  function closeComposer() {
    composer.hidden = true;
    text.value = '';
    composer.querySelector('[data-composer-draft]').hidden = true;
    range = null;
  }
  composer.querySelector('[data-composer-cancel]').addEventListener('click', closeComposer);
  composer.addEventListener('submit', event => {
    event.preventDefault();
    if (!text.value.trim()) { text.focus(); return; }
    const id = `n${counter++}`;
    const note = { id, layer: to.value, page: range && pageOf(range.startContainer), quote: range?.toString(), body: text.value.trim() };
    if (range) wrap(range, to.value, id);
    closeComposer();
    addCard(note).focus();
  });

  // A mark leads to its note, and a note to its mark.
  pagesBox.addEventListener('click', event => {
    const mark = event.target.closest('[data-note]');
    if (!mark || getComputedStyle(mark).cursor !== 'pointer') return;
    openNotes();
    const article = document.getElementById(`note-${mark.dataset.note}`);
    article?.scrollIntoView({ block: 'nearest' });
    article?.focus();
    history.replaceState(null, '', `#note-${mark.dataset.note}`);
  });
  notes.addEventListener('click', event => {
    const go = event.target.closest('[data-note-go]');
    if (go) {
      event.preventDefault();
      const mark = pagesBox.querySelector(`[data-note="${go.dataset.noteGo}"]`);
      (mark || pages[Number(go.getAttribute('href').slice('#page-'.length)) - 1]).scrollIntoView({ block: 'center', inline: 'center' });
      if (narrow()) go.closest('.solid-side').querySelector('[data-solid-side-close]').click();
      return;
    }
    const reply = event.target.closest('[data-note-reply]');
    if (reply) {
      reply.hidden = true;
      reply.insertAdjacentHTML('afterend', `<form class="solid-fields documents-reply" data-reply-form>
        <label class="solid-label" for="reply-${reply.dataset.noteReply}">Reply in Project review</label>
        <textarea class="solid-control solid-textarea" id="reply-${reply.dataset.noteReply}" rows="2"></textarea>
        <div class="solid-actions solid-actions-start"><button class="solid-button solid-button-primary">Reply</button></div>
      </form>`);
      reply.nextElementSibling.querySelector('textarea').focus();
      return;
    }
    const copy = event.target.closest('[data-note-copy]');
    if (copy) {
      copy.closest('.solid-menu').hidePopover();
      const article = document.getElementById(`note-${copy.dataset.noteCopy}`);
      const dialog = document.getElementById('copy-note');
      dialog.querySelector('[data-copy-preview]').innerHTML = [...article.querySelectorAll('.documents-quote, .documents-note-body')].map(each => each.outerHTML).join('');
      dialog.dataset.from = copy.dataset.noteCopy;
      dialog.showModal();
      return;
    }
    const del = event.target.closest('[data-note-delete]');
    if (del) {
      del.closest('.solid-menu').hidePopover();
      const id = del.dataset.noteDelete;
      for (const mark of pagesBox.querySelectorAll(`[data-note="${id}"]`)) {
        if (mark.matches('mark')) mark.replaceWith(...mark.childNodes); else mark.remove();
      }
      document.getElementById(`note-${id}`).closest('li').remove();
      SolidWorkbenchDesign.notify('A note in its folder says it was deleted, so links to it end there.', { title: 'Note deleted' });
    }
  });
  notes.addEventListener('submit', event => {
    const form = event.target.closest('[data-reply-form]');
    if (!form) return;
    event.preventDefault();
    const value = form.querySelector('textarea').value.trim();
    if (!value) return;
    const article = form.closest('.documents-note');
    let list = article.querySelector('.documents-replies');
    if (!list) { form.insertAdjacentHTML('beforebegin', '<ol class="documents-replies" role="list"></ol>'); list = form.previousElementSibling; }
    list.insertAdjacentHTML('beforeend', `<li><p class="documents-note-body">${esc(value)}</p><p class="documents-note-meta">you · now · <span class="solid-sync solid-sync-pending">${icon('upload-cloud')}<span class="solid-sync-text">waiting to sync</span></span></p></li>`);
    form.previousElementSibling.hidden = false;
    article.querySelector('[data-note-reply]').hidden = false;
    form.remove();
  });
  // Copying makes a new note in the shared layer; the private one stays.
  const copyDialog = document.getElementById('copy-note');
  copyDialog.addEventListener('close', () => {
    if (copyDialog.returnValue !== 'copy') return;
    const from = document.getElementById(`note-${copyDialog.dataset.from}`);
    const page = from.querySelector('[data-note-go]')?.getAttribute('href').slice('#page-'.length);
    addCard({ id: `n${counter++}`, layer: 'shared', page, quote: from.querySelector('.documents-quote')?.textContent, body: from.querySelector('.documents-note-body')?.textContent });
    SolidWorkbenchDesign.notify('Your private note stays as it is.', { title: 'Copied to Project review' });
  });

  // Bookmarks: the page you're on.
  document.querySelector('[data-bookmark]').addEventListener('click', event => {
    event.target.closest('.solid-menu').hidePopover();
    const list = document.querySelector('[data-bookmarks]');
    const title = pages[current - 1].querySelector('h2').textContent;
    if (!list.querySelector(`a[href="#page-${current}"]`)) {
      list.insertAdjacentHTML('beforeend', `<li><a href="#page-${current}">${esc(title)}<span class="solid-row-note">page ${current}</span></a></li>`);
      document.querySelector('[data-bookmarks-empty]').hidden = true;
    }
    SolidWorkbenchDesign.notify(`${title}, page ${current}.`, { title: 'Bookmarked' });
  });

  // The states shown with ?state=: notes still loading, a layer that did not
  // load, and a file Documents cannot show. The document stays readable
  // while notes load or fail.
  const state = new URLSearchParams(location.search).get('state');
  const panel = document.querySelector('.documents-notes');
  if (state === 'loading') {
    notes.hidden = true;
    panel.insertAdjacentHTML('beforeend', `<div class="solid-empty" role="status"><div class="solid-progress" aria-hidden="true"><span class="solid-progress-dot"></span><span class="solid-progress-dot"></span><span class="solid-progress-dot"></span><span class="solid-progress-dot"></span><span class="solid-progress-dot"></span></div><p class="solid-empty-text">Loading notes from My notes and Project review. You can read on meanwhile.</p></div>`);
  } else if (state === 'layer-failed') {
    for (const card of notes.querySelectorAll('[data-layer="shared"]')) card.closest('li').remove();
    for (const mark of pagesBox.querySelectorAll('.documents-layer-shared')) mark.replaceWith(...mark.childNodes);
    document.querySelector('[data-layer-toggle="shared"] ~ .solid-row-note').textContent = "shared with 4 people · didn't load";
    panel.querySelector('.documents-layers').insertAdjacentHTML('afterend', `<div class="solid-alert solid-alert-warning" role="status">
      <svg class="ds-icon ds-icon-feather solid-alert-icon" aria-hidden="true"><use data-solid-href="/assets/feather-icons.svg#cloud-off"></use></svg>
      <div class="solid-alert-body"><p class="solid-alert-title">Project review didn't load</p><p class="solid-alert-text">studio.example doesn't answer. Your own notes are here; new notes to Project review wait on this device.</p></div>
      <div class="solid-alert-actions"><a class="solid-button" href="documents.html">Try again</a></div></div>`);
  } else if (state === 'unsupported') {
    document.querySelector('.documents-title').textContent = 'Opening.key';
    // Nothing to read, so no contents, notes, find or view.
    for (const each of document.querySelectorAll('.documents-sides > .solid-side, [data-solid-side-toggle], [data-find-toggle], [popovertarget="documents-view"], [data-bookmark], [data-comment-document]')) (each.closest('li, .solid-menu-scope') ?? each).remove();
    pagesBox.outerHTML = `<div class="solid-empty documents-unsupported">
      <p class="solid-empty-title">Documents can't show this file</p>
      <p class="solid-empty-text">Opening.key is a Keynote presentation. Another app may show it, or you can download it.</p>
      <div class="solid-actions"><a class="solid-button solid-button-primary" href="files.html">Open with…</a><a class="solid-button" href="images/slides.svg" download="Opening.key">Download</a></div>
    </div>`;
    status.textContent = '';
  }
})();
