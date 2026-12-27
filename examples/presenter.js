// Example page only: Presenter, a deck of slides edited in place. A slide
// has a title and one more region: text, or a view of something in a pod,
// drawn by the app that keeps it (an embed). The deck is kept in this page
// only; a real deck is a document in a pod, saved on the device first.
(() => {
  const E = window.SolidEmbeds;
  const F = window.SolidFiles;
  const params = new URLSearchParams(location.search);
  const state = params.get('state');
  const esc = text => String(text ?? '').replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  const icon = (name, cls = '') => `<svg class="ds-icon ds-icon-feather ${cls}" aria-hidden="true"><use data-solid-href="/assets/feather-icons.svg#${name}"></use></svg>`;
  const view = (embed, source) => ({ embed, source });
  const OPENING = 'https://studio.example/Projects/Werkplaats%20West/Opening.ttl';

  const deck = {
    title: 'Opening of Werkplaats West',
    background: '#243b53',
    slides: [
      { layout: 'title', title: 'Werkplaats West opens', text: '14 March · for neighbours, partners and everyone who helped build it' },
      { layout: 'view', title: 'The programme', view: state === 'blocked' ? view('agenda/next', 'https://ada.example/Agenda/opening.ttl') : view('agenda/next', OPENING) },
      { layout: 'view', title: 'Visitors so far', view: view('photos/photo', 'https://studio.example/Documents/Visitors.svg') },
      { layout: 'text', title: 'What we need from you', text: 'Bring a friend who has never been\nSign up for a tour at the door\nTell us what you would like to make' },
      { layout: 'title', title: 'Questions?', text: 'Ada de Vries · ada@studio.example' }
    ]
  };
  const TEMPLATES = [
    { name: 'Blank', note: 'One title slide', slides: [{ layout: 'title', title: '', text: '' }] },
    { name: 'Talk', note: 'Title, points, questions', slides: [{ layout: 'title', title: '', text: '' }, { layout: 'text', title: '', text: '' }, { layout: 'text', title: '', text: '' }, { layout: 'title', title: 'Questions?', text: '' }] },
    { name: 'Show and tell', note: 'Title, then things from your pod', slides: [{ layout: 'title', title: '', text: '' }, { layout: 'view', title: '' }, { layout: 'view', title: '' }] },
    { name: 'Meeting', note: 'Agenda, decisions, who does what', slides: [{ layout: 'title', title: '', text: '' }, { layout: 'view', title: 'Agenda' }, { layout: 'text', title: 'Decisions', text: '' }, { layout: 'text', title: 'Who does what', text: '' }] }
  ];
  const PLACEHOLDER = { title: 'Title', text: 'Text' };

  const strip = document.querySelector('[data-strip]');
  const slideEl = document.querySelector('[data-slide]');
  const stage = document.querySelector('[data-stage]');
  const titleInput = document.querySelector('[data-deck-title]');
  const syncEl = document.querySelector('[data-deck-sync]');
  let current = Math.max(0, Number(location.hash.match(/^#slide-(\d+)$/)?.[1] || 1) - 1);

  // One slide, drawn for the editor, a thumbnail, the full screen or a
  // template. Thumbnails show a view as its app's icon and name.
  function regions(slide, mode) {
    const edit = mode === 'edit';
    const tag = edit || mode === 'show' ? 'div' : 'span';
    const text = (field, cls) => edit
      ? `<div class="presenter-region ${cls}" contenteditable="plaintext-only" role="textbox" aria-multiline="${field === 'text'}" aria-label="${PLACEHOLDER[field]}" data-field="${field}" data-placeholder="${PLACEHOLDER[field]}">${esc(slide[field])}</div>`
      : `<${tag} class="presenter-region ${cls}">${esc(slide[field])}</${tag}>`;
    let second = '';
    if (slide.layout === 'view') {
      const def = slide.view && E.EMBEDS[slide.view.embed];
      if (!def) {
        second = edit
          ? `<button type="button" class="presenter-region presenter-region-empty" data-choose-view>${icon('plus')}<span>show something from your pod</span></button>`
          : `<${tag} class="presenter-region presenter-thumb-view"></${tag}>`;
      } else if (edit || mode === 'show') {
        const href = def.href({ source: slide.view.source, node: F.find(slide.view.source) });
        second = `<div class="presenter-region presenter-region-view">${E.frame(slide.view.embed, { source: slide.view.source })}${edit ? `<div class="presenter-region-tools">
          <button type="button" class="solid-button" data-choose-view>change…</button>
          <a class="solid-button" href="${esc(href)}">open in ${esc(def.app)}</a>
        </div>` : ''}</div>`;
      } else {
        second = `<span class="presenter-region presenter-region-view presenter-thumb-view">${icon(def.icon)}<span>${esc(def.app)}</span></span>`;
      }
    } else {
      second = text('text', 'presenter-region-text');
    }
    return `<${tag} class="presenter-slide-body">${text('title', 'presenter-region-title')}${second}</${tag}>`;
  }
  function paint(el, slide, mode) {
    el.dataset.layout = slide.layout;
    el.style.setProperty('--presenter-bg', deck.background);
    el.innerHTML = regions(slide, mode);
    if (mode !== 'thumb' && mode !== 'template') E.watch(el);
  }
  function thumb(slide, i) {
    return `<li><button type="button" class="solid-thumb" data-go="${i}" aria-label="Slide ${i + 1}${slide.title ? `: ${esc(slide.title)}` : ''}"${i === current ? ' aria-current="true"' : ''}>
      <span class="solid-thumb-preview presenter-slide" data-layout="${slide.layout}" style="--presenter-bg: ${deck.background}">${regions(slide, 'thumb')}</span>
    </button></li>`;
  }
  function renderStrip() {
    strip.innerHTML = deck.slides.map(thumb).join('');
  }
  function select(i, focus = false) {
    current = Math.max(0, Math.min(i, deck.slides.length - 1));
    if (!deck.slides.length) return;
    paint(slideEl, deck.slides[current], 'edit');
    slideEl.setAttribute('aria-label', `Slide ${current + 1} of ${deck.slides.length}`);
    for (const button of strip.querySelectorAll('.solid-thumb')) {
      if (Number(button.dataset.go) === current) button.setAttribute('aria-current', 'true'); else button.removeAttribute('aria-current');
    }
    strip.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' });
    history.replaceState(null, '', `${location.search}#slide-${current + 1}`);
    if (focus) slideEl.querySelector('[data-field]')?.focus();
  }
  function renderAll() {
    renderStrip();
    select(current);
    document.querySelector('[data-present]').disabled = !deck.slides.length;
  }

  // Saving: every change is on the device first, then in the pod. A deck
  // opened without one stays on the device until it is saved somewhere.
  const syncMark = (kind, iconName, text) => `<span class="solid-sync solid-sync-${kind}">${icon(iconName, 'solid-sync-icon')}<span class="solid-sync-text">${text}</span></span>`;
  let local = params.has('new');
  function changed() {
    if (local) { syncEl.innerHTML = syncMark('local', 'hard-drive', 'on this device only'); return; }
    if (state === 'offline') { syncEl.innerHTML = syncMark('offline', 'cloud-off', 'offline · waiting to sync'); return; }
    syncEl.innerHTML = syncMark('pending solid-sync-busy', 'upload-cloud', 'syncing…');
    clearTimeout(changed.timer);
    changed.timer = setTimeout(() => { syncEl.innerHTML = syncMark('synced', 'check', `saved to ${deck.folder || 'Studio'}`); }, 900);
  }

  // Editing text in place; the thumbnail follows.
  slideEl.addEventListener('input', event => {
    const field = event.target.closest('[data-field]');
    if (!field) return;
    deck.slides[current][field.dataset.field] = field.textContent;
    strip.children[current].outerHTML = thumb(deck.slides[current], current);
    changed();
  });
  titleInput.addEventListener('change', () => {
    deck.title = titleInput.value;
    document.title = `${deck.title} · Presenter · Solid Workbench`;
    changed();
  });

  // The filmstrip: a slide to edit, and arrow keys between slides.
  strip.addEventListener('click', event => {
    const button = event.target.closest('[data-go]');
    if (!button) return;
    select(Number(button.dataset.go));
    if (!matchMedia('(min-width: 40rem)').matches) document.querySelector('#presenter-slides [data-solid-side-close]').click();
  });
  strip.addEventListener('keydown', event => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    select(current + step);
    strip.querySelector('[aria-current]')?.focus();
  });

  // New slides go after the one in view; a view slide asks what to show.
  const viewDialog = document.getElementById('view-dialog');
  document.addEventListener('click', event => {
    const add = event.target.closest('[data-new-slide]');
    if (!add) return;
    add.closest('.solid-menu').hidePopover();
    const layout = add.dataset.newSlide;
    deck.slides.splice(current + 1, 0, layout === 'view' ? { layout, title: '' } : { layout, title: '', text: '' });
    current += deck.slides.length === 1 ? 0 : 1;
    renderAll();
    changed();
    if (layout === 'view') viewDialog.showModal(); else slideEl.querySelector('[data-field]').focus();
  });
  slideEl.addEventListener('click', event => {
    if (event.target.closest('[data-choose-view]')) viewDialog.showModal();
  });
  viewDialog.addEventListener('click', event => {
    const choice = event.target.closest('[data-view-choice]');
    if (!choice) return;
    deck.slides[current].view = view(choice.dataset.viewChoice, choice.dataset.viewSource);
    viewDialog.close();
    renderAll();
    changed();
  });

  // This slide: move, duplicate, delete.
  const menuAction = (selector, act) => document.querySelector(selector)?.addEventListener('click', event => {
    event.target.closest('.solid-menu').hidePopover();
    if (deck.slides.length) { act(); renderAll(); changed(); }
  });
  for (const button of document.querySelectorAll('[data-move]')) {
    button.addEventListener('click', () => {
      button.closest('.solid-menu').hidePopover();
      const to = current + Number(button.dataset.move);
      if (to < 0 || to >= deck.slides.length) return;
      deck.slides.splice(to, 0, deck.slides.splice(current, 1)[0]);
      current = to;
      renderAll();
      changed();
    });
  }
  menuAction('[data-duplicate]', () => { deck.slides.splice(current + 1, 0, structuredClone(deck.slides[current])); current++; });
  menuAction('[data-delete-slide]', () => {
    const [gone] = deck.slides.splice(current, 1);
    current = Math.min(current, deck.slides.length - 1);
    SolidWorkbenchDesign.notify(gone.title ? `“${gone.title}” is gone from the deck.` : 'The slide is gone from the deck.', { title: 'Slide deleted' });
  });

  // Background: one colour for the deck, from the palette or any colour.
  const preview = document.querySelector('[data-background-preview]');
  const colours = document.querySelector('[data-background-colours]');
  function setBackground(value) {
    deck.background = value;
    preview.style.setProperty('--presenter-bg', value);
    renderAll();
    changed();
  }
  document.getElementById('background-dialog').addEventListener('toggle', event => {
    if (event.newState !== 'open') return;
    preview.style.setProperty('--presenter-bg', deck.background);
    const radio = colours.querySelector(`input[type=radio][value="${deck.background}"]`);
    if (radio) radio.checked = true;
  });
  colours.addEventListener('change', event => {
    if (event.target.matches('input[type=radio]')) setBackground(event.target.value);
  });

  // Presenting on this screen: full screen where the browser allows, else
  // the window. Arrow keys, space, a click or a swipe go on; Escape ends.
  const show = document.querySelector('[data-show]');
  const showSlide = show.querySelector('[data-show-slide]');
  const count = show.querySelector('[data-show-count]');
  let showing = 0;
  function showAt(i) {
    showing = Math.max(0, Math.min(i, deck.slides.length - 1));
    paint(showSlide, deck.slides[showing], 'show');
    showSlide.setAttribute('aria-label', `Slide ${showing + 1} of ${deck.slides.length}`);
    count.textContent = `${showing + 1} / ${deck.slides.length}`;
  }
  function present() {
    show.hidden = false;
    showAt(current);
    show.focus();
    show.requestFullscreen?.().catch(() => {});
  }
  function endShow() {
    if (show.hidden) return;
    show.hidden = true;
    showSlide.innerHTML = '';
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    select(showing);
    document.querySelector('[data-present]').focus();
  }
  document.querySelector('[data-present]').addEventListener('click', present);
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) endShow(); });
  show.addEventListener('keydown', event => {
    const step = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ' ': 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 }[event.key];
    if (step && !event.target.closest('button')) { event.preventDefault(); showAt(showing + step); }
    if (event.key === 'Home') showAt(0);
    if (event.key === 'End') showAt(deck.slides.length - 1);
    if (event.key === 'Escape') endShow();
  });
  show.addEventListener('click', event => {
    const step = event.target.closest('[data-show-step]');
    if (step) showAt(showing + Number(step.dataset.showStep));
    else if (event.target.closest('[data-show-end]')) endShow();
    else if (!event.target.closest('.presenter-region-view')) showAt(showing + 1);
  });
  let touchX = null;
  show.addEventListener('pointerdown', event => { touchX = event.pointerType === 'touch' ? event.clientX : null; });
  show.addEventListener('pointerup', event => {
    if (touchX !== null && Math.abs(event.clientX - touchX) > 50) showAt(showing + (event.clientX < touchX ? 1 : -1));
  });
  show.addEventListener('pointermove', () => {
    show.dataset.pointer = '';
    clearTimeout(show.pointerTimer);
    show.pointerTimer = setTimeout(() => delete show.dataset.pointer, 2000);
  });

  // Opened without a deck: a new one on this device, starting from a
  // template, until it is saved to a pod.
  const picker = document.querySelector('[data-picker]');
  if (params.has('new')) {
    deck.title = 'Untitled deck';
    deck.slides = [];
    titleInput.value = deck.title;
    document.querySelector('.presenter-header .solid-context').textContent = 'Presenter';
    document.querySelector('[data-save-item]').hidden = false;
    document.querySelector('[data-files-item]').hidden = true;
    picker.hidden = false;
    slideEl.hidden = true;
    changed();
    current = 0;
    picker.querySelector('[data-templates]').innerHTML = TEMPLATES.map((template, i) => `<li><button type="button" class="presenter-template" data-template="${i}">
      <span class="presenter-slide" data-layout="${template.slides[1]?.layout || 'title'}" style="--presenter-bg: ${deck.background}">${regions({ ...template.slides[1] || template.slides[0], title: template.slides[1]?.title || template.name }, 'template')}</span>
      <span class="presenter-template-name">${esc(template.name)}</span>
      <span class="presenter-template-note">${esc(template.note)} · ${template.slides.length} ${template.slides.length === 1 ? 'slide' : 'slides'}</span>
    </button></li>`).join('');
    picker.addEventListener('click', event => {
      const choice = event.target.closest('[data-template]');
      if (!choice) return;
      deck.slides = structuredClone(TEMPLATES[choice.dataset.template].slides);
      picker.hidden = true;
      slideEl.hidden = false;
      current = 0;
      renderAll();
      changed();
      slideEl.querySelector('[data-field]').focus();
    });
    const saveDialog = document.getElementById('save-dialog');
    // Named after its first slide, until it has a name of its own.
    saveDialog.addEventListener('toggle', event => { if (event.newState === 'open') saveDialog.querySelector('[data-save-name]').value = (titleInput.value === 'Untitled deck' && deck.slides[0]?.title.trim()) || titleInput.value; });
    saveDialog.addEventListener('close', () => {
      if (saveDialog.returnValue !== 'save') return;
      local = false;
      deck.title = titleInput.value = saveDialog.querySelector('[data-save-name]').value;
      deck.folder = saveDialog.querySelector('[data-save-folder]').value.split(' / ')[0];
      document.querySelector('.presenter-header .solid-context').textContent = `Presenter · ${saveDialog.querySelector('[data-save-folder]').value}`;
      document.querySelector('[data-save-item]').hidden = true;
      document.querySelector('[data-files-item]').hidden = false;
      changed();
    });
  }

  // A deck that didn't load, with no copy on this device.
  if (state === 'failed') {
    deck.slides = [];
    stage.innerHTML = `<div class="solid-empty">
      <p class="solid-empty-title">The deck didn't load</p>
      <p class="solid-empty-text">studio.example doesn't answer, and this device has no copy of Opening of Werkplaats West. Decks you have opened here before open without the pod.</p>
      <div class="solid-actions"><a class="solid-button solid-button-primary" href="presenter.html?state=failed">Try again</a><a class="solid-button" href="files.html">Show in Files</a></div>
    </div>`;
    syncEl.innerHTML = '';
  }

  if (state === 'offline') changed();
  if (state !== 'failed' && !params.has('new')) renderAll();
  else { renderStrip(); document.querySelector('[data-present]').disabled = true; }
  // Phones start on the slide, with the filmstrip a tap away.
  if (!matchMedia('(min-width: 40rem)').matches) document.querySelector('#presenter-slides [data-solid-side-close]').click();
})();
