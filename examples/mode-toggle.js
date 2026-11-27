// Example pages only: a light/dark switch. It sets The DS mode class on <html>,
// which .solid-theme follows, and remembers the choice. A short script in each
// page's <head> applies a saved choice before the first paint.
(() => {
  const toggle = document.querySelector('[data-mode-toggle]');
  if (!toggle) return;
  const systemDark = matchMedia('(prefers-color-scheme: dark)');
  const rootClasses = document.documentElement.classList;
  const isDark = () => rootClasses.contains('ds-darkmode') || (!rootClasses.contains('ds-lightmode') && systemDark.matches);

  function showMode() {
    const dark = isDark();
    toggle.setAttribute('aria-pressed', String(dark));
    toggle.querySelector('use').setAttribute('href', `/assets/feather-icons.svg#${dark ? 'sun' : 'moon'}`);
  }

  toggle.addEventListener('click', () => {
    const mode = isDark() ? 'light' : 'dark';
    rootClasses.remove('ds-lightmode', 'ds-darkmode');
    rootClasses.add(`ds-${mode}mode`);
    localStorage.setItem('solid-guide-mode', mode);
    showMode();
  });
  systemDark.addEventListener('change', showMode);
  showMode();
})();
