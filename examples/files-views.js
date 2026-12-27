// Example pages only: how a file shows, shared by Files (beside its list)
// and the Viewer (a file on its own page, or embedded in another app). Every
// file shows as one of its views: each app that takes it (by media type, and
// for linked data by shape), then text and Zett where they apply. The view
// chosen last for a media type is remembered and used for later files of
// that type that have it.
//
//   SolidFileViews.contents(node, address)  the chosen view's HTML
//   SolidFileViews.load(root)               loads the frames and texts in root
(() => {
  const F = window.SolidFiles;
  const esc = F.escape;
  const commandIcon = name => `<svg class="ds-icon ds-icon-feather solid-command-icon" aria-hidden="true"><use data-solid-href="/assets/feather-icons.svg#${name}"></use></svg>`;

  // A file's text: what it says, or for linked data its Turtle.
  const textOf = (node, address) => node.text || (F.typeOf(node) === 'text/turtle' ? F.source(node, address) : '');
  const dataUrl = (node, address) => `data:text/plain;charset=utf-8,${encodeURIComponent(textOf(node, address) || `${node.name}\n${address}`)}`;
  const download = (node, address) => node.preview || dataUrl(node, address);

  const orderKey = node => `files-view-order:${F.typeOf(node)}`;
  const readOrder = node => { try { return JSON.parse(localStorage.getItem(orderKey(node))) || []; } catch { return []; } };
  const viewsOf = (node, address) => F.views(node, address);
  function viewOf(node, address) {
    const views = viewsOf(node, address);
    return readOrder(node).find(view => views.includes(view)) || views[0];
  }
  function chooseView(node, view) {
    localStorage.setItem(orderKey(node), JSON.stringify([view, ...readOrder(node).filter(each => each !== view)]));
  }
  const viewLabel = view => F.APPS[view]?.label.toLowerCase() || F.VIEWS[view].label;

  // What opening a file does: in the app of its view where that app has an
  // example page here, otherwise the file itself.
  function opener(node, address) {
    if (viewOf(node, address) === 'zett') return { href: `zett.html?file=${encodeURIComponent(address)}`, label: 'Open in Zett', short: 'Open' };
    const app = F.APPS[viewOf(node, address)];
    if (app?.href) return { href: viewOf(node, address) === 'notebook' ? `${app.href}?file=${encodeURIComponent(address)}` : app.href, label: `Open in ${app.label}`, short: 'Open' };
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
  // An embedded view; its frame loads when the file is opened. When it
  // fails, the reader can try again or open the file another way.
  const embedded = (src, title, failText, other = null, flaky = false) => `<div class="solid-view" data-solid-view="loading"${flaky ? ' data-flaky' : ''}>
      <iframe class="solid-view-frame" title="${esc(title)}" data-src="${esc(src)}"></iframe>
      <div class="solid-view-loading">
        <div class="solid-progress" aria-hidden="true"><span class="solid-progress-dot"></span><span class="solid-progress-dot"></span><span class="solid-progress-dot"></span><span class="solid-progress-dot"></span><span class="solid-progress-dot"></span></div>
        <p class="solid-status">loading ${esc(title.toLowerCase())}…</p>
      </div>
      <div class="solid-alert solid-alert-error solid-view-failed">
        <svg class="ds-icon ds-icon-feather solid-alert-icon" aria-hidden="true"><use data-solid-href="/assets/feather-icons.svg#alert-circle"></use></svg>
        <div class="solid-alert-body"><p class="solid-alert-title">${esc(title)} could not be shown</p><p class="solid-alert-text">${esc(failText)}</p></div>
        <div class="solid-alert-actions">
          <button type="button" class="solid-button" data-view-retry>Try again</button>
          ${other ? `<a class="solid-button solid-button-quiet" href="${esc(other.href)}">${esc(other.label)}</a>` : ''}
        </div>
      </div>
    </div>`;

  // The contents, in the chosen view; text readable in full.
  function contents(node, address) {
    const view = viewOf(node, address);
    return view ? viewContents(view, node, address)
      : '<p class="files-preview solid-caption">There is no view for this kind of file. Download it to open it in another app.</p>';
  }

  function viewContents(view, node, address) {
    const list = items => `<ul>${items.map(item => `<li>${esc(item)}</li>`).join('')}</ul>`;
    if (view === 'notebook') return `<div class="files-preview files-fill">${embedded(`notebook.html?embedded&file=${encodeURIComponent(address)}`, node.name, 'Notebook did not answer in time.', { href: `notebook.html?file=${encodeURIComponent(address)}`, label: 'Open in Notebook' }, node.flaky)}</div>`;
    if (view === 'markdown') return node.text ? `<div class="files-preview solid-prose">${markdown(node.text)}</div>` : '<p class="files-preview solid-caption">This note is empty.</p>';
    if (view === 'photos') return node.preview ? `<div class="files-preview"><img src="${esc(node.preview)}" alt="${esc(node.name)}"></div>` : '<p class="files-preview solid-caption">This image could not be shown.</p>';
    if ((view === 'documents' || view === 'presenter') && node.pages) return pdfView(node, address);
    if (view === 'documents' || view === 'presenter') return node.preview ? `<div class="files-preview files-fill">${embedded(node.preview, node.name, 'The document did not load.', { href: download(node, address), label: 'Download' })}</div>` : '<p class="files-preview solid-caption">This document could not be shown.</p>';
    if (view === 'people' && node.book) return `<div class="files-preview files-fill">${embedded(`contacts.html?embedded&book=${node.book}`, node.title, 'People did not answer in time.', { href: 'contacts.html', label: 'Open in People' })}</div>`;
    if (view === 'people') return `<div class="files-preview solid-prose">${node.facts.people ? list(node.facts.people) : `<p>Contact groups:</p>${list(node.facts.groups)}`}</div>`;
    if (view === 'agenda') return `<div class="files-preview solid-prose">${list(node.facts.events)}<p class="solid-caption">Agenda has no example yet; this is what it finds here.</p></div>`;
    if (view === 'profile') return `<div class="files-preview solid-prose"><p><strong>${esc(node.facts.profile.name)}</strong></p><p>Storage:</p>${list(node.facts.profile.storage)}<p class="solid-caption">Open it in <a href="profile.html">Profile</a> to see all of it and edit it.</p></div>`;
    if (view === 'zett') return `<div class="files-preview files-fill">${embedded(`zett.html?embedded&file=${encodeURIComponent(address)}`, node.name, 'Zett did not answer in time.', { href: `zett.html?file=${encodeURIComponent(address)}`, label: 'Open in Zett' })}</div>`;
    // Text: what the file says, as it is, with its own toolbar at the bottom.
    // A file kept elsewhere (an SVG) is fetched.
    const text = textOf(node, address);
    const wrap = localStorage.getItem('files-text-wrap') === 'on';
    return `<div class="files-preview files-fill files-text"${wrap ? ' data-wrap' : ''}>
      <pre><code${text ? '' : ` data-files-fetch="${esc(node.preview || '')}"`}>${text ? esc(text) : '…'}</code></pre>
      <nav class="solid-command-bar solid-app-bar" aria-label="Text">
        <button type="button" class="solid-command" data-files-wrap aria-pressed="${wrap}">${commandIcon('corner-down-left')}wrap</button>
        <button type="button" class="solid-command" data-files-copy-text>${commandIcon('copy')}copy</button>
      </nav>
    </div>`;
  }

  // A PDF to look at, not to read through: its pages one below the other,
  // fitted to the pane; where you are; and finding text. Reading modes,
  // thumbnails, bookmarks and annotating belong in Documents.
  function pdfView(node, address) {
    const total = node.pages.length;
    return `<div class="files-preview files-fill files-pdf" data-address="${esc(address)}">
      <div class="files-pages" tabindex="0" aria-label="Pages of ${esc(node.name)}">
        ${node.pages.map((page, i) => `<figure class="files-page" data-page="${i + 1}"><img src="${esc(page.image)}" alt="Page ${i + 1}: ${esc(page.text)}" loading="lazy"></figure>`).join('')}
      </div>
      <div class="solid-search-bar files-find" hidden>
        <div class="solid-search">
          <svg class="ds-icon ds-icon-feather solid-search-icon" aria-hidden="true"><use data-solid-href="/assets/feather-icons.svg#search"></use></svg>
          <input class="solid-control solid-search-input" type="search" autocomplete="off" aria-label="Find in ${esc(node.name)}" data-files-find-input>
        </div>
        <p class="solid-status" role="status" data-files-find-status></p>
        <button type="button" class="solid-row-action" data-files-find-step="-1" aria-label="Previous match" disabled>${commandIcon('chevron-up')}</button>
        <button type="button" class="solid-row-action" data-files-find-step="1" aria-label="Next match" disabled>${commandIcon('chevron-down')}</button>
      </div>
      <nav class="solid-command-bar solid-app-bar" aria-label="Document">
        <p class="files-page-status" data-files-page>page 1 of ${total}</p>
        <button type="button" class="solid-command" data-files-find aria-expanded="false">${commandIcon('search')}find</button>
      </nav>
    </div>`;
  }

  // Loading what a shown view needs: its frame, or a text kept elsewhere.
  // A flaky frame (in this example, one file's Notebook) fails the first
  // time, so the failed state and try again can be seen.
  function load(root) {
    for (const frame of root.querySelectorAll('iframe[data-src]:not([src])')) {
      const view = frame.closest('.solid-view');
      if (view?.hasAttribute('data-flaky')) {
        view.removeAttribute('data-flaky');
        setTimeout(() => { view.dataset.solidView = 'failed'; }, 1500);
        continue;
      }
      frame.src = frame.dataset.src;
    }
    for (const code of root.querySelectorAll('[data-files-fetch]')) {
      const from = code.dataset.filesFetch;
      code.removeAttribute('data-files-fetch');
      if (from) fetch(from).then(response => response.text()).then(text => { code.textContent = text; }, () => { code.textContent = 'The text could not be read.'; });
    }
  }

  document.addEventListener('click', event => {
    // Trying again loads the frame anew.
    const retry = event.target.closest('.solid-view [data-view-retry]');
    if (retry) {
      const frame = retry.closest('.solid-view').querySelector('.solid-view-frame');
      frame.removeAttribute('src');
      load(retry.closest('.solid-view'));
      return;
    }
    // The text view's toolbar: wrapping is remembered for all text.
    if (event.target.closest('[data-files-wrap]')) {
      const wrap = localStorage.getItem('files-text-wrap') !== 'on';
      localStorage.setItem('files-text-wrap', wrap ? 'on' : 'off');
      for (const text of document.querySelectorAll('.files-text')) text.toggleAttribute('data-wrap', wrap);
      for (const button of document.querySelectorAll('[data-files-wrap]')) button.setAttribute('aria-pressed', String(wrap));
      return;
    }
    const copyText = event.target.closest('[data-files-copy-text]');
    if (copyText) {
      const text = copyText.closest('.files-text').querySelector('code').textContent;
      navigator.clipboard.writeText(text).then(
        () => SolidWorkbenchDesign.notify(`${text.split('\n').length} lines.`, { title: 'Text copied' }),
        () => SolidWorkbenchDesign.notify('Select the text and copy it instead.', { title: 'Not copied' }));
    }
  });

  // The PDF view: where you are, and find.
  function pdfOf(element) {
    const view = element.closest('.files-pdf');
    return { view, node: F.find(view.dataset.address), pages: [...view.querySelectorAll('.files-page')], box: view.querySelector('.files-pages') };
  }
  // The page whose top is nearest above the middle of the pane.
  document.addEventListener('scroll', event => {
    if (!event.target.matches?.('.files-pages')) return;
    const { view, pages, box } = pdfOf(event.target);
    const middle = box.getBoundingClientRect().top + box.clientHeight / 3;
    const current = pages.filter(page => page.getBoundingClientRect().top <= middle).length || 1;
    view.querySelector('[data-files-page]').textContent = `page ${current} of ${pages.length}`;
  }, true);
  function findIn(input, step = 0) {
    const { view, node, pages } = pdfOf(input);
    const query = input.value.trim().toLocaleLowerCase();
    const hits = query ? node.pages.flatMap((page, i) => page.text.toLocaleLowerCase().includes(query) ? [i] : []) : [];
    let at = Number(view.dataset.findAt || 0);
    at = hits.length ? (at + step + hits.length) % hits.length : 0;
    view.dataset.findAt = at;
    pages.forEach((page, i) => {
      page.classList.toggle('files-page-match', hits.includes(i));
      page.classList.toggle('files-page-current', hits[at] === i);
    });
    view.querySelector('[data-files-find-status]').textContent = !query ? '' : hits.length ? `${at + 1} of ${hits.length}, page ${hits[at] + 1}` : 'not found';
    for (const button of view.querySelectorAll('[data-files-find-step]')) button.disabled = hits.length < 2;
    if (hits.length) pages[hits[at]].scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }
  function showFind(view, open) {
    const bar = view.querySelector('.files-find');
    const input = bar.querySelector('input');
    bar.hidden = !open;
    view.querySelector('[data-files-find]').setAttribute('aria-expanded', String(open));
    if (open) input.focus();
    else { input.value = ''; findIn(input); }
  }
  document.addEventListener('click', event => {
    const toggle = event.target.closest('[data-files-find]');
    if (toggle) {
      const view = toggle.closest('.files-pdf');
      showFind(view, view.querySelector('.files-find').hidden);
      if (view.querySelector('.files-find').hidden) toggle.focus();
    }
    const step = event.target.closest('[data-files-find-step]');
    if (step) findIn(step.closest('.files-pdf').querySelector('[data-files-find-input]'), Number(step.dataset.filesFindStep));
  });
  document.addEventListener('input', event => {
    if (event.target.matches('[data-files-find-input]')) {
      event.target.closest('.files-pdf').dataset.findAt = 0;
      findIn(event.target);
    }
  });
  document.addEventListener('keydown', event => {
    if (!event.target.matches('[data-files-find-input]') || event.isComposing) return;
    if (event.key === 'Enter') { event.preventDefault(); findIn(event.target, event.shiftKey ? -1 : 1); }
    if (event.key === 'Escape') {
      event.preventDefault();
      const view = event.target.closest('.files-pdf');
      showFind(view, false);
      view.querySelector('[data-files-find]').focus();
    }
  });



  window.SolidFileViews = { viewsOf, viewOf, chooseView, viewLabel, opener, download, contents, load };
})();
