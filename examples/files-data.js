// Example pages only: pretend storage pods for the Files example and the file
// picker, shared by Files and People. A real app lists the pods from the
// profile and the folders (Solid containers) from each pod; this one keeps a
// small tree per pod in memory, so changes last until the page reloads.
//
// Places are addresses, as in Solid: https://studio.example/Projects/ is a
// folder, https://studio.example/Projects/Notes.md a file. A pod's top folder
// is its address; there is nothing above it.
//
// Pods are linked to workspaces, like address books: each workspace has its
// linked pods and the one in use. The storage page switches between them.
//
//   SolidFiles.pick({ mode, accept, start, name }) → Promise of an address or null
//
// mode 'open' chooses a file (only kinds in accept, if given), 'save' a
// folder and a new file name, 'folder' a folder.
(() => {
  const KINDS = {
    folder: { label: 'Folder', icon: 'folder' },
    addressbook: { label: 'Address book', icon: 'users' },
    profile: { label: 'Profile', icon: 'user' },
    data: { label: 'Linked data', icon: 'database' },
    markdown: { label: 'Markdown', icon: 'file-text' },
    image: { label: 'Image', icon: 'image' },
    pdf: { label: 'PDF document', icon: 'file' },
    slides: { label: 'Slides', icon: 'airplay' },
    file: { label: 'File', icon: 'file' }
  };
  const today = new Date();
  const daysAgo = n => new Date(today.getFullYear(), today.getMonth(), today.getDate() - n, 9 + n % 8, 15).toISOString();
  const folder = (name, children = [], extra = {}) => ({ name, kind: 'folder', children, modified: daysAgo(3), ...extra });
  const file = (name, kind, size, days, extra = {}) => ({ name, kind, size, modified: daysAgo(days), ...extra });
  // A pretend PDF: its pages, each an image and the text on it.
  const pages = (images, texts) => texts.map((text, i) => ({ image: `images/${images[i % images.length]}.svg`, text }));
  const turtle = (...lines) => ['@prefix vcard: <http://www.w3.org/2006/vcard/ns#> .', '@prefix dct: <http://purl.org/dc/terms/> .', '', ...lines].join('\n');

  const PODS = {
    personal: {
      label: 'personal', address: 'https://sam.example/', owner: 'yours', free: 2e9,
      root: folder('', [
        folder('Agenda', [
          file('family.ttl', 'data', 800, 1, { title: 'Family agenda', facts: { events: ['Saturday 18:30 · Dinner at Lotte\'s', 'Sunday 11:00 · Market with Tom', 'Wednesday · Plants to Lotte'] } })
        ]),
        folder('Contacts', [
          file('family.ttl', 'data', 2100, 9, { title: 'Family', book: 'family', facts: { people: ['Lotte Jansen', 'Tom Jansen', 'Vera de Wit'] } }),
          file('groups.ttl', 'data', 900, 30, { facts: { groups: ['Family', 'Neighbours'] } })
        ]),
        folder('Documents', [
          file('Holiday plans.md', 'markdown', 1200, 2, { text: '# Holiday plans\n\nTwo weeks in the summer, somewhere with a lake.\n\n## To arrange\n\n- Book the cottage before March\n- Ask Lotte to look after the plants\n- Renew the passports\n\nTom suggested the Ardennes again. **Decide by the end of January.**' }),
          file('Tax return 2025.pdf', 'pdf', 214000, 40, { preview: 'images/report.svg', pages: pages(['report', 'letter'], [
            'Tax return 2025. Personal details for Sam Jansen, Utrecht.',
            'Income from work at the studio and from illustration commissions.',
            'Deductions: workshop costs, travel to Werkplaats West, professional books.'
          ]) })
        ]),
        folder('Annotations', [
          file('annual-report.ttl', 'data', 1900, 3, { facts: { annotates: 'https://studio.example/Documents/Annual%20report.pdf', notes: 4, highlights: 2 } }),
          file('kick-off.ttl', 'data', 700, 1, { facts: { annotates: 'https://studio.example/Documents/Studio%20kick-off.pdf', notes: 1, highlights: 0 } })
        ]),
        folder('Notebooks', [
          file('Holiday costs.ttl', 'data', 2200, 2, { notebook: 'holiday', facts: { notebook: true, cells: 6, values: { nights: '14', perNight: '€ 85', cottage: '€ 1,190' } } })
        ]),
        folder('Photos', [
          file('Utrecht.jpg', 'image', 2400000, 20, { preview: 'images/photo.svg' }),
          file('Lake.jpg', 'image', 3100000, 60, { preview: 'images/photo.svg' })
        ]),
        folder('profile', [file('card', 'profile', 3900, 40, { facts: { profile: { name: 'Sam Jansen', storage: ['https://sam.example/', 'https://studio.example/'] } }, source: turtle('@prefix foaf: <http://xmlns.com/foaf/0.1/> .', '@prefix pim: <http://www.w3.org/ns/pim/space#> .', '', '<#me> a foaf:Person ;', '  foaf:name "Sam Jansen" ;', '  pim:storage <https://sam.example/>, <https://studio.example/> .') })]),
        folder('public', []),
        folder('settings', [
          file('prefs.ttl', 'data', 700, 14, { source: turtle('<#prefs> dct:title "Preferences" .') }),
          file('files-index.ttl', 'data', 6100, 0, { index: true }),
          file('publicTypeIndex.ttl', 'data', 1200, 14, { source: turtle('@prefix solid: <http://www.w3.org/ns/solid/terms#> .', '', '<#contacts> a solid:TypeRegistration ;', '  solid:forClass vcard:AddressBook ;', '  solid:instance </Contacts/family.ttl> .') })
        ])
      ])
    },
    studio: {
      label: 'studio', address: 'https://studio.example/', owner: 'yours', free: 25e6,
      root: folder('', [
        folder('Contacts', [
          // Made for new clients, and nobody in it yet.
          file('clients.ttl', 'data', 300, 1, { title: 'Clients', book: 'clients', facts: { addressBook: true, people: [] } }),
          file('studio.ttl', 'data', 5400, 0, { title: 'Studio address book', book: 'studio', facts: { people: ['Ada de Vries', 'Bea van Dijk', 'Dewi Prins', 'Julia Hendriks', 'Mila Bos', 'Sara Meijer', 'Vince Kok'] } }),
          file('werkplaats.ttl', 'data', 4300, 2, { title: 'Werkplaats West suppliers', book: 'werkplaats', facts: { people: ['3D Print Lab', 'Amir Bakker', 'Bram Visser', 'Jesse de Boer', 'Mo Yilmaz', 'Vera de Wit'] } })
        ]),
        folder('Documents', [
          file('Opening plan.md', 'markdown', 2300, 0, { text: '# Opening plan\n\nWerkplaats West opens on **14 March**. Neighbours, partners and everyone who helped build it are invited to see the space and try the machines.\n\n## Programme\n\n- 10:00 Welcome in the main hall\n- 10:30 Tours of the wood and print workshops, every half hour\n- 12:30 Lunch from the food truck\n- 16:00 Drinks on the roof\n\n## Who does what\n\nWerkplaats West sets up the print lab and the safety corner. Studio Noord brings the posters and the signs. Atelier Zuid runs the tours.\n\nQuestions go to Ada.' }),
          file('Annual report.pdf', 'pdf', 482000, 12, { preview: 'images/report.svg', pages: pages(['report', 'chart', 'letter'], [
            'Annual report. The year of Studio Noord, Werkplaats West and Atelier Zuid.',
            'Visitors per month. The opening in March brought the most visitors.',
            'A word from the board: thanks to everyone who helped build the workshop.',
            'Projects: the print lab, the wood workshop and the summer school.',
            'Finances: income from courses, rentals and the municipal grant.',
            'Plans for next year: a second print lab and a longer opening.'
          ]) }),
          file('Letter to the council.pdf', 'pdf', 96000, 5, { preview: 'images/letter.svg', pages: pages(['letter'], [
            'To the municipal council. Request for support of Werkplaats West.',
            'We ask the council to extend the grant for the opening year.'
          ]) }),
          file('Studio kick-off.pdf', 'slides', 1260000, 1, { preview: 'images/slides.svg', pages: pages(['slides', 'chart'], [
            'Studio kick-off. Welcome, everyone.',
            'Where we stand: visitors, members, money.',
            'The opening of Werkplaats West on 14 March.',
            'Who does what in the coming months.',
            'Questions?'
          ]) }),
          file('Visitors.svg', 'image', 3100, 4, { preview: 'images/chart.svg' })
        ], { modified: daysAgo(0) }),
        folder('Notebooks', [
          file('Opening budget.ttl', 'data', 7400, 0, { notebook: 'opening', facts: { notebook: true, cells: 15, values: { visitors: '120', ticket: '€ 5', printLab: '€ 350', income: '€ 600', balance: '€ 250' } } }),
          file('Kick-off notes.ttl', 'data', 3100, 1, { notebook: 'kickoff', facts: { notebook: true, cells: 5 } })
        ]),
        folder('Projects', [
          folder('Werkplaats West', [
            file('Floor plan.svg', 'image', 8800, 3, { preview: 'images/chart.svg' }),
            file('Suppliers.ttl', 'data', 1800, 6, { title: 'Project suppliers', facts: { people: ['3D Print Lab', 'Bram Visser', 'Houthandel Noord', 'Mo Yilmaz'] } }),
            // Holds both guests and a programme; changed after the index was last updated.
            file('Opening.ttl', 'data', 2600, 0, { title: 'Opening of Werkplaats West', changedSinceIndex: true, facts: {
              people: ['Ada de Vries', 'Bram Visser', 'Kim Laan', 'Noor El Amrani'],
              events: ['14 March 10:00 · Welcome in the main hall', '14 March 10:30 · Tours of the workshops', '14 March 16:00 · Drinks on the roof']
            } }),
            file('Notes.md', 'markdown', 640, 1, { text: 'Order the plywood before Friday.\n\nAsk Bram about the lighting for the print lab, and whether the extraction fan is in yet.' })
          ]),
          folder('Atelier Zuid', [])
        ])
      ])
    },
    atelier: {
      label: 'atelier zuid', address: 'https://atelier-zuid.example/', owner: 'shared by Julia Hendriks', ownerName: 'Julia Hendriks', readOnly: true,
      root: folder('', [
        // Listed, but not shared with you: you see that it is there, not what it holds.
        folder('Clients', [file('Offer.pdf', 'pdf', 120000, 2)], { blocked: true }),
        folder('Team', [
          file('contacts.ttl', 'data', 3300, 4, { title: 'Atelier Zuid team', book: 'atelier', facts: { people: ['Ada de Vries', 'Anouk Smit', 'Daan Mulder', 'Julia Hendriks', 'Sam Jansen'] } }),
          file('agenda.ttl', 'data', 1400, 1, { title: 'Atelier Zuid agenda', facts: { events: ['Monday · Workshop day', 'Wednesday · Client visits', 'Friday 16:00 · Show and tell'] } })
        ]),
        folder('Notebooks', [
          // Its Notebook view fails the first time, to show try again.
          file('Rota.ttl', 'data', 1600, 3, { flaky: true, notebook: 'rota', facts: { notebook: true, cells: 4 } })
        ]),
        file('Schedule.md', 'markdown', 900, 1, { text: '# Schedule\n\n- Monday: workshop day\n- Wednesday: client visits\n- Friday: show and tell at 16:00' })
      ])
    }
  };
  // Media types, as the folder listing gives them.
  function typeOf(node) {
    if (node.type) return node.type;
    if (node.kind === 'data' || node.kind === 'profile') return 'text/turtle';
    const ext = node.name.includes('.') ? node.name.split('.').pop().toLowerCase() : '';
    return { md: 'text/markdown', txt: 'text/plain', ttl: 'text/turtle', svg: 'image/svg+xml', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', pdf: 'application/pdf', json: 'application/json' }[ext] || 'application/octet-stream';
  }
  const textual = type => type.startsWith('text/') || ['image/svg+xml', 'application/json'].includes(type);
  const typeMatches = (type, patterns) => patterns.some(pattern => pattern === type || (pattern.endsWith('/*') && type.startsWith(pattern.slice(0, -1))));

  // Apps, as their manifests declare them: the media types they open and,
  // for linked data, the shapes they look for. Matching a shape reads the
  // file and says what the app finds in it; here the files carry what they
  // hold (facts) so the example can pretend. Built-in views follow the apps:
  // text for any text, Zett for any linked data. href: the app's example page.
  const people = n => `${n} ${n === 1 ? 'person' : 'people'}`;
  const APPS = {
    // A Markdown editor is planned; until then Markdown shows as text and rendered.
    markdown: { label: 'Markdown', icon: 'file-text', types: ['text/markdown', 'text/plain'], noun: 'Text' },
    notebook: {
      label: 'Notebook', icon: 'book-open', href: 'notebook.html', types: ['text/turtle'],
      find: node => node.facts?.notebook ? { noun: 'Notebook', count: node.facts.cells, unit: n => `${n} cells` } : null
    },
    photos: { label: 'Photos', icon: 'image', types: ['image/*'], noun: 'Image' },
    documents: {
      label: 'Documents', icon: 'file', types: ['application/pdf', 'text/turtle'],
      find: node => {
        if (typeOf(node) === 'application/pdf') return { noun: 'Document', specific: false };
        const facts = node.facts || {};
        return facts.annotates ? { noun: 'Annotations', count: facts.notes + facts.highlights, unit: () => annotationText(facts) } : null;
      }
    },
    presenter: { label: 'Presenter', icon: 'airplay', types: ['application/pdf'], find: node => node.kind === 'slides' ? { noun: 'Slides' } : null },
    people: {
      label: 'People', icon: 'users', href: 'contacts.html', types: ['text/turtle'],
      find: node => {
        const facts = node.facts || {};
        if (facts.people?.length || facts.addressBook) return { noun: 'Address book', count: facts.people?.length || 0, unit: people };
        if (facts.groups?.length) return { noun: 'Contact groups', count: facts.groups.length, unit: n => `${n} ${n === 1 ? 'group' : 'groups'}` };
        return null;
      }
    },
    agenda: {
      label: 'Agenda', icon: 'calendar', types: ['text/turtle'],
      find: node => node.facts?.events?.length ? { noun: 'Agenda', count: node.facts.events.length, unit: n => `${n} ${n === 1 ? 'event' : 'events'}` } : null
    },
    profile: { label: 'Profile', icon: 'user', href: 'profile.html', types: ['text/turtle'], find: node => node.kind === 'profile' ? { noun: 'Profile' } : null }
  };
  const VIEWS = {
    text: { label: 'text', icon: 'file-text' },
    zett: { label: 'zett', icon: 'edit-3' }
  };
  // What each app finds in a file. Apps that recognise the content (a shape)
  // come before apps that only take the media type; then the most found
  // first; otherwise manifest order.
  function match(node) {
    if (!node || node.kind === 'folder') return [];
    const type = typeOf(node);
    return Object.entries(APPS).filter(([, def]) => typeMatches(type, def.types))
      .map(([app, def]) => ({ app, specific: Boolean(def.find), ...(def.find ? def.find(node) : { noun: def.noun }) }))
      .map(found => ({ ...found, specific: Boolean(found.specific) }))
      .filter(found => found.noun)
      .sort((a, b) => (b.specific - a.specific) || (b.count || 0) - (a.count || 0));
  }
  // A file's views: the apps that take it, then text and Zett where they
  // apply. Linked data uses the index, as matching its shapes reads the file.
  function views(node, address) {
    const type = typeOf(node);
    const apps = type === 'text/turtle' ? ((address && indexEntry(address)?.matches) || match(node)) : match(node);
    return [...apps.map(found => found.app), ...(textual(type) ? ['text'] : []), ...(type === 'text/turtle' ? ['zett'] : [])];
  }

  // The files index: what matching found per file, with the file's change
  // date. It lives in the personal pod (settings/files-index.ttl), with a
  // copy kept in the browser. A file changed since it was indexed shows as
  // plain linked data until it is matched again, for example when opened.
  const podIndex = {};
  const localCopy = (() => { try { return JSON.parse(localStorage.getItem('files-index')) || null; } catch { return null; } })();
  function indexEntry(address) {
    const entry = (localCopy || podIndex)[address];
    const node = find(address);
    return entry && node && entry.modified === node.modified ? entry : null;
  }
  function indexFile(address, node = find(address)) {
    if (typeOf(node) !== 'text/turtle') return null;
    const entry = { modified: node.modified, matches: match(node).map(({ app, noun, count }) => ({ app, noun, count })) };
    if (node.facts?.annotates) Object.assign(entry, { annotates: node.facts.annotates, notes: node.facts.notes, highlights: node.facts.highlights });
    podIndex[address] = entry;
    if (localCopy) localCopy[address] = entry;
    localStorage.setItem('files-index', JSON.stringify(localCopy || podIndex));
    return entry;
  }
  // Annotations on a file, as the index knows them: from annotation files
  // anywhere in your storage that point at it.
  function annotationsOf(address) {
    const all = { notes: 0, highlights: 0, files: [] };
    for (const [at, entry] of Object.entries(localCopy || podIndex)) {
      if (entry.annotates !== address || !indexEntry(at)) continue;
      all.notes += entry.notes;
      all.highlights += entry.highlights;
      all.files.push(at);
    }
    return all.files.length ? all : null;
  }
  const annotationText = ({ notes, highlights }) => [notes && `${notes} ${notes === 1 ? 'note' : 'notes'}`, highlights && `${highlights} ${highlights === 1 ? 'highlight' : 'highlights'}`].filter(Boolean).join(' and ');
  function eachFile(callback) {
    for (const pod of Object.values(PODS)) (function walk(folderAddress, folderNode) {
      for (const child of folderNode.children) {
        const address = join(folderAddress, child);
        if (child.kind === 'folder') walk(address, child); else callback(address, child);
      }
    })(pod.address, pod.root);
  }

  // Which pods each workspace links, and which it uses at first.
  const WORKSPACES = { studio: ['studio', 'atelier'], home: ['personal'] };

  // Addresses.
  const podOf = address => Object.keys(PODS).find(id => address?.startsWith(PODS[id].address)) || null;
  function find(address) {
    const pod = podOf(address);
    if (!pod) return null;
    let node = PODS[pod].root;
    for (const part of address.slice(PODS[pod].address.length).split('/').filter(Boolean)) {
      node = node.children?.find(child => child.name === decodeURIComponent(part));
      if (!node) return null;
    }
    return node;
  }
  const isRoot = address => Object.values(PODS).some(pod => pod.address === address);
  const join = (folderAddress, node) => folderAddress + encodeURIComponent(node.name) + (node.kind === 'folder' ? '/' : '');
  const parentOf = address => isRoot(address) ? null : address.replace(/[^/]+\/?$/, '');
  // A place's name: a folder or file name, or the pod's own name at the top.
  const nameOf = address => isRoot(address) ? PODS[podOf(address)].label : find(address)?.name;
  const readOnly = address => Boolean(PODS[podOf(address)]?.readOnly);
  // A place you may not read: its folder is listed, its contents are not.
  const blocked = address => {
    const pod = PODS[podOf(address)];
    if (!pod) return false;
    let node = pod.root;
    for (const part of address.slice(pod.address.length).split('/').filter(Boolean)) {
      if (node.blocked) return true;
      node = node.children?.find(child => child.name === decodeURIComponent(part));
      if (!node) return false;
    }
    return Boolean(node.blocked);
  };

  // What a link finds where there is no file to show. Deleting and moving
  // leave a note in the folder (PDS Interop link metadata): deleted, with
  // when, or moved, with where to. Neither is a failure, and neither is
  // the same as a place you may not read or a pod that does not answer.
  const LEFT = {
    'https://studio.example/Documents/Old%20budget.md': { deleted: daysAgo(3) },
    'https://studio.example/Floor%20plan.svg': { moved: 'https://studio.example/Projects/Werkplaats%20West/Floor%20plan.svg' }
  };
  // live, deleted, moved, blocked, unreachable (a pod that does not answer
  // now), or missing (no file and no note: perhaps a wrong address).
  function status(address) {
    if (LEFT[address]) return { state: LEFT[address].deleted ? 'deleted' : 'moved', ...LEFT[address] };
    if (!podOf(address)) return { state: 'unreachable' };
    if (blocked(address)) return { state: 'blocked' };
    return find(address) ? { state: 'live' } : { state: 'missing' };
  }
  const sorted = nodes => [...nodes].sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
  function list(address) {
    const children = blocked(address) ? [] : find(address)?.children || [];
    return {
      folders: sorted(children.filter(child => child.kind === 'folder')),
      files: sorted(children.filter(child => child.kind !== 'folder'))
    };
  }
  function kindOfName(name) {
    const ext = name.split('.').pop().toLowerCase();
    return { md: 'markdown', txt: 'markdown', pdf: 'pdf', svg: 'image', jpg: 'image', jpeg: 'image', png: 'image', ttl: 'data', vcf: 'addressbook' }[ext] || 'file';
  }
  function size(bytes) {
    if (bytes < 1000) return `${bytes} bytes`;
    if (bytes < 1e6) return `${Math.round(bytes / 1000)} KB`;
    return `${(bytes / 1e6).toFixed(1)} MB`;
  }
  function when(iso) {
    const date = new Date(iso);
    const days = Math.round((new Date(today.getFullYear(), today.getMonth(), today.getDate()) - new Date(date.getFullYear(), date.getMonth(), date.getDate())) / 864e5);
    if (days === 0) return 'today';
    if (days === 1) return 'yesterday';
    return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  }
  // What a file is, as far as known: for linked data, what the index says
  // the apps found in it; otherwise its kind.
  function kindOf(node, address) {
    if (node.kind !== 'data') return { label: KINDS[node.kind].label, icon: KINDS[node.kind].icon };
    const found = (address && indexEntry(address)?.matches) || [];
    if (!found.length) return { label: KINDS.data.label, icon: KINDS.data.icon };
    const names = found.map((each, i) => i ? each.noun.toLowerCase() : each.noun);
    const counts = found.map(each => APPS[each.app].find?.(find(address))?.unit?.(each.count)).filter(Boolean);
    return { label: names.join(' and '), icon: APPS[found[0].app].icon, counts };
  }
  // The note under a name: what it is, then size or contents, then when.
  function note(node, address) {
    if (node.blocked) return 'not shared with you';
    if (node.kind === 'folder') {
      const n = node.children.length;
      return `${n ? `${n} ${n === 1 ? 'item' : 'items'}` : 'empty'} · ${when(node.modified)}`;
    }
    const kind = kindOf(node, address);
    const annotated = typeOf(node) === 'application/pdf' && address && annotationsOf(address);
    return [kind.label, kind.counts?.join(', ') || size(node.size), annotated && annotationText(annotated), when(node.modified)].filter(Boolean).join(' · ');
  }
  const icon = (kind, extra = '') => `<svg class="ds-icon ds-icon-feather${extra}" aria-hidden="true"><use data-solid-href="/assets/feather-icons.svg#${KINDS[kind]?.icon || kind}"></use></svg>`;
  const nodeIcon = (node, address, extra = '') => icon(node.blocked ? 'lock' : kindOf(node, address).icon, extra);

  // Linked data as text: what the file holds, written out as Turtle.
  function source(node, address) {
    if (node.source) return node.source;
    if (node.index) return turtle('@prefix idx: <https://example.org/files-index#> .', '', ...Object.entries(podIndex).flatMap(([at, entry]) => [`<${at}> idx:modified "${entry.modified}" ;`, `  idx:matches ${entry.matches.map(m => `"${m.app}"`).join(', ') || '()'} .`]));
    const lines = [];
    for (const [i, name] of (node.facts?.people || []).entries()) lines.push(`<#p${i + 1}> a vcard:Individual ;`, `  vcard:fn "${name}" .`, '');
    for (const name of node.facts?.groups || []) lines.push(`<#${name.toLowerCase()}> a vcard:Group ;`, `  vcard:fn "${name}" .`, '');
    if (node.facts?.events?.length) lines.unshift('@prefix schema: <http://schema.org/> .', '');
    for (const [i, event] of (node.facts?.events || []).entries()) lines.push(`<#e${i + 1}> a schema:Event ;`, `  schema:name "${event}" .`, '');
    if (node.title) lines.unshift(`<> dct:title "${node.title}" .`, '');
    return turtle(...lines);
  }
  const escape = text => String(text).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  const folderLink = address => `files.html?folder=${encodeURIComponent(address)}`;

  // Where a place is: the pod, with a button to switch storage, then the
  // folders down to the place. The pod stays in view; the folders are
  // breadcrumbs. With current, the place itself ends the trail.
  function location(address, { current = false } = {}) {
    const pod = PODS[podOf(address)];
    const places = [];
    for (let at = parentOf(address); at && !isRoot(at); at = parentOf(at)) places.unshift(at);
    if (current && !isRoot(address)) places.push(address);
    const trail = places.length ? `<nav class="solid-breadcrumbs" aria-label="Folder location"><ol>${places.map(place => place === address
      ? `<li><a class="solid-crumb" aria-current="location">${escape(nameOf(place))}</a></li>`
      : `<li><a class="solid-crumb" href="${folderLink(place)}" data-folder="${escape(place)}">${escape(nameOf(place))}</a></li>`).join('')}</ol></nav>` : '';
    const top = isRoot(address);
    const podName = top
      ? `<a class="solid-crumb files-pod-name" aria-current="location">${icon('hard-drive')}${escape(pod.label)}</a>`
      : `<a class="solid-crumb files-pod-name" href="${folderLink(pod.address)}" data-folder="${escape(pod.address)}">${icon('hard-drive')}${escape(pod.label)}</a>`;
    return `<div class="files-location"><span class="files-pod">${podName}<button type="button" class="solid-crumb files-pod-switch" data-switch-pod aria-label="Switch storage, now ${escape(pod.label)}" title="Switch storage">${icon('chevron-down')}</button></span>${trail}</div>`;
  }

  function add(folderAddress, node) {
    const parent = find(folderAddress);
    if (!parent || parent.kind !== 'folder') return null;
    let name = node.name;
    for (let n = 2; parent.children.some(child => child.name === name); n++) {
      name = node.name.replace(/(\.[^.]+)?$/, ext => ` ${n}${ext || ''}`);
    }
    const added = { ...node, name, modified: new Date().toISOString() };
    if (added.kind === 'folder') added.children ||= [];
    parent.children.push(added);
    parent.modified = added.modified;
    return join(folderAddress, added);
  }
  function remove(address, { note = true } = {}) {
    const parent = find(parentOf(address));
    const node = find(address);
    if (!parent || !node) return null;
    parent.children.splice(parent.children.indexOf(node), 1);
    if (note) LEFT[address] = { deleted: new Date().toISOString() };
    return node;
  }
  function move(address, toFolder) {
    if (find(address)?.kind === 'folder' && toFolder.startsWith(address)) return null;
    const node = remove(address, { note: false });
    const moved = node && add(toFolder, node);
    if (moved) LEFT[address] = { moved };
    return moved;
  }

  // Pods per workspace: the linked ones (a Files preference) and the one in
  // use, remembered per workspace. A pod from outside the workspace is used
  // until Files closes (this tab's session).
  const workspace = () => localStorage.getItem('solid-guide-workspace') || 'studio';
  const read = (storage, key, fallback) => { try { return JSON.parse(storage.getItem(key)) ?? fallback; } catch { return fallback; } };
  const linkedPods = (ws = workspace()) => read(localStorage, `files-${ws}-pods`, WORKSPACES[ws] || ['personal']).filter(id => PODS[id]);
  function setLinked(id, linked, ws = workspace()) {
    const pods = new Set(linkedPods(ws));
    if (linked) pods.add(id); else pods.delete(id);
    localStorage.setItem(`files-${ws}-pods`, JSON.stringify(Object.keys(PODS).filter(each => pods.has(each))));
  }
  function currentPod(ws = workspace()) {
    const other = sessionStorage.getItem(`files-${ws}-other-pod`);
    if (PODS[other]) return other;
    const chosen = localStorage.getItem(`files-${ws}-pod`);
    const linked = linkedPods(ws);
    return linked.includes(chosen) ? chosen : linked[0] || 'personal';
  }
  function useWorkspacePod(id, ws = workspace()) {
    if (linkedPods(ws).includes(id)) {
      localStorage.setItem(`files-${ws}-pod`, id);
      sessionStorage.removeItem(`files-${ws}-other-pod`);
    } else {
      sessionStorage.setItem(`files-${ws}-other-pod`, id);
    }
  }

  const commandHTML = (name, label, attributes) => `<button class="solid-command" ${attributes}><svg class="ds-icon ds-icon-feather solid-command-icon" aria-hidden="true"><use data-solid-href="/assets/feather-icons.svg#${name}"></use></svg><span>${label}</span></button>`;
  // In a dialog with text fields the close button has a form of its own, so
  // Enter in a field runs the dialog's own command.
  const closeHTML = label => `<div class="solid-app-corner"><form method="dialog"><button class="solid-corner-button" value="" aria-label="${label}"><svg class="ds-icon ds-icon-feather solid-close-icon" aria-hidden="true"><use data-solid-href="/assets/feather-icons.svg#x"></use></svg></button></form></div>`;
  function dialogFrom(id, html) {
    let dialog = document.getElementById(id);
    if (!dialog) {
      document.body.insertAdjacentHTML('beforeend', html);
      dialog = document.getElementById(id);
      SolidWorkbenchDesign.init(dialog.parentElement);
    }
    dialog.returnValue = '';
    return dialog;
  }

  // A small dialog that asks for a name, as for a new folder.
  function askName({ title, label, action, value = '', type = 'text', context = 'Files' }) {
    const dialog = dialogFrom('files-name-dialog', `
  <dialog id="files-name-dialog" class="solid-form-dialog solid-frame-dialog" aria-labelledby="files-name-title">
    <div class="solid-app solid-app-fit">
      ${closeHTML('Close')}
      <form class="solid-app-scroll" id="files-name-form" method="dialog">
        <header class="solid-app-header">
          <p class="solid-context" data-files-name-context></p>
          <h2 class="solid-title" id="files-name-title"></h2>
        </header>
        <div class="solid-app-content solid-fields">
          <div class="solid-field">
            <label class="solid-label" for="files-name-input"></label>
            <input class="solid-control" id="files-name-input" name="name" autocomplete="off" required>
          </div>
        </div>
      </form>
      <nav class="solid-command-bar solid-app-bar" aria-label="Name">
        ${commandHTML('check', '', 'form="files-name-form" value="ok" data-files-name-action')}
        ${commandHTML('x', 'cancel', 'form="files-name-form" value="" formnovalidate')}
      </nav>
    </div>
  </dialog>`);
    dialog.querySelector('[data-files-name-context]').textContent = context;
    dialog.querySelector('#files-name-title').textContent = title;
    dialog.querySelector('label[for="files-name-input"]').textContent = label;
    dialog.querySelector('[data-files-name-action] span').textContent = action;
    const input = dialog.querySelector('#files-name-input');
    input.type = type;
    input.value = value;
    // Enter in the field confirms, as the button does.
    dialog.querySelector('#files-name-form').onsubmit = event => { if (!event.submitter) dialog.returnValue = 'ok'; };
    dialog.showModal();
    input.focus();
    return new Promise(resolve => dialog.addEventListener('close', () => {
      resolve(dialog.returnValue === 'ok' ? input.value.trim() || null : null);
    }, { once: true }));
  }

  // A file of the same name is already there: replace it, keep both (the new
  // one gets a number) or skip it. Nothing is asked twice for one file.
  function askConflict(name, folderAddress, context = 'Upload') {
    const dialog = dialogFrom('files-conflict-dialog', `
  <dialog id="files-conflict-dialog" class="solid-form-dialog solid-frame-dialog" aria-labelledby="files-conflict-title" aria-describedby="files-conflict-text">
    <form class="solid-app solid-app-fit" method="dialog">
      <div class="solid-app-corner">
        <button class="solid-corner-button" value="" aria-label="Skip this file">
          <svg class="ds-icon ds-icon-feather solid-close-icon" aria-hidden="true"><use data-solid-href="/assets/feather-icons.svg#x"></use></svg>
        </button>
      </div>
      <div class="solid-app-scroll">
        <header class="solid-app-header">
          <p class="solid-context" data-conflict-context></p>
          <h2 class="solid-title" id="files-conflict-title">already here</h2>
        </header>
        <div class="solid-app-content">
          <p id="files-conflict-text"></p>
        </div>
      </div>
      <nav class="solid-command-bar solid-app-bar" aria-label="Already here">
        ${commandHTML('copy', 'keep both', 'value="both"')}
        ${commandHTML('refresh-cw', 'replace', 'value="replace"')}
        ${commandHTML('skip-forward', 'skip', 'value=""')}
      </nav>
    </form>
  </dialog>`);
    dialog.querySelector('[data-conflict-context]').textContent = context;
    dialog.querySelector('#files-conflict-text').textContent = `${nameOf(folderAddress)} already has a file called ${name}. Keep both, and the new one gets a number; or replace the one that is there.`;
    dialog.showModal();
    dialog.querySelector('[value="both"]').focus();
    return new Promise(resolve => dialog.addEventListener('close', () => resolve(dialog.returnValue || null), { once: true }));
  }

  // Uploading is a change like any other: each file is kept on this device
  // at once and sent to its pod when it can be, with the sync states
  // (docs/sync.md) on its row. A pod that refuses a file, such as one that
  // has no room left, is "not saved": trying again won't help, so the row
  // says why and offers to remove it. Rows send solid-upload events on the
  // document as they change.
  const online = () => document.body.dataset.connection !== 'offline';
  async function upload(folderAddress, files, { context = 'Upload' } = {}) {
    const added = [];
    for (const file of files) {
      const parent = find(folderAddress);
      const existing = parent.children.find(child => child.name === file.name && child.kind !== 'folder');
      if (existing) {
        const answer = await askConflict(file.name, folderAddress, context);
        if (!answer) continue;
        if (answer === 'replace') remove(join(folderAddress, existing), { note: false });
      }
      const address = add(folderAddress, { name: file.name, kind: kindOfName(file.name), size: file.size, upload: { state: 'pending', sent: 0 } });
      added.push(address);
    }
    for (const address of added) send(address);
    return added;
  }
  const changed = address => document.dispatchEvent(new CustomEvent('solid-upload', { detail: { address } }));
  function send(address) {
    const node = find(address);
    if (!node?.upload || node.upload.timer) return;
    const pod = PODS[podOf(address)];
    if (!online()) { node.upload.state = 'offline'; return changed(address); }
    node.upload.state = 'busy';
    changed(address);
    // About two seconds for any file, in steps.
    node.upload.timer = setInterval(() => {
      if (!find(address)) return clearInterval(node.upload.timer);
      if (!online()) {
        clearInterval(node.upload.timer);
        node.upload = { ...node.upload, timer: 0, state: 'offline' };
        return changed(address);
      }
      if (node.size > pod.free) {
        clearInterval(node.upload.timer);
        node.upload = { state: 'failed', reason: `too large: ${pod.label} has ${size(pod.free)} left` };
        return changed(address);
      }
      node.upload.sent = Math.min(node.size, node.upload.sent + Math.max(1, node.size / 8));
      if (node.upload.sent >= node.size) {
        clearInterval(node.upload.timer);
        pod.free -= node.size;
        delete node.upload;
      }
      changed(address);
    }, 250);
  }
  // Coming back online sends what waits.
  new MutationObserver(() => { if (online()) eachFile(address => { if (find(address)?.upload?.state === 'offline') send(address); }); })
    .observe(document.body, { attributes: true, attributeFilter: ['data-connection'] });
  // The row's note while a file is on its way, or refused.
  function uploadNote(node) {
    const { state, sent = 0, reason } = node.upload;
    const mark = (kind, iconName, text) => `<span class="solid-sync solid-sync-${kind}"><svg class="ds-icon ds-icon-feather solid-sync-icon" aria-hidden="true"><use data-solid-href="/assets/feather-icons.svg#${iconName}"></use></svg><span class="solid-sync-text">${text}</span></span>`;
    if (state === 'failed') return `${mark('failed', 'alert-circle', 'not saved to your pod')} · ${escape(reason)}`;
    if (state === 'offline') return `${mark('offline', 'cloud-off', 'offline · waiting to sync')} · kept on this device`;
    if (state === 'busy') return `${mark('pending solid-sync-busy', 'upload-cloud', 'syncing…')} ${size(sent)} of ${size(node.size)}`;
    return mark('pending', 'upload-cloud', 'waiting to sync');
  }
  const uploadProgress = node => node.upload?.state === 'busy' ? `<progress class="solid-progress-bar solid-row-progress" max="${node.size}" value="${node.upload.sent}" aria-label="Sent of ${escape(node.name)}"></progress>` : '';

  // The storage page: one pod to use, the workspace's linked pods first.
  // Choosing one closes the page with it.
  function choosePod({ current, context = 'Files' } = {}) {
    const dialog = dialogFrom('files-storage-dialog', `
  <dialog id="files-storage-dialog" class="solid-form-dialog solid-frame-dialog" aria-labelledby="files-storage-title">
    <div class="solid-app solid-app-fit">
      ${closeHTML('Close storage')}
      <form class="solid-app-scroll" id="files-storage-form" method="dialog">
        <header class="solid-app-header">
          <p class="solid-context" data-storage-context></p>
          <h2 class="solid-title" id="files-storage-title">storage</h2>
        </header>
        <div class="solid-app-content solid-fields" data-storage-groups></div>
      </form>
      <nav class="solid-command-bar solid-app-bar" aria-label="Storage">
        ${commandHTML('globe', 'open', 'type="button" data-storage-open')}
      </nav>
    </div>
  </dialog>`);
    const ws = workspace();
    const wsName = document.querySelector(`button[data-workspace="${ws}"]`)?.textContent.trim() || ws;
    const linked = linkedPods(ws);
    const row = id => {
      const pod = PODS[id];
      const notes = [pod.address.replace(/^https:\/\/|\/$/g, ''), pod.owner, pod.readOnly && 'read only'].filter(Boolean).join(' · ');
      return `<li><label class="solid-check-row"><input class="solid-choice-input" type="radio" name="pod" value="${id}"${id === current ? ' checked' : ''}><span class="solid-check-text">${escape(pod.label)}<span class="solid-row-note">${escape(notes)}</span></span></label></li>`;
    };
    const others = Object.keys(PODS).filter(id => !linked.includes(id));
    dialog.querySelector('[data-storage-context]').textContent = context;
    dialog.querySelector('[data-storage-groups]').innerHTML = `
      <fieldset class="solid-choices"><legend class="solid-legend">In the ${escape(wsName)} workspace</legend><ul class="solid-checklist">${linked.map(row).join('')}</ul></fieldset>
      ${others.length ? `<fieldset class="solid-choices"><legend class="solid-legend">Other storage</legend><ul class="solid-checklist">${others.map(row).join('')}</ul><p class="solid-caption">Used until you close Files.</p></fieldset>` : ''}`;
    const onChange = event => {
      if (!event.target.matches('input[name="pod"]')) return;
      SolidWorkbenchDesign.closeDialog(dialog, event.target.value);
    };
    const onOpen = async () => {
      const address = await askName({ title: 'open storage', label: 'Address of the storage', action: 'open', type: 'url', value: 'https://', context: 'Storage' });
      if (!address) return;
      const id = podOf(address.endsWith('/') ? address : address + '/');
      if (id) SolidWorkbenchDesign.closeDialog(dialog, id);
      else SolidWorkbenchDesign.notify('No storage answered at that address.', { title: 'Not opened' });
    };
    dialog.addEventListener('change', onChange);
    const open = dialog.querySelector('[data-storage-open]');
    open.addEventListener('click', onOpen);
    dialog.showModal();
    return new Promise(resolve => dialog.addEventListener('close', () => {
      dialog.removeEventListener('change', onChange);
      open.removeEventListener('click', onOpen);
      resolve(PODS[dialog.returnValue] ? dialog.returnValue : null);
    }, { once: true }));
  }

  // The picker.
  const TITLES = { open: 'open a file', save: 'save as', folder: 'choose a folder' };
  function pick({ mode = 'open', accept = null, acceptLabel = '', start, name = '', chooseLabel = 'choose', title } = {}) {
    const dialog = dialogFrom('file-picker-dialog', `
  <dialog id="file-picker-dialog" class="solid-form-dialog solid-frame-dialog" aria-labelledby="file-picker-title">
    <div class="solid-app">
      <div class="solid-app-corner">
        <button class="solid-corner-button" form="file-picker-list" value="" formnovalidate aria-label="Close file picker">
          <svg class="ds-icon ds-icon-feather solid-close-icon" aria-hidden="true"><use data-solid-href="/assets/feather-icons.svg#x"></use></svg>
        </button>
      </div>
      <!-- Choosing a file submits this form and closes the picker with its
           address; folders are buttons that open them in place. -->
      <form class="solid-app-scroll" id="file-picker-list" method="dialog">
        <header class="solid-app-header" data-picker-header>
          <h3 class="solid-title" id="file-picker-title">open a file</h3>
        </header>
        <div class="solid-app-content" data-picker-items></div>
      </form>
      <form class="solid-app-content solid-fields" id="file-picker-save" method="dialog" hidden>
        <div class="solid-field">
          <label class="solid-label" for="file-picker-name">File name</label>
          <input class="solid-control" id="file-picker-name" name="name" autocomplete="off" required>
        </div>
      </form>
      <nav class="solid-command-bar solid-app-bar" aria-label="File picker">
        ${commandHTML('arrow-up', 'up', 'type="button" data-picker-up')}
        ${commandHTML('folder-plus', 'new folder', 'type="button" data-picker-new')}
        ${commandHTML('upload', 'upload', 'type="button" data-picker-upload')}
        ${commandHTML('check', 'choose', 'form="file-picker-list" value="choose" data-picker-choose hidden')}
        ${commandHTML('save', 'save', 'form="file-picker-save" value="save" data-picker-save hidden')}
        ${commandHTML('x', 'cancel', 'form="file-picker-list" value="" formnovalidate')}
      </nav>
      <input type="file" multiple hidden data-picker-files aria-label="Files to upload">
    </div>
  </dialog>`);
    const header = dialog.querySelector('[data-picker-header]');
    const items = dialog.querySelector('[data-picker-items]');
    const saveForm = dialog.querySelector('#file-picker-save');
    const nameInput = dialog.querySelector('#file-picker-name');
    let at = find(start)?.kind === 'folder' ? start : PODS[currentPod()].address;
    // Accept a kind of file, or an app: the files in which it finds something.
    const accepts = node => !accept || [].concat(accept).some(each => each === node.kind || match(node).some(found => found.app === each));

    function render() {
      header.querySelector('.files-location')?.remove();
      header.insertAdjacentHTML('afterbegin', location(at, { current: true }));
      header.querySelector('.solid-title').textContent = title || TITLES[mode];
      const { folders, files } = list(at);
      // A file on its way shows its sync state; it can be chosen already,
      // as it is kept on this device. One the pod refused cannot.
      const noteHTML = (node, extraNote) => extraNote ? escape(extraNote) : node.upload ? uploadNote(node) : escape(note(node, join(at, node)));
      const row = (node, attributes, extraNote = '') => `<li><button class="solid-row" data-address="${escape(join(at, node))}" ${attributes}>${nodeIcon(node, join(at, node), ' solid-row-icon')}${escape(node.name)}<span class="solid-row-note">${noteHTML(node, extraNote)}</span>${uploadProgress(node)}</button></li>`;
      const group = (id, label, rows) => rows.length ? `<section data-solid-group aria-labelledby="${id}"><h4 class="solid-group-title" id="${id}">${label}</h4><ul class="solid-list">${rows.join('')}</ul></section>` : '';
      const fileRows = files.map(node => {
        if (mode === 'folder' || node.upload?.state === 'failed') return row(node, 'type="button" disabled');
        if (mode === 'save') return row(node, `type="button" data-picker-name="${escape(node.name)}"`);
        return accepts(node) ? row(node, `value="${escape(join(at, node))}"`)
          : row(node, 'type="button" disabled', `${kindOf(node, join(at, node)).label}, not ${acceptLabel || 'this kind of file'}`);
      });
      const pod = PODS[podOf(at)];
      items.innerHTML = blocked(at)
        ? `<div class="solid-empty"><p class="solid-empty-title">not shared with you</p><p class="solid-empty-text">${escape(pod.ownerName || pod.label)} has not shared ${escape(nameOf(at))} with you.</p></div>`
        : group('file-picker-folders', 'folders', folders.map(node => row(node, node.blocked ? 'type="button" disabled' : `type="button" data-picker-folder="${escape(join(at, node))}"`)))
          + group('file-picker-files', 'files', fileRows)
          + (folders.length || files.length ? '' : `<div class="solid-empty"><p class="solid-empty-title">this folder is empty</p>${readOnly(at) || mode === 'save' ? '' : `<p class="solid-empty-text">${mode === 'open' ? 'Upload a file here, and it is chosen.' : 'Upload files here, or make a folder.'}</p>`}</div>`);
      dialog.querySelector('[data-picker-up]').disabled = !parentOf(at);
      // A pod someone else shares may be read only: nothing can be made or saved there.
      const locked = readOnly(at) || blocked(at);
      dialog.querySelector('[data-picker-new]').disabled = locked;
      dialog.querySelector('[data-picker-upload]').disabled = locked;
      dialog.querySelector('[data-picker-choose]').disabled = mode === 'folder' && locked;
      dialog.querySelector('[data-picker-save]').disabled = locked;
      SolidWorkbenchDesign.init(header);
      dialog.querySelector('.solid-app-scroll').scrollTop = 0;
    }
    function open(address) {
      at = address;
      render();
      // Keep focus in the list when its rows are replaced.
      (items.querySelector('.solid-row:not(:disabled)') || dialog.querySelector('[data-picker-up]:not(:disabled)') || dialog.querySelector('.solid-corner-button')).focus();
    }

    const choose = dialog.querySelector('[data-picker-choose]');
    choose.hidden = mode !== 'folder';
    choose.querySelector('span').textContent = chooseLabel;
    dialog.querySelector('[data-picker-save]').hidden = mode !== 'save';
    // Upload puts files in the folder you are in. To open a file, uploading
    // one you can open is choosing it: the picker closes with it once sent.
    dialog.querySelector('[data-picker-upload]').hidden = mode === 'save';
    saveForm.hidden = mode !== 'save';
    const fileInput = dialog.querySelector('[data-picker-files]');
    let opening = null;
    fileInput.onchange = async () => {
      const added = await upload(at, [...fileInput.files], { context: title || TITLES[mode] });
      fileInput.value = '';
      render();
      const chosen = added.filter(address => accepts(find(address)));
      if (mode === 'open' && added.length === 1 && chosen.length === 1) {
        opening = chosen[0];
        if (!find(opening).upload) SolidWorkbenchDesign.closeDialog(dialog, opening);
      }
      items.querySelector(`[data-address="${CSS.escape(added[0] || '')}"]`)?.focus();
    };
    // A row on its way changes in place, so focus stays where it is.
    const onUpload = event => {
      const address = event.detail.address;
      const button = items.querySelector(`[data-address="${CSS.escape(address)}"]`);
      const node = find(address);
      if (!button || !node) return;
      button.querySelector('.solid-row-note').innerHTML = node.upload ? uploadNote(node) : escape(note(node, address));
      button.querySelector('.solid-row-progress')?.remove();
      button.insertAdjacentHTML('beforeend', uploadProgress(node));
      if (node.upload?.state === 'failed') button.disabled = true;
      if (address === opening && !node.upload) SolidWorkbenchDesign.closeDialog(dialog, opening);
    };
    document.addEventListener('solid-upload', onUpload);
    nameInput.value = name;

    const onClick = event => {
      if (event.target.closest('[data-picker-upload]')) return fileInput.click();
      const target = event.target.closest('[data-picker-folder], [data-folder], [data-picker-up], [data-picker-new], [data-picker-name], [data-switch-pod]');
      if (!target || !dialog.contains(target)) return;
      event.preventDefault();
      if (target.matches('[data-picker-folder]')) open(target.dataset.pickerFolder);
      else if (target.matches('[data-folder]')) open(target.dataset.folder);
      else if (target.matches('[data-picker-up]')) open(parentOf(at));
      else if (target.matches('[data-picker-name]')) { nameInput.value = target.dataset.pickerName; nameInput.focus(); }
      else if (target.matches('[data-switch-pod]')) choosePod({ current: podOf(at), context: TITLES[mode] }).then(id => { if (id) open(PODS[id].address); });
      else askName({ title: 'new folder', label: 'Folder name', action: 'create' }).then(folderName => {
        if (folderName) open(add(at, { name: folderName, kind: 'folder' }));
      });
    };
    dialog.addEventListener('click', onClick);
    // Enter in the name field saves, as the save command does.
    saveForm.onsubmit = event => { if (!event.submitter) dialog.returnValue = 'save'; };
    render();
    dialog.showModal();
    // Saving starts in the name, ready to type over it up to its extension.
    if (mode === 'save') {
      nameInput.focus();
      nameInput.setSelectionRange(0, name.lastIndexOf('.') > 0 ? name.lastIndexOf('.') : name.length);
    }
    return new Promise(resolve => dialog.addEventListener('close', () => {
      dialog.removeEventListener('click', onClick);
      document.removeEventListener('solid-upload', onUpload);
      const value = dialog.returnValue;
      if (!value) resolve(null);
      else if (value === 'choose') resolve(at);
      else if (value === 'save') resolve(at + encodeURIComponent(nameInput.value.trim()));
      else resolve(value);
    }, { once: true }));
  }

  // The index as it was last built, for every linked data file but the one
  // changed since.
  eachFile((address, node) => {
    if (typeOf(node) === 'text/turtle' && !node.changedSinceIndex && !indexEntry(address)) indexFile(address, node);
  });

  window.SolidFiles = {
    KINDS, APPS, VIEWS, blocked, status, upload, send, uploadNote, uploadProgress, askConflict, typeOf, textual, views, PODS, podOf, find, isRoot, list, join, parentOf, nameOf, readOnly, note, icon, nodeIcon, kindOf, source,
    match, indexEntry, indexFile, eachFile, annotationsOf, annotationText, escape, folderLink, location,
    add, remove, move, kindOfName, size, when, askName, choosePod, pick,
    workspace, linkedPods, setLinked, currentPod, useWorkspacePod
  };
})();
