// The headings are the source of truth. A fixed sequence keeps empty slots
// in place. Without one, follow the order and nesting of the document.
export function enhanceSemanticZoom(root) {
  const doc = root.ownerDocument;
  const list = root.querySelector(':scope > .solid-zoom-list');
  if (!list) return;
  const app = root.matches('.solid-zoom-page') && root.closest('.solid-app-scroll');
  const box = app || list;
  let groups = [], parents = [], paged, max;
  const keys = root.dataset.zoomKeys?.trim().split(/\s+/);
  const title = group => group.firstElementChild.textContent.trim();
  const key = group => group.dataset.zoomKey;
  const parent = group => group.dataset.zoomParent || '';
  const count = group => [...group.querySelectorAll(':scope > ul > li:not([hidden])')]
    .reduce((n,row) => n + Number(row.dataset.zoomCount || 1),0);
  const make = (tag, cls, label) => {
    const node = doc.createElement(tag);
    node.className = cls;
    if (label) node.textContent = label;
    return node;
  };
  function button(cls, label, action) {
    const node = make('button', cls, label);
    node.type = 'button';
    node.addEventListener('click',action);
    return node;
  }
  function arrow(direction, label, action) {
    const b = button('solid-zoom-arrow ' + direction, '', action);
    b.title = label;
    b.setAttribute('aria-label',label);
    return b;
  }

  let current, page, groupOffset, years = false;
  const history = [];
  const toolbar = make('div','solid-zoom-bar');
  const toggle = button('solid-zoom-open','',() => panel.hidden ? open() : close());
  const back = button('solid-zoom-back','Back',() => {
    const saved = history.pop();
    if (!saved) return;
    const delta = saved.anchor.getBoundingClientRect().top - list.getBoundingClientRect().top;
    box.scrollTo({top:saved.start ?? (origin() + delta - saved.offset),behavior:'instant'});
    update();
    if (!history.length) toggle.focus({preventScroll:true});
  });
  const panel = make('nav','solid-zoom-panel');
  panel.setAttribute('aria-label',root.dataset.zoomLabel || 'Jump to group');
  panel.hidden = true;
  toggle.setAttribute('aria-expanded','false');
  toolbar.append(toggle,back);
  root.prepend(toolbar);
  (app ? toolbar : root).append(panel);
  root.classList.add('solid-zoom-ready');

  // The page variant shares the app's scroll position with its title and detail pane.
  function origin() {
    if (!app) return 0;
    return list.getBoundingClientRect().top - app.getBoundingClientRect().top +
      app.scrollTop - parseFloat(doc.defaultView.getComputedStyle(toolbar).top) - toolbar.offsetHeight;
  }
  function refresh() {
    groups = [...list.querySelectorAll(':scope > section[data-zoom-key]:not([hidden])')];
    root.hidden = !groups.length;
    if (!groups.length) history.length = 0;
    if (!panel.hidden && (!groups.length || !groups.includes(current))) close(false);
    for (let i=history.length-1;i>=0;i--) {
      const {anchor,group} = history[i];
      if (!groups.includes(group) || !list.contains(anchor) || anchor.closest('[hidden]')) history.splice(i,1);
    }
    update();
  }
  function update() {
    if (!groups.length || !list.clientHeight) return;
    const position = box.scrollTop - origin();
    current = groups.findLast(g => g.offsetTop <= position + 1) || groups[0];
    groupOffset = position - current.offsetTop;
    const label = title(current);
    if (toggle.textContent !== label) {
      toggle.textContent = label;
      toggle.setAttribute('aria-label',label + ' · ' + panel.getAttribute('aria-label'));
    }
    const last = history.at(-1);
    back.disabled = !last || !panel.hidden;
    back.title = last ? 'Back to ' + title(last.group) : 'Back to previous position';
    back.setAttribute('aria-label',back.title);
  }
  function jump(group) {
    if (Math.abs(box.scrollTop - origin() - group.offsetTop) > 1) {
      const top = box.getBoundingClientRect().top;
      const edge = app ? toolbar.getBoundingClientRect().bottom : top;
      const anchor = [...current.querySelectorAll('li:not([hidden]),p')].find(el => el.getBoundingClientRect().bottom > edge) || current;
      history.push({group:current,anchor,offset:anchor.getBoundingClientRect().top-edge,
        start:app && groupOffset < -1 ? box.scrollTop : null});
      root.dispatchEvent(new CustomEvent('solid-zoom-jump',{bubbles:true,detail:{group}}));
      box.scrollTo({top:origin()+group.offsetTop,behavior:'instant'});
      update();
    }
    close();
  }
  function close(focus = true) {
    doc.removeEventListener('pointerdown',outside,true);
    panel.hidden = true;
    list.inert = false;
    back.disabled = !history.length;
    toggle.setAttribute('aria-expanded','false');
    if (focus) toggle.focus({preventScroll:true});
  }
  function open() {
    refresh();
    if (!groups.length) return;
    if (!app) root.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
    parents = [...new Set(groups.map(parent).filter(Boolean))];
    paged = keys && parents.length > 0;
    max = paged ? Math.max(...groups.filter(parent).map(count)) : 0;
    page = parent(current) || parents[0] || '';
    years = false;
    doc.addEventListener('pointerdown',outside,true);
    panel.hidden = false;
    list.inert = true;
    back.disabled = true;
    toggle.setAttribute('aria-expanded','true');
    draw();
  }
  function draw() {
    panel.replaceChildren();
    const top = make('div','solid-zoom-heading');
    const choices = make('div',keys ? 'solid-zoom-grid' : 'solid-zoom-outline');
    panel.append(top,choices);
    if (paged && parents.length > 1 && !years) {
      const move = step => {page = parents[parents.indexOf(page)+step]; draw()};
      const prev = arrow('previous','Previous year',() => move(1));
      const next = arrow('next','Next year',() => move(-1));
      prev.disabled = page === parents.at(-1);
      next.disabled = page === parents[0];
      const pick = button('solid-zoom-year',page,() => {years = true; draw()});
      pick.setAttribute('aria-label',page + ' · Choose year');
      top.append(prev,pick,next);
    } else {
      top.textContent = years ? 'Choose year' : page || panel.getAttribute('aria-label');
    }
    function option(label, group, action, selected) {
      const b = button('solid-zoom-choice',label,action);
      choices.append(b);
      b.disabled = !group;
      if (selected) b.setAttribute('aria-current','location');
      return b;
    }
    if (years) {
      for (const year of parents) {
        option(year,true,() => {page=year; years=false; draw()},year === page);
      }
    } else if (keys) {
      const byKey = new Map(groups.filter(g => parent(g) === page).map(g => [key(g),g]));
      for (const name of keys) {
        const group = byKey.get(name);
        const b = option(name,group,() => jump(group),group === current);
        if (group && max) {
          const n = count(group);
          b.dataset.amount = n;
          b.style.setProperty('--solid-zoom-amount',100*n/max + '%');
          b.setAttribute('aria-label',title(group) + ', ' + n + (n===1?' item':' items'));
        }
      }
      // Undated items have no year and remain reachable from every calendar page.
      for (const group of groups.filter(g => !parent(g) && !keys.includes(key(g)))) {
        option(title(group),group,() => jump(group),group === current).classList.add('solid-zoom-extra');
      }
    } else {
      let last = '';
      for (const group of groups) {
        if (parent(group) !== last) {
          last = parent(group);
          choices.append(make('p','solid-zoom-part',last));
        }
        option(title(group),group,() => jump(group),group === current);
      }
    }
    panel.scrollTop = 0;
    const start = choices.querySelector('[aria-current]') || choices.querySelector('button:enabled');
    start?.focus({preventScroll:true});
    if (start && start.offsetTop+start.offsetHeight > panel.clientHeight)
      panel.scrollTop = start.offsetTop - panel.clientHeight/2;
  }
  root.addEventListener('keydown',e => {
    if (panel.hidden) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      if (years) {years=false; draw()} else close();
      return;
    }
    const choices = [...panel.querySelectorAll('.solid-zoom-choice:enabled')];
    const i = choices.indexOf(e.target);
    if (i < 0) return;
    let step = {ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[e.key];
    if (!step && !['Home','End'].includes(e.key)) return;
    e.preventDefault();
    let dest;
    if (e.key === 'Home') dest = choices[0];
    else if (e.key === 'End') dest = choices.at(-1);
    else if (keys && ['ArrowDown','ArrowUp'].includes(e.key)) {
      const position = b => Math.abs(b.offsetLeft-e.target.offsetLeft);
      const rows = choices.filter(b => (b.offsetTop-e.target.offsetTop)*step > 0);
      dest = rows.sort((a,b) => step*(a.offsetTop-b.offsetTop) || position(a)-position(b))[0];
    } else dest = choices[i+step];
    dest?.focus();
  });
  root.addEventListener('focusout',e => {
    if (e.relatedTarget && !root.contains(e.relatedTarget) && !panel.hidden) close(false);
  });
  // Only install an outside listener while the overview is visible.
  const outside = e => { if (!toolbar.contains(e.target) && !panel.contains(e.target)) close(false) };
  // The font and row metrics change when the host swaps its stylesheets.
  doc.addEventListener('solid-design-change',() => {
    if (!current || !list.clientHeight) return;
    if (groupOffset >= -1) {
      box.scrollTo({top:origin()+current.offsetTop+Math.min(groupOffset,current.offsetHeight-1),behavior:'instant'});
    }
    update();
  });
  root.addEventListener('solid-zoom-reset',() => {
    if (!panel.hidden) close(false);
    history.length = 0;
    box.scrollTo({top:0,behavior:'instant'});
    refresh();
  });
  if (app) {
    new ResizeObserver(() => {
      if (toolbar.offsetHeight) root.style.setProperty('--solid-zoom-bar-height',toolbar.offsetHeight+'px');
    }).observe(toolbar);
  }
  box.addEventListener('scroll',update,{passive:true});
  new MutationObserver(refresh).observe(list,{
    attributes:true,attributeFilter:['hidden','data-zoom-key','data-zoom-parent'],
    childList:true,subtree:true
  });
  new ResizeObserver(() => {
    if (!list.clientHeight && !panel.hidden) close(false);
    update();
  }).observe(list);
  refresh();
}
