import { scroller, scrollIntoViewInline, navigateKeepingScroll, isPlainClick } from './scroller.mjs';

// Fragment links own navigation. This enhancement adds selection, keyboard
// movement between rows and focus handling, and keeps the list where it is
// when a row opens its detail. With data-solid-list-local (such as inside an
// embedded iframe or dialog), details switch via data-solid-current instead of
// changing location.hash.
export function enhanceListDetail(layout) {
  const doc = layout.ownerDocument;
  const win = doc.defaultView;
  const master = layout.querySelector('.solid-master');
  const local = layout.hasAttribute('data-solid-list-local');
  const details = () => [...layout.querySelectorAll(':scope > .solid-detail')];

  // The detail a fragment opens: the detail itself, or the one around it.
  const detailOf = element => {
    const detail = element?.closest('.solid-detail');
    return detail?.parentElement === layout ? detail : null;
  };

  let currentId = details().find(detail => detail.hasAttribute('data-solid-current'))?.id || '';

  function applySelection(anchor, { previous = null, focusDetail = true } = {}) {
    const target = detailOf(anchor);
    if (local) {
      for (const detail of details()) {
        if (detail === target) detail.setAttribute('data-solid-current', '');
        else detail.removeAttribute('data-solid-current');
      }
      currentId = target ? target.id : '';
    }
    const links = master?.querySelectorAll('.solid-row[href]') || [];
    for (const link of links) {
      const linkId = decodeURIComponent(link.hash.slice(1));
      if (target && anchor && linkId === anchor.id) {
        link.setAttribute('aria-current', 'true');
        // In a group that is closed: open it, so the current row shows.
        const group = link.closest('details:not([open])');
        if (group) group.open = true;
      } else {
        link.removeAttribute('aria-current');
      }
    }
    if (target && anchor !== target) {
      // Something inside the detail: scroll the detail pane to it, within the
      // pane only, and continue there.
      const margin = parseFloat(getComputedStyle(anchor).scrollMarginBlockStart) || 0;
      let box = anchor.parentElement;
      while (box !== target && !(/auto|scroll/.test(getComputedStyle(box).overflowY) && box.scrollHeight > box.clientHeight)) box = box.parentElement;
      box.scrollTop += anchor.getBoundingClientRect().top - box.getBoundingClientRect().top - margin;
      if (focusDetail) (anchor.matches('[tabindex], a[href], button, input, select, textarea') ? anchor : target).focus({ preventScroll: true });
    } else if (target) {
      if (focusDetail) target.focus({ preventScroll: true });
    } else if (previous) {
      const destination = local ? null : doc.querySelector(':target');
      if (!destination || master.contains(destination)) {
        // Focus must not jump the strip ahead of its return scroll.
        previous.focus({ preventScroll: true });
        scrollIntoViewInline(master);
      }
    }
    layout.dispatchEvent(new CustomEvent('solid-detail-change', {
      bubbles: true,
      detail: { id: target ? target.id : '', target }
    }));
  }

  function select(event) {
    if (local) {
      const initial = currentId ? doc.getElementById(currentId) : null;
      applySelection(initial, { focusDetail: false });
      return;
    }
    // Rapid Back/Forward can queue several changes before the browser paints.
    if (event && event.newURL !== win.location.href) return;
    const anchor = doc.getElementById(decodeURIComponent(win.location.hash.slice(1)));
    const links = master?.querySelectorAll('.solid-row[href]') || [];
    let previous = null;
    for (const link of links) if (link.href === event?.oldURL) previous = link;
    applySelection(anchor, { previous, focusDetail: Boolean(event) || Boolean(anchor) });
    // Browser Forward and Back can reopen a section without a row click.
    const detail = detailOf(anchor);
    if (event && detail) scrollIntoViewInline(detail);
  }

  // Opening a detail would make the browser scroll its target into view. When
  // the list scrolls with the page, that moves the list (a sticky detail is
  // measured where it would sit unstuck). Keep the list's vertical position and
  // only bring the detail pane in sideways, for the narrow strip; that scroll
  // follows the scroller's smooth or reduced-motion setting.
  master?.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || !isPlainClick(event)) return;
    const anchor = doc.getElementById(decodeURIComponent(link.hash.slice(1)));
    const detail = detailOf(anchor);
    if (!detail) return;

    event.preventDefault();
    if (!local && link.hash !== win.location.hash) {
      navigateKeepingScroll(win, link.hash, scroller(master));
      return; // hashchange handles the scroll, including history navigation.
    }
    // Local selections and re-opening a swiped-away detail have no hashchange.
    applySelection(anchor, { focusDetail: true });
    scrollIntoViewInline(detail);
  });

  // In local mode, return links back to the master list scroll back without
  // mutating location.hash.
  if (local) {
    layout.addEventListener('click', event => {
      const link = event.target.closest('.solid-detail a[href^="#"]');
      if (!link || !isPlainClick(event)) return;
      const target = doc.getElementById(decodeURIComponent(link.hash.slice(1)));
      if (!target || !master?.contains(target)) return;
      event.preventDefault();
      const returnRow = master.querySelector('.solid-row[aria-current="true"]') || target;
      applySelection(null, { focusDetail: false });
      scrollIntoViewInline(master);
      returnRow.focus({ preventScroll: true });
    });
  }

  // Contents that scroll inside a detail, such as a text or a document's
  // pages, mark the detail as scrolled while they are away from their top,
  // so its head can take less room. A detail that scrolls as a whole takes
  // its head along instead, so that scroll does not count.
  layout.addEventListener('scroll', event => {
    const box = event.target;
    const detail = box instanceof win.Element ? detailOf(box) : null;
    if (!detail || box === detail) return;
    const scrolled = box.scrollTop > 0;
    if (scrolled === detail.hasAttribute('data-solid-scrolled')) return;
    detail.toggleAttribute('data-solid-scrolled', scrolled);
    const head = detail.querySelector(':scope > .solid-detail-head');
    if (head) foldActions(head);
  }, { capture: true, passive: true });

  // A detail head's actions fold into their More menu when they don't fit
  // on their line: when they wrap below it, or when what shares the line
  // (the views, or the title) no longer shows whole. Measured unfolded.
  function foldActions(head) {
    const actions = head.querySelector(':scope > .solid-actions');
    const beside = actions?.previousElementSibling;
    if (!beside) return;
    head.removeAttribute('data-solid-folded');
    const line = beside.getBoundingClientRect();
    const wrapped = actions.getBoundingClientRect().top > line.top + line.height / 2;
    const cut = [beside, ...beside.querySelectorAll('input')]
      .some(element => element.scrollWidth > element.clientWidth + 1);
    head.toggleAttribute('data-solid-folded', wrapped || cut);
  }
  const heads = new WeakSet();
  const sizes = new win.ResizeObserver(entries => {
    for (const entry of entries) foldActions(entry.target);
  });
  function watchHeads() {
    for (const head of layout.querySelectorAll(':scope > .solid-detail > .solid-detail-head')) {
      if (heads.has(head)) continue;
      heads.add(head);
      sizes.observe(head);
    }
  }
  // Details can be drawn again, with new heads; a title changes as it is
  // typed.
  new win.MutationObserver(watchHeads).observe(layout, { childList: true, subtree: true });
  layout.addEventListener('input', event => {
    const head = event.target.closest?.('.solid-detail-head');
    if (head) foldActions(head);
  });
  watchHeads();

  // Keyboard navigation between visible rows in the master list.
  master?.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const row = doc.activeElement?.closest('.solid-row[href]');
    if (!row || !master.contains(row)) return;
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    const rows = [...master.querySelectorAll('.solid-row[href]')].filter(each =>
      !each.closest('[hidden]') && each.getClientRects().length > 0
    );
    const index = rows.indexOf(row);
    if (index === -1 || rows.length < 2) return;
    let next = index;
    if (event.key === 'ArrowDown') next = (index + 1) % rows.length;
    else if (event.key === 'ArrowUp') next = (index - 1 + rows.length) % rows.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = rows.length - 1;
    event.preventDefault();
    rows[next].focus();
  });

  if (!local) win.addEventListener('hashchange', select);
  select();
}
