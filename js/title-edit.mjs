// Editable titles (input.solid-title-input). Enter saves: the field loses
// focus and fires its change event. Escape puts back the title from before
// editing without a change event, and does not also close a dialog. A
// required title is never saved empty: the old title comes back and the
// change event never reaches the field.
export function enhanceTitle(input) {
  let saved = input.value;
  input.addEventListener('focus', () => { saved = input.value; });
  input.addEventListener('keydown', event => {
    if (event.isComposing) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      input.blur();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      input.value = saved;
      input.blur();
    }
  });
  // Checked on the way down to the field, before any listener on it or on
  // the page can see an empty title.
  input.ownerDocument.defaultView.addEventListener('change', event => {
    if (event.target !== input) return;
    if (input.required && !input.value.trim()) {
      input.value = saved;
      event.stopPropagation();
      return;
    }
    saved = input.value;
  }, true);
}
