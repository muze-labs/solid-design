// Example pages only: shared visual preferences (light/dark mode, accent
// colour including custom hex colours, text scale, density, reduced motion and
// high contrast). Choices apply classes/properties on <html> so .solid-theme
// follows them, and stay in sync across pages and embedded iframes via
// localStorage and storage events.
(() => {
  const root = document.documentElement;
  const classes = root.classList;
  const systemDark = matchMedia('(prefers-color-scheme: dark)');

  const KEYS = {
    mode: 'solid-guide-mode',
    accent: 'solid-guide-accent',
    textScale: 'solid-guide-text-scale',
    density: 'solid-guide-density',
    motion: 'solid-guide-motion',
    contrast: 'solid-guide-contrast'
  };

  const PALETTE = [
    { name: 'lime', hex: '#a4c400' },
    { name: 'green', hex: '#60a917' },
    { name: 'emerald', hex: '#008a00' },
    { name: 'teal', hex: '#00aba9' },
    { name: 'cyan', hex: '#1ba1e2' },
    { name: 'cobalt', hex: '#0050ef' },
    { name: 'indigo', hex: '#6a00ff' },
    { name: 'violet', hex: '#aa00ff' },
    { name: 'pink', hex: '#f472d0' },
    { name: 'magenta', hex: '#d80073' },
    { name: 'crimson', hex: '#a20025' },
    { name: 'red', hex: '#e51400' },
    { name: 'orange', hex: '#fa6800' },
    { name: 'amber', hex: '#f0a30a' },
    { name: 'yellow', hex: '#e3c800' },
    { name: 'brown', hex: '#825a2c' },
    { name: 'olive', hex: '#6d8764' },
    { name: 'steel', hex: '#647687' },
    { name: 'mauve', hex: '#76608a' },
    { name: 'taupe', hex: '#87794e' }
  ];
  const PALETTE_NAMES = new Set(['blue', ...PALETTE.map(each => each.name)]);
  const HEX_TO_NAME = new Map(PALETTE.map(each => [each.hex, each.name]));

  const toggle = document.querySelector('[data-mode-toggle]');
  const modeSwitch = document.querySelector('input[data-mode-switch]');
  const swatches = document.querySelectorAll('[data-accent]');

  const isDark = () => classes.contains('ds-darkmode') || (!classes.contains('ds-lightmode') && systemDark.matches);

  function getMode() {
    const saved = localStorage.getItem(KEYS.mode);
    return saved === 'light' || saved === 'dark' ? saved : 'system';
  }
  function applyMode(mode) {
    classes.remove('ds-lightmode', 'ds-darkmode');
    if (mode === 'light' || mode === 'dark') classes.add(`ds-${mode}mode`);
    showMode();
  }
  function setMode(mode) {
    const next = mode === 'light' || mode === 'dark' ? mode : '';
    if (next) localStorage.setItem(KEYS.mode, next);
    else localStorage.removeItem(KEYS.mode);
    applyMode(next || 'system');
  }
  function showMode() {
    const dark = isDark();
    if (modeSwitch) modeSwitch.checked = dark;
    if (!toggle) return;
    toggle.setAttribute('aria-pressed', String(dark));
    toggle.querySelector('use')?.setAttribute('data-solid-href', `/assets/feather-icons.svg#${dark ? 'sun' : 'moon'}`);
  }

  function normalizeAccent(value) {
    if (!value) return 'blue';
    const raw = String(value).trim().toLowerCase();
    if (PALETTE_NAMES.has(raw)) return raw;
    if (/^#[0-9a-f]{6}$/.test(raw)) return HEX_TO_NAME.get(raw) || raw;
    return 'blue';
  }
  function getAccent() {
    return normalizeAccent(localStorage.getItem(KEYS.accent));
  }
  function applyAccent(value) {
    const next = normalizeAccent(value);
    for (const old of [...classes]) if (old.startsWith('solid-accent-')) classes.remove(old);
    root.style.removeProperty('--solid-custom-accent');
    if (next.startsWith('#')) {
      classes.add('solid-accent-custom');
      root.style.setProperty('--solid-custom-accent', next);
    } else if (next !== 'blue') {
      classes.add(`solid-accent-${next}`);
    } else {
      classes.add('solid-accent-blue');
    }
    showAccent(next);
  }
  function setAccent(value) {
    const next = normalizeAccent(value);
    if (next === 'blue') localStorage.removeItem(KEYS.accent);
    else localStorage.setItem(KEYS.accent, next);
    applyAccent(next);
  }
  function showAccent(current = getAccent()) {
    for (const swatch of swatches) swatch.setAttribute('aria-pressed', String(swatch.dataset.accent === current));
  }

  function getTextScale() {
    const saved = localStorage.getItem(KEYS.textScale);
    return ['90', '100', '110', '120'].includes(saved) ? saved : '100';
  }
  function applyTextScale(scale) {
    const next = ['90', '100', '110', '120'].includes(String(scale)) ? String(scale) : '100';
    if (next === '100') root.style.removeProperty('font-size');
    else root.style.fontSize = `${next}%`;
  }
  function setTextScale(scale) {
    const next = ['90', '100', '110', '120'].includes(String(scale)) ? String(scale) : '100';
    if (next === '100') localStorage.removeItem(KEYS.textScale);
    else localStorage.setItem(KEYS.textScale, next);
    applyTextScale(next);
  }

  function getDensity() {
    return localStorage.getItem(KEYS.density) === 'compact' ? 'compact' : 'comfortable';
  }
  function applyDensity(density) {
    classes.toggle('solid-density-compact', density === 'compact');
  }
  function setDensity(density) {
    const next = density === 'compact' ? 'compact' : 'comfortable';
    if (next === 'comfortable') localStorage.removeItem(KEYS.density);
    else localStorage.setItem(KEYS.density, next);
    applyDensity(next);
  }

  function getMotion() {
    return localStorage.getItem(KEYS.motion) === 'reduce' ? 'reduce' : 'system';
  }
  function applyMotion(motion) {
    classes.toggle('solid-reduce-motion', motion === 'reduce');
  }
  function setMotion(motion) {
    const next = motion === 'reduce' ? 'reduce' : 'system';
    if (next === 'system') localStorage.removeItem(KEYS.motion);
    else localStorage.setItem(KEYS.motion, next);
    applyMotion(next);
  }

  function getContrast() {
    return localStorage.getItem(KEYS.contrast) === 'high' ? 'high' : 'system';
  }
  function applyContrast(contrast) {
    classes.toggle('solid-high-contrast', contrast === 'high');
  }
  function setContrast(contrast) {
    const next = contrast === 'high' ? 'high' : 'system';
    if (next === 'system') localStorage.removeItem(KEYS.contrast);
    else localStorage.setItem(KEYS.contrast, next);
    applyContrast(next);
  }

  toggle?.addEventListener('click', () => setMode(isDark() ? 'light' : 'dark'));
  modeSwitch?.addEventListener('change', () => setMode(modeSwitch.checked ? 'dark' : 'light'));
  for (const swatch of swatches) {
    swatch.addEventListener('click', () => setAccent(swatch.dataset.accent));
  }

  // Follow choices made in another example page or in an embedded Preferences dialog.
  addEventListener('storage', event => {
    if (event.key === KEYS.mode) applyMode(event.newValue || 'system');
    if (event.key === KEYS.accent) applyAccent(event.newValue || 'blue');
    if (event.key === KEYS.textScale) applyTextScale(event.newValue || '100');
    if (event.key === KEYS.density) applyDensity(event.newValue || 'comfortable');
    if (event.key === KEYS.motion) applyMotion(event.newValue || 'system');
    if (event.key === KEYS.contrast) applyContrast(event.newValue || 'system');
    document.dispatchEvent(new CustomEvent('solid-preferences-sync', { detail: { key: event.key, value: event.newValue } }));
  });
  systemDark.addEventListener('change', showMode);

  // Initial sync from localStorage.
  applyMode(getMode());
  applyAccent(getAccent());
  applyTextScale(getTextScale());
  applyDensity(getDensity());
  applyMotion(getMotion());
  applyContrast(getContrast());

  window.SolidPreferences = {
    PALETTE,
    getDesignLanguage: window.SolidExampleDesign.get,
    setDesignLanguage: window.SolidExampleDesign.set,
    isDark,
    getMode, setMode,
    getAccent, setAccent,
    getTextScale, setTextScale,
    getDensity, setDensity,
    getMotion, setMotion,
    getContrast, setContrast
  };
})();
