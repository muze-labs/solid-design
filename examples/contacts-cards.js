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
    return `<span class="${className}${contact.type === 'organisation' ? ` ${className}-plain` : ''}" data-initials="${esc(C.initials(contact.name))}" aria-hidden="true"></span>`;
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
    const add = (verb, href, note, book, external) => rows.push(`<li${fromBook(book)}><a class="solid-row" href="${esc(href)}"${external ? ' target="_blank" rel="noopener"' : ''}>${esc(verb)}<span class="solid-row-note"${fromBook(book)}>${esc(note)}</span></a></li>`);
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
    if (contact.webid) add('view public profile', contact.webid, contact.webid.replace(/^https?:\/\//, ''), null, true);
    return rows.length ? `<ul class="solid-list contact-actions">${rows.join('')}</ul>` : '';
  }

  // Only the friendly name shows; the term stays with the line for later.
  const line = (label, value, { term = '', book = null } = {}) => `<div class="solid-property"${fromBook(book)}${term ? ` data-term="${esc(term)}"` : ''}><dt${fromBook(book)}>${esc(label)}</dt><dd>${value}</dd></div>`;
  const section = (title, body) => body ? `<section class="contact-section" aria-label="${esc(title)}"><h3 class="contact-heading">${esc(title)}</h3>${body}</section>` : '';

  // A linked value: a contact opens its card; a subject Zett knows opens in
  // Zett; any other address is a link.
  function linked(value) {
    if (C.byId[value]) return `<a href="#${esc(value)}">${esc(C.byId[value].name)}</a>`;
    if (/^https?:/.test(value)) {
      const resource = value.split('#')[0];
      Z?.subjectsOf(resource);
      const found = Z?.find(value);
      return found ? `<a href="zett.html?file=${encodeURIComponent(resource)}">${esc(Z.nameOf(found.subject))}</a><span class="contact-where">${esc(decodeURIComponent(resource.split('/').pop()))}</span>`
        : `<a href="${esc(value)}" target="_blank" rel="noopener">${esc(value.replace(/^https?:\/\//, ''))}</a>`;
    }
    return esc(value);
  }
  const termLabel = term => Z?.TERMS[term] || term.split(/[:#/]/).pop().replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();

  function card(contact) {
    const isPerson = contact.type === 'person';
    const at = isPerson && contact.organisation && C.byId[contact.organisation];
    const about = [
      contact.birthday && line('birthday', esc(valueOf(contact.birthday)), { book: bookOf(contact.birthday) }),
      contact.note && line('note', esc(valueOf(contact.note)), { book: bookOf(contact.note) })
    ].filter(Boolean).join('');
    const people = !isPerson ? C.peopleAt(contact.id) : [];
    const more = (contact.more || []).map(([term, value, label, book]) => line(label || termLabel(term), linked(value), { term, book })).join('');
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
      <header class="contact-head">
        ${picture(contact, 'contact-picture')}
        <div class="contact-names">
          <p class="solid-context">${isPerson ? (contact.me ? 'you' : 'person') : `organisation${contact.kind ? ` · ${esc(contact.kind)}` : ''}`}</p>
          <h2 class="solid-section-title" id="name-${esc(contact.id)}">${esc(contact.name)}</h2>
          ${isPerson && (contact.role || at) ? `<p class="contact-role">${esc(contact.role || '')}${at ? `${contact.role ? ' at ' : ''}<a href="#${esc(at.id)}">${esc(at.name)}</a>` : ''}</p>` : ''}
          ${contact.pronouns ? `<p class="contact-pronouns">${esc(contact.pronouns)}</p>` : ''}
        </div>
      </header>
      ${actions(contact)}
      ${section('about', about && `<dl class="solid-properties">${about}</dl>`)}
      ${section('people', people.length && `<ul class="solid-list contact-people">${people.map(each => `<li data-in="${esc(each.in.join(' '))}"><a class="solid-row" href="#${esc(each.id)}">${picture(each, 'solid-row-picture')}${esc(each.name)}<span class="solid-row-note">${esc(each.role || '')}</span></a></li>`).join('')}</ul>`)}
      ${section('more', more && `<dl class="solid-properties">${more}</dl>`)}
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
    master.querySelector('[data-solid-empty]').insertAdjacentHTML('beforebegin', groups.map(([letter, contacts]) => groupHTML(letter, contacts.map(row).join(''))).join(''));
    master.parentElement.insertAdjacentHTML('beforeend', sorted.map(card).join(''));
  }
  render();

  window.SolidContactCards = { row, card, groupHTML, groupId, letterOf };
})();
