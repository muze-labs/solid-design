import {rowHeights} from './row-heights.mjs'

// Window onto an ordered sequence. The host resolves stable keys
// and owns sorting, hierarchy, validation and transactions. See docs/data-grid.md.
let sequence=0;
export function createDataGrid(root, host) {
  const doc=root.ownerDocument, prefix='solid-grid-'+(++sequence)+'-';
  const node=(tag,role,cls)=>{
    const el=doc.createElement(tag);
    if(role) el.setAttribute('role',role);
    if(cls) el.className=cls;
    return el;
  };
  const head=node('div','row','solid-grid-head');
  const body=node('div','rowgroup','solid-grid-body');
  root.classList.add('solid-data-grid');
  root.setAttribute('role',host.toggle?'treegrid':'grid');
  root.setAttribute('aria-multiselectable','true');
  root.tabIndex=0;
  head.setAttribute('aria-rowindex',1);
  root.replaceChildren(head,body);
  const group=node('div','presentation','solid-grid-window');
  body.append(group);
  let from=0;
  let sticky=host.scrolling!=='continuous';
  body.dataset.scrolling=sticky?'sticky':'continuous';
  function setScrolling(mode){
    if(mode!=='sticky' && mode!=='continuous') throw TypeError('Unknown grid scrolling mode');
    sticky=mode==='sticky';
    body.dataset.scrolling=mode;
    if(root.clientHeight) paint();
  }
  function placeGroup(){
    if(!rows.length) return;
    if(!sticky){
      group.style.top=top(from)+'px';
      group.style.height='';
      return;
    }
    // Hold the first record still until the next boundary. Allow movement
    // inside an oversized record and align the very last page to its end.
    const available=viewport(), y=root.scrollTop, total=top(rows.length);
    const start=top(from), inside=Math.max(0,y-start);
    const excess=Math.max(0,top(from+1)-start-available);
    const shift=y+available>=total-.5 ? Math.max(0,total-available-start) : Math.min(inside,excess);
    group.style.top=(height-shift)+'px';
    group.style.height=Math.min(total,available+shift)+'px';
  }
  let rows=[], cols=[], indexes=new Map(), rendered=new Map(), height=46;
  let active, anchor, editor, frame;
  // Body coordinates exclude the sticky header. In variable mode only
  // mounted rows are measured. Keep the top record or the bottom edge fixed.
  let sizes, measured=false, width=0;
  const top=i=>sizes ? sizes.top(i) : i*height;
  const rowAt=y=>sizes ? sizes.at(y) : Math.max(0,Math.floor(y/height));
  const viewport=()=>Math.max(1,root.clientHeight-height);
  function bookmark(){
    const y=root.scrollTop, i=rowAt(y);
    return {i,fraction:(y-top(i))/Math.max(1,top(i+1)-top(i)),bottom:y>0 && y+viewport()>=top(rows.length)-1};
  }
  function position(mark){
    body.style.height=top(rows.length)+'px';
    if(mark && rows.length){
      const i=Math.min(mark.i,rows.length-1);
      const y=mark.bottom ? top(rows.length)-viewport() :
        top(i)+Math.min(mark.fraction*(top(i+1)-top(i)),top(i+1)-top(i)-1);
      if(Math.abs(y-root.scrollTop)>.5) root.scrollTop=y;
    }
    if(rendered.size) placeGroup();
  }
  function resetLayout(mark){
    width=root.clientWidth;
    sizes=measured ? rowHeights(rows.length,Math.round(height*1.8)) : null;
    position(mark);
  }
  function reconcile(){
    if(!sizes || !root.clientHeight) return;
    const mark=bookmark();
    let changed=false;
    for(const [i,tr] of rendered){
      if(sizes.set(i,tr.getBoundingClientRect().height)) changed=true;
    }
    if(changed){
      position(mark);
      // A set of shorter rows may have exposed another row at the bottom.
      scroll();
    }
  }
  const rowObserver=new ResizeObserver(reconcile);
  const pos=p=>[indexes.get(p?.id),cols.findIndex(c=>c.key===p?.key)];
  const point=(r,c)=>({id:rows[r].id,key:cols[c].key});
  const cellId=(r,c)=>prefix+r+'-'+c;
  const editable=(r,c)=>!!cols[c]?.edit && rows[r]?.expanded==null &&
    (host.editable?.(rows[r],cols[c])??true);
  function range(){
    const [r,c]=pos(active), [a,b]=pos(anchor||active);
    return {top:Math.min(r,a),left:Math.min(c,b),bottom:Math.max(r,a),right:Math.max(c,b)};
  }
  function announce(){
    const [r,c]=pos(active);
    host.select?.(rows[r],cols[c],range(),!!editor);
  }
  function drawRow(row,r){
    const tr=node('div','row');
    if(measured) rowObserver.observe(tr);
    tr.setAttribute('aria-rowindex',r+2);
    if(row.level) tr.setAttribute('aria-level',row.level);
    if(row.expanded!=null){
      tr.dataset.branch='';
      tr.setAttribute('aria-expanded',row.expanded);
    }
    cols.forEach((col,c)=>{
      const td=node('div','gridcell');
      td.id=cellId(r,c);
      td.dataset.r=r;
      td.dataset.c=c;
      td.toggleAttribute('data-number',!!col.numeric);
      td.setAttribute('aria-readonly',!editable(r,c));
      const label=node('span');
      label.textContent=host.display(row,col);
      td.title=label.textContent;
      td.append(label);
      host.decorate?.(td,row,col);
      tr.append(td);
    });
    return tr;
  }
  function paint(){
    const first=Math.max(0,rowAt(root.scrollTop)-(sticky?0:3));
    const count=sizes ? rowAt(root.scrollTop+viewport())-first+5 : Math.ceil(root.clientHeight/height)+7;
    // An optional model supplies a slice and can request a later paint.
    // Backfilled last pages can begin before the requested offset.
    const slice=host.window?.(rows,first,count,scroll);
    const offset=slice?.length ? indexes.get(slice[0].id) : first;
    const start=sticky?first:offset;
    const end=Math.min(rows.length,offset+(slice?.length ?? count));
    from=start;
    const [r,c]=pos(active), box=range();
    // Keep an active editor and the accessibility target alive offscreen.
    const wanted=new Set();
    if(r!=null && r<start) wanted.add(r);
    for(let i=start;i<end;i++) wanted.add(i);
    if(r!=null) wanted.add(r);
    for(const [i,tr] of rendered) if(!wanted.has(i)){rowObserver.unobserve(tr);tr.remove();rendered.delete(i)}
    let previous=null;
    for(const i of wanted){
      let tr=rendered.get(i);
      if(!tr){
        tr=drawRow(rows[i],i);
        rendered.set(i,tr);
        group.insertBefore(tr,previous?previous.nextSibling:group.firstChild);
      }
      tr.toggleAttribute('data-parked',i<start || i>=end);
      previous=tr;
      [...tr.children].forEach((td,j)=>{
        td.toggleAttribute('data-active',i===r && j===c);
        td.setAttribute('aria-selected',i>=box.top && i<=box.bottom && j>=box.left && j<=box.right);
      });
    }
    placeGroup();
    reconcile();
    if(r==null) root.removeAttribute('aria-activedescendant');
    else root.setAttribute('aria-activedescendant',cellId(r,c));
  }
  function reveal(){
    const [r,c]=pos(active);
    if(r==null || !root.clientHeight) return;
    // A long jump can land on an estimate. Recheck after mounting the row.
    for(let pass=0;pass<(measured?2:1);pass++){
      const y=root.scrollTop, start=top(r),end=top(r+1);
      const visibleTop=sticky ? top(rowAt(y)) : y;
      if(start<visibleTop || end-start>viewport() || (start<y && y+viewport()>=top(rows.length)-.5))
        root.scrollTop=sticky?Math.ceil(start):start;
      else if(end>visibleTop+viewport()){
        const target=end-viewport(), first=rowAt(target);
        // Rounding down here would leave the chosen cell partly hidden.
        root.scrollTop=sticky && top(first)<target ? Math.ceil(top(first+1)) : target;
      }
      else if(pass) break;
      paint();
    }
    const cell=rendered.get(r).children[c], first=head.firstChild;
    const edge=root.getBoundingClientRect().left+root.clientLeft;
    const pinned=getComputedStyle(first).position==='sticky';
    const left=edge+(c && pinned?first.offsetWidth:0),right=edge+root.clientWidth;
    const rect=cell.getBoundingClientRect();
    if(!c && pinned) root.scrollLeft=0;
    else if(rect.left<left) root.scrollLeft+=rect.left-left;
    else if(rect.right>right) root.scrollLeft+=rect.right-right;
  }
  function choose(r,c,extend=false){
    if(!rows.length) return;
    active=point(Math.max(0,Math.min(rows.length-1,r)),Math.max(0,Math.min(cols.length-1,c)));
    if(!extend) anchor=active;
    root.focus({preventScroll:true});
    reveal(); announce();
  }
  function measure(){
    const size=head.getBoundingClientRect().height;
    if(!size) return;
    if(size!==height || (measured && width!==root.clientWidth)){
      const mark=bookmark();
      height=size;
      resetLayout(mark);
    }
    paint();
  }
  function update(next,columns,sort,{reset=false,focus=false,preferred,measureRows=false}={}){
    if(editor) throw Error('Finish the active cell before changing the view.');
    const mark=reset ? null : bookmark();
    measured=measureRows;
    root.toggleAttribute('data-measure-rows',measured);
    const [old]=pos(active);
    const oldParent=rows[old]?.parent;
    rows=next; cols=columns;
    indexes=new Map(rows.map((row,i)=>[row.id,i]));
    root.setAttribute('aria-rowcount',rows.length+1);
    root.setAttribute('aria-colcount',cols.length);
    root.style.setProperty('--grid-columns',cols.map((c,i)=>i?c.width+'rem':'minmax('+c.width+'rem,1fr)').join(' '));
    root.style.setProperty('--grid-min',cols.reduce((sum,c)=>sum+c.width,0)+'rem');
    head.replaceChildren();
    for(const col of cols){
      const th=node('div','columnheader'),button=node('button');
      th.toggleAttribute('data-number',!!col.numeric);
      button.type='button';
      button.textContent=col.label;
      if(sort?.key===col.key) th.setAttribute('aria-sort',sort.direction===1?'ascending':'descending');
      if(host.sort){
        button.title='Sort by '+col.label;
        button.onclick=()=>{
          if(!finish()) return;
          host.sort(col);
          head.children[cols.indexOf(col)]?.firstChild.focus({preventScroll:true});
        };
        th.append(button);
      }else th.textContent=col.label;
      head.append(th);
    }
    rowObserver.disconnect();rendered.clear();group.replaceChildren();
    from=0;
    group.style.top=group.style.height='';
    resetLayout(mark);
    if(reset) root.scrollTo(0,0);
    const desired=preferred||(reset?null:active);
    const i=reset?0:indexes.get(desired?.id)??indexes.get(oldParent)??Math.min(old??0,rows.length-1);
    active=rows.length?point(i,Math.max(0,cols.findIndex(c=>c.key===desired?.key))):null;
    anchor=active;
    root.removeAttribute('aria-activedescendant');
    measure();
    if(focus){root.focus({preventScroll:true});reveal()}
    announce();
  }
  function commit(cells){
    try {host.commit(cells);return true}
    catch(error){host.error(error.message);return false}
  }
  function finish(cancel=false){
    if(!editor) return true;
    const input=editor,td=input.parentNode;
    const [r,c]=pos(active);
    editor=null;
    if(!cancel && !commit([{...active,text:input.value}])){
      editor=input;td.dataset.invalid='';input.setAttribute('aria-invalid','true');
      reveal();input.focus({preventScroll:true});
      return false;
    }
    if(td.isConnected){
      const tr=drawRow(rows[r],r);
      rowObserver.unobserve(rendered.get(r));
      rendered.get(r).replaceWith(tr);rendered.set(r,tr);
      paint();
      if(cancel) host.error('');
      announce();
    }
    return true;
  }
  function edit(initial){
    if(!active || editor) return;
    const [r,c]=pos(active), row=rows[r],col=cols[c];
    if(!editable(r,c)){
      if(row.expanded!=null) host.toggle(row);
      else host.explain?.(row,col);
      return;
    }
    anchor=active;reveal();
    const td=rendered.get(r).children[c];
    const input=node(col.choices?'select':'input');
    if(col.choices) for(const value of col.choices) input.add(new Option(value,value));
    else if(col.numeric) input.inputMode='decimal';
    input.setAttribute('aria-label',col.label);
    input.value=initial!=null && !col.choices ? initial:host.read(row,col);
    if(measured) td.parentNode.style.minHeight=(top(r+1)-top(r))+'px';
    td.replaceChildren(input);editor=input;
    input.focus({preventScroll:true});
    if(initial==null) input.select?.();
    announce();
  }
  function onClick(event){
    const cell=event.target.closest('[role=gridcell]');
    if(!cell || editor?.contains(event.target)) return;
    const id=rows[+cell.dataset.r].id, key=cols[+cell.dataset.c].key;
    if(!finish() || !indexes.has(id)) return;
    const r=indexes.get(id),c=cols.findIndex(col=>col.key===key);
    const again=active?.id===id && active.key===key && doc.activeElement===root;
    choose(r,c,event.shiftKey);
    if(event.shiftKey) return;
    if(rows[r].expanded!=null && !c) host.toggle(rows[r]);
    else if(event.detail===2 || again) edit();
    else if(!editable(r,c)) host.explain?.(rows[r],cols[c]);
  }
  function keydown(e){
    if(e.isComposing || !active || head.contains(e.target)) return;
    const [r,c]=pos(active), k=e.key, mod=e.ctrlKey||e.metaKey;
    if(editor){
      if(!['Escape','Enter','Tab'].includes(k)) return;
      e.preventDefault();
      if(finish(k==='Escape')){
        const [i,j]=pos(active);
        root.focus({preventScroll:true});
        if(k==='Tab' && i!=null){
          const step=e.shiftKey?-1:1;
          for(let n=i*cols.length+j+step;n>=0&&n<rows.length*cols.length;n+=step){
            const a=Math.floor(n/cols.length),b=n%cols.length;
            if(editable(a,b)){choose(a,b);break}
          }
        }
      }
      return;
    }
    const row=rows[r];
    const page=Math.max(1,Math.floor(root.clientHeight/height)-2);
    let next;
    if(!c && !e.shiftKey && row.expanded!=null && (k===' ' || k==='ArrowRight'&&!row.expanded || k==='ArrowLeft'&&row.expanded)){
      e.preventDefault();host.toggle(row);return;
    }
    switch(k){
      case 'ArrowDown': next=[r+1,c];break;
      case 'ArrowUp': next=[r-1,c];break;
      case 'ArrowLeft': next=!c && row.parent && !e.shiftKey?[indexes.get(row.parent),0]:[r,c-1];break;
      case 'ArrowRight': next=[r,c+1];break;
      case 'PageUp': next=[sizes?Math.min(r-1,rowAt(top(r)-viewport())):r-page,c];break;
      case 'PageDown': next=[sizes?Math.max(r+1,rowAt(top(r)+viewport())):r+page,c];break;
      case 'Home': next=[mod?0:r,0];break;
      case 'End': next=[mod?rows.length-1:r,cols.length-1];break;
      case 'Escape': next=[r,c];break;
      case 'F2': case 'Enter': e.preventDefault();edit();return;
      default:
        if(!mod && !e.altKey && k.length===1 && editable(r,c)){e.preventDefault();edit(k)}
        return;
    }
    e.preventDefault();choose(...next,e.shiftKey);
  }
  function copy(e){
    if(editor || !active || e.target!==root) return;
    const {top,left,bottom,right}=range();
    const text=rows.slice(top,bottom+1).map(row=>cols.slice(left,right+1)
      .map(col=>host.read(row,col)).join('\t')).join('\n');
    e.preventDefault();e.clipboardData.setData('text/plain',text);
  }
  function paste(e){
    if(editor || !active || e.target!==root) return;
    e.preventDefault();
    const {top,left}=range();
    const changes=[];
    const lines=e.clipboardData.getData('text/plain').replace(/\r/g,'').replace(/\n$/,'').split('\n');
    for(const [i,line] of lines.entries()) for(const [j,text] of line.split('\t').entries()){
      if(!rows[top+i] || !cols[left+j] || !editable(top+i,left+j))
        return host.error('The paste would cross a read-only cell or the edge of the grid.');
      changes.push({...point(top+i,left+j),text});
    }
    commit(changes);
  }
  const events=new AbortController();
  const observer=new ResizeObserver(measure);
  observer.observe(root);observer.observe(head);
  function scroll(){if(!frame) frame=requestAnimationFrame(()=>{frame=null;paint()})}
  for(const [type,fn] of Object.entries({scroll,click:onClick,keydown,copy,paste}))
    root.addEventListener(type,fn,{signal:events.signal});
  return {update,edit,finish,setScrolling,get active(){return active},get editing(){return !!editor},
    go(id,key){if(finish() && indexes.has(id)) choose(indexes.get(id),cols.findIndex(c=>c.key===key))},
    destroy(){rowObserver.disconnect();observer.disconnect();events.abort();cancelAnimationFrame(frame)}};
}
