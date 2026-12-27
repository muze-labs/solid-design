// Example page only: Profile, your public profile (profile-data.js). It shows
// what anyone reading your WebID sees, and edits it in place, as People
// edits a contact: Edit is a toggle, lines read as text until you are on
// them, and changes save as you go.
//
// - Public, and says so: the profile is the document at your WebID. Private
//   notes belong in a private address book in People.
// - Local-first: a change is kept on this device at once and synced to your
//   pod, with the sync states under the name. While a change has not reached
//   the pod, it can be discarded.
// - Kept small on purpose: what Workbench's Profile edits, plus accounts
//   elsewhere and a QR code to share. A CV, skills and languages wait for an
//   app of their own; people you know are chosen from People.
// - Anything else in the document shows under "more" and is kept.
(() => {
  const P = window.SolidProfile;
  const C = window.SolidContacts;
  const main = document.querySelector('[data-profile]');
  const esc = text => String(text ?? '').replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  const icon = name => `<svg class="ds-icon ds-icon-feather solid-command-icon" aria-hidden="true"><use data-solid-href="/assets/feather-icons.svg#${name}"></use></svg>`;
  const bare = address => address.replace(/^https?:\/\//, '').replace(/\/$/, '');
  const TERMS = { 'schema:knowsAbout': 'knows about' };
  const termLabel = term => TERMS[term] || term.split(/[:#/]/).pop().replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();

  let editing = false;
  // The last copy the pod has, to go back to; the sync state of the rest.
  let synced = structuredClone(P);
  let sync = 'synced';
  const online = () => document.body.dataset.connection !== 'offline';

  function picture() {
    return P.photo ? `<img class="solid-record-picture" src="${esc(P.photo)}" alt="">`
      : `<span class="solid-record-picture" data-initials="${esc(C.initials(P.name))}"${C.pictureStyle({ me: true })} aria-hidden="true"></span>`;
  }
  const organisation = () => C.byId[P.organisation];
  const pronouns = () => P.pronouns.filter(Boolean).slice(0, 2).join('/');

  // The sync mark under the name; a change that has not reached the pod can
  // be discarded.
  const MARKS = {
    synced: ['synced', 'check', 'saved to your pod'],
    pending: ['pending solid-sync-busy', 'upload-cloud', 'syncing…'],
    offline: ['offline', 'cloud-off', 'offline · waiting to sync']
  };
  function syncHTML() {
    const [kind, name, text] = MARKS[sync];
    return `<p class="solid-record-aside profile-sync" data-profile-sync><span class="solid-sync solid-sync-${kind}" role="status"><svg class="ds-icon ds-icon-feather solid-sync-icon" aria-hidden="true"><use data-solid-href="/assets/feather-icons.svg#${name}"></use></svg><span class="solid-sync-text">${text}</span></span>${sync === 'offline' ? ' <button type="button" class="solid-button solid-button-quiet profile-discard" data-profile-discard>discard changes</button>' : ''}</p>`;
  }

  function head() {
    const at = organisation();
    return `<header class="solid-record-head">
      ${picture()}
      <div class="solid-record-titles">
        <p class="solid-context">${editing ? 'editing your public profile' : 'your public profile'}</p>
        <h2 class="solid-section-title" data-profile-name>${esc(P.name)}</h2>
        ${P.role || at ? `<p class="solid-record-subtitle">${esc(P.role || '')}${at ? `${P.role ? ' at ' : ''}<a href="contacts.html#${esc(at.id)}">${esc(at.name)}</a>` : ''}</p>` : ''}
        ${pronouns() ? `<p class="solid-record-aside">${esc(pronouns())}</p>` : ''}
        ${syncHTML()}
      </div>
    </header>
    <p class="profile-public">${icon('globe')}<span>${editing
      ? `Anyone can read what you put here. Keep private notes in a private address book in People.`
      : `Public: anyone can read this, at ${esc(bare(P.webid))}.`}</span></p>`;
  }

  // Reading: what others see, rows that act first.
  function view() {
    const rows = [];
    const add = (verb, href, note) => rows.push(`<li><a class="solid-row" href="${esc(href)}"${/^https?:/.test(href) ? ' target="_blank" rel="noopener"' : ''}>${esc(verb)}<span class="solid-row-note">${esc(note)}</span></a></li>`);
    for (const [kind, number] of P.phones) add(`call ${kind}`, `tel:${number.replace(/\s/g, '')}`, number);
    for (const [kind, address] of P.emails) add(`email ${kind}`, `mailto:${address}`, address);
    for (const site of P.websites) add('visit website', site, bare(site));
    for (const [service, name, href] of P.accounts) add(`visit ${service}`, href, name);
    const where = [P.address.street, P.address.city].filter(Boolean).join(', ');
    if (where) add('map', `https://www.openstreetmap.org/search?query=${encodeURIComponent([where, P.address.country].join(', '))}`, where);
    const line = (label, value) => value ? `<div class="solid-property"><dt>${esc(label)}</dt><dd>${value}</dd></div>` : '';
    const section = (title, body) => body ? `<section class="solid-record-group" aria-label="${esc(title)}"><h3 class="solid-record-heading">${esc(title)}</h3>${body}</section>` : '';
    const about = line('nickname', esc(P.nickname)) + line('birthday', esc(P.birthday)) + line('about me', esc(P.note));
    const known = P.knows.map(id => C.byId[id]).filter(Boolean);
    const together = {};
    for (const [term, value] of P.more) (together[term] ||= []).push(value);
    const swatch = colour => `<span class="profile-swatch" style="background:${esc(colour)}"></span>${esc(colourName(colour))}`;
    main.innerHTML = `${head()}
      ${rows.length ? `<ul class="solid-list solid-action-rows">${rows.join('')}</ul>` : ''}
      ${section('about', about && `<dl class="solid-properties">${about}</dl>`)}
      ${section('people you know', known.length && `<ul class="solid-list">${known.map(each => `<li><a class="solid-row" href="contacts.html#${esc(each.id)}">${each.photo ? `<img class="solid-row-picture" src="${esc(each.photo)}" alt="">` : `<span class="solid-row-picture" data-initials="${esc(C.initials(each.name))}"${C.pictureStyle(each)} aria-hidden="true"></span>`}${esc(each.name)}<span class="solid-row-note">${esc(each.role || '')}</span></a></li>`).join('')}</ul>`)}
      ${section('more', Object.keys(together).length && `<dl class="solid-properties">${Object.entries(together).map(([term, values]) => line(termLabel(term), esc(values.join(', ')))).join('')}</dl>`)}
      ${section('colours', `<dl class="solid-properties">${line('background', swatch(P.colours.background))}${line('highlight', swatch(P.colours.highlight))}</dl><p class="solid-caption">Apps that show your profile may use these.</p>`)}`;
  }

  // Editing: an editable record (src/record.css), grouped as the view is.
  const GROUPS = {
    phones: { one: 'phone', add: 'add phone', type: 'tel', kinds: ['mobile', 'work', 'home'] },
    emails: { one: 'email', add: 'add email', type: 'email', kinds: ['work', 'home'] },
    websites: { one: 'website', add: 'add website', type: 'url', prop: 'website' },
    accounts: { one: 'account', add: 'add account', kinds: ['Mastodon', 'GitHub', 'Bluesky', 'Matrix', 'Pixelfed'], placeholder: 'account name' },
    knows: { one: 'person', add: 'add someone', prop: 'knows', list: 'profile-people' },
    more: { one: 'property', add: 'add property', kinds: Object.values(TERMS) }
  };
  const valueOf = (group, item) => group === 'websites' ? item : group === 'knows' ? (C.byId[item]?.name || item) : group === 'more' ? item[1] : item[1];
  const propOf = (group, item) => group === 'more' ? termLabel(item[0]) : GROUPS[group].prop || item[0];
  function lineHTML(group, item) {
    const def = GROUPS[group];
    const prop = item ? propOf(group, item) : def.prop || '';
    const person = group === 'knows' && item && C.byId[item];
    const propField = def.kinds
      ? `<input class="solid-record-prop" value="${esc(prop)}" list="profile-kinds-${group}" aria-label="${group === 'more' ? 'Property' : `Kind of ${def.one}`}" placeholder="${group === 'accounts' ? 'service' : 'kind'}" autocomplete="off">`
      : `<span class="solid-record-prop">${esc(prop)}</span>`;
    return `<div class="solid-record-line" data-line data-group="${group}">
      ${propField}<input class="solid-record-value" type="${def.type || 'text'}" value="${esc(item ? valueOf(group, item) : '')}" aria-label="${esc(def.one)}"${def.list ? ` list="${def.list}"` : ''} placeholder="${esc(def.placeholder || '')}" autocomplete="off">
      ${person ? `<a class="solid-record-follow" href="contacts.html#${esc(person.id)}" title="Open ${esc(person.name)} in People">${icon('arrow-right')}<span class="solid-sr-only">Open ${esc(person.name)} in People</span></a>` : ''}
      <button type="button" class="solid-record-remove" data-profile-remove aria-label="Remove ${esc(def.one)}" title="Remove">${icon('x')}</button>
    </div>`;
  }
  const group = (name, items, title, note = '') => `<section class="solid-record-group" data-group="${name}" aria-label="${esc(title)}">
      <h3 class="solid-record-heading">${esc(title)}</h3>
      <div class="solid-record-lines">${items.map(item => lineHTML(name, item)).join('')}</div>
      <button type="button" class="solid-record-add" data-profile-add="${name}">${icon('plus')}${esc(GROUPS[name].add)}</button>
      ${note ? `<p class="solid-record-note">${note}</p>` : ''}
    </section>`;
  const single = (name, prop, value, { type = 'text', list = '', placeholder = '', hint = '' } = {}) => `<div class="solid-record-line" data-line>
      <label class="solid-record-prop" for="profile-${name}">${esc(prop)}</label>
      <input class="solid-record-value" id="profile-${name}" name="${name}" type="${type}" value="${esc(value)}" placeholder="${esc(placeholder)}" autocomplete="off"${list ? ` list="${list}"` : ''}>
      ${hint ? `<p class="solid-record-note" data-hint="${name}">${hint}</p>` : ''}
    </div>`;
  const section = (title, body, heading = true) => `<section class="solid-record-group" aria-label="${esc(title)}">${heading ? `<h3 class="solid-record-heading">${esc(title)}</h3>` : ''}${body}</section>`;
  const orgHint = () => organisation() ? `Links to ${esc(organisation().name)} in People.` : 'Links to its record in People.';

  // Colours: the style guide's palette first (src/accents.css), then colours
  // from outside it that you chose, then any other colour by the device's
  // own dialog (src/colour-picker.css).
  const PALETTE = [['lime', '#a4c400'], ['green', '#60a917'], ['emerald', '#008a00'], ['teal', '#00aba9'], ['cyan', '#1ba1e2'], ['cobalt', '#0050ef'], ['indigo', '#6a00ff'], ['violet', '#aa00ff'], ['pink', '#f472d0'], ['magenta', '#d80073'], ['crimson', '#a20025'], ['red', '#e51400'], ['orange', '#fa6800'], ['amber', '#f0a30a'], ['yellow', '#e3c800'], ['brown', '#825a2c'], ['olive', '#6d8764'], ['steel', '#647687'], ['mauve', '#76608a'], ['taupe', '#87794e']];
  const colourName = hex => PALETTE.find(([, each]) => each === hex)?.[0] || hex;
  const added = new Set(Object.values(P.colours).filter(hex => !PALETTE.some(([, each]) => each === hex)));
  function colourPicker(name, value) {
    const tile = (label, hex, extra = '') => `<label class="solid-colour${extra}" style="--solid-colour: ${esc(hex)}" title="${esc(label)}"><input type="radio" name="${name}" value="${esc(hex)}" aria-label="${esc(label)}"${hex === value ? ' checked' : ''}></label>`;
    return `<fieldset class="solid-colour-picker profile-colours">
      <legend class="solid-record-prop">${esc(name)}</legend>
      <div class="solid-colours">
        ${PALETTE.map(([label, hex]) => tile(label, hex)).join('')}
        ${[...added].map(hex => tile(hex, hex, ' solid-colour-added')).join('')}
        <label class="solid-colour solid-colour-other" title="Other colour…"><input type="color" aria-label="Other ${esc(name)} colour…">${icon('plus')}</label>
      </div>
    </fieldset>`;
  }

  function edit() {
    main.innerHTML = `${head()}
      <div class="solid-record profile-record" data-profile-editor>
        ${section('name', single('name', 'name', P.name) + single('nickname', 'nickname', P.nickname)
          + single('subject', 'pronoun', P.pronouns[0], { placeholder: 'such as they', list: 'profile-subject' })
          + single('object', 'object', P.pronouns[1], { placeholder: 'such as them', list: 'profile-object' })
          + single('possessive', 'possessive', P.pronouns[2], { placeholder: 'such as their', list: 'profile-possessive' }), false)}
        ${section('work', single('role', 'role', P.role) + single('organisation', 'organisation', organisation()?.name || '', { list: 'profile-organisations', hint: orgHint() }))}
        ${group('phones', P.phones, 'phone')}
        ${group('emails', P.emails, 'email')}
        ${group('websites', P.websites, 'website')}
        ${group('accounts', P.accounts, 'accounts elsewhere')}
        ${section('address', single('street', 'street', P.address.street) + single('city', 'city or town', P.address.city) + single('country', 'country', P.address.country))}
        ${section('about', single('birthday', 'birthday', P.birthday, { placeholder: 'such as 14 May' }) + single('note', 'about me', P.note))}
        ${group('knows', P.knows, 'people you know', 'Others can see who you list here. Choose people from your address books.')}
        ${group('more', P.more, 'more')}
        ${section('colours', colourPicker('background', P.colours.background) + colourPicker('highlight', P.colours.highlight) + '<p class="solid-record-note">Apps that show your profile may use these, such as for your initials.</p>')}
      </div>
      <datalist id="profile-people">${C.CONTACTS.filter(each => each.type === 'person' && !each.me).map(each => `<option value="${esc(each.name)}"></option>`).join('')}</datalist>
      <datalist id="profile-organisations">${C.CONTACTS.filter(each => each.type === 'organisation').map(each => `<option value="${esc(each.name)}"></option>`).join('')}</datalist>
      <datalist id="profile-subject"><option value="they"></option><option value="she"></option><option value="he"></option></datalist>
      <datalist id="profile-object"><option value="them"></option><option value="her"></option><option value="him"></option></datalist>
      <datalist id="profile-possessive"><option value="their"></option><option value="her"></option><option value="his"></option></datalist>
      ${Object.entries(GROUPS).filter(([, def]) => def.kinds).map(([name, def]) => `<datalist id="profile-kinds-${name}">${def.kinds.map(kind => `<option value="${esc(kind)}"></option>`).join('')}</datalist>`).join('')}`;
  }

  function render() {
    if (editing) edit(); else view();
    SolidWorkbenchDesign.init(main);
    for (const button of document.querySelectorAll('[data-profile-editing]')) button.setAttribute('aria-pressed', String(editing));
  }

  // Saving as you go: the profile from the editor, then sync.
  function save() {
    const editor = main.querySelector('[data-profile-editor]');
    const value = name => editor.querySelector(`[name="${name}"]`).value.trim();
    P.name = value('name') || P.name;
    P.nickname = value('nickname');
    P.pronouns = [value('subject'), value('object'), value('possessive')];
    P.role = value('role');
    const orgName = value('organisation').toLowerCase();
    P.organisation = C.CONTACTS.find(each => each.type === 'organisation' && each.name.toLowerCase() === orgName)?.id || (orgName ? P.organisation : null);
    P.address = { street: value('street'), city: value('city'), country: value('country') };
    P.birthday = value('birthday');
    P.note = value('note');
    const colour = name => editor.querySelector(`input[name="${name}"]:checked`)?.value || P.colours[name];
    P.colours = { background: colour('background'), highlight: colour('highlight') };
    for (const each of Object.values(P.colours)) if (!PALETTE.some(([, hex]) => hex === each)) added.add(each);
    const lines = name => [...editor.querySelectorAll(`[data-group="${name}"] [data-line]`)].map(line => [line.querySelector('input.solid-record-prop')?.value.trim() || '', line.querySelector('input.solid-record-value').value.trim()]).filter(([, text]) => text);
    P.phones = lines('phones').map(([kind, text]) => [kind || 'other', text]);
    P.emails = lines('emails').map(([kind, text]) => [kind || 'other', text]);
    P.websites = lines('websites').map(([, text]) => text);
    P.accounts = lines('accounts').map(([service, text]) => [service || 'account', text, P.accounts.find(([, name]) => name === text)?.[2] || '#']);
    P.knows = lines('knows').map(([, text]) => C.CONTACTS.find(each => each.name.toLowerCase() === text.toLowerCase())?.id || text);
    P.more = lines('more').map(([label, text]) => [Object.entries(TERMS).find(([, each]) => each === label)?.[0] || `ex:${label.replace(/\s+(\w)/g, (_, c) => c.toUpperCase())}`, text]);
    editor.closest('main').querySelector('[data-profile-name]').textContent = P.name;
    // The picture shows the name's initials in the chosen colours.
    const head = main.querySelector('.solid-record-head > .solid-record-picture');
    if (head && !P.photo) head.outerHTML = picture();
    const hint = editor.querySelector('[data-hint="organisation"]');
    if (hint) hint.textContent = orgHint();
    send();
  }
  // Syncing: here a moment's work, or waiting while offline.
  let timer = 0;
  function send() {
    clearTimeout(timer);
    sync = online() ? 'pending' : 'offline';
    showSync();
    if (sync === 'pending') timer = setTimeout(() => { synced = structuredClone(P); sync = 'synced'; showSync(); }, 1200);
  }
  function showSync() {
    const mark = main.querySelector('[data-profile-sync]');
    if (mark) mark.outerHTML = syncHTML();
  }
  new MutationObserver(() => { if (online() && sync === 'offline') send(); })
    .observe(document.body, { attributes: true, attributeFilter: ['data-connection'] });

  main.addEventListener('change', event => { if (event.target.closest('[data-profile-editor]')) save(); });
  // Lines, as in People: Enter in a value adds a line in a group, Enter in a
  // property moves to its value, up and down move between lines.
  main.addEventListener('keydown', event => {
    const input = event.target;
    if (!input.matches?.('[data-profile-editor] input:not([type="radio"], [type="color"])') || event.isComposing || event.altKey) return;
    const line = input.closest('[data-line]');
    const all = [...main.querySelectorAll('[data-line]')];
    if (event.key === 'Enter') {
      event.preventDefault();
      if (input.matches('.solid-record-prop')) return line.querySelector('input.solid-record-value').focus();
      save();
      const name = line.dataset.group;
      if (name) return addLine(name, line);
      all[all.indexOf(line) + 1]?.querySelector('input.solid-record-value')?.focus();
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      const next = all[all.indexOf(line) + (event.key === 'ArrowUp' ? -1 : 1)];
      if (!next || input.type === 'color') return;
      event.preventDefault();
      ((input.matches('.solid-record-prop') && next.querySelector('input.solid-record-prop')) || next.querySelector('input.solid-record-value')).focus();
    }
  });
  function addLine(name, after = null) {
    const box = main.querySelector(`[data-group="${name}"] .solid-record-lines`);
    if (after) after.insertAdjacentHTML('afterend', lineHTML(name, null)); else box.insertAdjacentHTML('beforeend', lineHTML(name, null));
    const line = after ? after.nextElementSibling : box.lastElementChild;
    (line.querySelector('input.solid-record-prop') || line.querySelector('input.solid-record-value')).focus();
  }

  document.addEventListener('click', async event => {
    if (event.target.closest('[data-profile-editing]')) {
      editing = !editing;
      render();
      main.querySelector(editing ? 'input.solid-record-value' : '.solid-section-title')?.focus?.();
      return;
    }
    const add = event.target.closest('[data-profile-add]');
    if (add) return addLine(add.dataset.profileAdd);
    const remove = event.target.closest('[data-profile-remove]');
    if (remove) {
      const line = remove.closest('[data-line]');
      const next = line.nextElementSibling?.querySelector('input') || line.closest('.solid-record-group').querySelector('[data-profile-add]');
      line.remove();
      next.focus();
      save();
      return;
    }
    // Going back to what the pod has: the changes kept here are dropped.
    if (event.target.closest('[data-profile-discard]')) {
      clearTimeout(timer);
      Object.assign(P, structuredClone(synced));
      sync = 'synced';
      render();
      SolidWorkbenchDesign.notify('Your profile is as your pod has it.', { title: 'Changes discarded' });
      return;
    }
    if (event.target.closest('[data-profile-copy]')) {
      try {
        await navigator.clipboard.writeText(P.webid);
        SolidWorkbenchDesign.notify(P.webid, { title: 'Address copied' });
      } catch {
        SolidWorkbenchDesign.notify(P.webid, { title: 'Copy this address' });
      }
    }
  });

  document.querySelector('[data-share-webid]').textContent = P.webid;
  render();
})();
