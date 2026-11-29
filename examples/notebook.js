// Example page only: Notebook, a document of cells kept as linked data. This
// mockup shows the visual design and the navigation; the real Notebook runs
// JavaScript cells on SimplyFlow's signals and effects. Here values and code
// recalculate with a small stand-in, so the reactivity can be seen.
//
// Cells: text (with references to other cells' values), values, code (its
// result is a value too) and views of files, using the same views as Files.
// Every cell has an address, so text can refer to it and other notebooks
// can embed it.
//
// notebook.html?file=<address> opens one notebook; with &embedded it shows
// inside another app, such as Files' notebook view.
(() => {
  const F = window.SolidFiles;
  const Z = window.SolidZett;
  const esc = F.escape;
  const params = new URLSearchParams(location.search);
  const view = document.querySelector('[data-nb-view]');
  const items = document.querySelector('[data-nb-items]');
  const master = document.getElementById('notebooks');
  const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
  const commandIcon = name => `<svg class="ds-icon ds-icon-feather solid-command-icon" aria-hidden="true"><use href="/assets/feather-icons.svg#${name}"></use></svg>`;

  const STUDIO = 'https://studio.example/';
  const ref = name => `<a class="nb-ref" contenteditable="false" data-ref="${name}"></a>`;
  const NOTEBOOKS = [
    {
      id: 'opening', title: 'Opening budget', address: `${STUDIO}Notebooks/Opening%20budget.ttl`, edited: 'today',
      cells: [
        { kind: 'text', html: '<p>Werkplaats West opens on 14 March. This notebook keeps the numbers for the day together with who is coming and where things are.</p>' },
        { kind: 'value', name: 'visitors', value: '120', type: 'number' },
        { kind: 'value', name: 'ticket', value: '5', type: 'euro' },
        { kind: 'value', name: 'printLab', value: '350', type: 'euro' },
        { kind: 'code', name: 'income', code: 'visitors * ticket', type: 'euro' },
        { kind: 'code', name: 'balance', code: 'income - printLab', type: 'euro' },
        { kind: 'text', html: `<p>With ${ref('visitors')} visitors at ${ref('ticket')} we expect ${ref('income')} in ticket sales. After the print lab, ${ref('balance')} is left for the drinks.</p>` },
        { kind: 'text', html: '<h3>The programme and the guests</h3><p>From the project folder, shown as linked data:</p>' },
        { kind: 'view', source: `${STUDIO}Projects/Werkplaats%20West/Opening.ttl`, view: 'zett' },
        { kind: 'text', html: '<h3>The team</h3>' },
        { kind: 'view', source: `${STUDIO}Contacts/studio.ttl`, view: 'people' },
        { kind: 'view', source: `${STUDIO}Projects/Werkplaats%20West/Floor%20plan.svg`, view: 'photos', size: 'large' },
        { kind: 'view', source: 'https://atelier-zuid.example/Team/agenda.ttl', view: 'agenda', size: 'small' },
        { kind: 'view', source: `${STUDIO}Documents/Annual%20report.pdf`, view: 'documents', size: 'medium' },
        { kind: 'view', source: 'https://julia.example/private/budget.ttl', view: null }
      ]
    },
    {
      id: 'kickoff', title: 'Kick-off notes', address: `${STUDIO}Notebooks/Kick-off%20notes.ttl`, edited: 'yesterday',
      cells: [
        { kind: 'text', html: '<p>Notes from the studio kick-off, with the slides.</p>' },
        { kind: 'value', name: 'attendees', value: '14', type: 'number' },
        { kind: 'text', html: `<p>${ref('attendees')} people came. Next meeting in two weeks.</p>` },
        { kind: 'view', source: `${STUDIO}Documents/Studio%20kick-off.pdf`, view: 'presenter' },
        { kind: 'text', html: '<ul><li>Ada prepares the posters.</li><li>Bram books the lighting.</li></ul>' }
      ]
    },
    {
      id: 'holiday', title: 'Holiday costs', address: 'https://sam.example/Notebooks/Holiday%20costs.ttl', edited: '26 Nov',
      cells: [
        { kind: 'text', html: '<p>Two weeks in the summer, somewhere with a lake.</p>' },
        { kind: 'value', name: 'nights', value: '14', type: 'number' },
        { kind: 'value', name: 'perNight', value: '85', type: 'euro' },
        { kind: 'code', name: 'cottage', code: 'nights * perNight', type: 'euro' },
        { kind: 'text', html: `<p>The cottage comes to ${ref('cottage')}.</p>` },
        { kind: 'view', source: 'https://sam.example/Photos/Lake.jpg', view: 'photos', size: 'medium' }
      ]
    },
    {
      id: 'rota', title: 'Workshop rota', address: 'https://atelier-zuid.example/Notebooks/Rota.ttl', edited: '25 Nov',
      cells: [
        { kind: 'text', html: '<p>Who opens the workshop when. Julia keeps this up to date.</p>' },
        { kind: 'view', source: 'https://atelier-zuid.example/Team/agenda.ttl', view: 'agenda', size: 'large' },
        { kind: 'value', name: 'shifts', value: '6', type: 'number' },
        { kind: 'text', html: `<p>${ref('shifts')} shifts this month.</p>` }
      ]
    }
  ];
  const nbOf = id => NOTEBOOKS.find(each => each.id === id);
  const locked = nb => F.readOnly(nb.address);

  // Values and code. The real Notebook makes each value a signal and each code
  // cell an effect; this stand-in recalculates them in order until nothing
  // changes, so references in text update as values change.
  const format = (value, type) => value === undefined || Number.isNaN(value) ? '—' : typeof value !== 'number' ? String(value) : type === 'euro' ? `€ ${value.toLocaleString('en-GB')}` : value.toLocaleString('en-GB');
  function evaluate(nb) {
    const values = {};
    const types = {};
    for (let round = 0; round < 3; round++) {
      for (const cell of nb.cells) {
        if (cell.kind === 'value') { values[cell.name] = Number(cell.value); types[cell.name] = cell.type; }
        if (cell.kind === 'code' && !cell.code.trim()) { values[cell.name] = undefined; cell.error = null; types[cell.name] = cell.type; continue; }
        if (cell.kind === 'code') {
          try {
            values[cell.name] = Function(...Object.keys(values), `"use strict"; return (${cell.code});`)(...Object.values(values));
            cell.error = null;
          } catch (error) {
            values[cell.name] = NaN;
            cell.error = error.message;
          }
          types[cell.name] = cell.type;
        }
      }
    }
    return { values, types };
  }

  // The views a file can show here: the same ones Files offers.
  const fileName = address => decodeURIComponent(address.split('/').pop());
  // A view at a size: small, medium and large are the view's embed (embeds.js)
  // across the column, one, two and four rows of home screen cells high; full
  // is the view itself. The sizes offered are those its embed supports.
  const E = window.SolidEmbeds;
  function sizesOf(cell) {
    const embed = E.EMBEDS[E.forView(cell.view)];
    if (!embed || !F.find(cell.source)) return ['full'];
    const has = size => embed.sizes.includes(size);
    return [...(has('small') ? ['small'] : []), ...(has('medium') || has('wide') ? ['medium'] : []), ...(has('large') ? ['large'] : []), 'full'];
  }
  const sizeOf = cell => sizesOf(cell).includes(cell.size) ? cell.size : 'full';
  function sizeControl(cell, id) {
    const sizes = sizesOf(cell);
    if (sizes.length < 2) return '<span class="nb-size-scope"></span>';
    return `<span class="solid-menu-scope nb-size-scope">
        <button type="button" class="nb-view-choice nb-size solid-menu-trigger" popovertarget="nb-size-${id}" aria-label="Size, ${sizeOf(cell)}">${sizeOf(cell)}${commandIcon('chevron-down')}</button>
        <div class="solid-menu" id="nb-size-${id}" popover><p class="solid-menu-heading" id="nb-size-heading-${id}">size</p><ul role="list" aria-labelledby="nb-size-heading-${id}">${sizes.map(size => `<li><button type="button" class="solid-menu-item" data-nb-size="${size}"${size === sizeOf(cell) ? ' aria-current="true"' : ''}>${size}</button></li>`).join('')}</ul></div>
      </span>`;
  }
  function viewBody(cell) {
    const node = F.find(cell.source);
    const embed = E.forView(cell.view);
    if (node && embed && sizeOf(cell) !== 'full') return `<div class="solid-embed-box" data-size="${sizeOf(cell)}">${E.frame(embed, { source: cell.source })}</div>`;
    if (!node || !cell.view) return `<div class="solid-alert solid-alert-warning nb-denied" role="status">
        <svg class="ds-icon ds-icon-feather solid-alert-icon" aria-hidden="true"><use href="/assets/feather-icons.svg#lock"></use></svg>
        <div class="solid-alert-body"><p class="solid-alert-title">${esc(fileName(cell.source))} is not shared with you</p><p class="solid-alert-text">It is at ${esc(cell.source.replace(/^https:\/\//, ''))}. Ask its owner for access to see it here.</p></div>
      </div>`;
    const frame = (src, title) => `<div class="solid-view nb-frame" data-solid-view="loading"><iframe class="solid-view-frame" title="${esc(title)}" data-src="${esc(src)}"></iframe><div class="solid-view-loading"><div class="solid-progress" aria-hidden="true"><span class="solid-progress-dot"></span><span class="solid-progress-dot"></span><span class="solid-progress-dot"></span><span class="solid-progress-dot"></span><span class="solid-progress-dot"></span></div><p class="solid-status">loading ${esc(title.toLowerCase())}…</p></div></div>`;
    if (cell.view === 'zett') return frame(`zett.html?embedded&file=${encodeURIComponent(cell.source)}`, node.name);
    if (cell.view === 'people' && node.book) return frame(`contacts.html?embedded&book=${node.book}`, node.title || node.name);
    if (cell.view === 'photos') return `<img class="nb-image" src="${esc(node.preview)}" alt="${esc(node.name)}">`;
    if ((cell.view === 'documents' || cell.view === 'presenter') && node.pages) return `<div class="nb-pages">${node.pages.slice(0, 3).map((page, i) => `<img src="${esc(page.image)}" alt="Page ${i + 1}: ${esc(page.text)}">`).join('')}</div><p class="solid-caption">${node.pages.length} pages · showing the first ${Math.min(3, node.pages.length)}</p>`;
    if (cell.view === 'agenda') return `<ul class="nb-agenda">${(node.facts?.events || []).map(event => `<li>${esc(event)}</li>`).join('')}</ul>`;
    if (cell.view === 'text') return `<pre class="nb-source"><code>${esc(F.source(node, cell.source))}</code></pre>`;
    return `<p class="solid-caption">No view for this file yet.</p>`;
  }
  const viewLabel = view => F.APPS[view]?.label.toLowerCase() || F.VIEWS[view]?.label || view;

  // The cells. Each has an address in the notebook: named cells by their
  // name, the others by their place.
  const cellId = (nb, cell, i) => `nb-${nb.id}-${cell.name || `c${i + 1}`}`;
  function cellHTML(nb, cell, i, values) {
    const id = cellId(nb, cell, i);
    const ro = locked(nb);
    const gutter = name => `<div class="nb-gutter" aria-hidden="true">${name}</div>`;
    if (cell.kind === 'text') {
      return `<section class="nb-cell nb-cell-text" id="${id}" tabindex="-1" aria-label="Text">${gutter('')}
        <div class="nb-text solid-prose"${ro ? '' : ' contenteditable="true"'} data-placeholder="Type, or press / to add a cell">${cell.html}</div>
      </section>`;
    }
    if (cell.kind === 'value') {
      return `<section class="nb-cell nb-cell-value" id="${id}" tabindex="-1" aria-label="Value ${esc(cell.name)}">${gutter(commandIcon('hash'))}
        <div class="nb-line"><input class="nb-name" value="${esc(cell.name)}" aria-label="Name" autocomplete="off"${ro ? ' readonly' : ''}><span class="nb-eq">=</span><input class="nb-input" value="${esc(cell.value)}" aria-label="Value of ${esc(cell.name)}" inputmode="decimal" autocomplete="off"${ro ? ' readonly' : ''}><span class="nb-type">${esc(cell.type === 'euro' ? 'euro' : cell.type)}</span></div>
      </section>`;
    }
    if (cell.kind === 'code') {
      return `<section class="nb-cell nb-cell-code" id="${id}" tabindex="-1" aria-label="Code ${esc(cell.name)}">${gutter(commandIcon('code'))}
        <div class="nb-line"><input class="nb-name" value="${esc(cell.name)}" aria-label="Name" autocomplete="off"${ro ? ' readonly' : ''}><span class="nb-eq">=</span></div>
        <pre class="nb-code"${ro ? '' : ' contenteditable="true"'} spellcheck="false" aria-label="Code of ${esc(cell.name)}">${esc(cell.code)}</pre>
        <output class="nb-result${cell.error ? ' nb-error' : ''}" data-result="${esc(cell.name)}">${cell.error ? esc(cell.error) : esc(format(values[cell.name], cell.type))}</output>
      </section>`;
    }
    const node = F.find(cell.source);
    const views = node ? F.views(node, cell.source) : [];
    return `<section class="nb-cell nb-cell-view" id="${id}" tabindex="0" aria-label="${esc(fileName(cell.source))}">${gutter(commandIcon('layout'))}
      <div class="nb-view-head">
        <a class="nb-source-link" href="files.html?folder=${encodeURIComponent(cell.source.replace(/[^/]*$/, ''))}">${esc(fileName(cell.source))}</a>
        ${views.length > 1 ? `<span class="nb-views" role="group" aria-label="Show as">${views.map(each => `<button type="button" class="nb-view-choice" data-nb-show="${each}" aria-pressed="${each === cell.view}">${esc(viewLabel(each))}</button>`).join('')}</span>` : ''}
        ${sizeControl(cell, id)}
      </div>
      <div class="nb-view-body">${viewBody(cell)}</div>
    </section>`;
  }

  function sheet(nb) {
    const ro = locked(nb);
    const { values } = evaluate(nb);
    const where = `${F.PODS[F.podOf(nb.address)].label} · ${decodeURIComponent(new URL(nb.address).pathname.split('/').slice(1, -1).join(' / '))}`;
    // The notebook's own header is part of the document: it scrolls away with
    // the cells, leaving them the room. Only the bar at the bottom stays.
    return `<article class="solid-detail nb-sheet" tabindex="-1" id="nb-${nb.id}" aria-labelledby="nb-title-${nb.id}" data-nb="${nb.id}">
      <div class="nb-cells">
      <header class="nb-head">
      <div class="solid-actions solid-actions-start">
        <a class="solid-button" href="#row-${nb.id}"><span class="files-wide">Back to the list</span><span class="files-narrow">Back</span></a>
        <div class="solid-menu-scope">
          <button type="button" class="solid-button solid-menu-trigger" popovertarget="nb-menu-${nb.id}">More</button>
          <div class="solid-menu" id="nb-menu-${nb.id}" popover><ul role="list">
            <li><a class="solid-menu-item" href="zett.html?file=${encodeURIComponent(nb.address)}">open in zett</a></li>
            <li><a class="solid-menu-item" href="files.html?folder=${encodeURIComponent(nb.address.replace(/[^/]*$/, ''))}">show in files</a></li>
          </ul></div>
        </div>
      </div>
      <p class="solid-context">Notebook · ${esc(where)}${ro ? ' · read only' : ''}</p>
      <h2 class="solid-section-title" id="nb-title-${nb.id}"><input class="solid-title-input" value="${esc(nb.title)}" aria-label="Title" required${ro ? ' readonly' : ''}></h2>
      </header>
      <div class="nb-cell-list">${nb.cells.map((cell, i) => cellHTML(nb, cell, i, values)).join('')}</div>
      </div>
      <nav class="solid-command-bar solid-app-bar" aria-label="${esc(nb.title)}">
        <a class="solid-command files-narrow" href="#row-${nb.id}">${commandIcon('arrow-left')}list</a>
        <p class="nb-status" data-nb-status>${ro ? 'read only' : 'saved'}</p>
        ${ro ? '' : `<button type="button" class="solid-command" data-nb-insert-command>${commandIcon('plus-square')}insert</button>
        <button type="button" class="solid-command" data-nb-run-all>${commandIcon('play')}run all</button>`}
      </nav>
    </article>`;
  }

  // References in text show the current value of the cell they name.
  function refresh(nb) {
    const { values, types } = evaluate(nb);
    const sheetEl = document.getElementById(`nb-${nb.id}`);
    for (const chip of sheetEl.querySelectorAll('.nb-ref')) {
      const name = chip.dataset.ref;
      const text = name in values ? format(values[name], types[name]) : `${name}?`;
      if (chip.textContent && chip.textContent !== text) { chip.classList.remove('nb-updated'); void chip.offsetWidth; chip.classList.add('nb-updated'); }
      chip.textContent = text;
      chip.href = `#nb-${nb.id}-${name}`;
      chip.title = `${name}: go to the cell`;
    }
    for (const out of sheetEl.querySelectorAll('[data-result]')) {
      const cell = nb.cells.find(each => each.name === out.dataset.result);
      const text = cell?.error || format(values[out.dataset.result], types[out.dataset.result]);
      if (out.textContent !== text) { out.classList.remove('nb-updated'); void out.offsetWidth; out.classList.add('nb-updated'); }
      out.textContent = text;
      out.classList.toggle('nb-error', Boolean(cell?.error));
    }
  }

  // The list: notebooks by storage, groups closed until opened.
  function render() {
    const opened = new Set(read('nb-open-groups', []));
    const groups = new Map();
    for (const nb of NOTEBOOKS) {
      const pod = F.PODS[F.podOf(nb.address)].label;
      if (!groups.has(pod)) groups.set(pod, []);
      groups.get(pod).push(nb);
    }
    items.innerHTML = [...groups].map(([pod, list], g) => `
      <details class="solid-group" data-solid-group data-group="${esc(pod)}" aria-labelledby="nb-group-${g}"${opened.has(pod) ? ' open' : ''}>
        <summary><h2 class="solid-group-title" id="nb-group-${g}">${esc(pod)}</h2><span class="solid-group-count">${list.length}</span></summary>
        <ul class="solid-list">${list.map(nb => `<li><a class="solid-row" id="row-${nb.id}" href="#nb-${nb.id}">${F.icon('book-open', ' solid-row-icon')}${esc(nb.title)}<span class="solid-row-note">${nb.cells.length} cells · ${esc(nb.edited)}${locked(nb) ? ' · read only' : ''}</span></a></li>`).join('')}</ul>
      </details>`).join('');
    for (const nb of NOTEBOOKS) {
      if (document.getElementById(`nb-${nb.id}`)) continue;
      view.insertAdjacentHTML('beforeend', sheet(nb));
      refresh(nb);
    }
    SolidWorkbenchDesign.init(document);
    master.dispatchEvent(new Event('solid-filter'));
  }
  items.addEventListener('toggle', event => {
    const group = event.target;
    if (!group.matches?.('details[data-group]') || group.hasAttribute('data-solid-search-opened')) return;
    const opened = new Set(read('nb-open-groups', []));
    if (group.open) opened.add(group.dataset.group); else opened.delete(group.dataset.group);
    localStorage.setItem('nb-open-groups', JSON.stringify([...opened]));
  }, true);

  // Embedded views load once their notebook is open and they come into view.
  const seen = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) for (const frame of entry.target.querySelectorAll('iframe[data-src]:not([src])')) frame.src = frame.dataset.src;
  }, { rootMargin: '200px' });
  function watchFrames() {
    for (const cell of view.querySelectorAll('.nb-cell-view')) seen.observe(cell);
    E.watch(view);
  }

  // Editing: what changes, recalculates; the notebook saves as you go.
  const sheetOf = element => element.closest('.nb-sheet');
  const nbOfElement = element => nbOf(sheetOf(element)?.dataset.nb);
  let saving = 0;
  function changed(sheetEl) {
    const status = sheetEl.querySelector('[data-nb-status]');
    status.textContent = 'saving…';
    clearTimeout(saving);
    saving = setTimeout(() => { status.textContent = 'saved'; }, 700);
  }
  document.addEventListener('input', event => {
    const cellEl = event.target.closest?.('.nb-cell');
    if (!cellEl) return;
    const nb = nbOfElement(cellEl);
    const index = [...cellEl.parentElement.children].indexOf(cellEl);
    const cell = nb.cells[index];
    if (event.target.matches('.nb-input')) cell.value = event.target.value;
    if (event.target.matches('.nb-code')) cell.code = event.target.textContent;
    if (event.target.matches('.nb-text')) cell.html = event.target.innerHTML;
    refresh(nb);
    changed(sheetOf(cellEl));
  });

  // Moving through the notebook with the keyboard, cell to cell, as through
  // one text: up at the top of a cell goes to the end of the one above.
  const editorsOf = cellEl => [...cellEl.querySelectorAll('.nb-text, .nb-name, .nb-input, .nb-code')];
  const editorOf = (cellEl, last) => { const list = editorsOf(cellEl); return (last ? list.at(-1) : list[0]) || cellEl; };
  function caretAtEdge(element, up) {
    if (element.matches('input')) return true;
    const selection = getSelection();
    if (!selection.rangeCount) return true;
    const range = selection.getRangeAt(0).cloneRange();
    range.collapse(true);
    const rect = range.getClientRects()[0] || range.getBoundingClientRect();
    const box = element.getBoundingClientRect();
    const line = parseFloat(getComputedStyle(element).lineHeight) || 24;
    if (!rect || (!rect.top && !rect.bottom)) return true;
    return up ? rect.top - box.top < line : box.bottom - rect.bottom < line;
  }
  function placeCaret(editor, atEnd) {
    editor.focus();
    if (editor.matches('input')) { const n = atEnd ? editor.value.length : 0; editor.setSelectionRange(n, n); return; }
    if (!editor.isContentEditable) return;
    const range = document.createRange();
    range.selectNodeContents(editor);
    range.collapse(!atEnd);
    getSelection().removeAllRanges();
    getSelection().addRange(range);
  }
  function moveTo(cellEl, up) {
    const target = up ? cellEl.previousElementSibling : cellEl.nextElementSibling;
    if (!target) return false;
    const editor = editorOf(target, up);
    placeCaret(editor, up);
    target.scrollIntoView({ block: 'nearest' });
    return true;
  }

  // Inserting a cell after the current one: Ctrl+Space, / at the start of an
  // empty line, or insert in the bar.
  const insertMenu = document.getElementById('nb-insert');
  const refMenu = document.getElementById('nb-refs');
  let insertAfter = null;
  let refRange = null;
  function openMenuAt(menu, element) {
    for (const old of document.querySelectorAll('[data-nb-anchor]')) { old.style.anchorName = ''; old.removeAttribute('data-nb-anchor'); }
    element.style.anchorName = '--nb-at';
    element.setAttribute('data-nb-anchor', '');
    menu.style.positionAnchor = '--nb-at';
    menu.showPopover();
    menu.querySelector('.solid-menu-item')?.focus();
  }
  function openInsert(cellEl) {
    insertAfter = cellEl;
    openMenuAt(insertMenu, cellEl);
  }
  // A new cell, and where the cursor goes in it.
  async function insert(kind) {
    const anchorCell = insertAfter;
    insertMenu.hidePopover();
    const nb = nbOfElement(anchorCell);
    const at = [...anchorCell.parentElement.children].indexOf(anchorCell) + 1;
    const taken = new Set(nb.cells.map(cell => cell.name).filter(Boolean));
    const fresh = base => { let n = 1; while (taken.has(`${base}${n}`)) n++; return `${base}${n}`; };
    let cell;
    if (kind === 'text') cell = { kind, html: '<p><br></p>' };
    if (kind === 'value') cell = { kind, name: fresh('value'), value: '0', type: 'number' };
    if (kind === 'code') cell = { kind, name: fresh('result'), code: '', type: 'number' };
    if (kind === 'view') {
      const source = await F.pick({ mode: 'open', title: 'show a file' });
      if (!source) return placeCaret(editorOf(anchorCell, true), true);
      cell = { kind, source, view: F.views(F.find(source), source)[0] || 'text' };
    }
    nb.cells.splice(at, 0, cell);
    const { values } = evaluate(nb);
    anchorCell.insertAdjacentHTML('afterend', cellHTML(nb, cell, at, values));
    const added = anchorCell.nextElementSibling;
    // Places after it shift; renumber the unnamed cells' addresses.
    [...added.parentElement.children].forEach((each, i) => { if (!nb.cells[i].name) each.id = cellId(nb, nb.cells[i], i); });
    SolidWorkbenchDesign.init(added);
    watchFrames();
    refresh(nb);
    changed(sheetOf(added));
    placeCaret(editorOf(added), false);
    added.scrollIntoView({ block: 'nearest' });
  }
  // Closing a menu without a choice returns to where you were typing.
  for (const menu of [insertMenu, refMenu]) {
    menu.addEventListener('toggle', event => {
      if (event.newState !== 'closed') return;
      const active = document.activeElement;
      if (active && active !== document.body && !menu.contains(active)) return;
      const back = menu === refMenu ? refMenu.textEl : insertAfter && editorOf(insertAfter, true);
      if (back) setTimeout(() => back.isConnected && back !== document.activeElement && (back.matches('input') ? back.focus() : placeCaret(back, true)), 0);
    });
  }
  insertMenu.addEventListener('click', event => {
    const choice = event.target.closest('[data-nb-insert]');
    if (choice) insert(choice.dataset.nbInsert);
  });

  // A reference in text: = shows the named cells; choosing one puts its live
  // value in the text. Escape types the = after all.
  function openRefs(textEl) {
    const nb = nbOfElement(textEl);
    const { values, types } = evaluate(nb);
    refRange = getSelection().rangeCount ? getSelection().getRangeAt(0).cloneRange() : null;
    // Put the reference inside the paragraph, not between paragraphs.
    if (refRange && refRange.startContainer === textEl) {
      const block = textEl.children[Math.max(0, refRange.startOffset - 1)] || textEl.lastElementChild;
      if (block) { refRange.selectNodeContents(block); refRange.collapse(false); }
    }
    document.querySelector('[data-nb-ref-list]').innerHTML = Object.keys(values).map(name =>
      `<li><button type="button" class="solid-menu-item" data-nb-ref="${esc(name)}"><span>${esc(name)}</span><span class="nb-ref-value">${esc(format(values[name], types[name]))}</span></button></li>`).join('');
    refMenu.dataset.for = sheetOf(textEl).dataset.nb;
    refMenu.textEl = textEl;
    openMenuAt(refMenu, textEl.closest('.nb-cell'));
  }
  function putAtCaret(textEl, node) {
    textEl.focus();
    const selection = getSelection();
    selection.removeAllRanges();
    if (refRange) selection.addRange(refRange);
    const range = selection.rangeCount ? selection.getRangeAt(0) : null;
    if (!range) { textEl.append(node); return; }
    range.deleteContents();
    range.insertNode(node);
    range.setStartAfter(node);
    range.collapse(true);
    selection.removeAllRanges();
    selection.addRange(range);
  }
  refMenu.addEventListener('click', event => {
    const choice = event.target.closest('[data-nb-ref]');
    if (!choice) return;
    refMenu.hidePopover();
    const textEl = refMenu.textEl;
    const template = document.createElement('template');
    template.innerHTML = ref(choice.dataset.nbRef);
    putAtCaret(textEl, template.content.firstChild);
    putAtCaret(textEl, document.createTextNode(' '));
    const nb = nbOf(refMenu.dataset.for);
    const cellEl = textEl.closest('.nb-cell');
    nb.cells[[...cellEl.parentElement.children].indexOf(cellEl)].html = textEl.innerHTML;
    refresh(nb);
    changed(sheetOf(textEl));
  });
  refMenu.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    refMenu.hidePopover();
    putAtCaret(refMenu.textEl, document.createTextNode('='));
  });

  let stickyColumn = null;
  // A click starts afresh.
  document.addEventListener('pointerdown', () => { stickyColumn = null; });
  document.addEventListener('keydown', event => {
    const target = event.target;
    const cellEl = target.closest?.('.nb-cell');
    if (!cellEl || target.closest('.solid-menu')) return;
    const sheetEl = sheetOf(cellEl);
    const ro = locked(nbOf(sheetEl.dataset.nb));
    if (event.key === ' ' && (event.ctrlKey || event.metaKey) && !ro) { event.preventDefault(); openInsert(cellEl); return; }
    if (event.key === '/' && !ro && target.matches('.nb-text') && !target.textContent.trim()) { event.preventDefault(); openInsert(cellEl); return; }
    if (event.key === '=' && !ro && target.matches('.nb-text') && !event.ctrlKey && !event.metaKey) { event.preventDefault(); openRefs(target); return; }
    if (event.key === 'Enter' && event.shiftKey && target.matches('.nb-code')) {
      // Run: the result recalculates, and so does everything that uses it.
      event.preventDefault();
      const out = cellEl.querySelector('.nb-result');
      out.classList.add('nb-running');
      setTimeout(() => { out.classList.remove('nb-running'); refresh(nbOf(sheetEl.dataset.nb)); }, 400);
      return;
    }
    if (event.key === 'Enter' && !event.shiftKey && target.matches('.nb-name')) { event.preventDefault(); placeCaret(editorsOf(cellEl)[1] || target, true); return; }
    if (event.key === 'Enter' && !event.shiftKey && target.matches('.nb-input') && !ro) {
      // Another value below, as Enter adds a line in Zett.
      event.preventDefault();
      insertAfter = cellEl;
      insert('value');
      return;
    }
    if ((event.key === 'ArrowUp' || event.key === 'ArrowDown') && !event.shiftKey) {
      // Up and down go line by line, keeping the column, as in Zett: a value
      // is one line (name = value), code two (its name, then the code).
      const up = event.key === 'ArrowUp';
      if (target !== cellEl && !caretAtEdge(target, up)) return;
      const lines = [...sheetEl.querySelectorAll('.nb-cell')].flatMap(each => {
        if (each.matches('.nb-cell-value')) return [[...each.querySelectorAll('.nb-name, .nb-input')]];
        if (each.matches('.nb-cell-code')) return [[each.querySelector('.nb-name')], [each.querySelector('.nb-code')]];
        const editor = each.querySelector('.nb-text');
        return [[editor || each]];
      });
      const at = lines.findIndex(line => line.includes(target));
      // The column is remembered through lines that have only one, as a text
      // editor remembers it through short lines.
      if (lines[at]?.length > 1) stickyColumn = lines[at].indexOf(target);
      const column = lines[at]?.length > 1 ? stickyColumn : stickyColumn ?? 0;
      const next = lines[at + (up ? -1 : 1)];
      if (!next) return;
      event.preventDefault();
      const to = next[Math.min(column, next.length - 1)];
      if (to.matches('.nb-cell')) to.focus(); else placeCaret(to, up);
      to.closest('.nb-cell').scrollIntoView({ block: 'nearest' });
    }
  });

  document.addEventListener('click', event => {
    const show = event.target.closest('[data-nb-show]');
    if (show) {
      const cellEl = show.closest('.nb-cell');
      const nb = nbOfElement(cellEl);
      const cell = nb.cells[[...cellEl.parentElement.children].indexOf(cellEl)];
      cell.view = show.dataset.nbShow;
      for (const choice of cellEl.querySelectorAll('[data-nb-show]')) choice.setAttribute('aria-pressed', String(choice === show));
      cellEl.querySelector('.nb-size-scope').outerHTML = sizeControl(cell, cellEl.id);
      cellEl.querySelector('.nb-view-body').innerHTML = viewBody(cell);
      SolidWorkbenchDesign.init(cellEl);
      watchFrames();
      changed(sheetOf(cellEl));
      return;
    }
    const sizeChoice = event.target.closest('[data-nb-size]');
    if (sizeChoice) {
      const cellEl = sizeChoice.closest('.nb-cell');
      const nb = nbOfElement(cellEl);
      const cell = nb.cells[[...cellEl.parentElement.children].indexOf(cellEl)];
      const was = sizeOf(cell);
      cell.size = sizeChoice.dataset.nbSize;
      sizeChoice.closest('.solid-menu').hidePopover();
      cellEl.querySelector('.nb-size-scope').outerHTML = sizeControl(cell, cellEl.id);
      // Between embed sizes the frame stays and the embed adapts; to or from
      // full, the view changes.
      const embedEl = cellEl.querySelector('.solid-embed-box');
      if (embedEl && was !== 'full' && cell.size !== 'full') embedEl.dataset.size = cell.size;
      else cellEl.querySelector('.nb-view-body').innerHTML = viewBody(cell);
      SolidWorkbenchDesign.init(cellEl);
      watchFrames();
      cellEl.querySelector('.nb-size').focus();
      changed(sheetOf(cellEl));
      return;
    }
    const insertCommand = event.target.closest('[data-nb-insert-command]');
    if (insertCommand) {
      const sheetEl = sheetOf(insertCommand);
      const current = document.activeElement?.closest?.('.nb-cell');
      openInsert(current && sheetEl.contains(current) ? current : sheetEl.querySelector('.nb-cell-list > .nb-cell:last-child'));
      return;
    }
    const runAll = event.target.closest('[data-nb-run-all]');
    if (runAll) {
      const sheetEl = sheetOf(runAll);
      for (const out of sheetEl.querySelectorAll('.nb-result')) out.classList.add('nb-running');
      setTimeout(() => { for (const out of sheetEl.querySelectorAll('.nb-result')) out.classList.remove('nb-running'); refresh(nbOf(sheetEl.dataset.nb)); }, 500);
    }
  });

  // A new notebook: saved where you choose, with one empty text cell.
  document.querySelector('[data-nb-new-notebook]').addEventListener('click', async () => {
    const address = await F.pick({ mode: 'save', name: 'Untitled.ttl', title: 'new notebook', start: `${STUDIO}Notebooks/` });
    if (!address) return;
    const folder = F.parentOf(address);
    const made = F.add(folder, { name: decodeURIComponent(address.slice(folder.length)), kind: 'data', size: 0, facts: { notebook: true, cells: 1 } });
    const id = `new${NOTEBOOKS.length}`;
    NOTEBOOKS.push({ id, title: fileName(made).replace(/\.ttl$/, ''), address: made, edited: 'today', cells: [{ kind: 'text', html: '<p><br></p>' }] });
    const opened = new Set(read('nb-open-groups', []));
    opened.add(F.PODS[F.podOf(made)].label);
    localStorage.setItem('nb-open-groups', JSON.stringify([...opened]));
    render();
    location.hash = `#nb-${id}`;
    setTimeout(() => placeCaret(document.querySelector(`#nb-${id} .nb-text`), false), 100);
  });

  // How far the header has collapsed, for a notebook that fills the pane.
  const scroller = document.querySelector('.solid-app-scroll');
  const header = document.querySelector('.solid-app-header');
  const collapse = () => {
    const most = -parseFloat(getComputedStyle(header).insetBlockStart) || 0;
    scroller.style.setProperty('--nb-collapsed', `${Math.min(scroller.scrollTop, most)}px`);
    // With the notebook alone on screen (a phone), the page never needs to
    // scroll further than the header collapses; a jump to it may overshoot.
    const list = master.getBoundingClientRect();
    if (scroller.scrollTop > most && view.querySelector('.nb-sheet:target, .nb-sheet:has(:target)') && !(list.right > 0 && list.left < innerWidth)) {
      scroller.scrollTo({ top: most, behavior: 'instant' });
    }
  };
  scroller.addEventListener('scroll', collapse, { passive: true });
  collapse();
  // Scrolling a notebook collapses the header too, as scrolling the list
  // does: the page follows the notebook for the height of the context line,
  // unless the list has already scrolled it further.
  view.addEventListener('scroll', event => {
    if (!event.target.matches?.('.nb-cells')) return;
    const most = -parseFloat(getComputedStyle(header).insetBlockStart) || 0;
    // A list beside the notebook that scrolled the page further keeps its place.
    const list = master.getBoundingClientRect();
    if (scroller.scrollTop > most && list.right > 0 && list.left < innerWidth) return;
    scroller.scrollTo({ top: Math.min(event.target.scrollTop, most), behavior: 'instant' });
  }, { capture: true, passive: true });

  render();
  watchFrames();
  // One notebook, as Files' notebook view and Open in Notebook ask for it.
  const file = params.get('file');
  const asked = NOTEBOOKS.find(nb => nb.address === file);
  if (asked && !location.hash) location.hash = `#nb-${asked.id}`;
})();
