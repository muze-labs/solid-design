export { createDataGrid } from './data-grid.mjs';
import { enhanceTrail } from './trail.mjs';
import { enhanceComparison } from './comparison.mjs';
import { enhanceWorkspace } from './workspace.mjs';
import { enhanceCommandRow } from './context-tools.mjs';
import { enhanceLighting } from './lighting.mjs';
import { enhanceCorner } from './app.mjs';
import { enhanceBreadcrumbs } from './breadcrumbs.mjs';
import { enhanceDialog } from './dialog.mjs';
import { enhanceFilter } from './filter.mjs';
import { enhanceReveal, enhanceSlider, enhanceValues } from './fields.mjs';
import { enhanceSemanticZoom } from './semantic-zoom.mjs';
import { enhanceListDetail } from './list-detail.mjs';
import { enhanceMenu } from './menu.mjs';
import { enhancePivot } from './pivot.mjs';
import { enhanceReorder } from './reorder.mjs';
import { enhanceRowMenus } from './row-actions.mjs';
import { enhanceView } from './view.mjs';
import { enhanceTitle } from './title-edit.mjs';
import { enhanceSidePanel } from './side-panel.mjs';
import { enhanceSelectionBar } from './selection-bar.mjs';
import { enhanceValidation } from './validate.mjs';
import { enhanceColourPicker } from './colour-picker.mjs';
import { enhanceCommentsToggle } from './comments.mjs';

export { getIconSet, setIconSet } from './icons.mjs';
export { designLanguages } from './languages.mjs';
export { getDesignLanguage, setDesignLanguage } from './design.mjs';
export { notify } from './toast.mjs';
export { closeDialog } from './dialog.mjs';
export { placeFloatingBar } from './selection-bar.mjs';
export { removeWithUndo } from './row-actions.mjs';

const enhanced = new WeakSet();

export function init(root = document) {
  enhanceLighting(root.ownerDocument || root);
  enhanceRowMenus(root.ownerDocument || root);
  const selector = [
    '[data-solid-filter]',
    '.solid-semantic-zoom',
    '.solid-list-detail',
    '.solid-menu[popover][id]',
    'dialog.solid-form-dialog',
    '[data-solid-selection-bar]',
    '[data-solid-reveal]',
    'input.solid-slider',
    '[data-solid-values]',
    'form[data-solid-validate]',
    '.solid-pivot',
    '[data-solid-reorder]',
    'nav.solid-breadcrumbs',
    '.solid-view',
    'input.solid-title-input',
    '[data-solid-scroll-row]',
    '[data-solid-workspace]',
    '[data-solid-comparison]',
    '[data-solid-trail]',
    '.solid-side[id]',
    '.solid-colour-picker',
    '[data-solid-comments-toggle]',
    '.solid-app > .solid-app-corner'
  ].join(', ');
  for (const element of root.querySelectorAll(selector)) {
    if (enhanced.has(element)) continue;
    if (element.matches('.solid-app > .solid-app-corner')) enhanceCorner(element);
    if (element.matches('[data-solid-filter]')) enhanceFilter(element);
    if (element.matches('.solid-semantic-zoom')) enhanceSemanticZoom(element);
    if (element.matches('.solid-list-detail')) enhanceListDetail(element);
    if (element.matches('.solid-menu')) enhanceMenu(element);
    if (element.matches('dialog.solid-form-dialog')) enhanceDialog(element);
    if (element.matches('[data-solid-selection-bar]')) enhanceSelectionBar(element);
    if (element.matches('[data-solid-reveal]')) enhanceReveal(element);
    if (element.matches('input.solid-slider')) enhanceSlider(element);
    if (element.matches('[data-solid-values]')) enhanceValues(element);
    if (element.matches('form[data-solid-validate]')) enhanceValidation(element);
    if (element.matches('.solid-pivot')) enhancePivot(element);
    if (element.matches('[data-solid-reorder]')) enhanceReorder(element);
    if (element.matches('nav.solid-breadcrumbs')) enhanceBreadcrumbs(element);
    if (element.matches('.solid-view')) enhanceView(element);
    if (element.matches('input.solid-title-input')) enhanceTitle(element);
    if (element.matches('.solid-side[id]')) enhanceSidePanel(element);
    if (element.matches('.solid-colour-picker')) enhanceColourPicker(element);
    if (element.matches('[data-solid-comments-toggle]')) enhanceCommentsToggle(element);
    if (element.matches('[data-solid-scroll-row]')) enhanceCommandRow(element);
    if (element.matches('[data-solid-workspace]')) enhanceWorkspace(element);
    if (element.matches('[data-solid-comparison]')) enhanceComparison(element);
    if (element.matches('[data-solid-trail]')) enhanceTrail(element);
    enhanced.add(element);
  }
}
