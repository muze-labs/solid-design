// Example pages only: pretend access to files and folders, as a pod keeps it
// with Web Access Control (WAC). A real app reads the access resource each
// item links to, and writes it with the owner's own session.
// - An item has its own sharing, or follows the nearest folder above it
//   that has (acl:default). Once an item has its own sharing, changes to the
//   folder's no longer reach it: that is how WAC works, so the interface
//   says so.
// - Levels are what the pod grants, named plainly: can view (Read), can edit
//   (Read, Write), can edit and share (Read, Write, Control).
// - Public is the foaf:Agent class: anyone with the address.
// Changes are kept in localStorage, so Files, People and Share follow them,
// and sync like any other change (body[data-connection]).
(() => {
  const KEY = 'solid-guide-sharing';
  const ME = 'https://sam.example/profile/card#me';
  const LEVELS = {
    view: { label: 'can view', modes: 'Read' },
    edit: { label: 'can edit', modes: 'Read and Write' },
    control: { label: 'can edit and share', modes: 'Read, Write and Control' }
  };
  // Pods that are yours; the rest are shared with you.
  const OWNED = ['https://sam.example/', 'https://studio.example/'];
  const DEFAULTS = {
    'https://sam.example/': { people: {} },
    'https://sam.example/profile/card': { people: {}, public: 'view' },
    'https://sam.example/public/': { people: {}, public: 'view' },
    'https://studio.example/': { people: {} },
    'https://studio.example/Contacts/studio.ttl': { people: { 'https://julia.example/profile/card#me': 'edit' } },
    'https://studio.example/Bookmarks/research.ttl': { people: { 'https://julia.example/profile/card#me': 'view', 'https://vera.example/#me': 'view' } },
    'https://studio.example/Documents/Annual%20report.pdf': { people: {}, public: 'view' },
    'https://studio.example/Projects/Werkplaats%20West/': { people: { 'https://julia.example/profile/card#me': 'edit', 'https://vince.example/profile#me': 'view' } },
    'https://studio.example/Projects/Werkplaats%20West/Floor%20plan.svg': { people: { 'https://julia.example/profile/card#me': 'edit', 'https://vince.example/profile#me': 'view', 'https://vera.example/#me': 'view' } }
  };
  // Shared with you, by others.
  const WITH_YOU = [
    { address: 'https://atelier-zuid.example/', by: 'https://julia.example/profile/card#me', level: 'view', except: 'Clients' }
  ];

  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || structuredClone(DEFAULTS); } catch { return structuredClone(DEFAULTS); } };
  let acl = read();
  const save = () => {
    localStorage.setItem(KEY, JSON.stringify(acl));
    changed();
  };

  const parentOf = address => address.replace(/[^/]+\/?$/, '');
  const owned = address => OWNED.some(root => address.startsWith(root));
  const rootOf = address => OWNED.find(root => address.startsWith(root)) || address.replace(/^(https:\/\/[^/]+\/).*$/, '$1');
  // Items people know by another name than their file's.
  const LABELS = { 'https://sam.example/profile/card': 'your public profile' };
  const nameOf = address => {
    if (LABELS[address]) return LABELS[address];
    if (OWNED.includes(address) || address === 'https://atelier-zuid.example/') return address.replace(/^https:\/\//, '').replace(/\/$/, '');
    return decodeURIComponent(address.replace(/\/$/, '').split('/').pop());
  };
  const isFolder = address => address.endsWith('/');

  // Who someone is: from People where their WebID is known, else the WebID's host.
  function person(webid) {
    const contact = window.SolidContacts?.CONTACTS.find(each => each.webid === webid);
    const host = webid.replace(/^https?:\/\//, '').replace(/[/#].*$/, '');
    return contact
      ? { webid, id: contact.id, name: contact.name, contact, short: webid.replace(/^https?:\/\//, '') }
      : { webid, id: host, name: host, contact: null, short: webid.replace(/^https?:\/\//, '') };
  }
  // People in People who can be shared with: those with a WebID.
  const people = () => (window.SolidContacts?.CONTACTS || []).filter(each => each.type !== 'organisation' && !each.me);

  // The access that applies: the item's own, or the nearest folder's.
  function effective(address) {
    for (let at = address; at; at = at === parentOf(at) ? '' : parentOf(at)) {
      if (acl[at]) return { from: at, own: at === address, people: acl[at].people, public: acl[at].public || null };
      if (at.match(/^https:\/\/[^/]+\/$/)) break;
    }
    return { from: null, own: false, people: {}, public: null };
  }
  // What a change does to an item that follows its folder: it gets its own
  // sharing, a copy of the folder's, which is then changed.
  function ownCopy(address) {
    if (!acl[address]) {
      const now = effective(address);
      acl[address] = { people: { ...now.people }, ...(now.public ? { public: now.public } : {}) };
    }
    return acl[address];
  }
  function share(address, webid, level) {
    ownCopy(address).people[webid] = level;
    save();
  }
  function unshare(address, webid) {
    delete ownCopy(address).people[webid];
    save();
  }
  function setPublic(address, level) {
    const own = ownCopy(address);
    if (level) own.public = level;
    else delete own.public;
    save();
  }
  // Follow the folder again: the item's own sharing goes.
  function follow(address) {
    delete acl[address];
    save();
  }
  // Items inside a folder that have sharing of their own, which the folder's doesn't reach.
  const exceptions = folder => Object.keys(acl).filter(at => at !== folder && at.startsWith(folder));

  // Everything with sharing of its own that someone is in, or that is public.
  function sharedItems() {
    return Object.entries(acl)
      .filter(([, entry]) => Object.keys(entry.people).length || entry.public)
      .map(([address, entry]) => ({ address, ...entry }))
      .sort((a, b) => a.address.localeCompare(b.address));
  }
  function byPerson() {
    const map = new Map();
    for (const item of sharedItems()) {
      for (const [webid, level] of Object.entries(item.people)) {
        if (!map.has(webid)) map.set(webid, []);
        map.get(webid).push({ address: item.address, level });
      }
    }
    return map;
  }
  function stopAll(webid) {
    const touched = [];
    for (const [address, entry] of Object.entries(acl)) {
      if (entry.people[webid]) {
        touched.push([address, entry.people[webid]]);
        delete entry.people[webid];
      }
    }
    save();
    return touched;
  }
  function restore(webid, touched) {
    for (const [address, level] of touched) (acl[address] ||= { people: {} }).people[webid] = level;
    save();
  }

  // Sync: a change reaches the pod a moment later, or waits while offline.
  let state = 'synced';
  let timer = 0;
  const online = () => document.body?.dataset.connection !== 'offline';
  function changed() {
    clearTimeout(timer);
    state = online() ? 'pending' : 'offline';
    announce();
    if (state === 'pending') timer = setTimeout(() => { state = 'synced'; announce(); }, 900);
  }
  const announce = () => document.dispatchEvent(new CustomEvent('solid-sharing', { detail: { state } }));
  addEventListener('storage', event => {
    if (event.key === KEY) { acl = read(); announce(); }
  });
  if (document.body) {
    new MutationObserver(() => { if (online() && state === 'offline') changed(); })
      .observe(document.body, { attributes: true, attributeFilter: ['data-connection'] });
  }

  // In a few words, who can open an item, for a line in another app.
  function summary(address) {
    const now = effective(address);
    const names = Object.keys(now.people).map(webid => person(webid).name);
    const who = names.length > 2 ? `${names.slice(0, 2).join(', ')} and ${names.length - 2} more` : names.join(' and ');
    const parts = [who && `shared with ${who}`, now.public && (who ? 'public' : 'public: anyone with the address')].filter(Boolean);
    if (!parts.length) return { text: 'only you', shared: false, own: now.own };
    return { text: parts.join(' · ') + (now.own ? '' : ` · through ${nameOf(now.from)}`), shared: true, own: now.own };
  }

  window.SolidSharing = {
    summary,
    ME, LEVELS, WITH_YOU, owned, rootOf, parentOf, nameOf, isFolder, person, people, effective,
    share, unshare, setPublic, follow, exceptions, sharedItems, byPerson, stopAll, restore,
    state: () => state
  };
})();
