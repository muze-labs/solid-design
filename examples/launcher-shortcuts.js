// Example only: shortcuts on the Launcher's home screen, and how they look.
// An app's own icon shows in full colour on a transparent cell. A background
// shows only when the app's manifest or the link's metadata gives one, or
// when you choose a colour yourself. Here the "metadata" is the table below;
// a real Launcher reads the web app manifest (icons, background_color) or the
// page's link tags (icon, apple-touch-icon, msapplication-TileColor).
(() => {
  const home = document.getElementById('screens');
  const esc = text => String(text).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  const commandIcon = name => `<svg class="ds-icon ds-icon-feather solid-command-icon" aria-hidden="true"><use data-solid-href="/assets/feather-icons.svg#${name}"></use></svg>`;
  const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
  const A = 'images/apps/';

  // What a link says about itself: name, icon (large, full colour), a
  // favicon (small) and a background colour, each only when it has one.
  const META = [
    [/contacts\.html/, { name: 'People', icon: `${A}people.svg` }],
    [/files\.html/, { name: 'Files', icon: `${A}files.svg` }],
    [/notebook\.html/, { name: 'Notebook', icon: `${A}notebook.svg` }],
    [/preferences\.html/, { name: 'Preferences', icon: `${A}preferences.svg` }],
    [/viewer\.html/, { name: 'Viewer', icon: `${A}viewer.svg` }],
    [/presenter/, { name: 'Presenter', icon: `${A}presenter.svg` }],
    [/documents/, { name: 'Documents', icon: `${A}documents.svg` }],
    [/kanban\.example/, { name: 'Kanban', icon: 'images/links/kanban.svg', background: '#1f5f8b' }],
    [/werkplaats-west\.example/, { name: 'Werkplaats West', favicon: 'images/links/werkplaats-32.png' }]
  ];
  const metaFor = (href, li) => {
    const id = li?.dataset.shortcut || '';
    const found = META.find(([pattern]) => pattern.test(href) || pattern.test(id))?.[1];
    if (found) return found;
    try { return { name: new URL(href, location.href).hostname.replace(/^www\./, '') }; } catch { return { name: href }; }
  };

  // How a shortcut looks: its icon choice (app, site, letter, own) and its
  // background (none, app, or a colour).
  const PALETTE = [['lime', '#a4c400'], ['green', '#60a917'], ['emerald', '#008a00'], ['teal', '#00aba9'], ['cyan', '#1ba1e2'], ['cobalt', '#0050ef'], ['indigo', '#6a00ff'], ['violet', '#aa00ff'], ['pink', '#f472d0'], ['magenta', '#d80073'], ['crimson', '#a20025'], ['red', '#e51400'], ['orange', '#fa6800'], ['amber', '#f0a30a'], ['yellow', '#e3c800'], ['brown', '#825a2c'], ['olive', '#6d8764'], ['steel', '#647687'], ['mauve', '#76608a'], ['taupe', '#87794e']];
  function defaults(meta, picture) {
    return {
      icon: picture ? 'own' : meta.icon ? 'app' : meta.favicon ? 'site' : 'letter',
      background: meta.background ? 'app' : 'none',
      picture
    };
  }
  function cellHTML(shortcut) {
    const { name, href, meta, look } = shortcut;
    const colour = look.background === 'app' ? meta.background : look.background !== 'none' ? look.background : null;
    if (look.icon === 'own' && look.picture) {
      return `<a class="launcher-shortcut launcher-shortcut-picture" href="${esc(href)}"><img class="launcher-shortcut-cover" src="${esc(look.picture)}" alt=""><span class="launcher-shortcut-label">${esc(name)}</span></a>`;
    }
    const icon = look.icon === 'app' && meta.icon ? `<span class="launcher-shortcut-icon"><img src="${esc(meta.icon)}" alt=""></span>`
      : look.icon === 'site' && meta.favicon ? `<span class="launcher-shortcut-icon launcher-shortcut-icon-small"><img src="${esc(meta.favicon)}" alt="" width="32" height="32"></span>`
      : `<span class="launcher-shortcut-icon"><span class="launcher-shortcut-letter" aria-hidden="true">${esc(name.trim().charAt(0).toUpperCase())}</span></span>`;
    return `<a class="launcher-shortcut${colour ? ' launcher-shortcut-tile' : ''}" href="${esc(href)}">${icon}<span class="launcher-shortcut-label">${esc(name)}</span></a>`;
  }
  function controls(shortcut) {
    return `<div class="launcher-widget-controls">
        <div class="solid-menu-scope">
          <button type="button" class="solid-row-action solid-menu-trigger" popovertarget="shortcut-menu-${esc(shortcut.id)}" aria-label="Options for ${esc(shortcut.name)}">${commandIcon('more-vertical')}</button>
          <div class="solid-menu" id="shortcut-menu-${esc(shortcut.id)}" popover>
            <ul role="list">
              <li><button type="button" class="solid-menu-item" data-shortcut-edit>name, icon and colour…</button></li>
              <li><button type="button" class="solid-menu-item" data-shortcut-unpin>unpin</button></li>
            </ul>
          </div>
        </div>
      </div>`;
  }
  const shortcuts = new Map();
  function draw(li) {
    const shortcut = shortcuts.get(li.dataset.shortcut);
    const colour = shortcut.look.background === 'app' ? shortcut.meta.background : shortcut.look.background !== 'none' ? shortcut.look.background : null;
    li.classList.toggle('solid-accent-custom', Boolean(colour));
    if (colour) li.style.setProperty('--solid-accent', colour); else li.style.removeProperty('--solid-accent');
    li.innerHTML = cellHTML(shortcut) + controls(shortcut);
    SolidWorkbenchDesign.init(li);
  }

  // Read the shortcuts the page starts with, plus any changed or added
  // before (kept in this browser).
  const saved = read('launcher-shortcuts', {});
  for (const li of home.querySelectorAll('.launcher-item')) {
    const link = li.querySelector('a');
    const meta = metaFor(link.getAttribute('href'), li);
    const picture = li.querySelector('.launcher-shortcut-cover')?.getAttribute('src');
    const name = link.querySelector('.launcher-shortcut-label').textContent;
    shortcuts.set(li.dataset.shortcut, { id: li.dataset.shortcut, name, href: link.getAttribute('href'), meta, look: defaults(meta, picture), ...saved[li.dataset.shortcut] });
    draw(li);
  }
  for (const [id, shortcut] of Object.entries(saved)) {
    if (shortcuts.has(id) || !shortcut.added) continue;
    const grid = [...home.querySelectorAll(`.launcher-screen[data-workspace="${CSS.escape(shortcut.workspace)}"] .launcher-grid`)].at(-1);
    if (!grid) continue;
    shortcuts.set(id, { ...shortcut, meta: metaFor(shortcut.href) });
    grid.insertAdjacentHTML('beforeend', `<li class="launcher-item" data-shortcut="${esc(id)}"></li>`);
    draw(grid.lastElementChild);
  }
  for (const id of read('launcher-unpinned-shortcuts', [])) home.querySelector(`[data-shortcut="${CSS.escape(id)}"]`)?.remove();
  const keep = shortcut => {
    const all = read('launcher-shortcuts', {});
    const { meta, ...rest } = shortcut;
    all[shortcut.id] = rest;
    localStorage.setItem('launcher-shortcuts', JSON.stringify(all));
  };

  // Name, icon and colour: changes show at once, on the home screen too.
  const dialog = document.getElementById('shortcut-dialog');
  let editing = null;
  function renderDialog() {
    const shortcut = shortcuts.get(editing);
    const { meta, look } = shortcut;
    dialog.querySelector('[data-shortcut-title]').textContent = shortcut.name;
    dialog.querySelector('[data-shortcut-name]').value = shortcut.name;
    dialog.querySelector('[data-shortcut-address]').textContent = shortcut.href;
    const choice = (group, value, label, note = '') => `<label class="solid-choice"><input class="solid-choice-input" type="radio" name="${group}" value="${esc(value)}"${look[group] === value || (group === 'background' && value === 'colour' && !['none', 'app'].includes(look.background)) ? ' checked' : ''}> ${esc(label)}${note ? `<span class="solid-row-note">${esc(note)}</span>` : ''}</label>`;
    dialog.querySelector('[data-shortcut-icons]').innerHTML = '<legend class="solid-legend">Icon</legend>' + [
      meta.icon && choice('icon', 'app', "the app's icon"),
      meta.favicon && choice('icon', 'site', "the site's icon", 'small, as the site gives it'),
      choice('icon', 'letter', 'the first letter'),
      choice('icon', 'own', 'a picture of your own')
    ].filter(Boolean).join('');
    dialog.querySelector('[data-shortcut-own]').hidden = look.icon !== 'own';
    dialog.querySelector('[data-shortcut-backgrounds]').innerHTML = '<legend class="solid-legend">Background</legend>' + [
      choice('background', 'none', 'none', 'the home screen shows through'),
      meta.background && choice('background', 'app', `the app's own`, meta.background),
      choice('background', 'colour', 'a colour')
    ].filter(Boolean).join('');
    const custom = !['none', 'app'].includes(look.background) ? look.background : '';
    const colourBox = dialog.querySelector('[data-shortcut-colour]');
    colourBox.hidden = !custom && dialog.querySelector('input[name="background"]:checked')?.value !== 'colour';
    const tile = (label, hex, extra = '') => `<label class="solid-colour${extra}" style="--solid-colour: ${esc(hex)}" title="${esc(label)}"><input type="radio" name="shortcut-colour" value="${esc(hex)}" aria-label="${esc(label)}"${hex === custom ? ' checked' : ''}></label>`;
    colourBox.innerHTML = `<fieldset class="solid-colour-picker"><legend class="solid-legend">Colour</legend><div class="solid-colours">
      ${PALETTE.map(([label, hex]) => tile(label, hex)).join('')}
      ${custom && !PALETTE.some(([, hex]) => hex === custom) ? tile(custom, custom, ' solid-colour-added') : ''}
      <label class="solid-colour solid-colour-other" title="Other colour…"><input type="color" aria-label="Other colour…"><svg class="ds-icon ds-icon-feather" aria-hidden="true"><use data-solid-href="/assets/feather-icons.svg#plus"></use></svg></label>
    </div></fieldset>`;
    SolidWorkbenchDesign.init(colourBox);
    const preview = dialog.querySelector('[data-preview-cell]');
    preview.className = 'launcher-preview-cell launcher-item';
    const li = home.querySelector(`[data-shortcut="${CSS.escape(editing)}"]`);
    preview.classList.toggle('solid-accent-custom', li.classList.contains('solid-accent-custom'));
    preview.style.cssText = li.style.cssText;
    preview.innerHTML = cellHTML(shortcut);
    preview.querySelector('a').tabIndex = -1;
  }
  function apply() {
    const shortcut = shortcuts.get(editing);
    keep(shortcut);
    draw(home.querySelector(`[data-shortcut="${CSS.escape(editing)}"]`));
    renderDialog();
  }
  dialog.addEventListener('input', event => {
    if (!event.target.matches('[data-shortcut-name]') || !event.target.value.trim()) return;
    shortcuts.get(editing).name = event.target.value.trim();
    keep(shortcuts.get(editing));
    draw(home.querySelector(`[data-shortcut="${CSS.escape(editing)}"]`));
    dialog.querySelector('[data-shortcut-title]').textContent = shortcuts.get(editing).name;
    dialog.querySelector('[data-preview-cell]').innerHTML = cellHTML(shortcuts.get(editing));
  });
  dialog.addEventListener('change', event => {
    const shortcut = shortcuts.get(editing);
    const { name, value } = event.target;
    if (name === 'icon') {
      shortcut.look.icon = value;
      if (value === 'own' && !shortcut.look.picture) {
        dialog.querySelector('[data-shortcut-own]').hidden = false;
        dialog.querySelector('[data-shortcut-picture]').click();
        return;
      }
    } else if (name === 'background') {
      if (value === 'colour') {
        dialog.querySelector('[data-shortcut-colour]').hidden = false;
        return;
      }
      shortcut.look.background = value;
    } else if (name === 'shortcut-colour') {
      shortcut.look.background = value;
    } else if (event.target.matches('[data-shortcut-picture]') && event.target.files[0]) {
      // Kept as a data address in this example; Workbench keeps the picture in the pod.
      const reader = new FileReader();
      reader.onload = () => { shortcut.look.picture = reader.result; shortcut.look.icon = 'own'; apply(); };
      reader.readAsDataURL(event.target.files[0]);
      return;
    } else return;
    apply();
  });

  home.addEventListener('click', event => {
    const li = event.target.closest('.launcher-item');
    if (!li) return;
    if (event.target.closest('[data-shortcut-edit]')) {
      event.target.closest('.solid-menu').hidePopover();
      editing = li.dataset.shortcut;
      renderDialog();
      dialog.showModal();
    } else if (event.target.closest('[data-shortcut-unpin]')) {
      event.target.closest('.solid-menu').hidePopover();
      const name = shortcuts.get(li.dataset.shortcut).name;
      localStorage.setItem('launcher-unpinned-shortcuts', JSON.stringify([...new Set([...read('launcher-unpinned-shortcuts', []), li.dataset.shortcut])]));
      (li.nextElementSibling || li.previousElementSibling)?.querySelector('a, button, iframe')?.focus();
      li.remove();
      SolidWorkbenchDesign.notify(name, { title: 'Unpinned' });
    }
  });
  dialog.addEventListener('close', () => home.querySelector(`[data-shortcut="${CSS.escape(editing)}"] .solid-menu-trigger`)?.focus());

  // Adding a link: typed in the dialog, or pasted or dropped on the home
  // screen, which opens the same dialog with the address filled in. The
  // preview shows what the link says about itself before it is added.
  const add = document.getElementById('add-link');
  const address = add.querySelector('[data-add-link-address]');
  const preview = add.querySelector('[data-add-link-preview]');
  function previewLink() {
    let href = address.value.trim();
    preview.hidden = !/^https?:\/\/[^/]+/.test(href);
    if (preview.hidden) return;
    const meta = metaFor(href);
    const shortcut = { name: meta.name, href, meta, look: defaults(meta) };
    const cell = preview.querySelector('[data-preview-cell]');
    cell.className = `launcher-preview-cell launcher-item${meta.background ? ' solid-accent-custom' : ''}`;
    cell.style.cssText = meta.background ? `--solid-accent: ${meta.background}` : '';
    cell.innerHTML = cellHTML(shortcut);
    cell.querySelector('a').tabIndex = -1;
    preview.querySelector('[data-preview-note]').textContent = meta.icon
      ? (meta.background ? 'Its icon, on the background its app gives.' : 'Its own icon, in full colour.')
      : meta.favicon ? 'The site gives only a small icon; it shows at its own size.' : 'The site gives no icon, so its first letter stands in. You can choose a picture after adding it.';
  }
  address.addEventListener('input', previewLink);
  add.querySelector('[data-add-link]').addEventListener('submit', event => {
    event.preventDefault();
    const href = address.value.trim();
    const meta = metaFor(href);
    const workspace = localStorage.getItem('solid-guide-workspace') || 'studio';
    const screens = [...home.querySelectorAll(`.launcher-screen[data-workspace="${CSS.escape(workspace)}"]`)];
    // The screen in view, else the last.
    const frame = home.getBoundingClientRect();
    const screen = screens.find(each => each.getBoundingClientRect().left >= frame.left - 1) || screens.at(-1);
    const id = `link-${Date.now()}`;
    const shortcut = { id, name: meta.name, href, meta, look: defaults(meta), added: true, workspace };
    shortcuts.set(id, shortcut);
    keep(shortcut);
    screen.querySelector('.launcher-grid').insertAdjacentHTML('beforeend', `<li class="launcher-item" data-shortcut="${id}"></li>`);
    const li = screen.querySelector('.launcher-grid').lastElementChild;
    draw(li);
    add.close();
    address.value = '';
    preview.hidden = true;
    li.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    li.querySelector('a').focus();
    SolidWorkbenchDesign.notify(meta.name, { title: 'Added to your home screen' });
  });
  function offer(text) {
    const href = text.split(/\s/).find(each => /^https?:\/\//.test(each));
    if (!href) return;
    address.value = href;
    previewLink();
    if (!add.open) add.showModal();
  }
  document.addEventListener('paste', event => {
    if (event.target.closest('input, textarea, [contenteditable]')) return;
    offer(event.clipboardData.getData('text/uri-list') || event.clipboardData.getData('text/plain'));
  });
  home.addEventListener('dragover', event => {
    if ([...event.dataTransfer.types].some(type => type === 'text/uri-list' || type === 'text/plain')) event.preventDefault();
  });
  home.addEventListener('drop', event => {
    const text = event.dataTransfer.getData('text/uri-list') || event.dataTransfer.getData('text/plain');
    if (!/^https?:\/\//.test(text)) return;
    event.preventDefault();
    offer(text);
  });
})();
