// Example pages only: the light/dark switch (a corner button, a switch or
// three choices in preferences) and the accent colour choice. Both
// set a class on <html> (The DS mode class, solid-accent-<name>), which
// .solid-theme follows (a colour of one's own goes on .solid-theme itself), and are remembered across the example pages. A short
// script in each page's <head> applies saved choices before the first paint.
(() => {
  const root = document.documentElement.classList;
  const systemDark = matchMedia('(prefers-color-scheme: dark)');
  const toggle = document.querySelector('[data-mode-toggle]');
  const modeSwitch = document.querySelector('input[data-mode-switch]');
  const modeChoices = document.querySelectorAll('input[data-mode-choice]');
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
    const chosen = root.contains('ds-darkmode') ? 'dark' : root.contains('ds-lightmode') ? 'light' : 'system';
    for (const choice of modeChoices) choice.checked = choice.value === chosen;
    if (!toggle) return;
    toggle.setAttribute('aria-pressed', String(dark));
    toggle.querySelector('use').setAttribute('href', `/assets/feather-icons.svg#${dark ? 'sun' : 'moon'}`);
  }

  // A colour outside the palette (a hex value) goes on the themed element
  // itself, with solid-accent-custom, as for an embed.
  const themed = () => document.querySelector('.solid-theme');
  const isColour = value => /^#[0-9a-f]{6}$/i.test(value || '');
  const accent = () => themed()?.classList.contains('solid-accent-custom')
    ? themed().style.getPropertyValue('--solid-accent')
    : [...root].find(name => name.startsWith('solid-accent-'))?.slice('solid-accent-'.length) || 'blue';
  function setAccent(name) {
    for (const old of [...root]) if (old.startsWith('solid-accent-')) root.remove(old);
    themed()?.classList.remove('solid-accent-custom');
    themed()?.style.removeProperty('--solid-accent');
    if (isColour(name)) {
      themed()?.classList.add('solid-accent-custom');
      themed()?.style.setProperty('--solid-accent', name);
    } else if (/^[a-z]+$/.test(name || '')) root.add(`solid-accent-${name}`);
    showAccent();
  }
  function showAccent() {
    for (const swatch of swatches) {
      if (swatch.type === 'radio') swatch.checked = swatch.dataset.accent === accent();
      else swatch.setAttribute('aria-pressed', String(swatch.dataset.accent === accent()));
    }
    // A colour of one's own shows as a tile of its own in the picker.
    const picker = document.querySelector('[data-accent-picker]');
    if (!picker || !isColour(accent())) return;
    let radio = [...picker.querySelectorAll('input[type="radio"]')].find(each => !each.dataset.accent && each.value === accent());
    if (!radio) {
      const other = picker.querySelector('.solid-colour-other');
      other.insertAdjacentHTML('beforebegin', `<label class="solid-colour solid-colour-added" style="--solid-colour: ${accent()}" title="${accent()}"><input type="radio" name="accent" value="${accent()}" aria-label="${accent()}"></label>`);
      radio = other.previousElementSibling.querySelector('input');
    }
    radio.checked = true;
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
  for (const choice of modeChoices) {
    choice.addEventListener('change', () => {
      if (choice.value === 'system') localStorage.removeItem('solid-guide-mode');
      else localStorage.setItem('solid-guide-mode', choice.value);
      setMode(choice.value === 'system' ? null : choice.value);
    });
  }
  for (const swatch of swatches) {
    if (swatch.type === 'radio') continue;
    swatch.addEventListener('click', () => {
      localStorage.setItem('solid-guide-accent', swatch.dataset.accent);
      setAccent(swatch.dataset.accent);
    });
  }
  // In a colour picker, a palette tile names its accent; a colour added with
  // the device's colour dialog is its value.
  document.querySelector('[data-accent-picker]')?.addEventListener('change', event => {
    if (event.target.type !== 'radio') return;
    const chosen = event.target.dataset.accent || event.target.value;
    localStorage.setItem('solid-guide-accent', chosen);
    setAccent(chosen);
  });
  // Follow choices made in another example page, such as the guide around an
  // embedded Contacts example.
  addEventListener('storage', event => {
    if (event.key === 'solid-guide-mode') setMode(event.newValue);
    if (event.key === 'solid-guide-accent') setAccent(event.newValue);
  });
  systemDark.addEventListener('change', showMode);
  showMode();
  const saved = localStorage.getItem('solid-guide-accent');
  if (isColour(saved)) setAccent(saved); else showAccent();
})();
