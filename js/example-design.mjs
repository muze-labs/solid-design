// Example website adapter, bundled into a tiny parser-blocking head script.
// A Workbench host can instead call the same API with its own preferences.
import {getDesignLanguage,setDesignLanguage} from './design.mjs';
const hosted = document.currentScript.hasAttribute('data-host-design') && window !== top;
const key = 'solid-guide-design';
async function restore() {
  if (hosted) return;
  let saved;
  try { saved = localStorage.getItem(key); } catch { /* sandboxed frame */ }
  const first = !document.documentElement.dataset.solidDesign;
  try {
    await setDesignLanguage(saved);
  } catch (error) {
    console.error(error);
    if (first && getDesignLanguage() !== 'metro') await setDesignLanguage('metro').catch(console.error);
    sync();
  }
}
async function choose(value) {
  let design;
  try {
    design = await setDesignLanguage(value);
  } catch (error) {
    console.error(error);
    sync();
    return;
  }
  if (!design) return;
  try { localStorage.setItem(key, design); } catch { /* current page only */ }
}
function sync() {
  const language = getDesignLanguage();
  for (const button of document.querySelectorAll('[data-design-choice]')) {
    button.setAttribute('aria-pressed',String(button.dataset.designChoice === language));
  }
  for (const control of document.querySelectorAll('select[data-design-picker]')) control.value = language;
}
restore();
document.addEventListener('DOMContentLoaded', sync);
document.addEventListener('solid-design-change',sync);
document.addEventListener('click',event=>{
  const button = event.target.closest('[data-design-choice]');
  if (button) choose(button.dataset.designChoice);
});
document.addEventListener('change',event=>{
  if (event.target.matches('select[data-design-picker]')) choose(event.target.value);
}, true);
addEventListener('storage', event=>{ if (!event.key || event.key===key) restore(); });
addEventListener('pageshow', event=>{ if (event.persisted) restore(); });
window.SolidExampleDesign = {get:getDesignLanguage, set:hosted ? setDesignLanguage : choose};
