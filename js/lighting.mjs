// One listener per document. Only the pointed control needs coordinates.
const installed = new WeakSet();
export function enhanceLighting(doc){
  if (installed.has(doc)) return;
  installed.add(doc);
  let frame=0, target, x=0, y=0;
  doc.addEventListener('pointermove',event=>{
    if(doc.documentElement.dataset.solidDesign!=='tokamak'||event.pointerType==='touch')return;
    target=event.target.closest?.('.solid-button,.solid-command,.solid-menu-item,.solid-pivot-header,.solid-row,.solid-glaze');
    if(!target)return;
    x=event.clientX; y=event.clientY;
    if(!frame)frame=doc.defaultView.requestAnimationFrame(()=>{
      frame=0;
      if(!target?.isConnected)return;
      const rect=target.getBoundingClientRect();
      target.style.setProperty('--solid-x',x-rect.left+'px');
      target.style.setProperty('--solid-y',y-rect.top+'px');
    });
  },{passive:true});
  doc.addEventListener('toggle',event=>{
    const menu=event.target;
    if(doc.documentElement.dataset.solidDesign!=='tokamak'||event.newState!=='open'||!menu.matches('.solid-menu'))return;
    const rect=menu.getBoundingClientRect();
    menu.style.setProperty('--veil-x',rect.x+rect.width/2+'px');
    menu.style.setProperty('--veil-y',rect.y+rect.height/2+'px');
  },true);
}
