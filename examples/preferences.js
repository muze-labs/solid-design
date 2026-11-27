// Example pages only: the light/dark switch (a corner button or a switch in
// preferences) and the accent colour choice. Both
// set a class on <html> (The DS mode class, solid-accent-<name>), which
// .solid-theme follows, and are remembered across the example pages. A short
// script in each page's <head> applies saved choices before the first paint.
(() => {
  const root = document.documentElement.classList;
  const systemDark = matchMedia('(prefers-color-scheme: dark)');
  const toggle = document.querySelector('[data-mode-toggle]');
  const modeSwitch = document.querySelector('input[data-mode-switch]');
  const swatches = document.querySelectorAll('[data-accent]');

  const isDark = () => root.contains('ds-darkmode') || (!root.contains('ds-lightmode') && systemDark.matches);
  function setMode(mode) {
    root.remove('ds-lightmode', 'ds-darkmode');
    if (mode) root.add(`ds-${mode}mode`);
    showMode();
  }
  function showMode() {
    const dark = isDark();
    if (modeSwitch) modeSwitch.checked = dark;
    if (!toggle) return;
    toggle.setAttribute('aria-pressed', String(dark));
    toggle.querySelector('use').setAttribute('href', `/assets/feather-icons.svg#${dark ? 'sun' : 'moon'}`);
  }

  const accent = () => [...root].find(name => name.startsWith('solid-accent-'))?.slice('solid-accent-'.length) || 'blue';
  function setAccent(name) {
    for (const old of [...root]) if (old.startsWith('solid-accent-')) root.remove(old);
    if (/^[a-z]+$/.test(name || '')) root.add(`solid-accent-${name}`);
    showAccent();
  }
  function showAccent() {
    for (const swatch of swatches) swatch.setAttribute('aria-pressed', String(swatch.dataset.accent === accent()));
  }

  toggle?.addEventListener('click', () => {
    const mode = isDark() ? 'light' : 'dark';
    localStorage.setItem('solid-guide-mode', mode);
    setMode(mode);
  });
  modeSwitch?.addEventListener('change', () => {
    const mode = modeSwitch.checked ? 'dark' : 'light';
    localStorage.setItem('solid-guide-mode', mode);
    setMode(mode);
  });
  for (const swatch of swatches) {
    swatch.addEventListener('click', () => {
      localStorage.setItem('solid-guide-accent', swatch.dataset.accent);
      setAccent(swatch.dataset.accent);
    });
  }
  // Follow choices made in another example page, such as the guide around an
  // embedded Contacts example.
  addEventListener('storage', event => {
    if (event.key === 'solid-guide-mode') setMode(event.newValue);
    if (event.key === 'solid-guide-accent') setAccent(event.newValue);
  });
  systemDark.addEventListener('change', showMode);
  showMode();
  showAccent();
})();
