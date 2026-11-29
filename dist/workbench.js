var SolidWorkbenchDesign = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // <stdin>
  var stdin_exports = {};
  __export(stdin_exports, {
    closeDialog: () => closeDialog,
    css: () => css,
    init: () => init,
    notify: () => notify,
    placeFloatingBar: () => placeFloatingBar,
    removeWithUndo: () => removeWithUndo
  });

  // js/menu.mjs
  var enhancedMenus = /* @__PURE__ */ new WeakSet();
  var anchors = 0;
  function enhanceMenu(menu) {
    if (enhancedMenus.has(menu)) return;
    enhancedMenus.add(menu);
    const doc = menu.ownerDocument;
    const items = () => [...menu.querySelectorAll(".solid-menu-item")].filter((item) => !item.matches(":disabled") && item.getClientRects().length);
    function focusItem(index) {
      const list = items();
      if (list.length) list[(index + list.length) % list.length].focus();
    }
    menu.addEventListener("click", (event) => {
      if (event.target.closest(".solid-menu-item") && menu.matches(":popover-open")) menu.hidePopover();
    });
    menu.addEventListener("keydown", (event) => {
      const list = items();
      const index = list.indexOf(doc.activeElement);
      const moves = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: list.length - 1 };
      if (!(event.key in moves)) return;
      event.preventDefault();
      focusItem(index === -1 && event.key === "ArrowUp" ? -1 : moves[event.key]);
    });
    const anchor = `--solid-menu-${++anchors}`;
    menu.style.positionAnchor = anchor;
    for (const trigger of doc.querySelectorAll(`[popovertarget="${CSS.escape(menu.id)}"]`)) {
      trigger.style.anchorName = anchor;
      trigger.addEventListener("keydown", (event) => {
        if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
        event.preventDefault();
        if (!menu.matches(":popover-open")) menu.showPopover();
        focusItem(event.key === "ArrowDown" ? 0 : -1);
      });
    }
  }

  // js/breadcrumbs.mjs
  var menus = 0;
  function enhanceBreadcrumbs(nav) {
    const doc = nav.ownerDocument;
    const win = doc.defaultView;
    const list = nav.querySelector(":scope > ol");
    if (!list) return;
    const places = [...list.children];
    if (places.length < 2) return;
    const more = doc.createElement("li");
    more.className = "solid-crumbs-more";
    more.hidden = true;
    const scope = doc.createElement("div");
    scope.className = "solid-menu-scope";
    const button = doc.createElement("button");
    button.type = "button";
    button.className = "solid-crumb solid-menu-trigger";
    button.textContent = "\u2026";
    button.setAttribute("aria-label", "Earlier places");
    const menu = doc.createElement("div");
    menu.className = "solid-menu";
    menu.id = `solid-crumbs-menu-${++menus}`;
    menu.popover = "auto";
    button.setAttribute("popovertarget", menu.id);
    scope.append(button, menu);
    more.append(scope);
    list.prepend(more);
    enhanceMenu(menu);
    function fit() {
      list.style.justifyContent = "flex-start";
      for (const place of places) place.hidden = false;
      more.hidden = true;
      const hidden = [];
      if (list.scrollWidth > list.clientWidth) {
        more.hidden = false;
        for (const place of places.slice(0, -1)) {
          if (list.scrollWidth <= list.clientWidth) break;
          place.hidden = true;
          hidden.push(place);
        }
      }
      list.style.justifyContent = "";
      const earlier = doc.createElement("ul");
      earlier.append(...hidden.map((place, depth) => {
        const item = place.querySelector(".solid-crumb").cloneNode(true);
        item.className = "solid-menu-item";
        item.removeAttribute("id");
        const entry = doc.createElement("li");
        entry.style.setProperty("--solid-crumb-depth", depth);
        entry.append(item);
        return entry;
      }));
      menu.replaceChildren(earlier);
    }
    new win.ResizeObserver(fit).observe(nav);
    fit();
  }

  // js/dialog.mjs
  var closing = /* @__PURE__ */ new WeakMap();
  var stack = [];
  function opened(dialog) {
    if (stack.includes(dialog) || !dialog.matches(":modal")) return;
    const below = stack.at(-1);
    stack.push(dialog);
    if (!below) return;
    below.setAttribute("data-solid-covered", "");
    dialog.setAttribute("data-solid-stacked", "");
  }
  function leaving(dialog) {
    const index = stack.indexOf(dialog);
    if (index < 0) return;
    const wasTop = index === stack.length - 1;
    stack.splice(index, 1);
    if (wasTop) stack.at(-1)?.removeAttribute("data-solid-covered");
  }
  function enhanceDialog(dialog) {
    new MutationObserver(() => {
      if (!dialog.open) {
        leaving(dialog);
        dialog.removeAttribute("data-solid-stacked");
        dialog.removeAttribute("data-solid-covered");
      } else if (dialog.hasAttribute("data-solid-closing")) {
        leaving(dialog);
      } else {
        opened(dialog);
      }
    }).observe(dialog, { attributes: true, attributeFilter: ["open", "data-solid-closing"] });
    dialog.addEventListener("cancel", (event) => {
      if (event.defaultPrevented) return;
      event.preventDefault();
      closeDialog(dialog);
    });
    dialog.addEventListener("submit", (event) => {
      const form = event.target;
      const method = event.submitter?.getAttribute("formmethod") || form.getAttribute("method");
      if (event.defaultPrevented || method?.toLowerCase() !== "dialog" || form.closest("dialog") !== dialog) return;
      event.preventDefault();
      closeDialog(dialog, event.submitter ? event.submitter.value : void 0);
    });
  }
  function closeDialog(dialog, value) {
    if (!dialog.open) return Promise.resolve();
    if (closing.has(dialog)) return closing.get(dialog);
    let resolve;
    const done = new Promise((settle) => {
      resolve = settle;
    });
    closing.set(dialog, done);
    let deadline = 0;
    const finish = () => {
      clearTimeout(deadline);
      dialog.removeEventListener("transitionend", onEnd);
      dialog.close(value);
      dialog.removeAttribute("data-solid-closing");
      closing.delete(dialog);
      resolve();
    };
    const onEnd = (event) => {
      if (event.target === dialog && event.propertyName === "opacity") finish();
    };
    dialog.setAttribute("data-solid-closing", "");
    const ms = parseFloat(getComputedStyle(dialog).transitionDuration) * 1e3 || 0;
    if (ms) {
      dialog.addEventListener("transitionend", onEnd);
      deadline = setTimeout(finish, ms + 100);
    } else {
      finish();
    }
    return done;
  }

  // js/scroller.mjs
  function scroller(element) {
    for (let node = element; node; node = node.parentElement) {
      if (/auto|scroll/.test(getComputedStyle(node).overflowY)) return node;
    }
    return element.ownerDocument.scrollingElement;
  }
  function scrollIntoViewInline(element) {
    let box = element.parentElement;
    while (box && !/auto|scroll/.test(getComputedStyle(box).overflowX)) box = box.parentElement;
    if (!box) return;
    const offset = element.getBoundingClientRect().left - box.getBoundingClientRect().left - box.clientLeft;
    box.scrollTo({ left: box.scrollLeft + offset });
  }
  function navigateKeepingScroll(win, hash, box) {
    const top = box.scrollTop;
    win.location.hash = hash;
    box.scrollTo({ top, behavior: "instant" });
  }
  function isPlainClick(event) {
    return event.button === 0 && !event.defaultPrevented && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
  }

  // js/filter.mjs
  function enhanceFilter(list) {
    const doc = list.ownerDocument;
    const controls = list.id ? `[aria-controls~="${CSS.escape(list.id)}"]` : ":not(*)";
    const input = list.querySelector('[data-solid-search] input[type="search"]') || doc.querySelector(`[data-solid-search] input[type="search"]${controls}`);
    const field = input?.closest("[data-solid-search]");
    const accents = /* @__PURE__ */ new Map();
    function shownCollections() {
      const boxes = [...doc.querySelectorAll(`input[data-solid-collection]${controls}`)];
      if (!boxes.length) return null;
      accents.clear();
      for (const box of boxes) if (box.dataset.solidAccent) accents.set(box.dataset.solidCollection, box.dataset.solidAccent);
      return new Set(boxes.filter((box) => box.checked).map((box) => box.dataset.solidCollection));
    }
    function colourNote(item, shown) {
      const note = item.querySelector(".solid-row-note");
      if (!note) return;
      const first = shown && shown.size > 1 && item.dataset.solidIn?.split(/\s+/).find((id) => shown.has(id));
      const accent = first && accents.get(first);
      for (const name of [...note.classList]) if (name.startsWith("solid-accent-")) note.classList.remove(name);
      note.classList.toggle("solid-collection-text", Boolean(accent));
      if (accent) note.classList.add(`solid-accent-${accent}`);
    }
    function filter() {
      const query = input ? input.value.trim().toLocaleLowerCase() : "";
      const shown = shownCollections();
      const inShown = (element) => !shown || !element.dataset.solidIn || element.dataset.solidIn.split(/\s+/).some((id) => shown.has(id));
      let count = 0;
      let inCollections = 0;
      for (const group of list.querySelectorAll("[data-solid-group]")) {
        let matches = 0;
        for (const item of group.querySelectorAll(".solid-list > li")) {
          const text = (item.querySelector(".solid-row") || item).textContent;
          const collected = inShown(item);
          if (collected) inCollections++;
          item.hidden = !collected || !text.toLocaleLowerCase().includes(query);
          if (shown) colourNote(item, shown);
          if (!item.hidden) matches++;
        }
        group.hidden = matches === 0;
        count += matches;
        if (group.matches("details")) {
          if (query && matches && !group.open) {
            group.open = true;
            group.dataset.solidSearchOpened = "";
          } else if (!query && group.hasAttribute("data-solid-search-opened")) {
            group.open = false;
            delete group.dataset.solidSearchOpened;
          }
        }
      }
      list.toggleAttribute("data-solid-single", Boolean(shown) && shown.size <= 1);
      const index = list.querySelector(".solid-jump-index");
      if (index) {
        index.hidden = Boolean(query);
        if (shown) updateIndex(index);
      }
      const empty = list.querySelector("[data-solid-empty]");
      if (empty) empty.hidden = !query || count > 0 || inCollections === 0;
      const none = list.querySelector("[data-solid-none]");
      if (none) none.hidden = inCollections > 0;
      const feedback = field?.querySelector("[data-solid-results]") || list.querySelector("[data-solid-results]");
      if (feedback) feedback.textContent = query ? `${count} ${count === 1 ? "match" : "matches"}` : "";
    }
    function updateIndex(index) {
      const targets = /* @__PURE__ */ new Map();
      for (const group of list.querySelectorAll("[data-solid-group]")) {
        const heading = doc.getElementById(group.getAttribute("aria-labelledby"));
        if (heading && !group.hidden) targets.set(heading.textContent.trim(), heading.id);
      }
      for (const jump of index.querySelectorAll(".solid-jump")) {
        const id = targets.get(jump.textContent.trim());
        if (id) {
          jump.href = `#${id}`;
          jump.removeAttribute("role");
          jump.removeAttribute("aria-disabled");
        } else {
          jump.removeAttribute("href");
          jump.setAttribute("role", "link");
          jump.setAttribute("aria-disabled", "true");
        }
      }
    }
    input?.addEventListener("input", () => {
      filter();
      scrollIntoViewInline(list);
    });
    const toggles = field?.id ? [...doc.querySelectorAll(`[data-solid-search-toggle][aria-controls~="${CSS.escape(field.id)}"]`)] : [];
    function showSearch(open, { focus = true } = {}) {
      field.hidden = !open;
      for (const toggle of toggles) toggle.setAttribute("aria-expanded", String(open));
      if (open) {
        if (focus) input.focus();
        scrollIntoViewInline(list);
      } else if (input.value) {
        input.value = "";
        filter();
      }
    }
    for (const toggle of toggles) {
      toggle.addEventListener("click", () => {
        const open = field.hidden;
        showSearch(open);
        if (!open) toggle.focus();
      });
    }
    if (toggles.length) {
      input.addEventListener("keydown", (event) => {
        if (event.key !== "Escape" || event.isComposing) return;
        event.preventDefault();
        showSearch(false);
        toggles[0].focus();
      });
    }
    doc.addEventListener("change", (event) => {
      if (event.target.matches?.(`input[data-solid-collection]${controls}`)) filter();
    });
    list.addEventListener("solid-filter", filter);
    if (field && !toggles.length) field.hidden = false;
    if (toggles.length) showSearch(false, { focus: false });
    filter();
  }

  // js/fields.mjs
  function enhanceReveal(button) {
    const input = button.closest(".solid-input-group")?.querySelector("input");
    if (!input) return;
    const icon = button.querySelector("use");
    button.hidden = false;
    button.addEventListener("click", () => {
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      button.setAttribute("aria-pressed", String(show));
      icon?.setAttribute("href", icon.getAttribute("href").replace(/#eye(-off)?$/, show ? "#eye-off" : "#eye"));
    });
  }
  function enhanceSlider(input) {
    const doc = input.ownerDocument;
    const outputs = input.id ? [...doc.querySelectorAll("output")].filter((output) => output.htmlFor.contains(input.id)) : [];
    function update() {
      const min = Number(input.min || 0);
      const max = Number(input.max || 100);
      input.style.setProperty("--solid-value", `${(input.valueAsNumber - min) / (max - min) * 100}%`);
      for (const output of outputs) output.value = input.value;
    }
    input.addEventListener("input", update);
    update();
  }
  function enhanceValues(group) {
    const list = group.querySelector(".solid-value-list");
    const template = group.querySelector("template");
    const add = group.querySelector("[data-solid-add]");
    const name = group.dataset.solidValues || "Value";
    if (!list || !template || !add) return;
    const rows = () => [...list.children];
    function renumber() {
      rows().forEach((row, index) => {
        row.querySelector("input, textarea, select")?.setAttribute("aria-label", `${name} ${index + 1}`);
        row.querySelector("[data-solid-remove]")?.setAttribute("aria-label", `Remove ${name.toLowerCase()} ${index + 1}`);
      });
    }
    add.hidden = false;
    for (const remove of group.querySelectorAll("[data-solid-remove]")) remove.hidden = false;
    add.addEventListener("click", () => {
      const row = template.content.firstElementChild.cloneNode(true);
      for (const remove of row.querySelectorAll("[data-solid-remove]")) remove.hidden = false;
      list.append(row);
      renumber();
      row.querySelector("input, textarea, select")?.focus();
    });
    list.addEventListener("click", (event) => {
      const remove = event.target.closest("[data-solid-remove]");
      if (!remove) return;
      const row = remove.closest("li");
      const next = row.nextElementSibling || row.previousElementSibling;
      row.remove();
      renumber();
      (next?.querySelector("input, textarea, select") || add).focus();
    });
    renumber();
  }

  // js/letter-list.mjs
  function enhanceLetterList(list) {
    const doc = list.ownerDocument;
    const win = doc.defaultView;
    const reduceMotion = win.matchMedia("(prefers-reduced-motion: reduce)");
    const index = list.querySelector(":scope > .solid-jump-index");
    if (!index) return;
    function transition(hash, target, direction, box) {
      const root = doc.documentElement;
      box.style.viewTransitionName = "solid-letter-list";
      root.dataset.solidLetters = direction;
      const switching = doc.startViewTransition(() => {
        win.location.hash = hash;
        target.scrollIntoView({ block: "start", behavior: "instant" });
      });
      switching.finished.finally(() => {
        box.style.viewTransitionName = "";
        delete root.dataset.solidLetters;
      });
    }
    list.addEventListener("click", (event) => {
      const link = event.target.closest('a[href^="#"]');
      if (!link || reduceMotion.matches || !isPlainClick(event)) return;
      const toIndex = link.hash === `#${index.id}`;
      const toGroup = index.contains(link);
      if (!toIndex && !toGroup) return;
      const target = doc.getElementById(decodeURIComponent(link.hash.slice(1)));
      if (!target) return;
      const box = scroller(list);
      if (doc.startViewTransition && box !== doc.scrollingElement) {
        event.preventDefault();
        transition(link.hash, target, toIndex ? "index" : "list", box);
      } else if (toGroup) {
        event.preventDefault();
        navigateKeepingScroll(win, link.hash, box);
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  }

  // js/list-detail.mjs
  function enhanceListDetail(layout) {
    const doc = layout.ownerDocument;
    const win = doc.defaultView;
    const master = layout.querySelector(".solid-master");
    const detailOf = (element) => {
      const detail = element?.closest(".solid-detail");
      return detail?.parentElement === layout ? detail : null;
    };
    function select(event) {
      if (event && event.newURL !== win.location.href) return;
      const anchor = doc.getElementById(decodeURIComponent(win.location.hash.slice(1)));
      const target = detailOf(anchor);
      const links = master?.querySelectorAll(".solid-row[href]") || [];
      let previous;
      for (const link of links) {
        if (target && link.hash === "#" + anchor.id) {
          link.setAttribute("aria-current", "true");
          const group = link.closest("details:not([open])");
          if (group) group.open = true;
        } else {
          link.removeAttribute("aria-current");
        }
        if (link.href === event?.oldURL) previous = link;
      }
      if (target && anchor !== target) {
        const margin = parseFloat(getComputedStyle(anchor).scrollMarginBlockStart) || 0;
        let box = anchor.parentElement;
        while (box !== target && !(/auto|scroll/.test(getComputedStyle(box).overflowY) && box.scrollHeight > box.clientHeight)) box = box.parentElement;
        box.scrollTop += anchor.getBoundingClientRect().top - box.getBoundingClientRect().top - margin;
        (anchor.matches("[tabindex], a[href], button, input, select, textarea") ? anchor : target).focus({ preventScroll: true });
      } else if (target) {
        target.focus({ preventScroll: true });
      } else if (previous) {
        const destination = doc.querySelector(":target");
        if (!destination || master.contains(destination)) previous.focus();
      }
    }
    master?.addEventListener("click", (event) => {
      const link = event.target.closest('a[href^="#"]');
      if (!link || !isPlainClick(event)) return;
      const detail = detailOf(doc.getElementById(decodeURIComponent(link.hash.slice(1))));
      if (!detail) return;
      event.preventDefault();
      navigateKeepingScroll(win, link.hash, scroller(master));
      scrollIntoViewInline(detail);
    });
    win.addEventListener("hashchange", select);
    select();
  }

  // js/pivot.mjs
  function enhancePivot(pivot) {
    const doc = pivot.ownerDocument;
    const win = doc.defaultView;
    const reduceMotion = win.matchMedia("(prefers-reduced-motion: reduce)");
    const nav = pivot.querySelector(":scope > .solid-pivot-headers");
    const headers = [...nav?.querySelectorAll(".solid-pivot-header") || []];
    const panels = headers.map((header) => doc.getElementById(decodeURIComponent(header.hash.slice(1))));
    if (!headers.length || panels.includes(null)) return;
    nav.setAttribute("role", "tablist");
    headers.forEach((header, index) => {
      const panel = panels[index];
      header.id ||= `${panel.id}-tab`;
      header.setAttribute("role", "tab");
      header.setAttribute("aria-controls", panel.id);
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", header.id);
      if (!panel.querySelector("a[href], button, input, select, textarea, [tabindex]")) panel.tabIndex = 0;
    });
    const shown = () => {
      const target = doc.getElementById(decodeURIComponent(win.location.hash.slice(1)));
      return Math.max(0, panels.findIndex((panel) => target && panel.contains(target)));
    };
    function mark(current) {
      headers.forEach((header, index) => {
        header.setAttribute("aria-selected", String(index === current));
        header.tabIndex = index === current ? 0 : -1;
      });
      const strip = nav.getBoundingClientRect();
      const box = headers[current].getBoundingClientRect();
      if (box.left < strip.left || box.right > strip.right) nav.scrollLeft += box.left - strip.left;
    }
    function select(index, { focus = false } = {}) {
      const from = shown();
      if (index === from || index < 0 || index >= panels.length) return;
      const show = () => {
        const box = scroller(pivot);
        const top = box.scrollTop;
        const active = doc.activeElement;
        win.location.replace(`#${panels[index].id}`);
        box.scrollTo({ top, behavior: "instant" });
        mark(index);
        if (focus) headers[index].focus({ preventScroll: true });
        else if (doc.activeElement !== active) active?.focus({ preventScroll: true });
      };
      if (!doc.startViewTransition || reduceMotion.matches) {
        show();
        return;
      }
      const root = doc.documentElement;
      const rtl = getComputedStyle(pivot).direction === "rtl";
      root.style.setProperty("--solid-pivot-shift", `${index > from !== rtl ? 3 : -3}rem`);
      root.dataset.solidPivot = "";
      panels[from].style.viewTransitionName = "solid-pivot-panel";
      const switching = doc.startViewTransition(() => {
        panels[from].style.viewTransitionName = "";
        panels[index].style.viewTransitionName = "solid-pivot-panel";
        show();
      });
      switching.finished.finally(() => {
        panels[index].style.viewTransitionName = "";
        delete root.dataset.solidPivot;
        root.style.removeProperty("--solid-pivot-shift");
      });
    }
    nav.addEventListener("click", (event) => {
      const header = event.target.closest(".solid-pivot-header");
      if (!header) return;
      event.preventDefault();
      select(headers.indexOf(header));
    });
    nav.addEventListener("keydown", (event) => {
      const current = headers.indexOf(doc.activeElement);
      if (current === -1) return;
      const rtl = getComputedStyle(pivot).direction === "rtl";
      const step = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[event.key];
      let next = step === void 0 ? null : (current + step + headers.length) % headers.length;
      if (event.key === "Home") next = 0;
      if (event.key === "End") next = headers.length - 1;
      if (next === null) return;
      event.preventDefault();
      select(next, { focus: true });
    });
    let swipe = null;
    pivot.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" || !panels.some((panel) => panel.contains(event.target))) return;
      swipe = { x: event.clientX, y: event.clientY };
    });
    pivot.addEventListener("pointerup", (event) => {
      if (!swipe) return;
      const dx = event.clientX - swipe.x;
      const dy = event.clientY - swipe.y;
      swipe = null;
      if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      const rtl = getComputedStyle(pivot).direction === "rtl";
      select(shown() + (dx < 0 !== rtl ? 1 : -1));
    });
    pivot.addEventListener("pointercancel", () => {
      swipe = null;
    });
    win.addEventListener("hashchange", () => mark(shown()));
    mark(shown());
  }

  // js/reorder.mjs
  var statuses = 0;
  function enhanceReorder(list) {
    const doc = list.ownerDocument;
    const win = doc.defaultView;
    const items = () => [...list.children].filter((child) => !child.matches(".solid-reorder-marker"));
    const status = doc.createElement("p");
    status.className = "solid-sr-only";
    status.setAttribute("role", "status");
    status.id = `solid-reorder-status-${++statuses}`;
    list.after(status);
    const nameOf = (item) => {
      const title = item.querySelector(".solid-thumb-title");
      if (title) return title.textContent.trim();
      const link = item.querySelector(".solid-row, a, button");
      return (link?.firstChild?.textContent || link?.textContent || "").trim();
    };
    function refresh() {
      const all = items();
      all.forEach((item, index) => {
        for (const button of item.querySelectorAll("[data-solid-move]")) {
          const to = index + Number(button.dataset.solidMove);
          button.disabled = to < 0 || to >= all.length;
        }
      });
    }
    function place(item, reference) {
      const from = items().indexOf(item);
      if (reference === item || reference === item.nextElementSibling) return false;
      list.insertBefore(item, reference);
      const all = items();
      const to = all.indexOf(item);
      refresh();
      status.textContent = `${nameOf(item)}, ${to + 1} of ${all.length}`;
      list.dispatchEvent(new CustomEvent("solid-reorder", { bubbles: true, detail: { item, from, to } }));
      return true;
    }
    list.addEventListener("click", (event) => {
      const button = event.target.closest("[data-solid-move]");
      if (!button || !list.contains(button)) return;
      const item = items().find((each) => each.contains(button));
      const all = items();
      const to = all.indexOf(item) + Number(button.dataset.solidMove);
      if (to < 0 || to >= all.length) return;
      place(item, to > all.indexOf(item) ? all[to].nextElementSibling : all[to]);
      const partner = item.querySelector(`[data-solid-move]:not([data-solid-move="${button.dataset.solidMove}"])`);
      (button.disabled ? partner : button)?.focus();
    });
    const toggles = list.id ? doc.querySelectorAll(`[data-solid-reorder-toggle][aria-controls~="${CSS.escape(list.id)}"]`) : [];
    for (const toggle of toggles) {
      toggle.addEventListener("click", () => {
        const on = !list.hasAttribute("data-solid-reordering");
        list.toggleAttribute("data-solid-reordering", on);
        for (const each of toggles) each.setAttribute("aria-pressed", String(on));
      });
    }
    let drag = null;
    const marker = doc.createElement("div");
    marker.className = "solid-reorder-marker";
    const sideBySide = (item) => {
      const other = item.nextElementSibling?.matches(".solid-reorder-marker") ? item.previousElementSibling : item.nextElementSibling || item.previousElementSibling;
      return Boolean(other) && Math.abs(other.getBoundingClientRect().top - item.getBoundingClientRect().top) < 4;
    };
    function slot(x, y) {
      let best = null;
      for (const item of items()) {
        if (item === drag.item) continue;
        const box = item.getBoundingClientRect();
        const distance = Math.hypot(x - (box.left + box.width / 2), y - (box.top + box.height / 2));
        if (!best || distance < best.distance) best = { item, box, distance };
      }
      if (!best) return null;
      const across = sideBySide(best.item);
      const rtl = getComputedStyle(list).direction === "rtl";
      const after = across ? x > best.box.left + best.box.width / 2 !== rtl : y > best.box.top + best.box.height / 2;
      return { ...best, across, after, reference: after ? best.item.nextElementSibling : best.item };
    }
    function showMarker(target) {
      const frame = list.getBoundingClientRect();
      const { box, across, after } = target;
      const style = marker.style;
      if (across) {
        const rtl = getComputedStyle(list).direction === "rtl";
        const edge = after !== rtl ? box.right : box.left;
        Object.assign(style, { left: `${edge - frame.left + list.scrollLeft - 2}px`, top: `${box.top - frame.top + list.scrollTop}px`, width: "4px", height: `${box.height}px` });
      } else {
        const edge = after ? box.bottom : box.top;
        Object.assign(style, { left: `${box.left - frame.left + list.scrollLeft}px`, top: `${edge - frame.top + list.scrollTop - 2}px`, width: `${box.width}px`, height: "4px" });
      }
      if (!marker.isConnected) list.append(marker);
    }
    function end(commit) {
      if (!drag) return;
      const { item, handle, pointerId, target } = drag;
      drag = null;
      marker.remove();
      item.removeAttribute("data-solid-dragging");
      list.removeAttribute("data-solid-dragging-active");
      if (handle.hasPointerCapture(pointerId)) handle.releasePointerCapture(pointerId);
      if (commit && target) place(item, target.reference);
    }
    list.addEventListener("pointerdown", (event) => {
      if (list.matches("[data-simply-drop]")) return;
      const handle = event.target.closest(".solid-drag-handle");
      if (!handle || !list.contains(handle) || event.button !== 0) return;
      const item = items().find((each) => each.contains(handle));
      event.preventDefault();
      handle.setPointerCapture(event.pointerId);
      drag = { item, handle, pointerId: event.pointerId, target: null };
      item.setAttribute("data-solid-dragging", "");
      list.setAttribute("data-solid-dragging-active", "");
    });
    list.addEventListener("pointermove", (event) => {
      if (!drag || event.pointerId !== drag.pointerId) return;
      drag.target = slot(event.clientX, event.clientY);
      if (drag.target) showMarker(drag.target);
    });
    list.addEventListener("pointerup", (event) => {
      if (drag && event.pointerId === drag.pointerId) end(true);
    });
    list.addEventListener("pointercancel", () => end(false));
    win.addEventListener("keydown", (event) => {
      if (drag && event.key === "Escape") end(false);
    });
    refresh();
  }

  // js/row-actions.mjs
  var LONG_PRESS = 500;
  var wired = /* @__PURE__ */ new WeakSet();
  function enhanceRowMenus(doc) {
    if (wired.has(doc)) return;
    wired.add(doc);
    let press = null;
    let suppressClick = false;
    const rowOf = (target) => target.closest?.(".solid-row-item");
    const menuOf = (item) => item?.querySelector(".solid-menu[popover]");
    function open(item, focusFirst) {
      const menu = menuOf(item);
      if (!menu || menu.matches(":popover-open")) return;
      menu.showPopover();
      if (focusFirst) menu.querySelector(".solid-menu-item:not(:disabled)")?.focus();
    }
    const cancel = () => {
      if (press) clearTimeout(press.timer);
      press = null;
    };
    doc.addEventListener("contextmenu", (event) => {
      const item = rowOf(event.target);
      if (!menuOf(item) || event.target.closest(".solid-menu")) return;
      event.preventDefault();
      if (press?.long) return;
      if (event.buttons) {
        doc.addEventListener("pointerup", () => setTimeout(() => open(item, false)), { once: true });
      } else {
        open(item, !event.pointerType);
      }
    });
    doc.addEventListener("pointerdown", (event) => {
      suppressClick = false;
      if (event.pointerType !== "touch") return;
      const item = rowOf(event.target);
      if (!menuOf(item) || event.target.closest(".solid-menu, .solid-row-action")) return;
      const current = {
        item,
        long: false,
        start: { x: event.clientX, y: event.clientY },
        timer: setTimeout(() => {
          current.long = true;
          suppressClick = true;
        }, LONG_PRESS)
      };
      press = current;
    });
    doc.addEventListener("pointermove", (event) => {
      if (press && !press.long && Math.hypot(event.clientX - press.start.x, event.clientY - press.start.y) > 10) cancel();
    });
    doc.addEventListener("pointerup", () => {
      if (press?.long) {
        const { item } = press;
        setTimeout(() => open(item, false));
      }
      cancel();
    });
    doc.addEventListener("pointercancel", cancel);
    doc.addEventListener("click", (event) => {
      if (!suppressClick) return;
      suppressClick = false;
      event.preventDefault();
      event.stopPropagation();
    }, true);
  }
  var removals = 0;
  function removeWithUndo(item, { text, undo = "undo", timeout = 1e4 } = {}) {
    const doc = item.ownerDocument;
    return new Promise((resolve) => {
      const original = [...item.childNodes];
      const placeholder = doc.createElement("div");
      placeholder.className = "solid-row-removed";
      const note = doc.createElement("span");
      note.className = "solid-row-removed-text";
      note.id = `solid-removed-${++removals}`;
      note.textContent = text;
      const button = doc.createElement("button");
      button.type = "button";
      button.className = "solid-button solid-button-quiet";
      button.textContent = undo;
      button.setAttribute("aria-describedby", note.id);
      placeholder.append(note, button);
      item.replaceChildren(placeholder);
      button.focus();
      let remaining = timeout;
      let started = 0;
      let timer = 0;
      let settled = false;
      const run = () => {
        if (timer || settled) return;
        started = Date.now();
        timer = setTimeout(commit, remaining);
      };
      const pause = () => {
        if (!timer) return;
        clearTimeout(timer);
        timer = 0;
        remaining = Math.max(2e3, remaining - (Date.now() - started));
      };
      function restore() {
        settled = true;
        pause();
        item.replaceChildren(...original);
        item.querySelector("a[href], button")?.focus();
        resolve(true);
      }
      function commit() {
        settled = true;
        timer = 0;
        const hadFocus = item.contains(doc.activeElement);
        const next = item.nextElementSibling || item.previousElementSibling;
        item.remove();
        if (hadFocus) next?.querySelector("a[href], button")?.focus();
        resolve(false);
      }
      button.addEventListener("click", restore);
      placeholder.addEventListener("pointerenter", pause);
      placeholder.addEventListener("pointerleave", run);
      placeholder.addEventListener("focusin", pause);
      placeholder.addEventListener("focusout", (event) => {
        if (!placeholder.contains(event.relatedTarget)) run();
      });
      if (!placeholder.contains(doc.activeElement)) run();
    });
  }

  // js/view.mjs
  var views = 0;
  function enhanceView(view) {
    const doc = view.ownerDocument;
    const win = doc.defaultView;
    const frame = view.querySelector(":scope > .solid-view-frame");
    if (!frame) return;
    const live = doc.createElement("p");
    live.className = "solid-sr-only";
    live.setAttribute("role", "status");
    live.id = `solid-view-status-${++views}`;
    view.append(live);
    if (!view.hasAttribute("tabindex")) view.tabIndex = -1;
    const textOf = (selector) => (view.querySelector(selector)?.textContent || "").replace(/\s+/g, " ").trim();
    let last = null;
    function update() {
      const state = view.dataset.solidView || "ready";
      if (state === last) return;
      last = state;
      const hidden = state !== "ready";
      frame.inert = hidden;
      view.setAttribute("aria-busy", String(state === "loading"));
      const active = doc.activeElement;
      if (view.contains(active) && active !== view && (active === frame ? hidden : state !== "failed")) {
        view.focus({ preventScroll: true });
      }
      live.textContent = state === "loading" ? textOf(".solid-view-loading") : state === "failed" ? textOf(".solid-view-failed .solid-alert-body") || textOf(".solid-view-failed") : "";
    }
    new win.MutationObserver(update).observe(view, { attributes: true, attributeFilter: ["data-solid-view"] });
    new win.MutationObserver(() => {
      if (frame.getAttribute("src")) view.dataset.solidView = "loading";
    }).observe(frame, { attributes: true, attributeFilter: ["src"] });
    frame.addEventListener("load", () => {
      if (!frame.getAttribute("src") || view.hasAttribute("data-solid-view-confirm")) return;
      if (view.dataset.solidView === "loading") view.dataset.solidView = "ready";
    });
    update();
  }

  // js/title-edit.mjs
  function enhanceTitle(input) {
    let saved = input.value;
    input.addEventListener("focus", () => {
      saved = input.value;
    });
    input.addEventListener("keydown", (event) => {
      if (event.isComposing) return;
      if (event.key === "Enter") {
        event.preventDefault();
        input.blur();
      } else if (event.key === "Escape") {
        event.preventDefault();
        input.value = saved;
        input.blur();
      }
    });
    input.ownerDocument.defaultView.addEventListener("change", (event) => {
      if (event.target !== input) return;
      if (input.required && !input.value.trim()) {
        input.value = saved;
        event.stopPropagation();
        return;
      }
      saved = input.value;
    }, true);
  }

  // js/side-panel.mjs
  function enhanceSidePanel(panel) {
    const doc = panel.ownerDocument;
    const win = doc.defaultView;
    const layout = panel.closest(".solid-sides");
    if (!layout || !panel.id) return;
    const toggles = () => [...doc.querySelectorAll(`[data-solid-side-toggle][aria-controls~="${CSS.escape(panel.id)}"]`)];
    const overlay = () => layout.clientWidth <= 40 * parseFloat(getComputedStyle(doc.documentElement).fontSize);
    let opener = null;
    function show(open, { focus = true } = {}) {
      for (const toggle of toggles()) toggle.setAttribute("aria-expanded", String(open));
      if (open === !panel.hidden) return;
      const hadFocus = panel.contains(doc.activeElement);
      panel.hidden = !open;
      if (open && focus && overlay()) {
        const first = panel.querySelector(".solid-side-content :is(a[href], button, input, select, textarea, [tabindex])");
        if (first) first.focus();
        else {
          panel.tabIndex = -1;
          panel.focus();
        }
      }
      if (!open && hadFocus) (opener?.isConnected ? opener : toggles()[0])?.focus();
      panel.dispatchEvent(new CustomEvent("solid-side-toggle", { bubbles: true, detail: { open } }));
    }
    doc.addEventListener("click", (event) => {
      const toggle = event.target.closest("[data-solid-side-toggle]");
      if (toggle && toggles().includes(toggle)) {
        opener = toggle;
        show(panel.hidden);
      }
    });
    panel.addEventListener("click", (event) => {
      if (event.target.closest("[data-solid-side-close]")) show(false);
    });
    layout.addEventListener("click", (event) => {
      if (event.target !== layout || !overlay() || panel.hidden) return;
      show(false);
      (opener?.isConnected ? opener : toggles()[0])?.focus();
    });
    panel.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && overlay() && !panel.hidden) {
        event.preventDefault();
        show(false);
      }
    });
    let narrow = overlay();
    let wideOpen = !panel.hidden;
    show(narrow ? false : !panel.hidden, { focus: false });
    new win.ResizeObserver(() => {
      if (overlay() === narrow) return;
      narrow = overlay();
      if (narrow) {
        wideOpen = !panel.hidden;
        show(false, { focus: false });
      } else {
        show(wideOpen, { focus: false });
      }
    }).observe(layout);
    const handle = panel.querySelector(":scope > .solid-side-handle");
    if (!handle) return;
    const atEnd = panel.classList.contains("solid-side-end");
    const bounds = () => {
      const min = Number(panel.dataset.solidSideMin) || 160;
      const max = Number(panel.dataset.solidSideMax) || Math.round(layout.clientWidth * 0.6);
      return { min, max: Math.max(min, max) };
    };
    function describe(width = Math.round(panel.getBoundingClientRect().width)) {
      if (panel.hidden || overlay()) return;
      const { min, max } = bounds();
      handle.setAttribute("aria-valuemin", String(min));
      handle.setAttribute("aria-valuemax", String(max));
      handle.setAttribute("aria-valuenow", String(width));
    }
    function resize(width) {
      const { min, max } = bounds();
      const value = Math.round(Math.min(max, Math.max(min, width)));
      panel.style.setProperty("--solid-side-size", `${value}px`);
      describe(value);
      panel.dispatchEvent(new CustomEvent("solid-side-resize", { bubbles: true, detail: { width: value } }));
    }
    const grow = () => (atEnd ? -1 : 1) * (getComputedStyle(layout).direction === "rtl" ? -1 : 1);
    let drag = null;
    handle.addEventListener("pointerdown", (event) => {
      if (!event.isPrimary || event.button !== 0) return;
      event.preventDefault();
      drag = { x: event.clientX, width: panel.getBoundingClientRect().width, id: event.pointerId };
      handle.setPointerCapture(event.pointerId);
      handle.setAttribute("data-solid-dragging", "");
      handle.focus({ preventScroll: true });
    });
    handle.addEventListener("pointermove", (event) => {
      if (drag && event.pointerId === drag.id) resize(drag.width + (event.clientX - drag.x) * grow());
    });
    handle.addEventListener("lostpointercapture", () => {
      drag = null;
      handle.removeAttribute("data-solid-dragging");
    });
    handle.addEventListener("keydown", (event) => {
      const width = panel.getBoundingClientRect().width;
      const step = (event.shiftKey ? 64 : 16) * grow();
      const { min, max } = bounds();
      const next = { ArrowRight: width + step, ArrowLeft: width - step, Home: min, End: max }[event.key];
      if (next === void 0) return;
      event.preventDefault();
      resize(next);
    });
    new win.ResizeObserver(() => describe()).observe(panel);
    describe();
  }

  // js/selection-bar.mjs
  function enhanceSelectionBar(editable) {
    const doc = editable.ownerDocument;
    const win = doc.defaultView;
    const bar = doc.getElementById(editable.dataset.solidSelectionBar);
    if (!bar) return;
    const open = () => bar.matches(":popover-open");
    const hide = () => {
      if (open()) bar.hidePopover();
    };
    function selectionPlace() {
      const selection = doc.getSelection();
      if (!selection?.rangeCount || selection.isCollapsed) return null;
      const range = selection.getRangeAt(0);
      if (!editable.contains(range.commonAncestorContainer)) return null;
      const rect = range.getBoundingClientRect();
      if (!rect.width && !rect.height) return null;
      const lines = [...range.getClientRects()].filter((line) => line.width || line.height);
      if (!lines.length || rect.height < lines[0].height * 1.5) return { rect };
      const rtl = getComputedStyle(editable).direction === "rtl";
      const edge = (atEnd, line) => {
        const caret = range.cloneRange();
        caret.collapse(!atEnd);
        const box = caret.getBoundingClientRect();
        if (box.height) return box.left;
        return atEnd !== rtl ? line.right : line.left;
      };
      return { rect, below: edge(true, lines.at(-1)), above: edge(false, lines[0]) };
    }
    function update() {
      const active = doc.activeElement;
      const place = (editable.contains(active) || bar.contains(active)) && selectionPlace();
      if (!place) {
        if (!bar.contains(doc.activeElement)) hide();
        return;
      }
      if (!open()) bar.showPopover();
      placeFloatingBar(bar, place.rect, place);
      bar.dispatchEvent(new CustomEvent("solid-selection", { bubbles: true }));
    }
    const reposition = () => {
      const place = open() && selectionPlace();
      if (place) placeFloatingBar(bar, place.rect, place);
    };
    doc.addEventListener("selectionchange", update);
    win.addEventListener("scroll", reposition, { capture: true, passive: true });
    win.addEventListener("resize", reposition);
    win.visualViewport?.addEventListener("resize", reposition);
    win.visualViewport?.addEventListener("scroll", reposition);
    doc.addEventListener("focusin", (event) => {
      if (!editable.contains(event.target) && !bar.contains(event.target)) hide();
    });
    bar.addEventListener("mousedown", (event) => {
      if (event.target.closest("button")) event.preventDefault();
    });
    bar.addEventListener("keydown", (event) => {
      const buttons = [...bar.querySelectorAll("button:not(:disabled)")];
      const index = buttons.indexOf(doc.activeElement);
      if (event.key === "Escape") {
        event.preventDefault();
        hide();
        editable.focus();
      } else if ((event.key === "ArrowRight" || event.key === "ArrowLeft") && index !== -1) {
        event.preventDefault();
        const step = event.key === "ArrowRight" === (getComputedStyle(bar).direction !== "rtl") ? 1 : -1;
        buttons[(index + step + buttons.length) % buttons.length].focus();
      }
    });
  }
  function placeFloatingBar(bar, rect, { below, above } = {}) {
    const win = bar.ownerDocument.defaultView;
    const viewport = win.visualViewport;
    const view = viewport ? { left: viewport.offsetLeft, top: viewport.offsetTop, width: viewport.width, height: viewport.height } : { left: 0, top: 0, width: win.innerWidth, height: win.innerHeight };
    const edge = 8;
    const gap = 12;
    const width = bar.offsetWidth;
    const height = bar.offsetHeight;
    let side = "below";
    let top = rect.bottom + gap;
    if (top + height > view.top + view.height - edge && rect.top - gap - height >= view.top + edge) {
      side = "above";
      top = rect.top - gap - height;
    }
    top = Math.max(view.top + edge, Math.min(top, view.top + view.height - height - edge));
    const middle = rect.left + rect.width / 2;
    const target = (side === "below" ? below : above) ?? middle;
    let left = target - width / 2;
    left = Math.max(view.left + edge, Math.min(left, view.left + view.width - width - edge));
    const arrow = Math.max(12, Math.min(target - left, width - 12));
    bar.dataset.solidSide = side;
    bar.style.top = `${Math.round(top)}px`;
    bar.style.left = `${Math.round(left)}px`;
    bar.style.setProperty("--solid-arrow-x", `${Math.round(arrow)}px`);
  }

  // js/validate.mjs
  var generated = 0;
  function enhanceValidation(form) {
    const doc = form.ownerDocument;
    const summary = form.querySelector("[data-solid-error-summary]");
    const list = summary?.querySelector(".solid-error-summary-list");
    const errors = /* @__PURE__ */ new WeakMap();
    form.noValidate = true;
    const idOf = (element) => element.id || (element.id = `solid-field-${++generated}`);
    function labelOf(field) {
      const label = field.labels?.[0];
      if (!label) return field.getAttribute("aria-label") || field.name;
      const copy = label.cloneNode(true);
      for (const note of copy.querySelectorAll(".solid-label-note")) note.remove();
      return copy.textContent.trim();
    }
    function showError(field) {
      field.setAttribute("aria-invalid", "true");
      let error = errors.get(field);
      if (!error) {
        error = doc.createElement("p");
        error.className = "solid-error";
        error.id = `${idOf(field)}-error`;
        (field.closest(".solid-input-group, .solid-value-row") || field).after(error);
        field.setAttribute("aria-describedby", `${field.getAttribute("aria-describedby") || ""} ${error.id}`.trim());
        errors.set(field, error);
      }
      error.textContent = field.validationMessage;
      error.hidden = false;
    }
    function clearError(field) {
      field.removeAttribute("aria-invalid");
      const error = errors.get(field);
      if (error) error.hidden = true;
      list?.querySelector(`a[href="#${CSS.escape(field.id)}"]`)?.closest("li").remove();
      if (summary && list && !list.children.length) summary.hidden = true;
    }
    form.addEventListener("submit", (event) => {
      if (event.submitter?.formNoValidate) return;
      const fields = [...form.elements].filter((element) => element.willValidate);
      const invalid = fields.filter((field) => !field.validity.valid);
      for (const field of fields) {
        if (invalid.includes(field)) showError(field);
        else if (field.getAttribute("aria-invalid") === "true") clearError(field);
      }
      if (!invalid.length) return;
      event.preventDefault();
      if (!summary || !list) {
        invalid[0].focus();
        return;
      }
      list.replaceChildren(...invalid.map((field) => {
        const item = doc.createElement("li");
        const link = doc.createElement("a");
        link.href = `#${idOf(field)}`;
        link.textContent = `${labelOf(field)}: ${field.validationMessage}`;
        item.append(link);
        return item;
      }));
      summary.hidden = false;
      summary.tabIndex = -1;
      summary.focus();
    });
    const recheck = (event) => {
      const field = event.target;
      if (field.getAttribute?.("aria-invalid") === "true" && field.validity?.valid) clearError(field);
    };
    form.addEventListener("input", recheck);
    form.addEventListener("change", recheck);
    summary?.addEventListener("click", (event) => {
      const link = event.target.closest('a[href^="#"]');
      const field = link && doc.getElementById(decodeURIComponent(link.hash.slice(1)));
      if (!field) return;
      event.preventDefault();
      field.focus();
    });
  }

  // js/toast.mjs
  var DURATION = 1e4;
  var hosts = /* @__PURE__ */ new WeakMap();
  var X = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
  function hostFor(doc) {
    const parent = [...doc.querySelectorAll("dialog:modal")].filter((dialog) => !dialog.hasAttribute("data-solid-covered")).at(-1) || doc.body;
    let host = hosts.get(parent);
    if (!host) {
      const status = doc.createElement("p");
      status.className = "solid-sr-only";
      status.setAttribute("role", "status");
      const region = doc.createElement("div");
      region.className = "solid-toasts";
      region.setAttribute("popover", "manual");
      parent.append(status, region);
      host = { status, region, toast: null };
      hosts.set(parent, host);
    }
    return host;
  }
  function notify(text, { title = "", document: doc = globalThis.document } = {}) {
    const host = hostFor(doc);
    if (host.toast) host.toast.remove();
    const toast = doc.createElement("div");
    toast.className = "solid-toast";
    const body = doc.createElement("div");
    body.className = "solid-toast-body";
    if (title) {
      const heading = doc.createElement("p");
      heading.className = "solid-toast-title";
      heading.textContent = title;
      body.append(heading);
    }
    const message = doc.createElement("p");
    message.className = "solid-toast-text";
    message.textContent = text;
    body.append(message);
    const dismiss = doc.createElement("button");
    dismiss.type = "button";
    dismiss.className = "solid-toast-dismiss";
    dismiss.setAttribute("aria-label", "Dismiss notification");
    dismiss.innerHTML = X;
    toast.append(body, dismiss);
    host.toast = toast;
    host.region.append(toast);
    if (!host.region.matches(":popover-open")) host.region.showPopover();
    const returnFocus = doc.activeElement;
    host.status.textContent = "";
    setTimeout(() => {
      host.status.textContent = title ? `${title}. ${text}` : text;
    }, 100);
    let remaining = DURATION;
    let started = 0;
    let timer = 0;
    const run = () => {
      if (timer || toast.dataset.solidClosing !== void 0) return;
      started = Date.now();
      timer = setTimeout(close, remaining);
    };
    const pause = () => {
      if (!timer) return;
      clearTimeout(timer);
      timer = 0;
      remaining = Math.max(2e3, remaining - (Date.now() - started));
    };
    function close() {
      pause();
      if (toast.dataset.solidClosing !== void 0) return;
      const hadFocus = toast.contains(doc.activeElement);
      toast.dataset.solidClosing = "";
      const ms = parseFloat(getComputedStyle(toast).transitionDuration) * 1e3 || 0;
      setTimeout(() => {
        toast.remove();
        if (host.toast === toast) {
          host.toast = null;
          host.region.hidePopover();
        }
        if (hadFocus && returnFocus?.isConnected) returnFocus.focus();
      }, ms + 20);
    }
    toast.addEventListener("pointerenter", pause);
    toast.addEventListener("pointerleave", run);
    toast.addEventListener("focusin", pause);
    toast.addEventListener("focusout", (event) => {
      if (!toast.contains(event.relatedTarget)) run();
    });
    dismiss.addEventListener("click", close);
    run();
    return { close };
  }

  // js/index.mjs
  var enhanced = /* @__PURE__ */ new WeakSet();
  function init(root = document) {
    enhanceRowMenus(root.ownerDocument || root);
    for (const element of root.querySelectorAll("[data-solid-filter], .solid-letter-list, .solid-list-detail, .solid-menu[popover][id], dialog.solid-form-dialog, [data-solid-selection-bar], [data-solid-reveal], input.solid-slider, [data-solid-values], form[data-solid-validate], .solid-pivot, [data-solid-reorder], nav.solid-breadcrumbs, .solid-view, input.solid-title-input, .solid-side[id]")) {
      if (enhanced.has(element)) continue;
      if (element.matches("[data-solid-filter]")) enhanceFilter(element);
      if (element.matches(".solid-letter-list")) enhanceLetterList(element);
      if (element.matches(".solid-list-detail")) enhanceListDetail(element);
      if (element.matches(".solid-menu")) enhanceMenu(element);
      if (element.matches("dialog.solid-form-dialog")) enhanceDialog(element);
      if (element.matches("[data-solid-selection-bar]")) enhanceSelectionBar(element);
      if (element.matches("[data-solid-reveal]")) enhanceReveal(element);
      if (element.matches("input.solid-slider")) enhanceSlider(element);
      if (element.matches("[data-solid-values]")) enhanceValues(element);
      if (element.matches("form[data-solid-validate]")) enhanceValidation(element);
      if (element.matches(".solid-pivot")) enhancePivot(element);
      if (element.matches("[data-solid-reorder]")) enhanceReorder(element);
      if (element.matches("nav.solid-breadcrumbs")) enhanceBreadcrumbs(element);
      if (element.matches(".solid-view")) enhanceView(element);
      if (element.matches("input.solid-title-input")) enhanceTitle(element);
      if (element.matches(".solid-side[id]")) enhanceSidePanel(element);
      enhanced.add(element);
    }
  }

  // <stdin>
  var css = { "solid-theme": `@layer reset, setup, theme, base, component, page, utility;

/* Registered colours resolve light-dark() on the theme element. Text boxes use
 * a light color-scheme in both modes and still receive the dark-mode values,
 * and the accent text can be derived from the chosen accent. */
@property --solid-control-surface { syntax: '<color>'; inherits: true; initial-value: #ffffff; }
@property --solid-border { syntax: '<color>'; inherits: true; initial-value: #767676; }
@property --solid-accent { syntax: '<color>'; inherits: true; initial-value: #0050ef; }
@property --solid-on-accent { syntax: '<color>'; inherits: true; initial-value: #ffffff; }
@property --solid-accent-text { syntax: '<color>'; inherits: true; initial-value: #0050ef; }
@property --solid-error { syntax: '<color>'; inherits: true; initial-value: #c50f00; }

@layer theme {
  /* THE DS ADAPTER. Keep all --ds-* references in this section.
   * Reapply .solid-theme at an independently themed boundary to resolve aliases
   * against that boundary's host tokens. Override on the same element.
   *
   * The remaining values give the look: black or
   * white surfaces, one accent colour, flat chrome, Segoe type in light weights
   * for display sizes, and short exponential motion. Values that fall short of
   * WCAG AA contrast in the original (subtle text, white on cyan) are adjusted.
   */
  .solid-theme {
    --solid-space: var(--ds-space, 1.6rem);

    --solid-font: "Segoe UI", "Segoe WP", Selawik, "Open Sans", "Noto Sans", "Helvetica Neue", Arial, sans-serif;
    --solid-light: 300;
    --solid-title-size: clamp(2.75rem, 8vw, 5rem);
    --solid-semibold: 600;

    --solid-surface: light-dark(#ffffff, #000000);
    --solid-chrome: light-dark(#e6e6e6, #1f1f1f);
    --solid-text: light-dark(#1a1a1a, #ffffff);
    --solid-muted: light-dark(#616161, #a6a6a6);
    --solid-divider: light-dark(#cccccc, #333333);
    --solid-close-surface: light-dark(#d4d4d4, #333333);
    /* The accent as a fill (buttons, tiles) with readable text on it, and as
     * text or thin lines on the page. The text shade follows the fill: darker on
     * a light page, lighter on a dark one, keeping at least 4.5:1. */
    --solid-accent: light-dark(#0050ef, #1ba1e2);
    --solid-on-accent: light-dark(#ffffff, #000000);
    --solid-accent-text: light-dark(
      oklch(from var(--solid-accent) min(l, 0.46) c h),
      oklch(from var(--solid-accent) max(l, 0.72) c h)
    );
    --solid-selected: light-dark(rgb(0 0 0 / 0.08), rgb(255 255 255 / 0.14));
    --solid-error: light-dark(#c50f00, #ff5c4d);
    --solid-warning: light-dark(#8a5c02, #f0a30a);
    --solid-success: light-dark(#037702, #60a917);
    --solid-focus: var(--solid-text);

    /* Text boxes stay light in both modes and turn white while editing. */
    --solid-control-surface: light-dark(#ffffff, #bfbfbf);
    --solid-control-focus-surface: #ffffff;
    --solid-control-text: #000000;
    --solid-control-hint: #4d4d4d;
    --solid-border: light-dark(#767676, #bfbfbf);

    --solid-radius: 0;
    --solid-stroke: 2px;
    --solid-target: 2.75rem;
    --solid-gap: calc(var(--solid-space) * 0.75);
    --solid-inset: var(--solid-space);
    --solid-sticky-top: 0px;
    --solid-elevation: none;
    --solid-popup-elevation: none;

    /* Motion: entering decelerates, leaving accelerates. Leaving
     * is shorter and starts at once, so a closing surface does not linger. */
    --solid-ease: cubic-bezier(0.1, 0.9, 0.2, 1);
    --solid-ease-exit: cubic-bezier(0.4, 0, 1, 1);
    --solid-duration: 0.25s;
    --solid-duration-exit: calc(var(--solid-duration) * 0.7);
    --solid-press: 0.97;
    color-scheme: light;
  }
  @media (prefers-color-scheme: dark) {
    .solid-theme { color-scheme: dark; }
  }
  .solid-theme.ds-lightmode,
  :where(.ds-lightmode) .solid-theme {
    color-scheme: light;
  }
  .solid-theme.ds-darkmode,
  :where(.ds-darkmode) .solid-theme {
    color-scheme: dark;
  }
  @media (prefers-reduced-motion: reduce) {
    .solid-theme {
      --solid-duration: 0s;
      --solid-press: 1;
    }
  }
}

@layer base {
  .solid-theme {
    font-family: var(--solid-font);
    font-size: 1rem;
    font-weight: 400;
    line-height: 1.45;
    color: var(--solid-text);
    background: var(--solid-surface);
  }
  /* The DS colours links per state; keep every state in the accent text colour. */
  :where(.solid-theme) a,
  :where(.solid-theme) a:is(:link, :visited, :hover, :active) { color: var(--solid-accent-text); }
  :where(.solid-theme) :focus-visible {
    outline: 2px solid var(--solid-focus);
    outline-offset: 2px;
  }
  /* New views slide up into place. */
  @keyframes solid-enter {
    from { opacity: 0; translate: 0 1rem; }
  }
}

@layer utility {
  .solid-theme [hidden] { display: none !important; }
  /* Text for assistive technology only. */
  .solid-sr-only {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    margin: -1px;
    padding: 0;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
}
`, "solid-accents": `@layer theme {
  /* Accent colours: a palette of twenty, plus the default blue. Each sets the
   * colour as a fill and the black or white text that reads best on it. The
   * accent as text on the page (--solid-accent-text) follows from the theme:
   * darker on a light page, lighter on a dark one. Apply solid-accent-<name> to
   * the themed element or an ancestor such as <html> to change the whole
   * theme, or to one item, such as a home screen tile, to colour only that.
   * The class is doubled so an element's own colour outranks one chosen on
   * an ancestor, such as a swatch with its own colour on a themed page. */
  .solid-accent-blue.solid-accent-blue,
  :where(.solid-accent-blue) .solid-theme {
    --solid-accent: light-dark(#0050ef, #1ba1e2);
    --solid-on-accent: light-dark(#ffffff, #000000);
  }
  .solid-accent-lime.solid-accent-lime,
  :where(.solid-accent-lime) .solid-theme {
    --solid-accent: #a4c400;
    --solid-on-accent: #000000;
  }
  .solid-accent-green.solid-accent-green,
  :where(.solid-accent-green) .solid-theme {
    --solid-accent: #60a917;
    --solid-on-accent: #000000;
  }
  .solid-accent-emerald.solid-accent-emerald,
  :where(.solid-accent-emerald) .solid-theme {
    --solid-accent: #008a00;
    --solid-on-accent: #000000;
  }
  .solid-accent-teal.solid-accent-teal,
  :where(.solid-accent-teal) .solid-theme {
    --solid-accent: #00aba9;
    --solid-on-accent: #000000;
  }
  .solid-accent-cyan.solid-accent-cyan,
  :where(.solid-accent-cyan) .solid-theme {
    --solid-accent: #1ba1e2;
    --solid-on-accent: #000000;
  }
  .solid-accent-cobalt.solid-accent-cobalt,
  :where(.solid-accent-cobalt) .solid-theme {
    --solid-accent: #0050ef;
    --solid-on-accent: #ffffff;
  }
  .solid-accent-indigo.solid-accent-indigo,
  :where(.solid-accent-indigo) .solid-theme {
    --solid-accent: #6a00ff;
    --solid-on-accent: #ffffff;
  }
  .solid-accent-violet.solid-accent-violet,
  :where(.solid-accent-violet) .solid-theme {
    --solid-accent: #aa00ff;
    --solid-on-accent: #ffffff;
  }
  .solid-accent-pink.solid-accent-pink,
  :where(.solid-accent-pink) .solid-theme {
    --solid-accent: #f472d0;
    --solid-on-accent: #000000;
  }
  .solid-accent-magenta.solid-accent-magenta,
  :where(.solid-accent-magenta) .solid-theme {
    --solid-accent: #d80073;
    --solid-on-accent: #ffffff;
  }
  .solid-accent-crimson.solid-accent-crimson,
  :where(.solid-accent-crimson) .solid-theme {
    --solid-accent: #a20025;
    --solid-on-accent: #ffffff;
  }
  .solid-accent-red.solid-accent-red,
  :where(.solid-accent-red) .solid-theme {
    --solid-accent: #e51400;
    --solid-on-accent: #ffffff;
  }
  .solid-accent-orange.solid-accent-orange,
  :where(.solid-accent-orange) .solid-theme {
    --solid-accent: #fa6800;
    --solid-on-accent: #000000;
  }
  .solid-accent-amber.solid-accent-amber,
  :where(.solid-accent-amber) .solid-theme {
    --solid-accent: #f0a30a;
    --solid-on-accent: #000000;
  }
  .solid-accent-yellow.solid-accent-yellow,
  :where(.solid-accent-yellow) .solid-theme {
    --solid-accent: #e3c800;
    --solid-on-accent: #000000;
  }
  .solid-accent-brown.solid-accent-brown,
  :where(.solid-accent-brown) .solid-theme {
    --solid-accent: #825a2c;
    --solid-on-accent: #ffffff;
  }
  .solid-accent-olive.solid-accent-olive,
  :where(.solid-accent-olive) .solid-theme {
    --solid-accent: #6d8764;
    --solid-on-accent: #000000;
  }
  .solid-accent-steel.solid-accent-steel,
  :where(.solid-accent-steel) .solid-theme {
    --solid-accent: #647687;
    --solid-on-accent: #ffffff;
  }
  .solid-accent-mauve.solid-accent-mauve,
  :where(.solid-accent-mauve) .solid-theme {
    --solid-accent: #76608a;
    --solid-on-accent: #ffffff;
  }
  .solid-accent-taupe.solid-accent-taupe,
  :where(.solid-accent-taupe) .solid-theme {
    --solid-accent: #87794e;
    --solid-on-accent: #000000;
  }
  /* Any colour: set --solid-accent on the themed element itself (an oklch()
   * colour, say) and add solid-accent-custom; the text on it turns black or
   * white, whichever reads better. An embed takes the colour its host gives
   * it this way.
   *
   *   <body class="solid-theme solid-accent-custom"
   *     style="--solid-accent: oklch(0.66 0.11 195)"> */
  .solid-accent-custom.solid-accent-custom {
    --solid-on-accent: oklch(from var(--solid-accent) clamp(0, (0.565 - l) * 1000, 1) 0 0);
  }
}
`, "solid-heading": "@layer component {\n  /* An uppercase application title above a large, light page title. */\n  .solid-context, .solid-title, .solid-section-title, .solid-caption {\n    margin: 0;\n    font-family: var(--solid-font);\n    overflow-wrap: anywhere;\n  }\n  .solid-context {\n    font-size: 0.875rem;\n    font-weight: var(--solid-semibold);\n    line-height: 1.5;\n    letter-spacing: 0.04em;\n    text-transform: uppercase;\n    color: var(--solid-text);\n  }\n  .solid-title {\n    margin-inline-start: -0.04em;\n    font-size: var(--solid-title-size);\n    font-weight: var(--solid-light);\n    line-height: 1.05;\n    letter-spacing: -0.02em;\n  }\n  .solid-section-title {\n    font-size: clamp(1.75rem, 3.5vw, 2.5rem);\n    font-weight: var(--solid-light);\n    line-height: 1.15;\n    letter-spacing: -0.01em;\n  }\n  .solid-caption { color: var(--solid-muted); font-size: 0.9375rem; }\n}\n", "solid-prose": '@layer component {\n  /* Long-form text: notes, documents and help pages, written as plain HTML.\n   * Lines stay at a comfortable length, headings are light like the page\n   * title, and the spacing follows the text size.\n   *\n   *   <article class="solid-prose">\n   *     <h2>Opening</h2>\n   *     <p>\u2026</p>\n   *   </article>\n   *\n   * A wide table goes in <div class="solid-prose-scroll" tabindex="0"\n   * role="region" aria-label="\u2026">, so it scrolls on its own on a phone and\n   * keyboard users can scroll it too. */\n  .solid-prose {\n    max-inline-size: 68ch;\n    font-size: 1.0625rem;\n    line-height: 1.6;\n    overflow-wrap: break-word;\n  }\n  .solid-prose :where(h1, h2, h3, h4, h5, h6, p, ul, ol, dl, blockquote, pre, figure, table, hr, .solid-prose-scroll) {\n    margin-block: 0;\n  }\n  .solid-prose > * + *,\n  .solid-prose :where(li, dd) > * + * {\n    margin-block-start: 1em;\n  }\n\n  /* Headings: light and large at the top, semibold from the third level down,\n   * with more space above than below. */\n  .solid-prose :is(h1, h2, h3, h4, h5, h6) {\n    font-family: var(--solid-font);\n    line-height: 1.2;\n    text-wrap: balance;\n  }\n  .solid-prose > :is(h1, h2, h3, h4, h5, h6):not(:first-child) {\n    margin-block-start: 1.75em;\n  }\n  .solid-prose > :is(h1, h2, h3, h4, h5, h6) + * {\n    margin-block-start: 0.5em;\n  }\n  .solid-prose h1 {\n    font-size: 2.25rem;\n    font-weight: var(--solid-light);\n    letter-spacing: -0.01em;\n  }\n  .solid-prose h2 {\n    font-size: 1.75rem;\n    font-weight: var(--solid-light);\n  }\n  .solid-prose h3 {\n    font-size: 1.25rem;\n    font-weight: var(--solid-semibold);\n  }\n  .solid-prose :is(h4, h5, h6) {\n    font-size: 1rem;\n    font-weight: var(--solid-semibold);\n  }\n\n  .solid-prose a:is(:link, :visited) {\n    text-decoration: underline;\n    text-decoration-thickness: 1px;\n    text-underline-offset: 0.15em;\n  }\n  .solid-prose a:is(:link, :visited):hover {\n    text-decoration-thickness: 2px;\n  }\n\n  .solid-prose :is(ul, ol) {\n    padding-inline-start: 1.5em;\n  }\n  .solid-prose li {\n    margin: 0;\n    padding-inline-start: 0.25em;\n  }\n  .solid-prose li + li,\n  .solid-prose li > :is(ul, ol) {\n    margin-block-start: 0.25em;\n  }\n  .solid-prose ul > li::marker {\n    color: var(--solid-accent-text);\n  }\n  .solid-prose dt {\n    font-weight: var(--solid-semibold);\n  }\n  .solid-prose dd {\n    margin-inline-start: 1.5em;\n  }\n  .solid-prose dd + dt {\n    margin-block-start: 0.75em;\n  }\n\n  /* A quotation: larger light type beside an accent line. */\n  .solid-prose blockquote {\n    margin-inline: 0;\n    padding-inline-start: 1em;\n    border-inline-start: 4px solid var(--solid-accent);\n    font-size: 1.25rem;\n    font-weight: var(--solid-light);\n    line-height: 1.45;\n  }\n\n  .solid-prose :is(code, kbd, samp) {\n    padding: 0.1em 0.3em;\n    background: var(--solid-chrome);\n    font-family: ui-monospace, "Cascadia Code", Consolas, monospace;\n    font-size: 0.875em;\n  }\n  .solid-prose kbd {\n    box-shadow: inset 0 -2px var(--solid-divider);\n  }\n  .solid-prose pre {\n    padding: 0.75rem 1rem;\n    overflow-x: auto;\n    background: var(--solid-chrome);\n    font-size: 0.875rem;\n    line-height: 1.5;\n    tab-size: 2;\n  }\n  .solid-prose pre code {\n    padding: 0;\n    background: none;\n    font-size: inherit;\n  }\n\n  .solid-prose table {\n    border-collapse: collapse;\n    font-size: 0.9375rem;\n    font-variant-numeric: tabular-nums;\n  }\n  .solid-prose :is(th, td) {\n    padding: 0.5em 1em 0.5em 0;\n    border-block-end: 1px solid var(--solid-divider);\n    text-align: start;\n    vertical-align: top;\n  }\n  .solid-prose th {\n    border-block-end: 2px solid var(--solid-text);\n    font-weight: var(--solid-semibold);\n  }\n  .solid-prose caption {\n    padding-block-end: 0.5em;\n    color: var(--solid-muted);\n    font-size: 0.875rem;\n    text-align: start;\n  }\n  .solid-prose-scroll {\n    max-inline-size: 100%;\n    overflow-x: auto;\n  }\n  .solid-prose-scroll:focus-visible {\n    outline: 2px solid var(--solid-focus);\n    outline-offset: 2px;\n  }\n\n  .solid-prose :is(img, video, svg, canvas) {\n    max-inline-size: 100%;\n    block-size: auto;\n  }\n  .solid-prose figure {\n    margin-inline: 0;\n  }\n  .solid-prose figcaption {\n    margin-block-start: 0.5em;\n    color: var(--solid-muted);\n    font-size: 0.875rem;\n  }\n  .solid-prose hr {\n    block-size: 0;\n    margin-block: 2em;\n    border: 0;\n    border-block-start: 1px solid var(--solid-divider);\n  }\n  .solid-prose mark {\n    background: color-mix(in srgb, var(--solid-accent) 35%, transparent);\n    color: inherit;\n  }\n  .solid-prose small {\n    font-size: 0.875em;\n  }\n}\n', "solid-title-edit": `/* The line height of the heading around an editable title, as a length. */
@property --solid-title-line {
  syntax: '<length>';
  inherits: true;
  initial-value: 0px;
}
/* The field's fill while pointed at or focused, so it can fade. */
@property --solid-title-fill {
  syntax: '<color>';
  inherits: false;
  initial-value: transparent;
}
@layer component {
  /* An editable title: a text field inside the heading, in the heading's own
   * type. It looks like the title until pointed at or focused; while it is
   * focused an accent line marks it as editable. The heading reads as the
   * title and the field as a text field named by its label.
   *
   *   <h1 class="solid-title">
   *     <input class="solid-title-input" value="Opening plan" aria-label="Title" required>
   *   </h1>
   *
   * The change event saves it. With the optional script, Enter saves and
   * Escape puts back the title from before editing; a required title cannot
   * be saved empty. */
  .solid-title-input {
    box-sizing: content-box;
    display: inline-block;
    field-sizing: content;
    inline-size: auto;
    min-inline-size: 3ch;
    max-inline-size: calc(100% - 0.5rem);
    /* A title's tight leading would clip descenders, as a field clips its
     * text to its own line. The field takes a line just roomy enough for
     * them. Above, a negative margin as large as the extra room keeps the
     * space over the title, and the fill starts at the heading's top, so it
     * does not reach over the line above. Below, the heading grows by that
     * room, so what follows clears the descenders and the accent line. */
    block-size: 1lh;
    margin-block: calc((var(--solid-title-line) - 1lh) / 2) 0;
    margin-inline: -0.25rem;
    padding: 0 0.25rem;
    border: 0;
    border-radius: 0;
    outline: none;
    background: linear-gradient(var(--solid-title-fill), var(--solid-title-fill))
      bottom / 100% calc(100% - (1lh - var(--solid-title-line)) / 2) no-repeat;
    color: inherit;
    font: inherit;
    letter-spacing: inherit;
    line-height: 1.3;
    text-overflow: ellipsis;
    vertical-align: baseline;
    transition: --solid-title-fill var(--solid-duration) var(--solid-ease);
  }
  :has(> .solid-title-input) {
    --solid-title-line: 1lh;
  }
  /* Without field-sizing, the field takes the heading's width. */
  @supports not (field-sizing: content) {
    .solid-title-input {
      inline-size: calc(100% - 0.5rem);
    }
  }
  .solid-title-input::placeholder {
    color: var(--solid-muted);
    opacity: 1;
  }
  .solid-title-input:hover {
    --solid-title-fill: var(--solid-selected);
  }
  /* A text field always counts as keyboard focused, so the background and
   * the accent line mark focus here, without an outline as well. */
  .solid-title-input:focus {
    --solid-title-fill: var(--solid-selected);
    box-shadow: inset 0 -3px var(--solid-accent-text);
  }
  .solid-title-input:read-only {
    --solid-title-fill: transparent;
    box-shadow: none;
    cursor: default;
  }
  @media (forced-colors: active) {
    .solid-title-input:focus { outline: 2px solid Highlight; }
  }
}
`, "solid-breadcrumbs": `@layer component {
  /* Breadcrumbs: the way back up, from the top to the parent of the current
   * place. In a header it takes the place of the context line above the
   * title, which names the current place. Names keep their own case.
   *
   *   <nav class="solid-breadcrumbs" aria-label="Folder location">
   *     <ol>
   *       <li><a class="solid-crumb" href="/">pod</a></li>
   *       <li><a class="solid-crumb" href="/projects/">projects</a></li>
   *     </ol>
   *   </nav>
   *   <h1 class="solid-title">studio</h1>
   *
   * Where the title does not name the current place, end with it as
   * <li><a class="solid-crumb" aria-current="location">studio</a></li>.
   * A trail that does not fit is cut off at the start, so the nearest
   * places stay; the optional script puts the cut-off ones in a menu. */
  .solid-breadcrumbs {
    min-inline-size: 0;
    font-family: var(--solid-font);
    /* The context line's size, so the trail can replace it. */
    font-size: 0.875rem;
    font-weight: var(--solid-semibold);
    line-height: 1.5;
    letter-spacing: 0.02em;
  }
  .solid-breadcrumbs > ol {
    display: flex;
    justify-content: flex-end;
    margin: 0;
    padding: 0;
    overflow: hidden;
    list-style: none;
    white-space: nowrap;
  }
  /* A spacer after the trail keeps a short trail at the start; once the
   * trail does not fit, it has no room and the start is cut off. */
  .solid-breadcrumbs > ol::after {
    content: "";
    flex: 1 1 auto;
    order: 99;
  }
  .solid-breadcrumbs > ol > li {
    display: flex;
    flex: none;
    align-items: center;
    min-inline-size: 0;
    margin: 0;
    padding: 0;
  }
  .solid-breadcrumbs > ol > li[hidden] {
    display: none;
  }
  /* A slash after each visible place but the last. */
  .solid-breadcrumbs > ol > li:not([hidden]) ~ li::before {
    content: "/" / "";
    padding-inline: 0.375rem;
    color: var(--solid-muted);
    font-weight: normal;
  }
  .solid-crumb,
  .solid-crumb:is(:link, :visited, :hover, :active) {
    display: block;
    max-inline-size: 20ch;
    /* A taller hit area that keeps the line's height. */
    margin-block: -0.375rem;
    padding: 0.375rem 0.125rem;
    overflow: hidden;
    border: 0;
    background: transparent;
    color: var(--solid-text);
    font: inherit;
    text-decoration: none;
    text-overflow: ellipsis;
    cursor: pointer;
  }
  .solid-crumb:is(a[href], button):hover {
    text-decoration: underline;
  }
  .solid-crumb[aria-current]:not([aria-current='false']) {
    color: var(--solid-muted);
    cursor: default;
  }
  /* The "\u2026" button for the cut-off places, and its menu. */
  .solid-crumbs-more .solid-crumb {
    padding-inline: 0.375rem;
    letter-spacing: 0.1em;
  }
  .solid-breadcrumbs .solid-menu {
    font-weight: normal;
    letter-spacing: normal;
  }
  .solid-breadcrumbs .solid-menu-item {
    /* Deeper places step in, showing the hierarchy. */
    padding-inline-start: calc(1rem + var(--solid-crumb-depth, 0) * 1rem);
    text-transform: none;
  }
}
`, "solid-button": "@layer component {\n  /* Buttons are outlined in the text colour and fill with the accent while pressed. */\n  .solid-button {\n    box-sizing: border-box;\n    display: inline-flex;\n    align-items: center;\n    justify-content: center;\n    gap: 0.5rem;\n    min-block-size: var(--solid-target);\n    min-inline-size: var(--solid-target);\n    padding: 0.4375rem 1.25rem;\n    margin: 0;\n    border: var(--solid-stroke) solid var(--solid-text);\n    border-radius: var(--solid-radius);\n    background: transparent;\n    color: var(--solid-text);\n    font: inherit;\n    font-size: 1rem;\n    font-weight: var(--solid-semibold);\n    line-height: 1.4;\n    text-transform: none;\n    text-decoration: none;\n    cursor: pointer;\n    transition: scale var(--solid-duration) var(--solid-ease);\n  }\n  .solid-button-primary {\n    border-color: var(--solid-accent);\n    background: var(--solid-accent);\n    color: var(--solid-on-accent);\n  }\n  .solid-button-quiet {\n    border-color: transparent;\n  }\n  .solid-button:hover {\n    background: var(--solid-selected);\n  }\n  /* Hover moves the fill away from its text colour, so the text stays readable. */\n  .solid-button-primary:hover {\n    background: color-mix(in srgb, var(--solid-accent) 85%, oklch(from var(--solid-on-accent) calc(1 - l) 0 0));\n  }\n  .solid-button[aria-expanded='true'] {\n    background: var(--solid-selected);\n  }\n  .solid-button[aria-pressed='true'],\n  .solid-button:active {\n    border-color: var(--solid-accent);\n    background: var(--solid-accent);\n    color: var(--solid-on-accent);\n  }\n  .solid-button:active {\n    scale: var(--solid-press);\n  }\n  .solid-button:disabled {\n    opacity: 0.4;\n    cursor: default;\n    pointer-events: none;\n  }\n  @media (forced-colors: active) {\n    .solid-button { border-color: ButtonText; }\n  }\n}\n", "solid-command-bar": `@layer component {
  /* An application bar: flat chrome with lowercase commands. */
  .solid-command-bar {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0;
    padding: 0 0.5rem;
    background: var(--solid-chrome);
    color: var(--solid-text);
  }
  /* A bar can stack icon and label by setting --solid-command-flow: column. */
  .solid-command {
    display: inline-flex;
    flex-direction: var(--solid-command-flow, row);
    gap: 0.125rem 0.5rem;
    justify-content: center;
    align-items: center;
    box-sizing: border-box;
    min-block-size: var(--solid-target);
    min-inline-size: var(--solid-target);
    padding: 0.375rem 0.875rem;
    margin: 0;
    border: 0;
    border-radius: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: var(--solid-command-size, 1rem);
    line-height: 1.2;
    text-decoration: none;
    text-transform: lowercase;
    cursor: pointer;
    transition: scale var(--solid-duration) var(--solid-ease);
  }
  .solid-command:hover {
    background: var(--solid-selected);
  }
  .solid-command[aria-current="page"],
  .solid-command[aria-pressed="true"],
  .solid-command[aria-expanded="true"] {
    color: var(--solid-accent-text);
    box-shadow: inset 0 -3px var(--solid-accent-text);
  }
  .solid-command:active {
    scale: var(--solid-press);
  }
  /* A command that does not apply here, such as up in the top folder, stays
   * in its place, dimmed. A link uses aria-disabled="true". */
  .solid-command:is(:disabled, [aria-disabled='true']) {
    opacity: 0.4;
    cursor: default;
    pointer-events: none;
  }
  /* Sizes a Feather icon (ds-icon ds-icon-feather) inside a command. */
  .solid-command-icon {
    flex: none;
    inline-size: 1.5rem;
    block-size: 1.5rem;
  }
  /* A menu (solid-menu-scope) in a command bar sits at its end. */
  .solid-command-bar > .solid-menu-scope {
    margin-inline-start: auto;
  }
}
`, "solid-menu": `@layer component {
  /* An anchored menu: a native popover opened by its button with popovertarget.
   * It sits below the button and flips above it when there is no room, so the
   * same menu opens upwards from an application bar at the bottom. Items are
   * short lowercase text: keep to five items of up to about twenty characters.
   *
   * Destinations go in a labelled <nav> with a list of links:
   *
   *   <div class="solid-menu-scope">
   *     <button class="solid-command solid-menu-trigger" popovertarget="more">more</button>
   *     <nav class="solid-menu" id="more" popover aria-label="More">
   *       <ul>
   *         <li><a class="solid-menu-item" href="settings.html">settings</a></li>
   *       </ul>
   *     </nav>
   *   </div>
   *
   * Commands go in a <div> with a list of buttons. The list needs
   * role="list" there: without bullets, Safari reads it as a list only
   * inside a <nav>.
   *
   *   <div class="solid-menu" id="actions" popover>
   *     <ul role="list">
   *       <li><button class="solid-menu-item">delete</button></li>
   *     </ul>
   *   </div>
   *
   * A menu can hold groups: a list per group, any of them led by a short
   * lowercase heading that labels its list. Put the everyday commands first
   * and a set of choices, such as workspaces, after them. Choices of one kind, such
   * as workspaces, mark the current one with aria-current; use their names
   * as text, without icons, as on Windows Phone. A line divides each further
   * group from the one before it.
   *
   *   <div class="solid-menu" id="account-menu" popover>
   *     <ul role="list">
   *       <li><button class="solid-menu-item">preferences</button></li>
   *     </ul>
   *     <p class="solid-menu-heading" id="workspaces-heading">workspaces</p>
   *     <ul role="list" aria-labelledby="workspaces-heading">
   *       <li><button class="solid-menu-item" aria-current="true">studio</button></li>
   *       <li><button class="solid-menu-item">home</button></li>
   *     </ul>
   *   </div>
   *
   * The items stay ordinary links and buttons rather than ARIA menu items, so
   * Tab works as everywhere else. The browser opens and closes the menu:
   * Escape, an outside click or choosing an item closes it and returns focus
   * to the button, whose popovertarget tells assistive technology whether it
   * is open. The optional script adds Arrow Up and Down. Without anchor
   * positioning the menu opens centred. */
  .solid-menu-scope {
    anchor-scope: --solid-menu;
  }
  .solid-menu-trigger {
    anchor-name: --solid-menu;
  }
  .solid-menu {
    box-sizing: border-box;
    min-inline-size: 12rem;
    max-inline-size: min(24rem, calc(100vw - 1rem));
    max-block-size: calc(100dvh - 1rem);
    margin: auto;
    padding: 0.5rem 0;
    border: 0;
    background: var(--solid-chrome);
    color: var(--solid-text);
    box-shadow: var(--solid-popup-elevation);
    overflow: auto;
    transition-property: opacity, translate;
    transition-duration: var(--solid-duration-exit);
    transition-timing-function: var(--solid-ease-exit);
    opacity: 0;
    translate: 0 -0.5rem;
  }
  /* Fade out in the top layer where the browser can keep it there (overlay);
   * elsewhere the menu closes at once rather than showing in the page. */
  @supports (overlay: auto) {
    .solid-menu {
      transition-property: opacity, translate, display, overlay;
      transition-behavior: allow-discrete;
    }
  }
  .solid-menu:popover-open {
    opacity: 1;
    translate: none;
    transition-duration: var(--solid-duration);
    transition-timing-function: var(--solid-ease);
  }
  @starting-style {
    .solid-menu:popover-open {
      opacity: 0;
      translate: 0 -0.5rem;
    }
  }
  .solid-menu > ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .solid-menu li {
    margin: 0;
    padding: 0;
  }
  .solid-menu-heading {
    margin: 0;
    padding: 0.25rem 1rem 0.125rem;
    font-size: 0.9375rem;
    color: var(--solid-muted);
    text-transform: lowercase;
  }
  .solid-menu > ul + :is(ul, .solid-menu-heading) {
    margin-block-start: 0.5rem;
    padding-block-start: 0.5rem;
    border-block-start: 1px solid var(--solid-divider);
  }
  .solid-menu-item {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    box-sizing: border-box;
    inline-size: 100%;
    min-block-size: var(--solid-target);
    margin: 0;
    padding: 0.375rem 1rem;
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: 1.125rem;
    line-height: 1.2;
    text-align: start;
    text-decoration: none;
    text-transform: lowercase;
    cursor: pointer;
  }
  .solid-menu-item:hover,
  .solid-menu-item:focus-visible {
    background: var(--solid-selected);
  }
  .solid-menu-item:focus-visible {
    outline-offset: -3px;
  }
  .solid-menu-item[aria-current]:not([aria-current='false']) {
    color: var(--solid-accent-text);
  }
  .solid-menu-item:disabled {
    opacity: 0.4;
    cursor: default;
  }
  @media (forced-colors: active) {
    .solid-menu { border: 1px solid CanvasText; }
  }
}

@supports (position-area: block-end) {
  @layer component {
    .solid-menu {
      position-anchor: --solid-menu;
      position-area: block-end span-inline-end;
      position-try-fallbacks: flip-inline, flip-block, flip-block flip-inline;
      inset: auto;
      margin: 0;
    }
    /* On a phone the menu spans the screen, like the application bar menu. */
    @media (max-width: 480px) {
      .solid-menu {
        position-area: block-end span-all;
        position-try-fallbacks: flip-block;
        justify-self: stretch;
        /* Popovers default to fit-content; let the area set the width. */
        inline-size: auto;
        max-inline-size: none;
      }
    }
  }
}
`, "solid-toolbar": `@layer component {
  /* A floating toolbar for commands on a selection, such as text formatting. It
   * is a popover (popover="manual") in the application bar's chrome, holding
   * solid-command buttons. The optional script shows it below the selection, or
   * above when there is no room, inside the visible part of the screen and above
   * a phone keyboard; below, because phones show their own selection tools
   * above a selection. An accent edge and a small arrow on the side facing the
   * selection point at it: at its middle, or for a selection over several
   * lines at its end. Place it right after the content it acts on, so Tab
   * reaches it from there.
   *
   *   <div contenteditable data-solid-selection-bar="format-bar">\u2026</div>
   *   <div class="solid-floating-bar" id="format-bar" popover="manual"
   *        role="toolbar" aria-label="Format text">
   *     <button class="solid-command" aria-pressed="false">\u2026icon\u2026bold</button>
   *   </div> */
  .solid-floating-bar {
    --solid-bar-edge: 4px;
    /* Commands stack a short label below their icon, as in the application bar. */
    --solid-command-flow: column;
    --solid-command-size: 0.75rem;
    position: fixed;
    inset: auto;
    inline-size: max-content;
    max-inline-size: calc(100vw - 1rem);
    margin: 0;
    padding: 0 0.25rem;
    border: 0;
    border-block-start: var(--solid-bar-edge) solid var(--solid-accent);
    background: var(--solid-chrome);
    color: var(--solid-text);
    box-shadow: var(--solid-popup-elevation);
    overflow: visible;
    transition-property: opacity;
    transition-duration: var(--solid-duration-exit);
    transition-timing-function: var(--solid-ease-exit);
    opacity: 0;
  }
  .solid-floating-bar[data-solid-side='above'] {
    border-block-start: 0;
    border-block-end: var(--solid-bar-edge) solid var(--solid-accent);
  }
  /* The arrow, in the accent colour, on the edge facing the selection. */
  .solid-floating-bar::before {
    content: "";
    position: absolute;
    inset-block-end: 100%;
    left: calc(var(--solid-arrow-x, 50%) - 7px);
    inline-size: 14px;
    block-size: 7px;
    margin-block-end: var(--solid-bar-edge);
    background: var(--solid-accent);
    clip-path: polygon(50% 0, 100% 100%, 0 100%);
  }
  .solid-floating-bar[data-solid-side='above']::before {
    inset-block: 100% auto;
    margin-block: var(--solid-bar-edge) 0;
    clip-path: polygon(0 0, 100% 0, 50% 100%);
  }
  .solid-floating-bar:popover-open {
    display: flex;
    align-items: center;
    opacity: 1;
    transition-duration: var(--solid-duration);
    transition-timing-function: var(--solid-ease);
  }
  @starting-style {
    .solid-floating-bar:popover-open {
      opacity: 0;
    }
  }
  @media (forced-colors: active) {
    .solid-floating-bar { border: 1px solid CanvasText; }
    .solid-floating-bar::before { background: CanvasText; }
  }
}
`, "solid-field": `@layer component {
  .solid-label {
    display: block;
    margin: 0;
    font-size: 0.9375rem;
    font-weight: 400;
    color: var(--solid-muted);
  }
  /* Mark the optional fields in a form, not the required ones. */
  .solid-label-note {
    margin-inline-start: 0.375rem;
    font-size: 0.875rem;
    color: var(--solid-muted);
  }
  .solid-hint,
  .solid-error,
  .solid-status {
    margin: 0;
    font-size: 0.875rem;
    line-height: 1.45;
    color: var(--solid-muted);
  }
  .solid-error {
    color: var(--solid-error);
  }
  /* A light text box in both modes. It turns white with an accent border while editing. */
  .solid-control {
    box-sizing: border-box;
    display: block;
    inline-size: 100%;
    min-inline-size: 0;
    min-block-size: var(--solid-target);
    block-size: auto;
    padding: 0.5rem 0.625rem;
    margin: 0;
    border: var(--solid-stroke) solid var(--solid-border);
    border-radius: var(--solid-radius);
    outline: none;
    background: var(--solid-control-surface);
    color: var(--solid-control-text);
    caret-color: var(--solid-accent-text);
    color-scheme: light;
    font: inherit;
    font-size: 1rem;
    line-height: 1.45;
  }
  .solid-control::placeholder {
    color: var(--solid-control-hint);
    opacity: 1;
  }
  .solid-control:focus {
    border-color: var(--solid-accent-text);
    background: var(--solid-control-focus-surface);
  }
  .solid-control[readonly] {
    border-color: var(--solid-divider);
    background: transparent;
    color: var(--solid-text);
    color-scheme: inherit;
  }
  .solid-control:disabled {
    opacity: 0.4;
    cursor: default;
  }
  /* An error the app reports, or one the browser finds once the field is used. */
  .solid-control[aria-invalid='true'],
  .solid-control:user-invalid {
    border-color: var(--solid-error);
  }
  /* A select shows its value in a box like a text field, with a chevron. The box
   * is light in both modes, so the chevron is drawn in black. */
  select.solid-control:not([multiple], [size]) {
    appearance: none;
    padding-inline-end: 2.5rem;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='square'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 0.625rem center;
    background-size: 1.25rem;
  }
  select.solid-control:not([multiple], [size]):dir(rtl) {
    background-position: left 0.625rem center;
  }
  @media (forced-colors: active) {
    select.solid-control { appearance: auto; background-image: none; }
  }
  /* A field with a button right after it, such as showing a password. The
   * button sits outside the box: password managers and browsers put their own
   * buttons inside its end. */
  .solid-input-group {
    display: flex;
    align-items: stretch;
    gap: 0.25rem;
    min-inline-size: 0;
  }
  .solid-input-group > .solid-control {
    flex: 1;
  }
  .solid-input-action {
    display: grid;
    place-items: center;
    flex: none;
    min-inline-size: var(--solid-target);
    min-block-size: var(--solid-target);
    margin: 0;
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--solid-text);
    cursor: pointer;
  }
  .solid-input-action:hover {
    background: var(--solid-selected);
  }
  .solid-input-action:focus-visible {
    outline-offset: -2px;
  }
  .solid-textarea {
    min-block-size: 6rem;
    resize: vertical;
  }
  .solid-field {
    display: grid;
    gap: 0.25rem;
    min-inline-size: 0;
    margin: 0;
  }
  .solid-fields {
    display: grid;
    gap: var(--solid-gap);
    min-inline-size: 0;
  }
  .solid-field-row {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
    gap: var(--solid-gap);
  }
  .solid-choices {
    min-inline-size: 0;
    border: 0;
    padding: 0;
    margin: 0;
  }
  .solid-legend {
    padding: 0;
    margin-block-end: 0.25rem;
    font-size: 0.9375rem;
    font-weight: 400;
    color: var(--solid-muted);
  }
  .solid-choice {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    min-block-size: var(--solid-target);
    margin: 0;
    font-size: 1rem;
  }
  .solid-choice-input {
    flex: none;
    inline-size: 1.25rem;
    block-size: 1.25rem;
    margin: 0;
    accent-color: var(--solid-accent);
  }
  /* A search box with a search icon inside it. The icon is decorative; give
   * the input an accessible name, such as title="Find a contact". */
  .solid-search {
    position: relative;
    min-inline-size: 0;
  }
  .solid-search-icon {
    position: absolute;
    inset-inline-start: 0.625rem;
    inset-block-start: 50%;
    translate: 0 -50%;
    inline-size: 1.25rem;
    block-size: 1.25rem;
    color: var(--solid-control-hint);
    pointer-events: none;
  }
  .solid-search-input {
    padding-inline-start: 2.5rem;
  }
  .solid-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-end;
    gap: 0.75rem;
    margin: 0;
  }
  /* Actions that follow content, such as those of an open item. */
  .solid-actions-start {
    justify-content: flex-start;
  }
}

@layer component {
  /* .solid-control removes the outline for pointer focus; restore it for keyboard focus. */
  .solid-control:focus-visible {
    outline: 2px solid var(--solid-focus);
    outline-offset: 2px;
  }
}
`, "solid-choices": '@layer component {\n  /* An on/off switch for a setting that takes effect at once: its label above,\n   * the current state ("on" or "off", from data-on and data-off so they can be\n   * translated) and the switch below. The input is a native checkbox with\n   * role="switch"; the drawing uses backgrounds only.\n   *\n   *   <label class="solid-switch-field">\n   *     <span class="solid-switch-label">Show section headings</span>\n   *     <span class="solid-switch-state" data-on="on" data-off="off" aria-hidden="true"></span>\n   *     <input class="solid-switch" type="checkbox" role="switch" checked>\n   *   </label> */\n  .solid-switch-field {\n    display: grid;\n    grid-template-columns: minmax(0, 1fr) auto;\n    align-items: center;\n    gap: 0 0.75rem;\n    margin: 0;\n    cursor: pointer;\n  }\n  .solid-switch-label {\n    grid-column: 1 / -1;\n    font-size: 0.9375rem;\n    color: var(--solid-muted);\n  }\n  .solid-switch-state {\n    font-size: 1.375rem;\n    font-weight: var(--solid-light);\n    line-height: var(--solid-target);\n  }\n  .solid-switch-state::before {\n    content: attr(data-off);\n  }\n  .solid-switch-field:has(.solid-switch:checked) .solid-switch-state::before {\n    content: attr(data-on);\n  }\n  .solid-switch {\n    appearance: none;\n    box-sizing: border-box;\n    flex: none;\n    inline-size: 3.5rem;\n    block-size: 1.75rem;\n    margin: 0;\n    border: var(--solid-stroke) solid var(--solid-text);\n    background-color: transparent;\n    /* The thumb: a bar in the text colour at the start, or the end when on. */\n    background-image: linear-gradient(var(--solid-text) 0 0);\n    background-repeat: no-repeat;\n    background-size: 0.875rem 100%;\n    background-position: left center;\n    cursor: pointer;\n    transition:\n      background-position var(--solid-duration) var(--solid-ease),\n      background-color var(--solid-duration) var(--solid-ease);\n  }\n  .solid-switch:dir(rtl) {\n    background-position: right center;\n  }\n  .solid-switch:checked {\n    border-color: var(--solid-accent-text);\n    background-color: var(--solid-accent);\n    background-image: linear-gradient(var(--solid-on-accent) 0 0);\n    background-position: right center;\n  }\n  .solid-switch:checked:dir(rtl) {\n    background-position: left center;\n  }\n  .solid-switch:disabled,\n  .solid-switch-field:has(.solid-switch:disabled) {\n    opacity: 0.4;\n    cursor: default;\n  }\n  @media (forced-colors: active) {\n    .solid-switch { appearance: auto; }\n  }\n\n  /* A slider for a value on a range where an approximate value is fine. Show\n   * the value next to it (an <output>); the finger hides the thumb. The script\n   * fills the track up to the thumb in browsers that do not do so themselves. */\n  .solid-slider {\n    appearance: none;\n    display: block;\n    inline-size: 100%;\n    block-size: var(--solid-target);\n    margin: 0;\n    padding: 0;\n    border: 0;\n    outline: none;\n    background: transparent;\n    cursor: pointer;\n  }\n  .solid-slider:focus-visible {\n    outline: 2px solid var(--solid-focus);\n    outline-offset: 2px;\n  }\n  .solid-slider::-webkit-slider-runnable-track {\n    block-size: 0.75rem;\n    background: linear-gradient(to right, var(--solid-accent-text) var(--solid-value, 0%), var(--solid-chrome) 0);\n  }\n  .solid-slider:dir(rtl)::-webkit-slider-runnable-track {\n    background: linear-gradient(to left, var(--solid-accent-text) var(--solid-value, 0%), var(--solid-chrome) 0);\n  }\n  .solid-slider::-webkit-slider-thumb {\n    appearance: none;\n    inline-size: 0.75rem;\n    block-size: 1.75rem;\n    margin-block-start: -0.5rem;\n    border: 0;\n    border-radius: 0;\n    background: var(--solid-text);\n  }\n  .solid-slider::-moz-range-track {\n    block-size: 0.75rem;\n    background: var(--solid-chrome);\n  }\n  .solid-slider::-moz-range-progress {\n    block-size: 0.75rem;\n    background: var(--solid-accent-text);\n  }\n  .solid-slider::-moz-range-thumb {\n    inline-size: 0.75rem;\n    block-size: 1.75rem;\n    border: 0;\n    border-radius: 0;\n    background: var(--solid-text);\n  }\n  .solid-slider:disabled {\n    opacity: 0.4;\n    cursor: default;\n  }\n  .solid-slider-value {\n    font-size: 1.375rem;\n    font-weight: var(--solid-light);\n  }\n\n  /* A checklist: choose several items from a list, each row with a checkbox,\n   * its name and an optional detail. */\n  .solid-checklist {\n    margin: 0;\n    padding: 0;\n    list-style: none;\n  }\n  .solid-checklist > li {\n    margin: 0;\n  }\n  .solid-check-row {\n    display: flex;\n    align-items: center;\n    gap: 0.75rem;\n    margin: 0;\n    min-block-size: var(--solid-target);\n    padding: 0.375rem 0.5rem;\n    font-size: 1.375rem;\n    font-weight: var(--solid-light);\n    line-height: 1.25;\n    cursor: pointer;\n  }\n  .solid-check-row:hover {\n    background: var(--solid-selected);\n  }\n  .solid-check-text {\n    display: grid;\n    min-inline-size: 0;\n    overflow-wrap: anywhere;\n  }\n}\n', "solid-record": `@layer component {
  /* An editable record: lines of a property and its value, as in a contact,
   * a profile or any linked data. The fields read as text, like the data they
   * stand for, until you are on one: then it is marked as the place you
   * type. Use it where editing is a mode in place of the record's view, with
   * changes saved as they are made; use a form where editing is a separate
   * step with save and cancel. Show the record as labelled values
   * (solid-properties) when it is not being edited.
   *
   *   <div class="solid-record">
   *     <section class="solid-record-group" aria-labelledby="ada-phone">
   *       <h3 class="solid-record-heading" id="ada-phone">phone</h3>
   *       <div class="solid-record-lines">
   *         <div class="solid-record-line">
   *           <input class="solid-record-prop" value="mobile" list="phone-kinds"
   *                  aria-label="Kind of phone number" autocomplete="off">
   *           <input class="solid-record-value" type="tel" value="+31 6 1234 5678"
   *                  aria-label="Phone number" autocomplete="off">
   *           <button type="button" class="solid-record-remove" aria-label="Remove mobile">\u2026x icon\u2026</button>
   *         </div>
   *       </div>
   *       <button type="button" class="solid-record-add">\u2026plus icon\u2026add phone number</button>
   *     </section>
   *   </div>
   *
   * A line holds, in this order:
   * - the property: a field with suggestions (an <input> with a <datalist>)
   *   where people choose it, or a <label> or <span> where it is fixed. An
   *   app may wrap the property in its own element, such as to add a hint.
   * - the value: a field, or text on a locked line (below).
   * - optionally a solid-record-follow link, where the value links to
   *   another record, and a solid-record-remove button.
   * - anything after these, such as a solid-record-note or another app's
   *   view of the value, goes below the value.
   *
   * Link to records, don't only name them: a value that is another record
   * (an organisation, a person) keeps its address in the data and shows its
   * name, and the follow link opens it. Its title names the target; a
   * solid-record-follow-name inside shows that name as well where the field
   * shows the address, and gives way on a narrow record.
   *
   *   <a class="solid-record-follow" href="#studio-noord" title="Open Studio Noord">
   *     \u2026arrow-right icon\u2026<span class="solid-record-follow-name">Studio Noord</span>
   *   </a>
   *
   * A line from a collection shared with you to read, such as a read-only
   * address book, is shown and locked: its value is text after a lock, and a
   * note says why. Keep it in place among the lines it belongs with.
   *
   *   <div class="solid-record-line solid-record-locked">
   *     <span class="solid-record-prop">work</span>
   *     <span class="solid-record-value">\u2026lock icon\u2026+31 20 123 4567</span>
   *     <p class="solid-record-note"><span class="solid-collection-text solid-accent-amber">Studio</span> is shared with you to read.</p>
   *   </div>
   *
   * Where a record is combined from several collections, each line says
   * where it comes from in a note, the collection's name in its colour
   * (solid-collection-text with its accent class, as in Collections). Leave
   * the note out where the record comes from one collection: then the colour
   * tells nothing. A field with readonly, as in a resource you may only read,
   * can still be reached and copied, and is not marked as a place to type.
   *
   * The record sizes its own lines: on a narrow record, as on a phone, the
   * property column makes way. Set --solid-record-prop and
   * --solid-record-prop-narrow on the record to change the property
   * column's width, wide and narrow.
   *
   * Typing follows the lines, as in text; the app implements it, the guide
   * demonstrates it. Enter in a value adds a line below it and moves to its
   * property; Enter in a property moves to its value. Up and down move
   * between lines in the same column. Backspace on an empty line removes
   * it. Ctrl+Enter follows a link. Once someone has typed in a field with
   * suggestions that match, up, down and Enter belong to the browser's
   * list, and so do Alt with up or down. */
  .solid-record {
    --solid-record-prop: 10rem;
    --solid-record-prop-narrow: 6.5rem;
    container: solid-record / inline-size;
  }
  .solid-record-group {
    margin-block: 1.25rem;
  }
  /* The record is its own container, so its margins don't reach outside it:
   * the page spaces it. */
  .solid-record > .solid-record-group:first-child {
    margin-block-start: 0;
  }
  .solid-record > .solid-record-group:last-child {
    margin-block-end: 0;
  }
  /* A quiet heading over a group, so the values lead. */
  .solid-record-heading {
    margin: 0 0 0.5rem;
    color: var(--solid-muted);
    font-size: 1rem;
    font-weight: 400;
    text-transform: lowercase;
  }
  .solid-record-line {
    display: grid;
    grid-template-columns: minmax(0, var(--solid-record-prop)) minmax(0, 1fr) auto auto;
    align-items: baseline;
    column-gap: 0.75rem;
  }
  /* What comes after the property and the value, other than the follow link
   * and remove, belongs to the value and goes below it. */
  .solid-record-line > :nth-child(n + 3):not(.solid-record-follow, .solid-record-remove) {
    grid-column: 2 / -1;
    min-inline-size: 0;
  }
  .solid-record-follow { grid-column: 3; }
  .solid-record-remove { grid-column: 4; }

  .solid-record :is(.solid-record-prop, .solid-record-value) {
    box-sizing: border-box;
    min-inline-size: 0;
    min-block-size: 2.25rem;
    margin: 0;
    padding: 0.25rem 0.375rem;
    border: 0;
    border-radius: 0;
    outline: none;
    background: transparent;
    color: inherit;
    font: inherit;
    transition: background-color var(--solid-duration) var(--solid-ease);
  }
  .solid-record .solid-record-prop {
    color: var(--solid-muted);
    font-size: 0.9375rem;
  }
  /* A fixed property is a label, in line with the typed ones. */
  .solid-record :is(span, label).solid-record-prop {
    display: flex;
    align-items: center;
  }
  .solid-record .solid-record-value {
    inline-size: 100%;
    font-size: 1.125rem;
    overflow-wrap: anywhere;
  }
  .solid-record :is(input, textarea).solid-record-prop {
    inline-size: 100%;
  }
  .solid-record :is(input, textarea):is(.solid-record-prop, .solid-record-value):hover {
    box-shadow: inset 0 -1px var(--solid-divider);
  }
  /* A text field always counts as keyboard focused, so the background and
   * the accent line mark focus here, without an outline as well. */
  .solid-record :is(input, textarea):is(.solid-record-prop, .solid-record-value):focus {
    background: var(--solid-selected);
    box-shadow: inset 0 -2px var(--solid-accent-text);
  }
  .solid-record :is(input, textarea):is(.solid-record-prop, .solid-record-value):read-only {
    box-shadow: none;
    cursor: default;
  }
  .solid-record :is(.solid-record-prop, .solid-record-value)::placeholder {
    color: var(--solid-muted);
    opacity: 0.7;
  }

  /* A locked line: its value is text after a lock. */
  .solid-record-locked > .solid-record-value {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  .solid-record-locked > .solid-record-value > svg {
    flex: none;
    inline-size: 1rem;
    block-size: 1rem;
    color: var(--solid-muted);
  }

  /* A note below the value: where the line comes from, why it is locked, or
   * what a typed value will link to. */
  .solid-record-note {
    margin: 0 0 0.25rem 0.375rem;
    color: var(--solid-muted);
    font-size: 0.875rem;
  }

  .solid-record :is(.solid-record-follow, .solid-record-remove) {
    align-self: center;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.375rem;
    min-inline-size: 2.25rem;
    min-block-size: 2.25rem;
    margin: 0;
    padding: 0;
    border: 0;
    background: transparent;
    font: inherit;
    cursor: pointer;
  }
  .solid-record-follow {
    color: var(--solid-accent-text);
    font-size: 0.875rem;
    text-decoration: none;
    white-space: nowrap;
  }
  .solid-record-follow:hover > .solid-record-follow-name {
    text-decoration: underline;
  }
  .solid-record-remove {
    color: var(--solid-muted);
  }
  .solid-record :is(.solid-record-follow, .solid-record-remove):hover {
    background: var(--solid-selected);
  }
  .solid-record :is(.solid-record-follow, .solid-record-remove):focus-visible {
    outline-offset: -2px;
  }
  .solid-record :is(.solid-record-follow, .solid-record-remove) > svg {
    flex: none;
  }
  .solid-record-follow-name {
    padding-inline-end: 0.375rem;
  }

  /* Each group keeps a visible way to add a line. */
  .solid-record-add {
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    min-block-size: var(--solid-target);
    margin: 0;
    padding: 0;
    border: 0;
    background: none;
    color: var(--solid-accent-text);
    font: inherit;
    font-size: 0.9375rem;
    text-transform: lowercase;
    cursor: pointer;
  }
  .solid-record-add > svg {
    flex: none;
  }
  .solid-record-add:hover {
    text-decoration: underline;
  }

  /* With a finger, every line and button is a full target. */
  @media (pointer: coarse) {
    .solid-record :is(.solid-record-prop, .solid-record-value, .solid-record-follow, .solid-record-remove) {
      min-block-size: var(--solid-target);
    }
    .solid-record :is(.solid-record-follow, .solid-record-remove) {
      min-inline-size: var(--solid-target);
    }
  }

  /* Narrow, as on a phone: the property column and the gaps make way, and a
   * follow link shows only its arrow. */
  @container solid-record (max-width: 30rem) {
    .solid-record-line {
      grid-template-columns: minmax(0, var(--solid-record-prop-narrow)) minmax(0, 1fr) auto auto;
      column-gap: 0.25rem;
    }
    .solid-record-follow-name {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      margin: -1px;
      padding: 0;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
  }

  @media (forced-colors: active) {
    .solid-record :is(input, textarea):is(.solid-record-prop, .solid-record-value):focus {
      outline: 2px solid Highlight;
    }
  }
}
`, "solid-form": "@layer component {\n  /* A group of related fields in a longer form, under a short heading. */\n  .solid-form-group {\n    display: grid;\n    gap: var(--solid-gap);\n    min-inline-size: 0;\n    margin: 0;\n    padding: 0;\n    border: 0;\n  }\n  .solid-form-group + .solid-form-group {\n    margin-block-start: calc(var(--solid-gap) * 1.5);\n  }\n  .solid-form-title {\n    margin: 0 0 0.25rem;\n    padding: 0;\n    font-size: 1.375rem;\n    font-weight: var(--solid-light);\n    line-height: 1.25;\n  }\n\n  /* Repeated values, such as several email addresses. The script adds and\n   * removes rows from a <template>; without it the rows are plain fields. */\n  .solid-value-list {\n    display: grid;\n    gap: 0.5rem;\n    margin: 0;\n    padding: 0;\n    list-style: none;\n  }\n  .solid-value-row {\n    display: flex;\n    align-items: center;\n    gap: 0.25rem;\n    margin: 0;\n  }\n  .solid-value-row > .solid-control {\n    flex: 1;\n  }\n  .solid-value-add {\n    justify-self: start;\n  }\n\n  /* Choose files: the native file field, with its button drawn like ours. */\n  .solid-file {\n    display: block;\n    inline-size: auto;\n    max-inline-size: 100%;\n    block-size: auto;\n    margin: 0;\n    padding: 0;\n    border: 0;\n    outline: none;\n    background: none;\n    font: inherit;\n    color: var(--solid-muted);\n  }\n  .solid-file:focus-visible {\n    outline: 2px solid var(--solid-focus);\n    outline-offset: 2px;\n  }\n  .solid-file::file-selector-button {\n    min-block-size: var(--solid-target);\n    margin-inline-end: 0.75rem;\n    padding: 0.4375rem 1.25rem;\n    border: var(--solid-stroke) solid var(--solid-text);\n    border-radius: 0;\n    background: transparent;\n    color: var(--solid-text);\n    font: inherit;\n    font-weight: var(--solid-semibold);\n    cursor: pointer;\n  }\n  .solid-file:hover::file-selector-button {\n    background: var(--solid-selected);\n  }\n\n  /* Labelled values: a record shown rather than edited. Each label sits above\n   * its value, in the quieter label style of the form. */\n  .solid-properties {\n    display: grid;\n    gap: 0.75rem;\n    margin: 0;\n  }\n  .solid-property {\n    display: grid;\n    gap: 0.125rem;\n    min-inline-size: 0;\n  }\n  .solid-property > dt {\n    font-size: 0.9375rem;\n    color: var(--solid-muted);\n  }\n  .solid-property > dd {\n    margin: 0;\n    font-size: 1.125rem;\n    overflow-wrap: anywhere;\n  }\n}\n", "solid-grouped-list": `@layer component {
  /* Group headings in the accent colour; rows lead with large light type. */
  .solid-group-title {
    margin: 1.25rem 0 0.25rem;
    font: var(--solid-light) 1.75rem/1.2 var(--solid-font);
    color: var(--solid-accent-text);
    text-transform: lowercase;
  }
  /* A group that opens and closes: a <details> with its heading in the
   * summary, and how many it holds after it. Open by default; it closes
   * without a script, and the keyboard and screen readers know it.
   *
   *   <details class="solid-group" open>
   *     <summary><h2 class="solid-group-title">events</h2><span class="solid-group-count">6</span></summary>
   *     <ul class="solid-list">\u2026</ul>
   *   </details>
   *
   * With the filter script, a search opens the groups it finds something in,
   * and closes them again when it is cleared. */
  .solid-group > summary {
    display: flex;
    align-items: baseline;
    gap: 0.75rem;
    min-block-size: var(--solid-target);
    margin-block: 1.25rem 0.25rem;
    list-style: none;
    cursor: pointer;
  }
  .solid-group > summary::-webkit-details-marker {
    display: none;
  }
  .solid-group > summary > .solid-group-title {
    margin: 0;
  }
  .solid-group-count {
    color: var(--solid-muted);
    font-size: 0.9375rem;
  }
  /* A chevron after the count: down while open, right while closed. */
  .solid-group > summary::after {
    content: "";
    align-self: center;
    inline-size: 0.5rem;
    block-size: 0.5rem;
    border-inline-end: 2px solid var(--solid-muted);
    border-block-end: 2px solid var(--solid-muted);
    rotate: 45deg;
    translate: 0 -0.125rem;
    transition: rotate var(--solid-duration) var(--solid-ease);
  }
  .solid-group:not([open]) > summary::after {
    rotate: -45deg;
    translate: 0;
  }
  .solid-group:dir(rtl):not([open]) > summary::after {
    rotate: 135deg;
  }
  .solid-group > summary:hover::after {
    border-color: var(--solid-text);
  }
  .solid-group > summary:focus-visible {
    outline-offset: 2px;
  }
  @media (prefers-reduced-motion: reduce) {
    .solid-group > summary::after { transition: none; }
  }
  .solid-list { list-style: none; margin: 0; padding: 0; }
  .solid-list > li { margin: 0; }
  /* A row is a link to its detail, or a button in a picker. */
  .solid-row {
    box-sizing: border-box;
    display: grid;
    inline-size: 100%;
    margin: 0;
    border: 0;
    background: transparent;
    font: inherit;
    text-align: start;
    cursor: pointer;
    align-content: center;
    gap: 0.125rem;
    min-block-size: var(--solid-target);
    padding: 0.5rem 0.75rem;
    color: inherit;
    text-decoration: none;
    font-size: 1.375rem;
    font-weight: var(--solid-light);
    line-height: 1.25;
    overflow-wrap: anywhere;
    /* Land below a sticky header and group initial when targeted. */
    scroll-margin-block-start: calc(var(--solid-sticky-top) + 3rem);
    transition: scale var(--solid-duration) var(--solid-ease);
  }
  .solid-row:hover {
    background: var(--solid-selected);
  }
  .solid-row:active {
    scale: var(--solid-press);
  }
  .solid-row[aria-current="true"] {
    color: var(--solid-accent-text);
    box-shadow: inset 4px 0 var(--solid-accent-text);
  }
  /* A row can lead with an icon for its kind, such as a folder or a file
   * type, where people scan by kind: the icon spans the name and the note.
   *
   *   <a class="solid-row" href="\u2026"><svg class="ds-icon ds-icon-feather solid-row-icon"
   *     aria-hidden="true">\u2026</svg>Opening plan.md<span class="solid-row-note">Markdown \xB7 2 KB</span></a> */
  .solid-row:has(> .solid-row-icon) {
    grid-template-columns: auto minmax(0, 1fr);
    column-gap: 0.875rem;
  }
  .solid-row > .solid-row-icon {
    grid-row: span 2;
    align-self: center;
    inline-size: 1.75rem;
    block-size: 1.75rem;
    stroke-width: 1.5;
  }
  /* A row can lead with a picture instead, such as a person's photo: square,
   * as tiles are. Where there is none, give initials (data-initials, kept out
   * of the row's text so search does not find them) on grey: these are not
   * buttons. solid-row-picture-plain is a second grey, for things that are
   * not people, such as organisations.
   *
   * The picture lines up with the list's edge, so in a letter list the
   * pictures stand in one column with the initial tiles, the same size, with
   * the same gap between all of them: 0.625rem, a little more than between
   * the tiles of the index, as rows carry two lines of text.
   *
   *   <a class="solid-row" href="\u2026"><img class="solid-row-picture" src="\u2026" alt="">Ada de Vries
   *     <span class="solid-row-note">Studio Noord</span></a>
   *   <a class="solid-row" href="\u2026"><span class="solid-row-picture" data-initials="BV"
   *     aria-hidden="true"></span>Bea van Dijk<span class="solid-row-note">\u2026</span></a> */
  .solid-row:has(> .solid-row-picture) {
    grid-template-columns: auto minmax(0, 1fr);
    column-gap: 0.875rem;
    row-gap: 0;
    padding-block: 0.3125rem;
    padding-inline-start: 0;
    line-height: 1.2;
  }
  .solid-row:has(> .solid-row-picture) > .solid-row-note {
    line-height: 1.35;
  }
  .solid-row > .solid-row-picture {
    box-sizing: border-box;
    grid-row: span 2;
    align-self: center;
    display: grid;
    place-items: center;
    inline-size: 3rem;
    block-size: 3rem;
    object-fit: cover;
    background: var(--solid-chrome);
    color: var(--solid-text);
    font-size: 1.125rem;
    font-weight: var(--solid-light);
    line-height: 1;
  }
  .solid-row > .solid-row-picture::before {
    content: attr(data-initials);
  }
  .solid-row > .solid-row-picture-plain {
    background: var(--solid-close-surface);
  }
  /* The current row is marked at the picture's edge, where the row starts. */
  .solid-row[aria-current='true'] > .solid-row-picture {
    border-inline-start: 4px solid var(--solid-accent-text);
  }
  /* A row that cannot be chosen here, such as a file of another type in a
   * picker: dimmed, with its note saying why. */
  .solid-row:disabled,
  .solid-row[aria-disabled='true'] {
    opacity: 0.45;
    cursor: default;
  }
  .solid-row:disabled:hover,
  .solid-row[aria-disabled='true']:hover {
    background: transparent;
  }
  .solid-row:disabled:active {
    scale: none;
  }
  .solid-row-note {
    font-size: 0.9375rem;
    font-weight: 400;
    color: var(--solid-muted);
  }
  @media (forced-colors: active) {
    .solid-row[aria-current="true"] { outline: 2px solid Highlight; }
  }
}
`, "solid-pivot": `@layer component {
  /* Tabs: views of one subject side by side, switched by their headers or by
   * swiping the content sideways. Headers are one or two lowercase words in
   * large light type; the current one is in full colour.
   *
   *   <div class="solid-pivot">
   *     <nav class="solid-pivot-headers" aria-label="Settings">
   *       <a class="solid-pivot-header" href="#settings-general">general</a>
   *       <a class="solid-pivot-header" href="#settings-sync">sync</a>
   *     </nav>
   *     <section class="solid-pivot-panel" id="settings-general">\u2026</section>
   *     <section class="solid-pivot-panel" id="settings-sync">\u2026</section>
   *   </div>
   *
   * Without the script the headers are links: the panel that is (or holds)
   * the URL target shows, otherwise the first. The script turns them into
   * tabs with arrow keys, swiping and a sliding transition. */
  .solid-pivot {
    min-inline-size: 0;
  }
  .solid-pivot-headers {
    display: flex;
    flex-wrap: nowrap;
    gap: 1.25rem;
    overflow-x: auto;
    scrollbar-width: none;
    padding-block: 0.25rem;
  }
  .solid-pivot-header {
    flex: none;
    min-block-size: var(--solid-target);
    color: var(--solid-muted);
    font-size: clamp(1.75rem, 5vw, 2.5rem);
    font-weight: var(--solid-light);
    line-height: 1.2;
    text-decoration: none;
    text-transform: lowercase;
    transition: color var(--solid-duration) var(--solid-ease);
  }
  .solid-pivot-header:is(:hover, :link, :visited):not([aria-selected='true']) {
    color: var(--solid-muted);
  }
  .solid-pivot-header:hover {
    text-decoration: none;
  }
  .solid-pivot-header[aria-selected='true'],
  .solid-pivot-header[aria-selected='true']:is(:link, :visited) {
    color: var(--solid-text);
  }
  /* Before the script marks one, the first header is the current one. */
  .solid-pivot:not(:has(> .solid-pivot-panel:target, > .solid-pivot-panel :target)) .solid-pivot-header:first-child:not([aria-selected]) {
    color: var(--solid-text);
  }
  .solid-pivot-header:focus-visible {
    outline-offset: 0;
  }
  .solid-pivot-panel {
    padding-block-start: var(--solid-gap);
    /* Sideways swipes switch tabs; vertical ones scroll. */
    touch-action: pan-y;
  }
  .solid-pivot-panel:focus {
    outline: none;
  }
  .solid-pivot-panel:focus-visible {
    outline: 2px solid var(--solid-focus);
    outline-offset: 2px;
  }
  /* Show the panel that is or holds the target, otherwise the first. */
  .solid-pivot:has(> .solid-pivot-panel:target, > .solid-pivot-panel :target) > .solid-pivot-panel:not(:target, :has(:target)),
  .solid-pivot:not(:has(> .solid-pivot-panel:target, > .solid-pivot-panel :target)) > .solid-pivot-panel ~ .solid-pivot-panel {
    display: none;
  }
}

/* Switching panels with a view transition (set up by the script): the old
 * panel slides away and the new one comes in from the side it lies on. The
 * transition belongs to <html>, outside the theme element, so the motion
 * values carry their defaults as fallbacks. */
@layer component {
  @keyframes solid-pivot-out {
    to { opacity: 0; translate: calc(-1 * var(--solid-pivot-shift, 3rem)) 0; }
  }
  @keyframes solid-pivot-in {
    from { opacity: 0; translate: var(--solid-pivot-shift, 3rem) 0; }
  }
  :root[data-solid-pivot]::view-transition-old(solid-pivot-panel) {
    animation: var(--solid-duration-exit, 0.175s) var(--solid-ease-exit, cubic-bezier(0.4, 0, 1, 1)) both solid-pivot-out;
    mix-blend-mode: normal;
  }
  :root[data-solid-pivot]::view-transition-new(solid-pivot-panel) {
    animation: var(--solid-duration, 0.25s) var(--solid-ease, cubic-bezier(0.1, 0.9, 0.2, 1)) both solid-pivot-in;
    mix-blend-mode: normal;
  }
}
`, "solid-collections": `@layer component {
  /* Collection colours: in a list merged from several collections, the note
   * below an item's name takes the colour of the first shown collection that
   * lists it, so people see at a glance where it comes from. Give each
   * collection one of the accent colours on its filter checkbox:
   *
   *   <input class="solid-choice-input" type="checkbox" checked
   *          data-solid-collection="studio" data-solid-accent="teal"
   *          aria-controls="people">
   *
   *   <li data-solid-in="studio atelier">
   *     <a class="solid-row" href="#ada">Ada de Vries<span class="solid-row-note">Studio Noord</span></a>
   *   </li>
   *
   * The filter script adds solid-collection-text and solid-accent-<name> to
   * each note while more than one collection shows, and removes them while
   * only one does: then the colour would tell nothing. Use the same classes
   * wherever a collection is named, such as on the detail page and in the
   * filter. The colour is a quick cue, not the only one: name the
   * collections on the detail page. */
  .solid-collection-text {
    /* The accent class on this element changes the fill; derive the shade
     * for text from it here, as the theme does for the page. */
    --solid-accent-text: light-dark(
      oklch(from var(--solid-accent) min(l, 0.46) c h),
      oklch(from var(--solid-accent) max(l, 0.72) c h)
    );
    color: var(--solid-accent-text);
  }
}
`, "solid-row-actions": `@layer component {
  /* A row with its own actions: the row's link, then a button for a direct
   * action (such as download), a "more" button with a menu of the row's
   * actions, or both. With the script, a long press or right click on the row
   * opens the same menu.
   *
   *   <li class="solid-row-item">
   *     <a class="solid-row" href="\u2026">Annual report</a>
   *     <div class="solid-menu-scope solid-row-actions">
   *       <button class="solid-row-action solid-menu-trigger" popovertarget="report-actions"
   *               aria-label="More for Annual report">\u2026icon\u2026</button>
   *       <div class="solid-menu" id="report-actions" popover><ul role="list">\u2026</ul></div>
   *     </div>
   *   </li> */
  .solid-row-item {
    display: flex;
    align-items: stretch;
    margin: 0;
  }
  .solid-row-item > .solid-row {
    flex: 1;
    min-inline-size: 0;
  }
  /* Touch: a long press opens the row's menu, not the browser's link menu. */
  .solid-row-item:has(.solid-menu) {
    -webkit-touch-callout: none;
  }
  .solid-row-actions {
    display: flex;
    flex: none;
  }
  .solid-row-action {
    display: grid;
    place-items: center;
    flex: none;
    min-inline-size: var(--solid-target);
    min-block-size: var(--solid-target);
    margin: 0;
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--solid-text);
    text-decoration: none;
    cursor: pointer;
  }
  .solid-row-action:hover {
    background: var(--solid-selected);
  }
  .solid-row-action:focus-visible {
    outline-offset: -2px;
  }

  /* A removed item, kept in place for a while so it can be undone. */
  .solid-row-removed {
    display: flex;
    flex: 1;
    align-items: center;
    gap: 0.75rem;
    min-block-size: var(--solid-target);
    padding: 0.25rem 0 0.25rem 0.75rem;
    color: var(--solid-muted);
  }
  .solid-row-removed-text {
    flex: 1;
    min-inline-size: 0;
    overflow-wrap: anywhere;
  }
}
`, "solid-cards": `@layer component {
  /* Cards: items shown by a preview, such as documents, slides or photos.
   * Cards of different formats share a row at the same preview height, like a
   * justified photo grid: each grows in proportion to its preview's aspect
   * ratio, so rows fill the width without cropping a page or a slide. The last
   * row keeps the natural height.
   *
   * Put the format on the list item: solid-card-portrait (a page, 1:\u221A2),
   * solid-card-landscape (16:9), solid-card-square, or --solid-card-ratio set
   * to width divided by height (a number, such as 0.75). Rows aim for
   * --solid-card-height.
   *
   *   <ul class="solid-cards" aria-label="Recent documents">
   *     <li class="solid-card-portrait">
   *       <a class="solid-card" href="report.pdf">
   *         <img class="solid-card-preview" src="report.png" alt="">
   *         <span class="solid-card-title">Annual report</span>
   *         <span class="solid-card-note">PDF \xB7 12 pages</span>
   *       </a>
   *     </li>
   *   </ul> */
  .solid-cards {
    --solid-card-height: clamp(7rem, 20vw, 11rem);
    display: flex;
    flex-wrap: wrap;
    gap: 1rem 0.75rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  /* Absorb the free space of the last row, so its cards keep their height. */
  .solid-cards::after {
    content: '';
    flex-grow: 1000;
  }
  .solid-cards > * {
    flex: var(--solid-card-ratio, 1) 1 calc(var(--solid-card-ratio, 1) * var(--solid-card-height));
    min-inline-size: 0;
    margin: 0;
  }
  .solid-card-portrait { --solid-card-ratio: 0.7071; }
  .solid-card-landscape { --solid-card-ratio: 1.7778; }
  .solid-card-square { --solid-card-ratio: 1; }

  .solid-card {
    box-sizing: border-box;
    display: grid;
    align-content: start;
    gap: 0.125rem;
    inline-size: 100%;
    margin: 0;
    padding: 0;
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    text-align: start;
    text-decoration: none;
    cursor: pointer;
    transition: scale var(--solid-duration) var(--solid-ease);
  }
  .solid-card:hover {
    color: var(--solid-accent-text);
  }
  .solid-card:active {
    scale: var(--solid-press);
  }
  .solid-card[aria-current='true'],
  .solid-card[aria-selected='true'] {
    color: var(--solid-accent-text);
  }
  /* An image, or an empty element for an item without one. */
  .solid-card-preview {
    display: block;
    box-sizing: border-box;
    inline-size: 100%;
    aspect-ratio: var(--solid-card-ratio, 1);
    margin-block-end: 0.375rem;
    /* An edge for white pages on a white page. */
    border: 1px solid var(--solid-divider);
    object-fit: cover;
    background: var(--solid-chrome);
  }
  .solid-card[aria-current='true'] > .solid-card-preview,
  .solid-card[aria-selected='true'] > .solid-card-preview {
    outline: 3px solid var(--solid-accent-text);
    outline-offset: -3px;
  }
  .solid-card-title {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    overflow: hidden;
    overflow-wrap: anywhere;
    line-height: 1.3;
  }
  .solid-card-note {
    font-size: 0.875rem;
    color: var(--solid-muted);
    overflow-wrap: anywhere;
  }
}
`, "solid-strip": `@layer component {
  /* A thumbnail strip: numbered previews in order, such as slides or pages,
   * with the current one marked (aria-current). Vertical by default, for a
   * side panel; solid-strip-horizontal makes a scrolling row. The numbers come
   * from the order, so they follow reordering. Set the preview format like a
   * card's, with solid-card-portrait, -landscape, -square or --solid-card-ratio
   * on the strip or an item.
   *
   *   <ol class="solid-strip solid-card-landscape" aria-label="Slides">
   *     <li><button class="solid-thumb" aria-current="true">
   *       <img class="solid-thumb-preview" src="\u2026" alt="">
   *       <span class="solid-thumb-title">Studio kick-off</span>
   *     </button></li>
   *   </ol> */
  .solid-strip {
    display: grid;
    gap: 0.5rem;
    margin: 0;
    padding: 0;
    list-style: none;
    counter-reset: solid-thumb;
  }
  .solid-strip > li {
    counter-increment: solid-thumb;
    margin: 0;
    min-inline-size: 0;
  }
  .solid-strip-horizontal {
    grid-auto-flow: column;
    grid-auto-columns: var(--solid-thumb-size, 9rem);
    overflow-x: auto;
    padding-block-end: 0.25rem;
  }
  .solid-thumb {
    box-sizing: border-box;
    display: grid;
    grid-template-columns: 1.5rem minmax(0, 1fr);
    gap: 0 0.5rem;
    align-items: start;
    inline-size: 100%;
    margin: 0;
    padding: 0.375rem 0.375rem 0.375rem 0;
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    text-align: start;
    text-decoration: none;
    cursor: pointer;
    transition: scale var(--solid-duration) var(--solid-ease);
  }
  .solid-thumb::before {
    content: counter(solid-thumb);
    grid-row: 1 / span 2;
    font-size: 0.875rem;
    color: var(--solid-muted);
    text-align: end;
  }
  .solid-thumb:hover {
    background: var(--solid-selected);
  }
  .solid-thumb:active {
    scale: var(--solid-press);
  }
  .solid-thumb-preview {
    display: block;
    box-sizing: border-box;
    inline-size: 100%;
    aspect-ratio: var(--solid-card-ratio, 1.7778);
    border: 1px solid var(--solid-divider);
    object-fit: cover;
    background: var(--solid-chrome);
  }
  .solid-thumb-title {
    grid-column: 2;
    padding-block-start: 0.25rem;
    font-size: 0.875rem;
    overflow-wrap: anywhere;
  }
  .solid-thumb[aria-current='true']::before {
    color: var(--solid-accent-text);
    font-weight: var(--solid-semibold);
  }
  .solid-thumb[aria-current='true'] > .solid-thumb-preview {
    outline: 3px solid var(--solid-accent-text);
    outline-offset: -3px;
  }
}
`, "solid-reorder": `@layer component {
  /* Reordering a list, strip or grid. In reorder mode (data-solid-reordering
   * on the list, set by the app or by any [data-solid-reorder-toggle] button,
   * for example in a toolbar), each item shows its move buttons and a drag
   * handle; otherwise taps and swipes work as usual.
   *
   * In a SimplyFlow app, dragging is SimplyFlow's (see below) and the move
   * buttons call the app's commands. On a page without it, the optional script
   * moves items, draws the insertion marker and announces the new position.
   *
   *   <ul class="solid-list" id="apps" data-solid-reorder aria-label="Pinned apps">
   *     <li class="solid-reorder-item">
   *       <a class="solid-row" href="\u2026">Contacts</a>
   *       <div class="solid-reorder-controls">
   *         <button class="solid-row-action" data-solid-move="-1" aria-label="Move Contacts up">\u2026</button>
   *         <button class="solid-row-action" data-solid-move="1" aria-label="Move Contacts down">\u2026</button>
   *         <span class="solid-drag-handle" aria-hidden="true">\u2026</span>
   *       </div>
   *     </li>
   *   </ul> */
  [data-solid-reorder] {
    position: relative;
  }
  .solid-reorder-item {
    display: flex;
    align-items: center;
    gap: 0.25rem;
  }
  .solid-reorder-item > :first-child {
    flex: 1;
    min-inline-size: 0;
  }
  .solid-reorder-controls {
    display: none;
    flex: none;
    align-items: center;
  }
  [data-solid-reordering] .solid-reorder-controls {
    display: flex;
  }
  .solid-reorder-controls > .solid-row-action:disabled {
    opacity: 0.3;
    cursor: default;
  }
  .solid-drag-handle {
    display: grid;
    place-items: center;
    min-inline-size: var(--solid-target);
    min-block-size: var(--solid-target);
    color: var(--solid-muted);
    cursor: grab;
    /* The handle takes the drag, not the page's scrolling. */
    touch-action: none;
  }
  .solid-reorder-item[data-solid-dragging] {
    opacity: 0.4;
  }
  [data-solid-reorder][data-solid-dragging-active],
  [data-solid-reorder][data-solid-dragging-active] .solid-drag-handle {
    cursor: grabbing;
  }
  /* Where the dragged item will go. */
  .solid-reorder-marker {
    position: absolute;
    z-index: 2;
    background: var(--solid-accent-text);
    box-shadow: 0 0 0 1px var(--solid-surface);
    pointer-events: none;
  }

  /* SimplyFlow drag and drop. A sorting drop target (data-simply-drop with
   * data-simply-sort) marks where a drop will land: data-simply-drop-before on
   * the item that will follow it, or data-simply-drop-end on the list itself.
   * Both show the same insertion line. A plain drop target, such as a folder,
   * shows a dashed outline while something is dragged over it. */
  [data-simply-sort='vertical'] > [data-simply-drop-before] {
    box-shadow: inset 0 4px var(--solid-accent-text);
  }
  [data-simply-sort='vertical'][data-simply-drop-end] {
    box-shadow: inset 0 -4px var(--solid-accent-text);
  }
  [data-simply-sort='horizontal'] > [data-simply-drop-before] {
    box-shadow: inset 4px 0 var(--solid-accent-text);
  }
  [data-simply-sort='horizontal'] > [data-simply-drop-before]:dir(rtl) {
    box-shadow: inset -4px 0 var(--solid-accent-text);
  }
  [data-simply-sort='horizontal'][data-simply-drop-end] {
    box-shadow: inset -4px 0 var(--solid-accent-text);
  }
  [data-simply-sort='horizontal'][data-simply-drop-end]:dir(rtl) {
    box-shadow: inset 4px 0 var(--solid-accent-text);
  }
  [data-simply-drop]:not([data-simply-sort])[data-simply-drag-over] {
    outline: 2px dashed var(--solid-accent-text);
    outline-offset: -2px;
  }
}
`, "solid-jump-index": `@layer component {
  /* Accent tiles with the letter in the lower corner. */
  .solid-jump-index { display: flex; flex-wrap: wrap; gap: 0.375rem; }
  .solid-jump {
    box-sizing: border-box;
    display: inline-flex;
    align-items: flex-end;
    justify-content: flex-start;
    min-inline-size: 3rem;
    min-block-size: 3rem;
    padding: 0.125rem 0.375rem;
    background: var(--solid-accent);
    color: var(--solid-on-accent);
    font-size: 1.625rem;
    font-weight: var(--solid-light);
    line-height: 1;
    text-decoration: none;
    text-transform: lowercase;
    transition: scale var(--solid-duration) var(--solid-ease);
  }
  .solid-jump:hover {
    background: color-mix(in srgb, var(--solid-accent) 85%, oklch(from var(--solid-on-accent) calc(1 - l) 0 0));
  }
  /* An initial without entries: shown, so the alphabet stays complete, but
   * dimmed and not a link (role="link" aria-disabled="true", no href). */
  .solid-jump[aria-disabled='true'],
  .solid-jump[aria-disabled='true']:hover {
    background: var(--solid-chrome);
    color: var(--solid-muted);
    cursor: default;
  }
  .solid-jump[aria-disabled='true']:active {
    scale: none;
  }
  .solid-jump:active {
    scale: var(--solid-press);
  }

  /* A list grouped by initial. Each group heading holds its initial as a tile
   * that stays at the top while the group scrolls past. The tile links to the
   * alphabet index. While the index is the URL target it replaces the list;
   * choosing an initial targets that group and brings the list back. */
  .solid-group-letter {
    position: sticky;
    inset-block-start: var(--solid-sticky-top);
    z-index: 1;
    display: flex;
    inline-size: fit-content;
    /* No bottom margin: a sticky box keeps its margin inside its group, which
     * would let the group's last row show below the tile as it leaves. */
    margin: 0.75rem 0 0;
    font: inherit;
    scroll-margin-block-start: var(--solid-sticky-top);
  }
  /* A group heading only takes focus as a link target; its tile link shows focus. */
  .solid-group-letter:focus {
    outline: none;
  }
  /* Rows with pictures (solid-row-picture): tiles and pictures form one
   * column, with the same gap between all of them (half above, half below
   * each row's picture). */
  [data-solid-group]:has(> .solid-list .solid-row-picture) > .solid-group-letter {
    margin-block-start: 0.3125rem;
  }
  .solid-group-letter + .solid-list:has(.solid-row-picture) {
    padding-block-start: 0.3125rem;
  }
  /* The index of a letter list shows the whole alphabet, "#" first for
   * everything else, as square tiles filling the width. */
  .solid-letter-list > .solid-jump-index {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(3.5rem, 1fr));
    gap: 0.375rem;
    padding-block: 0.75rem;
    scroll-margin-block-start: var(--solid-sticky-top);
  }
  .solid-letter-list > .solid-jump-index > .solid-jump {
    aspect-ratio: 1;
    font-size: 1.75rem;
  }
  .solid-letter-list > .solid-jump-index:not(:target) {
    display: none;
  }
  .solid-letter-list:has(> .solid-jump-index:target) > :not(.solid-jump-index) {
    display: none;
  }

  @media (forced-colors: active) {
    .solid-jump { border: 1px solid LinkText; }
  }
}

/* Switching between a letter list and its index with a view transition (set
 * up by the script): the list steps back as the index comes forward, and the
 * other way round when an initial is chosen. Entering reverses the leaving
 * motion, so it decelerates. The transition belongs to <html>, outside the
 * theme element, so the motion values carry their defaults as fallbacks. */
@layer component {
  @keyframes solid-letters-back {
    to { opacity: 0; scale: 0.9; }
  }
  @keyframes solid-letters-front {
    to { opacity: 0; scale: 1.1; }
  }
  :root[data-solid-letters]::view-transition-old(solid-letter-list),
  :root[data-solid-letters]::view-transition-new(solid-letter-list) {
    animation-duration: var(--solid-duration-exit, 0.175s);
    animation-timing-function: var(--solid-ease-exit, cubic-bezier(0.4, 0, 1, 1));
    animation-fill-mode: both;
    mix-blend-mode: normal;
  }
  :root[data-solid-letters]::view-transition-new(solid-letter-list) {
    animation-duration: var(--solid-duration, 0.25s);
    animation-direction: reverse;
  }
  :root[data-solid-letters='index']::view-transition-old(solid-letter-list) { animation-name: solid-letters-back; }
  :root[data-solid-letters='index']::view-transition-new(solid-letter-list) { animation-name: solid-letters-front; }
  :root[data-solid-letters='list']::view-transition-old(solid-letter-list) { animation-name: solid-letters-front; }
  :root[data-solid-letters='list']::view-transition-new(solid-letter-list) { animation-name: solid-letters-back; }
}
`, "solid-list-detail": `@layer component {
  /* A list and its detail. On a narrow layout they form a horizontal strip of
   * two panes: swipe between them, or follow a row's link and the strip scrolls
   * to its detail. On a wide layout they sit side by side. Either way each pane
   * scrolls vertically on its own.
   *
   * The layout is at most as tall as the viewport. Give it a height (for example
   * as a flex item filling the app below its header) to make it fill exactly
   * that space. Its own container query cannot restyle it, so the strip settings
   * stay on in the wide layout, where the panes fit and nothing scrolls. */
  .solid-list-detail {
    container: solid-list-detail / inline-size;
    display: flex;
    gap: var(--solid-gap);
    max-block-size: var(--solid-list-detail-height, 100dvh);
    overflow-x: auto;
    overflow-y: hidden;
    overscroll-behavior-x: contain;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
  }
  @media (prefers-reduced-motion: no-preference) {
    .solid-list-detail { scroll-behavior: smooth; }
  }
  .solid-master, .solid-detail, .solid-detail-empty {
    box-sizing: border-box;
    flex: 0 0 100%;
    min-inline-size: 0;
    margin: 0;
    /* Room for focus outlines at the sides of the scrolling pane. No block
     * padding, so sticky content meets the top edge exactly. */
    padding-inline: 0.25rem;
    overflow-y: auto;
    scroll-snap-align: start;
  }
  .solid-detail { display: none; }
  /* A row can also link to something inside a detail, such as one entry in
   * a longer document; that detail shows, scrolled to it. */
  .solid-detail:is(:target, :has(:target)) {
    display: block;
    animation: solid-enter var(--solid-duration) var(--solid-ease);
  }
  /* The detail takes focus so reading continues there, but it is not a control
   * and Tab cannot reach it, so it shows no focus outline. */
  .solid-detail:focus {
    outline: none;
  }
  .solid-detail-empty { color: var(--solid-muted); }
  .solid-list-detail:has(> .solid-detail:target, > .solid-detail :target) > .solid-detail-empty { display: none; }

  /* Inside .solid-app-scroll the app scrolls the list and, on a narrow layout,
   * the strip. The detail sticks below the app header and scrolls on its own
   * when it is longer than the space left. */
  .solid-list-detail-page {
    overflow: visible;
    max-block-size: none;
    scroll-snap-type: none;
  }
  .solid-list-detail-page > .solid-master,
  .solid-list-detail-page > .solid-detail,
  .solid-list-detail-page > .solid-detail-empty {
    padding-inline: var(--solid-inset);
  }
  .solid-list-detail-page > .solid-master {
    overflow: visible;
    scroll-margin-block-start: var(--solid-sticky-top);
  }
  .solid-list-detail-page > .solid-detail,
  .solid-list-detail-page > .solid-detail-empty {
    position: sticky;
    inset-block-start: var(--solid-sticky-top);
    align-self: flex-start;
    max-block-size: calc(100cqb - var(--solid-sticky-top));
    scroll-margin-block-start: var(--solid-sticky-top);
  }

  /* Bars per pane. On a page, the list can keep its bars (application bar,
   * search) at its own end, in .solid-pane-end, and a detail its toolbar at
   * its start. Each bar is only as wide as its pane and goes where the pane
   * goes, so bars never stack: not with each other, and not with a view
   * shown inside the detail that has bars of its own. A detail can start
   * with a row of buttons (solid-actions) instead of a toolbar; it stays at
   * the top in the same way.
   *
   *   <section class="solid-master">
   *     \u2026rows\u2026
   *     <div class="solid-pane-end">
   *       <div class="solid-search-bar" \u2026>\u2026</div>
   *       <nav class="solid-command-bar solid-app-bar">\u2026</nav>
   *     </div>
   *   </section>
   *   <article class="solid-detail" id="\u2026">
   *     <nav class="solid-command-bar solid-app-bar" aria-label="\u2026">\u2026</nav>
   *     \u2026
   *   </article>
   *
   * The list fills the height below the header, so its bars sit at the
   * bottom even when it is short, and stay there while it scrolls. The
   * detail's toolbar stays at its top while the detail scrolls. */
  .solid-list-detail-page > .solid-master:has(> .solid-pane-end) {
    display: flex;
    flex-direction: column;
    /* The app's height less the full header: title, context line and padding. */
    min-block-size: calc(100cqb - var(--solid-sticky-top) - var(--solid-app-header-start, 1.25rem) - 0.875rem * 1.5);
  }
  .solid-list-detail-page > .solid-master > .solid-pane-end {
    position: sticky;
    inset-block-end: 0;
    z-index: 2;
    margin-block-start: auto;
    margin-inline: calc(-1 * var(--solid-inset));
  }
  .solid-list-detail-page > .solid-detail > :is(.solid-command-bar, .solid-actions):first-child {
    position: sticky;
    inset-block-start: 0;
    z-index: 2;
    margin-inline: calc(-1 * var(--solid-inset));
    margin-block-end: var(--solid-gap);
  }
  /* A row of buttons covers what scrolls under it, at the pane's own inset. */
  .solid-list-detail-page > .solid-detail > .solid-actions:first-child {
    padding: var(--solid-gap) var(--solid-inset);
    background: var(--solid-surface);
  }

  @container solid-list-detail (min-width: 40rem) {
    .solid-master { flex: 2 1 0; }
    .solid-detail, .solid-detail-empty { flex: 3 1 0; }
  }
}
`, "solid-side-panel": `@layer component {
  /* Side panels beside the main content, such as an outline at the start and
   * notes at the end. A panel is content, so it sits on the page background
   * like the rest, set apart by a divider and its small uppercase title; the
   * grey chrome stays with the application bar and menus. Buttons elsewhere
   * open and close it, and its inner edge can be dragged to resize it.
   *
   *   <div class="solid-sides">
   *     <aside class="solid-side solid-side-start" id="outline" aria-labelledby="outline-title">
   *       <header class="solid-side-header">
   *         <h2 class="solid-side-title" id="outline-title">outline</h2>
   *         <button class="solid-side-close" data-solid-side-close aria-label="Close outline">\u2026x\u2026</button>
   *       </header>
   *       <div class="solid-side-content">\u2026</div>
   *       <div class="solid-side-handle" role="separator" tabindex="0"
   *            aria-orientation="vertical" aria-controls="outline" aria-label="Outline width"></div>
   *     </aside>
   *     <main class="solid-sides-main">\u2026</main>
   *   </div>
   *
   *   <button class="solid-command" data-solid-side-toggle aria-controls="outline"
   *           aria-expanded="true">outline</button>
   *
   * A panel with the hidden attribute is closed. In a narrow layout (below
   * 40rem) a panel lies over the content instead, at most 85% wide, slides in
   * from its side and dims the content behind it; it cannot be resized there.
   * --solid-side-size sets a panel's width. */
  .solid-sides {
    container-type: inline-size;
    position: relative;
    display: flex;
    min-block-size: 0;
  }
  .solid-sides-main {
    flex: 1;
    min-inline-size: 0;
    overflow: auto;
  }
  .solid-side {
    position: relative;
    display: flex;
    flex: none;
    flex-direction: column;
    box-sizing: border-box;
    inline-size: var(--solid-side-size, 16rem);
    max-inline-size: 60%;
    min-block-size: 0;
    background: var(--solid-surface);
    color: var(--solid-text);
  }
  .solid-side[hidden] {
    display: none;
  }
  .solid-side-start {
    order: -1;
    border-inline-end: 1px solid var(--solid-divider);
  }
  .solid-side-end {
    order: 1;
    border-inline-start: 1px solid var(--solid-divider);
  }
  .solid-side:focus {
    outline: none;
  }

  /* A command that opens a panel shows it is open, like a pressed command. */
  .solid-command[data-solid-side-toggle][aria-expanded='true'] {
    color: var(--solid-accent-text);
    box-shadow: inset 0 -3px var(--solid-accent-text);
  }

  .solid-side-header {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    min-block-size: var(--solid-target);
    padding-inline-start: 1rem;
  }
  .solid-side-title {
    flex: 1;
    min-inline-size: 0;
    margin: 0;
    overflow: hidden;
    font-family: var(--solid-font);
    font-size: 0.875rem;
    font-weight: var(--solid-semibold);
    letter-spacing: 0.04em;
    line-height: 1.5;
    text-overflow: ellipsis;
    text-transform: uppercase;
    white-space: nowrap;
  }
  .solid-side-close {
    display: grid;
    place-items: center;
    flex: none;
    inline-size: var(--solid-target);
    block-size: var(--solid-target);
    margin: 0;
    padding: 0;
    border: 0;
    background: transparent;
    color: inherit;
    cursor: pointer;
  }
  .solid-side-close:hover {
    background: var(--solid-selected);
  }
  .solid-side-close > svg {
    inline-size: 1.25rem;
    block-size: 1.25rem;
  }
  .solid-side-content {
    flex: 1;
    min-block-size: 0;
    padding: 0 1rem 1rem;
    overflow: auto;
    overscroll-behavior: contain;
  }

  /* A list of links in a panel, such as an outline or sections; the current
   * one (aria-current) is marked with an accent line. */
  .solid-side-links {
    margin: 0 -1rem;
    padding: 0;
    list-style: none;
  }
  .solid-side-links li {
    margin: 0;
  }
  .solid-side-links a,
  .solid-side-links a:is(:link, :visited) {
    display: flex;
    align-items: center;
    min-block-size: var(--solid-target);
    padding-inline: 1rem;
    color: var(--solid-text);
    text-decoration: none;
  }
  .solid-side-links a:hover {
    background: var(--solid-selected);
  }
  .solid-side-links a:focus-visible {
    outline-offset: -3px;
  }
  .solid-side-links a[aria-current]:not([aria-current='false']) {
    box-shadow: inset 4px 0 var(--solid-accent);
    font-weight: var(--solid-semibold);
  }
  .solid-side-links a[aria-current]:not([aria-current='false']):dir(rtl) {
    box-shadow: inset -4px 0 var(--solid-accent);
  }
  /* Nested entries step in. */
  .solid-side-links ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .solid-side-links ul a {
    padding-inline-start: 2rem;
  }

  /* The resize handle along the inner edge: a wide target with an accent line
   * that shows on hover, keyboard focus and while dragging. */
  .solid-side-handle {
    position: absolute;
    inset-block: 0;
    z-index: 1;
    inline-size: 12px;
    cursor: col-resize;
    touch-action: none;
  }
  .solid-side-start > .solid-side-handle {
    inset-inline-end: -7px;
  }
  .solid-side-end > .solid-side-handle {
    inset-inline-start: -7px;
  }
  .solid-side-handle::after {
    content: "";
    position: absolute;
    inset-block: 0;
    inset-inline-start: calc(50% - 2px);
    inline-size: 4px;
    background: var(--solid-accent);
    opacity: 0;
    transition: opacity var(--solid-duration) var(--solid-ease);
  }
  .solid-side-handle:is(:hover, :focus-visible, [data-solid-dragging])::after {
    opacity: 1;
  }
  .solid-side-handle:focus-visible {
    outline: none;
  }
  .solid-sides:has([data-solid-dragging]) {
    cursor: col-resize;
    user-select: none;
  }

  /* Narrow: a panel lies over the content, as wide as it can be up to 20rem,
   * slides in from its side and dims the content behind it. Tapping the
   * dimmed content closes it (with the script). */
  @container (max-width: 40rem) {
    .solid-side {
      position: absolute;
      inset-block: 0;
      z-index: 2;
      inline-size: min(20rem, 85%);
      max-inline-size: none;
      animation: solid-side-in var(--solid-duration) var(--solid-ease);
    }
    .solid-side-start {
      --solid-side-from: -2rem;
      inset-inline-start: 0;
    }
    .solid-side-end {
      --solid-side-from: 2rem;
      inset-inline-end: 0;
    }
    .solid-side:dir(rtl) {
      --solid-side-flip: -1;
    }
    .solid-side-handle {
      display: none;
    }
  }
  .solid-sides::before {
    content: none;
  }
  @container (max-width: 40rem) {
    .solid-sides:has(> .solid-side:not([hidden]))::before {
      content: "";
      position: absolute;
      inset: 0;
      z-index: 1;
      background: light-dark(rgb(0 0 0 / 0.4), rgb(0 0 0 / 0.6));
      animation: solid-side-dim var(--solid-duration) var(--solid-ease);
    }
  }
  @keyframes solid-side-in {
    from {
      opacity: 0;
      translate: calc(var(--solid-side-from, 0) * var(--solid-side-flip, 1)) 0;
    }
  }
  @keyframes solid-side-dim {
    from { opacity: 0; }
  }
  @media (forced-colors: active) {
    .solid-side-handle::after { background: Highlight; }
  }
}
`, "solid-app": `@layer component {
  /* App shell. The title sits at the top,
   * the view's commands in an application bar at the bottom, and global
   * controls (account, connection, theme) in a corner at the top right.
   *
   *   <body class="solid-theme solid-app">
   *     <div class="solid-app-corner">\u2026corner buttons\u2026</div>
   *     <div class="solid-app-scroll">
   *       <header class="solid-app-header">\u2026context and title\u2026</header>
   *       \u2026content\u2026
   *     </div>
   *     <div class="solid-search-bar">\u2026search field\u2026</div>
   *     <nav class="solid-command-bar solid-app-bar">\u2026commands\u2026</nav>
   *   </body>
   *
   * The content area scrolls as one page, the full width of the app. The
   * header sticks to the top: its context line and top spacing scroll away, so
   * only the title stays. Content that sticks below the header (group initials,
   * a detail pane) uses --solid-sticky-top, which is the stuck header's height.
   * Bars after the scrolling area stay at the bottom, however short the content.
   *
   * The same frame builds a dialog (see .solid-frame-dialog): the corner holds
   * its close button, the header its title, the bars its commands. Its height
   * comes from --solid-app-height; solid-app-fit sizes it to its content. */
  .solid-app {
    --solid-app-header-start: 1.25rem;
    /* The title's descenders reach about 0.11em below its line box; 2px more
     * keeps them clear of what scrolls under the stuck header. */
    --solid-app-header-end: calc(var(--solid-title-size) * 0.11 + 2px);
    position: relative;
    display: flex;
    flex-direction: column;
    block-size: var(--solid-app-height, 100dvh);
    margin: 0;
    overflow: hidden;
  }
  .solid-app > :not(.solid-app-scroll) {
    flex: none;
  }
  .solid-app-fit {
    block-size: auto;
    max-block-size: var(--solid-app-max-height, 100dvh);
  }
  /* Plain content in the scrolling area, aligned with the header. */
  .solid-app-content {
    padding-inline: var(--solid-inset);
    padding-block: var(--solid-gap) var(--solid-inset);
  }

  /* One scroller for both axes, so sticky content works while scrolling down
   * and while swiping a list-detail strip. Its height is available to content
   * as 100cqb. */
  .solid-app-scroll {
    container-type: size;
    /* --solid-sticky-top stays 0 unless an app header sticks in here. */
    flex: 1;
    min-block-size: 0;
    overflow: auto;
    overscroll-behavior: contain;
    scroll-snap-type: x mandatory;
  }
  /* A frame sized to its content cannot contain its own size. */
  .solid-app-fit > .solid-app-scroll {
    flex: 0 1 auto;
    container-type: normal;
  }
  @media (prefers-reduced-motion: no-preference) {
    .solid-app-scroll { scroll-behavior: smooth; }
  }

  .solid-app-scroll:has(> .solid-app-header) {
    /* The title's line box (see .solid-title) plus the header's end padding. */
    --solid-sticky-top: calc(var(--solid-title-size) * 1.05 + var(--solid-app-header-end));
  }
  .solid-app-header {
    position: sticky;
    /* Scroll away the top padding and the context line (.solid-context:
     * 0.875rem at line-height 1.5); keep the title. */
    inset-block-start: calc(-1 * (var(--solid-app-header-start) + 0.875rem * 1.5));
    /* Stay in place while a list-detail strip scrolls sideways. */
    inset-inline-start: 0;
    z-index: 3;
    box-sizing: border-box;
    padding-block: var(--solid-app-header-start) var(--solid-app-header-end);
    /* Leave room on the right for the corner. */
    padding-inline: var(--solid-inset) 5rem;
    background: var(--solid-surface);
  }

  /* A search field for the list above it, kept at the bottom. Point the input's
   * aria-controls at the list it filters. */
  .solid-search-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.25rem 0.75rem;
    padding: 0.5rem var(--solid-inset);
    background: var(--solid-surface);
  }
  .solid-search-bar > .solid-search {
    flex: 1 1 12rem;
    max-inline-size: 24rem;
  }

  /* The application bar: a command bar at the bottom, with stacked icons and
   * labels. Its menu flips above the bar by itself. */
  .solid-app-bar {
    --solid-command-flow: column;
    --solid-command-size: 0.75rem;
    flex: none;
    flex-wrap: nowrap;
  }

  /* Global controls in the top-right corner, on the slanted surface of the
   * dialog close button: for example the account name (solid-corner-name),
   * the connection status and an account menu (solid-corner-button).
   *
   *   <div class="solid-app-corner">
   *     <button class="solid-corner-name">Sam Jansen</button>
   *     <button class="solid-corner-button" aria-label="Signed in">\u2026cloud\u2026</button>
   *     <div class="solid-menu-scope">
   *       <button class="solid-corner-button solid-corner-marker solid-menu-trigger"
   *         popovertarget="account-menu" aria-label="Account and preferences">\u2026user\u2026</button>
   *       <div class="solid-menu" id="account-menu" popover><ul role="list">\u2026</ul></div>
   *     </div>
   *   </div> */
  .solid-app-corner {
    position: fixed;
    inset-block-start: 0;
    inset-inline-end: 0;
    z-index: 10;
    display: flex;
    align-items: center;
    gap: 0.25rem;
    block-size: 3.5rem;
    padding-inline: 1.25rem 0.5rem;
    background: var(--solid-close-surface);
    clip-path: polygon(0 0, 15px 100%, 100% 100%, 100% 0);
  }
  /* Inside a frame (a dialog), the corner belongs to the frame, not the viewport. */
  .solid-app > .solid-app-corner {
    position: absolute;
  }
  .solid-app-corner:dir(rtl) {
    clip-path: polygon(0 0, 0 100%, calc(100% - 15px) 100%, 100% 0);
  }
  /* With a marker button (solid-corner-marker), usually the account menu, only
   * that button sits on the slanted surface; the name and status stand beside
   * it on the page. */
  .solid-app-corner:has(.solid-corner-marker) {
    padding: 0;
    background: transparent;
    clip-path: none;
  }
  /* A lone button, such as a dialog's close button, is the slanted surface
   * itself, so pointing at it darkens the whole shape, as on the marker.
   * In a dialog whose form has text fields, the close button has a form of
   * its own (<form method="dialog">), so Enter in a field runs the form's own
   * command, such as save, rather than closing; the form takes no space. */
  .solid-app-corner > form {
    display: contents;
  }
  .solid-app-corner:has(> .solid-corner-button:only-child, > form:only-child > .solid-corner-button:only-child) {
    padding: 0;
    background: transparent;
    clip-path: none;
  }
  .solid-corner-button {
    display: inline-grid;
    place-items: center;
    min-inline-size: var(--solid-target);
    min-block-size: var(--solid-target);
    margin: 0;
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--solid-text);
    font: inherit;
    cursor: pointer;
  }
  .solid-corner-button:hover {
    background: var(--solid-selected);
  }
  /* The account name, as a button that opens the profile. Long names end in
   * an ellipsis. */
  .solid-corner-name {
    display: block;
    box-sizing: border-box;
    max-inline-size: min(12rem, 30vw);
    min-block-size: var(--solid-target);
    margin: 0;
    padding: 0 0.5rem;
    overflow: hidden;
    border: 0;
    background: transparent;
    color: var(--solid-text);
    font: inherit;
    font-size: 0.9375rem;
    line-height: var(--solid-target);
    text-overflow: ellipsis;
    white-space: nowrap;
    cursor: pointer;
  }
  .solid-corner-name:hover {
    background: var(--solid-selected);
  }
  /* After the corner button rules, which it overrides. */
  .solid-corner-marker,
  :is(.solid-app-corner > .solid-corner-button, .solid-app-corner > form:only-child > .solid-corner-button):only-child {
    box-sizing: border-box;
    min-block-size: 3.5rem;
    margin-inline-start: 0.5rem;
    padding-inline: 1.75rem 1rem;
    background: var(--solid-close-surface);
    clip-path: polygon(0 0, 15px 100%, 100% 100%, 100% 0);
  }
  :is(.solid-app-corner > .solid-corner-button, .solid-app-corner > form:only-child > .solid-corner-button):only-child {
    margin-inline-start: 0;
  }
  .solid-corner-marker:dir(rtl),
  :is(.solid-app-corner > .solid-corner-button, .solid-app-corner > form:only-child > .solid-corner-button):only-child:dir(rtl) {
    clip-path: polygon(0 0, 0 100%, calc(100% - 15px) 100%, 100% 0);
  }
  .solid-corner-marker:is(:hover, [aria-expanded='true']),
  :is(.solid-app-corner > .solid-corner-button, .solid-app-corner > form:only-child > .solid-corner-button):only-child:hover {
    background: color-mix(in srgb, var(--solid-close-surface) 80%, var(--solid-text));
  }
  .solid-corner-button:focus-visible,
  .solid-corner-name:focus-visible {
    outline-offset: -3px;
  }
  @media (forced-colors: active) {
    .solid-app-corner { border: 1px solid CanvasText; }
  }
  /* Embedded: the app runs inside another app's view (solid-embedded on the
   * app frame or on <html>). The host shows the account and the place, so
   * the corner goes and the header stays only for assistive technology,
   * still naming the view. The application bar stays. */
  :is(.solid-embedded > .solid-app, .solid-app.solid-embedded) > .solid-app-corner {
    display: none;
  }
  :is(.solid-embedded > .solid-app, .solid-app.solid-embedded) > .solid-app-scroll > .solid-app-header {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    margin: -1px;
    padding: 0;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  :is(.solid-embedded > .solid-app, .solid-app.solid-embedded) > .solid-app-scroll {
    --solid-sticky-top: 0px;
  }
  /* On a phone, a corner with the account name is too wide to sit beside the
   * header's context line, so the header starts below it. */
  @media (max-width: 30rem) {
    .solid-app:has(> .solid-app-corner > .solid-corner-name) {
      --solid-app-header-start: 3.75rem;
    }
  }

  /* Low screens: a phone on its side, or a page zoomed in. The application
   * bar moves to the end side so the content
   * keeps its height, and the header and search bar take less of it. */
  @media (max-height: 30rem) and (min-aspect-ratio: 1/1) {
    .solid-app {
      --solid-title-size: 2rem;
      --solid-app-header-start: 0.5rem;
    }
    .solid-app:has(> .solid-app-bar) {
      padding-inline-end: 4.5rem;
    }
    .solid-app > .solid-app-bar {
      position: absolute;
      inset-block: 0;
      inset-inline-end: 0;
      box-sizing: border-box;
      inline-size: 4.5rem;
      flex-direction: column;
      /* Start below the corner. */
      padding: 3.5rem 0 0.25rem;
      overflow-y: auto;
    }
    .solid-app > .solid-app-bar > .solid-menu-scope {
      margin-inline-start: 0;
      margin-block-start: auto;
    }
    .solid-search-bar {
      padding-block: 0.25rem;
    }
  }
}
`, "solid-view": `@layer component {
  /* An embedded view: another app or viewer shown in a frame inside this one,
   * such as a document preview or an app opened from the launcher. While it
   * loads, progress dots run along its top with a short status; once it is
   * ready, the frame fades in. If it fails, an error alert takes its place,
   * with a way to try again.
   *
   *   <div class="solid-view" data-solid-view="loading">
   *     <iframe class="solid-view-frame" title="Opening plan.md" src="\u2026"></iframe>
   *     <div class="solid-view-loading">
   *       <div class="solid-progress" aria-hidden="true">\u2026five dots\u2026</div>
   *       <p class="solid-status">loading opening plan\u2026</p>
   *     </div>
   *     <div class="solid-alert solid-alert-error solid-view-failed">\u2026</div>
   *   </div>
   *
   * data-solid-view is loading, ready or failed. Without it the frame simply
   * shows. Give the view a height (or let a flex or grid parent stretch it);
   * the frame fills it. The optional script sets loading when the frame's
   * src changes and ready when it has loaded, announces each state, and keeps
   * the frame out of reach while it is hidden. */
  .solid-view {
    position: relative;
    display: grid;
    grid-template: minmax(0, 1fr) / minmax(0, 1fr);
    min-block-size: 12rem;
    background: var(--solid-surface);
  }
  .solid-view > * {
    grid-area: 1 / 1;
  }
  .solid-view:focus {
    outline: none;
  }
  .solid-view-frame {
    display: block;
    inline-size: 100%;
    block-size: 100%;
    border: 0;
    transition:
      opacity var(--solid-duration) var(--solid-ease),
      visibility var(--solid-duration);
  }
  .solid-view:is([data-solid-view='loading'], [data-solid-view='failed']) > .solid-view-frame {
    opacity: 0;
    visibility: hidden;
    transition: none;
  }

  /* Loading: the dots along the top edge, the status below them. */
  .solid-view-loading {
    align-self: start;
    display: grid;
    gap: 0.75rem;
    pointer-events: none;
    transition:
      opacity var(--solid-duration-exit) var(--solid-ease-exit),
      visibility var(--solid-duration-exit);
  }
  .solid-view-loading > :not(.solid-progress) {
    margin: 0;
    padding-inline: var(--solid-inset);
  }
  .solid-view:not([data-solid-view='loading']) > .solid-view-loading {
    opacity: 0;
    visibility: hidden;
  }

  .solid-view > .solid-view-failed {
    align-self: start;
    margin: var(--solid-inset);
  }
  .solid-view:not([data-solid-view='failed']) > .solid-view-failed {
    display: none;
  }
}
`, "solid-progress": '@layer component {\n  /* Progress. For work of unknown length,\n   * dots in the accent colour run across: in quickly, together through the\n   * middle, out quickly. For work of known length, a native <progress> shows a\n   * thin bar. Label either one with what is happening, in the -ing form while it\n   * runs ("connecting\u2026") and the past form when it stops ("paused", "canceled").\n   * Put important progress at the top of its view, for example as the first\n   * child of solid-app.\n   *\n   *   <div class="solid-progress" role="progressbar" aria-label="Connecting">\n   *     <span class="solid-progress-dot"></span> (five times)\n   *   </div>\n   *   <progress class="solid-progress-bar" value="40" max="100"></progress> */\n  .solid-progress {\n    container-type: inline-size;\n    position: relative;\n    display: block;\n    block-size: 4px;\n    overflow: hidden;\n    color: var(--solid-accent-text);\n  }\n  .solid-progress:dir(rtl) {\n    scale: -1 1;\n  }\n  .solid-progress-dot {\n    position: absolute;\n    inset: 0 auto auto 0;\n    inline-size: 4px;\n    block-size: 4px;\n    background: currentColor;\n    opacity: 0;\n    animation: solid-progress-dot 3.5s infinite;\n    animation-delay: calc(var(--solid-dot, 0) * 0.12s);\n  }\n  .solid-progress-dot:nth-child(2) { --solid-dot: 1; }\n  .solid-progress-dot:nth-child(3) { --solid-dot: 2; }\n  .solid-progress-dot:nth-child(4) { --solid-dot: 3; }\n  .solid-progress-dot:nth-child(5) { --solid-dot: 4; }\n  @keyframes solid-progress-dot {\n    0% { translate: 0; opacity: 1; animation-timing-function: var(--solid-ease); }\n    30% { translate: 40cqi; animation-timing-function: linear; }\n    55% { translate: 60cqi; animation-timing-function: var(--solid-ease-exit); }\n    85% { translate: 100cqi; opacity: 1; }\n    86%, 100% { translate: 100cqi; opacity: 0; }\n  }\n  @media (prefers-reduced-motion: reduce) {\n    /* Hold the dots in the middle and let them pulse instead of run. */\n    .solid-progress-dot {\n      translate: calc(50cqi + (var(--solid-dot, 0) - 2) * 12px);\n      animation: solid-progress-pulse 2s infinite alternate;\n      animation-delay: calc(var(--solid-dot, 0) * 0.2s);\n    }\n  }\n  @keyframes solid-progress-pulse {\n    from { opacity: 0.25; }\n    to { opacity: 1; }\n  }\n\n  .solid-progress-bar {\n    appearance: none;\n    display: block;\n    inline-size: 100%;\n    block-size: 4px;\n    margin: 0;\n    border: 0;\n    background: var(--solid-chrome);\n    color: var(--solid-accent-text);\n  }\n  .solid-progress-bar::-webkit-progress-bar {\n    background: var(--solid-chrome);\n  }\n  .solid-progress-bar::-webkit-progress-value {\n    background: var(--solid-accent-text);\n    transition: inline-size var(--solid-duration) var(--solid-ease);\n  }\n  .solid-progress-bar::-moz-progress-bar {\n    background: var(--solid-accent-text);\n  }\n  @media (forced-colors: active) {\n    .solid-progress-dot { background: CanvasText; }\n    .solid-progress-bar { border: 1px solid CanvasText; }\n  }\n}\n', "solid-toast": "@layer component {\n  /* A toast: a short notice at the top of the screen, in a\n   * quiet card with an accent stripe. It sits at the top right, below the app\n   * corner (--solid-toast-top), and fades in. It stays ten seconds (longer while\n   * pointed at or focused). Use it sparingly, for a confirmation the reader can\n   * safely miss. Keep errors and anything to act on in the page. Show one with\n   * notify() from the script. --solid-toast-available-width can keep room free\n   * beside it, for example for a floating button. */\n  .solid-toasts {\n    position: fixed;\n    inset: var(--solid-toast-top, 4rem) auto auto;\n    inset-inline-end: 1rem;\n    inline-size: min(26rem, var(--solid-toast-available-width, calc(100vw - 2rem)));\n    block-size: auto;\n    margin: 0;\n    padding: 0;\n    border: 0;\n    background: transparent;\n    overflow: visible;\n    pointer-events: none;\n  }\n  .solid-toast {\n    display: flex;\n    align-items: flex-start;\n    gap: 0.5rem;\n    box-sizing: border-box;\n    padding: 0.5rem 0.25rem 0.5rem 0.75rem;\n    border-inline-start: 4px solid var(--solid-accent-text);\n    background: var(--solid-chrome);\n    color: var(--solid-text);\n    box-shadow: var(--solid-popup-elevation);\n    pointer-events: auto;\n    transition-property: opacity, translate;\n    transition-duration: var(--solid-duration);\n    transition-timing-function: var(--solid-ease);\n  }\n  @starting-style {\n    .solid-toast {\n      opacity: 0;\n      translate: 0 -0.5rem;\n    }\n  }\n  .solid-toast[data-solid-closing] {\n    opacity: 0;\n    translate: 0 -0.5rem;\n    transition-duration: var(--solid-duration-exit);\n    transition-timing-function: var(--solid-ease-exit);\n  }\n  .solid-toast-body {\n    flex: 1;\n    min-inline-size: 0;\n    align-self: center;\n    overflow-wrap: anywhere;\n  }\n  .solid-toast-title {\n    margin: 0;\n    font-weight: var(--solid-semibold);\n  }\n  .solid-toast-text {\n    margin: 0;\n  }\n  .solid-toast-dismiss {\n    display: inline-grid;\n    place-items: center;\n    flex: none;\n    min-inline-size: var(--solid-target);\n    min-block-size: var(--solid-target);\n    margin: -0.25rem 0;\n    padding: 0;\n    border: 0;\n    background: transparent;\n    color: inherit;\n    cursor: pointer;\n  }\n  .solid-toast-dismiss:hover {\n    background: var(--solid-selected);\n  }\n  .solid-toast-dismiss:focus-visible {\n    outline: 2px solid var(--solid-focus);\n    outline-offset: -3px;\n  }\n  @media (forced-colors: active) {\n    .solid-toast { border: 1px solid CanvasText; border-inline-start-width: 4px; }\n  }\n}\n", "solid-alert": '@layer component {\n  /* An alert: a message kept where the problem or the task is, for as long as\n   * it matters. A stripe and an icon in its colour mark the kind: an error, a\n   * warning (such as working offline), a success, or information, which may\n   * hold progress dots while work runs. The title says the same without colour.\n   *\n   *   <div class="solid-alert solid-alert-error" role="alert">\n   *     <svg class="ds-icon ds-icon-feather solid-alert-icon" aria-hidden="true">\u2026</svg>\n   *     <div class="solid-alert-body">\n   *       <p class="solid-alert-title">Contacts not saved</p>\n   *       <p class="solid-alert-text">Your pod could not be reached.</p>\n   *     </div>\n   *     <div class="solid-alert-actions">\u2026buttons\u2026</div>\n   *   </div>\n   *\n   * Announce an alert that appears or changes: role="alert" for an error that\n   * needs attention now, role="status" otherwise, on an element that exists\n   * before its content changes. */\n  .solid-alert {\n    --solid-alert-color: var(--solid-accent-text);\n    box-sizing: border-box;\n    display: flex;\n    flex-wrap: wrap;\n    align-items: flex-start;\n    gap: 0.5rem 0.75rem;\n    margin: 0;\n    padding: 0.75rem var(--solid-inset) 0.75rem 0.75rem;\n    border-inline-start: 4px solid var(--solid-alert-color);\n    background: var(--solid-chrome);\n    color: var(--solid-text);\n  }\n  .solid-alert-error { --solid-alert-color: var(--solid-error); }\n  .solid-alert-warning { --solid-alert-color: var(--solid-warning); }\n  .solid-alert-success { --solid-alert-color: var(--solid-success); }\n  .solid-alert-icon {\n    flex: none;\n    inline-size: 1.5rem;\n    block-size: 1.5rem;\n    color: var(--solid-alert-color);\n  }\n  .solid-alert-body {\n    flex: 1 1 14rem;\n    min-inline-size: 0;\n    overflow-wrap: anywhere;\n  }\n  .solid-alert-title {\n    margin: 0;\n    font-weight: var(--solid-semibold);\n  }\n  .solid-alert-text {\n    margin: 0;\n  }\n  .solid-alert-actions {\n    display: flex;\n    flex-wrap: wrap;\n    gap: 0.5rem;\n    align-self: center;\n  }\n  /* Progress dots run along the bottom of an alert about work in progress. */\n  .solid-alert > .solid-progress {\n    flex: 1 0 100%;\n  }\n  /* An alert can take focus (an error summary does) so reading continues\n   * there, but it is not a control and Tab cannot reach it: no focus outline. */\n  .solid-alert:focus {\n    outline: none;\n  }\n\n  /* An error summary: an error alert at the top of a form, listing the fields\n   * that need attention as links to them. The optional script fills it after a\n   * failed save and moves focus to it. */\n  .solid-error-summary-list {\n    margin: 0.25rem 0 0;\n    padding-inline-start: 1.25rem;\n  }\n  .solid-error-summary-list > li {\n    margin: 0.125rem 0;\n  }\n  @media (forced-colors: active) {\n    .solid-alert { border: 1px solid CanvasText; border-inline-start-width: 4px; }\n  }\n}\n', "solid-empty": "@layer component {\n  /* An empty state: what a list or view would show, and how to fill it. A short\n   * lowercase line, an explanation if it helps, and the action that fills it. */\n  .solid-empty {\n    display: grid;\n    gap: 0.5rem;\n    justify-items: start;\n    padding-block: 1.5rem;\n    color: var(--solid-muted);\n  }\n  .solid-empty-title {\n    margin: 0;\n    font-size: 1.375rem;\n    font-weight: var(--solid-light);\n    line-height: 1.25;\n  }\n  .solid-empty-text {\n    max-inline-size: 40ch;\n    margin: 0;\n  }\n  .solid-empty > .solid-button {\n    margin-block-start: 0.5rem;\n  }\n}\n", "solid-panel": "@layer component {\n  /* Flat two-tone panels: the heading on the page surface, controls on chrome. */\n  .solid-panel,\n  .solid-form-dialog {\n    box-sizing: border-box;\n    padding: 0;\n    border: 1px solid var(--solid-divider);\n    border-radius: var(--solid-radius);\n    background: var(--solid-chrome);\n    color: var(--solid-text);\n    font: inherit;\n    min-inline-size: 0;\n  }\n  .solid-panel {\n    container-type: inline-size;\n  }\n  .solid-panel-floating {\n    margin: 1rem;\n    box-shadow: var(--solid-elevation);\n  }\n  .solid-panel-docked {\n    margin: 0;\n    border-inline: 0;\n    border-block-end: 0;\n    box-shadow: none;\n  }\n  .solid-panel-header {\n    display: flex;\n    align-items: stretch;\n    gap: 0.5rem;\n    min-block-size: 3.625rem;\n    padding-inline-start: var(--solid-inset);\n    background: var(--solid-surface);\n    border-block-end: 1px solid var(--solid-divider);\n  }\n  .solid-panel-title {\n    align-self: center;\n    flex: 1;\n    min-inline-size: 0;\n    overflow-wrap: anywhere;\n    margin: 0;\n    padding-block: 0.75rem;\n    font: inherit;\n    font-size: 1.25rem;\n    font-weight: var(--solid-semibold);\n  }\n  .solid-panel-action {\n    align-self: center;\n  }\n  .solid-panel-content {\n    display: grid;\n    gap: var(--solid-gap);\n    min-inline-size: 0;\n    padding: var(--solid-inset);\n  }\n  .solid-panel-footer {\n    padding: calc(var(--solid-inset) * 0.5)\n      var(--solid-inset);\n    border-block-start: 1px solid var(--solid-divider);\n    background: var(--solid-surface);\n  }\n  .solid-close {\n    position: relative;\n    isolation: isolate;\n    display: grid;\n    place-items: center;\n    align-self: stretch;\n    flex: none;\n    min-inline-size: 3.375rem;\n    min-block-size: var(--solid-target);\n    margin: 0;\n    padding: 0.5rem 0.5625rem 0.5rem 1.25rem;\n    border: 0;\n    border-radius: 0;\n    background: transparent;\n    color: var(--solid-text);\n    font: inherit;\n    cursor: pointer;\n  }\n  /* Sizes The DS Feather icon (ds-icon ds-icon-feather) inside the close button. */\n  .solid-close-icon {\n    inline-size: 1.75rem;\n    block-size: 1.75rem;\n  }\n  /* Clip the decorative background, not the button or its focus indicator. */\n  .solid-close::before {\n    content: '';\n    position: absolute;\n    inset: 0;\n    z-index: -1;\n    background: var(--solid-close-surface);\n    clip-path: polygon(0 0, 15px 100%, 100% 100%, 100% 0);\n  }\n  .solid-close:dir(rtl)::before {\n    clip-path: polygon(0 0, 0 100%, calc(100% - 15px) 100%, 100% 0);\n  }\n  .solid-close:hover::before {\n    background: color-mix(in srgb, var(--solid-close-surface) 80%, var(--solid-text));\n  }\n  .solid-close:focus-visible {\n    outline-offset: -3px;\n  }\n  /* A dialog uses the page surface throughout, for header and body alike. It\n   * slides in decelerating and leaves accelerating, as all motion here does.\n   * The optional script plays the leaving transition (data-solid-closing) before\n   * it closes the dialog. Without it, browsers that can keep a closing dialog in\n   * the top layer (overlay) animate it in CSS; others close it at once. */\n  .solid-form-dialog {\n    background: var(--solid-surface);\n    inline-size: min(34rem, calc(100% - 2rem));\n    max-inline-size: calc(100% - 2rem);\n    max-block-size: calc(100dvh - 2rem);\n    margin: auto;\n    overflow: auto;\n    /* Scrolling past the dialog's end does not move the page behind it. */\n    overscroll-behavior: contain;\n    box-shadow: var(--solid-elevation);\n    transition-property: opacity, translate;\n    transition-duration: var(--solid-duration-exit);\n    transition-timing-function: var(--solid-ease-exit);\n  }\n  /* On a single surface, the header needs no rule between it and the body. */\n  .solid-form-dialog .solid-panel-header {\n    border-block-end: 0;\n  }\n  /* A dialog built from the app frame (solid-app): the page header with a\n   * smaller title, the close button in the corner and commands in bars at the\n   * bottom. A list dialog has a fixed height; add solid-app-fit to the frame of\n   * a short one. */\n  .solid-frame-dialog {\n    --solid-title-size: clamp(2rem, 6vw, 2.75rem);\n    --solid-app-height: min(36rem, calc(100dvh - 2rem));\n    --solid-app-max-height: calc(100dvh - 2rem);\n    overflow: hidden;\n  }\n  /* While a dialog is modal, the page behind it does not scroll, also when the\n   * wheel is used over a dialog with nothing to scroll. The scrollbar's space\n   * stays, so the page does not shift. An app (solid-app on <body>) is left\n   * alone: it scrolls in its own area, so there is no page to stop, and\n   * changing the root's overflow would turn <body> into a scroll container,\n   * which Firefox rebuilds, losing the app's scroll position for a moment. */\n  :root:has(.solid-form-dialog:modal):not(:has(> body.solid-app)) {\n    overflow: hidden;\n    scrollbar-gutter: stable;\n  }\n  .solid-form-dialog:not([open]) {\n    display: none;\n    opacity: 0;\n    translate: 0 1rem;\n  }\n  .solid-form-dialog[open] {\n    display: block;\n    transition-duration: var(--solid-duration);\n    transition-timing-function: var(--solid-ease);\n  }\n  @starting-style {\n    .solid-form-dialog[open] {\n      opacity: 0;\n      translate: 0 1rem;\n    }\n  }\n  .solid-form-dialog[data-solid-closing] {\n    opacity: 0;\n    translate: 0 1rem;\n    transition-duration: var(--solid-duration-exit);\n    transition-timing-function: var(--solid-ease-exit);\n  }\n  /* The backdrop fades with exactly the dialog's timing, so neither lingers. */\n  .solid-form-dialog::backdrop {\n    background: #0009;\n    transition-property: background-color;\n    transition-duration: var(--solid-duration-exit);\n    transition-timing-function: var(--solid-ease-exit);\n  }\n  .solid-form-dialog[open]::backdrop {\n    transition-duration: var(--solid-duration);\n    transition-timing-function: var(--solid-ease);\n  }\n  .solid-form-dialog:not([open])::backdrop,\n  .solid-form-dialog[data-solid-closing]::backdrop {\n    background: transparent;\n    transition-duration: var(--solid-duration-exit);\n    transition-timing-function: var(--solid-ease-exit);\n  }\n  /* A dialog opened from another one takes its place, like a new page: with\n   * the script, the one below leaves as if closing (data-solid-covered) and\n   * returns when the new one starts to close. The page stays dimmed once:\n   * the new dialog (data-solid-stacked) adds no backdrop of its own. */\n  .solid-form-dialog[data-solid-covered] {\n    opacity: 0;\n    translate: 0 1rem;\n    visibility: hidden;\n    transition-property: opacity, translate, visibility;\n    transition-duration: var(--solid-duration-exit);\n    transition-timing-function: var(--solid-ease-exit);\n  }\n  /* The backdrop inherits from its dialog; the covered one keeps dimming. */\n  .solid-form-dialog[data-solid-covered]::backdrop {\n    visibility: visible;\n  }\n  .solid-form-dialog[data-solid-stacked]::backdrop {\n    background: transparent;\n  }\n  /* Keep a closing dialog rendered, and in the top layer, while it fades out.\n   * Without overlay support it would leave the top layer at once and show in\n   * the page during the fade, so those browsers close it without one. */\n  @supports (overlay: auto) {\n    .solid-form-dialog {\n      transition-property: opacity, translate, display, overlay;\n      transition-behavior: allow-discrete;\n    }\n    .solid-form-dialog::backdrop {\n      transition-property: background-color, display, overlay;\n      transition-behavior: allow-discrete;\n    }\n  }\n  @starting-style {\n    .solid-form-dialog[open]::backdrop {\n      background: transparent;\n    }\n  }\n  /* On a phone, a dialog spans the top of the screen. */\n  @media (max-width: 480px) {\n    .solid-form-dialog {\n      inline-size: 100%;\n      max-inline-size: 100%;\n      max-block-size: 100dvh;\n      margin: 0 0 auto;\n      border-inline: 0;\n      border-block-start: 0;\n    }\n    /* A list dialog takes the whole screen. */\n    .solid-frame-dialog {\n      --solid-app-height: 100dvh;\n      --solid-app-max-height: 100dvh;\n    }\n  }\n}\n\n@layer component {\n  .solid-disclosure {\n    box-sizing: border-box;\n    min-block-size: var(--solid-target);\n    padding: 0.75rem var(--solid-inset);\n    background: var(--solid-surface);\n    color: var(--solid-text);\n    font-weight: var(--solid-semibold);\n    cursor: pointer;\n  }\n}\n" };
  return __toCommonJS(stdin_exports);
})();
