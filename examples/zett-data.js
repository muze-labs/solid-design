// Example pages only: the linked data Zett shows, over the pretend pods of
// files-data.js. A real Zett reads and writes the Turtle in each resource;
// here each resource is a list of subjects with their properties, kept in
// memory, so edits last until the page reloads.
//
// A Zett collection is itself a resource in your pod: a list of links to the
// resources it brings together. Zett shows their subjects as one list.
(() => {
  // Terms, with the names people read. The prefixed term stays as a hint.
  const TERMS = {
    'vcard:fn': 'name', 'vcard:role': 'role', 'vcard:organization-name': 'organisation',
    'vcard:hasEmail': 'email', 'vcard:hasTelephone': 'phone', 'vcard:hasMember': 'member', 'vcard:note': 'note',
    'schema:name': 'name', 'schema:startDate': 'starts', 'schema:location': 'place',
    'schema:organizer': 'organiser', 'schema:attendee': 'guest', 'schema:description': 'description',
    'dct:title': 'title', 'rdfs:label': 'label', 'rdfs:comment': 'comment', 'foaf:knows': 'knows'
  };
  const TYPES = {
    'vcard:Individual': { label: 'person', plural: 'people', terms: ['vcard:fn', 'vcard:role', 'vcard:organization-name', 'vcard:hasEmail', 'vcard:hasTelephone', 'vcard:note'] },
    'vcard:Organization': { label: 'organisation', plural: 'organisations', terms: ['vcard:fn', 'vcard:hasEmail', 'vcard:hasTelephone', 'vcard:note'] },
    'vcard:Group': { label: 'group', plural: 'groups', terms: ['vcard:fn', 'vcard:hasMember', 'vcard:note'] },
    'schema:Event': { label: 'event', plural: 'events', terms: ['schema:name', 'schema:startDate', 'schema:location', 'schema:organizer', 'schema:attendee', 'schema:description'] }
  };
  // The properties that name a subject, in order of preference.
  const NAMES = ['vcard:fn', 'schema:name', 'dct:title', 'rdfs:label'];
  // The property shown under a subject's name in the list.
  const NOTES = ['vcard:role', 'schema:startDate', 'vcard:organization-name', 'vcard:note'];

  const STUDIO = 'https://studio.example/Contacts/studio.ttl';
  const WERKPLAATS = 'https://studio.example/Contacts/werkplaats.ttl';
  const OPENING = 'https://studio.example/Projects/Werkplaats%20West/Opening.ttl';
  const AGENDA = 'https://atelier-zuid.example/Team/agenda.ttl';
  const FAMILY = 'https://sam.example/Contacts/family.ttl';
  const GROUPS = 'https://sam.example/Contacts/groups.ttl';
  const person = (id, name, role, org, email) => ({ id, type: 'vcard:Individual', props: [['vcard:fn', name], ['vcard:role', role], ['vcard:organization-name', org], ...(email ? [['vcard:hasEmail', `mailto:${email}`]] : [])] });
  const event = (id, name, start, place, more = []) => ({ id, type: 'schema:Event', props: [['schema:name', name], ['schema:startDate', start], ['schema:location', place], ...more] });

  // Each resource: its subjects, by their full address.
  const RESOURCES = {};
  const add = (resource, subjects) => { RESOURCES[resource] = subjects.map(subject => ({ ...subject, id: resource + subject.id })); };
  add(STUDIO, [
    person('#ada', 'Ada de Vries', 'Designer', 'Studio Noord', 'ada@studio.example'),
    person('#bea', 'Bea van Dijk', 'Editor', 'Studio Noord'),
    person('#dewi', 'Dewi Prins', 'Translator', 'Studio Noord'),
    person('#julia', 'Julia Hendriks', 'Copywriter', 'Atelier Zuid', 'julia@atelier-zuid.example'),
    person('#mila', 'Mila Bos', 'Researcher', 'Studio Noord'),
    person('#sara', 'Sara Meijer', 'Strategist', 'Studio Noord'),
    person('#vince', 'Vince Kok', 'Animator', 'Studio Noord')
  ]);
  add(WERKPLAATS, [
    { id: '#print-lab', type: 'vcard:Organization', props: [['vcard:fn', '3D Print Lab'], ['vcard:note', 'Supplier of filament and printer parts'], ['vcard:hasEmail', 'mailto:orders@printlab.example']] },
    person('#amir', 'Amir Bakker', 'Developer', 'Werkplaats West'),
    person('#bram', 'Bram Visser', 'Photographer', 'Werkplaats West', 'bram@werkplaats.example'),
    person('#jesse', 'Jesse de Boer', 'Sound designer', 'Werkplaats West'),
    person('#mo', 'Mo Yilmaz', 'Engineer', 'Werkplaats West'),
    person('#vera', 'Vera de Wit', 'Project lead', 'Werkplaats West')
  ]);
  add(OPENING, [
    person('#kim', 'Kim Laan', 'Speaker', 'Design Week'),
    person('#noor', 'Noor El Amrani', 'Organiser', 'Design Week'),
    event('#welcome', 'Welcome in the main hall', '14 March 10:00', 'Werkplaats West, main hall', [['schema:organizer', `${STUDIO}#ada`], ['schema:attendee', `${OPENING}#kim`], ['schema:attendee', `${OPENING}#noor`]]),
    event('#tours', 'Tours of the workshops', '14 March 10:30', 'Werkplaats West', [['schema:organizer', `${WERKPLAATS}#bram`], ['schema:description', 'Groups of eight, every half hour. Safety glasses provided.']]),
    event('#drinks', 'Drinks on the roof', '14 March 16:00', 'Werkplaats West, roof', [['schema:organizer', `${STUDIO}#ada`]])
  ]);
  add(AGENDA, [
    event('#monday', 'Workshop day', 'Monday', 'Atelier Zuid'),
    event('#wednesday', 'Client visits', 'Wednesday', 'Atelier Zuid'),
    event('#friday', 'Show and tell', 'Friday 16:00', 'Atelier Zuid', [['schema:organizer', `${STUDIO}#julia`]])
  ]);
  add(FAMILY, [
    person('#lotte', 'Lotte Jansen', 'Sister', 'Utrecht'),
    person('#tom', 'Tom Jansen', 'Father', 'Utrecht'),
    person('#vera', 'Vera de Wit', 'Friend of the family', 'Utrecht')
  ]);
  add(GROUPS, [
    { id: '#family', type: 'vcard:Group', props: [['vcard:fn', 'Family'], ['vcard:hasMember', `${FAMILY}#lotte`], ['vcard:hasMember', `${FAMILY}#tom`]] },
    { id: '#neighbours', type: 'vcard:Group', props: [['vcard:fn', 'Neighbours'], ['vcard:note', 'For the street party']] }
  ]);

  // Zett collections, kept as resources in the personal pod.
  const COLLECTIONS = {
    opening: { label: 'opening', address: 'https://sam.example/zett/opening.ttl', resources: [OPENING, STUDIO, WERKPLAATS, AGENDA] },
    family: { label: 'family', address: 'https://sam.example/zett/family.ttl', resources: [FAMILY, GROUPS] }
  };

  const valueOf = (subject, term) => subject.props.find(([each]) => each === term)?.[1];
  const nameOf = subject => NAMES.map(term => valueOf(subject, term)).find(Boolean) || subject.id.split('#').pop();
  const noteOf = subject => NOTES.map(term => valueOf(subject, term)).find(Boolean) || '';
  const termLabel = term => TERMS[term] || term.split(/[:#/]/).pop();
  const typeOf = subject => TYPES[subject.type] || { label: subject.type, plural: subject.type };
  const isLink = value => /^(https?|mailto|tel):/.test(value);
  const fileName = resource => decodeURIComponent(resource.split('/').pop());
  // Finds a subject anywhere, and the resource that holds it.
  function find(id) {
    for (const [resource, subjects] of Object.entries(RESOURCES)) {
      const subject = subjects.find(each => each.id === id);
      if (subject) return { resource, subject };
    }
    return null;
  }

  // A resource without Zett data of its own (a linked data file in Files)
  // gets its subjects from what the file holds.
  function subjectsOf(resource) {
    if (!RESOURCES[resource]) {
      const node = window.SolidFiles?.find(resource);
      const facts = node?.facts || {};
      RESOURCES[resource] = [
        ...(facts.people || []).map((name, i) => ({ id: `${resource}#p${i + 1}`, type: 'vcard:Individual', props: [['vcard:fn', name]] })),
        ...(facts.groups || []).map(name => ({ id: `${resource}#${name.toLowerCase()}`, type: 'vcard:Group', props: [['vcard:fn', name]] })),
        ...(facts.events || []).map((name, i) => ({ id: `${resource}#e${i + 1}`, type: 'schema:Event', props: [['schema:name', name]] }))
      ];
    }
    return RESOURCES[resource];
  }

  window.SolidZett = { TERMS, TYPES, RESOURCES, COLLECTIONS, valueOf, nameOf, noteOf, termLabel, typeOf, isLink, fileName, find, subjectsOf };
})();
