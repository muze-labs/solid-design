// Example page only: draws the People list and the contact cards from
// contacts-data.js, before the design system's scripts enhance them.
//
// A row leads with the contact's photo, or initials where there is none:
// on the accent for a person, in the accent on grey for an organisation.
//
// A card follows the Zett card model, made friendly: every line is a
// property and its value, so any linked data in a record can show.
// - What you can do comes first, as rows that act: call, text, email,
//   visit, map, view their public profile.
// - Then what is known about them (about), the people of an organisation,
//   other linked data under friendly names (more), and the records it is
//   the same as (links).
// - A line from one address book of a combined contact says which (data-in);
//   contacts.js colours it, or hides it while that address book is hidden.
// Editing is a separate step.
(() => {
  const C = window.SolidContacts;
  const Z = window.SolidZett;
  const esc = text => String(text ?? '').replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  const menuIcon = name => `<svg class="ds-icon ds-icon-feather solid-command-icon" aria-hidden="true"><use href="/assets/feather-icons.svg#${name}"></use></svg>`;
  // A value, with the address book it comes from where it differs from the
  // record's first: [value, book].
  const valueOf = field => Array.isArray(field) ? field[0] : field;
  const bookOf = field => Array.isArray(field) ? field[1] : null;
  const fromBook = book => book ? ` data-in="${esc(book)}"` : '';

  function picture(contact, className) {
    if (contact.photo) return `<img class="${className}" src="${esc(contact.photo)}" alt="">`;
    return `<span class="${className}${contact.type === 'organisation' ? ` ${className}-plain` : ''}" data-initials="${esc(C.initials(contact.name))}"${C.pictureStyle(contact)} aria-hidden="true"></span>`;
  }
  const cityOf = contact => contact.address?.city;
  function noteOf(contact) {
    if (contact.type === 'organisation') return [contact.kind, cityOf(contact)].filter(Boolean).join(' · ');
    if (contact.organisation) return C.byId[contact.organisation]?.name || '';
    return [contact.role, cityOf(contact)].filter(Boolean).join(' · ');
  }
  function row(contact) {
    return `<li data-solid-in="${esc(contact.in.join(' '))}"><a id="row-${esc(contact.id)}" class="solid-row" href="#${esc(contact.id)}" data-name="${esc(contact.name)}">${picture(contact, 'solid-row-picture')}${esc(contact.name)}<span class="solid-row-note">${esc(noteOf(contact))}</span></a></li>`;
  }

  // The rows that act. A phone is called; a mobile also texted.
  function actions(contact) {
    const rows = [];
    const add = (verb, href, note, book, external) => rows.push(`<li${fromBook(book)}><a class="solid-row" href="${esc(href)}"${external ? ' target="_blank" rel="noopener"' : ''}>${esc(verb)}<span class="solid-row-note">${esc(note)}</span></a></li>`);
    for (const [type, number, book] of contact.phones || []) {
      add(`call ${type}`, `tel:${number.replace(/\s/g, '')}`, number, book);
      if (type === 'mobile') add('text', `sms:${number.replace(/\s/g, '')}`, number, book);
    }
    for (const [type, address, book] of contact.emails || []) add(`email ${type}`, `mailto:${address}`, address, book);
    for (const site of contact.websites || []) add('visit website', site, site.replace(/^https?:\/\//, '').replace(/\/$/, ''), null, true);
    if (contact.address) {
      const where = [contact.address.street, contact.address.city].filter(Boolean).join(', ');
      add(contact.type === 'person' ? 'map home' : 'map', `https://www.openstreetmap.org/search?query=${encodeURIComponent([where, contact.address.country].filter(Boolean).join(', '))}`, where, bookOf(contact.address), true);
    }
    // Your own public profile opens in Profile, to see and edit it.
    if (contact.webid) add(contact.me ? 'edit your public profile' : 'view public profile', contact.me ? 'profile.html' : contact.webid, contact.webid.replace(/^https?:\/\//, ''), null, !contact.me);
    // What you share with them, by their WebID, in Sharing (share-data.js).
    if (contact.webid && !contact.me && window.SolidSharing) {
      const shared = window.SolidSharing.byPerson().get(contact.webid) || [];
      add('see what you share', `share.html?person=${encodeURIComponent(contact.webid)}`, shared.length ? `${shared.length} ${shared.length === 1 ? 'thing' : 'things'}: ${shared.map(item => window.SolidSharing.nameOf(item.address)).join(', ')}` : 'nothing yet');
    }
    return rows.length ? `<ul class="solid-list solid-action-rows">${rows.join('')}</ul>` : '';
  }

  // Only the friendly name shows; the term stays with the line for later.
  const line = (label, value, { term = '', book = null } = {}) => `<div class="solid-property"${fromBook(book)}${term ? ` data-term="${esc(term)}"` : ''}><dt>${esc(label)}</dt><dd>${value}</dd></div>`;
  const section = (title, body) => body ? `<section class="solid-record-group contact-section" aria-label="${esc(title)}"><h3 class="solid-record-heading">${esc(title)}</h3>${body}</section>` : '';

  // A linked value: a contact opens its card; a subject Zett knows opens in
  // Zett; any other address is a link. A file is named by its name.
  function linked(value) {
    if (C.byId[value]) return `<a href="#${esc(value)}">${esc(C.byId[value].name)}</a>`;
    if (/^https?:/.test(value)) {
      const resource = value.split('#')[0];
      Z?.subjectsOf(resource);
      const found = Z?.find(value);
      return found ? `<a href="zett.html?file=${encodeURIComponent(resource)}">${esc(Z.nameOf(found.subject))}</a><span class="contact-where">${esc(decodeURIComponent(resource.split('/').pop()))}</span>`
        : window.SolidFiles?.find(value) ? `<a href="files.html?folder=${encodeURIComponent(value.replace(/[^/]*$/, ''))}">${esc(window.SolidFiles.find(value).title || window.SolidFiles.nameOf(value))}</a>`
        : `<a href="${esc(value)}" target="_blank" rel="noopener">${esc(value.replace(/^https?:\/\//, ''))}</a>`;
    }
    return esc(value);
  }
  // What People cannot show itself (an event, a photo, a document, a folder)
  // another app may: if the shape of one of its embeds fits what the value
  // points at, that embed shows under the value,
  // at its usual size, as low as a card allows. People keeps its own view for
  // people.
  //
  // Where more than one app fits, a choice above the embed says which shows
  // it. The choice is remembered for that set of apps, so it holds for every
  // value they all fit, as a view chosen in Files holds for its kind of file.
  const E = window.SolidEmbeds;
  const HEIGHTS = { small: 'small', medium: 'medium', wide: 'medium', large: 'medium' };
  const choices = () => { try { return JSON.parse(localStorage.getItem('people-embed-choices')) || {}; } catch { return {}; } };
  const candidatesFor = value => !C.byId[value] && E ? E.embedsFor(value).filter(name => !name.startsWith('people/')) : [];
  function embedded(value) {
    const candidates = candidatesFor(value);
    if (!candidates.length) return '';
    const key = candidates.join(' ');
    const chosen = candidates.includes(choices()[key]) ? choices()[key] : candidates[0];
    return `<div class="solid-embed-slot" data-embed-value="${esc(value)}">
      ${candidates.length > 1 ? `<div class="solid-embed-choices" role="group" aria-label="Show with">${candidates.map(name => `<button type="button" class="solid-embed-choice" data-embed-choice="${esc(name)}" aria-pressed="${name === chosen}">${esc(E.EMBEDS[name].app.toLowerCase())}</button>`).join('')}</div>` : ''}
      <div class="solid-embed-box" data-size="${HEIGHTS[E.EMBEDS[chosen].size]}">${E.frame(chosen, value.includes('#') ? { item: value } : { source: value })}</div>
    </div>`;
  }
  // Choosing another app: this embed changes, and the others with the same
  // choice follow.
  document.addEventListener('click', event => {
    const choice = event.target.closest('[data-embed-choice]');
    if (!choice) return;
    const block = choice.closest('[data-embed-value]');
    const key = candidatesFor(block.dataset.embedValue).join(' ');
    localStorage.setItem('people-embed-choices', JSON.stringify({ ...choices(), [key]: choice.dataset.embedChoice }));
    for (const each of document.querySelectorAll('[data-embed-value]')) {
      if (candidatesFor(each.dataset.embedValue).join(' ') !== key) continue;
      if (each.querySelector('[aria-pressed="true"]')?.dataset.embedChoice === choice.dataset.embedChoice) continue;
      each.outerHTML = embedded(each.dataset.embedValue);
    }
    E.watch(document);
    document.querySelector(`[data-embed-value="${CSS.escape(block.dataset.embedValue)}"] [data-embed-choice="${CSS.escape(choice.dataset.embedChoice)}"]`)?.focus();
  });
  const termLabel = term => Z?.TERMS[term] || term.split(/[:#/]/).pop().replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();

  // Your own card: what the address book keeps about you, then what your
  // public profile says, each line naming where it comes from. The profile
  // is edited in Profile.
  function publicProfile() {
    const P = window.SolidProfile;
    if (!P) return '';
    const from = value => `${value}<span class="solid-collection-source">public profile</span>`;
    const lines = [
      ...P.phones.map(([kind, number]) => line(kind, from(esc(number)))),
      ...P.emails.map(([kind, address]) => line(kind, from(esc(address)))),
      ...P.websites.map(site => line('website', from(`<a href="${esc(site)}" target="_blank" rel="noopener">${esc(site.replace(/^https?:\/\//, '').replace(/\/$/, ''))}</a>`))),
      ...P.accounts.map(([service, name, href]) => line(service, from(`<a href="${esc(href)}" target="_blank" rel="noopener">${esc(name)}</a>`))),
      P.note && line('about me', from(esc(P.note)))
    ].filter(Boolean).join('');
    return section('public profile', `<dl class="solid-properties">${lines}</dl><p class="solid-caption">Anyone can read these. Change them in <a href="profile.html">Profile</a>.</p>`);
  }

  function card(contact) {
    const isPerson = contact.type === 'person';
    const at = isPerson && contact.organisation && C.byId[contact.organisation];
    const about = [
      contact.birthday && line('birthday', esc(valueOf(contact.birthday)), { book: bookOf(contact.birthday) }),
      contact.note && line('note', esc(valueOf(contact.note)), { book: bookOf(contact.note) })
    ].filter(Boolean).join('');
    const people = !isPerson ? C.peopleAt(contact.id) : [];
    // Values of the same property, from the same address book, show
    // together: one line, the values side by side.
    const together = [];
    for (const [term, value, label, book] of contact.more || []) {
      const same = together.find(each => each.term === term && each.label === label && each.book === book);
      if (same) same.values.push(value); else together.push({ term, label, book, values: [value] });
    }
    const more = together.map(({ term, label, book, values }) => line(label || termLabel(term), values.map(linked).join('<span class="contact-and">, </span>') + values.map(embedded).join(''), { term, book })).join('');
    const links = (contact.sameAs || []).map(address => line('same as', linked(address), { term: 'owl:sameAs' })).join('');
    const combine = contact.combine === 'uri' ? 'uri' : contact.combine === 'webid' ? `webid:${contact.webid}` : '';
    return `<article class="solid-detail contact-card" tabindex="-1" id="${esc(contact.id)}" aria-labelledby="name-${esc(contact.id)}"${combine ? ` data-combine="${esc(combine)}"` : ''}>
      <div class="solid-actions solid-actions-start">
        <a class="solid-button" href="#row-${esc(contact.id)}"><span class="files-wide">Back to people</span><span class="files-narrow">Back</span></a>
        <button type="button" class="solid-button" data-contact-edit="${esc(contact.id)}">Edit</button>
        <div class="solid-menu-scope">
          <button type="button" class="solid-button solid-menu-trigger" popovertarget="contact-menu-${esc(contact.id)}">More</button>
          <div class="solid-menu" id="contact-menu-${esc(contact.id)}" popover><ul role="list">
            <li><a class="solid-menu-item" href="zett.html?file=${encodeURIComponent(C.FILES[contact.in[0]])}">open in zett</a></li>
            <li><button type="button" class="solid-menu-item" data-contact-delete="${esc(contact.id)}">delete</button></li>
          </ul></div>
        </div>
      </div>
      <header class="solid-record-head">
        ${picture(contact, 'solid-record-picture')}
        <div class="solid-record-titles">
          <p class="solid-context">${isPerson ? (contact.me ? 'you' : 'person') : `organisation${contact.kind ? ` · ${esc(contact.kind)}` : ''}`}</p>
          <h2 class="solid-section-title" id="name-${esc(contact.id)}">${esc(contact.name)}</h2>
          ${isPerson && (contact.role || at) ? `<p class="solid-record-subtitle">${esc(contact.role || '')}${at ? `${contact.role ? ' at ' : ''}<a href="#${esc(at.id)}">${esc(at.name)}</a>` : ''}</p>` : ''}
          ${contact.pronouns ? `<p class="solid-record-aside">${esc(contact.pronouns)}</p>` : ''}
        </div>
      </header>
      ${actions(contact)}
      ${section('about', about && `<dl class="solid-properties">${about}</dl>`)}
      ${section('people', people.length && `<ul class="solid-list contact-people">${people.map(each => `<li data-in="${esc(each.in.join(' '))}"><a class="solid-row" href="#${esc(each.id)}">${picture(each, 'solid-row-picture')}${esc(each.name)}<span class="solid-row-note">${esc([each.role, each.me && 'you'].filter(Boolean).join(' · '))}</span></a></li>`).join('')}</ul>`)}
      ${section('more', more && `<dl class="solid-properties">${more}</dl>`)}
      ${contact.me ? publicProfile() : ''}
      ${section('links', links && `<dl class="solid-properties">${links}</dl>`)}
      <div data-origins></div>
    </article>`;
  }

  // The list: the jump index, then a group per initial; # first.
  const letterOf = name => /^[a-z]/i.test(name) ? name[0].toUpperCase() : '#';
  const groupId = letter => letter === '#' ? 'group-other' : `group-${letter.toLowerCase()}`;
  function groupHTML(letter, rows) {
    return `<section data-solid-group aria-labelledby="${groupId(letter)}">
      <h2 class="solid-group-letter" id="${groupId(letter)}" tabindex="-1"><a class="solid-jump" href="#letters" aria-describedby="letters-hint">${letter}</a></h2>
      <ul class="solid-list">${rows}</ul>
    </section>`;
  }
  function render() {
    const master = document.getElementById('people');
    const sorted = [...C.CONTACTS].sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
    const letters = ['#', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
    const groups = letters.map(letter => [letter, sorted.filter(contact => letterOf(contact.name) === letter)]).filter(([, contacts]) => contacts.length);
    master.querySelector('#letters').innerHTML = letters.map(letter => groups.some(([each]) => each === letter)
      ? `<a class="solid-jump" href="#${groupId(letter)}">${letter}</a>`
      : `<a class="solid-jump" role="link" aria-disabled="true">${letter}</a>`).join('');
    // You, first: your own card, kept out of the search.
    const me = C.CONTACTS.find(contact => contact.me);
    if (me) master.querySelector('#letters').insertAdjacentHTML('beforebegin', `<ul class="solid-list contact-me" data-contact-me><li><a id="row-me" class="solid-row" href="#${esc(me.id)}">${picture(me, 'solid-row-picture')}${esc(me.name)}<span class="solid-row-note">you</span></a></li></ul>`);
    master.querySelector('[data-solid-empty]').insertAdjacentHTML('beforebegin', groups.map(([letter, contacts]) => groupHTML(letter, contacts.map(row).join(''))).join(''));
    master.parentElement.insertAdjacentHTML('beforeend', sorted.map(card).join(''));
    E?.watch(master.parentElement);
  }
  render();

  window.SolidContactCards = { row, card, groupHTML, groupId, letterOf, embedded };
})();
