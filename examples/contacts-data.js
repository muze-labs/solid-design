// Example pages only: the people and organisations in the pretend address
// books of the People example. A real app reads them from the address book
// files (vCard in Turtle); here each is a plain record.
//
// - A person links to the organisation they work for (vcard:organization,
//   an organisation record), not just its name, so other apps, such as
//   project management, can follow the link.
// - Records in several address books are one contact when they share a URI
//   or a WebID, or link with owl:sameAs. Each value remembers which address
//   book it comes from (in), so a combined card can say so.
// - Anything else a record holds shows on its card as it is: linked data,
//   with the term's name.
(() => {
  const STUDIO = 'https://studio.example/Contacts/studio.ttl';
  const CLIENTS = 'https://studio.example/Contacts/clients.ttl';
  const WERKPLAATS = 'https://studio.example/Contacts/werkplaats.ttl';
  const ATELIER = 'https://atelier-zuid.example/Team/contacts.ttl';
  const FAMILY = 'https://sam.example/Contacts/family.ttl';
  const CONFERENCE = 'https://events.example/design-week/attendees.ttl';
  const FILES = { studio: STUDIO, clients: CLIENTS, werkplaats: WERKPLAATS, atelier: ATELIER, family: FAMILY, conference: CONFERENCE };

  // Organisations.
  const org = (id, name, kind, books, more = {}) => ({ id, type: 'organisation', name, kind, in: books, ...more });
  // People: their organisation is a link to its record.
  const person = (id, name, role, organisation, books, more = {}) => ({ id, type: 'person', name, role, organisation, in: books, ...more });

  const CONTACTS = [
    org('studio-noord', 'Studio Noord', 'design studio', ['studio'], {
      emails: [['general', 'hello@studio.example']], phones: [['office', '+31 30 234 5678']], websites: ['https://studio.example/'],
      address: { street: 'Oudegracht 112', city: 'Utrecht', country: 'Netherlands' }
    }),
    org('werkplaats-west', 'Werkplaats West', 'workshop', ['werkplaats'], {
      phones: [['office', '+31 20 345 6789']], websites: ['https://werkplaats.example/'],
      address: { street: 'Houthavenkade 8', city: 'Amsterdam', country: 'Netherlands' },
      more: [['schema:foundingDate', '2019'], ['ex:chamberOfCommerce', '81234567', 'chamber of commerce number']]
    }),
    org('atelier-zuid', 'Atelier Zuid', 'architecture studio', ['atelier'], {
      emails: [['general', 'studio@atelier-zuid.example']], websites: ['https://atelier-zuid.example/'],
      address: { street: 'Stationsweg 3', city: 'Maastricht', country: 'Netherlands' }
    }),
    org('design-week', 'Design Week', 'event', ['conference'], { websites: ['https://events.example/design-week/'] }),
    org('print-lab', '3D Print Lab', 'supplier', ['werkplaats'], {
      emails: [['orders', 'orders@printlab.example']], note: 'Supplier of filament and printer parts.',
      more: [['schema:supplier', 'werkplaats-west', 'supplies']]
    }),

    person('ada', 'Ada de Vries', 'Designer', 'studio-noord', ['studio', 'atelier'], {
      combine: 'uri', photo: 'images/people/ada.svg', pronouns: 'she/her', birthday: '14 May',
      emails: [['work', 'ada@studio.example']], phones: [['mobile', '+31 6 2143 8790', 'atelier']], websites: ['https://ada.example/'],
      more: [['foaf:knows', 'bram'], ['schema:memberOf', 'https://studio.example/Projects/Werkplaats%20West/Opening.ttl#welcome', 'organiser of'], ['schema:knowsLanguage', 'Dutch'], ['schema:knowsLanguage', 'English'], ['schema:knowsLanguage', 'Italian']]
    }),
    person('amir', 'Amir Bakker', 'Developer', 'werkplaats-west', ['werkplaats'], { emails: [['work', 'amir@werkplaats.example']] }),
    person('anouk', 'Anouk Smit', 'Producer', 'atelier-zuid', ['atelier'], { phones: [['work', '+31 43 456 7890']] }),
    person('bea', 'Bea van Dijk', 'Editor', 'studio-noord', ['studio'], { emails: [['work', 'bea@studio.example']] }),
    person('bram', 'Bram Visser', 'Photographer', 'werkplaats-west', ['werkplaats'], {
      photo: 'images/people/bram.svg', emails: [['work', 'bram@werkplaats.example']], phones: [['mobile', '+31 6 5566 7788']],
      websites: ['https://bramvisser.example/'],
      more: [['schema:workExample', 'https://sam.example/Photos/Utrecht.jpg', 'work'], ['ex:organiserOf', 'https://studio.example/Projects/Werkplaats%20West/Opening.ttl#tours', 'organiser of']]
    }),
    person('daan', 'Daan Mulder', 'Architect', 'atelier-zuid', ['atelier']),
    person('dewi', 'Dewi Prins', 'Translator', 'studio-noord', ['studio'], { pronouns: 'they/them', emails: [['work', 'dewi@studio.example']] }),
    person('jesse', 'Jesse de Boer', 'Sound designer', 'werkplaats-west', ['werkplaats']),
    person('julia', 'Julia Hendriks', 'Copywriter', 'atelier-zuid', ['studio', 'atelier'], {
      combine: 'webid', webid: 'https://julia.example/profile/card#me', photo: 'images/people/julia.svg',
      emails: [['work', 'julia@atelier-zuid.example'], ['home', 'julia@hendriks.example', 'studio']], phones: [['work', '+31 43 456 7891']],
      more: [['ex:keeps', 'https://atelier-zuid.example/Team/agenda.ttl', 'keeps the agenda']]
    }),
    person('kim', 'Kim Laan', 'Speaker', 'design-week', ['conference'], { more: [['ex:attends', 'https://studio.example/Projects/Werkplaats%20West/Opening.ttl#welcome', 'attends']] }),
    person('lotte', 'Lotte Jansen', 'Sister', null, ['family'], {
      photo: 'images/people/lotte.svg', phones: [['mobile', '+31 6 1122 3344']], birthday: '2 February',
      address: { street: 'Lange Nieuwstraat 40', city: 'Utrecht', country: 'Netherlands' }
    }),
    person('mila', 'Mila Bos', 'Researcher', 'studio-noord', ['studio']),
    person('mo', 'Mo Yilmaz', 'Engineer', 'werkplaats-west', ['werkplaats'], {
      photo: 'images/people/mo.svg', phones: [['mobile', '+31 6 9988 7766']],
      sameAs: ['https://studio.example/Projects/Werkplaats%20West/Suppliers.ttl#p4'],
      more: [['ex:worksOn', 'https://studio.example/Projects/Werkplaats%20West/Floor%20plan.svg', 'works on']]
    }),
    person('noor', 'Noor El Amrani', 'Organiser', 'design-week', ['conference'], { emails: [['work', 'noor@events.example']] }),
    person('sam', 'Sam Jansen', 'Illustrator', 'atelier-zuid', ['atelier'], { webid: 'https://sam.example/profile/card#me', me: true }),
    person('sara', 'Sara Meijer', 'Strategist', 'studio-noord', ['studio']),
    person('tom', 'Tom Jansen', 'Father', null, ['family'], { address: { city: 'Utrecht', country: 'Netherlands' } }),
    person('vera', 'Vera de Wit', 'Project lead', 'werkplaats-west', ['werkplaats', 'family'], {
      combine: 'webid', webid: 'https://vera.example/#me', colours: { background: '#1e3a5f', highlight: '#fde68a' },
      emails: [['work', 'vera@werkplaats.example'], ['home', 'vera@dewit.example', 'family']],
      birthday: ['30 August', 'family'], note: ['Friend of the family.', 'family'],
      more: [['ex:leads', 'https://studio.example/Projects/Werkplaats%20West/', 'leads'], ['schema:author', 'https://studio.example/Documents/Annual%20report.pdf', 'wrote']]
    }),
    person('vince', 'Vince Kok', 'Animator', 'studio-noord', ['studio', 'conference'], {
      combine: 'webid', webid: 'https://vince.example/profile#me', colours: { background: '#d9f99d', highlight: '#d9f99d' }, emails: [['work', 'vince@studio.example']],
      more: [['schema:performerIn', 'Design Week', 'performs at', 'conference']]
    })
  ];

  const byId = Object.fromEntries(CONTACTS.map(contact => [contact.id, contact]));
  const initials = name => name.split(/\s+/).filter(word => /^[A-Z0-9]/.test(word)).slice(0, 2).map(word => word[0]).join('') || name[0].toUpperCase();
  const peopleAt = id => CONTACTS.filter(contact => contact.organisation === id);
  // The address a record has in a book: the book's file and its fragment.
  const uriOf = (contact, book) => `${FILES[book]}#${contact.id}`;

  // The colours someone chose in their public profile, for their initials;
  // yours come from your own profile (profile-data.js). Where the text would
  // be hard to read on their background, dark or light text is used instead.
  const luminance = hex => {
    const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(c => c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
  function pictureStyle(contact) {
    const colours = contact.me && window.SolidProfile ? window.SolidProfile.colours : contact.colours;
    if (!/^#[0-9a-f]{6}$/i.test(colours?.background || '')) return '';
    const text = /^#[0-9a-f]{6}$/i.test(colours.highlight || '') && contrast(colours.background, colours.highlight) >= 4.5 ? colours.highlight
      : contrast(colours.background, '#000000') >= contrast(colours.background, '#ffffff') ? '#000000' : '#ffffff';
    return ` style="--solid-picture-background: ${colours.background}; --solid-picture-text: ${text}"`;
  }

  window.SolidContacts = { CONTACTS, FILES, byId, initials, peopleAt, uriOf, pictureStyle };
})();
