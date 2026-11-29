// Example pages only: your public profile, the document at your WebID, as
// Profile edits it and People shows it on your own card. A real app reads it
// from the profile document (vCard, FOAF and Solid terms in Turtle).
//
// - Pronouns are stored as three words (subject, object, possessive), shown
//   together.
// - Accounts elsewhere are foaf:account, each with its service.
// - People you know (foaf:knows) link to their WebIDs; People shows them by
//   name where an address book has them.
// - Anything else the document holds stays as it is (more), with the
//   term's name, so replacing the app loses nothing.
(() => {
  window.SolidProfile = {
    webid: 'https://sam.example/profile/card#me',
    name: 'Sam Jansen',
    nickname: 'Sam',
    photo: null,
    pronouns: ['they', 'them', 'their'],
    role: 'Illustrator',
    organisation: 'atelier-zuid',
    emails: [['work', 'sam@atelier-zuid.example']],
    phones: [['mobile', '+31 6 4455 6677']],
    websites: ['https://sam.example/'],
    address: { street: '', city: 'Utrecht', country: 'Netherlands' },
    birthday: '3 June',
    note: 'I draw maps, signs and small books.',
    accounts: [
      ['Mastodon', '@sam@illustration.example', 'https://illustration.example/@sam'],
      ['GitHub', 'samjansen', 'https://github.example/samjansen']
    ],
    knows: ['ada', 'julia', 'lotte'],
    colours: { background: '#f4efe6', highlight: '#9a3412' },
    more: [['schema:knowsAbout', 'wayfinding'], ['schema:knowsAbout', 'risograph printing']]
  };
})();
