// Example only: interactive mockup of Solid Workbench Preferences.
// Uses pretend workspaces, providers and sync states to demonstrate the WP8 +
// Ubuntu-inspired UI/UX built with solid-design components.
(() => {
  const params = new URLSearchParams(location.search);
  const embedded = params.has('embedded');
  const layout = document.getElementById('prefs-layout');
  const pivot = document.getElementById('prefs-pivot');

  // Inside an embedded dialog/iframe, keep list-detail selection local so it
  // does not change location.hash or scroll the host page.
  if (embedded) {
    layout.setAttribute('data-solid-list-local', '');
    const previewBtn = document.getElementById('prefs-preview-dialog-btn');
    if (previewBtn) previewBtn.closest('li').hidden = true;
  }

  // Decide the initial section before init() runs.
  const appParam = (params.get('app') || '').toLowerCase();
  const appSections = {
    launcher: 'app-launcher',
    people: 'app-people',
    files: 'app-files',
    profile: 'app-profile',
    assistant: 'app-assistant'
  };
  const sectionParam = params.get('section') || appSections[appParam] || '';
  const initialHash = !embedded ? decodeURIComponent(location.hash.slice(1)) : '';
  // Use the layout's actual container breakpoint, including in dialogs and
  // with a custom text scale. A single pane starts on the list unless linked.
  const split = layout.querySelector('.prefs-master').offsetWidth < layout.clientWidth;
  const section = id => document.getElementById(id)?.matches('.prefs-detail') ? id : '';
  const initialSection = section(initialHash) || section(sectionParam) || (split ? 'appearance' : '');

  if (embedded && initialSection) {
    document.getElementById(initialSection).setAttribute('data-solid-current', '');
  } else if (!initialHash && initialSection) {
    // replaceState changes the URL without reliably activating CSS :target.
    location.replace(`#${initialSection}`);
  }

  SolidWorkbenchDesign.init();
  if (embedded && initialSection && !split) {
    // Scroll only the embedded app, never its host page.
    const strip = layout.closest('.solid-app-scroll');
    strip.scrollTo({ left: document.getElementById(initialSection).offsetLeft, behavior: 'instant' });
  }

  const Prefs = window.SolidPreferences;
  const icon = name => `<svg class="ds-icon ds-icon-feather solid-sync-icon" aria-hidden="true"><use data-solid-href="/assets/feather-icons.svg#${name}"></use></svg>`;
  const alertIcon = name => `<svg class="ds-icon ds-icon-feather solid-alert-icon" aria-hidden="true"><use data-solid-href="/assets/feather-icons.svg#${name}"></use></svg>`;
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // Keep the sidebar pivot aligned with the selected section.
  function syncPivotToSection(id) {
    if (!id) return;
    const isApp = id.startsWith('app-');
    pivot.dispatchEvent(new CustomEvent('solid-pivot-select', {
      detail: { id: isApp ? 'pivot-applications' : 'pivot-system', animate: false }
    }));
  }
  syncPivotToSection(initialSection);
  layout.addEventListener('solid-detail-change', event => {
    if (event.detail?.id) syncPivotToSection(event.detail.id);
  });

  // --- Pretend state ---
  const workspaces = [
    {
      id: 'studio',
      title: 'studio',
      isDefault: true,
      isActive: true,
      background: localStorage.getItem('launcher-background') || 'waves',
      storage: 'https://studio.example/\nhttps://sam.example/',
      filesRoot: 'https://studio.example/Documents/',
      contactsResource: 'https://studio.example/Contacts/index.ttl',
      launcherResource: 'https://studio.example/workbench/launcher.ttl'
    },
    {
      id: 'home',
      title: 'home',
      isDefault: false,
      isActive: false,
      background: 'none',
      storage: 'https://sam.example/',
      filesRoot: 'https://sam.example/Documents/',
      contactsResource: 'https://sam.example/Contacts/index.ttl',
      launcherResource: 'https://sam.example/workbench/launcher.ttl'
    }
  ];
  let editingWsId = 'studio';
  const currentWs = () => workspaces.find(ws => ws.id === editingWsId) || workspaces[0];

  const LANG_NAMES = { en: 'English', nl: 'Nederlands', de: 'Deutsch', fr: 'Français', es: 'Español' };

  const providerTasks = [
    { id: 'browseProvider', label: 'Files and folders', builtIn: 'Built-in Files', choices: ['Built-in Files', 'SolidOS Folder Browser'], current: 'Built-in Files', customUrl: '' },
    { id: 'recipientProvider', label: 'Recipients', builtIn: 'Built-in People', choices: ['Built-in People', 'Team Directory'], current: 'Built-in People', customUrl: '' },
    { id: 'viewProvider', label: 'Resource views', builtIn: 'Built-in Viewer', choices: ['Built-in Viewer', 'Zett'], current: 'Built-in Viewer', customUrl: '' },
    { id: 'textViewProvider', label: 'Text views', builtIn: 'Built-in Viewer', choices: ['Built-in Viewer', 'Notebook'], current: 'Built-in Viewer', customUrl: '' },
    { id: 'textEditProvider', label: 'Edit text', builtIn: 'Built-in Documents', choices: ['Built-in Documents', 'Notebook'], current: 'Built-in Documents', customUrl: '' },
    { id: 'textCreateProvider', label: 'Create text', builtIn: 'Built-in Documents', choices: ['Built-in Documents', 'Notebook'], current: 'Built-in Documents', customUrl: '' },
    { id: 'pdfViewProvider', label: 'View PDF', builtIn: 'Built-in Viewer', choices: ['Built-in Viewer'], current: 'Built-in Viewer', customUrl: '' },
    { id: 'noteBodyProvider', label: 'Edit annotation body', builtIn: 'Built-in Documents', choices: ['Built-in Documents', 'Zett'], current: 'Built-in Documents', customUrl: '' },
    { id: 'shortcutMetadataProvider', label: 'Shortcut metadata', builtIn: 'Built-in Launcher', choices: ['Built-in Launcher'], current: 'Built-in Launcher', customUrl: '' }
  ];

  // --- Unified sync state & recovery (docs/sync.md) ---
  let syncMode = 'synced';
  let syncTimer = null;
  let pendingCount = 0;

  function renderSync() {
    const slots = document.querySelectorAll('[data-sync-slot]');
    const recoverySlots = document.querySelectorAll('[data-recovery-slot]');
    let markHTML = '';
    let recoveryHTML = '';

    if (syncMode === 'syncing') {
      markHTML = `<p class="solid-sync solid-sync-pending solid-sync-busy" role="status">${icon('upload-cloud')}<span class="solid-sync-text">syncing…</span></p>`;
    } else if (syncMode === 'offline') {
      markHTML = `<p class="solid-sync solid-sync-offline" role="status">${icon('cloud-off')}<span class="solid-sync-text">offline · waiting to sync</span></p>`;
      recoveryHTML = `<div class="solid-alert solid-alert-warning" role="status">${alertIcon('cloud-off')}<div class="solid-alert-body"><p class="solid-alert-title">Working offline</p><p class="solid-alert-text">Your changes are kept on this device and will sync to your pod once you reconnect.</p></div></div>`;
    } else if (syncMode === 'signin') {
      markHTML = `<button type="button" class="solid-sync solid-sync-signin" data-sync-action="signin">${icon('log-in')}<span class="solid-sync-text">sign in to sync</span></button>`;
      recoveryHTML = `<div class="solid-alert solid-alert-warning" role="status">${alertIcon('log-in')}<div class="solid-alert-body"><p class="solid-alert-title">Sign in to sync</p><p class="solid-alert-text">Your changes are kept on this device. Sign in again to send them to your pod.</p></div><div class="solid-alert-actions"><button type="button" class="solid-button" data-sync-action="signin">Sign in</button></div></div>`;
    } else if (syncMode === 'conflict') {
      markHTML = `<a class="solid-sync solid-sync-conflict" href="#conflict-review-box">${icon('alert-triangle')}<span class="solid-sync-text">changed in two places</span></a>`;
      recoveryHTML = `<div class="solid-alert solid-alert-warning" role="alert" id="conflict-review-box">${alertIcon('alert-triangle')}<div class="solid-alert-body"><p class="solid-alert-title">Changed in two places</p><p class="solid-alert-text">Your preferences file on your pod changed from another device. Both versions are kept until you choose.</p>
        <form class="solid-fields" data-conflict-form style="margin-block-start: 0.75rem;">
          <fieldset class="solid-choices">
            <legend class="solid-legend">highlight colour</legend>
            <ul class="solid-checklist">
              <li><label class="solid-check-row"><input class="solid-choice-input" type="radio" name="conflict-accent" value="device" required><span class="solid-check-text">${esc(accentDisplayName())}<span class="solid-row-note">on this device · just now</span></span></label></li>
              <li><label class="solid-check-row"><input class="solid-choice-input" type="radio" name="conflict-accent" value="pod"><span class="solid-check-text">teal<span class="solid-row-note">in your pod · 5 minutes ago, from another device</span></span></label></li>
            </ul>
          </fieldset>
          <p class="solid-actions solid-actions-start"><button type="submit" class="solid-button solid-button-primary">Keep these</button></p>
        </form>
      </div></div>`;
    } else if (syncMode === 'failed') {
      markHTML = `<button type="button" class="solid-sync solid-sync-failed" data-sync-action="retry">${icon('alert-circle')}<span class="solid-sync-text">not saved to your pod</span></button>`;
      recoveryHTML = `<div class="solid-alert solid-alert-error" role="alert">${alertIcon('alert-circle')}<div class="solid-alert-body"><p class="solid-alert-title">Not saved to your pod</p><p class="solid-alert-text">Your pod refused the change (403). Your changes are kept on this device.</p></div><div class="solid-alert-actions"><button type="button" class="solid-button" data-sync-action="retry">Try again</button></div></div>`;
    } else {
      markHTML = `<p class="solid-sync solid-sync-synced" role="status">${icon('check')}<span class="solid-sync-text">saved to your pod</span></p>`;
    }

    for (const slot of slots) slot.innerHTML = markHTML;
    for (const slot of recoverySlots) slot.innerHTML = recoveryHTML;
    const cacheEl = document.querySelector('[data-cache-summary]');
    if (cacheEl) {
      const n = syncMode === 'synced' ? 0 : Math.max(1, pendingCount);
      cacheEl.textContent = `420 KB · ${n} pending ${n === 1 ? 'change' : 'changes'}`;
    }
    for (const btn of document.querySelectorAll('[data-sim-sync]')) {
      btn.setAttribute('aria-current', String(btn.dataset.simSync === syncMode));
    }
  }

  function recordChange() {
    pendingCount++;
    if (syncMode !== 'synced' && syncMode !== 'syncing') {
      renderSync();
      return;
    }
    clearTimeout(syncTimer);
    syncMode = 'syncing';
    renderSync();
    syncTimer = setTimeout(() => {
      syncMode = 'synced';
      pendingCount = 0;
      renderSync();
    }, 650);
  }

  document.addEventListener('click', event => {
    const sim = event.target.closest('[data-sim-sync]');
    if (sim) {
      clearTimeout(syncTimer);
      syncMode = sim.dataset.simSync;
      if (syncMode === 'synced') pendingCount = 0;
      else pendingCount = Math.max(1, pendingCount);
      renderSync();
      return;
    }
    const action = event.target.closest('[data-sync-action]');
    if (action) {
      const kind = action.dataset.syncAction;
      syncMode = 'syncing';
      renderSync();
      clearTimeout(syncTimer);
      syncTimer = setTimeout(() => {
        syncMode = 'synced';
        pendingCount = 0;
        renderSync();
        SolidWorkbenchDesign.notify(kind === 'signin' ? 'Signed in and synced to your pod.' : 'Preferences saved to your pod.');
      }, 700);
    }
  });

  document.addEventListener('submit', event => {
    const form = event.target.closest('[data-conflict-form]');
    if (!form) return;
    event.preventDefault();
    const chosen = form.querySelector('input[name="conflict-accent"]:checked')?.value;
    if (chosen === 'pod') {
      Prefs.setAccent('teal');
      syncAccentPicker();
      updateSummaries();
    }
    syncMode = 'synced';
    pendingCount = 0;
    renderSync();
    SolidWorkbenchDesign.notify('Conflict resolved and saved to your pod.');
  });

  // --- Helpers for live row summaries (WP8 style) ---
  function accentDisplayName() {
    const a = Prefs.getAccent();
    return a === 'blue' ? 'default blue' : a;
  }

  function updateSummaries() {
    const modeLabel = { system: 'browser default', light: 'light', dark: 'dark' }[Prefs.getMode()];
    const set = (key, text) => {
      for (const el of document.querySelectorAll(`[data-summary="${key}"]`)) el.textContent = text;
    };
    set('appearance', `${Prefs.getDesignLanguage().replace(/^./, c => c.toUpperCase())} · ${modeLabel} · ${accentDisplayName()}`);

    const a11yBits = [`${Prefs.getTextScale()}% text`, Prefs.getDensity()];
    if (Prefs.getMotion() === 'reduce') a11yBits.push('reduced motion');
    if (Prefs.getContrast() === 'high') a11yBits.push('high contrast');
    set('accessibility', a11yBits.join(' · '));

    set('workspaces', `${currentWs().title} · ${workspaces.length} ${workspaces.length === 1 ? 'workspace' : 'workspaces'}`);

    const langVal = (document.getElementById('prefs-language')?.value || 'en').trim();
    const langLabel = LANG_NAMES[langVal.toLowerCase()] || langVal || 'en';
    const clockVal = document.querySelector('input[name="prefs-clock"]:checked')?.value === '12h' ? '12-hour' : '24-hour';
    set('language', `${langLabel} · ${clockVal}`);

    const launchLabel = document.querySelector('input[name="prefs-launch"]:checked')?.value === 'window' ? 'new windows' : 'new tabs';
    const customCount = providerTasks.filter(t => t.current !== t.builtIn).length;
    set('apps-default', customCount ? `${launchLabel} · ${customCount} custom` : `${launchLabel} · built-in defaults`);

    const ws = currentWs();
    const epCount = ws.storage.split('\n').map(s => s.trim()).filter(Boolean).length;
    set('storage', `${ws.title} · ${epCount} ${epCount === 1 ? 'endpoint' : 'endpoints'}`);

    set('app-launcher', `${ws.background} background · ${ws.title}`);

    const checkedBooks = document.querySelectorAll('input[name="people-book"]:checked').length;
    const saveTo = document.getElementById('people-save-to');
    const saveToText = saveTo?.options[saveTo.selectedIndex]?.textContent || 'Studio Noord';
    set('app-people', `${checkedBooks} address ${checkedBooks === 1 ? 'book' : 'books'} · ${saveToText}`);

    const checkedPods = document.querySelectorAll('input[name="files-pod"]:checked').length;
    set('app-files', `${checkedPods} ${checkedPods === 1 ? 'pod' : 'pods'} · index up to date`);

    const grants = document.querySelectorAll('[data-grant-toggle]:checked').length;
    set('app-assistant', `external app · ${grants} ${grants === 1 ? 'grant' : 'grants'}`);

    const labelEl = document.querySelector('[data-accent-label]');
    if (labelEl) labelEl.textContent = accentDisplayName();
  }

  // --- 1. Appearance controls ---
  document.addEventListener('solid-design-change', updateSummaries);
  document.getElementById('prefs-design').addEventListener('change', () => recordChange());
  function syncThemeRadios() {
    const mode = Prefs.getMode();
    for (const radio of document.querySelectorAll('input[name="prefs-theme"]')) {
      radio.checked = radio.value === mode;
    }
  }
  for (const radio of document.querySelectorAll('input[name="prefs-theme"]')) {
    radio.addEventListener('change', () => {
      if (!radio.checked) return;
      Prefs.setMode(radio.value);
      updateSummaries();
      recordChange();
    });
  }

  const colourPicker = document.getElementById('accent-colour-picker');
  function syncAccentPicker() {
    const current = Prefs.getAccent();
    const radios = [...colourPicker.querySelectorAll('input[type="radio"]')];
    let match = radios.find(r => (r.dataset.accentName || r.value).toLowerCase() === current);
    if (!match && current.startsWith('#')) {
      const tile = document.createElement('label');
      tile.className = 'solid-colour solid-colour-added';
      tile.style.setProperty('--solid-colour', current);
      tile.title = current;
      match = document.createElement('input');
      match.type = 'radio';
      match.name = 'prefs-accent';
      match.value = current;
      match.setAttribute('aria-label', current);
      tile.append(match);
      colourPicker.querySelector('.solid-colour-other').before(tile);
    }
    if (match) match.checked = true;
    const labelEl = document.querySelector('[data-accent-label]');
    if (labelEl) labelEl.textContent = accentDisplayName();
  }

  colourPicker.addEventListener('change', event => {
    const radio = event.target.closest('input[type="radio"]');
    if (!radio || !radio.checked) return;
    Prefs.setAccent(radio.dataset.accentName || radio.value);
    updateSummaries();
    recordChange();
  });

  // Workspace background controls (synced with Launcher)
  function applyBgChoice(val) {
    const ws = currentWs();
    ws.background = val;
    if (ws.isActive) localStorage.setItem('launcher-background', val === 'none' ? 'none' : 'waves');
    for (const r of document.querySelectorAll('input[name="prefs-bg"]')) r.checked = r.value === val;
    for (const r of document.querySelectorAll('input[name="launcher-bg-mirror"]')) r.checked = r.value === (val === 'none' ? 'none' : 'waves');
    updateSummaries();
    recordChange();
  }
  for (const r of document.querySelectorAll('input[name="prefs-bg"]')) {
    r.addEventListener('change', () => { if (r.checked) applyBgChoice(r.value); });
  }
  for (const r of document.querySelectorAll('input[name="launcher-bg-mirror"]')) {
    r.addEventListener('change', () => { if (r.checked) applyBgChoice(r.value); });
  }
  document.getElementById('prefs-bg-url')?.addEventListener('change', event => {
    if (event.target.value.trim()) {
      currentWs().background = 'custom URL';
      updateSummaries();
      recordChange();
    }
  });
  document.getElementById('prefs-bg-file')?.addEventListener('change', event => {
    const file = event.target.files?.[0];
    if (file) {
      currentWs().background = file.name;
      updateSummaries();
      recordChange();
      SolidWorkbenchDesign.notify(`Selected ${file.name} for ${currentWs().title}.`);
    }
  });

  // --- 2. Accessibility controls ---
  const scaleSlider = document.getElementById('prefs-text-scale');
  const scaleOut = document.getElementById('prefs-text-scale-out');
  const motionSwitch = document.getElementById('prefs-reduce-motion');
  const contrastSwitch = document.getElementById('prefs-high-contrast');

  function syncAccessibilityControls() {
    const scale = Prefs.getTextScale();
    scaleSlider.value = scale;
    scaleOut.textContent = scale;
    scaleSlider.dispatchEvent(new Event('input', { bubbles: true }));
    for (const r of document.querySelectorAll('input[name="prefs-density"]')) r.checked = r.value === Prefs.getDensity();
    motionSwitch.checked = Prefs.getMotion() === 'reduce';
    contrastSwitch.checked = Prefs.getContrast() === 'high';
  }
  scaleSlider.addEventListener('change', () => {
    Prefs.setTextScale(scaleSlider.value);
    updateSummaries();
    recordChange();
  });
  for (const r of document.querySelectorAll('input[name="prefs-density"]')) {
    r.addEventListener('change', () => {
      if (!r.checked) return;
      Prefs.setDensity(r.value);
      updateSummaries();
      recordChange();
    });
  }
  motionSwitch.addEventListener('change', () => {
    Prefs.setMotion(motionSwitch.checked ? 'reduce' : 'system');
    updateSummaries();
    recordChange();
  });
  contrastSwitch.addEventListener('change', () => {
    Prefs.setContrast(contrastSwitch.checked ? 'high' : 'system');
    updateSummaries();
    recordChange();
  });

  // --- 3. Workspaces & Storage controls ---
  const wsSelects = [...document.querySelectorAll('[data-ws-select]')];
  const wsRename = document.getElementById('ws-rename-input');
  const wsDelete = document.getElementById('ws-delete-btn');
  const wsDeleteNote = document.getElementById('ws-delete-note');
  const wsNew = document.getElementById('ws-new-input');
  const storageEndpoints = document.getElementById('storage-endpoints');
  const storageFilesRoot = document.getElementById('storage-files-root');
  const storageContacts = document.getElementById('storage-contacts');
  const storageLauncher = document.getElementById('storage-launcher');

  function renderWorkspaces() {
    for (const sel of wsSelects) {
      sel.innerHTML = workspaces.map(ws => {
        const flags = [ws.isActive && 'active', ws.isDefault && 'default'].filter(Boolean).join(', ');
        return `<option value="${esc(ws.id)}"${ws.id === editingWsId ? ' selected' : ''}>${esc(ws.title)}${flags ? ` (${flags})` : ''}</option>`;
      }).join('');
    }
    const ws = currentWs();
    for (const el of document.querySelectorAll('[data-editing-ws-name]')) el.textContent = ws.title;
    wsRename.value = ws.title;
    const locked = ws.isDefault || ws.isActive;
    wsDelete.disabled = locked;
    wsDeleteNote.textContent = locked
      ? 'The default and active workspaces cannot be deleted. Linked files and address books are retained.'
      : `Deleting ${ws.title} removes only the workspace configuration. Linked files and address books are retained.`;

    storageEndpoints.value = ws.storage;
    storageFilesRoot.value = ws.filesRoot;
    storageContacts.value = ws.contactsResource;
    storageLauncher.value = ws.launcherResource;
    for (const r of document.querySelectorAll('input[name="prefs-bg"]')) r.checked = r.value === ws.background;
    for (const r of document.querySelectorAll('input[name="launcher-bg-mirror"]')) r.checked = r.value === (ws.background === 'none' ? 'none' : 'waves');
    updateSummaries();
  }

  for (const sel of wsSelects) {
    sel.addEventListener('change', () => {
      editingWsId = sel.value;
      renderWorkspaces();
    });
  }
  for (const btn of document.querySelectorAll('[data-ws-refresh]')) {
    btn.addEventListener('click', () => SolidWorkbenchDesign.notify(`Refreshed settings for ${currentWs().title}.`));
  }
  wsRename.addEventListener('change', () => {
    const name = wsRename.value.trim();
    if (!name) { wsRename.value = currentWs().title; return; }
    currentWs().title = name;
    renderWorkspaces();
    recordChange();
  });
  document.getElementById('ws-create-btn').addEventListener('click', () => {
    const title = wsNew.value.trim();
    if (!title) { wsNew.focus(); return; }
    const id = title.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + (workspaces.length + 1);
    workspaces.push({
      id,
      title,
      isDefault: false,
      isActive: false,
      background: 'none',
      storage: 'https://sam.example/',
      filesRoot: 'https://sam.example/Documents/',
      contactsResource: 'https://sam.example/Contacts/index.ttl',
      launcherResource: `https://sam.example/workbench/${id}.ttl`
    });
    editingWsId = id;
    wsNew.value = '';
    renderWorkspaces();
    recordChange();
    SolidWorkbenchDesign.notify(`Created workspace “${title}”.`);
  });
  wsDelete.addEventListener('click', () => {
    const ws = currentWs();
    if (ws.isDefault || ws.isActive) return;
    const removed = ws.title;
    const idx = workspaces.findIndex(each => each.id === ws.id);
    workspaces.splice(idx, 1);
    editingWsId = workspaces[0].id;
    renderWorkspaces();
    recordChange();
    SolidWorkbenchDesign.notify(`Deleted workspace “${removed}”.`);
  });

  storageEndpoints.addEventListener('change', () => { currentWs().storage = storageEndpoints.value; updateSummaries(); recordChange(); });
  storageFilesRoot.addEventListener('change', () => { currentWs().filesRoot = storageFilesRoot.value; recordChange(); });
  storageContacts.addEventListener('change', () => { currentWs().contactsResource = storageContacts.value; recordChange(); });
  storageLauncher.addEventListener('change', () => { currentWs().launcherResource = storageLauncher.value; recordChange(); });

  // --- 4. Language & region ---
  for (const el of [document.getElementById('prefs-language'), document.getElementById('prefs-date-format'), ...document.querySelectorAll('input[name="prefs-clock"], input[name="prefs-weekstart"]')]) {
    el?.addEventListener('change', () => { updateSummaries(); recordChange(); });
  }

  // --- 5. Opening & default apps ---
  for (const r of document.querySelectorAll('input[name="prefs-launch"]')) {
    r.addEventListener('change', () => { updateSummaries(); recordChange(); });
  }

  const tasksRoot = document.getElementById('prefs-provider-tasks');
  function renderProviderTasks() {
    tasksRoot.innerHTML = providerTasks.map(task => {
      const isCustom = task.current !== task.builtIn;
      const customSelected = task.current === 'Custom URL';
      const currentLabel = customSelected && task.customUrl ? task.customUrl : task.current;
      return `<details class="prefs-task" data-task-id="${esc(task.id)}"${isCustom ? ' data-custom' : ''}>
        <summary>
          <span class="prefs-task-name">${esc(task.label)}</span>
          <span class="prefs-task-current">${esc(currentLabel)}</span>
        </summary>
        <div class="prefs-task-body">
          <div class="solid-field">
            <label class="solid-label" for="provider-${esc(task.id)}">Application</label>
            <select class="solid-control" id="provider-${esc(task.id)}" data-provider-select="${esc(task.id)}">
              ${task.choices.map(c => `<option value="${esc(c)}"${task.current === c ? ' selected' : ''}>${esc(c)}</option>`).join('')}
              <option value="Custom URL"${customSelected ? ' selected' : ''}>Custom provider URL…</option>
            </select>
          </div>
          <div class="solid-field" data-provider-custom-wrap="${esc(task.id)}"${customSelected ? '' : ' hidden'}>
            <label class="solid-label" for="provider-url-${esc(task.id)}">Custom provider URL</label>
            <input class="solid-control" id="provider-url-${esc(task.id)}" type="url" value="${esc(task.customUrl)}" placeholder="https://app.example/open" data-provider-url="${esc(task.id)}">
          </div>
          <p class="solid-actions solid-actions-start">
            <button type="button" class="solid-button solid-button-quiet" data-provider-reset="${esc(task.id)}"${isCustom ? '' : ' disabled'}>Use default</button>
          </p>
        </div>
      </details>`;
    }).join('');
  }
  tasksRoot.addEventListener('change', event => {
    const sel = event.target.closest('[data-provider-select]');
    if (sel) {
      const task = providerTasks.find(t => t.id === sel.dataset.providerSelect);
      task.current = sel.value;
      const details = sel.closest('details');
      const wrap = details.querySelector('[data-provider-custom-wrap]');
      wrap.hidden = task.current !== 'Custom URL';
      details.toggleAttribute('data-custom', task.current !== task.builtIn);
      details.querySelector('.prefs-task-current').textContent = task.current === 'Custom URL' && task.customUrl ? task.customUrl : task.current;
      details.querySelector('[data-provider-reset]').disabled = task.current === task.builtIn;
      updateSummaries();
      recordChange();
      return;
    }
    const urlInput = event.target.closest('[data-provider-url]');
    if (urlInput) {
      const task = providerTasks.find(t => t.id === urlInput.dataset.providerUrl);
      task.customUrl = urlInput.value.trim();
      const details = urlInput.closest('details');
      details.querySelector('.prefs-task-current').textContent = task.customUrl || 'Custom URL';
      updateSummaries();
      recordChange();
    }
  });
  tasksRoot.addEventListener('click', event => {
    const reset = event.target.closest('[data-provider-reset]');
    if (!reset) return;
    const task = providerTasks.find(t => t.id === reset.dataset.providerReset);
    task.current = task.builtIn;
    task.customUrl = '';
    const details = reset.closest('details');
    details.querySelector('[data-provider-select]').value = task.builtIn;
    details.querySelector('[data-provider-custom-wrap]').hidden = true;
    details.removeAttribute('data-custom');
    details.querySelector('.prefs-task-current').textContent = task.builtIn;
    reset.disabled = true;
    updateSummaries();
    recordChange();
  });
  document.getElementById('prefs-refresh-providers').addEventListener('click', () => {
    const status = document.getElementById('prefs-provider-status');
    status.textContent = 'Checked Launcher app manifests · 5 capable apps found.';
    SolidWorkbenchDesign.notify('Available apps refreshed.');
  });

  // --- 6. About & App-specific controls ---
  for (const btn of document.querySelectorAll('#about-import-shortcuts, [data-import-shortcuts]')) {
    btn.addEventListener('click', () => SolidWorkbenchDesign.notify(`Imported 6 shortcuts into ${currentWs().title}.`));
  }
  document.getElementById('about-diagnostics')?.addEventListener('click', () => {
    SolidWorkbenchDesign.notify('Diagnostics: 0 sync errors · IndexedDB native Turtle store healthy.');
  });
  document.getElementById('about-ws-resource')?.addEventListener('change', recordChange);

  for (const el of document.querySelectorAll('#people-books-list input, #people-save-to, #people-resource, #files-pods-list input, #files-root-input, #assistant-model, [data-grant-toggle]')) {
    el.addEventListener('change', () => { updateSummaries(); recordChange(); });
  }
  document.getElementById('files-index-update')?.addEventListener('click', event => {
    const btn = event.currentTarget;
    const status = document.getElementById('files-index-status');
    btn.disabled = true;
    status.textContent = 'Updating index…';
    setTimeout(() => {
      btn.disabled = false;
      status.textContent = 'Indexed 48 files across 2 pods · updated just now.';
      SolidWorkbenchDesign.notify('Files index is up to date.');
    }, 650);
  });

  // Assistant external contribution state preview
  const contribView = document.getElementById('assistant-contrib-view');
  function setContribState(state) {
    contribView.dataset.solidView = state;
    for (const btn of document.querySelectorAll('[data-contrib-state]')) {
      btn.setAttribute('aria-pressed', String(btn.dataset.contribState === state));
    }
  }
  for (const btn of document.querySelectorAll('[data-contrib-state]')) {
    btn.addEventListener('click', () => setContribState(btn.dataset.contribState));
  }
  contribView.querySelector('[data-contrib-retry]')?.addEventListener('click', () => {
    setContribState('loading');
    setTimeout(() => setContribState('ready'), 700);
  });
  contribView.querySelector('[data-contrib-discard]')?.addEventListener('click', () => {
    SolidWorkbenchDesign.notify('Unavailable Assistant section dismissed for this session.');
    setContribState('ready');
  });

  // --- Cross-section Search command ---
  const searchBar = document.getElementById('prefs-search-bar');
  const searchToggle = document.getElementById('prefs-search-toggle');
  const searchInput = document.getElementById('prefs-search-input');
  const searchPanel = document.getElementById('prefs-search-panel');
  const searchResults = document.getElementById('prefs-search-results');
  const searchCount = document.querySelector('[data-prefs-search-count]');
  const searchEmpty = document.getElementById('prefs-search-empty');

  const allSectionRows = () => [...pivot.querySelectorAll('.solid-row[href]')];

  function runSearch() {
    const query = searchInput.value.trim().toLocaleLowerCase();
    if (!query) {
      searchPanel.hidden = true;
      pivot.hidden = false;
      searchCount.textContent = '';
      return;
    }
    pivot.hidden = true;
    searchPanel.hidden = false;
    const matches = allSectionRows().filter(row => {
      const hay = `${row.textContent} ${row.dataset.keywords || ''}`.toLocaleLowerCase();
      return hay.includes(query);
    });
    searchResults.innerHTML = '';
    for (const row of matches) {
      const li = document.createElement('li');
      const clone = row.cloneNode(true);
      clone.removeAttribute('aria-current');
      li.append(clone);
      searchResults.append(li);
    }
    searchEmpty.hidden = matches.length > 0;
    searchCount.textContent = `${matches.length} ${matches.length === 1 ? 'section' : 'sections'}`;
  }

  function setSearchOpen(open) {
    searchBar.hidden = !open;
    searchToggle.setAttribute('aria-expanded', String(open));
    if (open) {
      searchInput.focus();
    } else {
      searchInput.value = '';
      runSearch();
    }
  }
  searchToggle.addEventListener('click', () => {
    const open = searchBar.hidden;
    setSearchOpen(open);
    if (!open) searchToggle.focus();
  });
  searchInput.addEventListener('input', runSearch);
  searchInput.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.isComposing) return;
    event.preventDefault();
    setSearchOpen(false);
    searchToggle.focus();
  });

  // --- More menu: Preview as dialog & Reset appearance ---
  const modalPreview = document.getElementById('preferences-modal-preview');
  const modalView = document.getElementById('prefs-modal-view');
  document.getElementById('prefs-preview-dialog-btn')?.addEventListener('click', () => {
    const frame = modalView.querySelector('iframe');
    modalView.dataset.solidView = 'loading';
    frame.src = `preferences.html?embedded&t=${Date.now()}`;
    modalPreview.showModal();
  });
  document.getElementById('prefs-reset-appearance')?.addEventListener('click', () => {
    Prefs.setDesignLanguage('metro');
    Prefs.setMode('system');
    Prefs.setAccent('blue');
    Prefs.setTextScale('100');
    Prefs.setDensity('comfortable');
    Prefs.setMotion('system');
    Prefs.setContrast('system');
    syncThemeRadios();
    syncAccentPicker();
    syncAccessibilityControls();
    updateSummaries();
    recordChange();
    SolidWorkbenchDesign.notify('Appearance and accessibility reset to defaults.');
  });

  // Stay in sync if another tab or dialog edits shared visual preferences.
  document.addEventListener('solid-preferences-sync', () => {
    syncThemeRadios();
    syncAccentPicker();
    syncAccessibilityControls();
    updateSummaries();
  });

  // Initial render
  renderProviderTasks();
  renderWorkspaces();
  syncThemeRadios();
  syncAccentPicker();
  syncAccessibilityControls();
  renderSync();
  updateSummaries();
})();
