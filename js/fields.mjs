// Small enhancements for form fields. Each control works without them.

// A button in a password field's group shows or hides the password. It is a
// toggle (aria-pressed) with a fixed name, such as "Show password".
export function enhanceReveal(button) {
  const input = button.closest('.solid-input-group')?.querySelector('input');
  if (!input) return;
  const icon = button.querySelector('use');
  button.hidden = false;
  button.addEventListener('click', () => {
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    button.setAttribute('aria-pressed', String(show));
    icon?.setAttribute('href', icon.getAttribute('href').replace(/#eye(-off)?$/, show ? '#eye-off' : '#eye'));
  });
}

// A slider fills its track up to the thumb (where the browser does not) and
// keeps any <output for="…"> that names it up to date.
export function enhanceSlider(input) {
  const doc = input.ownerDocument;
  const outputs = input.id ? [...doc.querySelectorAll('output')].filter(output => output.htmlFor.contains(input.id)) : [];
  function update() {
    const min = Number(input.min || 0);
    const max = Number(input.max || 100);
    input.style.setProperty('--solid-value', `${((input.valueAsNumber - min) / (max - min)) * 100}%`);
    for (const output of outputs) output.value = input.value;
  }
  input.addEventListener('input', update);
  update();
}

// Repeated values: rows come from the group's <template>. The add and remove
// buttons appear once this runs. Rows are numbered in their accessible names
// ("Email address 2"), and focus moves to the new row, or to a neighbour
// after removing one.
export function enhanceValues(group) {
  const list = group.querySelector('.solid-value-list');
  const template = group.querySelector('template');
  const add = group.querySelector('[data-solid-add]');
  const name = group.dataset.solidValues || 'Value';
  if (!list || !template || !add) return;

  const rows = () => [...list.children];
  function renumber() {
    rows().forEach((row, index) => {
      row.querySelector('input, textarea, select')?.setAttribute('aria-label', `${name} ${index + 1}`);
      row.querySelector('[data-solid-remove]')?.setAttribute('aria-label', `Remove ${name.toLowerCase()} ${index + 1}`);
    });
  }

  add.hidden = false;
  for (const remove of group.querySelectorAll('[data-solid-remove]')) remove.hidden = false;
  add.addEventListener('click', () => {
    const row = template.content.firstElementChild.cloneNode(true);
    for (const remove of row.querySelectorAll('[data-solid-remove]')) remove.hidden = false;
    list.append(row);
    renumber();
    row.querySelector('input, textarea, select')?.focus();
  });
  list.addEventListener('click', event => {
    const remove = event.target.closest('[data-solid-remove]');
    if (!remove) return;
    const row = remove.closest('li');
    const next = row.nextElementSibling || row.previousElementSibling;
    row.remove();
    renumber();
    (next?.querySelector('input, textarea, select') || add).focus();
  });
  renumber();
}
