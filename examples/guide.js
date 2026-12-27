(() => {
  const $ = id => document.getElementById(id);
  const all = selector => [...document.querySelectorAll(selector)];
  const links = all('.guide-index-link');
  const pages = $('content');
  document.documentElement.classList.add('guide-one');

  function drawer(open) {
    $('sections').classList.toggle('open',open);
    $('drawer').setAttribute('aria-expanded',open);
    document.querySelector('.scrim').hidden = !open;
    pages.inert = open;
    if (open) $('sections').querySelector('[aria-current]')?.focus();
  }
  $('drawer').onclick = () => drawer(!$('sections').matches('.open'));
  document.querySelector('.scrim').onclick = () => drawer(false);
  matchMedia('(max-width:56rem)').onchange = () => drawer(false);
  const planning = {
    calendar: () => import('./calendar.mjs'),
    'media-list': () => import('./planning-lists.mjs'),
    kanban: () => import('./planning-lists.mjs')
  };
  const started = new Set();
  function show() {
    if (location.hash === '#jump-index') history.replaceState(null,'','#semantic-zoom');
    const target = $(location.hash.slice(1));
    const page = target?.closest('.guide-pattern') || $('overview');
    drawer(false);
    for (const section of all('.guide-pattern')) section.toggleAttribute('data-current',section===page);
    // Keep the programme and its SimplyFlow model off unrelated guide pages.
    if (page.id === 'data-grid') {
      import('./film.mjs').catch(() => notify('The film programme could not load.'));
    }
    if (Object.hasOwn(planning, page.id) && !started.has(page)) {
      started.add(page);
      planning[page.id]().then(module => {
        const root = page.querySelector('.guide-specimen').firstElementChild;
        if (page.id === 'calendar') module.calendar(root);
        else module.planningList(root);
        root.dataset.ready = 'true';
      }).catch(error => {
        started.delete(page);
        console.error(error);
        notify('The example could not load.');
      });
    }
    for (const link of links) {
      if (link.hash==='#'+page.id) {
        link.setAttribute('aria-current','page');
        link.scrollIntoView({block:'nearest'});
      } else link.removeAttribute('aria-current');
    }
    document.title = (page=== $('overview')?'Component guide':page.querySelector('h2').innerText)+' · Solid Design';
    pages.scrollTop=0;
    if (target && target!==page && page.contains(target)) target.scrollIntoView({block:'nearest'});
  }
  window.addEventListener('hashchange',()=>{
    const target=$(location.hash.slice(1));
    // Let components own their internal anchors and keyboard focus.
    if(target===pages || target?.closest('.guide-pattern[data-current] .guide-specimen')) return;
    show();
    pages.focus({preventScroll:true});
  });
  show();
  const search = $('find'), results = $('matches');
  function closeSearch() { results.hidden=true; search.value=''; search.blur(); }
  function searchPages() {
    drawer(false);
    const query=search.value.toLowerCase().trim();
    results.replaceChildren();
    for(const link of links) {
      const section=$(link.hash.slice(1));
      const text=[link.textContent, link.hash, section.querySelector('.solid-context')?.textContent, section.querySelector('.guide-description')?.textContent].join(' ');
      if (!text.toLowerCase().includes(query)) continue;
      const item=link.cloneNode(true);
      item.removeAttribute('aria-current');
      item.className='';
      results.append(item);
    }
    if (!results.children.length) results.append(Object.assign(document.createElement('p'),{textContent:'No matching components'}));
    results.hidden=false;
  }
  search.oninput=search.onfocus=searchPages;
  document.addEventListener('click',e=>{
    const a=e.target.closest('a');
    if (!e.target.closest('.find') || a) closeSearch();
    if (a?.hash===location.hash && a.getAttribute('href')?.startsWith('#') && !a.closest('.guide-specimen')) show();
    if(a?.closest('dialog')) a.closest('dialog').close();
    if(a?.closest('[popover]')) a.closest('[popover]').hidePopover();
  });
  document.addEventListener('keydown',e=>{
    if (document.querySelector('dialog:modal')) return;
    if ((e.ctrlKey||e.metaKey) && e.key.toLowerCase()==='k') {
      e.preventDefault(); search.focus(); search.select();
    } else if (e.key==='Escape') {
      if (!results.hidden) closeSearch();
      if ($('sections').matches('.open')) {drawer(false);$('drawer').focus();}
    } else if(e.target.closest('.find') && !results.hidden) {
      const list=[search,...results.querySelectorAll('a')], i=list.indexOf(e.target);
      if (e.key==='Enter'&&i===0) list[1]?.click();
      if (['ArrowDown','ArrowUp'].includes(e.key)) {
        e.preventDefault(); list[(i+(e.key==='ArrowDown'?1:-1)+list.length)%list.length].focus();
      }
    }
  });
  document.querySelector('.find').onfocusout=e=>{
    if(e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) closeSearch();
  };

  const prefs=window.SolidPreferences;
  function refresh(){
    for(const b of all('[data-scheme]')) b.setAttribute('aria-pressed',b.dataset.scheme===prefs.getMode());
    $('scheme').value=prefs.getMode();
    $('compact').checked=prefs.getDensity()==='compact';
    $('reduce').checked=prefs.getMotion()==='reduce';
    $('contrast').checked=prefs.getContrast()==='high';
    const a=prefs.getAccent();
    $('colour').value=a.startsWith('#')?a:prefs.PALETTE.find(x=>x.name===a)?.hex||(prefs.getDesignLanguage()==='metro'?'#0050ef':'#236fc8');
  }
  for(const b of all('[data-scheme]')) b.onclick=()=>{prefs.setMode(b.dataset.scheme);refresh()};
  for(const b of all('[data-accent]')) b.addEventListener('click',refresh);
  $('scheme').onchange=e=>{prefs.setMode(e.target.value);refresh()};
  $('compact').onchange=e=>prefs.setDensity(e.target.checked?'compact':'comfortable');
  $('reduce').onchange=e=>prefs.setMotion(e.target.checked?'reduce':'system');
  $('contrast').onchange=e=>prefs.setContrast(e.target.checked?'high':'system');
  $('colour').oninput=e=>prefs.setAccent(e.target.value);
  $('defaults').onclick=()=>{
    prefs.setDesignLanguage('metro');prefs.setMode('system');prefs.setAccent('blue');prefs.setDensity('comfortable');
    prefs.setMotion('system');prefs.setContrast('system');prefs.setTextScale('100');refresh();
  };
  document.addEventListener('solid-design-change',()=>{
    refresh();
    const current=document.querySelector('.guide-pattern[data-current]');
    if(current) document.title=(current.id==='overview'?'Component guide':current.querySelector('h2').innerText)+' · Solid Design';
    // Surface examples only appear in the Tokamak notes.
    if (location.hash.startsWith('#mat-') && prefs.getDesignLanguage()!=='tokamak') {
      history.replaceState(null,'','#principles');
      pages.scrollTop=0;
    }
  });
  document.addEventListener('solid-preferences-sync',refresh);
  refresh();

  const {notify,closeDialog}=SolidWorkbenchDesign;
  const source=$('source-dialog');
  for(const b of all('[data-snippet]')) b.onclick=()=>{
    const article=b.closest('article');
    const sample=article.querySelector('.sample').cloneNode(true);
    for(const el of sample.querySelectorAll('[style]')) el.removeAttribute('style');
    $('source-heading').textContent=b.dataset.snippet;
    source.querySelector('code').textContent=(sample.innerHTML+(sample.matches('.actions-demo')?'\n'+$('create-folder').outerHTML:'')).trim().replace(/\n {14}/g,'\n');
    source.querySelector('a').href=article.querySelector('a').hash;
    source.showModal();
  };
  for (const b of all('[data-copy]')) b.onclick=async()=>{
    const code=b.closest('dialog,.guide-code').querySelector('pre code');
    const type=b.dataset.copy || 'HTML';
    try {await navigator.clipboard.writeText(code.textContent);notify(type+' copied')}
    catch {window.getSelection().selectAllChildren(code);notify(type+' selected. Use your keyboard to copy it.')}
  };
  const folders=$('demo-folders'),query=$('file-query'),entry=$('new-name');
  const initial=[...folders.options].map(o=>o.text);
  let names=[...initial];
  function filter(){
    const visible=names.filter(s=>s.toLowerCase().includes(query.value.toLowerCase()));
    folders.replaceChildren(...visible.map(s=>new Option(s,s)));
    folders.disabled=!visible.length;
    if(folders.disabled) folders.add(new Option('No matches',''));
  }
  query.oninput=filter;
  $('new-folder').querySelector('[value=cancel]').onclick=()=>closeDialog($('create-folder'),'cancel');
  entry.oninput=()=>entry.setCustomValidity('');
  $('new-folder').onsubmit=e=>{
    const name=entry.value.trim();
    if(!name||names.includes(name)){
      e.preventDefault();entry.setCustomValidity('Choose a new folder name.');entry.reportValidity();return;
    }
    names.push(name);query.value='';filter();folders.value=name;entry.value='';
  };
  $('create-folder').onclose=()=>{$('new-folder').reset();entry.setCustomValidity('')};
  $('save-demo').onclick=()=>{
    const state={names,folder:folders.value,volume:$('volume').value,choices:all('.picks input').map(i=>i.checked)};
    localStorage.setItem('solid-playground',JSON.stringify(state));notify('Playground saved in this browser');
  };
  function restore(state={}){
    names=state.names||[...initial];query.value='';filter();folders.value=state.folder||names[0];
    $('volume').value=state.volume||'65';$('volume').dispatchEvent(new Event('input'));
    all('.picks input').forEach((el,i)=>el.checked=state.choices?.[i]??el.defaultChecked);
  }
  $('reset-play').onclick=()=>{localStorage.removeItem('solid-playground');restore();notify('Playground reset')};
  const saved=localStorage.getItem('solid-playground');
  if(saved) restore(JSON.parse(saved));
})();
// Guide only: buttons open their dialogs with commandfor. Browsers without
// declarative commands (such as Chrome before 135) get the same from here,
// as the example pages do in account.js.
if (!('commandForElement' in HTMLButtonElement.prototype)) {
  document.addEventListener('click', event => {
    const button = event.target.closest('button[commandfor][command="show-modal"]');
    const dialog = button && document.getElementById(button.getAttribute('commandfor'));
    if (dialog && !dialog.open) dialog.showModal();
  });
}
