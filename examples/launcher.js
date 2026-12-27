// Example only: previous and next screen buttons for the Launcher example,
// [data-launcher-step="-1"] and "1" with aria-controls naming the .launcher.
// They scroll smoothly by one screen (a jump with reduced motion) and follow
// the reading direction. At an end, floating buttons (.launcher-step) are
// hidden, handing focus to the other one; buttons elsewhere, such as in a
// toolbar, are disabled. Swiping and scrolling work without them.
function enhanceLauncher(home) {
  const doc = home.ownerDocument;
  const win = doc.defaultView;
  const buttons = home.id ? [...doc.querySelectorAll(`[data-launcher-step][aria-controls~="${CSS.escape(home.id)}"]`)] : [];
  if (!buttons.length) return;

  const reduceMotion = win.matchMedia('(prefers-reduced-motion: reduce)');
  const rtl = () => getComputedStyle(home).direction === 'rtl';
  const step = () => {
    const screen = home.querySelector(':scope > .launcher-screen:not([hidden])');
    const gap = parseFloat(getComputedStyle(home).columnGap) || 0;
    return screen ? screen.getBoundingClientRect().width + gap : home.clientWidth;
  };
  // At an end when the first or last screen lines up with the edge that
  // screens snap to (the scroll padding), in either reading direction.
  function update() {
    const screens = home.querySelectorAll(':scope > .launcher-screen:not([hidden])');
    if (!screens.length) return;
    const style = getComputedStyle(home);
    const frame = home.getBoundingClientRect();
    const left = frame.left + (parseFloat(style.scrollPaddingLeft) || 0) - 1;
    const right = frame.right - (parseFloat(style.scrollPaddingRight) || 0) + 1;
    const first = screens[0].getBoundingClientRect();
    const last = screens[screens.length - 1].getBoundingClientRect();
    const atStart = rtl() ? first.right <= right : first.left >= left;
    const atEnd = rtl() ? last.left >= left : last.right <= right;
    for (const button of buttons) {
      const off = Number(button.dataset.launcherStep) < 0 ? atStart : atEnd;
      if (!button.matches('.launcher-step')) {
        button.disabled = off;
        continue;
      }
      if (off && button === doc.activeElement) {
        buttons.find(other => other !== button && other.matches('.launcher-step') && !other.hidden)?.focus();
      }
      button.hidden = off;
    }
  }
  for (const button of buttons) {
    button.addEventListener('click', () => {
      home.scrollBy({
        left: Number(button.dataset.launcherStep) * step() * (rtl() ? -1 : 1),
        behavior: reduceMotion.matches ? 'instant' : 'smooth'
      });
    });
  }
  home.addEventListener('scroll', update, { passive: true });
  new win.ResizeObserver(update).observe(home);
  update();
}

document.querySelectorAll('.launcher').forEach(enhanceLauncher);

// The background preference: the waves image or none. Updated live from
// Preferences (in the embedded dialog or another tab) via localStorage.
(() => {
  const body = document.body.classList;
  const showBackground = value => body.toggle('launcher-image', value !== 'none');
  const saved = localStorage.getItem('launcher-background');
  if (saved === 'none' || saved === 'waves') showBackground(saved);
  addEventListener('storage', event => {
    if (event.key === 'launcher-background') showBackground(event.newValue || 'waves');
  });

  // Load the embedded Preferences app when the wide preferences dialog opens.
  const dialog = document.getElementById('preferences-dialog');
  const view = document.getElementById('launcher-preferences-view');
  const frame = view?.querySelector('iframe');
  function loadPrefs() {
    if (!frame || frame.getAttribute('src')) return;
    view.dataset.solidView = 'loading';
    frame.setAttribute('src', 'preferences.html?embedded');
  }
  dialog?.addEventListener('toggle', event => { if (event.newState === 'open') loadPrefs(); });
  for (const opener of document.querySelectorAll('[commandfor="preferences-dialog"]')) {
    opener.addEventListener('click', loadPrefs);
  }
})();

// The workspace: its name titles the page, and only its screens show. The
// corner menu switches it (account.js); the launcher starts again at its first
// screen.
(() => {
  const home = document.getElementById('screens');
  function showWorkspace(id, name) {
    let shown = 0;
    for (const screen of home.querySelectorAll(':scope > .launcher-screen')) {
      screen.hidden = screen.dataset.workspace !== id;
      if (!screen.hidden) screen.setAttribute('aria-label', `Screen ${++shown}`);
    }
    document.title = `${name[0].toUpperCase()}${name.slice(1)} · Solid Workbench`;
    home.scrollTo({ left: 0, behavior: 'instant' });
    // The step buttons follow the scroll position.
    home.dispatchEvent(new Event('scroll'));
  }
  const current = localStorage.getItem('solid-guide-workspace') || 'studio';
  showWorkspace(current, document.querySelector(`button[data-workspace="${current}"]`)?.textContent.trim() || current);
  document.addEventListener('solid-workspace', event => showWorkspace(event.detail.id, event.detail.name));
})();

// Widgets: embeds that apps offer (embeds.js), pinned to a screen. Each
// <li class="launcher-widget" data-widget data-embed data-source data-item
// data-size> is drawn here, with its options: open, unpin, and the sizes its
// embed supports. Sizes and unpinned widgets are remembered; widgets pinned
// from another app (Files' "pin to home") join the workspace's last screen.
(() => {
  const E = window.SolidEmbeds;
  const home = document.getElementById('screens');
  const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
  const save = (key, value) => localStorage.setItem(key, JSON.stringify(value));
  const esc = text => String(text).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  const commandIcon = name => `<svg class="ds-icon ds-icon-feather solid-command-icon" aria-hidden="true"><use data-solid-href="/assets/feather-icons.svg#${name}"></use></svg>`;

  for (const pin of read('launcher-pins', [])) {
    const grid = [...home.querySelectorAll(`.launcher-screen[data-workspace="${CSS.escape(pin.workspace)}"] .launcher-grid`)].at(-1);
    if (!grid || document.querySelector(`[data-widget="${CSS.escape(pin.id)}"]`)) continue;
    const li = document.createElement('li');
    li.className = 'launcher-widget';
    Object.assign(li.dataset, { widget: pin.id, embed: pin.embed, source: pin.source || '', item: pin.item || '', size: pin.size, pinned: '' });
    grid.append(li);
  }

  const unpinned = new Set(read('launcher-unpinned', []));
  // The embed's frame, once; the options follow the size. A new size keeps
  // the frame: the embed adapts to its new box.
  function draw(li) {
    const { widget: id, embed, source = '', item = '' } = li.dataset;
    li.dataset.size = read('launcher-sizes', {})[id] || li.dataset.size || E.EMBEDS[embed].size;
    li.innerHTML = `${E.frame(embed, { source, item })}${controls(li)}`;
    SolidWorkbenchDesign.init(li);
  }
  function controls(li) {
    const { widget: id, embed, size } = li.dataset;
    const def = E.EMBEDS[embed];
    return `<div class="launcher-widget-controls">
        <div class="solid-menu-scope">
          <button type="button" class="solid-row-action solid-menu-trigger" popovertarget="widget-menu-${id}" aria-label="Options for ${esc(def.label)}">${commandIcon('more-vertical')}</button>
          <div class="solid-menu" id="widget-menu-${id}" popover>
            <ul role="list">
              <li><button type="button" class="solid-menu-item" data-widget-open>open</button></li>
              <li><button type="button" class="solid-menu-item" data-widget-unpin>unpin</button></li>
            </ul>
            ${def.sizes.length > 1 ? `<p class="solid-menu-heading" id="widget-sizes-${id}">size</p>
            <ul role="list" aria-labelledby="widget-sizes-${id}">${def.sizes.map(each => `<li><button type="button" class="solid-menu-item" data-widget-size="${each}"${each === size ? ' aria-current="true"' : ''}>${each}</button></li>`).join('')}</ul>` : ''}
          </div>
        </div>
        <span class="solid-drag-handle" aria-hidden="true">${commandIcon('move')}</span>
      </div>`;
  }
  for (const li of home.querySelectorAll('.launcher-widget[data-embed]')) {
    if (unpinned.has(li.dataset.widget)) li.remove(); else draw(li);
  }
  E.watch(home);

  home.addEventListener('click', event => {
    const li = event.target.closest('.launcher-widget');
    const sizeChoice = event.target.closest('[data-widget-size]');
    if (sizeChoice) {
      const sizes = read('launcher-sizes', {});
      sizes[li.dataset.widget] = sizeChoice.dataset.widgetSize;
      save('launcher-sizes', sizes);
      sizeChoice.closest('.solid-menu').hidePopover();
      li.dataset.size = sizeChoice.dataset.widgetSize;
      li.querySelector('.launcher-widget-controls').outerHTML = controls(li);
      SolidWorkbenchDesign.init(li);
      li.querySelector('.solid-menu-trigger').focus();
      home.dispatchEvent(new Event('scroll'));
      return;
    }
    if (event.target.closest('[data-widget-open]')) {
      const { embed, source, item } = li.dataset;
      location.assign(E.EMBEDS[embed].href({ node: window.SolidFiles.find(source), source, item }));
      return;
    }
    if (event.target.closest('[data-widget-unpin]')) {
      const id = li.dataset.widget;
      if ('pinned' in li.dataset) save('launcher-pins', read('launcher-pins', []).filter(pin => pin.id !== id));
      else save('launcher-unpinned', [...new Set([...read('launcher-unpinned', []), id])]);
      event.target.closest('.solid-menu').hidePopover();
      const label = li.querySelector('.solid-embed-frame')?.dataset.title || E.EMBEDS[li.dataset.embed].label;
      (li.nextElementSibling || li.previousElementSibling)?.querySelector('a, button, iframe')?.focus();
      li.remove();
      SolidWorkbenchDesign.notify(label, { title: 'Unpinned' });
    }
  });
})();
