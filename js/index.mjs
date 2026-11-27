import { enhanceDialog } from './dialog.mjs';
import { enhanceFilter } from './filter.mjs';
import { enhanceLetterList } from './letter-list.mjs';
import { enhanceListDetail } from './list-detail.mjs';
import { enhanceMenu } from './menu.mjs';
import { enhanceSelectionBar } from './selection-bar.mjs';

export { notify } from './toast.mjs';
export { closeDialog } from './dialog.mjs';
export { placeFloatingBar } from './selection-bar.mjs';

const enhanced = new WeakSet();

export function init(root = document) {
  for (const element of root.querySelectorAll('[data-solid-filter], .solid-letter-list, .solid-list-detail, .solid-menu[popover][id], dialog.solid-form-dialog, [data-solid-selection-bar]')) {
    if (enhanced.has(element)) continue;
    if (element.matches('[data-solid-filter]')) enhanceFilter(element);
    if (element.matches('.solid-letter-list')) enhanceLetterList(element);
    if (element.matches('.solid-list-detail')) enhanceListDetail(element);
    if (element.matches('.solid-menu')) enhanceMenu(element);
    if (element.matches('dialog.solid-form-dialog')) enhanceDialog(element);
    if (element.matches('[data-solid-selection-bar]')) enhanceSelectionBar(element);
    enhanced.add(element);
  }
}
