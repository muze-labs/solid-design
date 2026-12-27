// Example only: the app side of an embed. In the real world each app serves
// its own embed pages on its own domain; this one page stands in for all of
// them (embed.html?embed=agenda/next is "the agenda app's next events").
//
// The page knows only its look from its address: mode (light or dark) and
// fill (the oklch() colour it is shown on). The rest comes over the
// capability bus, a MessageChannel the host hands over:
//
//   host  → embed  connect  (window message, with the port)
//   embed → host   hello    { embed, wants: ['show', 'read', 'open'] }
//   host  → embed  grant    { design, show: { source, item }, read: [addresses], open }
//   embed → host   read     { id, address }
//   host  → embed  result   { id, status, data }   200, or 403 / 404
//   embed → host   ready    { label }
//   embed → host   failed   { reason }
//   embed → host   open     {}                     the host decides where
//   host  → embed  changed  { address } or { design }
//
// The host never runs the embed's code and the embed never sees the host's
// session: it reads only what it was granted, through the host.
(() => {
  const params = new URLSearchParams(location.search);
  const name = params.get('embed') || '';
  const fill = params.get('fill');
  if (fill && CSS.supports('color', fill)) document.body.style.setProperty('--solid-accent', fill);

  const esc = text => String(text ?? '').replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  const icon = id => `<svg class="ds-icon ds-icon-feather" aria-hidden="true"><use data-solid-href="/assets/feather-icons.svg#${id}"></use></svg>`;
  const initials = text => String(text).split(/\s+/).filter(word => /^[A-Z0-9]/.test(word)).slice(0, 2).map(word => word[0]).join('') || String(text)[0];
  const shell = (kind, { small = '', main = '', label = '', image = '', cover = false }) => `<a class="solid-embed" href="#" data-open>
      <span class="solid-embed-body solid-embed-${kind}${cover ? ' solid-embed-cover' : ''}">
        ${image ? `<img class="solid-embed-image" src="${esc(image)}" alt="">` : ''}
        <span class="solid-embed-small">${small}</span>
        <span class="solid-embed-main">${main}</span>
        ${label ? `<span class="solid-embed-label">${esc(label)}</span>` : ''}
      </span>
    </a>`;
  const count = n => n ? `<span class="solid-embed-count">${n}</span>` : '';
  const titleOf = file => file.title || file.name.replace(/\.[a-z]+$/i, '');

  // What each embed needs read, and how it draws what it read.
  const EMBEDS = {
    'agenda/next': {
      reads: show => [show.source],
      draw: (show, [file]) => {
        const events = (file.facts?.events || []).map(event => { const [when, ...what] = event.split(' · '); return { when, what: what.join(' · ') }; });
        return { label: titleOf(file), html: shell('agenda-next', {
          small: `${icon('calendar')}${count(events.length)}`,
          main: events.length ? `<ul class="solid-embed-list">${events.map(event => `<li><span class="solid-embed-what">${esc(event.what)}</span><span class="solid-embed-text">${esc(event.when)}</span></li>`).join('')}</ul>` : '<span class="solid-embed-text">Nothing planned</span>',
          label: titleOf(file)
        }) };
      }
    },
    'people/book': {
      reads: show => [show.source],
      draw: (show, [file]) => {
        const people = file.facts?.people || [];
        const faces = Array.from({ length: Math.max(people.length, 24) }, (_, i) => people[i % people.length]).filter(Boolean);
        const label = `${titleOf(file)} · ${people.length}`;
        return { label, html: shell('people-book', {
          small: `${icon('users')}${count(people.length)}`,
          main: `<span class="solid-embed-faces" aria-hidden="true">${faces.map((person, i) => `<span class="solid-embed-face" style="--face: ${(i * 37) % 5}">${esc(initials(person))}</span>`).join('')}</span>`,
          label
        }) };
      }
    },
    'people/person': {
      reads: show => [show.item],
      draw: (show, [person]) => ({ label: person.name, html: shell('people-person', {
        small: `<span class="solid-embed-initials">${esc(initials(person.name))}</span>`,
        main: `<span class="solid-embed-initials">${esc(initials(person.name))}</span>
          <span class="solid-embed-lines"><span class="solid-embed-value">${esc(person.name)}</span>
          <span class="solid-embed-text">${esc([person.role, person.organisation].filter(Boolean).join(' · '))}</span>
          ${person.email ? `<span class="solid-embed-text solid-embed-more">${esc(person.email)}</span>` : ''}</span>`,
        label: 'People'
      }) })
    },
    'agenda/event': {
      reads: show => [show.item],
      draw: (show, [event]) => ({ label: `${event.name}, ${event.start || ''}`, html: shell('agenda-event', {
        small: `${icon('calendar')}`,
        main: `<span class="solid-embed-value">${esc(event.name)}</span>
          <span class="solid-embed-text">${esc([event.start, event.place].filter(Boolean).join(' · '))}</span>
          ${event.description ? `<span class="solid-embed-text solid-embed-more">${esc(event.description)}</span>` : ''}`,
        label: 'Agenda'
      }) })
    },
    'photos/photo': {
      reads: show => [show.source],
      draw: (show, [file]) => ({ label: file.name, html: shell('photos-photo', { image: file.preview, cover: true, label: file.name }) })
    },
    'documents/cover': {
      reads: show => [show.source],
      draw: (show, [file]) => ({ label: file.name, html: shell('documents-cover', {
        image: file.preview, cover: true,
        main: file.pages ? `<span class="solid-embed-text solid-embed-pages">${file.pages} pages</span>` : '',
        label: file.name
      }) })
    },
    'presenter/slides': {
      reads: show => [show.source],
      draw: (show, [file]) => ({ label: file.name, html: shell('presenter-slides', {
        image: file.preview, cover: true,
        small: icon('airplay'),
        main: `<span class="solid-embed-text">${icon('play')} ${file.pages ? `${file.pages} slides` : 'slides'}</span>`,
        label: file.name
      }) })
    },
    'notebook/value': {
      reads: show => [show.source],
      draw: (show, [file]) => {
        const value = file.facts?.values?.[show.item] ?? '—';
        return { label: `${show.item}, ${value}`, html: shell('notebook-value', {
          small: `<span class="solid-embed-value">${esc(value)}</span>`,
          main: `<span class="solid-embed-value">${esc(value)}</span><span class="solid-embed-text">${esc(show.item)}</span>`,
          label: titleOf(file)
        }) };
      }
    },
    'files/folder': {
      reads: show => [show.source],
      draw: (show, [folder]) => ({ label: folder.name, html: shell('files-folder', {
        small: `${icon('folder')}${count(folder.items.length)}`,
        main: `<ul class="solid-embed-list solid-embed-files">${folder.items.map(item => `<li>${icon(item.icon).replace('ds-icon ', 'ds-icon solid-embed-icon ')}<span class="solid-embed-what">${esc(item.name)}</span><span class="solid-embed-text">${esc(item.note)}</span></li>`).join('')}</ul>`,
        label: folder.name
      }) })
    },
    'clock/time': {
      reads: () => [],
      draw: () => {
        const now = new Date();
        const time = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
        return { label: time, html: shell('clock-time', {
          small: `<span class="solid-embed-value" data-clock>${time}</span>`,
          main: `<span class="solid-embed-value" data-clock>${time}</span><span class="solid-embed-text">${now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</span>`
        }) };
      }
    },
    'weather/today': {
      reads: () => [],
      // The weather service is out of reach on the first try in a session,
      // so the failed state can be seen; trying again works.
      fails: () => !sessionStorage.getItem('weather-tried') && (sessionStorage.setItem('weather-tried', '1'), 'The weather service did not answer.'),
      draw: () => ({ label: '18°, sunny', html: shell('weather-today', {
        small: `${icon('sun')}<span class="solid-embed-count">18°</span>`,
        main: `<span class="solid-embed-value">18°</span><span class="solid-embed-text">Sunny, 12° tonight</span><span class="solid-embed-text solid-embed-more">Rain on Saturday</span>`,
        label: 'Utrecht'
      }) })
    }
  };
  const embed = EMBEDS[name];

  let port = null;
  let show = null;
  let asked = 0;
  const waiting = new Map();
  const send = message => port?.postMessage(message);
  const read = address => new Promise(resolve => {
    const id = ++asked;
    waiting.set(id, resolve);
    send({ type: 'read', id, address });
  });

  async function draw() {
    const failure = embed.fails?.();
    if (failure) {
      await new Promise(resolve => setTimeout(resolve, 900));
      send({ type: 'failed', reason: failure });
      return;
    }
    const results = await Promise.all(embed.reads(show).map(read));
    // Not readable: the host knows and says so; nothing to draw.
    if (results.some(result => result.status !== 200)) return;
    const { label, html } = embed.draw(show, results.map(result => result.data));
    document.body.innerHTML = html;
    send({ type: 'ready', label });
  }

  window.addEventListener('message', event => {
    if (event.source !== window.parent || event.data?.protocol !== 'solid-embed' || event.data.type !== 'connect' || port) return;
    port = event.ports[0];
    port.onmessage = async ({ data }) => {
      // The widget has a separate origin and cannot read host preferences.
      if (data.type === 'grant' || (data.type === 'changed' && data.design)) {
        try {
          await SolidExampleDesign.set(data.design);
        } catch {
          send({ type: 'failed', reason: 'The design could not load.' });
          return;
        }
        if (data.type === 'changed') return;
      }
      if (data.type === 'grant') {
        show = data.show || {};
        draw();
      } else if (data.type === 'result') {
        waiting.get(data.id)?.(data);
        waiting.delete(data.id);
      } else if (data.type === 'changed') {
        draw();
      }
    };
    if (!embed) {
      send({ type: 'failed', reason: 'This app has no such embed.' });
      return;
    }
    send({ type: 'hello', embed: name, wants: ['show', 'read', 'open'] });
  });

  // Activating the embed asks the host to open the app; where to is the
  // host's call.
  document.addEventListener('click', event => {
    if (!event.target.closest('[data-open]')) return;
    event.preventDefault();
    send({ type: 'open' });
  });

  setInterval(() => {
    const time = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    for (const clock of document.querySelectorAll('[data-clock]')) clock.textContent = time;
  }, 15000);
})();
