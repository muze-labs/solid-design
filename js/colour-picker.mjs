// Colour pickers (.solid-colour-picker). The last tile's colour input opens
// the device's own colour dialog, starting at the chosen colour. The colour
// it gives becomes a tile of its own, before that last tile, and is chosen:
// its radio fires change as a tile chosen by hand would.
export function enhanceColourPicker(picker) {
  const other = picker.querySelector('input[type="color"]');
  if (!other) return;
  const chosen = () => picker.querySelector('input[type="radio"]:checked');
  other.addEventListener('click', () => {
    if (/^#[0-9a-f]{6}$/i.test(chosen()?.value || '')) other.value = chosen().value;
  });
  // The dialog's own change is not the picker's: only the radio speaks.
  other.addEventListener('input', event => event.stopPropagation());
  other.addEventListener('change', event => {
    event.stopPropagation();
    const value = other.value.toLowerCase();
    const radios = [...picker.querySelectorAll('input[type="radio"]')];
    let radio = radios.find(each => each.value.toLowerCase() === value);
    if (!radio) {
      const tile = picker.ownerDocument.createElement('label');
      tile.className = 'solid-colour solid-colour-added';
      tile.style.setProperty('--solid-colour', value);
      tile.title = value;
      radio = picker.ownerDocument.createElement('input');
      radio.type = 'radio';
      radio.name = radios[0]?.name || other.name || 'colour';
      radio.value = value;
      radio.setAttribute('aria-label', value);
      tile.append(radio);
      other.closest('.solid-colour').before(tile);
    }
    radio.checked = true;
    radio.focus();
    radio.dispatchEvent(new Event('change', { bubbles: true }));
  });
}
