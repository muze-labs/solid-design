// Guide only: show one section at a time. The index links, and any link to
// something inside a section, switch to that section. The choice is
// remembered; a script in <head> applies it before the first paint.
(() => {
  const root = document.documentElement.classList;
  const toggle = document.getElementById('guide-one');
  const sections = [...document.querySelectorAll('.guide-pattern')];
  const links = [...document.querySelectorAll('.guide-index-link')];
  let current = sections[0];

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
