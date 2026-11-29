// Example pages only: the pretend bookmark collections of the Bookmarks
// example. A real app reads each collection from its Turtle file in a pod:
// a bookmark is a Web Annotation with the motivation oa:bookmarking, its
// target the page (or a place in a PDF, with the selectors Documents uses),
// its tags oa:tagging bodies, and its note and summary text bodies.
// See docs/bookmarks.md.
//
// - Who can read a bookmark is who can read its collection: one file, so
//   one access resource (share-data.js). A collection has one audience.
// - Each save is a record of its own, with its own address, even when
//   someone else saved the same page. Views group them; the data doesn't.
// - A feed source is a bookmark too (kind: 'feed'). Its entries are not
//   bookmarks until someone saves one.
(() => {
  // The day the example is set on, so the dates read the same every time.
  const TODAY = '2026-11-29';
  const SAM = 'https://sam.example/profile/card#me';
  const JULIA = 'https://julia.example/profile/card#me';
  const VERA = 'https://vera.example/#me';
  const VINCE = 'https://vince.example/profile#me';
  const REPORT = 'https://studio.example/Documents/Annual%20report.pdf';

  // Collections: one file each. Colours as lines on a metro map.
  const COLLECTIONS = {
    reading: { name: 'Reading list', owner: SAM, colour: 'teal', file: 'https://sam.example/Bookmarks/reading-list.ttl' },
    research: { name: 'Studio research', owner: SAM, colour: 'amber', file: 'https://studio.example/Bookmarks/research.ttl' },
    links: { name: 'Sam’s links', owner: SAM, colour: 'magenta', file: 'https://sam.example/public/bookmarks.ttl' },
    julia: { name: 'Julia’s links', owner: JULIA, colour: 'violet', file: 'https://julia.example/public/bookmarks.ttl', audience: 'public' },
    vera: { name: 'Werkplaats reading', owner: VERA, colour: 'emerald', file: 'https://vera.example/werkplaats/bookmarks.ttl', audience: 'shared with you' },
    vince: { name: 'Animation', owner: VINCE, colour: 'orange', file: 'https://vince.example/public/bookmarks.ttl', audience: 'public' }
  };

  // People you follow, by WebID: whose saves reach feeds, and which of their
  // collections you subscribe to (shown in tags and search).
  const FOLLOWING = {
    [JULIA]: { feed: true, collections: ['julia'] },
    [VERA]: { feed: true, collections: ['vera'] }
  };

  const bookmark = (id, collection, saved, target, title, more = {}) => ({ id, collection, saved, target, title, tags: [], kind: 'page', ...more });

  const BOOKMARKS = [
    bookmark('protocol', 'research', '2026-11-29T10:05', 'https://solidproject.org/TR/protocol', 'Solid Protocol', {
      tags: ['Solid', 'spec'], note: 'The version we test the Workbench against.',
      summary: 'How Solid servers and apps talk: resources and containers over HTTP, authentication with Solid-OIDC, and who may read or change what.', summaryBy: 'assistant'
    }),
    bookmark('visitors', 'reading', '2026-11-27T16:40', `${REPORT}#page=2`, 'Visitors per month', {
      kind: 'place', document: { address: REPORT, name: 'Annual report', page: 2, at: 'the chart' }, tags: ['studio'],
      summary: 'Visitors rose every month but August, with the open days as peaks.', summaryBy: 'you'
    }),
    bookmark('annotation-model', 'links', '2026-11-26T21:15', 'https://www.w3.org/TR/annotation-model/', 'Web Annotation Data Model', {
      tags: ['Solid', 'annotations', 'spec'],
      summary: 'The W3C model for notes, highlights, tags and bookmarks on any web resource, and how to point at part of one.', summaryBy: 'page',
      note: 'Bookmarks here are annotations too.'
    }),
    bookmark('local-first', 'links', '2026-11-24T08:30', 'https://www.inkandswitch.com/local-first/', 'Local-first software', {
      tags: ['local-first'], note: 'Still the best introduction.',
      summary: 'Seven ideals for software that keeps your data on your own devices, works offline and still lets people collaborate, and how CRDTs get close.', summaryBy: 'assistant',
      via: { name: 'Hacker News', address: 'https://news.ycombinator.com/from?site=inkandswitch.com' }
    }),
    bookmark('metro', 'research', '2026-11-12T14:00', 'https://aresluna.org/ui-style-guides/Windows%20Mobile/Design%20library%20for%20Windows%20Phone%208%20(2015)/hh202915.html', 'Design library for Windows Phone 8', {
      tags: ['design', 'WP8'], note: 'Type first, no chrome. Where our look comes from.',
      summary: 'Microsoft’s guidance for Windows Phone 8 apps: pivots and panoramas, the app bar, type and the Metro grid.', summaryBy: 'assistant'
    }),
    bookmark('forum', 'reading', '2026-11-03T19:20', 'https://forum.solidproject.org/latest.rss', 'Solid community forum', {
      kind: 'feed', tags: ['Solid'], site: 'forum.solidproject.org',
      summary: 'Latest topics from the Solid community forum.', summaryBy: 'page'
    }),
    bookmark('hn', 'reading', '2026-10-20T07:45', 'https://news.ycombinator.com/rss', 'Hacker News', {
      kind: 'feed', site: 'news.ycombinator.com',
      summary: 'Links and discussion about technology and startups, voted up by readers.', summaryBy: 'page'
    }),
    bookmark('newsletter', 'reading', '2026-10-15T12:00', 'https://werkplaats.example/newsletter', 'Werkplaats newsletter', {
      kind: 'feed', site: 'werkplaats.example', emailOnly: true
    }),
    bookmark('riso', 'research', '2026-10-02T11:10', 'https://printlab.example/guides/risograph', 'How to print on a risograph', {
      tags: ['print lab'], note: 'For the course in spring.',
      summary: 'Preparing two-colour artwork, choosing paper and lining up the drums on a risograph.', summaryBy: 'assistant'
    }),
    bookmark('atom', 'links', '2026-09-18T09:00', 'https://www.rfc-editor.org/rfc/rfc4287', 'The Atom Syndication Format', {
      tags: ['feeds', 'spec']
    }),
    // Brought over from the Documents reader, which never kept a date.
    bookmark('finances', 'reading', null, `${REPORT}#page=5`, 'Finances', {
      kind: 'place', document: { address: REPORT, name: 'Annual report', page: 5 }, tags: ['studio', 'funding'],
      note: 'The grant ends next year: bring this to the board.', imported: { from: 'Documents', on: '2026-11-29' }
    }),

    // Others' saves, from the collections you follow or may follow.
    bookmark('julia-local-first', 'julia', '2026-11-22T20:00', 'https://www.inkandswitch.com/local-first/', 'Local-first software', {
      tags: ['Local-First', 'writing'], note: 'For the offline chapter.',
      summary: 'Why apps should keep working without a server, and the data structures that let them sync later.', summaryBy: 'you'
    }),
    bookmark('julia-writing', 'julia', '2026-11-25T13:30', 'https://www.nngroup.com/articles/how-users-read-on-the-web/', 'How users read on the web', {
      tags: ['writing'], summary: 'People scan: lead with the point, one idea per paragraph.', summaryBy: 'you'
    }),
    bookmark('vera-protocol', 'vera', '2026-11-28T17:10', 'https://solidproject.org/TR/protocol', 'Solid Protocol', {
      tags: ['solid', 'werkplaats'], note: 'Ask Sam which version the booking app should use.',
      summary: 'The specification of Solid: how pods store resources and decide who can read them.', summaryBy: 'assistant'
    }),
    bookmark('vera-laser', 'vera', '2026-11-20T10:00', 'https://werkplaats.example/handbook/laser-cutter', 'Laser cutter safety', {
      tags: ['print lab', 'werkplaats'],
      summary: 'Which materials may go in the laser cutter, and what to do when something catches fire.', summaryBy: 'page'
    }),
    bookmark('vince-animation', 'vince', '2026-11-27T22:05', 'https://animation.example/twelve-principles', 'The twelve principles of animation', {
      tags: ['animation', 'design'], note: 'Squash and stretch, for the toolbar.',
      summary: 'Disney’s twelve principles, from squash and stretch to appeal, each with a short example.', summaryBy: 'assistant'
    })
  ];

  // A larger archive, so the example shows hundreds of saves: about two
  // years of a few links a week, spread over your three collections. Made
  // the same every time. August 2025 has none (a holiday), so its month in
  // the jump list is dimmed.
  const ARCHIVE = [
    ['design', ['Grids that hold', 'Type scales for small screens', 'Designing empty states', 'Colour as meaning', 'Icons that explain themselves', 'Motion with a purpose', 'Line length and reading', 'Lowercase interfaces', 'Contrast without shadows', 'Pivot or panorama'], ['typeset.example', 'grids.example', 'motion.example']],
    ['Solid', ['Access control, explained', 'Pods for teams', 'Type indexes in practice', 'Notifications on a pod', 'Linking records across pods', 'WebIDs for organisations', 'Moving between providers', 'Containers and slugs'], ['pods.example', 'linkeddata.example']],
    ['local-first', ['Sync without a server', 'Conflicts people understand', 'Offline by default', 'CRDTs in plain words', 'Caches that tell the truth'], ['offline.example', 'sync.example']],
    ['print lab', ['Paper weights compared', 'Laser cutting plywood', 'Screen printing at home', 'Inks that last', 'Binding a zine'], ['printlab.example', 'paper.example']],
    ['writing', ['Short sentences', 'Writing help pages', 'Naming things', 'Plain words for settings', 'Errors that help'], ['words.example', 'docs.example']],
    ['accessibility', ['Focus you can see', 'Screen readers and lists', 'Keyboard first', 'Forms that explain', 'Reduced motion'], ['a11y.example', 'inclusive.example']],
    ['funding', ['Grants for makerspaces', 'Writing a budget', 'Community shares', 'Reporting to funders'], ['funds.example', 'commons.example']]
  ];
  // What each archived page is about, as its summary. Who wrote it differs:
  // the assistant drafted some and they were accepted, some come from the
  // page's own description, some were written by hand, some have none yet.
  const SUMMARIES = {
    'Grids that hold': 'Building a layout grid that survives long words, translations and small screens.',
    'Type scales for small screens': 'Choosing a few type sizes that stay readable from a phone to a wall screen.',
    'Designing empty states': 'What a list should say when it has nothing in it yet, and why each reason needs its own words.',
    'Colour as meaning': 'Using colour only where it tells something, so it still means something when it appears.',
    'Icons that explain themselves': 'When an icon needs a label beside it, which is nearly always.',
    'Motion with a purpose': 'Animation that shows where something came from and went, and nothing more.',
    'Line length and reading': 'Why lines of 45 to 75 characters are easier to read, with measurements.',
    'Lowercase interfaces': 'Lowercase titles and commands, where the style came from, and what it does to reading.',
    'Contrast without shadows': 'Separating surfaces with space and type instead of shadows and borders.',
    'Pivot or panorama': 'Two ways to lay out a phone app: views of one thing, or a wide page to pan across.',
    'Access control, explained': 'Who may read or change a resource in a pod, and how a folder’s rules reach what is in it.',
    'Pods for teams': 'Setting up a pod a whole team shares, with roles that follow people as they come and go.',
    'Type indexes in practice': 'How apps find each other’s data in a pod through public and private type indexes.',
    'Notifications on a pod': 'Getting told when a resource changes, with the Solid Notifications protocol.',
    'Linking records across pods': 'Pointing from a record in one pod to one in another, and keeping the link working.',
    'WebIDs for organisations': 'Giving a studio or a school a WebID of its own, separate from its members.',
    'Moving between providers': 'Taking a pod to another provider without breaking the links into it.',
    'Containers and slugs': 'How a pod names new resources, and when to choose the name yourself.',
    'Sync without a server': 'Devices that sync with each other directly, and what they need to agree on.',
    'Conflicts people understand': 'Showing a change made in two places so a person can choose, instead of losing one.',
    'Offline by default': 'Apps that save on the device first and treat the network as a bonus.',
    'CRDTs in plain words': 'Data types that merge changes made apart, explained without the maths.',
    'Caches that tell the truth': 'Showing how old cached data is, so stale is never mistaken for current.',
    'Paper weights compared': 'Which paper weights fold, feed and print well, from 80 to 300 grams.',
    'Laser cutting plywood': 'Settings, kerf and burn marks when cutting 3 to 6 mm plywood.',
    'Screen printing at home': 'A first screen print with a frame, emulsion and a bathroom for a darkroom.',
    'Inks that last': 'Pigment inks against dye inks, and which survive years of sunlight.',
    'Binding a zine': 'Saddle stitching, stab binding and folding a one-sheet zine.',
    'Short sentences': 'Why short sentences are easier to read, and how to split a long one.',
    'Writing help pages': 'Help that starts with what the reader wants to do, not with the menu.',
    'Naming things': 'Choosing names for features that people use when they talk about them.',
    'Plain words for settings': 'Describing a setting by what changes for the person, not how it works.',
    'Errors that help': 'An error says what happened, what is kept, and what to do next.',
    'Focus you can see': 'Keyboard focus that is always visible, and how to style it without losing it.',
    'Screen readers and lists': 'How screen readers announce lists, and what breaks when a list is styled away.',
    'Keyboard first': 'Designing every interaction to work with a keyboard before adding a pointer.',
    'Forms that explain': 'Labels, hints and errors that tell people what a field needs before they guess.',
    'Reduced motion': 'What to change when someone asks for less motion, and what to keep.',
    'Grants for makerspaces': 'Funds that support community workshops, with deadlines and what they ask for.',
    'Writing a budget': 'A budget a funder can read: what it costs, why, and what happens if it costs more.',
    'Community shares': 'Raising money from members by selling shares in a cooperative.',
    'Reporting to funders': 'What to put in a report so a funder sees what their money did.'
  };
  // How a saved summary came about (the data's provenance of the text):
  // drafted by the assistant and accepted, the page's own description, or
  // written by its owner.
  const BY = ['assistant', 'assistant', 'page', 'you', 'none'];
  let seed = 7;
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pick = list => list[Math.floor(next() * list.length)];
  const hash = text => [...text].reduce((sum, c) => (sum * 31 + c.charCodeAt(0)) >>> 0, 7);
  function archive(collections, from, to, gap) {
    for (let day = Date.parse(from); day < Date.parse(to); day += 86400000 * (1 + Math.floor(next() * gap))) {
      const date = new Date(day).toISOString().slice(0, 10);
      if (date.startsWith('2025-08')) continue;
      const [tag, titles, sites] = pick(ARCHIVE);
      const title = pick(titles);
      const site = pick(sites);
      const extra = next() < 0.3 ? [pick(ARCHIVE)[0]] : [];
      const tags = [...new Set([tag, ...extra])];
      const hour = String(7 + Math.floor(next() * 15)).padStart(2, '0');
      const id = `a-${date}-${BOOKMARKS.length}`;
      const by = BY[hash(id) % BY.length];
      BOOKMARKS.push(bookmark(id, pick(collections), `${date}T${hour}:${next() < 0.5 ? '15' : '40'}`,
        `https://${site}/${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`, title, {
          tags, ...(next() < 0.35 ? { note: 'Worth coming back to.' } : {}),
          ...(by === 'none' ? {} : { summary: SUMMARIES[title], summaryBy: by })
        }));
    }
  }
  archive(['reading', 'reading', 'research', 'links'], '2025-01-03', '2026-11-01', 4);
  // Some months of Julia's and Vera's, so their feeds have months to choose.
  seed = 11;
  archive(['julia'], '2026-03-02', '2026-11-15', 9);
  seed = 23;
  archive(['vera'], '2026-06-08', '2026-11-12', 12);

  // Entries of the feeds you bookmarked, by the source's own date, with the
  // summary the feed gives. A feed only carries its latest entries; the
  // older months are those the app has kept since you first read it.
  const ENTRIES = [
    { id: 'forum-release', source: 'forum', date: '2026-11-29T09:12', title: 'Notes from the November community call', target: 'https://forum.solidproject.org/t/november-call', summary: 'Minutes of the monthly call: the specification’s next draft, a new test suite and the meetup in spring.' },
    { id: 'hn-sync', source: 'hn', date: '2026-11-29T08:40', title: 'Show HN: A sync engine for local-first apps', target: 'https://sync.example/', discussion: 'https://news.ycombinator.com/', summary: 'An open-source engine that syncs app data between devices and an optional server, with conflicts kept for the person to choose.' },
    { id: 'forum-migrate', source: 'forum', date: '2026-11-26T15:02', title: 'Moving a pod between providers', target: 'https://forum.solidproject.org/t/moving-a-pod', summary: 'A thread on exporting a pod, keeping its WebID and leaving redirects behind for links into it.' },
    { id: 'hn-feeds', source: 'hn', date: '2026-11-25T18:20', title: 'RSS is still the best way to follow the web', target: 'https://blog.example.net/rss-still', discussion: 'https://news.ycombinator.com/', summary: 'An essay on reading the web on your own terms: no algorithm, no account, every site in one place.' }
  ];
  const OLDER = {
    forum: [['2026-08-04', 'Summer of Solid: what we are building', 'Members share their projects for the summer, from a recipe app to a school’s pods.'],
      ['2026-08-19', 'Type indexes, two years on', 'How apps use type indexes today, and what should change in the specification.'],
      ['2026-09-02', 'Solid at the library conference', 'A report from a talk about pods for library members, with the slides.'],
      ['2026-09-15', 'A test suite for access control', 'Help wanted testing servers against the new access control tests.'],
      ['2026-09-30', 'Notes from the September community call', 'Minutes of the monthly call: notifications, a new server release and translations.'],
      ['2026-10-09', 'Which server for a small team?', 'People compare servers they run for teams of five to fifty.'],
      ['2026-10-21', 'Solid-OIDC and native apps', 'Signing in from a phone app, and what the specification says about redirects.'],
      ['2026-10-28', 'Notes from the October community call', 'Minutes of the monthly call: the next draft, client libraries and a meetup in spring.'],
      ['2026-11-05', 'Bookmarks as Web Annotations', 'A proposal to store bookmarks as annotations, so any app can read them.'],
      ['2026-11-13', 'Pods for schools: first results', 'A pilot with three schools, what worked and what pupils asked for.']],
    hn: [['2026-10-22', 'The case for boring technology, again', 'Choosing tools you know well over new ones, ten years after the first essay.'],
      ['2026-10-27', 'Ask HN: How do you keep your bookmarks?', 'Readers describe their systems, from browser folders to plain text files.'],
      ['2026-11-03', 'A CRDT for rich text, explained', 'How a shared document merges edits made offline, with interactive diagrams.'],
      ['2026-11-11', 'Show HN: An RSS reader in one HTML file', 'A reader that runs from a single file and keeps its feeds in the browser.'],
      ['2026-11-19', 'Why we moved our data back to our own servers', 'A small company on leaving a cloud database, and what it cost.']]
  };
  for (const [source, list] of Object.entries(OLDER)) {
    for (const [date, title, summary] of list) {
      ENTRIES.push({ id: `${source}-${date}`, source, date: `${date}T12:00`, title, summary,
        target: source === 'forum' ? `https://forum.solidproject.org/t/${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}` : `https://${['blog.example.net', 'sync.example', 'notes.example'][hash(title) % 3]}/${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40)}`,
        ...(source === 'hn' ? { discussion: 'https://news.ycombinator.com/' } : {}) });
    }
  }
  ENTRIES.sort((a, b) => b.date.localeCompare(a.date));

  // The link metadata service (Launcher's Discover shortcut metadata) reads
  // a page's title, description and icon. These stand in for what it would
  // find. Icons here are made up for the example: a real one is the site's
  // own, normalised by the service and kept in the collection as icons/.
  // Sites without an icon show the kind of bookmark instead.
  const NO_ICON = new Set(['rfc-editor.org', 'printlab.example', 'words.example', 'werkplaats.example', 'funds.example']);
  const ICON_COLOURS = ['#1ba1e2', '#a4c400', '#d80073', '#fa6800', '#6a00ff', '#008a00', '#e51400', '#0050ef', '#825a2c', '#00aba9', '#f0a30a', '#647687'];
  const SHAPES = [
    c => `<rect width="16" height="16" fill="${c}"/><circle cx="8" cy="8" r="4" fill="#fff"/>`,
    c => `<circle cx="8" cy="8" r="8" fill="${c}"/>`,
    c => `<path d="M8 1 15 15H1z" fill="${c}"/>`,
    c => `<rect width="16" height="16" fill="${c}"/><path d="M0 11h16v3H0z" fill="#fff"/>`,
    c => `<rect width="16" height="16" fill="#fff"/><path d="M0 0h16L0 16z" fill="${c}"/>`,
    c => `<rect x="2" y="2" width="12" height="12" fill="none" stroke="${c}" stroke-width="3"/>`
  ];
  function siteIcon(host) {
    if (NO_ICON.has(host)) return null;
    const h = hash(host);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16">${SHAPES[(h >>> 4) % SHAPES.length](ICON_COLOURS[h % ICON_COLOURS.length])}</svg>`;
    return `data:image/svg+xml,${encodeURIComponent(svg)}`;
  }
  // What the service and the assistant would say about a page, for the
  // save dialog. Known pages have a description; the assistant drafts from
  // the page's text. Pages it can't read give it nothing to go on.
  const PAGES = {
    'https://solidproject.org/TR/protocol': { title: 'Solid Protocol', description: 'The Solid Protocol specification.' },
    'https://www.inkandswitch.com/local-first/': { title: 'Local-first software: You own your data, in spite of the cloud', description: 'Cloud apps make collaboration easy, but you don’t own your data.' },
    'https://example.org/article': { title: 'An example article' }
  };
  for (const entry of ENTRIES) PAGES[entry.target] ||= { title: entry.title, description: entry.summary, draft: entry.summary };
  for (const each of BOOKMARKS) {
    if (each.kind !== 'page') continue;
    const page = PAGES[each.target] ||= { title: each.title };
    if (each.summaryBy === 'page') page.description ||= each.summary;
    if (each.summary) page.draft ||= each.summary;
  }
  function readPage(address) {
    const known = PAGES[address] || PAGES[address.replace(/#.*$/, '')];
    let host = '';
    try { host = new URL(address).hostname.replace(/^www\./, ''); } catch { return null; }
    const path = new URL(address).pathname.split('/').filter(Boolean).at(-1) || '';
    const guess = path ? path.replace(/\.[a-z]+$/, '').replace(/[-_]+/g, ' ').replace(/^./, c => c.toUpperCase()) : host;
    return { title: known?.title || guess, description: known?.description || '', draft: known?.draft || known?.description || '', icon: siteIcon(host), host };
  }

  // What you opened lately on this device, newest first. Kept locally: it
  // says what you read, which isn't for the pod to know unless you choose.
  const OPENED = ['finances', 'protocol', 'metro', 'riso'];
  // How each feed source last refreshed. Quiet is not the same as broken.
  const SOURCES = {
    forum: { refreshed: '10 minutes ago', state: 'ok' },
    hn: { refreshed: '2 hours ago', state: 'retry', reason: 'Hacker News didn’t answer just now. Trying again in a few minutes.' },
    newsletter: { state: 'none', reason: 'email only · no feed to read yet' }
  };

  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const dayOf = stamp => stamp?.slice(0, 10);
  // Days between a date and TODAY.
  const age = stamp => Math.round((Date.parse(TODAY) - Date.parse(dayOf(stamp))) / 86400000);
  function dateLabel(stamp) {
    if (!stamp) return 'date unknown';
    const [year, month, day] = dayOf(stamp).split('-').map(Number);
    const when = `${day} ${MONTHS[month - 1]}${year === Number(TODAY.slice(0, 4)) ? '' : ` ${year}`}`;
    const days = age(stamp);
    const time = stamp.length > 10 ? `, ${stamp.slice(11, 16)}` : '';
    return days === 0 ? `today${time}` : days === 1 ? `yesterday${time}` : when;
  }
  // Groups in a log, newest first: today, this week, then by month.
  function periodOf(stamp) {
    if (!stamp) return { id: 'unknown', title: 'date unknown' };
    const days = age(stamp);
    if (days === 0) return { id: 'today', title: 'today' };
    if (days < 7) return { id: 'week', title: 'this week' };
    const month = MONTHS[Number(stamp.slice(5, 7)) - 1].toLowerCase();
    return { id: stamp.slice(0, 7), title: stamp.slice(0, 4) === TODAY.slice(0, 4) ? month : `${month} ${stamp.slice(0, 4)}` };
  }

  // A tag's key: trimmed, any case. Each author's own spelling stays.
  const tagKey = tag => tag.trim().toLocaleLowerCase();
  const hostOf = address => address.replace(/^https?:\/\//, '').replace(/[/?#].*$/, '').replace(/^www\./, '');
  // Two saves of a page are the same target; places in a PDF stay apart.
  const sameTarget = (a, b) => a.target === b.target;

  window.SolidBookmarks = {
    TODAY, SAM, JULIA, VERA, VINCE, COLLECTIONS, FOLLOWING, BOOKMARKS, ENTRIES, SOURCES, OPENED, MONTHS,
    dateLabel, periodOf, tagKey, hostOf, sameTarget, siteIcon, readPage
  };
})();
