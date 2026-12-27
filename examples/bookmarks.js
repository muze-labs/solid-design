// Example page only: Bookmarks (bookmarks.html). Draws the four views of
// the list and every detail from bookmarks-data.js, before the design
// system's scripts enhance them, and shows saving, editing in place,
// following and filtering. Nothing reaches a pod: changes are kept in
// localStorage. See docs/bookmarks.md for the design.
//
// - saved: your own bookmarks, newest first, in your collections' colours.
// - tags: yours and those of collections you follow, merged by word.
// - feeds: who you follow, then what's new; a feed, a person or your
//   own feed opens as a reader, a month at a time.
// - titles, summaries and icons come from the page when saving.
(() => {
  const B = window.SolidBookmarks;
  const S = window.SolidSharing;
  const C = window.SolidContacts;
  const esc = text => String(text ?? '').replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  const icon = (name, className = 'solid-row-icon') => `<svg class="ds-icon ds-icon-feather ${className}" aria-hidden="true"><use href="/assets/feather-icons.svg#${name}"></use></svg>`;
  const read = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
  };
  const write = (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private window: kept until reload */ }
  };

  // What changed since the example data: saves, edits, follows, filter.
  const stored = read('solid-guide-bookmarks', { added: [], edits: {} });
  const bookmarks = [...B.BOOKMARKS, ...stored.added].map(each => ({ ...each, ...(stored.edits[each.id] || {}) }));
  const following = read('solid-guide-bookmarks-following', B.FOLLOWING);
  const hidden = new Set(read('solid-guide-bookmarks-hidden', []));
  const saveChanges = () => {
    const original = new Set(B.BOOKMARKS.map(each => each.id));
    write('solid-guide-bookmarks', {
      added: bookmarks.filter(each => !original.has(each.id)),
      edits: Object.fromEntries(bookmarks.filter(each => original.has(each.id) && stored.edits[each.id]).map(each => [each.id, stored.edits[each.id]]))
    });
  };

  // Collections are coloured like lines on a metro map, never in the
  // accent: one that has the accent's colour moves to a free one.
  const PALETTE = ['teal', 'amber', 'magenta', 'violet', 'emerald', 'orange', 'crimson', 'indigo', 'olive', 'brown', 'cobalt', 'pink'];
  const accent = localStorage.getItem('solid-guide-accent');
  for (const collection of Object.values(B.COLLECTIONS)) {
    if (collection.colour !== accent) continue;
    const used = new Set(Object.values(B.COLLECTIONS).map(each => each.colour));
    collection.colour = PALETTE.find(name => !used.has(name) && name !== accent);
  }

  const byId = Object.fromEntries(bookmarks.map(each => [each.id, each]));
  const collectionOf = bookmark => B.COLLECTIONS[bookmark.collection];
  const isMine = bookmark => collectionOf(bookmark).owner === B.SAM;
  const myCollections = () => Object.entries(B.COLLECTIONS).filter(([, each]) => each.owner === B.SAM).map(([id]) => id);
  const collectionsOf = webid => Object.entries(B.COLLECTIONS).filter(([, each]) => each.owner === webid).map(([id]) => id);
  const coloured = (id, text = B.COLLECTIONS[id].name) => `<span class="solid-collection-text solid-accent-${B.COLLECTIONS[id].colour}">${esc(text)}</span>`;
  // Others' bookmarks show in tags and search when you show their collection.
  const subscribed = id => following[B.COLLECTIONS[id].owner]?.collections.includes(id);
  const visible = bookmark => isMine(bookmark) || subscribed(bookmark.collection);
  const slug = text => B.tagKey(text).replace(/[^a-z0-9]+/g, '-');
  const personOf = webid => S.person(webid);
  const nameOf = webid => webid === B.SAM ? 'you' : personOf(webid).name;
  const personId = webid => `p-${personOf(webid).id}`;
  function picture(webid, className) {
    const contact = personOf(webid).contact;
    if (contact?.photo) return `<img class="${className}" src="${esc(contact.photo)}" alt="">`;
    const name = personOf(webid).name;
    return `<span class="${className}" data-initials="${esc(contact ? C.initials(name) : name[0].toUpperCase())}"${contact ? C.pictureStyle(contact) : ''} aria-hidden="true"></span>`;
  }

  // Who can read a collection, from its access resource (share-data.js) for
  // yours. Its bookmarks, notes, summaries and tags all share it.
  function audience(id) {
    const collection = B.COLLECTIONS[id];
    if (collection.owner !== B.SAM) return { short: collection.audience, sentence: '' };
    const now = S.effective(collection.file);
    const names = Object.keys(now.people).map(webid => personOf(webid).name);
    const listed = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0];
    if (now.public) return { short: 'public', public: true, sentence: 'Anyone can read it, with its note, summary and tags.' };
    if (names.length) return { short: `shared with ${listed}`, sentence: `${listed} can read it, with its note, summary and tags.` };
    return { short: 'only you', sentence: 'Only you can read it.' };
  }

  const KINDS = {
    page: { icon: 'globe', label: 'web page' },
    place: { icon: 'file-text', label: 'place in a document' },
    feed: { icon: 'rss', label: 'feed' }
  };
  function whereOf(bookmark) {
    if (bookmark.kind === 'place') return `${bookmark.document.name} · page ${bookmark.document.page}`;
    if (bookmark.kind === 'feed') return `feed · ${bookmark.site}`;
    return B.hostOf(bookmark.target);
  }
  // A page's icon, as the link metadata service found it; a site without
  // one shows the kind of bookmark instead. The example draws stand-ins.
  const siteImg = (host, className = 'bm-site-icon') => {
    const src = B.siteIcon(host);
    return src ? `<img class="${className}" src="${src}" alt="" width="16" height="16">` : '';
  };
  const rowIcon = bookmark => bookmark.kind === 'page' && B.siteIcon(B.hostOf(bookmark.target))
    ? siteImg(B.hostOf(bookmark.target), 'solid-row-icon bm-row-site') : icon(KINDS[bookmark.kind].icon);
  // ?assistant=none: no assistant set up, so summaries are written by hand.
  const ASSISTANT = new URLSearchParams(location.search).get('assistant') !== 'none';
  const tagsOf = bookmark => bookmark.tags.length ? ` · ${bookmark.tags.join(', ')}` : '';
  const newestFirst = (a, b) => (b.saved || '').localeCompare(a.saved || '');

  // saved: groups by period. The note and summary are searched but not
  // shown in the row; hidden text is not read out.
  function savedRow(bookmark) {
    return `<li data-solid-in="${esc(bookmark.collection)}"><a class="solid-row" id="row-b-${esc(bookmark.id)}" href="#b-${esc(bookmark.id)}">${rowIcon(bookmark)}${esc(bookmark.title)}<span class="solid-row-note">${esc(whereOf(bookmark) + tagsOf(bookmark))}</span><span hidden>${esc([bookmark.note, bookmark.summary].filter(Boolean).join(' '))}</span></a></li>`;
  }
  // saved is a jump list of months, newest first, as People is of
  // initials: a month heading opens the index of every month. Each month of a
  // collection is a resource of its own on the pod, so only the months
  // coming into view are loaded; the pod's listing says which months exist.
  const MONTH_NAMES = B.MONTHS.map(name => name.slice(0, 3).toLowerCase());
  const thisYear = B.TODAY.slice(0, 4);
  const monthOf = bookmark => bookmark.saved ? bookmark.saved.slice(0, 7) : 'unknown';
  // A month heading names its year only when it isn't this year; the index
  // says it to screen readers, so tile and heading read the same.
  function monthLabel(month, yearClass) {
    if (month === 'unknown') return '?';
    const [year, number] = month.split('-');
    return `${MONTH_NAMES[Number(number) - 1]}${year === thisYear ? '' : `<span class="${yearClass}"> ${year}</span>`}`;
  }
  const monthTitle = month => month === 'unknown' ? 'date unknown' : `${B.MONTHS[Number(month.slice(5)) - 1]} ${month.slice(0, 4)}`;
  const loaded = new Set();
  const monthsOfMine = () => {
    const months = [...new Set(bookmarks.filter(isMine).filter(each => each.saved).map(monthOf))].sort().reverse();
    return bookmarks.some(each => isMine(each) && !each.saved) ? [...months, 'unknown'] : months;
  };
  function monthRows(month) {
    const rows = bookmarks.filter(each => isMine(each) && monthOf(each) === month);
    if (month !== 'unknown') rows.sort(newestFirst);
    return rows.map(savedRow).join('');
  }
  const loadingRow = month => `<li class="bm-month-loading" data-bm-load="${month}"><div class="solid-progress" aria-hidden="true">${'<span class="solid-progress-dot"></span>'.repeat(5)}</div><p class="solid-status">loading ${esc(monthTitle(month).toLowerCase())}…</p></li>`;
  function renderSaved() {
    const months = monthsOfMine();
    // The newest months come with the app; the rest as they come into view.
    for (const month of months.slice(0, 2)) loaded.add(month);
    const years = [...new Set(months.filter(month => month !== 'unknown').map(month => month.slice(0, 4)))];
    const tiles = years.map(year => `<p class="bm-index-year">${year}</p>${MONTH_NAMES.map((name, number) => {
      const month = `${year}-${String(number + 1).padStart(2, '0')}`;
      if (month > B.TODAY.slice(0, 7)) return '';
      return months.includes(month)
        ? `<a class="solid-jump" href="#bm-group-${month}">${monthLabel(month, 'solid-sr-only')}</a>`
        : `<a class="solid-jump" role="link" aria-disabled="true">${monthLabel(month, 'solid-sr-only')}</a>`;
    }).join('')}`).join('');
    const unknown = months.includes('unknown') ? `<p class="bm-index-year">date unknown</p><a class="solid-jump" href="#bm-group-unknown">?</a>` : '';
    document.getElementById('bm-months').innerHTML = tiles + unknown;
    document.querySelector('[data-bm-saved]').innerHTML = months.map(month => `<section data-solid-group aria-labelledby="bm-group-${month}">
      <h2 class="solid-group-letter" id="bm-group-${month}" tabindex="-1" aria-label="${esc(monthTitle(month))}"><a class="solid-jump" href="#bm-months" aria-describedby="bm-months-hint">${monthLabel(month, 'bm-tile-year')}</a></h2>
      ${month === 'unknown' ? '<p class="solid-caption bm-group-note">Saved before dates were kept, in the order they came.</p>' : ''}
      <ul class="solid-list" data-bm-month="${month}">${loaded.has(month) ? monthRows(month) : loadingRow(month)}</ul>
    </section>`).join('');
    watchMonths();
    document.getElementById('bm-saved').dispatchEvent(new Event('solid-filter'));
  }
  // A month loads when it comes into view: after a jump, or by scrolling.
  // After a jump, months above the chosen one that load meanwhile would
  // push it away: it is kept in place until they have.
  let jumpedTo = null;
  function loadMonth(month) {
    if (loaded.has(month)) return;
    loaded.add(month);
    const list = document.querySelector(`[data-bm-month="${month}"]`);
    if (list) list.innerHTML = monthRows(month);
    document.getElementById('bm-saved').dispatchEvent(new Event('solid-filter'));
    if (jumpedTo && list && list.compareDocumentPosition(jumpedTo) & Node.DOCUMENT_POSITION_FOLLOWING) {
      jumpedTo.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }
  document.addEventListener('click', event => {
    const tile = event.target.closest('#bm-months a[href]');
    if (!tile) return;
    const month = tile.hash.slice('#bm-group-'.length);
    jumpedTo = document.getElementById(`bm-group-${month}`);
    loadMonth(month);
    setTimeout(() => { jumpedTo = null; }, 2000);
  });
  const monthWatcher = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      monthWatcher.unobserve(entry.target);
      // The pretend pod answers a moment later.
      setTimeout(() => loadMonth(entry.target.dataset.bmLoad), 450);
    }
  }) : null;
  function watchMonths() {
    for (const row of document.querySelectorAll('[data-bm-load]')) {
      if (monthWatcher) monthWatcher.observe(row);
      else loadMonth(row.dataset.bmLoad);
    }
  }
  // Search looks in every month, so it loads them all; on a real pod an
  // index in the pod answers instead (see docs/bookmarks.md).
  document.addEventListener('click', event => {
    if (!event.target.closest('[data-solid-search-toggle]')) return;
    for (const month of monthsOfMine()) loadMonth(month);
  });

  // The filter: which of your collections show in saved, remembered.
  function renderFilter() {
    document.querySelector('[data-bm-filter]').innerHTML = myCollections().map(id => {
      const count = bookmarks.filter(each => each.collection === id).length;
      return `<li><label class="solid-check-row"><input class="solid-choice-input" type="checkbox" data-solid-collection="${id}" data-solid-accent="${B.COLLECTIONS[id].colour}" aria-controls="bm-saved"${hidden.has(id) ? '' : ' checked'}><span class="solid-check-text">${esc(B.COLLECTIONS[id].name)}<span class="solid-row-note solid-collection-text solid-accent-${B.COLLECTIONS[id].colour}">${esc(`${audience(id).short} · ${count} ${count === 1 ? 'bookmark' : 'bookmarks'}`)}</span></span></label></li>`;
    }).join('');
    document.querySelector('[data-bm-share-collections]').innerHTML = myCollections().map(id =>
      `<li><button type="button" class="solid-row" data-share="${esc(B.COLLECTIONS[id].file)}">${icon('share-2')}share ${esc(B.COLLECTIONS[id].name)}<span class="solid-row-note">${esc(audience(id).short)}</span></button></li>`).join('');
    const shown = myCollections().filter(id => !hidden.has(id));
    document.querySelector('[data-bm-context]').textContent = shown.length === 1 ? B.COLLECTIONS[shown[0]].name
      : shown.length === myCollections().length ? 'Solid Workbench' : `${shown.length} of ${myCollections().length} collections`;
  }
  document.addEventListener('change', event => {
    const box = event.target.closest('[data-bm-filter] input[data-solid-collection]');
    if (!box) return;
    if (box.checked) hidden.delete(box.dataset.solidCollection); else hidden.add(box.dataset.solidCollection);
    write('solid-guide-bookmarks-hidden', [...hidden]);
    renderFilter();
  });

  // tags: one per word in any case; each author's spelling stays theirs.
  function tagIndex() {
    const tags = new Map();
    for (const bookmark of bookmarks.filter(visible)) {
      for (const tag of bookmark.tags) {
        const key = B.tagKey(tag);
        if (!tags.has(key)) tags.set(key, { key, label: tag, saves: [] });
        const entry = tags.get(key);
        if (isMine(bookmark)) entry.label = entry.mine ? entry.label : tag;
        entry.mine ||= isMine(bookmark);
        entry.saves.push(bookmark);
      }
    }
    return [...tags.values()].sort((a, b) => b.saves.length - a.saves.length || a.key.localeCompare(b.key));
  }
  // tags: a jump list of initials, as People.
  const initialOf = tag => /^[a-z]/i.test(tag.key) ? tag.key[0] : '#';
  function renderTags() {
    const tags = tagIndex().sort((a, b) => a.key.localeCompare(b.key));
    const letters = ['#', ...'abcdefghijklmnopqrstuvwxyz'];
    const groups = letters.map(letter => [letter, tags.filter(tag => initialOf(tag) === letter)]).filter(([, list]) => list.length);
    document.getElementById('bm-letters').innerHTML = letters.map(letter => groups.some(([each]) => each === letter)
      ? `<a class="solid-jump" href="#bm-tags-${letter === '#' ? 'other' : letter}">${letter}</a>`
      : `<a class="solid-jump" role="link" aria-disabled="true">${letter}</a>`).join('');
    document.querySelector('[data-bm-tags]').innerHTML = groups.map(([letter, list]) => `<section aria-labelledby="bm-tags-${letter === '#' ? 'other' : letter}">
      <h2 class="solid-group-letter" id="bm-tags-${letter === '#' ? 'other' : letter}" tabindex="-1"><a class="solid-jump" href="#bm-letters" aria-describedby="bm-letters-hint">${letter}</a></h2>
      <ul class="solid-list">${list.map(tag => {
        const people = [...new Set(tag.saves.map(each => collectionOf(each).owner))].map(nameOf);
        return `<li><a class="solid-row" id="row-tag-${slug(tag.key)}" href="#tag-${slug(tag.key)}">${esc(tag.label)}<span class="solid-row-note">${tag.saves.length} ${tag.saves.length === 1 ? 'bookmark' : 'bookmarks'} · ${esc(people.join(', '))}</span></a></li>`;
      }).join('')}</ul>
    </section>`).join('');
    document.querySelector('[data-bm-tag-list]').innerHTML = tags.filter(tag => tag.mine).map(tag => `<option value="${esc(tag.label)}">`).join('');
    return tags;
  }

  // recent: what you opened lately, and what is popular among the people
  // you follow. Small and quick, so the app opens here.
  const opened = read('solid-guide-bookmarks-opened', B.OPENED);
  const POPULAR_DAYS = 30;
  function popular() {
    const since = new Date(Date.parse(B.TODAY) - POPULAR_DAYS * 86400000).toISOString().slice(0, 10);
    const readable = bookmarks.filter(each => (visible(each) || following[collectionOf(each).owner]?.feed) && each.saved && each.saved >= since);
    const targets = new Map();
    for (const bookmark of readable) {
      if (!targets.has(bookmark.target)) targets.set(bookmark.target, []);
      targets.get(bookmark.target).push(bookmark);
    }
    return [...targets.values()]
      .map(saves => [...new Map(saves.map(each => [collectionOf(each).owner, each])).values()])
      .filter(saves => saves.length > 1)
      .sort((a, b) => b.length - a.length || newestFirst(a[0], b[0]));
  }
  function renderRecent() {
    const lately = opened.map(id => byId[id]).filter(Boolean);
    const hot = popular();
    document.querySelector('[data-bm-recent]').innerHTML = `
      <section aria-labelledby="bm-recent-opened">
        <h2 class="solid-group-title" id="bm-recent-opened">opened lately</h2>
        ${lately.length ? `<ul class="solid-list">${lately.map(each => `<li><a class="solid-row" href="#b-${esc(each.id)}">${rowIcon(each)}${esc(each.title)}<span class="solid-row-note">${esc(whereOf(each))}</span></a></li>`).join('')}</ul>`
          : '<p class="bm-lead">Bookmarks you open show here.</p>'}
        <p class="solid-caption bm-group-note">Kept on this device only.</p>
      </section>
      <section aria-labelledby="bm-recent-popular">
        <h2 class="solid-group-title" id="bm-recent-popular">popular</h2>
        ${hot.length ? `<ul class="solid-list">${hot.map(saves => {
          const first = saves.find(isMine) || saves[0];
          return `<li><a class="solid-row" href="#b-${esc(first.id)}">${rowIcon(first)}${esc(first.title)}<span class="solid-row-note">${esc(`saved by ${saves.map(each => nameOf(collectionOf(each).owner)).join(', ')}`)}</span></a></li>`;
        }).join('')}</ul>` : '<p class="bm-lead">Pages saved by more than one of you and the people you follow show here.</p>'}
        <p class="solid-caption bm-group-note">Saved by more than one of you and the people you follow in the last ${POPULAR_DAYS} days.</p>
      </section>`;
  }
  // Opening a bookmark's page counts as opened, here only.
  document.addEventListener('click', event => {
    const row = event.target.closest('.bm-detail .solid-action-rows a[href]');
    const article = row?.closest('article[id^="b-"]');
    if (!article) return;
    const id = article.id.slice(2);
    opened.splice(0, opened.length, id, ...opened.filter(each => each !== id).slice(0, 7));
    write('solid-guide-bookmarks-opened', opened);
    renderRecent();
  });

  // One tag: each page once, with every save of it under it.
  // A tag is read like a feed: a month at a time, each page once in its
  // month with its saves under it. saved by narrows it to one person, and
  // its months follow.
  const tagSaves = new Map();
  const tagFrom = {};
  function tagDetail(tag) {
    tagSaves.set(tag.key, tag.saves);
    const people = [...new Set(tag.saves.map(each => collectionOf(each).owner))];
    const from = tagFrom[tag.key] || '';
    const id = `tag-${slug(tag.key)}`;
    return `<article class="solid-detail bm-detail" id="${id}" tabindex="-1" aria-labelledby="tag-title-${slug(tag.key)}">
      <div class="solid-actions solid-actions-start"><a class="solid-button" href="#row-tag-${slug(tag.key)}" data-bm-back>Back</a></div>
      <p class="solid-context">tag</p>
      <h2 class="solid-section-title" id="tag-title-${slug(tag.key)}">${esc(tag.label)}</h2>
      ${people.length > 1 ? `<div class="solid-menu-scope bm-from">
        <button type="button" class="solid-button solid-button-quiet solid-menu-trigger" popovertarget="tag-from-${slug(tag.key)}" data-bm-from-label>saved by ${esc(from ? nameOf(from) : 'everyone')}</button>
        <div class="solid-menu" id="tag-from-${slug(tag.key)}" popover>
          <p class="solid-menu-heading" id="tag-from-${slug(tag.key)}-heading">saved by</p>
          <ul role="list" aria-labelledby="tag-from-${slug(tag.key)}-heading">
            ${['', ...people].map(webid => `<li><button type="button" class="solid-menu-item" data-bm-from="${esc(webid)}"${webid === from ? ' aria-current="true"' : ''}>${esc(webid ? nameOf(webid) : 'everyone')}</button></li>`).join('')}
          </ul>
        </div>
      </div>` : ''}
      ${reader(`tag:${tag.key}`, 'Nothing with this tag yet.')}
      <p class="solid-caption">Only bookmarks you may read: yours, and those of collections you show from people you follow.</p>
      ${readerBar(`tag:${tag.key}`)}
    </article>`;
  }
  // A month of a tag: each page once, its saves of that month under it.
  function tagMonth(items) {
    const targets = [];
    for (const { bookmark } of items) {
      const same = targets.find(each => B.sameTarget(each[0], bookmark));
      if (same) same.push(bookmark); else targets.push([bookmark]);
    }
    return `<ul class="solid-list bm-targets">${targets.map(saves => `<li class="bm-target">
        <a class="solid-row" href="#b-${esc(saves[0].id)}">${rowIcon(saves[0])}${esc(saves[0].title)}<span class="solid-row-note">${esc(whereOf(saves[0]))}${saves.length > 1 ? ` · ${saves.length} saves` : ''}</span></a>
        <ul class="bm-saves">${saves.map(save).join('')}</ul>
      </li>`).join('')}</ul>`;
  }
  // One save of a page: who, when, in what words.
  function save(bookmark) {
    const owner = collectionOf(bookmark).owner;
    const tags = bookmark.tags.join(', ');
    return `<li data-bm-by="${esc(owner)}"><a class="bm-save" href="#b-${esc(bookmark.id)}">${picture(owner, 'bm-save-picture')}<span class="bm-save-who">${esc(nameOf(owner))} · ${esc(B.dateLabel(bookmark.saved))}</span>${bookmark.note ? `<span class="bm-save-note">${esc(bookmark.note)}</span>` : ''}<span class="bm-save-tags">${coloured(bookmark.collection)}${tags ? ` · ${esc(tags)}` : ''}</span></a></li>`;
  }
  // Saved by: a choice in a menu, as workspaces are; the button says it.
  document.addEventListener('click', event => {
    const from = event.target.closest('[data-bm-from]');
    if (!from) return;
    const article = from.closest('article');
    const key = article.querySelector('[data-bm-reader]').dataset.bmReader.slice(4);
    tagFrom[key] = from.dataset.bmFrom;
    for (const item of from.closest('ul').querySelectorAll('[data-bm-from]')) item.toggleAttribute('aria-current', item === from);
    for (const item of from.closest('ul').querySelectorAll('[aria-current]')) item.setAttribute('aria-current', 'true');
    const label = article.querySelector('[data-bm-from-label]');
    label.textContent = `saved by ${tagFrom[key] ? nameOf(tagFrom[key]) : 'everyone'}`;
    from.closest('[popover]').hidePopover();
    label.focus();
    drawReader(article.querySelector('[data-bm-reader]'));
  });

  // feeds: followed people's saves and feed entries, by their own date.
  const feedSources = () => bookmarks.filter(each => isMine(each) && each.kind === 'feed');
  function feedItems() {
    const sources = new Set(feedSources().map(each => each.id));
    const entries = B.ENTRIES.filter(entry => sources.has(entry.source)).map(entry => ({ date: entry.date, entry }));
    const saves = bookmarks.filter(each => !isMine(each) && following[collectionOf(each).owner]?.feed).map(bookmark => ({ date: bookmark.saved, bookmark }));
    return [...entries, ...saves].sort((a, b) => b.date.localeCompare(a.date));
  }
  function renderFeeds() {
    const groups = [];
    for (const item of feedItems()) {
      const period = B.periodOf(item.date);
      let group = groups.find(each => each.id === period.id);
      if (!group) groups.push(group = { ...period, rows: [] });
      if (item.entry) {
        const source = byId[item.entry.source];
        group.rows.push(`<li><a class="solid-row" id="row-f-${esc(item.entry.id)}" href="#f-${esc(item.entry.id)}">${siteImg(source.site, 'solid-row-icon bm-row-site') || icon('rss')}${esc(item.entry.title)}<span class="solid-row-note">${esc(`${source.title} · ${B.hostOf(item.entry.target)} · ${B.dateLabel(item.date)}`)}</span></a></li>`);
      } else {
        const owner = collectionOf(item.bookmark).owner;
        group.rows.push(`<li><a class="solid-row" href="#b-${esc(item.bookmark.id)}">${picture(owner, 'solid-row-picture')}${esc(item.bookmark.title)}<span class="solid-row-note">${esc(`${nameOf(owner)} saved · ${B.hostOf(item.bookmark.target)} · ${B.dateLabel(item.date)}`)}</span></a></li>`);
      }
    }
    document.querySelector('[data-bm-feeds]').innerHTML = groups.length ? groups.map(group => `<section aria-labelledby="bm-feed-${group.id}">
      <h2 class="solid-group-title" id="bm-feed-${group.id}">${esc(group.title)}</h2>
      <ul class="solid-list">${group.rows.join('')}</ul>
    </section>`).join('') : `<div class="solid-empty"><p class="solid-empty-title">nothing new</p><p class="solid-empty-text">Follow someone, or save a feed, to see what’s new here.</p></div>`;
  }

  // people: who you follow.
  // feeds starts with who and what you follow: people, and the feeds you
  // saved, each saying how it is doing, so a quiet feed and a broken one
  // differ. What's new from them follows, by date.
  function sourceNote(source) {
    const status = B.SOURCES[source.id] || { state: 'ok', refreshed: 'just now' };
    if (status.state === 'ok') return `feed · refreshed ${status.refreshed}`;
    if (status.state === 'retry') return `didn’t answer just now · last refreshed ${status.refreshed}`;
    return status.reason;
  }
  function renderPeople() {
    const people = Object.keys(following);
    const sources = feedSources();
    const mine = bookmarks.filter(each => isMine(each) && each.saved).length;
    document.querySelector('[data-bm-following]').innerHTML = [
      `<li><a class="solid-row" id="row-feed-me" href="#feed-me">${picture(B.SAM, 'solid-row-picture')}your feed<span class="solid-row-note">${esc(`${mine} ${mine === 1 ? 'bookmark' : 'bookmarks'} · as your followers read it`)}</span></a></li>`,
      ...people.map(webid => {
        const shown = following[webid].collections.length;
        const note = [following[webid].feed ? 'saves in feeds' : 'not in feeds', `${shown} of ${collectionsOf(webid).length} ${collectionsOf(webid).length === 1 ? 'collection' : 'collections'} shown`].join(' · ');
        return `<li><a class="solid-row" id="row-${personId(webid)}" href="#${personId(webid)}">${picture(webid, 'solid-row-picture')}${esc(nameOf(webid))}<span class="solid-row-note">${esc(note)}</span></a></li>`;
      }),
      ...sources.map(source => `<li><a class="solid-row" id="row-src-${esc(source.id)}" href="#b-${esc(source.id)}">${siteImg(source.site, 'solid-row-icon bm-row-site') || icon('rss')}${esc(source.title)}<span class="solid-row-note">${esc(sourceNote(source))}</span></a></li>`)
    ].join('') + (people.length + sources.length ? '' : '<li class="bm-lead">You don’t follow anyone or any feed yet.</li>');
    document.querySelector('[data-bm-following-count]').textContent = people.length + sources.length;
    const candidates = (C?.CONTACTS || []).filter(each => each.webid && !each.me && !following[each.webid]);
    document.querySelector('[data-bm-follow-people]').innerHTML = candidates.map(each => `<option value="${esc(each.webid)}">${esc(each.name)}</option>`).join('');
  }
  function personDetail(webid) {
    const contact = personOf(webid).contact;
    const follow = following[webid];
    return `<article class="solid-detail bm-detail" id="${personId(webid)}" tabindex="-1" aria-labelledby="${personId(webid)}-name" data-bm-person="${esc(webid)}">
      <div class="solid-actions solid-actions-start">
        <a class="solid-button" href="#${follow ? `row-${personId(webid)}` : 'bm-feeds'}" data-bm-back>Back</a>
        <button type="button" class="solid-button" data-bm-unfollow="${esc(webid)}">${follow ? 'Unfollow' : 'Follow'}</button>
      </div>
      <header class="solid-record-head">
        ${picture(webid, 'solid-record-picture')}
        <div class="solid-record-titles">
          <p class="solid-context">${follow ? 'you follow' : 'person'}</p>
          <h2 class="solid-section-title" id="${personId(webid)}-name">${esc(nameOf(webid))}</h2>
          ${contact ? `<p class="solid-record-subtitle"><a href="contacts.html#${esc(contact.id)}">open in People</a></p>` : ''}
        </div>
      </header>
      ${reader(`person:${webid}`, `${nameOf(webid)} has saved nothing you can read yet.`)}
      ${follow ? `<section class="solid-record-group" aria-labelledby="${personId(webid)}-following">
        <h3 class="solid-record-heading" id="${personId(webid)}-following">following</h3>
        <label class="solid-switch-field">
          <span class="solid-switch-label">Their saves in feeds</span>
          <span class="solid-switch-state" data-on="on" data-off="off" aria-hidden="true"></span>
          <input class="solid-switch" type="checkbox" role="switch" data-bm-feed="${esc(webid)}"${follow.feed ? ' checked' : ''}>
        </label>
        <fieldset class="solid-choices">
          <legend class="solid-legend">Collections you can read</legend>
          <ul class="solid-checklist">${collectionsOf(webid).map(id => `<li><label class="solid-check-row"><input class="solid-choice-input" type="checkbox" data-bm-subscribe="${id}"${subscribed(id) ? ' checked' : ''}><span class="solid-check-text">${esc(B.COLLECTIONS[id].name)}<span class="solid-row-note solid-collection-text solid-accent-${B.COLLECTIONS[id].colour}">${esc(B.COLLECTIONS[id].audience)}</span></span></label></li>`).join('')}</ul>
          <p class="solid-caption">A collection you show adds its bookmarks to tags and search, with all it held before.</p>
        </fieldset>
      </section>` : ''}
      ${readerBar(`person:${webid}`)}
    </article>`;
  }

  // A reader: a feed, someone's bookmarks or your own, read like a feed
  // reader, a month at a time. The month is an accent tile, as in saved;
  // choosing it shows every month as tiles, those without entries dimmed,
  // so any month the feed has is two taps away. A month is a resource of its
  // own (a collection's month, or the entries kept of a feed), loaded when
  // chosen.
  const readerMonth = {};
  const readerLoaded = new Set();
  // Your own feed, read as someone else would: each reader sees only the
  // collections they may read.
  let readAs = 'me';
  function readableBy(reader, bookmark) {
    if (reader === 'me') return true;
    const now = S.effective(B.COLLECTIONS[bookmark.collection].file);
    return now.public || (reader !== 'anyone' && Boolean(now.people[reader]));
  }
  function readers() {
    const people = new Set(myCollections().flatMap(id => Object.keys(S.effective(B.COLLECTIONS[id].file).people)));
    return ['me', 'anyone', ...people];
  }
  const readerName = reader => reader === 'me' ? 'you' : reader === 'anyone' ? 'anyone' : nameOf(reader);
  function readerItems(key) {
    if (key.startsWith('tag:')) {
      const from = tagFrom[key.slice(4)];
      return (tagSaves.get(key.slice(4)) || []).filter(each => !from || collectionOf(each).owner === from).map(bookmark => ({ date: bookmark.saved, bookmark }));
    }
    if (key.startsWith('source:')) return B.ENTRIES.filter(entry => entry.source === key.slice(7)).map(entry => ({ date: entry.date, entry }));
    const owned = key === 'me' ? bookmarks.filter(each => isMine(each) && readableBy(readAs, each)) : bookmarks.filter(each => collectionOf(each).owner === key.slice(7));
    // A feed is by date: a bookmark that never had one isn't in it.
    return owned.filter(each => each.saved).map(bookmark => ({ date: bookmark.saved, bookmark }));
  }
  const readerId = key => `reader-${slug(key)}`;
  // Search in a reader looks through every month of it. As in the list, it
  // is a search command in the detail's own bar at the bottom, with the
  // search field opening directly above it. In the example the months are at
  // hand; a real app asks the collection's index (or the kept entries of a
  // feed) instead of loading every month.
  const readerQuery = {};
  function readerBar(key) {
    const id = readerId(key);
    const what = key.startsWith('tag:') ? 'this tag' : key === 'me' ? 'your feed' : key.startsWith('person:') ? 'their bookmarks' : 'this feed';
    return `<div class="solid-pane-end">
      <div class="solid-search-bar" id="${id}-search"${readerQuery[key] ? '' : ' hidden'}>
        <div class="solid-search">
          ${icon('search', 'solid-search-icon')}
          <input class="solid-control solid-search-input" type="search" autocomplete="off" title="Search ${what}" placeholder="Search ${what}" data-bm-reader-query aria-controls="${id}" value="${esc(readerQuery[key] || '')}">
        </div>
        <p class="solid-status" role="status" data-bm-reader-results>${esc(searchStatus(key))}</p>
      </div>
      <nav class="solid-command-bar solid-app-bar" aria-label="Reader">
        <button type="button" class="solid-command" data-bm-search-toggle aria-controls="${id}-search" aria-expanded="${Boolean(readerQuery[key])}">${icon('search', 'solid-command-icon')}search</button>
      </nav>
    </div>`;
  }
  function reader(key, empty) {
    return `<section class="bm-reader" id="${readerId(key)}" data-bm-reader="${esc(key)}" data-bm-empty="${esc(empty)}" aria-label="Reader">
      <div data-bm-reader-body>${readerBody(key, empty)}</div>
    </section>`;
  }
  function searchStatus(key) {
    const query = (readerQuery[key] || '').trim().toLocaleLowerCase();
    if (!query) return '';
    const found = readerItems(key).filter(item => matches(item, query.split(/\s+/)));
    const months = new Set(found.map(monthOfItem)).size;
    return found.length ? `${unit(key, found.length)} found, in ${months} ${months === 1 ? 'month' : 'months'}` : 'nothing found';
  }
  const monthOfItem = item => item.date ? item.date.slice(0, 7) : 'unknown';
  const byDate = (a, b) => (b.date || '').localeCompare(a.date || '');
  function matches(item, words) {
    const thing = item.entry || item.bookmark;
    const owner = item.bookmark ? nameOf(collectionOf(item.bookmark).owner) : '';
    const text = [thing.title, thing.summary, thing.note, ...(thing.tags || []), B.hostOf(thing.target), owner].join(' ').toLocaleLowerCase();
    return words.every(word => text.includes(word));
  }
  const unit = (key, count) => key.startsWith('tag:') ? `${count} ${count === 1 ? 'save' : 'saves'}` : `${count} ${count === 1 ? 'entry' : 'entries'}`;
  function readerBody(key, empty = 'Nothing to read here yet.') {
    const items = readerItems(key).sort(byDate);
    const query = (readerQuery[key] || '').trim().toLocaleLowerCase();
    if (query) {
      const found = items.filter(item => matches(item, query.split(/\s+/)));
      return `<div class="bm-entries">${found.length ? (key.startsWith('tag:') ? tagMonth(found) : found.map(entryCard).join('')) : `<p class="bm-lead">Nothing here matches “${esc(readerQuery[key].trim())}”. Search looks in titles, summaries, notes, tags and sites, in every month.</p>`}</div>`;
    }
    const months = [...new Set(items.map(monthOfItem))];
    if (!months.length) return `<p class="bm-lead">${esc(empty)}</p>`;
    if (!months.includes(readerMonth[key])) readerMonth[key] = months[0];
    const month = readerMonth[key];
    readerLoaded.add(`${key}|${months[0]}`);
    const id = readerId(key);
    const shown = items.filter(item => monthOfItem(item) === month);
    const at = months.indexOf(month);
    const [newer, older] = [months[at - 1], months[at + 1]];
    const years = [...new Set(months.filter(each => each !== 'unknown').map(each => each.slice(0, 4)))].sort().reverse();
    const tiles = years.map(year => `<p class="bm-index-year">${year}</p>${MONTH_NAMES.map((name, number) => {
      const each = `${year}-${String(number + 1).padStart(2, '0')}`;
      if (each > B.TODAY.slice(0, 7)) return '';
      return months.includes(each)
        ? `<button type="button" class="solid-jump" data-bm-month-pick="${each}"${each === month ? ' aria-current="true"' : ''} aria-label="${esc(monthTitle(each))}">${name}</button>`
        : `<button type="button" class="solid-jump" aria-disabled="true" disabled aria-label="${esc(monthTitle(each))}, nothing">${name}</button>`;
    }).join('')}`).join('') + (months.includes('unknown') ? `<p class="bm-index-year">date unknown</p><button type="button" class="solid-jump" data-bm-month-pick="unknown"${month === 'unknown' ? ' aria-current="true"' : ''} aria-label="date unknown">?</button>` : '');
    const loadedNow = readerLoaded.has(`${key}|${month}`);
    const count = `${unit(key, shown.length)} · ${months.length} ${months.length === 1 ? 'month' : 'months'}`;
    return `<div class="bm-reader-bar">
        <button type="button" class="solid-jump bm-reader-tile" data-bm-month-index aria-expanded="false" aria-controls="${id}-index" aria-describedby="${id}-count">${monthLabel(month, 'bm-tile-year')}<span class="solid-sr-only">, ${esc(monthTitle(month))}: choose another month</span></button>
        <p class="solid-caption bm-reader-count" id="${id}-count">${esc(count)}</p>
      </div>
      <nav class="bm-reader-index" id="${id}-index" aria-label="Choose a month" hidden>${tiles}</nav>
      <div class="bm-entries">${loadedNow ? (key.startsWith('tag:') ? tagMonth(shown) : shown.map(entryCard).join('')) : `<div class="bm-month-loading">${loadingDots()}<p class="solid-status">loading ${esc(monthTitle(month).toLowerCase())}…</p></div>`}</div>
      ${newer || older ? `<p class="solid-actions solid-actions-start bm-reader-more">
        ${newer ? `<button type="button" class="solid-button" data-bm-month-pick="${newer}">newer · ${esc(monthTitle(newer).toLowerCase())}</button>` : ''}
        ${older ? `<button type="button" class="solid-button" data-bm-month-pick="${older}">older · ${esc(monthTitle(older).toLowerCase())}</button>` : ''}
      </p>` : ''}`;
  }
  const loadingDots = () => `<div class="solid-progress" aria-hidden="true">${'<span class="solid-progress-dot"></span>'.repeat(5)}</div>`;
  // One entry: where it is from, its title (opening the page), what it is
  // about, and for a save its owner's note and tags.
  function entryCard(item) {
    if (item.entry) {
      const entry = item.entry;
      const host = B.hostOf(entry.target);
      return `<article class="bm-entry" aria-labelledby="ent-${esc(entry.id)}">
        <p class="bm-entry-source">${siteImg(host)}<span>${esc(host)} · ${esc(B.dateLabel(entry.date))}</span></p>
        <h3 class="bm-entry-title" id="ent-${esc(entry.id)}"><a href="${esc(entry.target)}" target="_blank" rel="noopener">${esc(entry.title)}</a></h3>
        ${entry.summary ? `<p class="bm-entry-summary">${esc(entry.summary)}</p>` : ''}
        <p class="bm-entry-meta">
          ${entry.discussion ? `<a href="${esc(entry.discussion)}" target="_blank" rel="noopener">discussion</a>` : ''}
          <button type="button" class="solid-button solid-button-quiet" data-bm-save-entry="${esc(entry.id)}">save</button>
        </p>
      </article>`;
    }
    const bookmark = item.bookmark;
    const mine = isMine(bookmark);
    const href = bookmark.kind === 'place' ? `documents.html#page-${bookmark.document.page}` : bookmark.target;
    const where = bookmark.kind === 'page' ? B.hostOf(bookmark.target) : whereOf(bookmark);
    const tags = bookmark.tags.map(tag => visible(bookmark) ? `<a href="#tag-${slug(tag)}">${esc(tag)}</a>` : esc(tag)).join(', ');
    return `<article class="bm-entry" aria-labelledby="ent-${esc(bookmark.id)}">
      <p class="bm-entry-source">${bookmark.kind === 'page' ? siteImg(B.hostOf(bookmark.target)) : ''}<span>${esc(where)} · ${esc(B.dateLabel(bookmark.saved))}</span></p>
      <h3 class="bm-entry-title" id="ent-${esc(bookmark.id)}"><a href="${esc(href)}"${bookmark.kind === 'place' ? '' : ' target="_blank" rel="noopener"'}>${esc(bookmark.title)}</a></h3>
      ${bookmark.summary ? `<p class="bm-entry-summary">${esc(bookmark.summary)}</p>` : ''}
      ${bookmark.note ? `<p class="bm-entry-note"><span class="solid-sr-only">${esc(mine ? 'Your note' : `${nameOf(collectionOf(bookmark).owner)}’s note`)}: </span>${esc(bookmark.note)}</p>` : ''}
      <p class="bm-entry-meta">
        ${tags ? `<span>${tags}</span>` : ''}
        ${mine ? coloured(bookmark.collection) : ''}
        <a href="#b-${esc(bookmark.id)}">details</a>
        ${mine ? '' : `<button type="button" class="solid-button solid-button-quiet" data-bm-save-copy="${esc(bookmark.id)}">save</button>`}
      </p>
    </article>`;
  }
  function drawReader(section, focus) {
    section.querySelector('[data-bm-reader-body]').innerHTML = readerBody(section.dataset.bmReader, section.dataset.bmEmpty);
    const results = section.closest('article').querySelector('[data-bm-reader-results]');
    if (results) results.textContent = searchStatus(section.dataset.bmReader);
    if (focus) section.querySelector('.bm-reader-tile')?.focus();
  }
  // The month control opens the index in place of the entries; Escape or the
  // control again closes it.
  function showIndex(section, open) {
    section.querySelector('.bm-reader-index').hidden = !open;
    section.querySelector('.bm-entries').hidden = open;
    for (const part of section.querySelectorAll('.bm-reader-more')) part.hidden = open;
    section.querySelector('[data-bm-month-index]').setAttribute('aria-expanded', String(open));
    if (open) (section.querySelector('.bm-reader-index [aria-current]') || section.querySelector('.bm-reader-index button:not([disabled])'))?.focus();
  }
  document.addEventListener('click', event => {
    const tile = event.target.closest('[data-bm-month-index]');
    if (tile) {
      const section = tile.closest('[data-bm-reader]');
      showIndex(section, section.querySelector('.bm-reader-index').hidden);
      return;
    }
    const pick = event.target.closest('[data-bm-month-pick]');
    if (!pick) return;
    const section = pick.closest('[data-bm-reader]');
    const key = section.dataset.bmReader;
    const month = pick.dataset.bmMonthPick;
    readerMonth[key] = month;
    drawReader(section, true);
    if (readerLoaded.has(`${key}|${month}`)) return;
    // The pretend pod answers a moment later.
    setTimeout(() => {
      readerLoaded.add(`${key}|${month}`);
      if (readerMonth[key] === month) drawReader(section, section.contains(document.activeElement));
    }, 450);
  });
  document.addEventListener('click', event => {
    const toggle = event.target.closest('[data-bm-search-toggle]');
    if (!toggle) return;
    const section = toggle.closest('article').querySelector('[data-bm-reader]');
    openSearch(section, toggle, toggle.getAttribute('aria-expanded') !== 'true');
  });
  function openSearch(section, toggle, open) {
    const box = section.closest('article').querySelector('.solid-search-bar');
    box.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    if (open) box.querySelector('input').focus();
    else {
      // Closing search clears it and returns to the month.
      readerQuery[section.dataset.bmReader] = '';
      box.querySelector('input').value = '';
      drawReader(section);
      toggle.focus();
    }
  }
  document.addEventListener('input', event => {
    const field = event.target.closest('[data-bm-reader-query]');
    if (!field) return;
    const section = field.closest('article').querySelector('[data-bm-reader]');
    readerQuery[section.dataset.bmReader] = field.value;
    drawReader(section);
  });
  document.addEventListener('keydown', event => {
    const field = event.key === 'Escape' && event.target.closest('[data-bm-reader-query]');
    if (field && !field.value) {
      openSearch(field.closest('article').querySelector('[data-bm-reader]'), field.closest('article').querySelector('[data-bm-search-toggle]'), false);
      return;
    }
    const index = event.key === 'Escape' && event.target.closest('.bm-reader-index');
    if (!index) return;
    const section = index.closest('[data-bm-reader]');
    showIndex(section, false);
    section.querySelector('[data-bm-month-index]').focus();
  });

  // Your own feed: what people who follow you read.
  function myFeedDetail() {
    return `<article class="solid-detail bm-detail" id="feed-me" tabindex="-1" aria-labelledby="feed-me-name">
      <div class="solid-actions solid-actions-start"><a class="solid-button" href="#row-feed-me" data-bm-back>Back</a></div>
      <header class="solid-record-head">
        ${picture(B.SAM, 'solid-record-picture')}
        <div class="solid-record-titles">
          <p class="solid-context">your bookmarks feed</p>
          <h2 class="solid-section-title" id="feed-me-name">${esc(personOf(B.SAM).name)}</h2>
          <p class="solid-record-subtitle">as people who follow you read it</p>
        </div>
      </header>
      <div class="solid-menu-scope bm-from">
        <button type="button" class="solid-button solid-button-quiet solid-menu-trigger" popovertarget="feed-me-as" data-bm-read-as-label>read as ${esc(readerName(readAs))}</button>
        <div class="solid-menu" id="feed-me-as" popover>
          <p class="solid-menu-heading" id="feed-me-as-heading">read as</p>
          <ul role="list" aria-labelledby="feed-me-as-heading">
            ${readers().map(each => `<li><button type="button" class="solid-menu-item" data-bm-read-as="${esc(each)}"${each === readAs ? ' aria-current="true"' : ''}>${esc(readerName(each))}</button></li>`).join('')}
          </ul>
        </div>
      </div>
      <p class="solid-caption">${esc(readAs === 'me' ? 'Everything you saved with a date. Each reader sees only the collections they may read.' : readAs === 'anyone' ? 'What anyone can read: your public collections.' : `What ${nameOf(readAs)} can read: your public collections and those shared with them.`)}</p>
      ${reader('me', readAs === 'me' ? 'Bookmarks you save show here.' : `${readerName(readAs)} can’t read any of your collections yet.`)}
      ${readerBar('me')}
    </article>`;
  }
  document.addEventListener('click', event => {
    const choice = event.target.closest('[data-bm-read-as]');
    if (!choice) return;
    readAs = choice.dataset.bmReadAs;
    choice.closest('[popover]').hidePopover();
    const fresh = place(myFeedDetail());
    window.SolidWorkbenchDesign?.init?.(fresh);
    fresh.querySelector('[data-bm-read-as-label]').focus();
  });

  // A bookmark: what it points at, why it was saved, and who can read it.
  const syncStates = {};
  function syncMark(bookmark) {
    const state = syncStates[bookmark.id];
    if (!state) return '';
    const name = B.COLLECTIONS[bookmark.collection].name;
    const marks = {
      pending: ['solid-sync-pending solid-sync-busy', 'upload-cloud', 'syncing…'],
      offline: ['solid-sync-offline', 'cloud-off', 'offline · waiting to sync'],
      synced: ['solid-sync-synced', 'check', `saved to ${name}`]
    };
    const [className, iconName, words] = marks[state];
    return `<p class="solid-sync ${className}" role="status">${icon(iconName, 'solid-sync-icon')}<span class="solid-sync-text">${esc(words)}</span></p>`;
  }
  function actionRows(bookmark) {
    const rows = [];
    const add = (verb, href, note, external = true) => rows.push(`<li><a class="solid-row" href="${esc(href)}"${external ? ' target="_blank" rel="noopener"' : ''}>${esc(verb)}<span class="solid-row-note">${esc(note)}</span></a></li>`);
    if (bookmark.kind === 'place') add('open in documents', `documents.html#page-${bookmark.document.page}`, `${bookmark.document.name} · page ${bookmark.document.page}${bookmark.document.at ? ` · ${bookmark.document.at}` : ''}`, false);
    else if (bookmark.kind === 'feed') {
      add('visit site', `https://${bookmark.site}/`, bookmark.site);
    }
    else add('open', bookmark.target, B.hostOf(bookmark.target));
    if (bookmark.via) add('open where you found it', bookmark.via.address, bookmark.via.name);
    return `<ul class="solid-list solid-action-rows">${rows.join('')}</ul>`;
  }
  const line = (label, value) => value ? `<div class="solid-property"><dt>${esc(label)}</dt><dd>${value}</dd></div>` : '';
  function savedLine(bookmark) {
    if (bookmark.saved) return esc(B.dateLabel(bookmark.saved));
    return `date unknown${bookmark.imported ? `<p class="solid-caption">Brought over from ${esc(bookmark.imported.from)} on ${esc(B.dateLabel(bookmark.imported.on))}, which kept no date.</p>` : ''}`;
  }
  function collectionLine(bookmark) {
    const id = bookmark.collection;
    if (!isMine(bookmark)) return `${coloured(id)}<p class="solid-caption">${esc(nameOf(B.COLLECTIONS[id].owner))}’s, ${esc(B.COLLECTIONS[id].audience)}. Only they can change it.</p>`;
    return `${coloured(id)}<p class="solid-caption">${esc(audience(id).sentence)} <button type="button" class="solid-button solid-button-quiet" data-share="${esc(B.COLLECTIONS[id].file)}">Share collection</button></p>`;
  }
  // Who wrote a summary is kept with it: drafted by the assistant and
  // accepted, the page's own description, or the owner's own words.
  function summaryFrom(bookmark) {
    const who = isMine(bookmark) ? 'you' : nameOf(collectionOf(bookmark).owner);
    const words = { assistant: `Drafted by the assistant from the page, accepted by ${who}.`, page: 'The page’s own description.' }[bookmark.summaryBy];
    return words ? `<p class="solid-caption">${esc(words)}</p>` : '';
  }
  function properties(bookmark) {
    const tags = bookmark.tags.map(tag => `<a href="#tag-${slug(tag)}">${esc(tag)}</a>`).join(', ');
    return `<dl class="solid-properties">
      ${line('note', bookmark.note && esc(bookmark.note))}
      ${line('summary', bookmark.summary && `${esc(bookmark.summary)}${summaryFrom(bookmark)}`)}
      ${line('tags', tags)}
      ${line('saved', savedLine(bookmark))}
      ${line('collection', collectionLine(bookmark))}
    </dl>`;
  }
  // Editing is a mode, in place: fields where the lines were, saved as you go.
  function editor(bookmark) {
    const id = `edit-${bookmark.id}`;
    return `<div class="solid-fields bm-editor">
      <div class="solid-field"><label class="solid-label" for="${id}-title">Title</label><input class="solid-control" id="${id}-title" data-bm-edit="title" value="${esc(bookmark.title)}" autocomplete="off"></div>
      <div class="solid-field"><label class="solid-label" for="${id}-note">Note<span class="solid-label-note">optional</span></label><textarea class="solid-control solid-textarea" id="${id}-note" data-bm-edit="note" rows="3">${esc(bookmark.note || '')}</textarea></div>
      <div class="solid-field"><label class="solid-label" for="${id}-summary">Summary<span class="solid-label-note">optional</span></label><textarea class="solid-control solid-textarea" id="${id}-summary" data-bm-edit="summary" rows="3" aria-describedby="${id}-summary-hint">${esc(bookmark.summary || '')}</textarea>${bookmark.kind === 'page' ? suggestControls(`${id}-summary`) : `<p class="solid-hint" id="${id}-summary-hint">What it is about.</p>`}</div>
      <div class="solid-field"><label class="solid-label" for="${id}-tags">Tags<span class="solid-label-note">optional</span></label><input class="solid-control" id="${id}-tags" data-bm-edit="tags" value="${esc(bookmark.tags.join(', '))}" list="bm-tag-list" autocomplete="off" aria-describedby="${id}-tags-hint"><p class="solid-hint" id="${id}-tags-hint">Commas between tags.</p></div>
      <div class="solid-field"><label class="solid-label" for="${id}-collection">Collection</label><select class="solid-control" id="${id}-collection" data-bm-edit="collection" aria-describedby="${id}-audience">${collectionOptions(bookmark.collection)}</select><p class="solid-hint" id="${id}-audience" data-bm-edit-audience>${esc(audience(bookmark.collection).sentence)}</p></div>
      <p class="solid-caption">Saved ${bookmark.saved ? esc(B.dateLabel(bookmark.saved)) : 'on an unknown date'}. Editing keeps that date.</p>
    </div>`;
  }
  // A summary from the page: drafted by the assistant when one is set up,
  // or the page's own description when it has one. Either is only a
  // suggestion until the owner chooses use; without either it is theirs to
  // write. Only the page's public text goes to the assistant, never a note.
  function suggestControls(fieldId) {
    return `<p class="solid-hint" id="${fieldId}-hint">${ASSISTANT ? 'What the page is about. The assistant can draft it from the page’s public text, never from your note.' : 'What the page is about. No assistant is set up, so it is yours to write; the page’s own description is there to start from when it has one.'}</p>
      <p class="solid-actions solid-actions-start bm-suggest"><button type="button" class="solid-button" data-bm-suggest="${fieldId}">${ASSISTANT ? 'suggest a summary' : 'use the page’s description'}</button></p>
      <div data-bm-suggestion="${fieldId}" aria-live="polite"></div>`;
  }
  const suggested = {};
  function suggestionFor(address) {
    const page = B.readPage(address);
    if (ASSISTANT && page?.draft) return { text: page.draft, by: 'assistant', label: 'drafted by the assistant' };
    if (page?.description) return { text: page.description, by: 'page', label: 'the page’s own description' };
    return null;
  }
  document.addEventListener('click', event => {
    const ask = event.target.closest('[data-bm-suggest]');
    const use = event.target.closest('[data-bm-use]');
    const dismiss = event.target.closest('[data-bm-dismiss]');
    if (ask) {
      const fieldId = ask.dataset.bmSuggest;
      const box = document.querySelector(`[data-bm-suggestion="${fieldId}"]`);
      const article = ask.closest('article[id^="b-"]');
      const address = article ? byId[article.id.slice(2)].target : form.target.value.trim();
      if (!/^https?:\/\/\S+$/.test(address)) {
        box.innerHTML = '<p class="solid-caption">Enter the address first, so there is a page to read.</p>';
        return;
      }
      box.innerHTML = `<div class="bm-month-loading">${loadingDots()}<p class="solid-status">${ASSISTANT ? 'the assistant is reading the page…' : 'reading the page…'}</p></div>`;
      setTimeout(() => {
        const found = suggestionFor(address);
        suggested[fieldId] = found;
        box.innerHTML = found ? `<div class="bm-suggestion">
            <p class="solid-legend">${esc(found.label)}</p>
            <p class="bm-suggestion-text">${esc(found.text)}</p>
            <p class="solid-actions solid-actions-start"><button type="button" class="solid-button" data-bm-use="${fieldId}">use</button><button type="button" class="solid-button solid-button-quiet" data-bm-dismiss="${fieldId}">dismiss</button></p>
          </div>`
          : `<p class="solid-caption">${ASSISTANT ? 'The assistant couldn’t read enough of this page to suggest a summary. Write one yourself, or leave it empty.' : 'This page has no description of its own. Write a summary yourself, or leave it empty.'}</p>`;
      }, ASSISTANT ? 900 : 500);
    }
    if (use) {
      const fieldId = use.dataset.bmUse;
      const field = document.getElementById(fieldId);
      field.value = suggested[fieldId].text;
      field.dataset.bmBy = suggested[fieldId].by;
      if (field.form === form) {
        form.summaryBy.value = suggested[fieldId].by;
        showAudience();
      } else field.dispatchEvent(new Event('change', { bubbles: true }));
      document.querySelector(`[data-bm-suggestion="${fieldId}"]`).innerHTML = '';
      field.focus();
    }
    if (dismiss) {
      document.querySelector(`[data-bm-suggestion="${dismiss.dataset.bmDismiss}"]`).innerHTML = '';
      document.querySelector(`[data-bm-suggest="${dismiss.dataset.bmDismiss}"]`)?.focus();
    }
  });
  const collectionOptions = chosen => myCollections().map(id => `<option value="${id}"${id === chosen ? ' selected' : ''}>${esc(B.COLLECTIONS[id].name)} · ${esc(audience(id).short)}</option>`).join('');
  function alsoSaved(bookmark) {
    const others = bookmarks.filter(each => each.id !== bookmark.id && visible(each) && B.sameTarget(each, bookmark)).sort(newestFirst);
    if (!others.length) return '';
    return `<section class="solid-record-group" aria-label="Also saved by"><h3 class="solid-record-heading">also saved by</h3><ul class="bm-saves">${others.map(save).join('')}</ul></section>`;
  }
  function bookmarkDetail(bookmark, { editing = false } = {}) {
    const mine = isMine(bookmark);
    const owner = collectionOf(bookmark).owner;
    const back = mine ? `#row-b-${bookmark.id}` : '#bm-list';
    return `<article class="solid-detail bm-detail" id="b-${esc(bookmark.id)}" tabindex="-1" aria-labelledby="b-title-${esc(bookmark.id)}"${editing ? ' data-bm-editing' : ''}>
      <div class="solid-actions solid-actions-start">
        <a class="solid-button" href="${back}" data-bm-back>Back</a>
        ${mine ? `<button type="button" class="solid-button" data-bm-toggle-edit="${esc(bookmark.id)}" aria-pressed="${editing}">${editing ? 'Done' : 'Edit'}</button>`
          : `<button type="button" class="solid-button solid-button-primary" data-bm-save-copy="${esc(bookmark.id)}">Save</button>`}
      </div>
      <p class="solid-context">${bookmark.kind === 'page' ? siteImg(B.hostOf(bookmark.target)) : bookmark.kind === 'feed' ? siteImg(bookmark.site) : ''}${esc(KINDS[bookmark.kind].label)}${mine ? '' : ` · saved by ${esc(nameOf(owner))}`}</p>
      <h2 class="solid-section-title bm-title" id="b-title-${esc(bookmark.id)}">${esc(bookmark.title)}</h2>
      <div data-bm-sync>${mine ? syncMark(bookmark) : ''}</div>
      ${actionRows(bookmark)}
      ${bookmark.kind === 'feed' && !editing ? feedReader(bookmark) : ''}
      ${bookmark.kind === 'feed' && !editing ? `<h3 class="solid-record-heading bm-about">about this feed</h3>` : ''}
      ${editing ? editor(bookmark) : properties(bookmark)}
      ${alsoSaved(bookmark)}
      ${bookmark.kind === 'feed' && !bookmark.emailOnly && !editing ? readerBar(`source:${bookmark.id}`) : ''}
    </article>`;
  }
  // A saved feed reads as a reader: how it is doing, then its entries.
  function feedReader(bookmark) {
    if (bookmark.emailOnly) return `<div class="solid-empty bm-reader-empty"><p class="solid-empty-title">no feed to read yet</p><p class="solid-empty-text">An email-only newsletter needs a delivery route, which isn’t in this example yet. Open it to read it on its site.</p></div>`;
    const status = B.SOURCES[bookmark.id] || { state: 'ok', refreshed: 'just now' };
    const state = status.state === 'retry'
      ? `<p class="solid-sync solid-sync-pending" role="status">${icon('clock', 'solid-sync-icon')}<span class="solid-sync-text">${esc(status.reason)} Showing what came ${esc(status.refreshed)}.</span></p>`
      : `<p class="solid-caption">Refreshed ${esc(status.refreshed)}.</p>`;
    return `${state}${reader(`source:${bookmark.id}`, 'This feed has no entries yet.')}`;
  }
  // A feed entry: not a bookmark until you save it.
  function entryDetail(entry) {
    const source = byId[entry.source];
    return `<article class="solid-detail bm-detail" id="f-${esc(entry.id)}" tabindex="-1" aria-labelledby="f-title-${esc(entry.id)}">
      <div class="solid-actions solid-actions-start">
        <a class="solid-button" href="${feedItems().some(item => item.entry?.id === entry.id) ? `#row-f-${esc(entry.id)}` : `#b-${esc(entry.source)}`}" data-bm-back>Back</a>
        <button type="button" class="solid-button solid-button-primary" data-bm-save-entry="${esc(entry.id)}">Save</button>
      </div>
      <p class="solid-context">${siteImg(B.hostOf(entry.target))}${esc(source.title)} · ${esc(B.dateLabel(entry.date))}</p>
      <h2 class="solid-section-title bm-title" id="f-title-${esc(entry.id)}">${esc(entry.title)}</h2>
      ${entry.summary ? `<p class="bm-entry-summary">${esc(entry.summary)}</p>` : ''}
      <ul class="solid-list solid-action-rows">
        <li><a class="solid-row" href="${esc(entry.target)}" target="_blank" rel="noopener">open<span class="solid-row-note">${esc(B.hostOf(entry.target))}</span></a></li>
        ${entry.discussion ? `<li><a class="solid-row" href="${esc(entry.discussion)}" target="_blank" rel="noopener">open the discussion<span class="solid-row-note">${esc(source.title)}</span></a></li>` : ''}
      </ul>
      <p class="solid-caption">Reading this adds nothing to your bookmarks. <strong>Save</strong> makes a bookmark of your own, dated today, that says where you found it.</p>
    </article>`;
  }

  const layout = document.getElementById('bm-layout');
  // A detail that is already there is changed in place, not replaced: the
  // browser keeps :target on the element it navigated to.
  function place(html) {
    const fresh = document.createRange().createContextualFragment(html).firstElementChild;
    const old = document.getElementById(fresh.id);
    if (!old) {
      layout.append(fresh);
      return fresh;
    }
    old.replaceChildren(...fresh.childNodes);
    old.toggleAttribute('data-bm-editing', fresh.hasAttribute('data-bm-editing'));
    return old;
  }
  function renderDetails() {
    const tags = tagIndex();
    const people = new Set([...Object.keys(following), ...bookmarks.filter(each => !isMine(each)).map(each => collectionOf(each).owner)]);
    const html = [
      ...bookmarks.map(each => bookmarkDetail(each)),
      ...tags.map(tagDetail),
      ...[...people].map(personDetail),
      myFeedDetail(),
      ...B.ENTRIES.map(entryDetail)
    ];
    const kept = new Set(html.map(each => place(each).id));
    // A tag nobody uses any more has no page.
    for (const article of layout.querySelectorAll('.solid-detail')) {
      if (!kept.has(article.id)) article.remove();
    }
  }
  let drawn = false;
  function renderAll() {
    renderSaved();
    renderFilter();
    renderTags();
    renderRecent();
    renderFeeds();
    renderPeople();
    renderDetails();
    // The page's own init() enhances the first drawing; later ones here.
    if (drawn) window.SolidWorkbenchDesign?.init?.(layout);
    drawn = true;
  }

  // Saving: on the device at once, then to the collection's pod.
  const online = () => document.body.dataset.connection !== 'offline';
  function sync(bookmark) {
    syncStates[bookmark.id] = online() ? 'pending' : 'offline';
    showSync(bookmark);
    if (!online()) return;
    setTimeout(() => {
      syncStates[bookmark.id] = 'synced';
      showSync(bookmark);
    }, 900);
  }
  const showSync = bookmark => {
    const box = document.querySelector(`#b-${CSS.escape(bookmark.id)} [data-bm-sync]`);
    if (box) box.innerHTML = syncMark(bookmark);
  };
  function remember(bookmark, change) {
    Object.assign(bookmark, change);
    if (B.BOOKMARKS.some(each => each.id === bookmark.id)) stored.edits[bookmark.id] = { ...(stored.edits[bookmark.id] || {}), ...change };
    saveChanges();
    sync(bookmark);
  }
  const splitTags = text => [...new Map(text.split(',').map(tag => tag.trim()).filter(Boolean).map(tag => [B.tagKey(tag), tag])).values()];

  // Edit and Done; each field saves when it changes.
  document.addEventListener('click', event => {
    const toggle = event.target.closest('[data-bm-toggle-edit]');
    if (!toggle) return;
    const bookmark = byId[toggle.dataset.bmToggleEdit];
    const editing = toggle.getAttribute('aria-pressed') !== 'true';
    const fresh = place(bookmarkDetail(bookmark, { editing }));
    window.SolidWorkbenchDesign?.init?.(fresh);
    (editing ? fresh.querySelector('[data-bm-edit]') : fresh.querySelector('[data-bm-toggle-edit]')).focus();
    if (!editing) {
      renderSaved();
      renderTags();
      renderFilter();
    }
  });
  document.addEventListener('change', event => {
    const field = event.target.closest('[data-bm-edit]');
    if (!field) return;
    const bookmark = byId[field.closest('article').id.slice(2)];
    const key = field.dataset.bmEdit;
    if (key === 'title' && !field.value.trim()) {
      field.value = bookmark.title;
      return;
    }
    const change = { [key]: key === 'tags' ? splitTags(field.value) : field.value.trim() };
    // A summary typed or changed by hand is the owner's own words.
    if (key === 'summary') change.summaryBy = field.value.trim() ? field.dataset.bmBy || 'you' : undefined;
    delete field.dataset.bmBy;
    remember(bookmark, change);
    if (key === 'collection') field.closest('article').querySelector('[data-bm-edit-audience]').textContent = audience(field.value).sentence;
  });

  // The save dialog: new, a copy of someone else's save, or a feed entry.
  const dialog = document.getElementById('bm-save');
  const form = document.getElementById('bm-save-form');
  let via = null;
  function showAudience() {
    const id = form.collection.value;
    const now = audience(id);
    dialog.querySelector('[data-bm-save-audience]').textContent = now.sentence;
    // Before anything is public, show exactly what anyone will read.
    const preview = dialog.querySelector('[data-bm-save-preview]');
    preview.hidden = !now.public;
    if (now.public) {
      const target = form.target.value.trim();
      const fields = [['title', form.title.value.trim() || (target ? B.hostOf(target) : '')], ['address', target], ['note', form.note.value.trim()], ['summary', form.summary.value.trim()], ['tags', splitTags(form.tags.value).join(', ')]];
      dialog.querySelector('[data-bm-save-preview-body]').innerHTML = `<dl class="solid-properties">${fields.filter(([, value]) => value).map(([label, value]) => line(label, esc(value))).join('')}</dl>`;
    }
  }
  // Reading the page: the link metadata service gives its title and icon.
  // The title fills the field until you type your own.
  let pageRead = null;
  let readTimer = 0;
  function readPage() {
    const target = form.target.value.trim();
    const box = dialog.querySelector('[data-bm-save-page]');
    if (!/^https?:\/\/\S+\.\S+$/.test(target)) {
      pageRead = null;
      box.innerHTML = '';
      return;
    }
    if (pageRead?.address === target) return;
    pageRead = { address: target };
    box.innerHTML = `<div class="bm-month-loading">${loadingDots()}<p class="solid-status">reading the page…</p></div>`;
    setTimeout(() => {
      if (pageRead?.address !== target) return;
      const page = B.readPage(target);
      pageRead = { address: target, ...page };
      box.innerHTML = page ? `<p class="bm-page-found">${page.icon ? `<img class="bm-site-icon" src="${page.icon}" alt="" width="16" height="16">` : ''}<span>${esc(page.title)} · ${esc(page.host)}</span></p>` : '';
      if (page && !form.title.dataset.touched) {
        form.title.value = page.title;
        document.getElementById('bm-save-name-hint').textContent = 'From the page. Change it if you like.';
      }
      showAudience();
    }, 600);
  }
  form.target.addEventListener('input', () => {
    clearTimeout(readTimer);
    readTimer = setTimeout(readPage, 500);
  });
  form.title.addEventListener('input', () => { form.title.dataset.touched = 'true'; });
  form.summary.addEventListener('input', () => { form.summaryBy.value = form.summary.value.trim() ? 'you' : ''; });
  function openSave({ target = '', title = '', summary = '', summaryBy = '', from = null } = {}) {
    form.reset();
    pageRead = null;
    delete form.title.dataset.touched;
    if (title) form.title.dataset.touched = 'true';
    document.getElementById('bm-save-name-hint').textContent = 'Read from the page, or type your own.';
    dialog.querySelector('[data-bm-save-page]').innerHTML = '';
    dialog.querySelector('[data-bm-suggestion="bm-save-summary"]').innerHTML = '';
    via = from;
    form.collection.innerHTML = collectionOptions(localStorage.getItem('solid-guide-bookmarks-save-to') || 'reading');
    form.target.value = target;
    form.title.value = title;
    form.summary.value = summary;
    form.summaryBy.value = summary ? summaryBy || 'you' : '';
    if (target) readPage();
    const note = dialog.querySelector('[data-bm-save-via]');
    note.hidden = !from;
    note.textContent = from ? `Found through ${from.name}. Your bookmark keeps a link to it.` : '';
    document.getElementById('bm-save-target-error').hidden = true;
    form.target.removeAttribute('aria-invalid');
    showAudience();
    dialog.showModal();
    (target ? form.note : form.target).focus();
  }
  // The summary's suggest controls, as on a bookmark's editor.
  const summaryControls = dialog.querySelector('[data-bm-summary-controls]');
  summaryControls.outerHTML = suggestControls('bm-save-summary');
  form.addEventListener('input', showAudience);
  form.addEventListener('submit', event => {
    if (event.submitter?.value !== 'save') return;
    const target = form.target.value.trim();
    if (!/^https?:\/\/\S+$/.test(target)) {
      event.preventDefault();
      form.target.setAttribute('aria-invalid', 'true');
      document.getElementById('bm-save-target-error').hidden = false;
      form.target.focus();
      return;
    }
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const bookmark = {
      id: `new-${now.getTime()}`, collection: form.collection.value, saved: `${B.TODAY}T${time}`, target, kind: 'page',
      title: form.title.value.trim() || B.readPage(target)?.title || B.hostOf(target), tags: splitTags(form.tags.value),
      ...(form.note.value.trim() ? { note: form.note.value.trim() } : {}),
      ...(form.summary.value.trim() ? { summary: form.summary.value.trim(), summaryBy: form.summaryBy.value || 'you' } : {}),
      ...(via ? { via } : {}),
      // The site's icon is kept once per site in the collection (icons/).
      ...(B.siteIcon(B.hostOf(target)) ? { icon: `icons/${B.hostOf(target)}` } : {})
    };
    localStorage.setItem('solid-guide-bookmarks-save-to', bookmark.collection);
    bookmarks.push(bookmark);
    byId[bookmark.id] = bookmark;
    saveChanges();
    renderAll();
    // Show it where it now is: first in saved.
    document.querySelector('.bm-master .solid-pivot').dispatchEvent(new CustomEvent('solid-pivot-select', { detail: { index: 1 } }));
    location.hash = `b-${bookmark.id}`;
    sync(bookmark);
  });
  document.addEventListener('click', event => {
    if (event.target.closest('[data-bm-new]')) openSave();
    const copy = event.target.closest('[data-bm-save-copy]');
    if (copy) {
      const original = byId[copy.dataset.bmSaveCopy];
      openSave({ target: original.target, title: original.title, from: { name: nameOf(collectionOf(original).owner), address: `${B.COLLECTIONS[original.collection].file}#${original.id}` } });
    }
    const entryButton = event.target.closest('[data-bm-save-entry]');
    if (entryButton) {
      const entry = B.ENTRIES.find(each => each.id === entryButton.dataset.bmSaveEntry);
      openSave({ target: entry.target, title: entry.title, summary: entry.summary, summaryBy: 'page', from: { name: byId[entry.source].title, address: entry.discussion || byId[entry.source].target } });
    }
    const later = event.target.closest('[data-bm-later]');
    if (later) {
      const what = { import: 'Importing a browser’s bookmarks', topics: 'Suggesting topics', check: 'Checking links' }[later.dataset.bmLater];
      window.SolidWorkbenchDesign?.notify?.(`${what} is not in this example yet. docs/bookmarks.md says what it will do.`, { title: 'not in this example yet' });
    }
    const pivot = event.target.closest('[data-bm-pivot]');
    if (pivot) document.querySelector('.bm-master .solid-pivot').dispatchEvent(new CustomEvent('solid-pivot-select', { detail: { index: Number(pivot.dataset.bmPivot) } }));
  });

  // Following: by WebID. The person isn't told.
  const followDialog = document.getElementById('bm-follow');
  const followForm = document.getElementById('bm-follow-form');
  followForm.addEventListener('submit', event => {
    if (event.submitter?.value !== 'follow') return;
    const typed = followForm.who.value.trim();
    const contact = C?.CONTACTS.find(each => each.webid === typed || each.name.toLocaleLowerCase() === typed.toLocaleLowerCase());
    const webid = contact?.webid || (/^https:\/\/\S+$/.test(typed) ? typed : '');
    const error = document.getElementById('bm-follow-error');
    error.hidden = Boolean(webid);
    if (!webid) {
      event.preventDefault();
      error.textContent = contact ? `${contact.name} has no WebID in People, so there is nothing to follow yet.` : 'Choose someone in People, or paste a WebID.';
      followForm.who.setAttribute('aria-invalid', 'true');
      return;
    }
    following[webid] = { feed: true, collections: collectionsOf(webid) };
    write('solid-guide-bookmarks-following', following);
    renderAll();
    location.hash = personId(webid);
    if (!collectionsOf(webid).length) window.SolidWorkbenchDesign?.notify?.(`${nameOf(webid)} shares no bookmarks with you yet. You’ll see them here when they do.`);
  });
  followDialog.addEventListener('close', () => {
    followForm.reset();
    followForm.who.removeAttribute('aria-invalid');
    document.getElementById('bm-follow-error').hidden = true;
  });
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-bm-unfollow]');
    if (!button) return;
    const webid = button.dataset.bmUnfollow;
    if (following[webid]) delete following[webid];
    else following[webid] = { feed: true, collections: collectionsOf(webid) };
    write('solid-guide-bookmarks-following', following);
    renderAll();
    document.querySelector(`[data-bm-unfollow="${CSS.escape(webid)}"]`)?.focus();
  });
  document.addEventListener('change', event => {
    const feed = event.target.closest('[data-bm-feed]');
    const box = event.target.closest('[data-bm-subscribe]');
    if (!feed && !box) return;
    if (feed) following[feed.dataset.bmFeed].feed = feed.checked;
    if (box) {
      const follow = following[B.COLLECTIONS[box.dataset.bmSubscribe].owner];
      follow.collections = follow.collections.filter(id => id !== box.dataset.bmSubscribe).concat(box.checked ? [box.dataset.bmSubscribe] : []);
    }
    write('solid-guide-bookmarks-following', following);
    renderSaved();
    renderTags();
    renderRecent();
    renderFeeds();
    renderPeople();
  });

  // Sharing a collection changes who can read all of it: say so again.
  document.addEventListener('solid-sharing', () => {
    renderFilter();
    for (const hint of document.querySelectorAll('[data-bm-edit-audience]')) {
      hint.textContent = audience(hint.closest('article').querySelector('[data-bm-edit="collection"]').value).sentence;
    }
    for (const article of layout.querySelectorAll('.solid-detail[id^="b-"]:not([data-bm-editing])')) {
      const bookmark = byId[article.id.slice(2)];
      if (bookmark && isMine(bookmark)) article.querySelector('.solid-properties').outerHTML = properties(bookmark);
    }
  });

  // ?state=empty: someone who has saved nothing yet.
  if (new URLSearchParams(location.search).get('state') === 'empty') {
    bookmarks.splice(0, bookmarks.length, ...bookmarks.filter(each => !isMine(each)));
  }
  renderAll();

  // Back goes back. The pivot is a view of the list, not a step in history
  // (WP8 pivots aren't pages), so a link from one detail to another leaves
  // it as it was, and Back returns to the detail and the view you came from.
  // Opened straight from an address, Back goes to the item's row, showing
  // the view it is in.
  let steps = 0;
  addEventListener('hashchange', () => { steps++; });
  document.addEventListener('click', event => {
    const back = event.target.closest('[data-bm-back]');
    if (!back) return;
    if (steps > 0) {
      event.preventDefault();
      steps -= 2;
      history.back();
      return;
    }
    const row = document.getElementById(back.getAttribute('href').slice(1));
    const panel = row?.closest('.solid-pivot-panel');
    if (!panel || !panel.hidden) return;
    const index = [...panel.parentElement.querySelectorAll(':scope > .solid-pivot-panel')].indexOf(panel);
    document.querySelector('.bm-master .solid-pivot').dispatchEvent(new CustomEvent('solid-pivot-select', { detail: { index } }));
  });
})();
