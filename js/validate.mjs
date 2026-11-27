// Form checking with an error summary, for a form marked data-solid-validate.
// The browser's own checks (required, type, pattern…) decide what is wrong.
// On a failed save each message appears under its field, the form's summary
// ([data-solid-error-summary], with an empty .solid-error-summary-list) lists
// the fields as links, and focus moves to the summary. A field's message goes
// once it is fixed. Without this script the browser shows its own messages.
let generated = 0;

export function enhanceValidation(form) {
  const doc = form.ownerDocument;
  const summary = form.querySelector('[data-solid-error-summary]');
  const list = summary?.querySelector('.solid-error-summary-list');
  const errors = new WeakMap();
  form.noValidate = true;

  const idOf = element => element.id || (element.id = `solid-field-${++generated}`);
  function labelOf(field) {
    const label = field.labels?.[0];
    if (!label) return field.getAttribute('aria-label') || field.name;
    const copy = label.cloneNode(true);
    for (const note of copy.querySelectorAll('.solid-label-note')) note.remove();
    return copy.textContent.trim();
  }

  function showError(field) {
    field.setAttribute('aria-invalid', 'true');
    let error = errors.get(field);
    if (!error) {
      error = doc.createElement('p');
      error.className = 'solid-error';
      error.id = `${idOf(field)}-error`;
      (field.closest('.solid-input-group, .solid-value-row') || field).after(error);
      field.setAttribute('aria-describedby', `${field.getAttribute('aria-describedby') || ''} ${error.id}`.trim());
      errors.set(field, error);
    }
    error.textContent = field.validationMessage;
    error.hidden = false;
  }
  function clearError(field) {
    field.removeAttribute('aria-invalid');
    const error = errors.get(field);
    if (error) error.hidden = true;
    list?.querySelector(`a[href="#${CSS.escape(field.id)}"]`)?.closest('li').remove();
    if (summary && list && !list.children.length) summary.hidden = true;
  }

  form.addEventListener('submit', event => {
    if (event.submitter?.formNoValidate) return;
    const fields = [...form.elements].filter(element => element.willValidate);
    const invalid = fields.filter(field => !field.validity.valid);
    for (const field of fields) {
      if (invalid.includes(field)) showError(field);
      else if (field.getAttribute('aria-invalid') === 'true') clearError(field);
    }
    if (!invalid.length) return;
    event.preventDefault();
    if (!summary || !list) {
      invalid[0].focus();
      return;
    }
    list.replaceChildren(...invalid.map(field => {
      const item = doc.createElement('li');
      const link = doc.createElement('a');
      link.href = `#${idOf(field)}`;
      link.textContent = `${labelOf(field)}: ${field.validationMessage}`;
      item.append(link);
      return item;
    }));
    summary.hidden = false;
    summary.tabIndex = -1;
    summary.focus();
  });

  // Clear a message as soon as its field is right.
  const recheck = event => {
    const field = event.target;
    if (field.getAttribute?.('aria-invalid') === 'true' && field.validity?.valid) clearError(field);
  };
  form.addEventListener('input', recheck);
  form.addEventListener('change', recheck);

  // A link in the summary focuses its field, which a fragment link does not.
  summary?.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    const field = link && doc.getElementById(decodeURIComponent(link.hash.slice(1)));
    if (!field) return;
    event.preventDefault();
    field.focus();
  });
}
