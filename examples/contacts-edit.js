// Example page only: editing contacts, in place. Edit is a toggle (the edit
// command in the application bar, and Edit/Done on a card): while it is on,
// every contact you open shows its editor where its card was. You can still
// move through the list; changes save as you go.
//
// The editor follows Zett's model: lines of a property and its value, which
// read as text until you are on them.
// - Enter in a value adds a line below it (in groups that take more than
//   one: phone, email, website, same as, more); Enter in a property moves to
//   its value. Up and down move between lines, in the same column. Backspace
//   in an empty line removes it. Each group also has its add button, and
//   each line a remove button.
// - Under "more", the property is typed, with its friendly name offered as
//   you type; so are the kinds of phone and email. Only friendly names show.
// - A value that is a contact (an organisation, someone they know) can be
//   followed, to that contact's editor.
// - On a combined contact, lines from an address book shared with you to read
//   are shown locked; lines from address books not shown stay as they are.
//   New lines go to the first address book you can change.
(() => {
  const C = window.SolidContacts;
  const Cards = window.SolidContactCards;
  const P = window.SolidPeople;
  const F = window.SolidFiles;
  const esc = text => String(text ?? '').replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  const icon = name => `<svg class="ds-icon ds-icon-feather solid-command-icon" aria-hidden="true"><use data-solid-href="/assets/feather-icons.svg#${name}"></use></svg>`;
  const valueOf = field => Array.isArray(field) ? field[0] : field;
  const bookOf = field => Array.isArray(field) ? field[1] : null;

  const KINDS = {
    phones: ['mobile', 'work', 'home', 'office', 'other'],
    emails: ['work', 'home', 'general', 'orders', 'other']
  };
  // Properties for other linked data, by their friendly names.
  const PROPERTIES = [
    ['foaf:knows', 'knows'], ['schema:memberOf', 'member of'], ['schema:knowsLanguage', 'knows language'],
    ['foaf:interest', 'interest'], ['schema:skills', 'skill'], ['vcard:nickname', 'nickname'],
    ['schema:foundingDate', 'founding date'], ['schema:supplier', 'supplies'], ['schema:alumniOf', 'studied at']
  ];
  const labelOf = (term, given) => given || PROPERTIES.find(([each]) => each === term)?.[1] || term.split(/[:#/]/).pop().replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();
  const termOf = name => PROPERTIES.find(([, label]) => label === name.trim().toLowerCase())?.[0] || `ex:${name.trim().replace(/\s+(\w)/g, (_, c) => c.toUpperCase())}`;
  // Repeatable groups: their lines, the name of one, and what a new one is.
  const GROUPS = {
    phones: { one: 'phone', add: 'add phone', input: 'tel', kinds: 'contact-kinds-phones' },
    emails: { one: 'email', add: 'add email', input: 'email', kinds: 'contact-kinds-emails' },
    websites: { one: 'website', add: 'add website', input: 'url', prop: 'website' },
    sameAs: { one: 'same as', add: 'add a record', input: 'url', prop: 'same as', placeholder: 'https://…#someone', values: 'contact-records' },
    more: { one: 'property', add: 'add property', kinds: 'contact-properties' }
  };
  // Suggestions, as the browser offers them: a datalist per part of the
  // editor, filled with what contacts already hold (most used first), then
  // defaults. They are filled again whenever an editor opens and after each
  // save, so what you type once is offered next time.
  //
  //   suggest('contact-roles', values, defaults)
  //
  // A property under "more" has its own list of values: those used with it,
  // and for a property that links to contacts (knows, supplies) their names.
  const DEFAULTS = {
    'contact-kinds-phones': KINDS.phones,
    'contact-kinds-emails': KINDS.emails,
    'contact-pronouns': ['she/her', 'he/him', 'they/them'],
    'contact-countries': ['Netherlands', 'Belgium', 'Germany', 'France', 'United Kingdom'],
    'contact-properties': PROPERTIES.map(([, label]) => label),
    'contact-values-schema-knowsLanguage': ['Dutch', 'English', 'German', 'French', 'Spanish', 'Arabic', 'Turkish']
  };
  // What a property links to, where it links to contacts.
  const LINKS = { 'foaf:knows': 'person', 'schema:supplier': 'organisation', 'schema:memberOf': 'organisation', 'schema:alumniOf': 'organisation' };
  const valuesList = term => `contact-values-${term.replace(/[^a-z0-9]+/gi, '-')}`;
  function suggest(id, values, defaults = DEFAULTS[id] || []) {
    const counts = new Map();
    for (const value of values.flat().filter(Boolean)) {
      const each = typeof value === 'string' ? { value } : value;
      const key = each.value.trim();
      if (key) counts.set(key, { ...each, value: key, n: (counts.get(key)?.n || 0) + 1 });
    }
    for (const value of defaults) if (!counts.has(value)) counts.set(value, { value, n: 0 });
    let list = document.getElementById(id);
    if (!list) {
      list = document.createElement('datalist');
      list.id = id;
      document.body.append(list);
    }
    list.innerHTML = [...counts.values()].sort((a, b) => b.n - a.n)
      .map(each => `<option value="${esc(each.value)}"${each.label ? ` label="${esc(each.label)}"` : ''}></option>`).join('');
  }
  function refreshSuggestions(contact) {
    const all = C.CONTACTS;
    const others = all.filter(each => each.id !== contact?.id);
    const people = others.filter(each => each.type === 'person');
    const organisations = others.filter(each => each.type === 'organisation');
    suggest('contact-kinds-phones', all.map(each => (each.phones || []).map(([kind]) => kind)));
    suggest('contact-kinds-emails', all.map(each => (each.emails || []).map(([kind]) => kind)));
    suggest('contact-roles', all.map(each => each.role));
    suggest('contact-organisations', organisations.map(each => each.name));
    suggest('contact-pronouns', all.map(each => each.pronouns));
    suggest('contact-cities', all.map(each => each.address?.city));
    suggest('contact-countries', all.map(each => each.address?.country));
    suggest('contact-kinds', all.filter(each => each.type === 'organisation').map(each => each.kind), ['supplier', 'workshop', 'design studio', 'school', 'event', 'client']);
    const more = all.flatMap(each => each.more || []);
    suggest('contact-properties', more.map(([term, , label]) => labelOf(term, label)));
    // Values per property: those used with it, names where it links.
    const terms = new Set([...PROPERTIES.map(([term]) => term), ...more.map(([term]) => term)]);
    for (const term of terms) {
      const used = more.filter(([each]) => each === term).map(([, value]) => C.byId[value]?.name || value);
      const linked = LINKS[term] === 'person' ? people : LINKS[term] === 'organisation' ? organisations : [];
      suggest(valuesList(term), [used, linked.map(each => each.name)]);
    }
    // Records a contact can be the same as: the others, where they are.
    suggest('contact-records', others.flatMap(each => each.in.map(book => ({ value: C.uriOf(each, book), label: `${each.name} · ${bookName(book)}` }))));
  }

  let editing = false;
  // Per contact being edited: its copy, where new lines go, and what each
  // group held (to keep the lines not edited here).
  const sessions = new Map();

  const bookName = book => P.BOOKS[book]?.name || book;
  const colour = book => `solid-collection-text solid-accent-${P.BOOKS[book].colour}`;
  const lineBook = (contact, group, item) => (KINDS[group] ? item?.[2] : group === 'more' ? item?.[3] : null) || contact.in[0];

  // A line: the property (fixed, or typed with suggestions), the value, a way
  // to follow it where it is a contact, and remove where it can go.
  function lineHTML(session, group, item, index) {
    const { contact } = session;
    const def = GROUPS[group];
    const book = item ? lineBook(contact, group, item) : session.newBook;
    const at = index === null ? '' : ` data-index="${index}"`;
    const combined = contact.in.filter(P.shown).length > 1;
    const from = !P.writable(book) ? `<p class="solid-record-note"><span class="${colour(book)}">${esc(bookName(book))}</span> is shared with you to read.</p>`
      : combined && book !== session.newBook ? `<p class="solid-record-note">In <span class="${colour(book)}">${esc(bookName(book))}</span></p>` : '';
    const prop = group === 'more' ? (item ? labelOf(item[0], item[2]) : '') : KINDS[group] ? (item?.[0] || '') : def.prop;
    const raw = !item ? '' : group === 'more' ? item[1] : KINDS[group] ? item[1] : valueOf(item);
    const linked = C.byId[raw];
    const value = linked ? linked.name : raw;
    if (item && !P.writable(book)) {
      return `<div class="solid-record-line solid-record-locked" data-fixed data-group="${group}"${at}><span class="solid-record-prop">${esc(prop)}</span><span class="solid-record-value">${icon('lock')}${esc(value)}</span>${from}${group === 'more' ? Cards.embedded(raw) : ''}</div>`;
    }
    const propField = def.kinds
      ? `<input class="solid-record-prop" value="${esc(prop)}" list="${def.kinds}" aria-label="${group === 'more' ? 'Property' : `Kind of ${def.one}`}" placeholder="${group === 'more' ? 'property' : 'kind'}" autocomplete="off">`
      : `<span class="solid-record-prop">${esc(prop)}</span>`;
    return `<div class="solid-record-line" data-line data-group="${group}" data-book="${esc(book)}"${at}>
      ${propField}<input class="solid-record-value" type="${def.input || 'text'}" value="${esc(value)}" aria-label="${esc(group === 'more' ? (prop || 'Value') : def.one)}"${valueList(group, item) ? ` list="${valueList(group, item)}"` : ''} placeholder="${esc(def.placeholder || '')}" autocomplete="off">
      ${linked ? follow(linked) : ''}
      <button type="button" class="solid-record-remove" data-edit-remove aria-label="Remove ${esc(def.one)}" title="Remove">${icon('x')}</button>
      ${from}
      ${group === 'more' && raw ? Cards.embedded(raw) : ''}
    </div>`;
  }
  // The suggestions for a line's value: per property under "more".
  const valueList = (group, item) => group === 'more' ? (item ? valuesList(item[0]) : '') : GROUPS[group].values || '';
  const follow = target => `<a class="solid-record-follow" href="#${esc(target.id)}" title="Open ${esc(target.name)} (Ctrl+Enter)">${icon('arrow-right')}<span class="solid-sr-only">Open ${esc(target.name)}</span></a>`;

  // A single value: a fixed property and its value; locked where its address
  // book is read only, left out where that is not shown.
  function single(session, name, prop, field, { type = 'text', placeholder = '', list = '', hint = '' } = {}) {
    const { contact } = session;
    const book = bookOf(field) || contact.in[0];
    const value = valueOf(field) || '';
    if (field && !P.shown(book)) return '';
    if (field && !P.writable(book)) return `<div class="solid-record-line solid-record-locked"><span class="solid-record-prop">${esc(prop)}</span><span class="solid-record-value">${icon('lock')}${esc(value)}</span><p class="solid-record-note"><span class="${colour(book)}">${esc(bookName(book))}</span> is shared with you to read.</p></div>`;
    return `<div class="solid-record-line" data-line data-single>
      <label class="solid-record-prop" for="edit-${contact.id}-${name}">${esc(prop)}</label>
      <input class="solid-record-value" id="edit-${contact.id}-${name}" name="${name}" type="${type}" value="${esc(value)}" placeholder="${esc(placeholder)}" autocomplete="off"${list ? ` list="${list}"` : ''}${hint ? ` aria-describedby="edit-${contact.id}-${name}-hint"` : ''}>
      ${name === 'organisation' && C.byId[contact.organisation] ? follow(C.byId[contact.organisation]) : ''}
      ${hint ? `<p class="solid-record-note" id="edit-${contact.id}-${name}-hint" data-hint="${name}">${hint}</p>` : ''}
    </div>`;
  }

  function group(session, name, items, title) {
    session.original[name] = items;
    const lines = items.map((item, index) => P.shown(lineBook(session.contact, name, item)) ? lineHTML(session, name, item, index) : '').join('');
    return `<section class="solid-record-group" data-group="${name}" aria-label="${esc(title)}">
      <h3 class="solid-record-heading">${esc(title)}</h3>
      <div class="solid-record-lines">${lines}</div>
      <button type="button" class="solid-record-add" data-edit-add="${name}">${icon('plus')}${esc(GROUPS[name].add)}</button>
    </section>`;
  }
  const section = (title, body, { heading = true } = {}) => `<section class="solid-record-group" aria-label="${esc(title)}">${heading ? `<h3 class="solid-record-heading">${esc(title)}</h3>` : ''}${body}</section>`;

  function pictureHTML(contact) {
    const picture = contact.photo
      ? `<img class="solid-record-picture" src="${esc(contact.photo)}" alt="">`
      : `<span class="solid-record-picture${contact.type === 'organisation' ? ' solid-record-picture-plain' : ''}" data-initials="${esc(C.initials(contact.name))}"${C.pictureStyle(contact)} aria-hidden="true"></span>`;
    return `<span class="contact-edit-picture" data-edit-picture>${picture}</span>`;
  }

  const photoActions = contact => `<button type="button" class="solid-record-add" data-edit-photo>${icon('image')}${contact.photo ? 'change photo' : 'add photo'}</button>
    ${contact.photo ? `<button type="button" class="solid-record-add" data-edit-photo-remove>${icon('x')}remove photo</button>` : ''}`;

  // The editor, in the card's place.
  function editorHTML(contact) {
    const session = { contact: structuredClone(contact), original: {} };
    session.newBook = contact.in.find(book => P.shown(book) && P.writable(book)) || contact.in.find(P.writable);
    sessions.set(contact.id, session);
    const c = session.contact;
    const person = c.type === 'person';
    const [first, ...rest] = c.name.split(' ');
    const at = person && c.organisation ? C.byId[c.organisation] : null;
    const combined = c.in.filter(P.shown).length > 1;
    return `<div class="solid-actions solid-actions-start">
        <a class="solid-button" href="#row-${esc(c.id)}"><span class="files-wide">Back to people</span><span class="files-narrow">Back</span></a>
        <button type="button" class="solid-button solid-button-primary" data-contact-edit="${esc(c.id)}" aria-pressed="true">Done</button>
        <p class="solid-status contact-edit-status" role="status" data-edit-status>${combined && session.newBook ? `New details go to <span class="${colour(session.newBook)}">${esc(bookName(session.newBook))}</span>.` : 'Changes save as you go.'}</p>
      </div>
      <header class="solid-record-head">
        ${pictureHTML(c)}
        <div class="solid-record-titles">
          <p class="solid-context">${person ? 'editing person' : 'editing organisation'}</p>
          <h2 class="solid-section-title" id="name-${esc(c.id)}" data-edit-name>${esc(c.name)}</h2>
          <p class="contact-edit-picture-actions" data-edit-photo-actions>${photoActions(c)}</p>
        </div>
      </header>
      <div class="contact-edit solid-record" data-contact-editor="${esc(c.id)}">
        ${section('name', person
          ? single(session, 'first', 'first name', first) + single(session, 'last', 'last name', rest.join(' ')) + single(session, 'role', 'role', c.role, { list: 'contact-roles' })
            + single(session, 'organisation', 'organisation', at?.name || '', { list: 'contact-organisations', hint: at ? `Links to ${esc(at.name)}.` : 'Links to its record; a new name adds one.' })
            + single(session, 'pronouns', 'pronouns', c.pronouns, { placeholder: 'such as she/her', list: 'contact-pronouns' })
          : single(session, 'name', 'name', c.name) + single(session, 'kind', 'what kind', c.kind, { placeholder: 'such as workshop or supplier', list: 'contact-kinds' }), { heading: false })}
        ${group(session, 'phones', c.phones || [], 'phone')}
        ${group(session, 'emails', c.emails || [], 'email')}
        ${group(session, 'websites', c.websites || [], 'website')}
        ${section(person ? 'home address' : 'address', single(session, 'street', 'street', c.address?.street) + single(session, 'city', 'city or town', c.address?.city, { list: 'contact-cities' }) + single(session, 'country', 'country', c.address?.country, { list: 'contact-countries' }))}
        ${section('about', (person ? single(session, 'birthday', 'birthday', c.birthday, { placeholder: 'such as 14 May' }) : '') + single(session, 'note', 'note', c.note))}
        ${person ? section('links', single(session, 'webid', 'WebID', c.webid, { type: 'url', placeholder: 'https://…/profile/card#me', hint: 'Their public profile. People with the same WebID show as one contact.' })) : ''}
        ${group(session, 'sameAs', c.sameAs || [], 'same as')}
        ${group(session, 'more', c.more || [], 'more')}
      </div>
      <div data-origins></div>`;
  }

  // What is shown in a contact's place: its editor while editing (where you
  // may change it), otherwise its card.
  function show(article) {
    if (!article?.matches('.contact-card')) return;
    const contact = C.byId[article.id];
    const want = !editing ? 'view' : isLocked(contact) ? 'locked' : 'edit';
    if ((article.dataset.mode || 'view') === want) return;
    article.dataset.mode = want;
    if (want === 'edit') {
      refreshSuggestions(contact);
      P.drawCard(contact, editorHTML(contact));
      return;
    }
    sessions.delete(contact.id);
    P.drawCard(contact);
    // Editing, but this one is read only: its card, saying so.
    if (want === 'locked') article.querySelector('.solid-record-head')?.insertAdjacentHTML('beforebegin', `<p class="solid-status contact-edit-status">${esc(contact.name)} is shared with you to read; it cannot be changed here.</p>`);
  }
  const isLocked = contact => !contact.in.filter(P.shown).some(P.writable);
  const current = () => document.querySelector('.contact-card:target, .contact-card:has(:target)');

  function setEditing(on) {
    editing = on;
    document.body.classList.toggle('contacts-editing', on);
    for (const button of document.querySelectorAll('[data-contacts-editing]')) button.setAttribute('aria-pressed', String(on));
    const empty = document.querySelector('.solid-detail-empty');
    if (empty) empty.textContent = on ? 'Choose a person or organisation to edit.' : 'Choose a person to view their contact details.';
    for (const article of document.querySelectorAll('.contact-card[data-mode]:not([data-mode="view"])')) show(article);
    const open = current();
    show(open);
    if (on) open?.querySelector('input.solid-record-value')?.focus({ preventScroll: true });
    else open?.querySelector('[data-contact-edit]')?.focus({ preventScroll: true });
  }
  document.addEventListener('click', event => {
    const toggle = event.target.closest('[data-contacts-editing], [data-contact-edit]');
    if (toggle && !toggle.disabled) setEditing(!editing);
  });
  addEventListener('hashchange', () => show(current()));

  // Saving as you go: the record from the editor, its row moved to its place.
  function save(editor, { quiet = false } = {}) {
    const session = sessions.get(editor.dataset.contactEditor);
    if (!session) return;
    const { contact } = session;
    const field = name => editor.querySelector(`[name="${name}"]`);
    const value = name => field(name)?.value.trim() ?? '';
    const keep = (old, next) => old && !(P.writable(bookOf(old) || contact.in[0]) && P.shown(bookOf(old) || contact.in[0])) ? old : (next || null);
    const notes = [];
    if (contact.type === 'person') {
      const name = [value('first'), value('last')].filter(Boolean).join(' ');
      if (name) contact.name = name;
      contact.role = value('role');
      contact.pronouns = value('pronouns');
      const orgName = value('organisation');
      let at = orgName && P.organisations().find(each => each.name.toLowerCase() === orgName.toLowerCase());
      if (orgName && !at) {
        at = { id: `org-${Date.now()}`, type: 'organisation', name: orgName, in: [session.newBook] };
        P.insert(at);
        notes.push(`${orgName} added as an organisation.`);
      }
      contact.organisation = at?.id || null;
      contact.birthday = keep(contact.birthday, value('birthday'));
      contact.webid = value('webid') || null;
    } else {
      if (value('name')) contact.name = value('name');
      contact.kind = value('kind');
    }
    contact.note = keep(contact.note, value('note'));
    if (field('street')) {
      const address = { street: value('street'), city: value('city'), country: value('country') };
      contact.address = Object.values(address).some(Boolean) ? address : null;
    }
    for (const name of Object.keys(GROUPS)) contact[name] = collect(session, editor, name);
    const record = C.byId[contact.id];
    const renamed = record.name !== contact.name || record.organisation !== contact.organisation;
    Object.assign(record, structuredClone(contact));
    if (renamed) P.redrawRow(record);
    const article = editor.closest('.contact-card');
    article.querySelector('[data-edit-name]').textContent = contact.name;
    const status = article.querySelector('[data-edit-status]');
    if (!quiet) status.textContent = [`Saved to ${bookName(session.newBook)}.`, ...notes].join(' ');
    refreshSuggestions(contact);
    // The organisation's hint and the way to follow it.
    const org = field('organisation');
    if (org) {
      const target = C.byId[contact.organisation];
      article.querySelector('[data-hint="organisation"]').textContent = target ? `Links to ${target.name}.` : 'Links to its record; a new name adds one.';
      org.parentElement.querySelector('.solid-record-follow')?.remove();
      if (target) org.insertAdjacentHTML('afterend', follow(target));
    }
  }

  // A group's lines as they are now; lines not shown here as they were.
  function collect(session, editor, name) {
    const lines = editor.querySelectorAll(`.solid-record-group[data-group="${name}"] .solid-record-line`);
    const result = [];
    for (const line of lines) {
      if (line.matches('[data-fixed]')) { result.push(session.original[name][line.dataset.index]); continue; }
      const prop = line.querySelector('input.solid-record-prop')?.value.trim();
      const value = line.querySelector('input.solid-record-value').value.trim();
      if (!value) continue;
      const book = line.dataset.book !== session.newBook ? line.dataset.book : null;
      if (name === 'more') {
        if (!prop) continue;
        const before = session.original.more[line.dataset.index];
        const term = before && labelOf(before[0], before[2]) === prop ? before[0] : termOf(prop);
        const id = C.CONTACTS.find(each => each.name.toLowerCase() === value.toLowerCase())?.id;
        result.push([term, id || value, before?.[0] === term ? before[2] : null, book]);
      } else if (KINDS[name]) {
        const kind = prop || 'other';
        result.push(book ? [kind, value, book] : [kind, value]);
      } else {
        result.push(value);
      }
    }
    return [...result, ...session.original[name].filter(item => !P.shown(lineBook(session.contact, name, item)))];
  }

  document.addEventListener('change', event => {
    const editor = event.target.closest('[data-contact-editor]');
    if (!editor) return;
    save(editor);
    // A value under "more" changed: the embed under it follows, if an app
    // can show what it now points at.
    const line = event.target.closest('.solid-record-line[data-group="more"]');
    if (line && event.target.matches('input.solid-record-value')) {
      const text = event.target.value.trim();
      const raw = C.CONTACTS.find(each => each.name.toLowerCase() === text.toLowerCase())?.id || text;
      line.querySelector('.solid-embed-slot')?.remove();
      if (raw) line.insertAdjacentHTML('beforeend', Cards.embedded(raw));
      window.SolidEmbeds?.watch(line);
    }
  });

  // Lines, as in Zett.
  const editorOf = element => element.closest('[data-contact-editor]');
  function addLine(editor, name, after = null) {
    const session = sessions.get(editor.dataset.contactEditor);
    const box = editor.querySelector(`.solid-record-group[data-group="${name}"] .solid-record-lines`);
    const html = lineHTML(session, name, null, null);
    if (after) after.insertAdjacentHTML('afterend', html); else box.insertAdjacentHTML('beforeend', html);
    const line = after ? after.nextElementSibling : box.lastElementChild;
    (line.querySelector('input.solid-record-prop') || line.querySelector('input.solid-record-value')).focus();
    return line;
  }
  function removeLine(line, focusBefore = false) {
    const editor = editorOf(line);
    const all = [...editor.querySelectorAll('[data-line]')];
    const before = all[all.indexOf(line) - 1];
    const next = focusBefore ? before?.querySelector('input.solid-record-value') : line.nextElementSibling?.querySelector('input') || line.closest('.solid-record-group').querySelector('[data-edit-add]');
    line.remove();
    next?.focus();
    save(editor);
  }

  document.addEventListener('click', async event => {
    const editor = event.target.closest('[data-contact-editor]') || event.target.closest('.contact-card')?.querySelector('[data-contact-editor]');
    if (!editor) return;
    const add = event.target.closest('[data-edit-add]');
    if (add) return addLine(editor, add.dataset.editAdd);
    const remove = event.target.closest('[data-edit-remove]');
    if (remove) return removeLine(remove.closest('.solid-record-line'));
    const session = sessions.get(editor.dataset.contactEditor);
    const article = editor.closest('.contact-card');
    const redrawPicture = () => {
      article.querySelector('[data-edit-picture]').outerHTML = pictureHTML(session.contact);
      article.querySelector('[data-edit-photo-actions]').innerHTML = photoActions(session.contact);
      Object.assign(C.byId[session.contact.id], { photo: session.contact.photo });
      P.redrawRow(C.byId[session.contact.id]);
      article.querySelector('[data-edit-photo]').focus();
      article.querySelector('[data-edit-status]').textContent = `Saved to ${bookName(session.newBook)}.`;
    };
    if (event.target.closest('[data-edit-photo]')) {
      const address = await F.pick({ mode: 'open', accept: 'image', acceptLabel: 'an image', title: 'choose a photo', start: 'https://sam.example/Photos/' });
      if (!address) return;
      session.contact.photo = F.find(address)?.preview || session.contact.photo;
      redrawPicture();
    } else if (event.target.closest('[data-edit-photo-remove]')) {
      session.contact.photo = null;
      redrawPicture();
    }
  });

  // Suggestions come first. Once you have typed in a field with a datalist,
  // up, down and Enter belong to the browser's list while it has suggestions
  // that are not exactly what is there already; Alt with up or down always
  // does. Otherwise they move between lines and add lines, as in Zett.
  const typed = new WeakSet();
  document.addEventListener('input', event => { if (event.target.list) typed.add(event.target); });
  document.addEventListener('focusin', event => typed.delete(event.target));
  function suggesting(input) {
    if (!input.list || !typed.has(input)) return false;
    const text = input.value.trim().toLowerCase();
    return [...input.list.options].some(option => {
      const value = option.value.toLowerCase();
      return value !== text && (value.includes(text) || option.label.toLowerCase().includes(text));
    });
  }

  document.addEventListener('keydown', event => {
    const input = event.target;
    const editor = input.closest?.('[data-contact-editor]');
    if (!editor || !input.matches('input') || event.isComposing) return;
    if (input.list && (event.altKey || (['ArrowUp', 'ArrowDown', 'Enter'].includes(event.key) && !event.ctrlKey && !event.metaKey && suggesting(input)))) return;
    const line = input.closest('.solid-record-line');
    const name = line.dataset.group;
    const inProp = input.matches('.solid-record-prop');
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      const link = line.querySelector('.solid-record-follow');
      if (link) { event.preventDefault(); save(editor, { quiet: true }); location.hash = link.hash; }
      return;
    }
    if (event.key === 'Enter' && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      if (inProp) { line.querySelector('input.solid-record-value').focus(); return; }
      save(editor);
      if (GROUPS[name]) { addLine(editor, name, line); return; }
      const all = [...editor.querySelectorAll('[data-line]')];
      all[all.indexOf(line) + 1]?.querySelector('input.solid-record-value').focus();
      return;
    }
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      const all = [...editor.querySelectorAll('[data-line]')];
      const next = all[all.indexOf(line) + (event.key === 'ArrowUp' ? -1 : 1)];
      if (!next) return;
      event.preventDefault();
      const to = (inProp && next.querySelector('input.solid-record-prop')) || next.querySelector('input.solid-record-value');
      to.focus();
      // Email and address fields have no caret position to set.
      if (['text', 'tel', 'search'].includes(to.type)) to.setSelectionRange(to.value.length, to.value.length);
      return;
    }
    if (event.key === 'Backspace' && GROUPS[name] && [...line.querySelectorAll('input')].every(each => !each.value)) {
      event.preventDefault();
      removeLine(line, true);
    }
  });

  // A property under "more" offers its own values.
  document.addEventListener('input', event => {
    const prop = event.target;
    if (!prop.matches?.('[data-group="more"] input.solid-record-prop')) return;
    const name = prop.value.trim();
    const term = PROPERTIES.find(([, label]) => label === name.toLowerCase())?.[0]
      || C.CONTACTS.flatMap(each => each.more || []).find(([each, , label]) => labelOf(each, label) === name)?.[0];
    const value = prop.closest('.solid-record-line').querySelector('input.solid-record-value');
    if (term) {
      if (!document.getElementById(valuesList(term))) suggest(valuesList(term), []);
      value.setAttribute('list', valuesList(term));
    } else {
      value.removeAttribute('list');
    }
    value.setAttribute('aria-label', name || 'Value');
  });

  // Typing an organisation says what it will link to.
  document.addEventListener('input', event => {
    if (event.target.name !== 'organisation' || !editorOf(event.target)) return;
    const name = event.target.value.trim();
    const known = P.organisations().find(each => each.name.toLowerCase() === name.toLowerCase());
    editorOf(event.target).querySelector('[data-hint="organisation"]').textContent = !name ? 'No organisation.' : known ? `Links to ${known.name}.` : `Adds ${name} as a new organisation.`;
  });
  // The lists exist from the start: the new contact form uses them too.
  refreshSuggestions(null);
})();
