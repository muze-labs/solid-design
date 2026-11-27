// Fragment links own navigation. This enhancement adds selection and focus.
export function enhanceListDetail(layout) {
  const doc = layout.ownerDocument;
  const win = doc.defaultView;
  const master = layout.querySelector('.solid-master');

  function select(event) {
    // Rapid Back/Forward can queue several changes before the browser paints.
    if (event && event.newURL !== win.location.href) return;
    const target = layout.querySelector('.solid-detail:target');
    const links = master?.querySelectorAll('.solid-row[href]') || [];
    let previous;
    for (const link of links) {
      if (target && link.hash === '#' + target.id) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
      if (link.href === event?.oldURL) previous = link;
    }
    if (target) {
      target.focus({ preventScroll: true });
    } else if (previous) {
      const destination = doc.querySelector(':target');
      if (!destination || master.contains(destination)) previous.focus();
    }
  }

  win.addEventListener('hashchange', select);
  select();
}
