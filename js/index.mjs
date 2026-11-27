import { enhanceFilter } from './filter.mjs';
import { enhanceLetterList } from './letter-list.mjs';
import { enhanceListDetail } from './list-detail.mjs';

const enhanced = new WeakSet();

export function init(root = document) {
  for (const element of root.querySelectorAll('[data-solid-filter], .solid-letter-list, .solid-list-detail')) {
    if (enhanced.has(element)) continue;
    if (element.matches('[data-solid-filter]')) enhanceFilter(element);
    if (element.matches('.solid-letter-list')) enhanceLetterList(element);
    if (element.matches('.solid-list-detail')) enhanceListDetail(element);
    enhanced.add(element);
  }
}
