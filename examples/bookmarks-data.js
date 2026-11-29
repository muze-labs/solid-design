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
      tags: ['Solid', 'spec'], note: 'The version we test the Workbench against.'
    }),
    bookmark('visitors', 'reading', '2026-11-27T16:40', `${REPORT}#page=2`, 'Visitors per month', {
      kind: 'place', document: { address: REPORT, name: 'Annual report', page: 2, at: 'the chart' }, tags: ['studio']
    }),
    bookmark('annotation-model', 'links', '2026-11-26T21:15', 'https://www.w3.org/TR/annotation-model/', 'Web Annotation Data Model', {
      tags: ['Solid', 'annotations', 'spec'],
      summary: 'The W3C model for notes, highlights, tags and bookmarks on any web resource, and how to point at part of one.',
      note: 'Bookmarks here are annotations too.'
    }),
    bookmark('local-first', 'links', '2026-11-24T08:30', 'https://www.inkandswitch.com/local-first/', 'Local-first software', {
      tags: ['local-first'], note: 'Still the best introduction.',
      via: { name: 'Hacker News', address: 'https://news.ycombinator.com/from?site=inkandswitch.com' }
    }),
    bookmark('metro', 'research', '2026-11-12T14:00', 'https://aresluna.org/ui-style-guides/Windows%20Mobile/Design%20library%20for%20Windows%20Phone%208%20(2015)/hh202915.html', 'Design library for Windows Phone 8', {
      tags: ['design', 'WP8'], note: 'Type first, no chrome. Where our look comes from.'
    }),
    bookmark('forum', 'reading', '2026-11-03T19:20', 'https://forum.solidproject.org/latest.rss', 'Solid community forum', {
      kind: 'feed', tags: ['Solid'], site: 'forum.solidproject.org'
    }),
    bookmark('hn', 'reading', '2026-10-20T07:45', 'https://news.ycombinator.com/rss', 'Hacker News', {
      kind: 'feed', site: 'news.ycombinator.com'
    }),
    bookmark('newsletter', 'reading', '2026-10-15T12:00', 'https://werkplaats.example/newsletter', 'Werkplaats newsletter', {
      kind: 'feed', site: 'werkplaats.example', emailOnly: true
    }),
    bookmark('riso', 'research', '2026-10-02T11:10', 'https://printlab.example/guides/risograph', 'How to print on a risograph', {
      tags: ['print lab'], note: 'For the course in spring.'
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
      tags: ['Local-First', 'writing'], note: 'For the offline chapter.'
    }),
    bookmark('julia-writing', 'julia', '2026-11-25T13:30', 'https://www.nngroup.com/articles/how-users-read-on-the-web/', 'How users read on the web', {
      tags: ['writing'], summary: 'People scan: lead with the point, one idea per paragraph.'
    }),
    bookmark('vera-protocol', 'vera', '2026-11-28T17:10', 'https://solidproject.org/TR/protocol', 'Solid Protocol', {
      tags: ['solid', 'werkplaats'], note: 'Ask Sam which version the booking app should use.'
    }),
    bookmark('vera-laser', 'vera', '2026-11-20T10:00', 'https://werkplaats.example/handbook/laser-cutter', 'Laser cutter safety', {
      tags: ['print lab', 'werkplaats']
    }),
    bookmark('vince-animation', 'vince', '2026-11-27T22:05', 'https://animation.example/twelve-principles', 'The twelve principles of animation', {
      tags: ['animation', 'design'], note: 'Squash and stretch, for the toolbar.'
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
  let seed = 7;
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pick = list => list[Math.floor(next() * list.length)];
  const COLLECTION_IDS = ['reading', 'reading', 'research', 'links'];
  for (let day = Date.parse('2025-01-03'); day < Date.parse('2026-11-01'); day += 86400000 * (1 + Math.floor(next() * 4))) {
    const date = new Date(day).toISOString().slice(0, 10);
    if (date.startsWith('2025-08')) continue;
    const [tag, titles, sites] = pick(ARCHIVE);
    const title = pick(titles);
    const site = pick(sites);
    const extra = next() < 0.3 ? [pick(ARCHIVE)[0]] : [];
    const tags = [...new Set([tag, ...extra])];
    const hour = String(7 + Math.floor(next() * 15)).padStart(2, '0');
    const id = `a-${date}-${BOOKMARKS.length}`;
    BOOKMARKS.push(bookmark(id, pick(COLLECTION_IDS), `${date}T${hour}:${next() < 0.5 ? '15' : '40'}`,
      `https://${site}/${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`, title, { tags, ...(next() < 0.35 ? { note: 'Worth coming back to.' } : {}) }));
  }

  // Entries of the feeds you bookmarked, by the source's own date.
  const ENTRIES = [
    { id: 'forum-release', source: 'forum', date: '2026-11-29T09:12', title: 'Notes from the November community call', target: 'https://forum.solidproject.org/' },
    { id: 'hn-sync', source: 'hn', date: '2026-11-29T08:40', title: 'Show HN: A sync engine for local-first apps', target: 'https://sync.example/', discussion: 'https://news.ycombinator.com/' },
    { id: 'forum-migrate', source: 'forum', date: '2026-11-26T15:02', title: 'Moving a pod between providers', target: 'https://forum.solidproject.org/' },
    { id: 'hn-feeds', source: 'hn', date: '2026-11-25T18:20', title: 'RSS is still the best way to follow the web', target: 'https://blog.example.net/rss-still', discussion: 'https://news.ycombinator.com/' }
  ];
  // What you opened lately on this device, newest first. Kept locally: it
  // says what you read, which isn't for the pod to know unless you choose.
  const OPENED = ['finances', 'protocol', 'metro', 'riso'];
  // How each feed source last refreshed. Quiet is not the same as broken.
  const SOURCES = {
    forum: { refreshed: '10 minutes ago', state: 'ok' },
    hn: { refreshed: '2 hours ago', state: 'retry', reason: 'Hacker News didn’t answer just now. Trying again in a few minutes.' },
    newsletter: { state: 'none', reason: 'Email only: it has no feed to read yet.' }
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
    dateLabel, periodOf, tagKey, hostOf, sameTarget
  };
})();
