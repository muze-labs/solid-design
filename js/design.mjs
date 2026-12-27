import { designLanguages } from './languages.mjs';
import { setIconSet } from './icons.mjs';

// The host owns persistence. It can call this before paint or on a preference
// change. Leave unmarked stylesheets and all unrelated root attributes alone.
export function getDesignLanguage(doc = document) {
  const value = doc.documentElement.dataset.solidDesign;
  return Object.hasOwn(designLanguages, value) ? value : 'metro';
}
export function setDesignLanguage(value, doc = document) {
  const language = typeof value === 'string' && Object.hasOwn(designLanguages, value) ? value : 'metro';
  const root = doc.documentElement;
  const previous = root.dataset.solidDesign;
  const sheets = doc.querySelectorAll('link[rel="stylesheet"][data-solid-sheet]');
  if (sheets.length && ![...sheets].some(s => s.dataset.solidSheet === language)) {
    throw new Error('Missing stylesheet for ' + language);
  }
  for (const sheet of sheets) {
    const media = sheet.dataset.solidSheet.split(/\s+/).includes(language) ? 'all' : 'not all';
    if (sheet.media !== media) sheet.media = media;
  }
  root.dataset.solidDesign = language;
  setIconSet(designLanguages[language], doc);
  if (previous !== language) {
    doc.dispatchEvent(new CustomEvent('solid-design-change', { detail: {language, previous} }));
  }
  return language;
}
