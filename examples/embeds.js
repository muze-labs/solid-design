// Example pages only: the host side of embeds, the small live views apps
// offer of what they hold: home screen widgets, views in notebooks.
//
// An app's manifest lists its embeds: the page that draws each one (on the
// app's own domain), what it shows (a file, one thing in a file, or nothing:
// the app itself) and the sizes it supports, on the launcher's grid:
//
//   small 1×1 · medium 2×2 · wide 4×2 · large 4×4
//
// A host gives an embed a box, an iframe, and the embed fills it, adapting
// to its size. Notebooks use the heights of the same scale across the
// column (small, medium, large), plus full: the app's own view.
//
// The embed's address carries only its look: mode (light or dark) and fill,
// the colour of the box as oklch(). Everything else goes over the capability
// bus (see embed-page.js for the messages): the host grants the embed what
// to show and what it may read, and serves those reads with the user's
// session. The embed's code never runs on the host's domain, and the embed
// sees nothing it was not granted.
//
// The host owns the states around the frame: loading (until the embed says
// it is ready), failed (it said so, or did not answer) and blocked (what it
// shows is not shared with you). Embeds on screen load first; the moment
// those are done, the rest start, a few at a time.
//
//   SolidEmbeds.EMBEDS                 the embeds, by 'app/name'
//   SolidEmbeds.forFile(node, address) the embeds that can show a file
//   SolidEmbeds.forView(view)          the embed for a Files view, if any
//   SolidEmbeds.embedsFor(address)     the embeds whose shape fits what it points at
//   SolidEmbeds.forValue(address, { except: ['people'] })  the first, apps left out
//   SolidEmbeds.frame(embed, { source, item })  the HTML of a frame
//   SolidEmbeds.watch(root)            load the frames in root, in turn
(() => {
  const F = window.SolidFiles;
  const Z = window.SolidZett;
  const esc = text => String(text ?? '').replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  const icon = name => `<svg class="ds-icon ds-icon-feather" aria-hidden="true"><use data-solid-href="/assets/feather-icons.svg#${name}"></use></svg>`;
  const SIZES = ['small', 'medium', 'wide', 'large'];

  // The embed pages live on another origin, as an app's would: here the
  // same server under its other name, so the browser keeps them apart.
  const ORIGIN = `${location.protocol}//${location.hostname === 'localhost' ? '127.0.0.1' : 'localhost'}${location.port ? `:${location.port}` : ''}`;
  const PAGE = `${ORIGIN}${location.pathname.replace(/[^/]*$/, '')}embed.html`;

  const files = address => `files.html?folder=${encodeURIComponent(address.replace(/[^/]*$/, ''))}`;
  const notebookId = address => ({ 'Opening%20budget.ttl': 'opening', 'Kick-off%20notes.ttl': 'kickoff', 'Holiday%20costs.ttl': 'holiday', 'Rota.ttl': 'rota' })[address.split('/').pop()];
  const EMBEDS = {
    'agenda/next': { app: 'Agenda', label: 'next events', icon: 'calendar', shows: 'file', sizes: SIZES, size: 'wide', href: () => '#screens' },
    'people/book': { app: 'People', label: 'address book', icon: 'users', shows: 'file', sizes: SIZES, size: 'medium', href: ({ node }) => node?.book ? `contacts.html?book=${node.book}` : 'contacts.html' },
    'people/person': { app: 'People', label: 'person', icon: 'user', shows: 'item', sizes: ['small', 'medium', 'wide'], size: 'medium', href: () => 'contacts.html' },
    'photos/photo': { app: 'Photos', label: 'photo', icon: 'image', shows: 'file', sizes: SIZES, size: 'medium', href: ({ source }) => files(source) },
    'documents/cover': { app: 'Documents', label: 'document', icon: 'file', shows: 'file', sizes: ['medium', 'wide', 'large'], size: 'medium', href: ({ source }) => files(source) },
    'notebook/value': { app: 'Notebook', label: 'value', icon: 'hash', shows: 'item', sizes: ['small', 'medium', 'wide'], size: 'medium', href: ({ source, item }) => `notebook.html?file=${encodeURIComponent(source)}#nb-${notebookId(source)}-${item}` },
    'agenda/event': { app: 'Agenda', label: 'event', icon: 'calendar', shows: 'item', sizes: ['small', 'medium', 'wide'], size: 'small', href: ({ item }) => `zett.html?file=${encodeURIComponent(item.split('#')[0])}` },
    'presenter/slides': { app: 'Presenter', label: 'slides', icon: 'airplay', shows: 'file', sizes: ['medium', 'wide', 'large'], size: 'medium', href: ({ source }) => files(source) },
    'files/folder': { app: 'Files', label: 'folder', icon: 'folder', shows: 'file', sizes: ['medium', 'wide', 'large'], size: 'wide', href: ({ source }) => `files.html?folder=${encodeURIComponent(source)}` },
    'clock/time': { app: 'Clock', label: 'clock', icon: 'clock', shows: 'app', sizes: ['small', 'medium', 'wide'], size: 'medium', href: () => '#screens' },
    'weather/today': { app: 'Weather', label: 'weather', icon: 'sun', shows: 'app', sizes: ['small', 'medium', 'wide'], size: 'medium', href: () => '#screens' }
  };

  // Shapes: what data an embed can show, as its manifest declares it, or
  // else its app's manifest (the media types the app takes). A real host
  // matches SHACL shapes against the data; these are the same idea, small:
  //
  //   node       one thing in a file: its class, and the properties it must have
  //   resource   a file holding things of a class (an agenda, an address book)
  //   file       a file of these media types
  //   container  a folder
  const SHAPES = {
    'agenda/event': { node: { class: 'schema:Event', requires: ['schema:name', 'schema:startDate'] } },
    'agenda/next': { resource: { contains: 'schema:Event' } },
    'people/person': { node: { class: 'vcard:Individual', requires: ['vcard:fn'] } },
    'people/book': { resource: { contains: 'vcard:Individual' } },
    // Documents also opens annotations (Turtle); its cover only shows PDFs.
    'documents/cover': { file: { types: ['application/pdf'] } },
    'files/folder': { container: true }
    // photos/photo and presenter/slides: none of their own; their apps take
    // image/* and application/pdf.
  };
  const APP_OF = { 'photos/photo': 'photos', 'documents/cover': 'documents', 'presenter/slides': 'presenter' };
  const shapeOf = name => SHAPES[name] || (F.APPS[APP_OF[name]] && { file: { types: F.APPS[APP_OF[name]].types } });
  const typeMatches = (type, patterns) => patterns.some(pattern => pattern === type || (pattern.endsWith('/*') && type.startsWith(pattern.slice(0, -1))));

  // Whether what an address points at fits a shape.
  function fits(shape, address) {
    const [resource, fragment] = address.split('#');
    if (shape.node) {
      if (!fragment) return false;
      Z?.subjectsOf(resource);
      const subject = Z?.find(address)?.subject;
      return Boolean(subject) && subject.type === shape.node.class
        && (shape.node.requires || []).every(term => subject.props.some(([each]) => each === term));
    }
    if (fragment) return false;
    const node = F.find(address);
    if (!node) return false;
    if (shape.container) return node.kind === 'folder';
    if (shape.file) return node.kind !== 'folder' && typeMatches(F.typeOf(node), shape.file.types);
    if (shape.resource) return node.kind !== 'folder' && F.typeOf(node) === 'text/turtle' && (Z?.subjectsOf(address) || []).some(subject => subject.type === shape.resource.contains);
    return false;
  }
  // The embeds that can show what an address points at, most specific
  // first: one thing, then what a file holds, then the file, then a folder.
  const ORDER = ['node', 'resource', 'file', 'container'];
  function embedsFor(address) {
    if (!/^https?:/.test(address || '')) return [];
    return Object.keys(EMBEDS).filter(name => shapeOf(name) && fits(shapeOf(name), address))
      .sort((a, b) => ORDER.indexOf(Object.keys(shapeOf(a))[0]) - ORDER.indexOf(Object.keys(shapeOf(b))[0]));
  }
  // The first, as { embed, source, item }: one thing is the item, a file or
  // folder the source.
  function forValue(address, { except = [] } = {}) {
    const embed = embedsFor(address).find(name => !except.some(app => name.startsWith(`${app}/`)));
    if (!embed) return null;
    return address.includes('#') ? { embed, source: '', item: address } : { embed, source: address, item: '' };
  }
  // The embeds that can show a file or folder: for pinning it.
  const forFile = (node, address) => embedsFor(address);
  // The embed for a view a notebook shows.
  const BY_VIEW = { agenda: 'agenda/next', people: 'people/book', photos: 'photos/photo', documents: 'documents/cover', presenter: 'documents/cover' };
  const forView = view => BY_VIEW[view] || null;

  const fileName = address => decodeURIComponent(address.replace(/\/$/, '').split('/').pop());
  // What the host calls the frame while the embed cannot say: the file's
  // title, the person's name, or the app.
  function titleOf(name, source, item) {
    const def = EMBEDS[name];
    if (def.shows === 'app') return def.app;
    if (name === 'people/person' || name === 'agenda/event') return Z?.find(item) ? Z.nameOf(Z.find(item).subject) : fileName(item);
    if (name === 'notebook/value') return item;
    const node = F.find(source);
    return node?.kind === 'folder' ? F.nameOf(source) : node?.title || fileName(source);
  }
  const hrefOf = frameEl => EMBEDS[frameEl.dataset.embed].href({ node: F.find(frameEl.dataset.source), source: frameEl.dataset.source, item: frameEl.dataset.item });

  function frame(name, { source = '', item = '' } = {}) {
    const title = titleOf(name, source, item);
    return `<div class="solid-embed-frame" data-embed="${esc(name)}" data-source="${esc(source)}" data-item="${esc(item)}" data-title="${esc(title)}" data-state="waiting">
      <iframe class="solid-embed-iframe" title="${esc(`${EMBEDS[name].app}: ${title}`)}" sandbox="allow-scripts allow-same-origin" referrerpolicy="no-referrer"></iframe>
      <div class="solid-embed-state" role="status">${stateHTML(name, 'loading', title)}</div>
    </div>`;
  }

  // The states, drawn by the host, so they can be trusted.
  function stateHTML(name, state, title, { reason = '', source = '', href = '' } = {}) {
    const def = EMBEDS[name];
    if (state === 'failed') {
      return `<span class="solid-embed-state-icon">${icon('alert-triangle')}</span>
        <span class="solid-embed-state-text"><span class="solid-embed-state-title">${esc(def.app)} did not load</span><span class="solid-embed-state-note">${esc(reason)}</span></span>
        <span class="solid-embed-state-actions">
          <button type="button" class="solid-embed-state-action" data-embed-retry aria-label="Try ${esc(def.app.toLowerCase())} again">${icon('rotate-cw')}<span>try again</span></button>
          <a class="solid-embed-state-action solid-embed-state-open" href="${esc(href)}">${icon('external-link')}<span>open ${esc(def.app.toLowerCase())}</span></a>
        </span>
        <span class="solid-embed-state-label">${esc(title)}</span>`;
    }
    if (state === 'blocked') {
      return `<span class="solid-embed-state-icon">${icon('lock')}</span>
        <span class="solid-embed-state-text"><span class="solid-embed-state-title">Not shared with you</span><span class="solid-embed-state-note">${esc(fileName(source))} is at ${esc(source.replace(/^https:\/\//, '').replace(/[^/]*$/, ''))}. Ask its owner for access.</span></span>
        <span class="solid-embed-state-label">${esc(title)}</span>`;
    }
    return `<span class="solid-progress" aria-hidden="true">${'<span class="solid-progress-dot"></span>'.repeat(5)}</span>
      <span class="solid-embed-state-icon">${icon(def.icon)}</span>
      <span class="solid-sr-only">Loading ${esc(title)}</span>
      <span class="solid-embed-state-label">${esc(title)}</span>`;
  }
  function setState(frameEl, state, details = {}) {
    frameEl.dataset.state = state;
    if (state === 'ready') return;
    frameEl.querySelector('.solid-embed-state').innerHTML = stateHTML(frameEl.dataset.embed, state, frameEl.dataset.title, { ...details, source: frameEl.dataset.source, href: hrefOf(frameEl) });
  }

  // The look the embed gets: light or dark as the frame shows, and the
  // frame's colour as oklch().
  function look(frameEl) {
    let probe = frameEl.querySelector(':scope > .solid-embed-probe');
    if (!probe) {
      probe = document.createElement('span');
      probe.className = 'solid-embed-probe';
      probe.hidden = true;
      frameEl.append(probe);
    }
    probe.style.color = 'light-dark(rgb(0, 0, 0), rgb(255, 255, 255))';
    const mode = getComputedStyle(probe).color === 'rgb(255, 255, 255)' ? 'dark' : 'light';
    probe.style.color = `oklch(from ${getComputedStyle(frameEl).backgroundColor} l c h)`;
    const [l = 0, c = 0, h = 0] = (getComputedStyle(probe).color.match(/oklch\(([^)]*)\)/)?.[1] || '').split(/\s+/).map(n => Number.parseFloat(n) || 0);
    const fill = `oklch(${+l.toFixed(3)} ${+c.toFixed(3)} ${c < 0.001 ? 0 : +h.toFixed(1)})`;
    return `${PAGE}?embed=${encodeURIComponent(frameEl.dataset.embed)}&mode=${mode}&fill=${encodeURIComponent(fill)}`;
  }

  // Serving reads, with the user's session. Here: the pretend pods.
  function serve(address) {
    if (address.includes('#')) {
      const found = Z?.find(address);
      if (!found) return null;
      const value = term => Z.valueOf(found.subject, term);
      return { kind: 'subject', type: found.subject.type, name: Z.nameOf(found.subject), role: value('vcard:role'), organisation: value('vcard:organization-name'), email: value('vcard:hasEmail')?.replace(/^mailto:/, ''), start: value('schema:startDate'), place: value('schema:location'), description: value('schema:description') };
    }
    const node = F.find(address);
    if (!node) return null;
    if (node.kind === 'folder') {
      const { folders, files: inside } = F.list(address);
      const items = [...[...inside].sort((a, b) => (b.modified || '').localeCompare(a.modified || '')), ...folders];
      return { kind: 'folder', name: F.nameOf(address), items: items.map(each => ({ name: each.name, icon: F.kindOf(each, F.join(address, each)).icon, note: F.note(each, F.join(address, each)) })) };
    }
    return { kind: 'file', name: node.name, title: node.title, preview: node.preview && new URL(node.preview, location.href).href, pages: node.pages?.length, facts: node.facts };
  }

  function start(frameEl) {
    const iframe = frameEl.querySelector('iframe');
    const src = look(frameEl);
    frameEl.dataset.src = src;
    setState(frameEl, 'loading');
    clearTimeout(frameEl.solidTimer);
    // An embed that does not answer has failed.
    frameEl.solidTimer = setTimeout(() => {
      if (frameEl.dataset.state === 'loading') { setState(frameEl, 'failed', { reason: 'It did not answer.' }); pump(); }
    }, 10000);
    iframe.onload = () => connect(frameEl);
    // A fresh page each time, also when the address is the same.
    if (iframe.getAttribute('src') === src) iframe.contentWindow?.location.replace(src); else iframe.src = src;
  }

  function connect(frameEl) {
    const iframe = frameEl.querySelector('iframe');
    const channel = new MessageChannel();
    frameEl.solidPort?.close();
    frameEl.solidPort = channel.port1;
    const { embed: name, source, item } = frameEl.dataset;
    const def = EMBEDS[name];
    const granted = [source, item].filter(Boolean);
    const send = message => channel.port1.postMessage(message);
    channel.port1.onmessage = ({ data }) => {
      if (data.type === 'hello') {
        if (data.embed !== name) return;
        send({ type: 'grant', design: SolidExampleDesign.get(), show: { source, item }, read: data.wants?.includes('read') ? granted : [], open: Boolean(data.wants?.includes('open')) });
      } else if (data.type === 'read') {
        // Only what was granted; a pretend network takes a moment.
        const allowed = granted.includes(data.address);
        const found = allowed ? serve(data.address) : null;
        setTimeout(() => {
          if (allowed && !found && frameEl.dataset.state === 'loading') { setState(frameEl, 'blocked'); pump(); }
          send({ type: 'result', id: data.id, status: found ? 200 : 403, data: found });
        }, 250 + Math.random() * 700);
      } else if (data.type === 'ready') {
        if (frameEl.dataset.state !== 'loading') return;
        setState(frameEl, 'ready');
        iframe.title = `${def.app}: ${data.label || frameEl.dataset.title}`;
        pump();
      } else if (data.type === 'failed') {
        setState(frameEl, 'failed', { reason: data.reason });
        pump();
      } else if (data.type === 'open') {
        location.assign(hrefOf(frameEl));
      }
    };
    iframe.contentWindow?.postMessage({ protocol: 'solid-embed', version: 1, type: 'connect' }, ORIGIN, [channel.port2]);
  }

  // Loading in turn: what is on screen first; once none of that is still
  // loading, the rest, three at a time. A sliver at the edge, such as the
  // next home screen peeking in, is not on screen.
  const frames = new Set();
  document.addEventListener('solid-design-change', ({detail}) => {
    for (const frame of frames) {
      if (frame.isConnected) {
        frame.solidPort?.postMessage({type: 'changed', design: detail.language});
      }
    }
  });
  const onScreen = new Set();
  const measured = new WeakSet();
  const seen = new IntersectionObserver(entries => {
    for (const entry of entries) {
      measured.add(entry.target);
      const { width, height } = entry.intersectionRect;
      if (entry.isIntersecting && width >= 32 && height >= 32) onScreen.add(entry.target); else onScreen.delete(entry.target);
    }
    pump();
  }, { threshold: [0, 0.1, 0.25, 0.5, 1] });
  function pump() {
    for (const frameEl of frames) {
      if (!frameEl.isConnected) { frames.delete(frameEl); onScreen.delete(frameEl); seen.unobserve(frameEl); }
    }
    for (const frameEl of onScreen) if (frameEl.dataset.state === 'waiting') start(frameEl);
    if ([...frames].some(frameEl => !measured.has(frameEl) || (onScreen.has(frameEl) && frameEl.dataset.state === 'loading'))) return;
    let loading = [...frames].filter(frameEl => frameEl.dataset.state === 'loading').length;
    for (const frameEl of frames) {
      if (loading >= 3) break;
      if (frameEl.dataset.state === 'waiting' && frameEl.checkVisibility()) { start(frameEl); loading++; }
    }
  }
  function watch(root = document) {
    for (const frameEl of root.querySelectorAll('.solid-embed-frame')) {
      if (frames.has(frameEl)) continue;
      frames.add(frameEl);
      seen.observe(frameEl);
    }
  }

  // Try again; and a new look (light or dark, accent) reloads what has loaded.
  document.addEventListener('click', event => {
    const retry = event.target.closest('[data-embed-retry]');
    if (retry) start(retry.closest('.solid-embed-frame'));
  });
  function relook() {
    for (const frameEl of frames) {
      if (frameEl.dataset.state !== 'waiting' && frameEl.isConnected && look(frameEl) !== frameEl.dataset.src) start(frameEl);
    }
  }
  new MutationObserver(relook).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', relook);

  window.SolidEmbeds = { EMBEDS, SHAPES, SIZES, forFile, forView, forValue, embedsFor, frame, watch };
})();
