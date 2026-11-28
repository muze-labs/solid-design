// Guide only: show one section at a time. The index links, the previous and
// next links at the end of each section, and any link to something inside a
// section switch to that section. The choice is remembered; a script in <head>
// applies it before the first paint.
(() => {
  const root = document.documentElement.classList;
  const toggle = document.getElementById('guide-one');
  const sections = [...document.querySelectorAll('.guide-pattern')];
  const links = [...document.querySelectorAll('.guide-index-link')];
  let current = sections[0];

  // Previous and next links, shown in one-section mode.
  sections.forEach((section, index) => {
    const pager = document.createElement('nav');
    pager.className = 'guide-pager';
    pager.setAttribute('aria-label', 'Previous and next section');
    for (const [other, direction] of [[sections[index - 1], 'previous'], [sections[index + 1], 'next']]) {
      if (!other) continue;
      const link = document.createElement('a');
      link.className = `guide-pager-link guide-pager-${direction}`;
      link.href = `#${other.id}`;
      const label = document.createElement('span');
      label.className = 'guide-pager-label';
      label.textContent = direction;
      // The space keeps label and name apart in the link's accessible name.
      link.append(label, ' ', other.querySelector('h2').textContent.trim());
      pager.append(link);
    }
    section.append(pager);
  });

  const targetOf = hash => {
    const id = decodeURIComponent(hash.slice(1));
    return id ? document.getElementById(id) : null;
  };

  function show(section) {
    if (section) current = section;
    const one = root.contains('guide-one');
    for (const each of sections) each.toggleAttribute('data-current', each === current);
    for (const link of links) {
      if (one && link.hash === `#${current.id}`) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
    // Open the index group that holds the current section; the others close.
    const group = links.find(link => link.hash === `#${current.id}`)?.closest('details');
    if (group && section) group.open = true;
  }

  addEventListener('hashchange', () => {
    const target = targetOf(location.hash);
    const section = target?.closest('.guide-pattern');
    if (!section) return;
    // The browser could not scroll to a target in a hidden section.
    const wasHidden = root.contains('guide-one') && section !== current;
    show(section);
    if (wasHidden) target.scrollIntoView();
  });

  toggle.checked = root.contains('guide-one');
  toggle.addEventListener('change', () => {
    // Stay with the section in view.
    const inView = sections.find(section => section.getBoundingClientRect().bottom > 80) || current;
    root.toggle('guide-one', toggle.checked);
    localStorage.setItem('solid-guide-one', toggle.checked ? 'on' : '');
    show(inView);
    if (toggle.checked) inView.scrollIntoView({ block: 'nearest' });
  });

  show(targetOf(location.hash)?.closest('.guide-pattern'));
})();

// Guide only: buttons open their dialogs with commandfor. Browsers without
// declarative commands (such as Chrome before 135) get the same from here,
// as the example pages do in account.js.
if (!('commandForElement' in HTMLButtonElement.prototype)) {
  document.addEventListener('click', event => {
    const button = event.target.closest('button[commandfor][command="show-modal"]');
    const dialog = button && document.getElementById(button.getAttribute('commandfor'));
    if (dialog && !dialog.open) dialog.showModal();
  });
}
