// Keep <use href="/assets/feather-icons.svg#name"> portable. The second
// sprite lives beside the first and implements the same symbol IDs.
// A host and its early preference script can each bundle this module.
// They must share the observer so switching back always disconnects it.
const watching = Symbol.for('solid-design.iconObserver');
const pattern = /(^|\/)(?:feather|tokamak)-icons\.svg(#[-\w]+)$/;
export function getIconSet(doc = document) {
  return doc.documentElement.dataset.solidIcons === 'tokamak' ? 'tokamak' : 'feather';
}
export function setIconSet(value, doc = document) {
  const name = value === 'tokamak' ? 'tokamak' : 'feather';
  const root = doc.documentElement;
  const previous = getIconSet(doc);
  root.dataset.solidIcons = name;
  const update = use => {
    const href = use.getAttribute('href');
    if (!href) return;
    const next = href.replace(pattern, '$1'+name+'-icons.svg$2');
    if (href !== next) use.setAttribute('href',next);
  };
  doc[watching]?.disconnect();
  delete doc[watching];
  if (name==='tokamak' || previous!==name) doc.querySelectorAll('use[href]').forEach(update);
  // App renderers continue to emit the standard Feather references.
  // Observe only while overriding them. Switching back stops observation.
  if (name==='tokamak') {
    const observer = new MutationObserver(records=>{
      for (const change of records) {
        if (change.type==='attributes' && change.target.localName==='use') update(change.target);
        for (const node of change.addedNodes) {
          if (node.nodeType!==1) continue;
          if (node.localName==='use') update(node);
          else node.querySelectorAll('use[href]').forEach(update);
        }
      }
    });
    observer.observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['href']});
    doc[watching] = observer;
  }
  return name;
}
