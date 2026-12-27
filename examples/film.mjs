import {programme,project,value,plan,apply,posterChange,screens} from './film-data.mjs';

const money = new Intl.NumberFormat('en-IE',{style:'currency',currency:'EUR'});
const number = new Intl.NumberFormat('en-GB');
const columns=[
  {key:'title',label:'Film',width:15,edit:true},
  {key:'time',label:'Time',width:6,edit:true},
  {key:'screen',label:'Screen',width:7.5,edit:true,choices:screens},
  {key:'visitors',label:'Visitors',width:6,edit:true,numeric:true},
  {key:'free',label:'Free',width:5,edit:true,numeric:true},
  {key:'price',label:'Price',width:6,edit:true,numeric:true},
  {key:'takings',label:'Takings',width:8,numeric:true}
];
const fresh=()=>({query:'',screen:'',closed:new Set(),sort:null});
function mount(desk,filmModel){
  const $=s=>desk.querySelector(s);
  const el=k=>$('[data-'+k+']');
  const search=$('input[type=search]'), screen=el('screen'), volume=el('volume');
  const root=el('mount'), hint=el('hint');
  const caption=desk.closest('main')?.querySelector('.festival-art div');
  const festivalCaption=caption?.textContent;
  const engine=el('model'), url=new URL(location.href);
  if(caption && url.searchParams.get('sample')==='large') volume.value='large';
  let notes=!!caption && url.searchParams.get('rows')==='synopses';
  let flow=caption && url.searchParams.get('model')==='original' ? null : filmModel();
  engine.value=flow?'simplyflow':'original';
  const scrolling=el('scrolling-mode');
  scrolling.value=caption && url.searchParams.get('scroll')==='continuous'?'continuous':'sticky';
  const samples=new Map();
  let view=fresh(), state, result, hidden=new Set();
  const dataset=()=>{
    if(!samples.has(volume.value)) samples.set(volume.value,{source:programme(volume.value==='large'),undo:[],redo:[]});
    state=samples.get(volume.value);
    if(caption) caption.textContent=volume.value==='large'?'Synthetic archive · 100,000 screenings':festivalCaption;
  };
  dataset();
  const clearError=()=>{hint.removeAttribute('data-error');hint.textContent=''};
  function error(message){
    clearError();
    if(message){hint.dataset.error='';hint.textContent=message}
  }
  function message(text){
    if(!hint.hasAttribute('data-error')) hint.textContent=text;
  }
  function read(row,col){
    const key=col.key;
    if(!row.show) return key==='title'?row.day.title:key==='takings'?(row.sum/100).toFixed(2):'';
    const raw=value(state.source,row.show,key);
    return key==='price'||key==='takings'?(raw/100).toFixed(2):String(raw);
  }
  function display(row,col){
    if(col.key==='takings') return money.format((row.show?value(state.source,row.show,'takings'):row.sum)/100);
    if(col.key==='price'&&row.show) return money.format(row.show.price/100);
    return read(row,col);
  }
  function decorate(cell,row,col){
    if(col.key!=='title') return;
    if(row.show){
      const film=state.source.films.get(row.show.filmId);
      if(notes){
        const note=document.createElement('span');
        note.className='film-synopsis';
        note.textContent=film.synopsis;
        cell.firstChild.append(note);
      }
      const button=document.createElement('button'), art=new Image();
      button.type='button';button.className='film-thumbnail';button.tabIndex=-1;
      button.title='Change poster for '+film.title;
      button.setAttribute('aria-label',button.title);
      button.setAttribute('aria-haspopup','dialog');
      button.onclick=event=>{event.stopPropagation();pick(row.id)};
      art.alt='';art.src=imageURL(film.art);
      button.append(art);
      cell.prepend(button);
    }else{
      const count=document.createElement('small');
      count.textContent=number.format(row.count)+(row.count===1?' show':' shows');
      cell.append(count);
    }
  }
  function select(row,col,box,editing){
    if(!editing) clearError();
    el('save').hidden=el('cancel').hidden=!editing;
    el('poster').hidden=editing || !row?.show;
    el('edit').hidden=editing || !row?.show || !col?.edit;
    if(!row){message('');return}
    const size=(box.right-box.left+1)*(box.bottom-box.top+1);
    if(editing) message(col.key==='title'?'Title changes apply to every showing of this film.':'Enter to apply · Escape to cancel');
    else if(size>1) message(number.format(size)+' cells selected · Copy with Ctrl+C or ⌘C');
    else if(!row.show) message(row.day.title+' · '+(row.expanded?'Collapse':'Expand')+' with Space in the first column.');
    else if(col.key==='takings') message('('+row.show.visitors+' − '+row.show.free+') × '+money.format(row.show.price/100)+' · Calculated');
    else message(col.label+' · '+state.source.films.get(row.show.filmId).title+' · '+row.show.time);
  }
  function refresh(opts={}){
    clearError();
    result=flow ? flow.project(state.source,view) : project(state.source,view);
    el('summary').textContent=number.format(result.count)+' screening'+(result.count===1?'':'s')+' · '+money.format(result.total/100);
    el('empty').hidden=!!result.count;
    root.hidden=!result.count;
    const folded=result.count && !result.rows.some(r=>r.expanded);
    el('fold').disabled=!result.count;
    el('fold').querySelector('span').textContent=folded?'Expand all':'Collapse all';
    el('fold').setAttribute('aria-label',folded?'Expand all':'Collapse all');
    el('fold').querySelector('svg').style.rotate=folded?'180deg':'0deg';
    el('undo').disabled=!state.undo.length;
    el('redo').disabled=!state.redo.length;
    for(const id of ['start','jump']) el(id).disabled=!result.count;
    el('notes').setAttribute('aria-pressed',String(notes));
    grid.update(result.rows,columns.filter(c=>!hidden.has(c.key)),view.sort,{...opts,measureRows:notes});
  }
  const grid=SolidWorkbenchDesign.createDataGrid(root,{
    scrolling:scrolling.value,
    read,display,decorate,error,select,
    window(...args){return flow?.window(...args)},
    toggle(row){
      if(row.expanded) view.closed.add(row.id);
      else view.closed.delete(row.id);
      refresh({focus:true});
    },
    sort(col){
      const prev=view.sort;
      view.sort=prev?.key!==col.key?{key:col.key,direction:1}:prev.direction===1?{key:col.key,direction:-1}:null;
      refresh();
    },
    commit(cells){
      const changes=plan(state.source,cells);
      save(changes,cells[0]);
      if(!changes.length) return;
      if(grid.active?.id!==cells[0].id) message('Saved. The edited screening is outside this view.');
      else if(cells.length>1) message('Applied '+cells.length+' cells · Undo reverses the whole paste.');
    }
  });
  function save(changes,preferred){
    clearError();
    if(!changes.length) return;
    apply(changes);
    state.undo.push(changes);
    state.redo.length=0;
    refresh({focus:true,preferred});
  }
  const dialog=el('picker'), gallery=el('artwork'), file=el('file'), confirm=el('confirm');
  const posters=['Sailboat','Radio signal','Crescent moon','Winter peaks','Orchard','Night tram',
    'Salt flats','Diving board','Machine','Blue hour','Light beam','Valley'];
  const imageURL=art=>typeof art==='number'?'images/northlight/'+art+'.svg':art;
  let target, chosen, load=0;
  function option(art,label){
    const wrapper=document.createElement('label');
    const radio=document.createElement('input'), image=new Image();
    radio.type='radio';radio.name='poster';radio.checked=art===chosen;
    radio.setAttribute('aria-label',label);
    radio.onchange=()=>{
      ++load;
      chosen=art;
      confirm.disabled=art===target.art;
      el('file-status').textContent='';
    };
    image.alt='';image.src=imageURL(art);
    wrapper.title=label;
    wrapper.append(radio,image);
    gallery.append(wrapper);
  }
  function showGallery(){
    gallery.replaceChildren();
    if(typeof chosen==='string') option(chosen,'Your image');
    posters.forEach((name,index)=>option(index,name));
  }
  function pick(id){
    if(!grid.finish()) return;
    const show=state.source.byId.get(id);
    if(!show) return;
    grid.go(id,'title');
    target=state.source.films.get(show.filmId);
    chosen=target.art;
    el('poster-title').textContent=target.title;
    el('file-status').textContent='';
    confirm.disabled=true;
    file.value='';
    showGallery();
    dialog.showModal();
    gallery.querySelector(':checked').focus();
  }
  el('poster').onclick=()=>pick(grid.active?.id);
  el('browse').onclick=()=>file.click();
  file.onchange=async()=>{
    const source=file.files[0];
    if(!source) return;
    const token=++load;
    file.value='';
    confirm.disabled=true;
    el('file-status').textContent='Reading image…';
    let bitmap;
    try{
      if(!['image/png','image/jpeg','image/webp'].includes(source.type)) throw Error();
      bitmap=await createImageBitmap(source);
      if(token!==load) return;
      const canvas=document.createElement('canvas');
      const scale=Math.min(1,1200/Math.max(bitmap.width,bitmap.height));
      canvas.width=Math.max(1,Math.round(bitmap.width*scale));
      canvas.height=Math.max(1,Math.round(bitmap.height*scale));
      canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);
      chosen=canvas.toDataURL('image/webp',.9);
      showGallery();
      gallery.querySelector(':checked').focus();
      el('file-status').textContent=source.name;
    }catch{
      if(token===load) el('file-status').textContent='Could not read that file. Choose a JPEG, PNG or WebP image.';
    }finally{
      bitmap?.close();
      if(token===load) confirm.disabled=chosen===target.art;
    }
  };
  el('dismiss').onclick=()=>dialog.close();
  dialog.onclose=()=>{++load;gallery.replaceChildren();chosen=target=null};
  confirm.onclick=()=>{
    const changes=posterChange(target,chosen);
    dialog.close();
    if(!changes.length) return;
    save(changes,grid.active);
    message('Poster updated for every showing of '+changes[0].record.title+'.');
  };
  for(const name of screens) screen.add(new Option(name,name));
  const toggles=[];
  for(const col of columns.slice(1)){
    const label=document.createElement('label'), box=document.createElement('input');
    box.type='checkbox';box.checked=true;toggles.push(box);
    box.onchange=()=>{
      if(!grid.finish()){box.checked=!box.checked;return}
      if(box.checked) hidden.delete(col.key);
      else hidden.add(col.key);
      refresh();
    };
    label.append(box,col.label);$('#film-columns').append(label);
  }
  function reset(){
    view=fresh();search.value=screen.value='';hidden.clear();
    toggles.forEach(t=>t.checked=true);
    refresh({reset:true});
  }
  search.oninput=()=>{
    if(!grid.finish()){search.value=view.query;return}
    view.query=search.value;refresh({reset:true});
  };
  screen.onchange=()=>{
    if(!grid.finish()){screen.value=view.screen;return}
    view.screen=screen.value;refresh({reset:true});
  };
  let sample=volume.value;
  volume.onchange=()=>{
    if(!grid.finish()){volume.value=sample;return}
    sample=volume.value;dataset();reset();remember();
  };
  el('reset').onclick=()=>{if(grid.finish()) reset()};
  el('clear').onclick=()=>{
    search.value=screen.value=view.query=view.screen='';refresh({reset:true});search.focus();
  };
  el('fold').onclick=()=>{
    if(!grid.finish()) return;
    const fold=result.rows.some(r=>r.expanded);
    for(const r of result.rows) if(r.day){
      if(fold) view.closed.add(r.id);
      else view.closed.delete(r.id);
    }
    refresh({reset:true});
  };
  el('edit').onclick=()=>grid.edit();
  el('cancel').onclick=()=>{grid.finish(true);root.focus({preventScroll:true})};
  el('save').onclick=()=>{if(grid.finish()) root.focus({preventScroll:true})};
  for(const id of ['jump','start']) el(id).onclick=()=>{
    if(grid.finish()) grid.go(result.rows.at(id==='jump'?-1:0)?.id,'title');
  };
  function history(redo){
    if(!grid.finish()) return;
    const changes=(redo?state.redo:state.undo).pop();
    if(!changes) return;
    apply(changes,redo?'after':'before');
    (redo?state.undo:state.redo).push(changes);
    refresh({focus:true});
    message(redo?'Edit restored.':'Edit undone.');
  }
  el('undo').onclick=()=>history(false);
  el('redo').onclick=()=>history(true);
  root.addEventListener('keydown',e=>{
    if(!grid.editing && (e.ctrlKey||e.metaKey) && e.key.toLowerCase()==='z'){
      e.preventDefault();history(e.shiftKey);
    }
  });
  function remember(){
    if(!caption) return;
    if(!flow) url.searchParams.set('model','original');
    else url.searchParams.delete('model');
    if(scrolling.value==='continuous') url.searchParams.set('scroll','continuous');
    else url.searchParams.delete('scroll');
    if(notes) url.searchParams.set('rows','synopses');
    else url.searchParams.delete('rows');
    if(volume.value==='large') url.searchParams.set('sample','large');
    else url.searchParams.delete('sample');
    window.history.replaceState(null,'',url);
  }
  scrolling.onchange=()=>{
    grid.setScrolling(scrolling.value);
    remember();
  };
  el('notes').onclick=()=>{
    if(!grid.finish()) return;
    notes=!notes;
    refresh();
    remember();
  };
  engine.onchange=()=>{
    if(!grid.finish()){engine.value=flow?'simplyflow':'original';return}
    flow?.destroy();
    flow=engine.value==='simplyflow'?filmModel():null;
    refresh();
    remember();
  };
  const showFree=desk.clientWidth >= 41 * parseFloat(getComputedStyle(document.documentElement).fontSize);
  refresh({preferred:{id:'show-0',key:showFree?'free':'title'}});
}
const desks=document.querySelectorAll('[data-film-desk]');
if(desks.length){
  const {filmModel}=await import('./film-flow.mjs');
  for(const desk of desks) mount(desk,filmModel);
}
