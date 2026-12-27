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
    createDataGrid: () => createDataGrid,
    css: () => css,
    designLanguages: () => designLanguages,
    getDesignLanguage: () => getDesignLanguage,
    getIconSet: () => getIconSet,
    init: () => init,
    notify: () => notify,
    placeFloatingBar: () => placeFloatingBar,
    removeWithUndo: () => removeWithUndo,
    setDesignLanguage: () => setDesignLanguage,
    setIconSet: () => setIconSet
  });

  // js/data-grid.mjs
  var sequence = 0;
  function createDataGrid(root, host) {
    const doc = root.ownerDocument, prefix = "solid-grid-" + ++sequence + "-";
    const node = (tag, role, cls) => {
      const el = doc.createElement(tag);
      if (role) el.setAttribute("role", role);
      if (cls) el.className = cls;
      return el;
    };
    const head = node("div", "row", "solid-grid-head");
    const body = node("div", "rowgroup", "solid-grid-body");
    root.classList.add("solid-data-grid");
    root.setAttribute("role", host.toggle ? "treegrid" : "grid");
    root.setAttribute("aria-multiselectable", "true");
    root.tabIndex = 0;
    head.setAttribute("aria-rowindex", 1);
    root.replaceChildren(head, body);
    let rows = [], cols = [], indexes = /* @__PURE__ */ new Map(), rendered = /* @__PURE__ */ new Map(), height = 46;
    let active, anchor, editor, frame;
    const pos = (p) => [indexes.get(p?.id), cols.findIndex((c) => c.key === p?.key)];
    const point = (r, c) => ({ id: rows[r].id, key: cols[c].key });
    const cellId = (r, c) => prefix + r + "-" + c;
    const editable = (r, c) => !!cols[c]?.edit && rows[r]?.expanded == null && (host.editable?.(rows[r], cols[c]) ?? true);
    function range() {
      const [r, c] = pos(active), [a, b] = pos(anchor || active);
      return { top: Math.min(r, a), left: Math.min(c, b), bottom: Math.max(r, a), right: Math.max(c, b) };
    }
    function announce() {
      const [r, c] = pos(active);
      host.select?.(rows[r], cols[c], range(), !!editor);
    }
    function drawRow(row, r) {
      const tr = node("div", "row");
      tr.style.top = r * height + "px";
      tr.setAttribute("aria-rowindex", r + 2);
      if (row.level) tr.setAttribute("aria-level", row.level);
      if (row.expanded != null) {
        tr.dataset.branch = "";
        tr.setAttribute("aria-expanded", row.expanded);
      }
      cols.forEach((col, c) => {
        const td = node("div", "gridcell");
        td.id = cellId(r, c);
        td.dataset.r = r;
        td.dataset.c = c;
        td.toggleAttribute("data-number", !!col.numeric);
        td.setAttribute("aria-readonly", !editable(r, c));
        const label = node("span");
        label.textContent = host.display(row, col);
        td.title = label.textContent;
        td.append(label);
        host.decorate?.(td, row, col);
        tr.append(td);
      });
      return tr;
    }
    function paint() {
      const first = Math.max(0, Math.floor(root.scrollTop / height) - 3);
      const end = Math.min(rows.length, first + Math.ceil(root.clientHeight / height) + 7);
      const [r, c] = pos(active), box = range();
      const wanted = /* @__PURE__ */ new Set();
      if (r != null && r < first) wanted.add(r);
      for (let i = first; i < end; i++) wanted.add(i);
      if (r != null) wanted.add(r);
      for (const [i, tr] of rendered) if (!wanted.has(i)) {
        tr.remove();
        rendered.delete(i);
      }
      let previous = null;
      for (const i of wanted) {
        let tr = rendered.get(i);
        if (!tr) {
          tr = drawRow(rows[i], i);
          rendered.set(i, tr);
          body.insertBefore(tr, previous ? previous.nextSibling : body.firstChild);
        }
        previous = tr;
        [...tr.children].forEach((td, j) => {
          td.toggleAttribute("data-active", i === r && j === c);
          td.setAttribute("aria-selected", i >= box.top && i <= box.bottom && j >= box.left && j <= box.right);
        });
      }
      if (r == null) root.removeAttribute("aria-activedescendant");
      else root.setAttribute("aria-activedescendant", cellId(r, c));
    }
    function reveal() {
      const [r, c] = pos(active);
      if (r == null || !root.clientHeight) return;
      if (r * height < root.scrollTop) root.scrollTop = r * height;
      if ((r + 2) * height > root.scrollTop + root.clientHeight) root.scrollTop = (r + 2) * height - root.clientHeight;
      paint();
      const cell = rendered.get(r).children[c], first = head.firstChild;
      const edge = root.getBoundingClientRect().left + root.clientLeft;
      const pinned = getComputedStyle(first).position === "sticky";
      const left = edge + (c && pinned ? first.offsetWidth : 0), right = edge + root.clientWidth;
      const rect = cell.getBoundingClientRect();
      if (!c && pinned) root.scrollLeft = 0;
      else if (rect.left < left) root.scrollLeft += rect.left - left;
      else if (rect.right > right) root.scrollLeft += rect.right - right;
    }
    function choose(r, c, extend = false) {
      if (!rows.length) return;
      active = point(Math.max(0, Math.min(rows.length - 1, r)), Math.max(0, Math.min(cols.length - 1, c)));
      if (!extend) anchor = active;
      root.focus({ preventScroll: true });
      reveal();
      announce();
    }
    function measure() {
      const size = head.getBoundingClientRect().height;
      if (!size) return;
      if (size !== height) {
        const offset = root.scrollTop / height;
        height = size;
        body.style.height = height * rows.length + "px";
        for (const [i, tr] of rendered) tr.style.top = i * height + "px";
        root.scrollTop = offset * height;
      }
      paint();
    }
    function update(next, columns, sort, { reset = false, focus = false, preferred } = {}) {
      if (editor) throw Error("Finish the active cell before changing the view.");
      const [old] = pos(active);
      const oldParent = rows[old]?.parent;
      rows = next;
      cols = columns;
      indexes = new Map(rows.map((row, i2) => [row.id, i2]));
      root.setAttribute("aria-rowcount", rows.length + 1);
      root.setAttribute("aria-colcount", cols.length);
      root.style.setProperty("--grid-columns", cols.map((c, i2) => i2 ? c.width + "rem" : "minmax(" + c.width + "rem,1fr)").join(" "));
      root.style.setProperty("--grid-min", cols.reduce((sum, c) => sum + c.width, 0) + "rem");
      head.replaceChildren();
      for (const col of cols) {
        const th = node("div", "columnheader"), button = node("button");
        th.toggleAttribute("data-number", !!col.numeric);
        button.type = "button";
        button.textContent = col.label;
        if (sort?.key === col.key) th.setAttribute("aria-sort", sort.direction === 1 ? "ascending" : "descending");
        if (host.sort) {
          button.title = "Sort by " + col.label;
          button.onclick = () => {
            if (!finish()) return;
            host.sort(col);
            head.children[cols.indexOf(col)]?.firstChild.focus({ preventScroll: true });
          };
          th.append(button);
        } else th.textContent = col.label;
        head.append(th);
      }
      rendered.clear();
      body.replaceChildren();
      body.style.height = height * rows.length + "px";
      if (reset) root.scrollTo(0, 0);
      const desired = preferred || (reset ? null : active);
      const i = reset ? 0 : indexes.get(desired?.id) ?? indexes.get(oldParent) ?? Math.min(old ?? 0, rows.length - 1);
      active = rows.length ? point(i, Math.max(0, cols.findIndex((c) => c.key === desired?.key))) : null;
      anchor = active;
      root.removeAttribute("aria-activedescendant");
      measure();
      if (focus) {
        root.focus({ preventScroll: true });
        reveal();
      }
      announce();
    }
    function commit(cells) {
      try {
        host.commit(cells);
        return true;
      } catch (error) {
        host.error(error.message);
        return false;
      }
    }
    function finish(cancel = false) {
      if (!editor) return true;
      const input = editor, td = input.parentNode;
      const [r, c] = pos(active);
      editor = null;
      if (!cancel && !commit([{ ...active, text: input.value }])) {
        editor = input;
        td.dataset.invalid = "";
        input.setAttribute("aria-invalid", "true");
        reveal();
        input.focus({ preventScroll: true });
        return false;
      }
      if (td.isConnected) {
        const tr = drawRow(rows[r], r);
        rendered.get(r).replaceWith(tr);
        rendered.set(r, tr);
        paint();
        if (cancel) host.error("");
        announce();
      }
      return true;
    }
    function edit(initial) {
      if (!active || editor) return;
      const [r, c] = pos(active), row = rows[r], col = cols[c];
      if (!editable(r, c)) {
        if (row.expanded != null) host.toggle(row);
        else host.explain?.(row, col);
        return;
      }
      anchor = active;
      reveal();
      const td = rendered.get(r).children[c];
      const input = node(col.choices ? "select" : "input");
      if (col.choices) for (const value of col.choices) input.add(new Option(value, value));
      else if (col.numeric) input.inputMode = "decimal";
      input.setAttribute("aria-label", col.label);
      input.value = initial != null && !col.choices ? initial : host.read(row, col);
      td.replaceChildren(input);
      editor = input;
      input.focus({ preventScroll: true });
      if (initial == null) input.select?.();
      announce();
    }
    function onClick(event) {
      const cell = event.target.closest("[role=gridcell]");
      if (!cell || editor?.contains(event.target)) return;
      const id = rows[+cell.dataset.r].id, key = cols[+cell.dataset.c].key;
      if (!finish() || !indexes.has(id)) return;
      const r = indexes.get(id), c = cols.findIndex((col) => col.key === key);
      const again = active?.id === id && active.key === key && doc.activeElement === root;
      choose(r, c, event.shiftKey);
      if (event.shiftKey) return;
      if (rows[r].expanded != null && !c) host.toggle(rows[r]);
      else if (event.detail === 2 || again) edit();
      else if (!editable(r, c)) host.explain?.(rows[r], cols[c]);
    }
    function keydown(e) {
      if (e.isComposing || !active || head.contains(e.target)) return;
      const [r, c] = pos(active), k = e.key, mod = e.ctrlKey || e.metaKey;
      if (editor) {
        if (!["Escape", "Enter", "Tab"].includes(k)) return;
        e.preventDefault();
        if (finish(k === "Escape")) {
          const [i, j] = pos(active);
          root.focus({ preventScroll: true });
          if (k === "Tab" && i != null) {
            const step = e.shiftKey ? -1 : 1;
            for (let n = i * cols.length + j + step; n >= 0 && n < rows.length * cols.length; n += step) {
              const a = Math.floor(n / cols.length), b = n % cols.length;
              if (editable(a, b)) {
                choose(a, b);
                break;
              }
            }
          }
        }
        return;
      }
      const row = rows[r];
      const page = Math.max(1, Math.floor(root.clientHeight / height) - 2);
      let next;
      if (!c && !e.shiftKey && row.expanded != null && (k === " " || k === "ArrowRight" && !row.expanded || k === "ArrowLeft" && row.expanded)) {
        e.preventDefault();
        host.toggle(row);
        return;
      }
      switch (k) {
        case "ArrowDown":
          next = [r + 1, c];
          break;
        case "ArrowUp":
          next = [r - 1, c];
          break;
        case "ArrowLeft":
          next = !c && row.parent && !e.shiftKey ? [indexes.get(row.parent), 0] : [r, c - 1];
          break;
        case "ArrowRight":
          next = [r, c + 1];
          break;
        case "PageUp":
          next = [r - page, c];
          break;
        case "PageDown":
          next = [r + page, c];
          break;
        case "Home":
          next = [mod ? 0 : r, 0];
          break;
        case "End":
          next = [mod ? rows.length - 1 : r, cols.length - 1];
          break;
        case "Escape":
          next = [r, c];
          break;
        case "F2":
        case "Enter":
          e.preventDefault();
          edit();
          return;
        default:
          if (!mod && !e.altKey && k.length === 1 && editable(r, c)) {
            e.preventDefault();
            edit(k);
          }
          return;
      }
      e.preventDefault();
      choose(...next, e.shiftKey);
    }
    function copy(e) {
      if (editor || !active || e.target !== root) return;
      const { top, left, bottom, right } = range();
      const text = rows.slice(top, bottom + 1).map((row) => cols.slice(left, right + 1).map((col) => host.read(row, col)).join("	")).join("\n");
      e.preventDefault();
      e.clipboardData.setData("text/plain", text);
    }
    function paste(e) {
      if (editor || !active || e.target !== root) return;
      e.preventDefault();
      const { top, left } = range();
      const changes = [];
      const lines = e.clipboardData.getData("text/plain").replace(/\r/g, "").replace(/\n$/, "").split("\n");
      for (const [i, line] of lines.entries()) for (const [j, text] of line.split("	").entries()) {
        if (!rows[top + i] || !cols[left + j] || !editable(top + i, left + j))
          return host.error("The paste would cross a read-only cell or the edge of the grid.");
        changes.push({ ...point(top + i, left + j), text });
      }
      commit(changes);
    }
    const events = new AbortController();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    observer.observe(head);
    function scroll() {
      if (!frame) frame = requestAnimationFrame(() => {
        frame = null;
        paint();
      });
    }
    for (const [type, fn] of Object.entries({ scroll, click: onClick, keydown, copy, paste }))
      root.addEventListener(type, fn, { signal: events.signal });
    return {
      update,
      edit,
      finish,
      get active() {
        return active;
      },
      get editing() {
        return !!editor;
      },
      go(id, key) {
        if (finish() && indexes.has(id)) choose(indexes.get(id), cols.findIndex((c) => c.key === key));
      },
      destroy() {
        observer.disconnect();
        events.abort();
        cancelAnimationFrame(frame);
      }
    };
  }

  // js/trail.mjs
  function enhanceTrail(root) {
    root.addEventListener("click", (event) => {
      const link = event.target.closest("a[data-solid-return]");
      if (!link || event.button || event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
      const step = root.ownerDocument.getElementById(link.hash.slice(1));
      if (!step || !root.contains(step)) return;
      event.preventDefault();
      for (let branch = step.parentElement; branch !== root; branch = branch.parentElement) {
        if (branch.matches("details")) branch.open = true;
      }
      step.focus({ preventScroll: true });
      step.scrollIntoView({ block: "nearest" });
    });
  }

  // js/comparison.mjs
  function enhanceComparison(root) {
    const changes = [...root.querySelectorAll(".solid-change")];
    const status = root.querySelector("[data-solid-change-status]");
    const choices = root.querySelectorAll("[data-solid-view-change]");
    if (!changes.length || !status) return;
    let current = 0;
    function select(index, reveal) {
      current = (index + changes.length) % changes.length;
      const change = changes[current];
      for (const item of changes) {
        if (item === change) item.setAttribute("aria-current", "step");
        else item.removeAttribute("aria-current");
      }
      const label = change.querySelector("h2,h3,h4,h5,h6").textContent;
      status.textContent = current + 1 + " of " + changes.length + " \xB7 " + label;
      if (reveal) change.scrollIntoView({ block: "nearest" });
    }
    function show(view) {
      root.dataset.solidComparison = view;
      for (const button of choices) {
        button.setAttribute("aria-pressed", String(button.dataset.solidViewChange === view));
      }
    }
    for (const button of choices) {
      button.addEventListener("click", () => {
        show(button.dataset.solidViewChange);
        changes[current].scrollIntoView({ block: "nearest" });
      });
    }
    for (const button of root.querySelectorAll("[data-solid-change-step]")) {
      button.addEventListener("click", () => {
        select(current + Number(button.dataset.solidChangeStep), true);
      });
    }
    for (const [index, item] of changes.entries()) {
      item.addEventListener("focusin", () => select(index, false));
      item.addEventListener("click", () => {
        if (current !== index) select(index, false);
      });
    }
    show(root.dataset.solidComparison || "both");
    select(0, false);
    root.querySelector("[data-solid-review-controls]").hidden = false;
  }

  // js/divider.mjs
  function enhanceDivider(panel, layout, limit) {
    const handle = panel.querySelector(":scope > .solid-side-handle");
    if (!handle) return;
    const height = handle.getAttribute("aria-orientation") === "horizontal";
    const axis = height ? "height" : "width";
    const coordinate = height ? "clientY" : "clientX";
    const size = () => Math.round(panel.getBoundingClientRect()[axis]);
    const start = () => panel.classList.contains("solid-side-start");
    const direction = () => {
      if (height) return -1;
      const rtl = getComputedStyle(layout).direction === "rtl";
      return start() !== rtl ? 1 : -1;
    };
    const initial = panel.style.getPropertyValue("--solid-side-size");
    const controls = panel.querySelectorAll("[data-solid-size]");
    function bounds() {
      const min = Number(panel.dataset.solidSideMin) || (height ? 80 : 160);
      const available = height ? layout.clientHeight : layout.clientWidth;
      const max = Number(panel.dataset.solidSideMax) || Math.round(available * 0.6);
      return { min, max: Math.max(min, Math.min(max, limit?.() ?? Infinity)) };
    }
    function describe() {
      if (!handle.getClientRects().length) return;
      const { min, max } = bounds();
      const value = size();
      handle.setAttribute("aria-valuemin", String(min));
      handle.setAttribute("aria-valuemax", String(max));
      handle.setAttribute("aria-valuenow", String(value));
      handle.setAttribute("aria-valuetext", value + " px");
      for (const button of controls) {
        const action = button.dataset.solidSize;
        button.setAttribute("aria-disabled", String(
          action === "smaller" && value <= min || action === "larger" && value >= max
        ));
      }
    }
    function resize(value) {
      const { min, max } = bounds();
      const clamped = Math.round(Math.min(max, Math.max(min, value)));
      panel.style.setProperty("--solid-side-size", clamped + "px");
      describe();
      panel.dispatchEvent(new CustomEvent("solid-side-resize", {
        bubbles: true,
        detail: { [axis]: size() }
      }));
    }
    for (const button of controls) {
      button.addEventListener("click", () => {
        if (button.getAttribute("aria-disabled") === "true") return;
        const action = button.dataset.solidSize;
        if (action === "restore") {
          panel.style.setProperty("--solid-side-size", initial);
          resize(size());
        } else {
          resize(size() + (action === "larger" ? 16 : -16));
        }
      });
    }
    let drag;
    handle.addEventListener("pointerdown", (event) => {
      if (!event.isPrimary || event.button !== 0) return;
      event.preventDefault();
      drag = { position: event[coordinate], size: size(), id: event.pointerId };
      handle.setPointerCapture(event.pointerId);
      handle.setAttribute("data-solid-dragging", "");
      handle.focus({ preventScroll: true });
    });
    handle.addEventListener("pointermove", (event) => {
      if (drag?.id === event.pointerId) {
        resize(drag.size + (event[coordinate] - drag.position) * direction());
      }
    });
    handle.addEventListener("lostpointercapture", () => {
      drag = null;
      handle.removeAttribute("data-solid-dragging");
    });
    handle.addEventListener("keydown", (event) => {
      const step = (event.shiftKey ? 64 : 16) * direction();
      const { min, max } = bounds();
      const next = {
        [height ? "ArrowDown" : "ArrowRight"]: size() + step,
        [height ? "ArrowUp" : "ArrowLeft"]: size() - step,
        Home: min,
        End: max
      }[event.key];
      if (next === void 0) return;
      event.preventDefault();
      resize(next);
    });
    const observer = new ResizeObserver(describe);
    observer.observe(panel);
    observer.observe(layout);
    describe();
    return describe;
  }

  // js/workspace.mjs
  function enhanceWorkspace(layout) {
    const doc = layout.ownerDocument;
    const main = layout.querySelector(":scope > .solid-sides-main");
    if (!main) return;
    const panels = [...layout.querySelectorAll(":scope > .solid-side")];
    const toggles = (panel) => [...doc.querySelectorAll(
      '[data-solid-side-toggle][aria-controls~="' + CSS.escape(panel.id) + '"]'
    )];
    const wanted = new Set(panels.filter((panel) => !panel.hidden));
    const refresh = /* @__PURE__ */ new Map();
    const focus = /* @__PURE__ */ new Map();
    const rem = () => parseFloat(getComputedStyle(doc.documentElement).fontSize);
    const narrow = () => layout.clientWidth <= 40 * rem();
    const spare = () => layout.clientWidth - (Number(layout.dataset.solidWorkspace) || 24) * rem();
    let overlay = null;
    layout.setAttribute("data-solid-ready", "");
    function arrange() {
      if (!layout.clientWidth) return;
      if (!narrow()) overlay = null;
      const visible = /* @__PURE__ */ new Set();
      if (overlay) visible.add(overlay);
      if (!narrow()) {
        let remaining = spare();
        for (const panel of [...wanted].reverse()) {
          const width = parseFloat(getComputedStyle(panel).inlineSize);
          const minimum = Number(panel.dataset.solidSideMin) || 160;
          if (width <= remaining || !visible.size) {
            visible.add(panel);
            const available = Math.max(minimum, remaining);
            panel.style.setProperty("--solid-side-limit", available + "px");
            remaining -= Math.min(width, available);
          }
        }
      }
      main.inert = Boolean(overlay);
      for (const panel of panels) {
        const open = visible.has(panel);
        for (const toggle of toggles(panel)) {
          toggle.setAttribute("aria-expanded", String(open));
        }
        if (!panel.hidden && !open) {
          if (panel.contains(doc.activeElement)) toggles(panel)[0]?.focus();
        }
        if (panel.hidden === open) {
          panel.hidden = !open;
          panel.dispatchEvent(new CustomEvent("solid-side-toggle", {
            bubbles: true,
            detail: { open, folded: !open && wanted.has(panel) }
          }));
        }
      }
      for (const panel of visible) {
        const other = panels.find((item) => item !== panel && visible.has(item));
        const limit = Math.max(160, spare() - (other?.offsetWidth || 0));
        panel.style.setProperty("--solid-side-limit", limit + "px");
      }
      for (const describe of refresh.values()) describe?.();
    }
    function close(panel) {
      wanted.delete(panel);
      if (overlay === panel) overlay = null;
      arrange();
      toggles(panel)[0]?.focus();
    }
    for (const panel of panels) {
      panel.addEventListener("focusin", (event) => {
        focus.set(panel, event.target);
      });
      for (const button of toggles(panel)) {
        button.addEventListener("click", () => {
          if (!panel.hidden) {
            close(panel);
            return;
          }
          wanted.delete(panel);
          wanted.add(panel);
          if (narrow()) overlay = panel;
          arrange();
          if (overlay) {
            const last = focus.get(panel);
            const target = last?.getClientRects().length ? last : panel.querySelector("[data-solid-side-close]");
            target?.focus();
          }
        });
      }
      panel.addEventListener("click", (event) => {
        if (event.target.closest("[data-solid-side-close]")) close(panel);
        const link = event.target.closest('a[href^="#"]');
        const target = link && doc.getElementById(link.hash.slice(1));
        if (target && main.contains(target)) {
          event.preventDefault();
          if (overlay) {
            overlay = null;
            arrange();
          }
          target.focus({ preventScroll: true });
          target.scrollIntoView({ block: "nearest" });
        }
      });
      panel.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && overlay === panel) {
          event.preventDefault();
          close(panel);
        }
      });
      refresh.set(panel, enhanceDivider(panel, layout, () => {
        const other = panels.find((item) => item !== panel && !item.hidden);
        return spare() - (other?.offsetWidth || 0);
      }));
    }
    layout.addEventListener("click", (event) => {
      if (event.target === layout && overlay) close(overlay);
    });
    for (const pane of main.querySelectorAll(":scope > .solid-bottom-pane")) {
      enhanceDivider(pane, main);
    }
    layout.addEventListener("solid-side-resize", arrange);
    new ResizeObserver(arrange).observe(layout);
    arrange();
  }

  // js/context-tools.mjs
  function enhanceCommandRow(row) {
    const box = row.querySelector(".solid-command-track");
    const previous = row.querySelector("[data-solid-previous]");
    const next = row.querySelector("[data-solid-next]");
    if (!box || !previous || !next) return;
    const direction = () => getComputedStyle(box).direction === "rtl" ? -1 : 1;
    function refresh() {
      if (!row.clientWidth) return;
      const available = box.clientWidth + previous.offsetWidth + next.offsetWidth;
      const fits = box.scrollWidth <= available;
      previous.hidden = next.hidden = fits;
      const end = box.scrollWidth - box.clientWidth;
      const left = box.scrollLeft * direction();
      previous.setAttribute("aria-disabled", String(left < 1));
      next.setAttribute("aria-disabled", String(left >= end - 1));
    }
    for (const button of [previous, next]) {
      button.addEventListener("click", () => {
        const step = Math.max(32, box.clientWidth * 0.75);
        box.scrollBy({ left: (button === next ? step : -step) * direction() });
      });
    }
    box.addEventListener("scroll", refresh, { passive: true });
    const observer = new ResizeObserver(refresh);
    observer.observe(row);
    observer.observe(box);
    for (const item of box.children) observer.observe(item);
    let drag;
    box.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" && event.button === 0 && box.scrollWidth > box.clientWidth) {
        drag = { id: event.pointerId, x: event.clientX, start: box.scrollLeft };
        event.target.setPointerCapture(event.pointerId);
      }
    });
    box.addEventListener("pointermove", (event) => {
      if (drag?.id !== event.pointerId || !(event.buttons & 1)) return;
      const distance = drag.x - event.clientX;
      if (Math.abs(distance) >= 5) {
        box.setPointerCapture(event.pointerId);
        drag.moved = true;
      }
      if (drag.moved) box.scrollLeft = drag.start + distance;
    });
    const stop = () => {
      drag = null;
    };
    box.addEventListener("pointerup", stop);
    box.addEventListener("pointercancel", stop);
  }
  function enhanceContextTools(editor, bar, selectionPlace, place) {
    const doc = editor.ownerDocument;
    const win = doc.defaultView;
    const viewport = win.visualViewport;
    const pane = editor.closest(".solid-edit-pane");
    const frame = pane.closest(".solid-editor-frame");
    const dock = bar.querySelector("[data-solid-dock]");
    if (!pane || !dock) return;
    const toggles = [...bar.querySelectorAll("[data-solid-group-toggle]")];
    const group = (toggle) => bar.querySelector("#" + CSS.escape(toggle.getAttribute("aria-controls")));
    const main = bar.querySelector(".solid-tool-main");
    const floating = () => bar.matches(":popover-open");
    let pinned = false;
    let requested = false;
    let trigger = null;
    let timer;
    let selecting = false;
    let dismissed = false;
    let saved;
    function buttons(row) {
      return [...row.querySelectorAll("button:enabled")].filter((b) => b.getClientRects().length);
    }
    function focusCommand(button) {
      if (!button) return;
      for (const b of bar.querySelectorAll("button")) b.tabIndex = b === button ? 0 : -1;
      button.focus({ preventScroll: true });
      const track = button.closest(".solid-command-track");
      if (!track) return;
      const item = button.getBoundingClientRect();
      const box = track.getBoundingClientRect();
      if (item.left < box.left) track.scrollLeft += item.left - box.left;
      if (item.right > box.right) track.scrollLeft += item.right - box.right;
    }
    function commands(row) {
      return buttons(row).filter((button) => !button.matches("[data-solid-previous],[data-solid-next]"));
    }
    function expand(toggle) {
      trigger = toggle;
      for (const b of toggles) {
        b.setAttribute("aria-expanded", String(b === toggle));
        group(b).hidden = b !== toggle;
      }
    }
    function closeGroup() {
      const previous = trigger;
      expand(null);
      if (previous) focusCommand(previous);
    }
    function hide() {
      requested = false;
      saved = null;
      if (floating()) bar.hidePopover();
      pane.removeAttribute("data-solid-room");
      bar.removeAttribute("data-solid-inline");
      bar.setAttribute("popover", "manual");
      expand(null);
      resetTabStop();
    }
    function resetTabStop() {
      for (const b of bar.querySelectorAll("button")) b.tabIndex = -1;
      main.querySelector("button:enabled").tabIndex = 0;
    }
    function inline(value) {
      if (value === bar.hasAttribute("data-solid-inline")) return;
      const focus = bar.contains(doc.activeElement) && doc.activeElement;
      if (floating()) bar.hidePopover();
      bar.toggleAttribute("data-solid-inline", value);
      if (value) {
        bar.removeAttribute("popover");
        bar.style.removeProperty("left");
        bar.style.removeProperty("top");
      } else {
        bar.setAttribute("popover", "manual");
      }
      if (focus && value) focusCommand(focus);
    }
    function update(reveal = false) {
      if (!editor.isConnected || dismissed || selecting) return;
      if (!editor.getClientRects().length) {
        hide();
        return;
      }
      const active = doc.activeElement;
      const inside = bar.contains(active);
      const selection = selectionPlace(requested);
      if (!inside && !editor.contains(active)) {
        hide();
        return;
      }
      if (!selection) {
        if (requested) return;
        if (inside) editor.focus({ preventScroll: true });
        hide();
        return;
      }
      saved = doc.getSelection().getRangeAt(0).cloneRange();
      if (pinned) {
        inline(true);
        pane.setAttribute("data-solid-room", "");
        if (frame && reveal) {
          const bounds = pane.getBoundingClientRect();
          const extra = selection.rect.bottom + main.offsetHeight + 8 - bounds.bottom;
          const available = selection.rect.top - bounds.top - 6;
          if (extra > 0 && available > 0) pane.scrollTop += Math.min(extra, available);
        }
      } else {
        const top = viewport?.offsetTop ?? 0;
        const bottom = top + (viewport?.height ?? win.innerHeight);
        pane.setAttribute("data-solid-room", "");
        const bounds = (frame || pane).getBoundingClientRect();
        let anchor = selection;
        const rowHeight = main.offsetHeight || 3.75 * parseFloat(getComputedStyle(doc.documentElement).fontSize);
        const space = rowHeight * 2 + 28;
        if (reveal && !selecting) {
          const extra = anchor.rect.bottom + space - Math.min(bounds.bottom, bottom);
          const available = anchor.rect.top - Math.max(bounds.top, top) - 6;
          if (extra > 0 && available > 0) {
            pane.scrollTop += Math.min(extra, available);
            anchor = selectionPlace(requested) || anchor;
          }
        }
        if (anchor.rect.bottom < Math.max(bounds.top, top) || anchor.rect.top > Math.min(bounds.bottom, bottom)) {
          if (inside) editor.focus({ preventScroll: true });
          hide();
          return;
        }
        inline(anchor.rect.bottom + space > bottom);
        if (!bar.hasAttribute("data-solid-inline")) {
          if (!floating()) bar.showPopover();
          place(bar, anchor.rect, { ...anchor, belowOnly: true });
          const width = viewport?.width ?? win.innerWidth;
          const right = (viewport?.offsetLeft ?? 0) + width - 8;
          const room = right - main.getBoundingClientRect().left;
          bar.style.setProperty("--solid-tool-right", room + "px");
          bar.style.setProperty("--solid-tool-available", width - 16 + "px");
          if (inside && doc.activeElement !== active) focusCommand(active);
        }
      }
      bar.dispatchEvent(new CustomEvent("solid-selection", { bubbles: true }));
    }
    function settle() {
      win.clearTimeout(timer);
      timer = win.setTimeout(() => update(true), 170);
    }
    editor.addEventListener("pointerdown", () => {
      dismissed = false;
      selecting = true;
    });
    editor.addEventListener("keydown", (event) => {
      if (event.ctrlKey && !event.altKey && !event.metaKey && !event.isComposing && (event.code === "Space" || event.key === " ")) {
        event.preventDefault();
        dismissed = false;
        requested = true;
        update(true);
        focusCommand(buttons(main)[0]);
        return;
      }
      if (event.key === "Tab" && !event.shiftKey && !dismissed && selectionPlace()) {
        update(true);
      }
      if (event.key === "Escape" && (floating() || bar.hasAttribute("data-solid-inline"))) {
        event.preventDefault();
        dismissed = true;
        hide();
      } else if (event.key !== "Tab") {
        dismissed = false;
      }
    });
    function release() {
      if (!selecting) return;
      selecting = false;
      settle();
    }
    doc.addEventListener("pointerup", release);
    doc.addEventListener("pointercancel", release);
    doc.addEventListener("selectionchange", () => {
      if (dismissed || selecting) return;
      if (editor.contains(doc.activeElement) || bar.contains(doc.activeElement)) {
        if (!requested && !selectionPlace()) update();
        else settle();
      } else if (floating() || bar.hasAttribute("data-solid-inline")) {
        hide();
      }
    });
    function reposition() {
      if (!pinned && !selecting && (floating() || bar.hasAttribute("data-solid-inline"))) update();
    }
    new ResizeObserver(reposition).observe(pane);
    win.addEventListener("resize", reposition);
    win.addEventListener("scroll", reposition, { capture: true, passive: true });
    viewport?.addEventListener("resize", reposition);
    viewport?.addEventListener("scroll", reposition);
    doc.addEventListener("focusin", (event) => {
      if (bar.contains(event.target) || editor.contains(event.target)) return;
      dismissed = false;
      expand(null);
      resetTabStop();
      hide();
    });
    function returnToText() {
      editor.focus({ preventScroll: true });
      if (saved && editor.contains(saved.commonAncestorContainer)) {
        const selection = doc.getSelection();
        selection.removeAllRanges();
        selection.addRange(saved);
      }
    }
    bar.addEventListener("mousedown", (event) => {
      if (event.target.closest("button")) event.preventDefault();
    });
    bar.addEventListener("click", (event) => {
      const button = event.target.closest("button");
      if (button === dock) {
        pinned = !pinned;
        const dockLabel = dock.querySelector("[data-solid-dock-label]");
        const floatLabel = dock.querySelector("[data-solid-float-label]");
        if (dockLabel && floatLabel) {
          dockLabel.hidden = pinned;
          floatLabel.hidden = !pinned;
        } else {
          dock.textContent = pinned ? "Float" : "Dock";
        }
        expand(null);
        returnToText();
        update(true);
        if (bar.getClientRects().length) focusCommand(buttons(main)[0]);
      } else if (toggles.includes(button)) {
        if (bar.contains(doc.activeElement)) focusCommand(button);
        expand(trigger === button ? null : button);
        if (!bar.contains(doc.activeElement)) resetTabStop();
        if (trigger && event.detail === 0) focusCommand(commands(group(button))[0]);
      }
    });
    bar.addEventListener("click", (event) => {
      if (event.target.closest("[data-solid-apply]")) {
        returnToText();
        resetTabStop();
      }
    }, true);
    bar.addEventListener("keydown", (event) => {
      const key = event.key;
      const target = event.target;
      const above = bar.hasAttribute("data-solid-inline");
      const row = target.closest(".solid-tool-group") || main;
      if (key === "Escape") {
        if (trigger) closeGroup();
        else {
          dismissed = true;
          returnToText();
          hide();
        }
      } else if (toggles.includes(target) && key === (above ? "ArrowUp" : "ArrowDown")) {
        expand(target);
        focusCommand(commands(group(target))[0]);
      } else if (row !== main && key === (above ? "ArrowDown" : "ArrowUp")) {
        closeGroup();
      } else if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(key)) {
        const items = buttons(row);
        const forward = key === "ArrowRight" !== (getComputedStyle(row).direction === "rtl");
        const index = items.indexOf(target) + (forward ? 1 : -1);
        const next = key === "Home" ? 0 : key === "End" ? items.length - 1 : index;
        focusCommand(items[(next + items.length) % items.length]);
      } else return;
      event.preventDefault();
    });
    resetTabStop();
  }

  // js/lighting.mjs
  var installed = /* @__PURE__ */ new WeakSet();
  function enhanceLighting(doc) {
    if (installed.has(doc)) return;
    installed.add(doc);
    let frame = 0, target, x = 0, y = 0;
    doc.addEventListener("pointermove", (event) => {
      if (doc.documentElement.dataset.solidDesign !== "tokamak" || event.pointerType === "touch") return;
      target = event.target.closest?.(".solid-button,.solid-command,.solid-menu-item,.solid-pivot-header,.solid-row,.solid-glaze");
      if (!target) return;
      x = event.clientX;
      y = event.clientY;
      if (!frame) frame = doc.defaultView.requestAnimationFrame(() => {
        frame = 0;
        if (!target?.isConnected) return;
        const rect = target.getBoundingClientRect();
        target.style.setProperty("--solid-x", x - rect.left + "px");
        target.style.setProperty("--solid-y", y - rect.top + "px");
      });
    }, { passive: true });
    doc.addEventListener("toggle", (event) => {
      const menu = event.target;
      if (doc.documentElement.dataset.solidDesign !== "tokamak" || event.newState !== "open" || !menu.matches(".solid-menu")) return;
      const rect = menu.getBoundingClientRect();
      menu.style.setProperty("--veil-x", rect.x + rect.width / 2 + "px");
      menu.style.setProperty("--veil-y", rect.y + rect.height / 2 + "px");
    }, true);
  }

  // js/app.mjs
  function enhanceCorner(corner) {
    const app = corner.parentElement;
    const win = corner.ownerDocument.defaultView;
    const measure = () => {
      app.style.setProperty("--solid-corner-inline-size", `${corner.offsetWidth}px`);
    };
    new win.ResizeObserver(measure).observe(corner);
    measure();
  }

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
    let previousQuery = "";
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
      if (query !== previousQuery) {
        previousQuery = query;
        list.querySelector(".solid-semantic-zoom")?.dispatchEvent(new Event("solid-zoom-reset"));
      }
      const empty = list.querySelector("[data-solid-empty]");
      if (empty) empty.hidden = !query || count > 0 || inCollections === 0;
      const noneShown = list.querySelector("[data-solid-none-shown]");
      const nothingShown = Boolean(noneShown) && Boolean(shown) && shown.size === 0;
      if (noneShown) noneShown.hidden = !nothingShown;
      const none = list.querySelector("[data-solid-none]");
      if (none) none.hidden = inCollections > 0 || nothingShown;
      const feedback = field?.querySelector("[data-solid-results]") || list.querySelector("[data-solid-results]");
      if (feedback) feedback.textContent = query ? `${count} ${count === 1 ? "match" : "matches"}` : "";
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
      if (event.target.matches?.(`input[data-solid-collection]${controls}`)) {
        filter();
        list.querySelector(".solid-semantic-zoom")?.dispatchEvent(new Event("solid-zoom-reset"));
      }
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

  // js/semantic-zoom.mjs
  function enhanceSemanticZoom(root) {
    const doc = root.ownerDocument;
    const list = root.querySelector(":scope > .solid-zoom-list");
    if (!list) return;
    const app = root.matches(".solid-zoom-page") && root.closest(".solid-app-scroll");
    const box = app || list;
    let groups = [], parents = [], paged, max;
    const keys = root.dataset.zoomKeys?.trim().split(/\s+/);
    const title = (group) => group.firstElementChild.textContent.trim();
    const key = (group) => group.dataset.zoomKey;
    const parent = (group) => group.dataset.zoomParent || "";
    const count = (group) => [...group.querySelectorAll(":scope > ul > li:not([hidden])")].reduce((n, row) => n + Number(row.dataset.zoomCount || 1), 0);
    const make = (tag, cls, label) => {
      const node = doc.createElement(tag);
      node.className = cls;
      if (label) node.textContent = label;
      return node;
    };
    function button(cls, label, action) {
      const node = make("button", cls, label);
      node.type = "button";
      node.addEventListener("click", action);
      return node;
    }
    function arrow(direction, label, action) {
      const b = button("solid-zoom-arrow " + direction, "", action);
      b.title = label;
      b.setAttribute("aria-label", label);
      return b;
    }
    let current, page, groupOffset, years = false;
    const history = [];
    const toolbar = make("div", "solid-zoom-bar");
    const toggle = button("solid-zoom-open", "", () => panel.hidden ? open() : close());
    const back = button("solid-zoom-back", "Back", () => {
      const saved = history.pop();
      if (!saved) return;
      const delta = saved.anchor.getBoundingClientRect().top - list.getBoundingClientRect().top;
      box.scrollTo({ top: saved.start ?? origin() + delta - saved.offset, behavior: "instant" });
      update();
      if (!history.length) toggle.focus({ preventScroll: true });
    });
    const panel = make("nav", "solid-zoom-panel");
    panel.setAttribute("aria-label", root.dataset.zoomLabel || "Jump to group");
    panel.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    toolbar.append(toggle, back);
    root.prepend(toolbar);
    (app ? toolbar : root).append(panel);
    root.classList.add("solid-zoom-ready");
    function origin() {
      if (!app) return 0;
      return list.getBoundingClientRect().top - app.getBoundingClientRect().top + app.scrollTop - parseFloat(doc.defaultView.getComputedStyle(toolbar).top) - toolbar.offsetHeight;
    }
    function refresh() {
      groups = [...list.querySelectorAll(":scope > section[data-zoom-key]:not([hidden])")];
      root.hidden = !groups.length;
      if (!groups.length) history.length = 0;
      if (!panel.hidden && (!groups.length || !groups.includes(current))) close(false);
      for (let i = history.length - 1; i >= 0; i--) {
        const { anchor, group } = history[i];
        if (!groups.includes(group) || !list.contains(anchor) || anchor.closest("[hidden]")) history.splice(i, 1);
      }
      update();
    }
    function update() {
      if (!groups.length || !list.clientHeight) return;
      const position = box.scrollTop - origin();
      current = groups.findLast((g) => g.offsetTop <= position + 1) || groups[0];
      groupOffset = position - current.offsetTop;
      const label = title(current);
      if (toggle.textContent !== label) {
        toggle.textContent = label;
        toggle.setAttribute("aria-label", label + " \xB7 " + panel.getAttribute("aria-label"));
      }
      const last = history.at(-1);
      back.disabled = !last || !panel.hidden;
      back.title = last ? "Back to " + title(last.group) : "Back to previous position";
      back.setAttribute("aria-label", back.title);
    }
    function jump(group) {
      if (Math.abs(box.scrollTop - origin() - group.offsetTop) > 1) {
        const top = box.getBoundingClientRect().top;
        const edge = app ? toolbar.getBoundingClientRect().bottom : top;
        const anchor = [...current.querySelectorAll("li:not([hidden]),p")].find((el) => el.getBoundingClientRect().bottom > edge) || current;
        history.push({
          group: current,
          anchor,
          offset: anchor.getBoundingClientRect().top - edge,
          start: app && groupOffset < -1 ? box.scrollTop : null
        });
        root.dispatchEvent(new CustomEvent("solid-zoom-jump", { bubbles: true, detail: { group } }));
        box.scrollTo({ top: origin() + group.offsetTop, behavior: "instant" });
        update();
      }
      close();
    }
    function close(focus = true) {
      doc.removeEventListener("pointerdown", outside, true);
      panel.hidden = true;
      list.inert = false;
      back.disabled = !history.length;
      toggle.setAttribute("aria-expanded", "false");
      if (focus) toggle.focus({ preventScroll: true });
    }
    function open() {
      refresh();
      if (!groups.length) return;
      if (!app) root.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
      parents = [...new Set(groups.map(parent).filter(Boolean))];
      paged = keys && parents.length > 0;
      max = paged ? Math.max(...groups.filter(parent).map(count)) : 0;
      page = parent(current) || parents[0] || "";
      years = false;
      doc.addEventListener("pointerdown", outside, true);
      panel.hidden = false;
      list.inert = true;
      back.disabled = true;
      toggle.setAttribute("aria-expanded", "true");
      draw();
    }
    function draw() {
      panel.replaceChildren();
      const top = make("div", "solid-zoom-heading");
      const choices = make("div", keys ? "solid-zoom-grid" : "solid-zoom-outline");
      panel.append(top, choices);
      if (paged && parents.length > 1 && !years) {
        const move = (step) => {
          page = parents[parents.indexOf(page) + step];
          draw();
        };
        const prev = arrow("previous", "Previous year", () => move(1));
        const next = arrow("next", "Next year", () => move(-1));
        prev.disabled = page === parents.at(-1);
        next.disabled = page === parents[0];
        const pick = button("solid-zoom-year", page, () => {
          years = true;
          draw();
        });
        pick.setAttribute("aria-label", page + " \xB7 Choose year");
        top.append(prev, pick, next);
      } else {
        top.textContent = years ? "Choose year" : page || panel.getAttribute("aria-label");
      }
      function option(label, group, action, selected) {
        const b = button("solid-zoom-choice", label, action);
        choices.append(b);
        b.disabled = !group;
        if (selected) b.setAttribute("aria-current", "location");
        return b;
      }
      if (years) {
        for (const year of parents) {
          option(year, true, () => {
            page = year;
            years = false;
            draw();
          }, year === page);
        }
      } else if (keys) {
        const byKey = new Map(groups.filter((g) => parent(g) === page).map((g) => [key(g), g]));
        for (const name of keys) {
          const group = byKey.get(name);
          const b = option(name, group, () => jump(group), group === current);
          if (group && max) {
            const n = count(group);
            b.dataset.amount = n;
            b.style.setProperty("--solid-zoom-amount", 100 * n / max + "%");
            b.setAttribute("aria-label", title(group) + ", " + n + (n === 1 ? " item" : " items"));
          }
        }
        for (const group of groups.filter((g) => !parent(g) && !keys.includes(key(g)))) {
          option(title(group), group, () => jump(group), group === current).classList.add("solid-zoom-extra");
        }
      } else {
        let last = "";
        for (const group of groups) {
          if (parent(group) !== last) {
            last = parent(group);
            choices.append(make("p", "solid-zoom-part", last));
          }
          option(title(group), group, () => jump(group), group === current);
        }
      }
      panel.scrollTop = 0;
      const start = choices.querySelector("[aria-current]") || choices.querySelector("button:enabled");
      start?.focus({ preventScroll: true });
      if (start && start.offsetTop + start.offsetHeight > panel.clientHeight)
        panel.scrollTop = start.offsetTop - panel.clientHeight / 2;
    }
    root.addEventListener("keydown", (e) => {
      if (panel.hidden) return;
      if (e.key === "Escape") {
        e.preventDefault();
        if (years) {
          years = false;
          draw();
        } else close();
        return;
      }
      const choices = [...panel.querySelectorAll(".solid-zoom-choice:enabled")];
      const i = choices.indexOf(e.target);
      if (i < 0) return;
      let step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1 }[e.key];
      if (!step && !["Home", "End"].includes(e.key)) return;
      e.preventDefault();
      let dest;
      if (e.key === "Home") dest = choices[0];
      else if (e.key === "End") dest = choices.at(-1);
      else if (keys && ["ArrowDown", "ArrowUp"].includes(e.key)) {
        const position = (b) => Math.abs(b.offsetLeft - e.target.offsetLeft);
        const rows = choices.filter((b) => (b.offsetTop - e.target.offsetTop) * step > 0);
        dest = rows.sort((a, b) => step * (a.offsetTop - b.offsetTop) || position(a) - position(b))[0];
      } else dest = choices[i + step];
      dest?.focus();
    });
    root.addEventListener("focusout", (e) => {
      if (e.relatedTarget && !root.contains(e.relatedTarget) && !panel.hidden) close(false);
    });
    const outside = (e) => {
      if (!toolbar.contains(e.target) && !panel.contains(e.target)) close(false);
    };
    doc.addEventListener("solid-design-change", () => {
      if (!current || !list.clientHeight) return;
      if (groupOffset >= -1) {
        box.scrollTo({ top: origin() + current.offsetTop + Math.min(groupOffset, current.offsetHeight - 1), behavior: "instant" });
      }
      update();
    });
    root.addEventListener("solid-zoom-reset", () => {
      if (!panel.hidden) close(false);
      history.length = 0;
      box.scrollTo({ top: 0, behavior: "instant" });
      refresh();
    });
    if (app) {
      new ResizeObserver(() => {
        if (toolbar.offsetHeight) root.style.setProperty("--solid-zoom-bar-height", toolbar.offsetHeight + "px");
      }).observe(toolbar);
    }
    box.addEventListener("scroll", update, { passive: true });
    new MutationObserver(refresh).observe(list, {
      attributes: true,
      attributeFilter: ["hidden", "data-zoom-key", "data-zoom-parent"],
      childList: true,
      subtree: true
    });
    new ResizeObserver(() => {
      if (!list.clientHeight && !panel.hidden) close(false);
      update();
    }).observe(list);
    refresh();
  }

  // js/list-detail.mjs
  function enhanceListDetail(layout) {
    const doc = layout.ownerDocument;
    const win = doc.defaultView;
    const master = layout.querySelector(".solid-master");
    const local = layout.hasAttribute("data-solid-list-local");
    const details = () => [...layout.querySelectorAll(":scope > .solid-detail")];
    const detailOf = (element) => {
      const detail = element?.closest(".solid-detail");
      return detail?.parentElement === layout ? detail : null;
    };
    let currentId = details().find((detail) => detail.hasAttribute("data-solid-current"))?.id || "";
    function applySelection(anchor, { previous = null, focusDetail = true } = {}) {
      const target = detailOf(anchor);
      if (local) {
        for (const detail of details()) {
          if (detail === target) detail.setAttribute("data-solid-current", "");
          else detail.removeAttribute("data-solid-current");
        }
        currentId = target ? target.id : "";
      }
      const links = master?.querySelectorAll(".solid-row[href]") || [];
      for (const link of links) {
        const linkId = decodeURIComponent(link.hash.slice(1));
        if (target && anchor && linkId === anchor.id) {
          link.setAttribute("aria-current", "true");
          const group = link.closest("details:not([open])");
          if (group) group.open = true;
        } else {
          link.removeAttribute("aria-current");
        }
      }
      if (target && anchor !== target) {
        const margin = parseFloat(getComputedStyle(anchor).scrollMarginBlockStart) || 0;
        let box = anchor.parentElement;
        while (box !== target && !(/auto|scroll/.test(getComputedStyle(box).overflowY) && box.scrollHeight > box.clientHeight)) box = box.parentElement;
        box.scrollTop += anchor.getBoundingClientRect().top - box.getBoundingClientRect().top - margin;
        if (focusDetail) (anchor.matches("[tabindex], a[href], button, input, select, textarea") ? anchor : target).focus({ preventScroll: true });
      } else if (target) {
        if (focusDetail) target.focus({ preventScroll: true });
      } else if (previous) {
        const destination = local ? null : doc.querySelector(":target");
        if (!destination || master.contains(destination)) {
          previous.focus({ preventScroll: true });
          scrollIntoViewInline(master);
        }
      }
      layout.dispatchEvent(new CustomEvent("solid-detail-change", {
        bubbles: true,
        detail: { id: target ? target.id : "", target }
      }));
    }
    function select(event) {
      if (local) {
        const initial = currentId ? doc.getElementById(currentId) : null;
        applySelection(initial, { focusDetail: false });
        return;
      }
      if (event && event.newURL !== win.location.href) return;
      const anchor = doc.getElementById(decodeURIComponent(win.location.hash.slice(1)));
      const links = master?.querySelectorAll(".solid-row[href]") || [];
      let previous = null;
      for (const link of links) if (link.href === event?.oldURL) previous = link;
      applySelection(anchor, { previous, focusDetail: Boolean(event) || Boolean(anchor) });
      const detail = detailOf(anchor);
      if (event && detail) scrollIntoViewInline(detail);
    }
    master?.addEventListener("click", (event) => {
      const link = event.target.closest('a[href^="#"]');
      if (!link || !isPlainClick(event)) return;
      const anchor = doc.getElementById(decodeURIComponent(link.hash.slice(1)));
      const detail = detailOf(anchor);
      if (!detail) return;
      event.preventDefault();
      if (!local && link.hash !== win.location.hash) {
        navigateKeepingScroll(win, link.hash, scroller(master));
        return;
      }
      applySelection(anchor, { focusDetail: true });
      scrollIntoViewInline(detail);
    });
    if (local) {
      layout.addEventListener("click", (event) => {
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
    layout.addEventListener("scroll", (event) => {
      const box = event.target;
      const detail = box instanceof win.Element ? detailOf(box) : null;
      if (!detail || box === detail) return;
      const scrolled = box.scrollTop > 0;
      if (scrolled === detail.hasAttribute("data-solid-scrolled")) return;
      detail.toggleAttribute("data-solid-scrolled", scrolled);
      const head = detail.querySelector(":scope > .solid-detail-head");
      if (head) foldActions(head);
    }, { capture: true, passive: true });
    function foldActions(head) {
      const actions = head.querySelector(":scope > .solid-actions");
      const beside = actions?.previousElementSibling;
      if (!beside) return;
      head.removeAttribute("data-solid-folded");
      const line = beside.getBoundingClientRect();
      const wrapped = actions.getBoundingClientRect().top > line.top + line.height / 2;
      const cut = [beside, ...beside.querySelectorAll("input")].some((element) => element.scrollWidth > element.clientWidth + 1);
      head.toggleAttribute("data-solid-folded", wrapped || cut);
    }
    const heads = /* @__PURE__ */ new WeakSet();
    const sizes = new win.ResizeObserver((entries) => {
      for (const entry of entries) foldActions(entry.target);
    });
    function watchHeads() {
      for (const head of layout.querySelectorAll(":scope > .solid-detail > .solid-detail-head")) {
        if (heads.has(head)) continue;
        heads.add(head);
        sizes.observe(head);
      }
    }
    new win.MutationObserver(watchHeads).observe(layout, { childList: true, subtree: true });
    layout.addEventListener("input", (event) => {
      const head = event.target.closest?.(".solid-detail-head");
      if (head) foldActions(head);
    });
    watchHeads();
    master?.addEventListener("keydown", (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const row = doc.activeElement?.closest(".solid-row[href]");
      if (!row || !master.contains(row)) return;
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
      const rows = [...master.querySelectorAll(".solid-row[href]")].filter(
        (each) => !each.closest("[hidden]") && each.getClientRects().length > 0
      );
      const index = rows.indexOf(row);
      if (index === -1 || rows.length < 2) return;
      let next = index;
      if (event.key === "ArrowDown") next = (index + 1) % rows.length;
      else if (event.key === "ArrowUp") next = (index - 1 + rows.length) % rows.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = rows.length - 1;
      event.preventDefault();
      rows[next].focus();
    });
    if (!local) win.addEventListener("hashchange", select);
    select();
  }

  // js/pivot.mjs
  function enhancePivot(pivot) {
    const doc = pivot.ownerDocument;
    const win = doc.defaultView;
    const reduceMotion = win.matchMedia("(prefers-reduced-motion: reduce)");
    const local = pivot.hasAttribute("data-solid-pivot-local");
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
    const hashIndex = () => {
      const target = doc.getElementById(decodeURIComponent(win.location.hash.slice(1)));
      return Math.max(0, panels.findIndex((panel) => target && panel.contains(target)));
    };
    let localIndex = Math.max(0, headers.findIndex((header) => header.getAttribute("aria-selected") === "true"));
    if (!local) localIndex = hashIndex();
    else {
      const fromHash = hashIndex();
      if (fromHash > 0) localIndex = fromHash;
      pivot.dataset.solidPivotReady = "";
    }
    const shown = () => local ? localIndex : hashIndex();
    function mark(current) {
      headers.forEach((header, index) => {
        header.setAttribute("aria-selected", String(index === current));
        header.tabIndex = index === current ? 0 : -1;
        if (local) panels[index].hidden = index !== current;
      });
      const strip = nav.getBoundingClientRect();
      const box = headers[current].getBoundingClientRect();
      if (box.left < strip.left || box.right > strip.right) nav.scrollLeft += box.left - strip.left;
    }
    function select(index, { focus = false, animate = true } = {}) {
      const from = shown();
      if (index === from || index < 0 || index >= panels.length) return;
      const show = () => {
        if (local) {
          localIndex = index;
          mark(index);
          if (focus) headers[index].focus({ preventScroll: true });
        } else {
          const box = scroller(pivot);
          const top = box.scrollTop;
          const active = doc.activeElement;
          win.location.replace(`#${panels[index].id}`);
          box.scrollTo({ top, behavior: "instant" });
          mark(index);
          if (focus) headers[index].focus({ preventScroll: true });
          else if (doc.activeElement !== active) active?.focus({ preventScroll: true });
        }
        pivot.dispatchEvent(new CustomEvent("solid-pivot-change", {
          bubbles: true,
          detail: { index, id: panels[index].id, panel: panels[index] }
        }));
      };
      const reduced = reduceMotion.matches || doc.documentElement.classList.contains("solid-reduce-motion");
      if (!animate || !doc.startViewTransition || reduced) {
        show();
        return;
      }
      const root = doc.documentElement;
      const rtl = getComputedStyle(pivot).direction === "rtl";
      const shift = root.dataset.solidDesign === "tokamak" ? 4.5 : 3;
      root.style.setProperty("--solid-pivot-shift", `${index > from !== rtl ? shift : -shift}rem`);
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
    pivot.addEventListener("solid-pivot-select", (event) => {
      const id = event.detail?.id;
      const index = typeof event.detail?.index === "number" ? event.detail.index : panels.findIndex((panel) => panel.id === id);
      if (index >= 0) select(index, { focus: Boolean(event.detail?.focus), animate: event.detail?.animate !== false });
    });
    if (!local) win.addEventListener("hashchange", () => mark(shown()));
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
      if (view.contains(active) && active !== view && (active === frame ? hidden : !["failed", "blocked"].includes(state))) {
        view.focus({ preventScroll: true });
      }
      live.textContent = state === "loading" ? textOf(".solid-view-loading") : ["failed", "blocked"].includes(state) ? textOf(`.solid-view-${state} .solid-alert-body`) || textOf(`.solid-view-${state}`) : "";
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
    if (!layout || !panel.id || layout.hasAttribute("data-solid-workspace")) return;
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
    enhanceDivider(panel, layout);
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
    function selectionPlace(allowCaret = false) {
      const selection = doc.getSelection();
      if (!selection?.rangeCount || !allowCaret && selection.isCollapsed) return null;
      const range = selection.getRangeAt(0);
      if (!editable.contains(range.commonAncestorContainer)) return null;
      const rect = range.getBoundingClientRect();
      if (!rect.width && !rect.height) {
        if (!range.collapsed) return null;
        const node = range.startContainer;
        const block = node.nodeType === 1 ? node : node.parentElement;
        return { rect: block.getBoundingClientRect() };
      }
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
    if (bar.hasAttribute("data-solid-context-tools")) {
      enhanceContextTools(editable, bar, selectionPlace, placeFloatingBar);
      return;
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
  function placeFloatingBar(bar, rect, { below, above, belowOnly = false } = {}) {
    const win = bar.ownerDocument.defaultView;
    const viewport = win.visualViewport;
    const view = viewport ? { left: viewport.offsetLeft, top: viewport.offsetTop, width: viewport.width, height: viewport.height } : { left: 0, top: 0, width: win.innerWidth, height: win.innerHeight };
    const edge = 8;
    const gap = 12;
    const width = bar.offsetWidth;
    const height = bar.offsetHeight;
    let side = "below";
    let top = rect.bottom + gap;
    if (!belowOnly && top + height > view.top + view.height - edge && rect.top - gap - height >= view.top + edge) {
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

  // js/colour-picker.mjs
  function enhanceColourPicker(picker) {
    const other = picker.querySelector('input[type="color"]');
    if (!other) return;
    const chosen = () => picker.querySelector('input[type="radio"]:checked');
    other.addEventListener("click", () => {
      if (/^#[0-9a-f]{6}$/i.test(chosen()?.value || "")) other.value = chosen().value;
    });
    other.addEventListener("input", (event) => event.stopPropagation());
    other.addEventListener("change", (event) => {
      event.stopPropagation();
      const value = other.value.toLowerCase();
      const radios = [...picker.querySelectorAll('input[type="radio"]')];
      let radio = radios.find((each) => each.value.toLowerCase() === value);
      if (!radio) {
        const tile = picker.ownerDocument.createElement("label");
        tile.className = "solid-colour solid-colour-added";
        tile.style.setProperty("--solid-colour", value);
        tile.title = value;
        radio = picker.ownerDocument.createElement("input");
        radio.type = "radio";
        radio.name = radios[0]?.name || other.name || "colour";
        radio.value = value;
        radio.setAttribute("aria-label", value);
        tile.append(radio);
        other.closest(".solid-colour").before(tile);
      }
      radio.checked = true;
      radio.focus();
      radio.dispatchEvent(new Event("change", { bubbles: true }));
    });
  }

  // js/comments.mjs
  function enhanceCommentsToggle(button) {
    const id = button.getAttribute("aria-controls");
    const list = id && button.ownerDocument.getElementById(id);
    if (!list) return;
    const collapseLabel = button.dataset.collapseLabel || "Collapse all";
    const expandLabel = button.dataset.expandLabel || "Expand all";
    const topDetails = () => Array.from(list.children).map((item) => item.querySelector(":scope > details.solid-comment")).filter(Boolean);
    const sync = () => {
      const details = topDetails();
      const allClosed = details.length > 0 && details.every((item) => !item.open);
      button.textContent = allClosed ? expandLabel : collapseLabel;
      button.setAttribute("aria-expanded", String(!allClosed));
    };
    button.addEventListener("click", () => {
      const details = topDetails();
      const shouldOpen = details.length > 0 && details.every((item) => !item.open);
      for (const item of details) item.open = shouldOpen;
      sync();
    });
    list.addEventListener("toggle", (event) => {
      if (event.target?.parentElement?.parentElement === list) sync();
    }, true);
    sync();
  }

  // js/languages.mjs
  var designLanguages = Object.freeze({
    metro: "feather",
    tokamak: "tokamak",
    material: "material",
    pearl: "pearl",
    fluent: "fluent"
  });

  // js/icons.mjs
  var sprites = Object.values(designLanguages);
  var watching = /* @__PURE__ */ Symbol.for("solid-design.iconObserver");
  var pattern = new RegExp("(^|/)(?:" + sprites.join("|") + ")-icons[.]svg(#[-\\w]+)$");
  function getIconSet(doc = document) {
    const name = doc.documentElement.dataset.solidIcons;
    return sprites.includes(name) ? name : "feather";
  }
  function setIconSet(value, doc = document) {
    const name = sprites.includes(value) ? value : "feather";
    const root = doc.documentElement;
    const previous = getIconSet(doc);
    root.dataset.solidIcons = name;
    const update = (use) => {
      const href = use.getAttribute("href");
      if (!href) return;
      const next = href.replace(pattern, "$1" + name + "-icons.svg$2");
      if (href !== next) use.setAttribute("href", next);
    };
    doc[watching]?.disconnect();
    delete doc[watching];
    if (name !== "feather" || previous !== name) doc.querySelectorAll("use[href]").forEach(update);
    if (name !== "feather") {
      const observer = new MutationObserver((records) => {
        for (const change of records) {
          if (change.type === "attributes" && change.target.localName === "use") update(change.target);
          for (const node of change.addedNodes) {
            if (node.nodeType !== 1) continue;
            if (node.localName === "use") update(node);
            else node.querySelectorAll("use[href]").forEach(update);
          }
        }
      });
      observer.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ["href"] });
      doc[watching] = observer;
    }
    return name;
  }

  // js/design.mjs
  function getDesignLanguage(doc = document) {
    const value = doc.documentElement.dataset.solidDesign;
    return Object.hasOwn(designLanguages, value) ? value : "metro";
  }
  function setDesignLanguage(value, doc = document) {
    const language = typeof value === "string" && Object.hasOwn(designLanguages, value) ? value : "metro";
    const root = doc.documentElement;
    const previous = root.dataset.solidDesign;
    const sheets = doc.querySelectorAll('link[rel="stylesheet"][data-solid-sheet]');
    if (sheets.length && ![...sheets].some((s) => s.dataset.solidSheet === language)) {
      throw new Error("Missing stylesheet for " + language);
    }
    for (const sheet of sheets) {
      const media = sheet.dataset.solidSheet.split(/\s+/).includes(language) ? "all" : "not all";
      if (sheet.media !== media) sheet.media = media;
    }
    root.dataset.solidDesign = language;
    setIconSet(designLanguages[language], doc);
    if (previous !== language) {
      doc.dispatchEvent(new CustomEvent("solid-design-change", { detail: { language, previous } }));
    }
    return language;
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
    enhanceLighting(root.ownerDocument || root);
    enhanceRowMenus(root.ownerDocument || root);
    const selector = [
      "[data-solid-filter]",
      ".solid-semantic-zoom",
      ".solid-list-detail",
      ".solid-menu[popover][id]",
      "dialog.solid-form-dialog",
      "[data-solid-selection-bar]",
      "[data-solid-reveal]",
      "input.solid-slider",
      "[data-solid-values]",
      "form[data-solid-validate]",
      ".solid-pivot",
      "[data-solid-reorder]",
      "nav.solid-breadcrumbs",
      ".solid-view",
      "input.solid-title-input",
      "[data-solid-scroll-row]",
      "[data-solid-workspace]",
      "[data-solid-comparison]",
      "[data-solid-trail]",
      ".solid-side[id]",
      ".solid-colour-picker",
      "[data-solid-comments-toggle]",
      ".solid-app > .solid-app-corner"
    ].join(", ");
    for (const element of root.querySelectorAll(selector)) {
      if (enhanced.has(element)) continue;
      if (element.matches(".solid-app > .solid-app-corner")) enhanceCorner(element);
      if (element.matches("[data-solid-filter]")) enhanceFilter(element);
      if (element.matches(".solid-semantic-zoom")) enhanceSemanticZoom(element);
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
      if (element.matches(".solid-colour-picker")) enhanceColourPicker(element);
      if (element.matches("[data-solid-comments-toggle]")) enhanceCommentsToggle(element);
      if (element.matches("[data-solid-scroll-row]")) enhanceCommandRow(element);
      if (element.matches("[data-solid-workspace]")) enhanceWorkspace(element);
      if (element.matches("[data-solid-comparison]")) enhanceComparison(element);
      if (element.matches("[data-solid-trail]")) enhanceTrail(element);
      enhanced.add(element);
    }
  }

  // <stdin>
  var css = { "solid-theme": `@layer reset, setup, theme, base, component, page, utility;

/* Registered colours resolve light-dark() on the theme element. More in
 * docs/theme.md. */
@property --solid-control-surface { syntax: '<color>'; inherits: true; initial-value: #ffffff; }
@property --solid-border { syntax: '<color>'; inherits: true; initial-value: #767676; }
@property --solid-accent { syntax: '<color>'; inherits: true; initial-value: #0050ef; }
@property --solid-on-accent { syntax: '<color>'; inherits: true; initial-value: #ffffff; }
@property --solid-accent-text { syntax: '<color>'; inherits: true; initial-value: #0050ef; }
@property --solid-focus { syntax: '<color>'; inherits: true; initial-value: #1a1a1a; }
@property --solid-error { syntax: '<color>'; inherits: true; initial-value: #c50f00; }

@layer theme {
  /* The DS adapter: keep all --ds-* references in this section. More in
   * docs/theme.md. */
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
     * text or thin lines on the page. More in docs/theme.md. */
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
  /* Explicit preference overrides: density, reduced motion and high contrast. */
  .solid-theme.solid-density-compact,
  :where(.solid-density-compact) .solid-theme {
    --solid-space: 1.15rem;
  }
  .solid-theme.solid-reduce-motion,
  :where(.solid-reduce-motion) .solid-theme {
    --solid-duration: 0s;
    --solid-press: 1;
  }
  .solid-theme.solid-high-contrast,
  :where(.solid-high-contrast) .solid-theme {
    --solid-muted: var(--solid-text);
    --solid-divider: var(--solid-text);
    --solid-border: var(--solid-text);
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

@layer component {
  /* Keep the accent hue in a lightness range that separates the mark
     from both the text and the surface. Limit chroma to reduce clipping. */
  .solid-prose :is(caption, figcaption) mark {
    color: light-dark(black, white);
    background-color: light-dark(
      lch(from var(--solid-accent) 55 min(c, 40) h),
      lch(from color-mix(in srgb, var(--solid-accent) 65%, black)
        clamp(41, l, 47) min(c, 34) h)
    );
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
`, "solid-data-grid": '@layer component {\n  .solid-data-grid {\n    --grid-row: max(2.875rem, var(--solid-target));\n    --grid-paper:var(--solid-pane,var(--solid-surface));\n    --grid-group:color-mix(in srgb,var(--solid-text) 5%,var(--grid-paper));\n    --grid-mark:color-mix(in srgb,var(--solid-accent) 10%,var(--grid-paper));\n    border:1px solid var(--solid-divider);border-radius:var(--solid-radius);\n    background:var(--grid-paper);container:solid-grid / inline-size;\n    position:relative;overflow:auto;overscroll-behavior:contain;\n    font:400 .93rem/1.35 var(--solid-font);font-variant-numeric:tabular-nums;\n    color:var(--solid-text);text-align:start;\n  }\n  table.solid-data-grid {border-spacing:0;border-collapse:separate;width:100%}\n  table.solid-data-grid :is(th,td) {padding:.6rem .8rem;text-align:start;border-block-end:1px solid var(--solid-divider)}\n  .solid-data-grid:is([role=grid],[role=treegrid]) {block-size:var(--grid-height,27rem)}\n  .solid-data-grid:focus {outline:0}\n  .solid-data-grid [role=row] {\n    display:grid;grid-template-columns:var(--grid-columns);width:100%;height:var(--grid-row);\n    box-sizing:border-box;position:absolute;inset-inline-start:0;background:var(--grid-paper)\n  }\n  .solid-data-grid [role=row][data-branch] {--grid-paper-row:var(--grid-group);font-weight:var(--solid-semibold)}\n  .solid-data-grid .solid-grid-body {position:relative}\n  .solid-data-grid .solid-grid-body,.solid-data-grid [role=row] {min-inline-size:var(--grid-min)}\n  .solid-data-grid [role=row].solid-grid-head {\n    position:sticky;inset-block-start:0;z-index:4;font-size:.82rem;\n    color:var(--solid-muted);font-weight:var(--solid-semibold)\n  }\n  .solid-data-grid :is([role=gridcell],[role=columnheader]) {\n    background:var(--grid-paper-row,var(--grid-paper));box-sizing:border-box;display:flex;\n    min-inline-size:0;align-items:center;gap:.55rem;padding-inline:.85rem;\n    white-space:nowrap;overflow:hidden;border-block-end:1px solid var(--solid-divider);\n    border-inline-end:1px solid color-mix(in srgb,var(--solid-divider) 57%,transparent)\n  }\n  .solid-data-grid [role=gridcell] {cursor:cell;user-select:none}\n  .solid-data-grid [role=gridcell] > span {overflow:hidden;text-overflow:ellipsis}\n  .solid-data-grid [data-number] {justify-content:flex-end}\n  .solid-data-grid [role=columnheader]:has(button) {padding:0}\n  .solid-data-grid button {\n    display:flex;width:100%;align-items:center;gap:.4rem;padding:0 .85rem;\n    border:0;background:transparent;box-shadow:none;color:inherit;font:inherit;\n    height:100%;justify-content:inherit;cursor:pointer;min-width:0;margin:0\n  }\n  .solid-data-grid button:focus-visible {outline:2px solid var(--solid-focus);outline-offset:-3px}\n  .solid-data-grid button:hover {background:var(--solid-selected)}\n  .solid-data-grid [aria-sort] button {gap:.22rem;padding-inline:.55rem;color:var(--solid-accent-text)}\n  .solid-data-grid [aria-sort=ascending] button::after {content:"\u2191"}\n  .solid-data-grid [aria-sort=descending] button::after {content:"\u2193"}\n  .solid-data-grid [role=row]:not([data-branch]):hover [role=gridcell] {background:color-mix(in srgb,var(--solid-accent) 4%,var(--grid-paper))}\n  .solid-data-grid [role=row] [role=gridcell][aria-selected=true] {background:var(--grid-mark)}\n  .solid-data-grid [data-active] {outline:2px solid var(--solid-accent-text);outline-offset:-2px}\n  .solid-data-grid:focus-visible [data-active] {outline-width:3px}\n  .solid-data-grid [role=gridcell][data-invalid] {outline-color:var(--solid-error)}\n  .solid-data-grid [role=gridcell]:has(:is(input,select)) {padding:2px}\n  .solid-data-grid [role=gridcell] :is(input,select) {\n    color:var(--solid-text);background:var(--grid-paper);border:0;font:inherit;\n    outline:none;margin:0;width:100%;height:100%;padding:0 .45rem;min-inline-size:0;box-sizing:border-box\n  }\n  .solid-data-grid [role=row][data-branch] [role=gridcell]:first-child {cursor:pointer}\n  .solid-data-grid [role=row][data-branch] [role=gridcell]:first-child::before {\n    content:"";width:.44rem;height:.44rem;border:solid currentColor;border-width:0 2px 2px 0;\n    rotate:-45deg;margin-inline:3px .25rem;flex:none\n  }\n  .solid-data-grid [role=row][aria-expanded=true] [role=gridcell]:first-child::before {rotate:45deg;translate:0 -2px}\n  @container solid-grid (width > 36rem) {\n    .solid-data-grid [role=row] > :first-child {position:sticky;inset-inline-start:0;z-index:1}\n  }\n  @media(forced-colors:active) {\n    .solid-data-grid [data-active] {outline-color:Highlight}\n    .solid-data-grid [aria-selected=true] {border:1px solid Highlight}\n  }\n}\n', "solid-context-tools": '@layer component {\n  .solid-edit-pane {\n    max-block-size: var(--solid-editor-height, 17rem);\n    overflow: auto;\n    border: 1px solid var(--solid-border);\n    border-radius: var(--solid-radius);\n    background: var(--solid-surface);\n  }\n  /* Extra scroll range is outside the editable and printed document. */\n  @media screen {\n    /* The dock takes space from the editor, never from the next panel. */\n    .solid-editor-frame {\n      display: grid;\n      grid-template-rows: minmax(0, 1fr) auto;\n      grid-template-columns: minmax(0, 1fr);\n      block-size: var(--solid-editor-height, 17rem);\n    }\n    .solid-editor-frame > .solid-edit-pane {\n      max-block-size: none;\n      scrollbar-gutter: stable;\n    }\n    .solid-edit-pane[data-solid-room]::after,\n    .solid-editor-frame > .solid-edit-pane::after {\n      content: "";\n      display: block;\n      block-size: var(--solid-tool-clearance, 10rem);\n    }\n    /* Reduce the spacer by the same amount as the scrollport so its\n       maximum scroll position survives a change of toolbar height. */\n    .solid-editor-frame > .solid-edit-pane::after {\n      block-size: max(0px, calc(100% - var(--solid-editor-height, 17rem)\n        + var(--solid-tool-clearance, 10rem)));\n    }\n  }\n  .solid-edit-pane > [contenteditable] {\n    padding: 1rem;\n    line-height: 1.65;\n    outline-offset: -3px;\n  }\n  .solid-floating-bar[data-solid-context-tools] {\n    --solid-command-flow: column;\n    --solid-tool-size: 3.75rem;\n    --solid-subtools: color-mix(in srgb, var(--solid-chrome) 85%, var(--solid-accent-text));\n    --solid-command-size: .8125rem;\n    padding: 0;\n    inline-size: max-content;\n  }\n  .solid-floating-bar[data-solid-inline] {\n    position: relative;\n    /* Only the dock spans the pane. Its two rows share a content-sized\n       column, with the popup sitting above the dock in a zero-height row. */\n    display: grid;\n    grid-template-columns: fit-content(100%);\n    grid-template-rows: 0 auto;\n    inset: auto;\n    inline-size: 100%;\n    max-inline-size: 100%;\n    opacity: 1;\n    box-shadow: none;\n  }\n  .solid-floating-bar[data-solid-inline]::before { display: none; }\n  .solid-tool-main, .solid-tool-group {\n    display: flex;\n    inline-size: 100%;\n    align-items: stretch;\n  }\n  [data-solid-context-tools] .solid-command {\n    flex: none;\n    min-inline-size: var(--solid-tool-size);\n    min-block-size: var(--solid-tool-size);\n    padding: .3rem .4rem;\n    white-space: nowrap;\n  }\n  [data-solid-context-tools] .solid-command-icon {\n    inline-size: 1.375rem;\n    block-size: 1.375rem;\n  }\n  [data-solid-dock] > span:not([hidden]) { display: contents; }\n  [data-solid-context-tools] [hidden] { display: none; }\n  [data-solid-context-tools] :is([data-solid-next], [data-solid-previous]) {\n    min-inline-size: var(--solid-target);\n  }\n  .solid-tool-group {\n    position: absolute;\n    inset: 100% auto auto 0;\n    background: var(--solid-subtools);\n    border-block-start: 1px solid var(--solid-divider);\n    box-shadow: var(--solid-popup-elevation);\n    border-radius: var(--solid-radius);\n    z-index: 1;\n  }\n  [data-solid-context-tools]:popover-open > .solid-tool-group {\n    inline-size: max-content;\n    min-inline-size: 100%;\n    max-inline-size: var(--solid-tool-available);\n    /* Shift only the popup if it would cross the right edge. */\n    translate: min(0px, calc(var(--solid-tool-right) - 100%)) 0;\n  }\n  .solid-tool-group[hidden] { display: none; }\n  [data-solid-inline] > .solid-tool-main {\n    grid-area: 2 / 1;\n    inline-size: max-content;\n    max-inline-size: 100%;\n  }\n  [data-solid-inline] > .solid-tool-group {\n    position: relative;\n    grid-area: 1 / 1;\n    align-self: end;\n    inset: auto;\n    inline-size: auto;\n    min-inline-size: 0;\n  }\n  .solid-command-track {\n    display: flex;\n    min-inline-size: 0;\n    flex: 1;\n    overflow-x: auto;\n    overscroll-behavior-inline: contain;\n    scrollbar-width: thin;\n  }\n  .solid-command-track > * { flex: none; }\n  [data-solid-scroll-row] {\n    display: flex;\n    min-inline-size: 0;\n    user-select: none;\n  }\n  [data-solid-scroll-row] .solid-command:focus-visible { outline-offset: -3px; }\n  [data-solid-scroll-row] :is([data-solid-next], [data-solid-previous]) {\n    font-size: 1.375rem;\n    padding-inline: .5rem;\n  }\n  [data-solid-scroll-row]:dir(rtl) :is([data-solid-next], [data-solid-previous]) {\n    transform: scaleX(-1);\n  }\n  .solid-tool-main .solid-command[aria-expanded=true] {\n    background: var(--solid-subtools);\n    color: var(--solid-text);\n    box-shadow: none;\n  }\n  @media (forced-colors: active) {\n    .solid-tool-main .solid-command[aria-expanded=true] { outline: 2px solid Highlight; outline-offset: -3px; }\n  }\n  @media print {\n    .solid-edit-pane { max-block-size: none; overflow: visible; }\n    [data-solid-context-tools] { display: none !important; }\n  }\n}\n', "solid-workspace": '@layer component {\n  [data-solid-workspace] {\n    block-size: var(--solid-workspace-height, 28rem);\n    border: 1px solid var(--solid-divider);\n    border-radius: var(--solid-radius);\n    background: var(--solid-surface);\n  }\n  @container (width > 40rem) {\n    [data-solid-workspace] > .solid-side {\n      max-inline-size: min(60%, var(--solid-side-limit, 60%));\n    }\n  }\n  /* Without enhancement all content remains in reading order. */\n  [data-solid-workspace]:not([data-solid-ready]) {\n    display: block;\n    block-size: auto;\n  }\n  [data-solid-workspace]:not([data-solid-ready]) > .solid-side {\n    position: static;\n    inline-size: 100%;\n    max-inline-size: none;\n  }\n  [data-solid-workspace]:not([data-solid-ready])::before,\n  [data-solid-workspace]:not([data-solid-ready]) :is(.solid-pane-size, .solid-side-handle, .solid-side-close),\n  [data-solid-workspace]:not([data-solid-ready]) + .solid-command-bar { display: none; }\n  .solid-workspace-page {\n    display: flex;\n    flex-direction: column;\n    overflow: hidden;\n  }\n  .solid-workspace-page > article {\n    padding: 1rem;\n    flex: 1;\n    overflow: auto;\n  }\n  .solid-bottom-pane {\n    flex: none;\n    display: grid;\n    grid-template-columns: minmax(0, 1fr) auto;\n    grid-template-rows: auto minmax(0, 1fr);\n    position: relative;\n    block-size: var(--solid-side-size, 9rem);\n    max-block-size: 60%;\n    border-block-start: 1px solid var(--solid-divider);\n    background: var(--solid-chrome);\n  }\n  .solid-bottom-pane > .solid-side-handle {\n    display: block;\n    cursor: row-resize;\n    inset: -6px 0 auto;\n    block-size: 12px;\n    inline-size: 100%;\n  }\n  .solid-bottom-pane > .solid-side-handle::after {\n    inset: 4px 0 auto;\n    inline-size: 100%;\n    block-size: 4px;\n  }\n  .solid-pane-size {\n    display: flex;\n    justify-content: center;\n    flex: none;\n  }\n  .solid-pane-size .solid-command {\n    color: var(--solid-muted);\n    padding: .25rem;\n  }\n  .solid-pane-size .solid-command-icon {\n    inline-size: 1rem;\n    block-size: 1rem;\n  }\n  .solid-pane-size .solid-command:is(:hover, :focus-visible) {\n    color: var(--solid-text);\n  }\n  .solid-side:dir(rtl) [data-solid-size]:not([data-solid-size="restore"]) svg {\n    transform: scaleX(-1);\n  }\n  .solid-bottom-pane > .solid-pane-size {\n    grid-area: 1 / 2 / 3 / 3;\n    flex-direction: column;\n    justify-content: space-between;\n    padding-block-start: 6px;\n  }\n  @container (max-width: 40rem) {\n    .solid-side > .solid-pane-size { display: none; }\n    [data-solid-workspace] > .solid-side { z-index: 5; }\n  }\n}\n', "solid-comparison": '@layer component {\n  [data-solid-comparison] {\n    container-type: inline-size;\n    color: var(--solid-text);\n    background: var(--solid-surface);\n  }\n  .solid-review-nav {\n    display: flex;\n    align-items: center;\n    justify-content: space-between;\n    flex-wrap: wrap;\n    padding: .25rem;\n    background: var(--solid-chrome);\n    border-radius: var(--solid-radius);\n  }\n  .solid-review-nav[hidden] { display: none; }\n  .solid-review-nav .solid-command { padding-inline: .65rem; }\n  .solid-review-nav output { padding-inline: .65rem; font-size: .875rem; }\n  .solid-change {\n    padding: 1rem;\n    border-inline-start: .25rem solid transparent;\n    border-block-end: 1px solid var(--solid-divider);\n    scroll-margin-block: 4rem 1rem;\n  }\n  .solid-change[aria-current] {\n    border-inline-color: var(--solid-accent);\n    background: color-mix(in srgb, var(--solid-accent) 6%, var(--solid-surface));\n  }\n  .solid-change h3 { margin: 0; font-size: 1.1rem; }\n  .solid-change p { margin: .25rem 0 .75rem; }\n  .solid-change-pair { display: grid; gap: .75rem; }\n  .solid-change-pair > div {\n    padding: .75rem;\n    overflow-wrap: anywhere;\n    border: 1px solid var(--solid-divider);\n    background: var(--solid-surface);\n    border-radius: var(--solid-radius);\n  }\n  .solid-change-pair small { display: block; color: var(--solid-muted); }\n  .solid-change-pair strong { font-size: 1.375rem; font-variant-numeric: tabular-nums; }\n  .solid-change summary { cursor: pointer; padding-block: .6rem; }\n  @container (min-width: 29rem) {\n    [data-solid-comparison="both"] .solid-change-pair { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n  }\n  [data-solid-comparison="before"] [data-solid-after],\n  [data-solid-comparison="after"] [data-solid-before] { display: none; }\n  @media (forced-colors: active) {\n    .solid-change[aria-current] { border-inline-color: Highlight; }\n  }\n}\n', "solid-trail": '@layer component {\n  .solid-trail {\n    --solid-rail: var(--solid-accent-text);\n    --solid-branch: light-dark(#c45200, #ffab58);\n    --solid-track-width: .25rem;\n    --solid-stop: 1.2rem;\n    --solid-indent: 1.75rem;\n    margin: 0;\n    padding-inline-start: .75rem;\n    list-style: none;\n  }\n  .solid-trail > li {\n    margin: 0;\n    position: relative;\n    padding-block: .45rem .75rem;\n    padding-inline-start: var(--solid-indent);\n    overflow-wrap: anywhere;\n  }\n  /* Each row owns the rail through it. Overlap at fractional row edges. */\n  .solid-trail > li::before, .solid-trail summary::before {\n    content: "";\n    position: absolute;\n    inset-inline-start: calc(var(--solid-track-width) / -2);\n    inset-block: -1px;\n    border-inline-start: var(--solid-track-width) solid var(--solid-rail);\n  }\n  .solid-trail > li:first-child::before { inset-block-start: var(--solid-stop); }\n  .solid-trail > li:last-child::before {\n    inset-block-end: calc(100% - var(--solid-stop));\n  }\n  .solid-trail > li:only-child::before { display: none; }\n  .solid-trail > li::after, .solid-trail details:not([open]) > summary::after {\n    content: "";\n    position: absolute;\n    box-sizing: border-box;\n    inline-size: 1rem;\n    block-size: 1rem;\n    inset-inline-start: -.5rem;\n    inset-block-start: calc(var(--solid-stop) - .5rem);\n    border: .2rem solid var(--solid-rail);\n    border-radius: 50%;\n    background: var(--solid-surface);\n  }\n  .solid-trail > li[aria-current=step]::after {\n    background: var(--solid-rail);\n    outline: 2px solid var(--solid-rail);\n    outline-offset: 3px;\n  }\n  .solid-trail small { display: block; color: var(--solid-muted); }\n\n  /* Bend out of the parent station, ending on the next track. The\n     fork grows with its label, including when the text wraps. */\n  .solid-trail-fork {\n    position: relative;\n    padding-inline-start: 1rem;\n    padding-block-end: .5rem;\n    min-block-size: 2.5rem;\n  }\n  .solid-trail-fork::before {\n    content: "";\n    position: absolute;\n    inset-inline-start: calc(-1 * var(--solid-indent));\n    inset-inline-end: calc(100% - var(--solid-track-width) / 2);\n    inset-block-start: calc(var(--solid-stop) - .45rem - var(--solid-track-width) / 2);\n    inset-block-end: -1px;\n    border-block-start: var(--solid-track-width) solid var(--solid-branch);\n    border-inline-end: var(--solid-track-width) solid var(--solid-branch);\n    border-start-end-radius: var(--solid-indent);\n  }\n  .solid-trail details { --solid-rail: var(--solid-branch); }\n  .solid-trail summary {\n    position: relative;\n    padding-block: .45rem;\n    padding-inline-start: var(--solid-indent);\n    color: var(--solid-accent-text);\n    cursor: pointer;\n  }\n  .solid-trail details:not([open]) > summary::before {\n    inset-block-end: calc(100% - var(--solid-stop));\n  }\n  .solid-trail details:not([open]) > summary::after { border-radius: 0; }\n  .solid-trail details > .solid-trail {\n    --solid-rail: inherit;\n    padding-inline-start: 0;\n  }\n  /* Even a single step has an incoming line from the open disclosure. */\n  .solid-trail details > .solid-trail > li:first-child::before {\n    display: block;\n    inset-block-start: -1px;\n  }\n  .solid-trail a { display: inline-block; padding-block: .3rem; }\n  .solid-trail [tabindex]:focus { outline: 2px solid var(--solid-accent-text); }\n  .solid-trail-examples {\n    display: grid;\n    grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));\n    gap: 1.5rem;\n  }\n  @media (forced-colors: active) {\n    .solid-trail { --solid-rail: CanvasText; --solid-branch: CanvasText; }\n  }\n}\n', "solid-accents": "@layer theme {\n  /* Accent colours. More in docs/accents.md. */\n  .solid-accent-blue.solid-accent-blue,\n  :where(.solid-accent-blue) .solid-theme {\n    --solid-accent: light-dark(#0050ef, #1ba1e2);\n    --solid-on-accent: light-dark(#ffffff, #000000);\n  }\n  .solid-accent-lime.solid-accent-lime,\n  :where(.solid-accent-lime) .solid-theme {\n    --solid-accent: #a4c400;\n    --solid-on-accent: #000000;\n  }\n  .solid-accent-green.solid-accent-green,\n  :where(.solid-accent-green) .solid-theme {\n    --solid-accent: #60a917;\n    --solid-on-accent: #000000;\n  }\n  .solid-accent-emerald.solid-accent-emerald,\n  :where(.solid-accent-emerald) .solid-theme {\n    --solid-accent: #008a00;\n    --solid-on-accent: #000000;\n  }\n  .solid-accent-teal.solid-accent-teal,\n  :where(.solid-accent-teal) .solid-theme {\n    --solid-accent: #00aba9;\n    --solid-on-accent: #000000;\n  }\n  .solid-accent-cyan.solid-accent-cyan,\n  :where(.solid-accent-cyan) .solid-theme {\n    --solid-accent: #1ba1e2;\n    --solid-on-accent: #000000;\n  }\n  .solid-accent-cobalt.solid-accent-cobalt,\n  :where(.solid-accent-cobalt) .solid-theme {\n    --solid-accent: #0050ef;\n    --solid-on-accent: #ffffff;\n  }\n  .solid-accent-indigo.solid-accent-indigo,\n  :where(.solid-accent-indigo) .solid-theme {\n    --solid-accent: #6a00ff;\n    --solid-on-accent: #ffffff;\n  }\n  .solid-accent-violet.solid-accent-violet,\n  :where(.solid-accent-violet) .solid-theme {\n    --solid-accent: #aa00ff;\n    --solid-on-accent: #ffffff;\n  }\n  .solid-accent-pink.solid-accent-pink,\n  :where(.solid-accent-pink) .solid-theme {\n    --solid-accent: #f472d0;\n    --solid-on-accent: #000000;\n  }\n  .solid-accent-magenta.solid-accent-magenta,\n  :where(.solid-accent-magenta) .solid-theme {\n    --solid-accent: #d80073;\n    --solid-on-accent: #ffffff;\n  }\n  .solid-accent-crimson.solid-accent-crimson,\n  :where(.solid-accent-crimson) .solid-theme {\n    --solid-accent: #a20025;\n    --solid-on-accent: #ffffff;\n  }\n  .solid-accent-red.solid-accent-red,\n  :where(.solid-accent-red) .solid-theme {\n    --solid-accent: #e51400;\n    --solid-on-accent: #ffffff;\n  }\n  .solid-accent-orange.solid-accent-orange,\n  :where(.solid-accent-orange) .solid-theme {\n    --solid-accent: #fa6800;\n    --solid-on-accent: #000000;\n  }\n  .solid-accent-amber.solid-accent-amber,\n  :where(.solid-accent-amber) .solid-theme {\n    --solid-accent: #f0a30a;\n    --solid-on-accent: #000000;\n  }\n  .solid-accent-yellow.solid-accent-yellow,\n  :where(.solid-accent-yellow) .solid-theme {\n    --solid-accent: #e3c800;\n    --solid-on-accent: #000000;\n  }\n  .solid-accent-brown.solid-accent-brown,\n  :where(.solid-accent-brown) .solid-theme {\n    --solid-accent: #825a2c;\n    --solid-on-accent: #ffffff;\n  }\n  .solid-accent-olive.solid-accent-olive,\n  :where(.solid-accent-olive) .solid-theme {\n    --solid-accent: #6d8764;\n    --solid-on-accent: #000000;\n  }\n  .solid-accent-steel.solid-accent-steel,\n  :where(.solid-accent-steel) .solid-theme {\n    --solid-accent: #647687;\n    --solid-on-accent: #ffffff;\n  }\n  .solid-accent-mauve.solid-accent-mauve,\n  :where(.solid-accent-mauve) .solid-theme {\n    --solid-accent: #76608a;\n    --solid-on-accent: #ffffff;\n  }\n  .solid-accent-taupe.solid-accent-taupe,\n  :where(.solid-accent-taupe) .solid-theme {\n    --solid-accent: #87794e;\n    --solid-on-accent: #000000;\n  }\n  /* Any colour. More in docs/accents.md. */\n  .solid-accent-custom.solid-accent-custom,\n  :where(.solid-accent-custom) .solid-theme {\n    --solid-on-accent: oklch(from var(--solid-accent) clamp(0, (0.565 - l) * 1000, 1) 0 0);\n  }\n  :where(.solid-accent-custom) .solid-theme {\n    --solid-accent: var(--solid-custom-accent, light-dark(#0050ef, #1ba1e2));\n  }\n}\n", "solid-heading": "@layer component {\n  /* An uppercase application title above a large, light page title. */\n  .solid-context, .solid-title, .solid-section-title, .solid-caption {\n    margin: 0;\n    font-family: var(--solid-font);\n    overflow-wrap: anywhere;\n  }\n  .solid-context {\n    font-size: 0.875rem;\n    font-weight: var(--solid-semibold);\n    line-height: 1.5;\n    letter-spacing: 0.04em;\n    text-transform: uppercase;\n    color: var(--solid-text);\n  }\n  .solid-title {\n    margin-inline-start: -0.04em;\n    font-size: var(--solid-title-size);\n    font-weight: var(--solid-light);\n    line-height: 1.05;\n    letter-spacing: -0.02em;\n  }\n  .solid-section-title {\n    font-size: clamp(1.75rem, 3.5vw, 2.5rem);\n    font-weight: var(--solid-light);\n    line-height: 1.15;\n    letter-spacing: -0.01em;\n  }\n  .solid-caption { color: var(--solid-muted); font-size: 0.9375rem; }\n}\n", "solid-prose": '@layer component {\n  /* Long-form text. More in docs/prose.md. */\n  .solid-prose {\n    max-inline-size: 68ch;\n    font-size: 1.0625rem;\n    line-height: 1.6;\n    overflow-wrap: break-word;\n  }\n  .solid-prose :where(h1, h2, h3, h4, h5, h6, p, ul, ol, dl, blockquote, pre, figure, table, hr, .solid-prose-scroll) {\n    margin-block: 0;\n  }\n  .solid-prose > * + *,\n  .solid-prose :where(li, dd) > * + * {\n    margin-block-start: 1em;\n  }\n\n  /* Headings: light and large at the top, semibold from the third level down,\n   * with more space above than below. */\n  .solid-prose :is(h1, h2, h3, h4, h5, h6) {\n    font-family: var(--solid-font);\n    line-height: 1.2;\n    text-wrap: balance;\n  }\n  .solid-prose > :is(h1, h2, h3, h4, h5, h6):not(:first-child) {\n    margin-block-start: 1.75em;\n  }\n  .solid-prose > :is(h1, h2, h3, h4, h5, h6) + * {\n    margin-block-start: 0.5em;\n  }\n  .solid-prose h1 {\n    font-size: 2.25rem;\n    font-weight: var(--solid-light);\n    letter-spacing: -0.01em;\n  }\n  .solid-prose h2 {\n    font-size: 1.75rem;\n    font-weight: var(--solid-light);\n  }\n  .solid-prose h3 {\n    font-size: 1.25rem;\n    font-weight: var(--solid-semibold);\n  }\n  .solid-prose :is(h4, h5, h6) {\n    font-size: 1rem;\n    font-weight: var(--solid-semibold);\n  }\n\n  .solid-prose a:is(:link, :visited) {\n    text-decoration: underline;\n    text-decoration-thickness: 1px;\n    text-underline-offset: 0.15em;\n  }\n  .solid-prose a:is(:link, :visited):hover {\n    text-decoration-thickness: 2px;\n  }\n\n  .solid-prose :is(ul, ol) {\n    padding-inline-start: 1.5em;\n  }\n  .solid-prose li {\n    margin: 0;\n    padding-inline-start: 0.25em;\n  }\n  .solid-prose li + li,\n  .solid-prose li > :is(ul, ol) {\n    margin-block-start: 0.25em;\n  }\n  .solid-prose ul > li::marker {\n    color: var(--solid-accent-text);\n  }\n  .solid-prose dt {\n    font-weight: var(--solid-semibold);\n  }\n  .solid-prose dd {\n    margin-inline-start: 1.5em;\n  }\n  .solid-prose dd + dt {\n    margin-block-start: 0.75em;\n  }\n\n  /* A quotation: larger light type beside an accent line. */\n  .solid-prose blockquote {\n    margin-inline: 0;\n    padding-inline-start: 1em;\n    border-inline-start: 4px solid var(--solid-accent);\n    font-size: 1.25rem;\n    font-weight: var(--solid-light);\n    line-height: 1.45;\n  }\n\n  .solid-prose :is(code, kbd, samp) {\n    padding: 0.1em 0.3em;\n    background: var(--solid-chrome);\n    font-family: ui-monospace, "Cascadia Code", Consolas, monospace;\n    font-size: 0.875em;\n  }\n  .solid-prose kbd {\n    box-shadow: inset 0 -2px var(--solid-divider);\n  }\n  .solid-prose pre {\n    padding: 0.75rem 1rem;\n    overflow-x: auto;\n    background: var(--solid-chrome);\n    font-size: 0.875rem;\n    line-height: 1.5;\n    tab-size: 2;\n  }\n  .solid-prose pre code {\n    padding: 0;\n    background: none;\n    font-size: inherit;\n  }\n\n  .solid-prose table {\n    border-collapse: collapse;\n    font-size: 0.9375rem;\n    font-variant-numeric: tabular-nums;\n  }\n  .solid-prose :is(th, td) {\n    padding: 0.5em 1em 0.5em 0;\n    border-block-end: 1px solid var(--solid-divider);\n    text-align: start;\n    vertical-align: top;\n  }\n  .solid-prose th {\n    border-block-end: 2px solid var(--solid-text);\n    font-weight: var(--solid-semibold);\n  }\n  .solid-prose caption {\n    padding-block-end: 0.5em;\n    color: var(--solid-muted);\n    font-size: 0.875rem;\n    text-align: start;\n  }\n  .solid-prose-scroll {\n    max-inline-size: 100%;\n    overflow-x: auto;\n  }\n  .solid-prose-scroll:focus-visible {\n    outline: 2px solid var(--solid-focus);\n    outline-offset: 2px;\n  }\n\n  .solid-prose :is(img, video, svg, canvas) {\n    max-inline-size: 100%;\n    block-size: auto;\n  }\n  .solid-prose figure {\n    margin-inline: 0;\n  }\n  .solid-prose figcaption {\n    margin-block-start: 0.5em;\n    color: var(--solid-muted);\n    font-size: 0.875rem;\n  }\n  .solid-prose hr {\n    block-size: 0;\n    margin-block: 2em;\n    border: 0;\n    border-block-start: 1px solid var(--solid-divider);\n  }\n  .solid-prose mark {\n    background: color-mix(in srgb, var(--solid-accent) 35%, transparent);\n    color: inherit;\n  }\n  .solid-prose small {\n    font-size: 0.875em;\n  }\n}\n', "solid-title-edit": "/* The line height of the heading around an editable title, as a length. */\n@property --solid-title-line {\n  syntax: '<length>';\n  inherits: true;\n  initial-value: 0px;\n}\n/* The field's fill while pointed at or focused, so it can fade. */\n@property --solid-title-fill {\n  syntax: '<color>';\n  inherits: false;\n  initial-value: transparent;\n}\n@layer component {\n  /* An editable title. More in docs/title-edit.md. */\n  .solid-title-input {\n    box-sizing: content-box;\n    display: inline-block;\n    field-sizing: content;\n    inline-size: auto;\n    min-inline-size: 3ch;\n    max-inline-size: calc(100% - 0.5rem);\n    /* A title's tight leading would clip descenders, as a field clips its\n     * text to its own line. More in docs/title-edit.md. */\n    block-size: 1lh;\n    margin-block: calc((var(--solid-title-line) - 1lh) / 2) 0;\n    margin-inline: -0.25rem;\n    padding: 0 0.25rem;\n    border: 0;\n    border-radius: 0;\n    outline: none;\n    background: linear-gradient(var(--solid-title-fill), var(--solid-title-fill))\n      bottom / 100% calc(100% - (1lh - var(--solid-title-line)) / 2) no-repeat;\n    color: inherit;\n    font: inherit;\n    letter-spacing: inherit;\n    line-height: 1.3;\n    text-overflow: ellipsis;\n    vertical-align: baseline;\n    transition: --solid-title-fill var(--solid-duration) var(--solid-ease);\n  }\n  :has(> .solid-title-input) {\n    --solid-title-line: 1lh;\n  }\n  /* Without field-sizing, the field takes the heading's width. */\n  @supports not (field-sizing: content) {\n    .solid-title-input {\n      inline-size: calc(100% - 0.5rem);\n    }\n  }\n  .solid-title-input::placeholder {\n    color: var(--solid-muted);\n    opacity: 1;\n  }\n  .solid-title-input:hover {\n    --solid-title-fill: var(--solid-selected);\n  }\n  /* A text field always counts as keyboard focused, so the background and\n   * the accent line mark focus here, without an outline as well. */\n  .solid-title-input:focus {\n    --solid-title-fill: var(--solid-selected);\n    box-shadow: inset 0 -3px var(--solid-accent-text);\n  }\n  .solid-title-input:read-only {\n    --solid-title-fill: transparent;\n    box-shadow: none;\n    cursor: default;\n  }\n  @media (forced-colors: active) {\n    .solid-title-input:focus { outline: 2px solid Highlight; }\n  }\n}\n", "solid-breadcrumbs": `@layer component {
  /* Breadcrumbs. More in docs/breadcrumbs.md. */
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
`, "solid-menu": "@layer component {\n  /* An anchored menu. More in docs/menu.md. */\n  .solid-menu-scope {\n    anchor-scope: --solid-menu;\n  }\n  .solid-menu-trigger {\n    anchor-name: --solid-menu;\n  }\n  .solid-menu {\n    box-sizing: border-box;\n    min-inline-size: 12rem;\n    max-inline-size: min(24rem, calc(100vw - 1rem));\n    max-block-size: calc(100dvh - 1rem);\n    margin: auto;\n    padding: 0.5rem 0;\n    border: 0;\n    background: var(--solid-chrome);\n    color: var(--solid-text);\n    box-shadow: var(--solid-popup-elevation);\n    overflow: auto;\n    transition-property: opacity, translate;\n    transition-duration: var(--solid-duration-exit);\n    transition-timing-function: var(--solid-ease-exit);\n    opacity: 0;\n    translate: 0 -0.5rem;\n  }\n  /* Fade out in the top layer where the browser can keep it there (overlay);\n   * elsewhere the menu closes at once rather than showing in the page. */\n  @supports (overlay: auto) {\n    .solid-menu {\n      transition-property: opacity, translate, display, overlay;\n      transition-behavior: allow-discrete;\n    }\n  }\n  .solid-menu:popover-open {\n    opacity: 1;\n    translate: none;\n    transition-duration: var(--solid-duration);\n    transition-timing-function: var(--solid-ease);\n  }\n  @starting-style {\n    .solid-menu:popover-open {\n      opacity: 0;\n      translate: 0 -0.5rem;\n    }\n  }\n  .solid-menu > ul {\n    margin: 0;\n    padding: 0;\n    list-style: none;\n  }\n  .solid-menu li {\n    margin: 0;\n    padding: 0;\n  }\n  .solid-menu-heading {\n    margin: 0;\n    padding: 0.25rem 1rem 0.125rem;\n    font-size: 0.9375rem;\n    color: var(--solid-muted);\n    text-transform: lowercase;\n  }\n  .solid-menu > ul + :is(ul, .solid-menu-heading) {\n    margin-block-start: 0.5rem;\n    padding-block-start: 0.5rem;\n    border-block-start: 1px solid var(--solid-divider);\n  }\n  .solid-menu-item {\n    display: flex;\n    align-items: center;\n    gap: 0.75rem;\n    box-sizing: border-box;\n    inline-size: 100%;\n    min-block-size: var(--solid-target);\n    margin: 0;\n    padding: 0.375rem 1rem;\n    border: 0;\n    background: transparent;\n    color: inherit;\n    font: inherit;\n    font-size: 1.125rem;\n    line-height: 1.2;\n    text-align: start;\n    text-decoration: none;\n    text-transform: lowercase;\n    cursor: pointer;\n  }\n  .solid-menu-item:hover,\n  .solid-menu-item:focus-visible {\n    background: var(--solid-selected);\n  }\n  .solid-menu-item:focus-visible {\n    outline-offset: -3px;\n  }\n  .solid-menu-item[aria-current]:not([aria-current='false']) {\n    color: var(--solid-accent-text);\n  }\n  .solid-menu-item:disabled {\n    opacity: 0.4;\n    cursor: default;\n  }\n  @media (forced-colors: active) {\n    .solid-menu { border: 1px solid CanvasText; }\n  }\n}\n\n@supports (position-area: block-end) {\n  @layer component {\n    .solid-menu {\n      position-anchor: --solid-menu;\n      position-area: block-end span-inline-end;\n      position-try-fallbacks: flip-inline, flip-block, flip-block flip-inline;\n      inset: auto;\n      margin: 0;\n    }\n    /* On a phone the menu spans the screen, like the application bar menu. */\n    @media (max-width: 480px) {\n      .solid-menu {\n        position-area: block-end span-all;\n        position-try-fallbacks: flip-block;\n        justify-self: stretch;\n        /* Popovers default to fit-content; let the area set the width. */\n        inline-size: auto;\n        max-inline-size: none;\n      }\n    }\n  }\n}\n", "solid-toolbar": `@layer component {
  /* A floating toolbar for commands on a selection, such as text formatting.
   * More in docs/toolbar.md. */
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
  /* A field with a button right after it, such as showing a password. More
   * in docs/field.md. */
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
`, "solid-choices": "@layer component {\n  /* An on/off switch for a setting that takes effect at once. More in\n   * docs/choices.md. */\n  .solid-switch-field {\n    display: grid;\n    grid-template-columns: minmax(0, 1fr) auto;\n    align-items: center;\n    gap: 0 0.75rem;\n    margin: 0;\n    cursor: pointer;\n  }\n  .solid-switch-label {\n    grid-column: 1 / -1;\n    font-size: 0.9375rem;\n    color: var(--solid-muted);\n  }\n  .solid-switch-state {\n    font-size: 1.375rem;\n    font-weight: var(--solid-light);\n    line-height: var(--solid-target);\n  }\n  .solid-switch-state::before {\n    content: attr(data-off);\n  }\n  .solid-switch-field:has(.solid-switch:checked) .solid-switch-state::before {\n    content: attr(data-on);\n  }\n  .solid-switch {\n    appearance: none;\n    box-sizing: border-box;\n    flex: none;\n    inline-size: 3.5rem;\n    block-size: 1.75rem;\n    margin: 0;\n    border: var(--solid-stroke) solid var(--solid-text);\n    background-color: transparent;\n    /* The thumb: a bar in the text colour at the start, or the end when on. */\n    background-image: linear-gradient(var(--solid-text) 0 0);\n    background-repeat: no-repeat;\n    background-size: 0.875rem 100%;\n    background-position: left center;\n    cursor: pointer;\n    transition:\n      background-position var(--solid-duration) var(--solid-ease),\n      background-color var(--solid-duration) var(--solid-ease);\n  }\n  .solid-switch:dir(rtl) {\n    background-position: right center;\n  }\n  .solid-switch:checked {\n    border-color: var(--solid-accent-text);\n    background-color: var(--solid-accent);\n    background-image: linear-gradient(var(--solid-on-accent) 0 0);\n    background-position: right center;\n  }\n  .solid-switch:checked:dir(rtl) {\n    background-position: left center;\n  }\n  .solid-switch:disabled,\n  .solid-switch-field:has(.solid-switch:disabled) {\n    opacity: 0.4;\n    cursor: default;\n  }\n  @media (forced-colors: active) {\n    .solid-switch { appearance: auto; }\n  }\n\n  /* A slider for a value on a range where an approximate value is fine. More\n   * in docs/choices.md. */\n  .solid-slider {\n    appearance: none;\n    display: block;\n    inline-size: 100%;\n    block-size: var(--solid-target);\n    margin: 0;\n    padding: 0;\n    border: 0;\n    outline: none;\n    background: transparent;\n    cursor: pointer;\n  }\n  .solid-slider:focus-visible {\n    outline: 2px solid var(--solid-focus);\n    outline-offset: 2px;\n  }\n  .solid-slider::-webkit-slider-runnable-track {\n    block-size: 0.75rem;\n    background: linear-gradient(to right, var(--solid-accent-text) var(--solid-value, 0%), var(--solid-chrome) 0);\n  }\n  .solid-slider:dir(rtl)::-webkit-slider-runnable-track {\n    background: linear-gradient(to left, var(--solid-accent-text) var(--solid-value, 0%), var(--solid-chrome) 0);\n  }\n  .solid-slider::-webkit-slider-thumb {\n    appearance: none;\n    inline-size: 0.75rem;\n    block-size: 1.75rem;\n    margin-block-start: -0.5rem;\n    border: 0;\n    border-radius: 0;\n    background: var(--solid-text);\n  }\n  .solid-slider::-moz-range-track {\n    block-size: 0.75rem;\n    background: var(--solid-chrome);\n  }\n  .solid-slider::-moz-range-progress {\n    block-size: 0.75rem;\n    background: var(--solid-accent-text);\n  }\n  .solid-slider::-moz-range-thumb {\n    inline-size: 0.75rem;\n    block-size: 1.75rem;\n    border: 0;\n    border-radius: 0;\n    background: var(--solid-text);\n  }\n  .solid-slider:disabled {\n    opacity: 0.4;\n    cursor: default;\n  }\n  .solid-slider-value {\n    font-size: 1.375rem;\n    font-weight: var(--solid-light);\n  }\n\n  /* A checklist: choose several items from a list, each row with a checkbox,\n   * its name and an optional detail. */\n  .solid-checklist {\n    margin: 0;\n    padding: 0;\n    list-style: none;\n  }\n  .solid-checklist > li {\n    margin: 0;\n  }\n  .solid-check-row {\n    display: flex;\n    align-items: center;\n    gap: 0.75rem;\n    margin: 0;\n    min-block-size: var(--solid-target);\n    padding: 0.375rem 0.5rem;\n    font-size: 1.375rem;\n    font-weight: var(--solid-light);\n    line-height: 1.25;\n    cursor: pointer;\n  }\n  .solid-check-row:hover {\n    background: var(--solid-selected);\n  }\n  .solid-check-text {\n    display: grid;\n    min-inline-size: 0;\n    overflow-wrap: anywhere;\n  }\n}\n", "solid-record-head": "@layer component {\n  /* A record's head: its picture, square as a tile, beside its title.\n   * Markup and use: docs/record-head.md. */\n  .solid-record-head {\n    --solid-record-picture: 6.5rem;\n    display: grid;\n    grid-template-columns: auto minmax(0, 1fr);\n    align-items: end;\n    gap: 1rem;\n    margin-block: 0.5rem 1rem;\n  }\n  .solid-record-picture {\n    box-sizing: border-box;\n    display: grid;\n    place-items: center;\n    inline-size: var(--solid-record-picture);\n    block-size: var(--solid-record-picture);\n    object-fit: cover;\n    background: var(--solid-picture-background, var(--solid-chrome));\n    color: var(--solid-picture-text, var(--solid-text));\n    font-size: calc(var(--solid-record-picture) * 5 / 13);\n    font-weight: var(--solid-light);\n    line-height: 1;\n  }\n  /* Initials stay out of the text, as on rows. */\n  .solid-record-picture::before {\n    content: attr(data-initials);\n  }\n  .solid-record-picture-plain {\n    background: var(--solid-picture-background, var(--solid-close-surface));\n  }\n  .solid-record-titles {\n    min-inline-size: 0;\n  }\n  .solid-record-titles > .solid-section-title {\n    margin-block: 0;\n    overflow-wrap: anywhere;\n  }\n  .solid-record-subtitle,\n  .solid-record-aside {\n    margin: 0.25rem 0 0;\n  }\n  .solid-record-aside {\n    color: var(--solid-muted);\n    font-size: 0.9375rem;\n  }\n\n  @media (forced-colors: active) {\n    .solid-record-picture {\n      outline: 1px solid CanvasText;\n      outline-offset: -1px;\n    }\n  }\n}\n", "solid-action-rows": "@layer component {\n  /* Rows that act: the verb, with what it uses below it, as on a phone.\n   * Markup and use: docs/action-rows.md. */\n  .solid-action-rows {\n    margin-block: 0 1rem;\n  }\n  .solid-action-rows .solid-row {\n    font-size: 1.25rem;\n  }\n}\n", "solid-record": "@layer component {\n  /* Editable record: lines of a property and its value that read as text\n   * until edited. Markup and use: docs/record.md. */\n  .solid-record {\n    --solid-record-prop: 10rem;\n    --solid-record-prop-narrow: 6.5rem;\n    container: solid-record / inline-size;\n  }\n  .solid-record-group {\n    margin-block: 1.25rem;\n  }\n  /* A container doesn't collapse margins: the page spaces the record. */\n  .solid-record > .solid-record-group:first-child {\n    margin-block-start: 0;\n  }\n  .solid-record > .solid-record-group:last-child {\n    margin-block-end: 0;\n  }\n  .solid-record-heading {\n    margin: 0 0 0.5rem;\n    color: var(--solid-muted);\n    font-size: 1rem;\n    font-weight: 400;\n    text-transform: lowercase;\n  }\n  .solid-record-line {\n    display: grid;\n    grid-template-columns: minmax(0, var(--solid-record-prop)) minmax(0, 1fr) auto auto;\n    align-items: baseline;\n    column-gap: 0.75rem;\n  }\n  /* Notes and anything else after the value go below it. */\n  .solid-record-line > :nth-child(n + 3):not(.solid-record-follow, .solid-record-remove) {\n    grid-column: 2 / -1;\n    min-inline-size: 0;\n  }\n  /* Another app's view of the value, in line with its text. */\n  .solid-record-line > .solid-embed-slot {\n    margin-inline-start: 0.375rem;\n  }\n  .solid-record-follow { grid-column: 3; }\n  .solid-record-remove { grid-column: 4; }\n\n  .solid-record :is(.solid-record-prop, .solid-record-value) {\n    box-sizing: border-box;\n    min-inline-size: 0;\n    min-block-size: 2.25rem;\n    margin: 0;\n    padding: 0.25rem 0.375rem;\n    border: 0;\n    border-radius: 0;\n    outline: none;\n    background: transparent;\n    color: inherit;\n    font: inherit;\n    transition: background-color var(--solid-duration) var(--solid-ease);\n  }\n  .solid-record .solid-record-prop {\n    color: var(--solid-muted);\n    font-size: 0.9375rem;\n  }\n  .solid-record :is(span, label).solid-record-prop {\n    display: flex;\n    align-items: center;\n  }\n  .solid-record .solid-record-value {\n    inline-size: 100%;\n    font-size: 1.125rem;\n    overflow-wrap: anywhere;\n  }\n  .solid-record :is(input, textarea).solid-record-prop {\n    inline-size: 100%;\n  }\n  .solid-record :is(input, textarea):is(.solid-record-prop, .solid-record-value):hover {\n    box-shadow: inset 0 -1px var(--solid-divider);\n  }\n  /* A text field always counts as keyboard focused: no outline as well. */\n  .solid-record :is(input, textarea):is(.solid-record-prop, .solid-record-value):focus {\n    background: var(--solid-selected);\n    box-shadow: inset 0 -2px var(--solid-accent-text);\n  }\n  .solid-record :is(input, textarea):is(.solid-record-prop, .solid-record-value):read-only {\n    box-shadow: none;\n    cursor: default;\n  }\n  .solid-record :is(.solid-record-prop, .solid-record-value)::placeholder {\n    color: var(--solid-muted);\n    opacity: 0.7;\n  }\n\n  .solid-record-locked > .solid-record-value {\n    display: flex;\n    align-items: center;\n    gap: 0.5rem;\n  }\n  .solid-record-locked > .solid-record-value > svg {\n    flex: none;\n    inline-size: 1rem;\n    block-size: 1rem;\n    color: var(--solid-muted);\n  }\n\n  .solid-record-note {\n    margin: 0 0 0.25rem 0.375rem;\n    color: var(--solid-muted);\n    font-size: 0.875rem;\n  }\n\n  .solid-record :is(.solid-record-follow, .solid-record-remove) {\n    align-self: center;\n    display: inline-flex;\n    align-items: center;\n    justify-content: center;\n    gap: 0.375rem;\n    min-inline-size: 2.25rem;\n    min-block-size: 2.25rem;\n    margin: 0;\n    padding: 0;\n    border: 0;\n    background: transparent;\n    font: inherit;\n    cursor: pointer;\n  }\n  .solid-record-follow {\n    color: var(--solid-accent-text);\n    font-size: 0.875rem;\n    text-decoration: none;\n    white-space: nowrap;\n  }\n  .solid-record-follow:hover > .solid-record-follow-name {\n    text-decoration: underline;\n  }\n  .solid-record-remove {\n    color: var(--solid-muted);\n  }\n  .solid-record :is(.solid-record-follow, .solid-record-remove):hover {\n    background: var(--solid-selected);\n  }\n  .solid-record :is(.solid-record-follow, .solid-record-remove):focus-visible {\n    outline-offset: -2px;\n  }\n  .solid-record :is(.solid-record-follow, .solid-record-remove) > svg {\n    flex: none;\n  }\n  .solid-record-follow-name {\n    padding-inline-end: 0.375rem;\n  }\n\n  .solid-record-add {\n    display: inline-flex;\n    align-items: center;\n    gap: 0.375rem;\n    min-block-size: var(--solid-target);\n    margin: 0;\n    padding: 0;\n    border: 0;\n    background: none;\n    color: var(--solid-accent-text);\n    font: inherit;\n    font-size: 0.9375rem;\n    text-transform: lowercase;\n    cursor: pointer;\n  }\n  .solid-record-add > svg {\n    flex: none;\n  }\n  .solid-record-add:hover {\n    text-decoration: underline;\n  }\n\n  @media (pointer: coarse) {\n    .solid-record :is(.solid-record-prop, .solid-record-value, .solid-record-follow, .solid-record-remove) {\n      min-block-size: var(--solid-target);\n    }\n    .solid-record :is(.solid-record-follow, .solid-record-remove) {\n      min-inline-size: var(--solid-target);\n    }\n  }\n\n  /* Narrow: the follow link keeps only its arrow. */\n  @container solid-record (max-width: 30rem) {\n    .solid-record-line {\n      grid-template-columns: minmax(0, var(--solid-record-prop-narrow)) minmax(0, 1fr) auto auto;\n      column-gap: 0.25rem;\n    }\n    .solid-record-follow-name {\n      position: absolute;\n      inline-size: 1px;\n      block-size: 1px;\n      margin: -1px;\n      padding: 0;\n      overflow: hidden;\n      clip-path: inset(50%);\n      white-space: nowrap;\n    }\n  }\n\n  @media (forced-colors: active) {\n    .solid-record :is(input, textarea):is(.solid-record-prop, .solid-record-value):focus {\n      outline: 2px solid Highlight;\n    }\n  }\n}\n", "solid-colour-picker": "@layer component {\n  /* Colour picker: the palette's colours as tiles, any other colour after\n   * them, and a last tile that opens the device's own colour dialog.\n   * Markup and use: docs/colour-picker.md. */\n  .solid-colour-picker {\n    min-inline-size: 0;\n    margin: 0;\n    padding: 0;\n    border: 0;\n  }\n  .solid-colours {\n    display: grid;\n    grid-template-columns: repeat(auto-fill, var(--solid-target));\n    gap: 0.25rem;\n    max-inline-size: calc(7 * var(--solid-target) + 6 * 0.25rem);\n  }\n  .solid-colour {\n    position: relative;\n    margin: 0;\n    display: grid;\n    place-items: center;\n    inline-size: var(--solid-target);\n    block-size: var(--solid-target);\n    background: var(--solid-colour);\n    /* The check on a tile: black or white, whichever reads better. */\n    color: oklch(from var(--solid-colour) clamp(0, (0.565 - l) * 1000, 1) 0 0);\n    cursor: pointer;\n  }\n  .solid-colour > input {\n    position: absolute;\n    inset: 0;\n    inline-size: 100%;\n    block-size: 100%;\n    margin: 0;\n    padding: 0;\n    border: 0;\n    opacity: 0;\n    cursor: pointer;\n  }\n  .solid-colour:has(> input:checked) {\n    outline: 2px solid var(--solid-text);\n    outline-offset: 2px;\n  }\n  .solid-colour:has(> input:checked)::after {\n    content: '';\n    inline-size: 0.5rem;\n    block-size: 1rem;\n    border-block-end: 3px solid currentColor;\n    border-inline-end: 3px solid currentColor;\n    rotate: 45deg;\n    translate: 0 -0.125rem;\n  }\n  .solid-colour:has(> input:focus-visible) {\n    outline: 3px solid var(--solid-focus);\n    outline-offset: 2px;\n  }\n  /* A colour from outside the palette shows its edge on a page of the same\n   * colour. */\n  .solid-colour-added {\n    box-shadow: inset 0 0 0 1px var(--solid-divider);\n  }\n  .solid-colour-other {\n    --solid-colour: transparent;\n    color: var(--solid-text);\n    box-shadow: inset 0 0 0 1px var(--solid-divider);\n  }\n  .solid-colour-other:hover {\n    background: var(--solid-selected);\n  }\n  .solid-colour-other > svg {\n    inline-size: 1.25rem;\n    block-size: 1.25rem;\n  }\n\n  @media (forced-colors: active) {\n    .solid-colour {\n      forced-color-adjust: none;\n      outline: 1px solid CanvasText;\n    }\n    .solid-colour:has(> input:checked) {\n      outline: 3px solid Highlight;\n    }\n  }\n}\n", "solid-form": "@layer component {\n  /* A group of related fields in a longer form, under a short heading. */\n  .solid-form-group {\n    display: grid;\n    gap: var(--solid-gap);\n    min-inline-size: 0;\n    margin: 0;\n    padding: 0;\n    border: 0;\n  }\n  .solid-form-group + .solid-form-group {\n    margin-block-start: calc(var(--solid-gap) * 1.5);\n  }\n  .solid-form-title {\n    margin: 0 0 0.25rem;\n    padding: 0;\n    font-size: 1.375rem;\n    font-weight: var(--solid-light);\n    line-height: 1.25;\n  }\n\n  /* Repeated values, such as several email addresses. The script adds and\n   * removes rows from a <template>; without it the rows are plain fields. */\n  .solid-value-list {\n    display: grid;\n    gap: 0.5rem;\n    margin: 0;\n    padding: 0;\n    list-style: none;\n  }\n  .solid-value-row {\n    display: flex;\n    align-items: center;\n    gap: 0.25rem;\n    margin: 0;\n  }\n  .solid-value-row > .solid-control {\n    flex: 1;\n  }\n  .solid-value-add {\n    justify-self: start;\n  }\n\n  /* Choose files: the native file field, with its button drawn like ours. */\n  .solid-file {\n    display: block;\n    inline-size: auto;\n    max-inline-size: 100%;\n    block-size: auto;\n    margin: 0;\n    padding: 0;\n    border: 0;\n    outline: none;\n    background: none;\n    font: inherit;\n    color: var(--solid-muted);\n  }\n  .solid-file:focus-visible {\n    outline: 2px solid var(--solid-focus);\n    outline-offset: 2px;\n  }\n  .solid-file::file-selector-button {\n    min-block-size: var(--solid-target);\n    margin-inline-end: 0.75rem;\n    padding: 0.4375rem 1.25rem;\n    border: var(--solid-stroke) solid var(--solid-text);\n    border-radius: 0;\n    background: transparent;\n    color: var(--solid-text);\n    font: inherit;\n    font-weight: var(--solid-semibold);\n    cursor: pointer;\n  }\n  .solid-file:hover::file-selector-button {\n    background: var(--solid-selected);\n  }\n\n  /* Labelled values: a record shown rather than edited. Each label sits above\n   * its value, in the quieter label style of the form. */\n  .solid-properties {\n    display: grid;\n    gap: 0.75rem;\n    margin: 0;\n  }\n  .solid-property {\n    display: grid;\n    gap: 0.125rem;\n    min-inline-size: 0;\n  }\n  .solid-property > dt {\n    font-size: 0.9375rem;\n    color: var(--solid-muted);\n  }\n  .solid-property > dd {\n    margin: 0;\n    font-size: 1.125rem;\n    overflow-wrap: anywhere;\n  }\n}\n", "solid-grouped-list": `@layer component {
  /* Group headings in the accent colour; rows lead with large light type. */
  .solid-group-title {
    margin: 1.25rem 0 0.25rem;
    font: var(--solid-light) 1.75rem/1.2 var(--solid-font);
    color: var(--solid-accent-text);
    text-transform: lowercase;
  }
  /* A group that opens and closes. More in docs/grouped-list.md. */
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
   * type, where people scan by kind. More in docs/grouped-list.md. */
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
  /* A row can lead with a picture instead, such as a person's photo. More in
   * docs/grouped-list.md. */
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
    background: var(--solid-picture-background, var(--solid-chrome));
    color: var(--solid-picture-text, var(--solid-text));
    font-size: 1.125rem;
    font-weight: var(--solid-light);
    line-height: 1;
  }
  .solid-row > .solid-row-picture::before {
    content: attr(data-initials);
  }
  .solid-row > .solid-row-picture-plain {
    background: var(--solid-picture-background, var(--solid-close-surface));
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
`, "solid-comments": '@layer component {\n  /* Threaded comments built on native details/summary. More in docs/comments.md. */\n  .solid-comments-head {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: baseline;\n    justify-content: space-between;\n    gap: 0.5rem;\n    margin-block-end: 0.5rem;\n  }\n  .solid-comments-head > .solid-group-title {\n    margin: 0.5rem 0 0;\n  }\n\n  .solid-comments {\n    --solid-comment-indent: 1rem;\n    --solid-comment-measure: 42rem;\n    list-style: none;\n    margin: 0;\n    padding: 0;\n  }\n  .solid-comments:not(:has(> li)) {\n    display: none;\n  }\n  .solid-comment-item {\n    margin: 0;\n    padding-block: 0.375rem;\n  }\n  .solid-comments > .solid-comment-item + .solid-comment-item {\n    margin-block-start: 0.25rem;\n  }\n\n  /* Indent nested replies with quiet whitespace; reveal one guide line on\n   * hover or focus of the comment header or text to preview its replies. */\n  .solid-comment > .solid-comments {\n    margin-block-start: 0.25rem;\n    padding-inline-start: calc(var(--solid-comment-indent) - 2px);\n    border-inline-start: 2px solid transparent;\n    transition: border-color var(--solid-duration) var(--solid-ease);\n  }\n  .solid-comment:has(\n    > .solid-comment-summary:is(:hover, :focus-visible),\n    > .solid-comment-body:hover\n  ) > .solid-comments {\n    border-inline-start-color: var(--solid-accent-text);\n  }\n\n  /* Stop indenting past five levels on wide screens; negative margin cancels\n   * the guide padding so deep replies align cleanly with zero pixel drift. */\n  .solid-comments .solid-comments .solid-comments .solid-comments .solid-comments .solid-comments .solid-comments {\n    margin-inline-start: -0.5rem;\n    padding-inline-start: calc(0.5rem - 2px);\n  }\n\n  .solid-comment {\n    margin: 0;\n  }\n  .solid-comment-summary {\n    display: inline-flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 0.5rem;\n    max-inline-size: 100%;\n    min-block-size: var(--solid-target);\n    padding: 0.25rem 0.375rem 0.25rem 0;\n    color: var(--solid-muted);\n    font-size: 0.875rem;\n    line-height: 1.35;\n    list-style: none;\n    cursor: pointer;\n  }\n  .solid-comment-summary::-webkit-details-marker {\n    display: none;\n  }\n  /* Flat square disclosure tile: minus when open, plus when collapsed. */\n  .solid-comment-summary::before {\n    content: "\u2212";\n    display: inline-grid;\n    place-items: center;\n    inline-size: 1.5rem;\n    block-size: 1.5rem;\n    flex: none;\n    background: var(--solid-chrome);\n    color: var(--solid-text);\n    font-size: 0.875rem;\n    line-height: 1;\n  }\n  .solid-comment:not([open]) > .solid-comment-summary::before {\n    content: "+";\n  }\n  .solid-comment-summary:hover,\n  .solid-comment-summary:focus-visible {\n    color: var(--solid-accent-text);\n  }\n  .solid-comment-summary:hover .solid-comment-author,\n  .solid-comment-summary:focus-visible .solid-comment-author {\n    color: inherit;\n  }\n  .solid-comment-summary:focus-visible {\n    outline: 2px solid var(--solid-focus);\n    outline-offset: 2px;\n  }\n\n  .solid-comment-author {\n    color: var(--solid-text);\n    font-weight: var(--solid-semibold);\n  }\n  /* Shown automatically once comments share the capped indent column (level 5+\n   * on wide screens, level 3+ on phones) so parent context stays clear. */\n  .solid-comment-reply-to {\n    display: none;\n    overflow-wrap: anywhere;\n  }\n  .solid-comment-reply-to::before {\n    content: "\u21B3 " / "in reply to ";\n  }\n  .solid-comments .solid-comments .solid-comments .solid-comments .solid-comments .solid-comments .solid-comment-reply-to:not(:empty) {\n    display: inline;\n  }\n\n  .solid-comment-meta {\n    overflow-wrap: anywhere;\n  }\n  .solid-comment-meta:empty {\n    display: none;\n  }\n  /* Collapsed reply hint appears only while the details element is closed. */\n  .solid-comment-collapsed {\n    display: none;\n    color: var(--solid-accent-text);\n  }\n  .solid-comment:not([open]) > .solid-comment-summary > .solid-comment-collapsed:not(:empty) {\n    display: inline;\n  }\n\n  .solid-comment-body {\n    max-inline-size: var(--solid-comment-measure);\n    margin-block-start: 0.125rem;\n    color: var(--solid-text);\n    line-height: 1.5;\n    overflow-wrap: anywhere;\n  }\n  .solid-comment-body > :first-child {\n    margin-block-start: 0;\n  }\n  .solid-comment-body > :last-child {\n    margin-block-end: 0;\n  }\n  .solid-comment-body p {\n    margin-block: 0.625em;\n  }\n  .solid-comment-body a {\n    color: var(--solid-accent-text);\n    overflow-wrap: anywhere;\n  }\n  .solid-comment-body blockquote {\n    margin: 0.625em 0;\n    padding-inline-start: 0.75rem;\n    border-inline-start: 2px solid var(--solid-divider);\n    color: var(--solid-muted);\n  }\n  .solid-comment-body pre {\n    overflow-x: auto;\n    max-inline-size: 100%;\n    margin-block: 0.625em;\n    padding: 0.625rem 0.75rem;\n    background: var(--solid-chrome);\n    font-size: 0.875rem;\n    line-height: 1.45;\n  }\n  .solid-comment-body code {\n    font-family: ui-monospace, "Cascadia Code", Consolas, monospace;\n    font-size: 0.9em;\n  }\n  .solid-comment-body pre code {\n    font-size: inherit;\n  }\n\n  /* Phones cap indentation at three levels and reveal reply-to from level 3+. */\n  @media (max-width: 30rem) {\n    .solid-comments {\n      --solid-comment-indent: 0.75rem;\n    }\n    .solid-comments .solid-comments .solid-comments .solid-comments .solid-comments {\n      margin-inline-start: -0.5rem;\n      padding-inline-start: calc(0.5rem - 2px);\n    }\n    .solid-comments .solid-comments .solid-comments .solid-comments .solid-comment-reply-to:not(:empty) {\n      display: inline;\n    }\n  }\n  @media (forced-colors: active) {\n    .solid-comment-summary::before {\n      border: 1px solid ButtonText;\n    }\n    .solid-comment:has(\n      > .solid-comment-summary:is(:hover, :focus-visible),\n      > .solid-comment-body:hover\n    ) > .solid-comments {\n      border-inline-start-color: Highlight;\n    }\n  }\n}\n', "solid-pivot": "@layer component {\n  /* Tabs. More in docs/pivot.md. */\n  /* Headers size to the pivot's own width, not the screen's: a pivot in a\n   * list pane beside its detail is as narrow as one on a phone. */\n  .solid-pivot {\n    min-inline-size: 0;\n    container-type: inline-size;\n  }\n  .solid-pivot-headers {\n    display: flex;\n    flex-wrap: nowrap;\n    gap: 1.25rem;\n    overflow-x: auto;\n    scrollbar-width: none;\n    padding-block: 0.25rem;\n  }\n  .solid-pivot-header {\n    flex: none;\n    min-block-size: var(--solid-target);\n    color: var(--solid-muted);\n    font-size: clamp(1.25rem, 6.5cqi, 2.5rem);\n    font-weight: var(--solid-light);\n    line-height: 1.2;\n    text-decoration: none;\n    text-transform: lowercase;\n    transition: color var(--solid-duration) var(--solid-ease);\n  }\n  .solid-pivot-header:is(:hover, :link, :visited):not([aria-selected='true']) {\n    color: var(--solid-muted);\n  }\n  .solid-pivot-header:hover {\n    text-decoration: none;\n  }\n  .solid-pivot-header[aria-selected='true'],\n  .solid-pivot-header[aria-selected='true']:is(:link, :visited) {\n    color: var(--solid-text);\n  }\n  /* Before the script marks one, the first header is the current one. */\n  .solid-pivot:not(:has(> .solid-pivot-panel:target, > .solid-pivot-panel :target)) .solid-pivot-header:first-child:not([aria-selected]) {\n    color: var(--solid-text);\n  }\n  .solid-pivot-header:focus-visible {\n    outline-offset: 0;\n  }\n  .solid-pivot-panel {\n    padding-block-start: var(--solid-gap);\n    /* Sideways swipes switch tabs; vertical ones scroll. */\n    touch-action: pan-y;\n  }\n  .solid-pivot-panel:focus {\n    outline: none;\n  }\n  .solid-pivot-panel:focus-visible {\n    outline: 2px solid var(--solid-focus);\n    outline-offset: 2px;\n  }\n  /* Show the panel that is or holds the target, otherwise the first.\n   * Local pivots (data-solid-pivot-ready) switch panels with hidden instead. */\n  .solid-pivot:not([data-solid-pivot-ready]):has(> .solid-pivot-panel:target, > .solid-pivot-panel :target) > .solid-pivot-panel:not(:target, :has(:target)),\n  .solid-pivot:not([data-solid-pivot-ready]):not(:has(> .solid-pivot-panel:target, > .solid-pivot-panel :target)) > .solid-pivot-panel ~ .solid-pivot-panel {\n    display: none;\n  }\n}\n\n/* Switching panels with a view transition (set up by the script). More in\n * docs/pivot.md. */\n@layer component {\n  @keyframes solid-pivot-out {\n    to { opacity: 0; translate: calc(-1 * var(--solid-pivot-shift, 3rem)) 0; }\n  }\n  @keyframes solid-pivot-in {\n    from { opacity: 0; translate: var(--solid-pivot-shift, 3rem) 0; }\n  }\n  :root[data-solid-pivot]::view-transition-old(solid-pivot-panel) {\n    animation: var(--solid-duration-exit, 0.175s) var(--solid-ease-exit, cubic-bezier(0.4, 0, 1, 1)) both solid-pivot-out;\n    mix-blend-mode: normal;\n  }\n  :root[data-solid-pivot]::view-transition-new(solid-pivot-panel) {\n    animation: var(--solid-duration, 0.25s) var(--solid-ease, cubic-bezier(0.1, 0.9, 0.2, 1)) both solid-pivot-in;\n    mix-blend-mode: normal;\n  }\n}\n", "solid-collections": "@layer component {\n  /* Collection colours. More in docs/collections.md. */\n  .solid-collection-text {\n    /* The accent class on this element changes the fill; derive the shade\n     * for text from it here, as the theme does for the page. */\n    --solid-accent-text: light-dark(\n      oklch(from var(--solid-accent) min(l, 0.46) c h),\n      oklch(from var(--solid-accent) max(l, 0.72) c h)\n    );\n    color: var(--solid-accent-text);\n  }\n\n  /* Which collection a value on a combined record comes from: its name,\n   * under the value. More in docs/collections.md. */\n  .solid-collection-source {\n    display: block;\n    color: var(--solid-muted);\n    font-size: 0.875rem;\n    font-weight: normal;\n  }\n  .solid-collection-source.solid-collection-text {\n    color: var(--solid-accent-text);\n  }\n}\n", "solid-row-actions": "@layer component {\n  /* A row with its own actions. More in docs/row-actions.md. */\n  .solid-row-item {\n    display: flex;\n    align-items: stretch;\n    margin: 0;\n  }\n  .solid-row-item > .solid-row {\n    flex: 1;\n    min-inline-size: 0;\n  }\n  /* Touch: a long press opens the row's menu, not the browser's link menu. */\n  .solid-row-item:has(.solid-menu) {\n    -webkit-touch-callout: none;\n  }\n  .solid-row-actions {\n    display: flex;\n    flex: none;\n  }\n  .solid-row-action {\n    display: grid;\n    place-items: center;\n    flex: none;\n    min-inline-size: var(--solid-target);\n    min-block-size: var(--solid-target);\n    margin: 0;\n    padding: 0;\n    border: 0;\n    background: transparent;\n    color: var(--solid-text);\n    text-decoration: none;\n    cursor: pointer;\n  }\n  .solid-row-action:hover {\n    background: var(--solid-selected);\n  }\n  .solid-row-action:focus-visible {\n    outline-offset: -2px;\n  }\n\n  /* A removed item, kept in place for a while so it can be undone. */\n  .solid-row-removed {\n    display: flex;\n    flex: 1;\n    align-items: center;\n    gap: 0.75rem;\n    min-block-size: var(--solid-target);\n    padding: 0.25rem 0 0.25rem 0.75rem;\n    color: var(--solid-muted);\n  }\n  .solid-row-removed-text {\n    flex: 1;\n    min-inline-size: 0;\n    overflow-wrap: anywhere;\n  }\n}\n", "solid-cards": "@layer component {\n  /* Cards. More in docs/cards.md. */\n  .solid-cards {\n    --solid-card-height: clamp(7rem, 20vw, 11rem);\n    display: flex;\n    flex-wrap: wrap;\n    gap: 1rem 0.75rem;\n    margin: 0;\n    padding: 0;\n    list-style: none;\n  }\n  /* Absorb the free space of the last row, so its cards keep their height. */\n  .solid-cards::after {\n    content: '';\n    flex-grow: 1000;\n  }\n  .solid-cards > * {\n    flex: var(--solid-card-ratio, 1) 1 calc(var(--solid-card-ratio, 1) * var(--solid-card-height));\n    min-inline-size: 0;\n    margin: 0;\n  }\n  .solid-card-portrait { --solid-card-ratio: 0.7071; }\n  .solid-card-landscape { --solid-card-ratio: 1.7778; }\n  .solid-card-square { --solid-card-ratio: 1; }\n\n  .solid-card {\n    box-sizing: border-box;\n    display: grid;\n    align-content: start;\n    gap: 0.125rem;\n    inline-size: 100%;\n    margin: 0;\n    padding: 0;\n    border: 0;\n    background: transparent;\n    color: inherit;\n    font: inherit;\n    text-align: start;\n    text-decoration: none;\n    cursor: pointer;\n    transition: scale var(--solid-duration) var(--solid-ease);\n  }\n  .solid-card:hover {\n    color: var(--solid-accent-text);\n  }\n  .solid-card:active {\n    scale: var(--solid-press);\n  }\n  .solid-card[aria-current='true'],\n  .solid-card[aria-selected='true'] {\n    color: var(--solid-accent-text);\n  }\n  /* An image, or an empty element for an item without one. */\n  .solid-card-preview {\n    display: block;\n    box-sizing: border-box;\n    inline-size: 100%;\n    aspect-ratio: var(--solid-card-ratio, 1);\n    margin-block-end: 0.375rem;\n    /* An edge for white pages on a white page. */\n    border: 1px solid var(--solid-divider);\n    object-fit: cover;\n    background: var(--solid-chrome);\n  }\n  .solid-card[aria-current='true'] > .solid-card-preview,\n  .solid-card[aria-selected='true'] > .solid-card-preview {\n    outline: 3px solid var(--solid-accent-text);\n    outline-offset: -3px;\n  }\n  .solid-card-title {\n    display: -webkit-box;\n    -webkit-box-orient: vertical;\n    -webkit-line-clamp: 2;\n    overflow: hidden;\n    overflow-wrap: anywhere;\n    line-height: 1.3;\n  }\n  .solid-card-note {\n    font-size: 0.875rem;\n    color: var(--solid-muted);\n    overflow-wrap: anywhere;\n  }\n}\n", "solid-strip": "@layer component {\n  /* A thumbnail strip. More in docs/strip.md. */\n  .solid-strip {\n    display: grid;\n    gap: 0.5rem;\n    margin: 0;\n    padding: 0;\n    list-style: none;\n    counter-reset: solid-thumb;\n  }\n  .solid-strip > li {\n    counter-increment: solid-thumb;\n    margin: 0;\n    min-inline-size: 0;\n  }\n  .solid-strip-horizontal {\n    grid-auto-flow: column;\n    grid-auto-columns: var(--solid-thumb-size, 9rem);\n    overflow-x: auto;\n    padding-block-end: 0.25rem;\n  }\n  .solid-thumb {\n    box-sizing: border-box;\n    display: grid;\n    grid-template-columns: 1.5rem minmax(0, 1fr);\n    gap: 0 0.5rem;\n    align-items: start;\n    inline-size: 100%;\n    margin: 0;\n    padding: 0.375rem 0.375rem 0.375rem 0;\n    border: 0;\n    background: transparent;\n    color: inherit;\n    font: inherit;\n    text-align: start;\n    text-decoration: none;\n    cursor: pointer;\n    transition: scale var(--solid-duration) var(--solid-ease);\n  }\n  .solid-thumb::before {\n    content: counter(solid-thumb);\n    grid-row: 1 / span 2;\n    font-size: 0.875rem;\n    color: var(--solid-muted);\n    text-align: end;\n  }\n  .solid-thumb:hover {\n    background: var(--solid-selected);\n  }\n  .solid-thumb:active {\n    scale: var(--solid-press);\n  }\n  .solid-thumb-preview {\n    display: block;\n    box-sizing: border-box;\n    inline-size: 100%;\n    aspect-ratio: var(--solid-card-ratio, 1.7778);\n    border: 1px solid var(--solid-divider);\n    object-fit: cover;\n    background: var(--solid-chrome);\n  }\n  .solid-thumb-title {\n    grid-column: 2;\n    padding-block-start: 0.25rem;\n    font-size: 0.875rem;\n    overflow-wrap: anywhere;\n  }\n  .solid-thumb[aria-current='true']::before {\n    color: var(--solid-accent-text);\n    font-weight: var(--solid-semibold);\n  }\n  .solid-thumb[aria-current='true'] > .solid-thumb-preview {\n    outline: 3px solid var(--solid-accent-text);\n    outline-offset: -3px;\n  }\n}\n", "solid-reorder": "@layer component {\n  /* Reordering a list, strip or grid. More in docs/reorder.md. */\n  [data-solid-reorder] {\n    position: relative;\n  }\n  .solid-reorder-item {\n    display: flex;\n    align-items: center;\n    gap: 0.25rem;\n  }\n  .solid-reorder-item > :first-child {\n    flex: 1;\n    min-inline-size: 0;\n  }\n  .solid-reorder-controls {\n    display: none;\n    flex: none;\n    align-items: center;\n  }\n  [data-solid-reordering] .solid-reorder-controls {\n    display: flex;\n  }\n  .solid-reorder-controls > .solid-row-action:disabled {\n    opacity: 0.3;\n    cursor: default;\n  }\n  .solid-drag-handle {\n    display: grid;\n    place-items: center;\n    min-inline-size: var(--solid-target);\n    min-block-size: var(--solid-target);\n    color: var(--solid-muted);\n    cursor: grab;\n    /* The handle takes the drag, not the page's scrolling. */\n    touch-action: none;\n  }\n  .solid-reorder-item[data-solid-dragging] {\n    opacity: 0.4;\n  }\n  [data-solid-reorder][data-solid-dragging-active],\n  [data-solid-reorder][data-solid-dragging-active] .solid-drag-handle {\n    cursor: grabbing;\n  }\n  /* Where the dragged item will go. */\n  .solid-reorder-marker {\n    position: absolute;\n    z-index: 2;\n    background: var(--solid-accent-text);\n    box-shadow: 0 0 0 1px var(--solid-surface);\n    pointer-events: none;\n  }\n\n  /* SimplyFlow drag and drop. More in docs/reorder.md. */\n  [data-simply-sort='vertical'] > [data-simply-drop-before] {\n    box-shadow: inset 0 4px var(--solid-accent-text);\n  }\n  [data-simply-sort='vertical'][data-simply-drop-end] {\n    box-shadow: inset 0 -4px var(--solid-accent-text);\n  }\n  [data-simply-sort='horizontal'] > [data-simply-drop-before] {\n    box-shadow: inset 4px 0 var(--solid-accent-text);\n  }\n  [data-simply-sort='horizontal'] > [data-simply-drop-before]:dir(rtl) {\n    box-shadow: inset -4px 0 var(--solid-accent-text);\n  }\n  [data-simply-sort='horizontal'][data-simply-drop-end] {\n    box-shadow: inset -4px 0 var(--solid-accent-text);\n  }\n  [data-simply-sort='horizontal'][data-simply-drop-end]:dir(rtl) {\n    box-shadow: inset 4px 0 var(--solid-accent-text);\n  }\n  [data-simply-drop]:not([data-simply-sort])[data-simply-drag-over] {\n    outline: 2px dashed var(--solid-accent-text);\n    outline-offset: -2px;\n  }\n}\n", "solid-semantic-zoom": '@layer component {\n  .solid-semantic-zoom {\n    --zoom-paper:var(--solid-pane,var(--solid-surface));\n    --zoom-edge:var(--solid-divider);\n    --zoom-padding:.75rem;\n    position:relative;\n    isolation:isolate;\n    min-inline-size:0;\n    background:var(--zoom-paper);\n    color:var(--solid-text);\n    border:1px solid var(--zoom-edge);\n    border-radius:var(--solid-radius);\n    overflow:clip;\n  }\n  .solid-zoom-list {\n    position:relative;\n    overflow:auto;\n    block-size:var(--solid-zoom-height,22rem);\n    padding-inline:var(--zoom-padding);\n    scrollbar-width:thin;\n    overflow-anchor:none;\n  }\n  .solid-zoom-list > section {position:relative;display:flow-root;margin:0;padding:0}\n  .solid-zoom-list > section > :first-child {\n    margin:0;\n    font:600 1rem/1.3 var(--solid-font);\n    padding-block:.7rem;\n    color:var(--solid-accent-text);\n  }\n  .solid-zoom-ready .solid-zoom-list > section > :first-child {\n    position:absolute;bottom:100%;inset-inline:0;\n    white-space:nowrap;overflow:hidden;text-overflow:ellipsis;\n  }\n  .solid-zoom-bar,.solid-zoom-heading {\n    display:flex;align-items:center;justify-content:space-between;gap:.45rem;\n  }\n  .solid-zoom-bar {padding:.56rem;background:var(--zoom-paper);border-block-end:1px solid var(--zoom-edge)}\n  .solid-semantic-zoom :where(.solid-zoom-bar,.solid-zoom-panel) button {\n    display:flex;align-items:center;justify-content:center;gap:.55rem;\n    min-block-size:2.65rem;min-inline-size:0;cursor:pointer;\n    padding:.3rem .66rem;\n    font:550 .94rem/1.26 var(--solid-font);\n    border:1px solid transparent;\n    border-radius:var(--solid-radius);\n    background:transparent;color:var(--solid-text);text-transform:none;\n  }\n  .solid-semantic-zoom :where(.solid-zoom-bar,.solid-zoom-panel) button:disabled {color:var(--solid-muted);opacity:.6;cursor:default}\n  .solid-semantic-zoom :is(.solid-zoom-open,.solid-zoom-year)::after,.solid-zoom-arrow::before {\n    content:"";flex:none;inline-size:.42rem;block-size:.42rem;\n    border:solid currentColor;border-width:0 1.5px 1.5px 0;\n    transform:translateY(-.1rem) rotate(45deg);\n  }\n  .solid-semantic-zoom .solid-zoom-open[aria-expanded=true]::after {transform:translateY(.06rem) rotate(225deg)}\n  .solid-zoom-arrow.previous::before {transform:rotate(135deg)}\n  .solid-zoom-arrow.next::before {transform:rotate(-45deg)}\n  .solid-semantic-zoom .solid-zoom-open {\n    flex:auto;justify-content:space-between;\n    font-size:1.04rem;text-align:start;padding-inline:.85rem 1rem;\n    background:var(--solid-accent);color:var(--solid-on-accent);\n  }\n  .solid-semantic-zoom .solid-zoom-back {flex:none;font-size:.84rem;padding-inline:.45rem}\n  .solid-zoom-back::before {content:"\u21B6";font:1.3rem/1 var(--solid-font)}\n  .solid-zoom-panel {\n    position:absolute;inset:auto .4rem;top:calc(100% - var(--solid-zoom-height,22rem) + .4rem);\n    box-sizing:border-box;max-block-size:calc(var(--solid-zoom-height,22rem) - .8rem);\n    overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;\n    padding:0 .55rem .55rem;\n    background:var(--zoom-paper);\n    border:1px solid var(--zoom-edge);border-radius:var(--solid-radius);\n    box-shadow:0 6px 19px #0002;\n  }\n  .solid-zoom-panel[hidden] {display:none}\n  .solid-zoom-heading {\n    min-block-size:2.9rem;margin:0;padding-inline:.3rem;\n    font:600 .94rem/1.4 var(--solid-font);\n  }\n  .solid-semantic-zoom .solid-zoom-arrow {min-inline-size:2.5rem}\n  .solid-zoom-grid {\n    display:grid;grid-template-columns:repeat(var(--solid-zoom-columns,6),minmax(0,1fr));gap:.24rem;\n  }\n  .solid-zoom-grid .solid-zoom-choice {\n    position:relative;min-block-size:2.65rem;padding:.1rem;\n    background:var(--solid-selected);font-size:.98rem;\n  }\n  /* Activity is secondary to the month label and the current selection. */\n  .solid-zoom-choice[data-amount]::after {\n    content:"";position:absolute;inset-inline-start:10%;bottom:.3rem;\n    block-size:2px;inline-size:calc(.8 * var(--solid-zoom-amount));\n    background:var(--solid-muted);opacity:.55;border-radius:var(--solid-radius);\n  }\n  .solid-zoom-choice[data-amount][aria-current]::after {background:currentColor}\n  .solid-high-contrast .solid-zoom-choice[data-amount]::after {\n    background:currentColor;opacity:1;block-size:3px;\n  }\n  @media (prefers-contrast:more), (forced-colors:active) {\n    .solid-zoom-choice[data-amount]::after {\n      background:currentColor;opacity:1;block-size:3px;forced-color-adjust:none;\n    }\n  }\n  .solid-zoom-outline .solid-zoom-choice {inline-size:100%;justify-content:start;text-align:start}\n  .solid-zoom-outline .solid-zoom-part {\n    margin:.5rem .3rem .2rem;color:var(--solid-muted);\n    font:600 .78rem/1.5 var(--solid-font);letter-spacing:.04em;text-transform:uppercase;\n  }\n  .solid-semantic-zoom :where(.solid-zoom-bar,.solid-zoom-panel) button[aria-current] {background:var(--solid-accent);color:var(--solid-on-accent)}\n  .solid-semantic-zoom :where(.solid-zoom-bar,.solid-zoom-panel) button:enabled:hover {box-shadow:inset 0 0 0 1px currentColor}\n  .solid-semantic-zoom :is(button,.solid-zoom-list):focus-visible {\n    outline:2px solid var(--solid-accent-text);outline-offset:1px;\n  }\n  .solid-semantic-zoom .solid-zoom-list:focus-visible {outline-offset:-2px}\n  @media (forced-colors:active) {\n    .solid-semantic-zoom :where(.solid-zoom-bar,.solid-zoom-panel) button[aria-current] {border:3px double Highlight}\n    .solid-semantic-zoom :where(.solid-zoom-bar,.solid-zoom-panel) button:disabled {color:GrayText;opacity:1}\n  }\n}\n\n@layer component {\n  .solid-zoom-choice.solid-zoom-extra {grid-column:1/-1}\n  .solid-zoom-list > section[hidden],.solid-semantic-zoom[hidden] {display:none}\n  .solid-zoom-ready .solid-zoom-list > section:not([hidden]):not(:has(~ section:not([hidden]))) {min-block-size:100%}\n  .solid-zoom-ready .solid-zoom-list > section:not([hidden]) ~ section:not([hidden]) {margin-block-start:2.9rem}\n  /* Use the existing app scroller. The overview travels with its sticky heading. */\n  .solid-semantic-zoom.solid-zoom-page {\n    overflow:visible;isolation:auto;box-shadow:none;background:none;border:0;\n    --zoom-paper:var(--solid-surface);\n  }\n  .solid-zoom-page .solid-zoom-list {\n    overflow:clip;block-size:auto;padding-inline:0;\n  }\n  .solid-zoom-page .solid-zoom-bar {\n    position:sticky;inset-block-start:var(--solid-sticky-top);z-index:2;\n    padding:.3rem 0;background:var(--solid-surface);\n  }\n  .solid-zoom-page .solid-zoom-open {flex:0 1 auto;min-inline-size:4rem;gap:1.15rem}\n  .solid-zoom-page .solid-zoom-panel {\n    inset:100% auto auto 0;\n    inline-size:min(100%,22rem);\n    max-block-size:min(23rem,calc(100cqb - var(--solid-sticky-top) - 4rem));\n  }\n  .solid-zoom-page .solid-zoom-list > section:not([hidden]):not(:has(~ section:not([hidden]))) {\n    min-block-size:calc(100cqb - var(--solid-sticky-top) - var(--solid-zoom-bar-height,3rem) + 1px);\n  }\n  .solid-zoom-page .solid-zoom-panel:dir(rtl) {inset-inline:0 auto}\n  .solid-zoom-page .solid-row {scroll-margin-block-start:calc(var(--solid-sticky-top) + 3.5rem)}\n}\n', "solid-list-detail": "@layer component {\n  /* A list and its detail. More in docs/list-detail.md. */\n  .solid-list-detail {\n    container: solid-list-detail / inline-size;\n    display: flex;\n    gap: var(--solid-gap);\n    max-block-size: var(--solid-list-detail-height, 100dvh);\n    overflow-x: auto;\n    overflow-y: hidden;\n    overscroll-behavior-x: contain;\n    scroll-snap-type: x mandatory;\n    scrollbar-width: none;\n  }\n  @media (prefers-reduced-motion: no-preference) {\n    .solid-list-detail { scroll-behavior: smooth; }\n  }\n  .solid-master, .solid-detail, .solid-detail-empty {\n    box-sizing: border-box;\n    flex: 0 0 100%;\n    min-inline-size: 0;\n    margin: 0;\n    /* Room for focus outlines at the sides of the scrolling pane. No block\n     * padding, so sticky content meets the top edge exactly. */\n    padding-inline: 0.25rem;\n    overflow-y: auto;\n    scroll-snap-align: start;\n  }\n  .solid-detail { display: none; }\n  /* A row can also link to something inside a detail, such as one entry in\n   * a longer document; that detail shows, scrolled to it. Embedded views and\n   * dialogs can show a detail with data-solid-current instead of :target. */\n  .solid-detail:is(:target, :has(:target), [data-solid-current]) {\n    display: block;\n    animation: solid-enter var(--solid-duration) var(--solid-ease);\n  }\n  /* The detail takes focus so reading continues there, but it is not a control\n   * and Tab cannot reach it, so it shows no focus outline. */\n  .solid-detail:focus {\n    outline: none;\n  }\n  .solid-detail-empty { color: var(--solid-muted); }\n  .solid-list-detail:has(> .solid-detail:target, > .solid-detail :target, > .solid-detail[data-solid-current]) > .solid-detail-empty { display: none; }\n\n  /* Inside .solid-app-scroll the app scrolls the list and, on a narrow\n   * layout, the strip. More in docs/list-detail.md. */\n  .solid-list-detail-page {\n    overflow: visible;\n    max-block-size: none;\n    scroll-snap-type: none;\n  }\n  .solid-list-detail-page > .solid-master,\n  .solid-list-detail-page > .solid-detail,\n  .solid-list-detail-page > .solid-detail-empty {\n    padding-inline: var(--solid-inset);\n  }\n  .solid-list-detail-page > .solid-master {\n    overflow: visible;\n    scroll-margin-block-start: var(--solid-sticky-top);\n  }\n  .solid-list-detail-page > .solid-detail,\n  .solid-list-detail-page > .solid-detail-empty {\n    position: sticky;\n    inset-block-start: var(--solid-sticky-top);\n    align-self: flex-start;\n    max-block-size: calc(100cqb - var(--solid-sticky-top));\n    scroll-margin-block-start: var(--solid-sticky-top);\n  }\n\n  /* Bars per pane. More in docs/list-detail.md. */\n  .solid-list-detail-page > .solid-master:has(> .solid-pane-end) {\n    display: flex;\n    flex-direction: column;\n    /* The app's height less the full header: title, context line and padding. */\n    min-block-size: calc(100cqb - var(--solid-sticky-top) - var(--solid-app-header-start, 1.25rem) - 0.875rem * 1.5);\n  }\n  .solid-list-detail-page > .solid-master > .solid-pane-end {\n    position: sticky;\n    inset-block-end: 0;\n    z-index: 2;\n    margin-block-start: auto;\n    margin-inline: calc(-1 * var(--solid-inset));\n  }\n  .solid-list-detail-page > .solid-detail > :is(.solid-command-bar, .solid-actions):first-child {\n    position: sticky;\n    inset-block-start: 0;\n    z-index: 2;\n    margin-inline: calc(-1 * var(--solid-inset));\n    margin-block-end: var(--solid-gap);\n  }\n  /* A detail can end with its own bars too, such as a search for what it\n   * shows: at the bottom of the detail, however short it is. */\n  .solid-list-detail-page > .solid-detail:is(:target, :has(:target), [data-solid-current]):has(> .solid-pane-end) {\n    display: flex;\n    flex-direction: column;\n    min-block-size: calc(100cqb - var(--solid-sticky-top));\n  }\n  .solid-list-detail-page > .solid-detail > .solid-pane-end {\n    position: sticky;\n    inset-block-end: 0;\n    z-index: 2;\n    margin-block-start: auto;\n    margin-inline: calc(-1 * var(--solid-inset));\n  }\n  /* A row of buttons covers what scrolls under it, at the pane's own inset. */\n  .solid-list-detail-page > .solid-detail > .solid-actions:first-child {\n    padding: var(--solid-gap) var(--solid-inset);\n    background: var(--solid-surface);\n  }\n\n  /* The app header can head the list instead of the page, so a detail starts\n   * at the top, beside the corner. More in docs/list-detail.md. */\n  .solid-list-detail-page > .solid-master > .solid-app-header {\n    margin-inline: calc(-1 * var(--solid-inset));\n  }\n  .solid-list-detail-page > .solid-master:has(> .solid-app-header) {\n    /* What sticks in the list sticks below its header; the detail, at 0. */\n    --solid-sticky-top: calc(var(--solid-title-size) * 1.05 + var(--solid-app-header-end));\n    scroll-margin-block-start: 0;\n  }\n  .solid-list-detail-page > .solid-master:has(> .solid-app-header):has(> .solid-pane-end) {\n    min-block-size: 100cqb;\n  }\n  .solid-list-detail-page:has(> .solid-master > .solid-app-header) > .solid-detail-empty {\n    padding-block-start: 3.5rem;\n  }\n\n  /* A detail's head, in the order of a page title: a context line, the title,\n   * then views and actions on one line. More in docs/list-detail.md. */\n  .solid-detail-head {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 0.25rem var(--solid-gap);\n    margin-block-end: var(--solid-gap);\n  }\n  .solid-detail-head > * {\n    box-sizing: border-box;\n    min-inline-size: 0;\n    margin: 0;\n  }\n  /* With the header in the list pane, the corner sits over the top of the\n   * detail: what shares its height keeps clear of it. */\n  .solid-list-detail-page:has(> .solid-master > .solid-app-header) > .solid-detail {\n    --solid-head-beside: calc(var(--solid-corner-inline-size) + var(--solid-gap));\n    --solid-head-band: 3.5rem;\n  }\n  /* The context line, such as who can open it, level with the corner's\n   * account name. It fills the corner's height, so the title below it has\n   * the full width. */\n  .solid-detail-context {\n    display: flex;\n    flex: 0 0 100%;\n    align-items: center;\n    min-block-size: var(--solid-head-band, 0px);\n    max-block-size: 4rem;\n    padding-inline-end: var(--solid-head-beside, 0px);\n    overflow: hidden;\n    color: var(--solid-muted);\n    font-size: 0.9375rem;\n    line-height: 1.5;\n  }\n  /* The title leads: its views are three quarters its size, whatever the\n   * width. A long title ends in an ellipsis, without clipping descenders. */\n  .solid-detail-head {\n    --solid-detail-title-size: clamp(1.75rem, 3.5vw, 2.5rem);\n  }\n  .solid-detail-head > :is(h1, h2, h3, h4, h5, h6) {\n    flex: 1 1 100%;\n    overflow-x: clip;\n    font-size: var(--solid-detail-title-size);\n    text-overflow: ellipsis;\n    white-space: nowrap;\n  }\n  .solid-detail-head > .solid-pivot-headers {\n    flex: 1 1 auto;\n    padding-block: 0;\n  }\n  .solid-detail-head > .solid-pivot-headers > .solid-pivot-header {\n    font-size: calc(var(--solid-detail-title-size) * 0.75);\n  }\n  .solid-detail-head > .solid-actions {\n    flex: none;\n    flex-wrap: nowrap;\n    margin-inline-start: auto;\n  }\n  /* Without views, the actions share the title's line. */\n  .solid-detail-head:not(:has(> .solid-pivot-headers)) > :is(h1, h2, h3, h4, h5, h6) {\n    flex: 1 1 0;\n  }\n  /* With no context line (none, or scrolled away), the title's line is\n   * beside the corner and keeps clear of it: the title itself, or the\n   * actions at its end. */\n  .solid-detail-head:has(> .solid-pivot-headers):not(:has(> .solid-detail-context)) > :is(h1, h2, h3, h4, h5, h6),\n  .solid-detail[data-solid-scrolled] > .solid-detail-head:has(> .solid-pivot-headers) > :is(h1, h2, h3, h4, h5, h6) {\n    padding-inline-end: var(--solid-head-beside, 0px);\n  }\n  .solid-detail-head:not(:has(> .solid-pivot-headers, > .solid-detail-context)) > .solid-actions,\n  .solid-detail[data-solid-scrolled] > .solid-detail-head:not(:has(> .solid-pivot-headers)) > .solid-actions {\n    margin-inline-end: var(--solid-head-beside, 0px);\n  }\n\n  /* The context line scrolls away while the detail's contents scroll (the\n   * script sets data-solid-scrolled). */\n  .solid-detail[data-solid-scrolled] > .solid-detail-head > .solid-detail-context {\n    min-block-size: 0;\n    max-block-size: 0;\n    padding-block: 0;\n    opacity: 0;\n    visibility: hidden;\n  }\n  @media (prefers-reduced-motion: no-preference) {\n    .solid-detail-context {\n      transition: var(--solid-duration) var(--solid-ease);\n      transition-property: min-block-size, max-block-size, padding, opacity, visibility;\n    }\n  }\n\n  /* Actions that don't fit fold into their More menu (the script sets\n   * data-solid-folded), which then shows as a row's \u22EE button and lists\n   * them all. */\n  .solid-detail-head:not([data-solid-folded]) .solid-fold-item,\n  .solid-detail-head[data-solid-folded] > .solid-actions > :not(.solid-menu-scope),\n  .solid-fold-trigger > svg {\n    display: none;\n  }\n  .solid-detail-head[data-solid-folded] .solid-fold-trigger {\n    display: grid;\n    place-items: center;\n    min-inline-size: var(--solid-target);\n    padding: 0;\n    border-color: transparent;\n    background: transparent;\n    color: var(--solid-text);\n  }\n  .solid-detail-head[data-solid-folded] .solid-fold-trigger:hover {\n    background: var(--solid-selected);\n  }\n  .solid-detail-head[data-solid-folded] .solid-fold-trigger > svg {\n    display: block;\n  }\n  .solid-detail-head[data-solid-folded] .solid-fold-trigger > span {\n    position: absolute;\n    inline-size: 1px;\n    block-size: 1px;\n    overflow: hidden;\n    clip-path: inset(50%);\n    white-space: nowrap;\n  }\n\n  @container solid-list-detail (min-width: 40rem) {\n    .solid-master { flex: 2 1 0; }\n    .solid-detail, .solid-detail-empty { flex: 3 1 0; }\n    /* Beside the list, the corner is over the detail, not the header. */\n    .solid-list-detail-page > .solid-master > .solid-app-header {\n      padding-inline-end: var(--solid-inset);\n    }\n    /* With the list in view, Back only serves the keyboard: it shows once\n     * it has focus. */\n    .solid-detail-back:not(:focus) {\n      position: absolute;\n      inline-size: 1px;\n      block-size: 1px;\n      min-inline-size: 0;\n      min-block-size: 0;\n      margin: -1px;\n      padding: 0;\n      border: 0;\n      overflow: hidden;\n      clip-path: inset(50%);\n      white-space: nowrap;\n    }\n  }\n  /* On a phone, a corner with the account name leaves too little room beside\n   * it: the detail's head starts below it. */\n  @media (max-width: 30rem) {\n    :not(.solid-embedded) > .solid-app:not(.solid-embedded):has(> .solid-app-corner > .solid-corner-name) .solid-list-detail-page:has(> .solid-master > .solid-app-header) > .solid-detail {\n      --solid-head-beside: 0px;\n      --solid-head-band: 0px;\n    }\n    :not(.solid-embedded) > .solid-app:not(.solid-embedded):has(> .solid-app-corner > .solid-corner-name) .solid-list-detail-page:has(> .solid-master > .solid-app-header) > .solid-detail > .solid-detail-head {\n      padding-block-start: 3.5rem;\n    }\n  }\n}\n", "solid-side-panel": `@layer component {
  /* Side panels beside the main content, such as an outline at the start and
   * notes at the end. More in docs/side-panel.md. */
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

  /* Narrow. More in docs/side-panel.md. */
  @container (max-width: 40rem) {
    .solid-side {
      position: absolute;
      inset-block: 0;
      /* Over the main side's sticky app header (z-index 3). */
      z-index: 4;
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
      z-index: 4;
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
  /* App shell. More in docs/app.md. */
  .solid-app {
    --solid-app-header-start: 1.25rem;
    /* The title's descenders reach about 0.11em below its line box; 2px more
     * keeps them clear of what scrolls under the stuck header. */
    --solid-app-header-end: calc(var(--solid-title-size) * 0.11 + 2px);
    /* The corner's width, for what sits beside it rather than below it. The
     * script measures it; this leaves room for a marker alone. */
    --solid-corner-inline-size: 5rem;
    position: relative;
    display: flex;
    flex-direction: column;
    block-size: var(--solid-app-height, 100dvh);
    margin: 0;
    overflow: hidden;
  }
  .solid-app > :not(.solid-app-scroll, .solid-view) {
    flex: none;
  }
  .solid-app > .solid-view {
    flex: 1;
    min-block-size: 0;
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
   * and while swiping a list-detail strip. More in docs/app.md. */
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
   * dialog close button. More in docs/app.md. */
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
  /* Without the script: room for the longest name, status and marker. An
   * embedded app hides its corner (below). */
  :not(.solid-embedded) > .solid-app:not(.solid-embedded):has(> .solid-app-corner > .solid-corner-name) {
    --solid-corner-inline-size: calc(min(12rem, 30vw) + 9rem);
  }
  /* With a marker button (solid-corner-marker), usually the account menu,
   * only that button sits on the slanted surface. More in docs/app.md. */
  .solid-app-corner:has(.solid-corner-marker) {
    padding: 0;
    background: transparent;
    clip-path: none;
  }
  /* A lone button, such as a dialog's close button, is the slanted surface
   * itself, so pointing at it darkens the whole shape, as on the marker.
   * More in docs/app.md. */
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
  /* Embedded. More in docs/app.md. */
  :is(.solid-embedded > .solid-app, .solid-app.solid-embedded) {
    --solid-corner-inline-size: 0px;
  }
  :is(.solid-embedded > .solid-app, .solid-app.solid-embedded) > .solid-app-corner {
    display: none;
  }
  :is(.solid-embedded > .solid-app, .solid-app.solid-embedded) > .solid-app-scroll > .solid-app-header,
  :is(.solid-embedded > .solid-app, .solid-app.solid-embedded) > .solid-app-scroll > .solid-list-detail-page > .solid-master > .solid-app-header {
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

  /* Low screens. More in docs/app.md. */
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

@layer component {
  /* Leave the title clear of the account controls as the header sticks. */
  @media (max-width:32rem) {
    .solid-app:has(.solid-zoom-page) > .solid-app-corner:has(.solid-menu [commandfor="profile-dialog"]) > .solid-corner-name {display:none}
    .solid-app-scroll:has(.solid-zoom-page) > .solid-app-header > .solid-title {
      font-size:min(var(--solid-title-size),max(1.45rem,calc((100vw - var(--solid-corner-inline-size) - 2 * var(--solid-inset)) / 5.3)));
      line-height:calc(var(--solid-title-size) * 1.05);
    }
    .solid-app-scroll:has(.solid-zoom-page) > .solid-app-header > .solid-context {
      white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
    }
  }
}
`, "solid-view": "@layer component {\n  /* An embedded view. More in docs/view.md. */\n  .solid-view {\n    position: relative;\n    display: grid;\n    grid-template: minmax(0, 1fr) / minmax(0, 1fr);\n    min-block-size: 12rem;\n    background: var(--solid-surface);\n  }\n  .solid-view > * {\n    grid-area: 1 / 1;\n  }\n  .solid-view:focus {\n    outline: none;\n  }\n  .solid-view-frame {\n    display: block;\n    inline-size: 100%;\n    block-size: 100%;\n    border: 0;\n    transition:\n      opacity var(--solid-duration) var(--solid-ease),\n      visibility var(--solid-duration);\n  }\n  .solid-view:is([data-solid-view='loading'], [data-solid-view='failed'], [data-solid-view='blocked']) > .solid-view-frame {\n    opacity: 0;\n    visibility: hidden;\n    transition: none;\n  }\n\n  /* Loading: the dots along the top edge, the status below them. */\n  .solid-view-loading {\n    align-self: start;\n    display: grid;\n    gap: 0.75rem;\n    pointer-events: none;\n    transition:\n      opacity var(--solid-duration-exit) var(--solid-ease-exit),\n      visibility var(--solid-duration-exit);\n  }\n  .solid-view-loading > :not(.solid-progress) {\n    margin: 0;\n    padding-inline: var(--solid-inset);\n  }\n  .solid-view:not([data-solid-view='loading']) > .solid-view-loading {\n    opacity: 0;\n    visibility: hidden;\n  }\n\n  /* Failed (with try again) and blocked (not shared with you) take the\n   * frame's place. */\n  .solid-view > :is(.solid-view-failed, .solid-view-blocked) {\n    align-self: start;\n    margin: var(--solid-inset);\n  }\n  .solid-view:not([data-solid-view='failed']) > .solid-view-failed,\n  .solid-view:not([data-solid-view='blocked']) > .solid-view-blocked {\n    display: none;\n  }\n}\n", "solid-embed": "@layer component {\n  /* Another app's embed, the host's side: the frame and its loading, failed\n   * and blocked states. Markup and use: docs/embed.md. */\n  .solid-embed-frame {\n    container: solid-embed-frame / size;\n    position: relative;\n    display: grid;\n    overflow: hidden;\n    background: var(--solid-embed-fill, var(--solid-accent));\n    color: var(--solid-embed-on-fill, var(--solid-on-accent));\n  }\n  .solid-embed-iframe {\n    position: absolute;\n    inset: 0;\n    inline-size: 100%;\n    block-size: 100%;\n    border: 0;\n    transition: opacity var(--solid-duration) var(--solid-ease);\n  }\n  .solid-embed-frame:not([data-state='ready']) > .solid-embed-iframe {\n    opacity: 0;\n    visibility: hidden;\n    transition: none;\n  }\n  .solid-embed-frame[data-state='ready'] > .solid-embed-state {\n    display: none;\n  }\n\n  .solid-embed-state {\n    box-sizing: border-box;\n    position: relative;\n    display: grid;\n    grid-template: 'icon' minmax(0, 1fr) 'text' auto 'actions' auto 'label' auto / minmax(0, 1fr);\n    gap: 0.5rem;\n    padding: 0.75rem;\n    overflow: hidden;\n  }\n  .solid-embed-state > .solid-progress {\n    position: absolute;\n    inset: 0 0 auto;\n  }\n  .solid-embed-state-icon {\n    grid-area: icon;\n    display: grid;\n    place-items: center;\n    min-block-size: 0;\n  }\n  .solid-embed-state-icon > svg {\n    inline-size: min(3rem, 40cqmin);\n    block-size: min(3rem, 40cqmin);\n    opacity: 0.85;\n  }\n  /* What went wrong leads; the icon moves to the start. */\n  .solid-embed-frame:is([data-state='failed'], [data-state='blocked']) .solid-embed-state-icon {\n    place-items: start;\n  }\n  .solid-embed-frame:is([data-state='failed'], [data-state='blocked']) .solid-embed-state-icon > svg {\n    inline-size: 1.75rem;\n    block-size: 1.75rem;\n  }\n  .solid-embed-state-text {\n    grid-area: text;\n    display: grid;\n    gap: 0.125rem;\n    min-inline-size: 0;\n  }\n  .solid-embed-state-title {\n    font-size: 1.125rem;\n    line-height: 1.2;\n  }\n  .solid-embed-state-note {\n    font-size: 0.875rem;\n    opacity: 0.85;\n  }\n  .solid-embed-state-actions {\n    grid-area: actions;\n    display: flex;\n    flex-wrap: wrap;\n    gap: 0.25rem 1rem;\n  }\n  .solid-embed-state-action {\n    display: inline-flex;\n    align-items: center;\n    gap: 0.375rem;\n    min-block-size: var(--solid-target);\n    padding: 0;\n    border: 0;\n    background: none;\n    color: inherit;\n    font: inherit;\n    font-size: 0.9375rem;\n    text-decoration: none;\n    cursor: pointer;\n  }\n  .solid-embed-state-action > svg {\n    inline-size: 1.125rem;\n    block-size: 1.125rem;\n  }\n  .solid-embed-state-action:hover > span {\n    text-decoration: underline;\n  }\n  .solid-embed-state-action:focus-visible {\n    outline: 2px solid currentColor;\n    outline-offset: 2px;\n  }\n  .solid-embed-state-label {\n    grid-area: label;\n    overflow: hidden;\n    font-size: 0.875rem;\n    text-overflow: ellipsis;\n    white-space: nowrap;\n  }\n\n  /* Tight boxes: the label goes first, then opening the app and why it\n   * failed. Where a file is and whom to ask stays while it fits. */\n  @container solid-embed-frame (max-height: 12rem) {\n    .solid-embed-frame:is([data-state='failed'], [data-state='blocked']) .solid-embed-state-label {\n      display: none;\n    }\n  }\n  @container solid-embed-frame (max-width: 16rem) {\n    .solid-embed-frame[data-state='failed'] .solid-embed-state-note,\n    .solid-embed-state-open {\n      display: none;\n    }\n    .solid-embed-state-title {\n      font-size: 1rem;\n    }\n  }\n\n  /* One cell: the icon only; failed is a single try again button. */\n  @container solid-embed-frame (max-width: 7.5rem) {\n    .solid-embed-state {\n      grid-template: 'icon' minmax(0, 1fr) / minmax(0, 1fr);\n      padding: 0.5rem;\n    }\n    .solid-embed-state :is(.solid-embed-state-text, .solid-embed-state-label) {\n      display: none;\n    }\n    .solid-embed-frame:is([data-state='failed'], [data-state='blocked']) .solid-embed-state-icon {\n      place-items: center;\n    }\n    .solid-embed-frame[data-state='failed'] .solid-embed-state-icon {\n      display: none;\n    }\n    .solid-embed-state-actions {\n      grid-area: icon;\n      justify-content: center;\n      align-items: center;\n    }\n    .solid-embed-state-action > span {\n      display: none;\n    }\n    .solid-embed-state-action > svg {\n      inline-size: 1.75rem;\n      block-size: 1.75rem;\n    }\n  }\n\n  /* Low and wide: one line, the label at the end. */\n  @container solid-embed-frame (min-width: 7.5rem) and (max-height: 7.5rem) {\n    .solid-embed-state {\n      grid-template: 'icon text actions label' minmax(0, 1fr) / auto minmax(0, 1fr) auto auto;\n      align-items: center;\n      column-gap: 1rem;\n    }\n    .solid-embed-frame .solid-embed-state-icon {\n      place-items: center;\n    }\n    .solid-embed-state-icon > svg {\n      inline-size: 1.75rem;\n      block-size: 1.75rem;\n    }\n    .solid-embed-state-label {\n      align-self: end;\n    }\n    .solid-embed-frame:not([data-state='loading']) .solid-embed-state-label {\n      display: none;\n    }\n  }\n\n  /* Sizes: as high as one, two or four rows of the launcher's square cells. */\n  .solid-embed-box {\n    --solid-embed-cell: 5.5rem;\n    --solid-embed-gap: 0.75rem;\n    display: grid;\n    block-size: var(--solid-embed-cell);\n  }\n  .solid-embed-box:is([data-size='medium'], [data-size='wide']) {\n    block-size: calc(2 * var(--solid-embed-cell) + var(--solid-embed-gap));\n  }\n  .solid-embed-box[data-size='large'] {\n    block-size: calc(4 * var(--solid-embed-cell) + 3 * var(--solid-embed-gap));\n  }\n\n  /* A slot under a value, with a choice of app where several fit. */\n  .solid-embed-slot {\n    display: grid;\n    gap: 0.375rem;\n    max-inline-size: 36rem;\n    margin-block: 0.5rem 0.25rem;\n  }\n  .solid-embed-choices {\n    display: flex;\n    flex-wrap: wrap;\n    gap: 0 0.75rem;\n  }\n  .solid-embed-choice {\n    min-block-size: 1.5rem;\n    margin: 0;\n    padding: 0;\n    border: 0;\n    background: none;\n    color: var(--solid-muted);\n    font: inherit;\n    font-size: 0.9375rem;\n    text-transform: lowercase;\n    cursor: pointer;\n  }\n  .solid-embed-choice:hover {\n    color: var(--solid-text);\n  }\n  .solid-embed-choice[aria-pressed='true'] {\n    color: var(--solid-text);\n    box-shadow: inset 0 -2px var(--solid-accent-text);\n  }\n  .solid-embed-choice:focus-visible {\n    outline: 2px solid var(--solid-focus);\n    outline-offset: 2px;\n  }\n  @media (pointer: coarse) {\n    .solid-embed-choice {\n      min-block-size: var(--solid-target);\n    }\n  }\n  @media (forced-colors: active) {\n    .solid-embed-choice[aria-pressed='true'] {\n      box-shadow: none;\n      text-decoration: underline 2px;\n      text-underline-offset: 0.25em;\n    }\n  }\n}\n", "solid-progress": "@layer component {\n  /* Progress. More in docs/progress.md. */\n  .solid-progress {\n    container-type: inline-size;\n    position: relative;\n    display: block;\n    block-size: 4px;\n    overflow: hidden;\n    color: var(--solid-accent-text);\n  }\n  .solid-progress:dir(rtl) {\n    scale: -1 1;\n  }\n  .solid-progress-dot {\n    position: absolute;\n    inset: 0 auto auto 0;\n    inline-size: 4px;\n    block-size: 4px;\n    background: currentColor;\n    opacity: 0;\n    animation: solid-progress-dot 3.5s infinite;\n    animation-delay: calc(var(--solid-dot, 0) * 0.12s);\n  }\n  .solid-progress-dot:nth-child(2) { --solid-dot: 1; }\n  .solid-progress-dot:nth-child(3) { --solid-dot: 2; }\n  .solid-progress-dot:nth-child(4) { --solid-dot: 3; }\n  .solid-progress-dot:nth-child(5) { --solid-dot: 4; }\n  @keyframes solid-progress-dot {\n    0% { translate: 0; opacity: 1; animation-timing-function: var(--solid-ease); }\n    30% { translate: 40cqi; animation-timing-function: linear; }\n    55% { translate: 60cqi; animation-timing-function: var(--solid-ease-exit); }\n    85% { translate: 100cqi; opacity: 1; }\n    86%, 100% { translate: 100cqi; opacity: 0; }\n  }\n  @media (prefers-reduced-motion: reduce) {\n    /* Hold the dots in the middle and let them pulse instead of run. */\n    .solid-progress-dot {\n      translate: calc(50cqi + (var(--solid-dot, 0) - 2) * 12px);\n      animation: solid-progress-pulse 2s infinite alternate;\n      animation-delay: calc(var(--solid-dot, 0) * 0.2s);\n    }\n  }\n  @keyframes solid-progress-pulse {\n    from { opacity: 0.25; }\n    to { opacity: 1; }\n  }\n\n  .solid-progress-bar {\n    appearance: none;\n    display: block;\n    inline-size: 100%;\n    block-size: 4px;\n    margin: 0;\n    border: 0;\n    background: var(--solid-chrome);\n    color: var(--solid-accent-text);\n  }\n  .solid-progress-bar::-webkit-progress-bar {\n    background: var(--solid-chrome);\n  }\n  .solid-progress-bar::-webkit-progress-value {\n    background: var(--solid-accent-text);\n    transition: inline-size var(--solid-duration) var(--solid-ease);\n  }\n  .solid-progress-bar::-moz-progress-bar {\n    background: var(--solid-accent-text);\n  }\n  /* How far one item has come, such as a file being sent, under its row's\n   * note. A row that is not a link or button yet doesn't react to the\n   * pointer. More in docs/progress.md. */\n  .solid-row > .solid-row-progress {\n    grid-column: -2;\n    max-inline-size: 20rem;\n    margin-block: 0.375rem 0.125rem;\n  }\n  .solid-row:not(a, button):has(> .solid-row-progress, > .solid-row-note > .solid-sync-failed) {\n    background: transparent;\n    cursor: default;\n    scale: none;\n  }\n  @media (forced-colors: active) {\n    .solid-progress-dot { background: CanvasText; }\n    .solid-progress-bar { border: 1px solid CanvasText; }\n  }\n}\n", "solid-toast": "@layer component {\n  /* A toast. More in docs/toast.md. */\n  .solid-toasts {\n    position: fixed;\n    inset: var(--solid-toast-top, 4rem) auto auto;\n    inset-inline-end: 1rem;\n    inline-size: min(26rem, var(--solid-toast-available-width, calc(100vw - 2rem)));\n    block-size: auto;\n    margin: 0;\n    padding: 0;\n    border: 0;\n    background: transparent;\n    overflow: visible;\n    pointer-events: none;\n  }\n  .solid-toast {\n    display: flex;\n    align-items: flex-start;\n    gap: 0.5rem;\n    box-sizing: border-box;\n    padding: 0.5rem 0.25rem 0.5rem 0.75rem;\n    border-inline-start: 4px solid var(--solid-accent-text);\n    background: var(--solid-chrome);\n    color: var(--solid-text);\n    box-shadow: var(--solid-popup-elevation);\n    pointer-events: auto;\n    transition-property: opacity, translate;\n    transition-duration: var(--solid-duration);\n    transition-timing-function: var(--solid-ease);\n  }\n  @starting-style {\n    .solid-toast {\n      opacity: 0;\n      translate: 0 -0.5rem;\n    }\n  }\n  .solid-toast[data-solid-closing] {\n    opacity: 0;\n    translate: 0 -0.5rem;\n    transition-duration: var(--solid-duration-exit);\n    transition-timing-function: var(--solid-ease-exit);\n  }\n  .solid-toast-body {\n    flex: 1;\n    min-inline-size: 0;\n    align-self: center;\n    overflow-wrap: anywhere;\n  }\n  .solid-toast-title {\n    margin: 0;\n    font-weight: var(--solid-semibold);\n  }\n  .solid-toast-text {\n    margin: 0;\n  }\n  .solid-toast-dismiss {\n    display: inline-grid;\n    place-items: center;\n    flex: none;\n    min-inline-size: var(--solid-target);\n    min-block-size: var(--solid-target);\n    margin: -0.25rem 0;\n    padding: 0;\n    border: 0;\n    background: transparent;\n    color: inherit;\n    cursor: pointer;\n  }\n  .solid-toast-dismiss:hover {\n    background: var(--solid-selected);\n  }\n  .solid-toast-dismiss:focus-visible {\n    outline: 2px solid var(--solid-focus);\n    outline-offset: -3px;\n  }\n  @media (forced-colors: active) {\n    .solid-toast { border: 1px solid CanvasText; border-inline-start-width: 4px; }\n  }\n}\n", "solid-sync": "@layer component {\n  /* Where a change has got to: an icon and a few words, quiet unless it\n   * needs the reader. Markup, states and wording: docs/sync.md. */\n  .solid-sync {\n    --solid-sync-color: var(--solid-muted);\n    display: inline-flex;\n    align-items: center;\n    gap: 0.375rem;\n    margin: 0;\n    color: var(--solid-muted);\n    font-size: 0.9375rem;\n    line-height: 1.25;\n    overflow-wrap: anywhere;\n  }\n  .solid-sync > .solid-sync-icon {\n    flex: none;\n    inline-size: 1rem;\n    block-size: 1rem;\n  }\n  .solid-sync-icon {\n    color: var(--solid-sync-color);\n  }\n\n  /* Only the states that need the reader take a colour. */\n  .solid-sync-conflict,\n  .solid-sync-signin {\n    --solid-sync-color: var(--solid-warning);\n  }\n  .solid-sync-failed {\n    --solid-sync-color: var(--solid-error);\n  }\n  .solid-sync:is(.solid-sync-conflict, .solid-sync-signin, .solid-sync-failed) {\n    color: var(--solid-text);\n  }\n\n  /* A mark that opens its recovery is a quiet link or button. */\n  :is(a, button).solid-sync {\n    padding: 0.25rem 0;\n    border: 0;\n    background: none;\n    font-family: inherit;\n    text-align: start;\n    text-decoration: none;\n    cursor: pointer;\n  }\n  :is(a, button).solid-sync .solid-sync-text {\n    text-decoration: underline;\n    text-decoration-color: var(--solid-sync-color);\n    text-underline-offset: 0.2em;\n  }\n  :is(a, button).solid-sync:hover .solid-sync-text {\n    text-decoration-thickness: 2px;\n  }\n  :is(a, button).solid-sync:focus-visible {\n    outline: var(--solid-stroke) solid var(--solid-focus);\n    outline-offset: 2px;\n  }\n\n  /* While a sync runs the icon fades in and out, by colour rather than\n   * opacity (AGENTS.md, Firefox in iframes). */\n  .solid-sync-busy .solid-sync-icon {\n    animation: solid-sync-busy 1.2s var(--solid-ease) infinite alternate;\n  }\n  @keyframes solid-sync-busy {\n    to { color: color-mix(in oklab, var(--solid-sync-color) 30%, transparent); }\n  }\n  @media (prefers-reduced-motion: reduce) {\n    .solid-sync-busy .solid-sync-icon { animation: none; }\n  }\n\n  /* Icon only, for rows and lines; the words stay for screen readers. */\n  .solid-sync-compact .solid-sync-text {\n    position: absolute;\n    inline-size: 1px;\n    block-size: 1px;\n    overflow: hidden;\n    clip-path: inset(50%);\n    white-space: nowrap;\n  }\n\n  /* A corner button keeps its own size; a state class colours its icon. */\n  .solid-corner-button:is(.solid-sync-conflict, .solid-sync-signin, .solid-sync-failed) > svg {\n    color: var(--solid-sync-color);\n  }\n\n  @media (forced-colors: active) {\n    .solid-sync-icon { color: CanvasText; }\n    .solid-sync:is(.solid-sync-conflict, .solid-sync-signin, .solid-sync-failed) .solid-sync-icon,\n    .solid-corner-button:is(.solid-sync-conflict, .solid-sync-signin, .solid-sync-failed) > svg {\n      color: Highlight;\n    }\n  }\n}\n", "solid-alert": "@layer component {\n  /* An alert. More in docs/alert.md. */\n  .solid-alert {\n    --solid-alert-color: var(--solid-accent-text);\n    box-sizing: border-box;\n    display: flex;\n    flex-wrap: wrap;\n    align-items: flex-start;\n    gap: 0.5rem 0.75rem;\n    margin: 0;\n    padding: 0.75rem var(--solid-inset) 0.75rem 0.75rem;\n    border-inline-start: 4px solid var(--solid-alert-color);\n    background: var(--solid-chrome);\n    color: var(--solid-text);\n  }\n  .solid-alert-error { --solid-alert-color: var(--solid-error); }\n  .solid-alert-warning { --solid-alert-color: var(--solid-warning); }\n  .solid-alert-success { --solid-alert-color: var(--solid-success); }\n  .solid-alert-icon {\n    flex: none;\n    inline-size: 1.5rem;\n    block-size: 1.5rem;\n    color: var(--solid-alert-color);\n  }\n  .solid-alert-body {\n    flex: 1 1 14rem;\n    min-inline-size: 0;\n    overflow-wrap: anywhere;\n  }\n  .solid-alert-title {\n    margin: 0;\n    font-weight: var(--solid-semibold);\n  }\n  .solid-alert-text {\n    margin: 0;\n  }\n  .solid-alert-actions {\n    display: flex;\n    flex-wrap: wrap;\n    gap: 0.5rem;\n    align-self: center;\n  }\n  /* Progress dots run along the bottom of an alert about work in progress. */\n  .solid-alert > .solid-progress {\n    flex: 1 0 100%;\n  }\n  /* An alert can take focus (an error summary does) so reading continues\n   * there, but it is not a control and Tab cannot reach it: no focus outline. */\n  .solid-alert:focus {\n    outline: none;\n  }\n\n  /* An error summary. More in docs/alert.md. */\n  .solid-error-summary-list {\n    margin: 0.25rem 0 0;\n    padding-inline-start: 1.25rem;\n  }\n  .solid-error-summary-list > li {\n    margin: 0.125rem 0;\n  }\n  @media (forced-colors: active) {\n    .solid-alert { border: 1px solid CanvasText; border-inline-start-width: 4px; }\n  }\n}\n", "solid-empty": "@layer component {\n  /* An empty state: what a list or view would show, and how to fill it. A short\n   * lowercase line, an explanation if it helps, and the action that fills it. */\n  .solid-empty {\n    display: grid;\n    gap: 0.5rem;\n    justify-items: start;\n    padding-block: 1.5rem;\n    color: var(--solid-muted);\n  }\n  .solid-empty-title {\n    margin: 0;\n    font-size: 1.375rem;\n    font-weight: var(--solid-light);\n    line-height: 1.25;\n  }\n  .solid-empty-text {\n    max-inline-size: 40ch;\n    margin: 0;\n  }\n  .solid-empty > .solid-button {\n    margin-block-start: 0.5rem;\n  }\n}\n", "solid-panel": "@layer component {\n  /* Flat two-tone panels: the heading on the page surface, controls on chrome. */\n  .solid-panel,\n  .solid-form-dialog {\n    box-sizing: border-box;\n    padding: 0;\n    border: 1px solid var(--solid-divider);\n    border-radius: var(--solid-radius);\n    background: var(--solid-chrome);\n    color: var(--solid-text);\n    font: inherit;\n    min-inline-size: 0;\n  }\n  .solid-panel {\n    container-type: inline-size;\n  }\n  .solid-panel-floating {\n    margin: 1rem;\n    box-shadow: var(--solid-elevation);\n  }\n  .solid-panel-docked {\n    margin: 0;\n    border-inline: 0;\n    border-block-end: 0;\n    box-shadow: none;\n  }\n  .solid-panel-header {\n    display: flex;\n    align-items: stretch;\n    gap: 0.5rem;\n    min-block-size: 3.625rem;\n    padding-inline-start: var(--solid-inset);\n    background: var(--solid-surface);\n    border-block-end: 1px solid var(--solid-divider);\n  }\n  .solid-panel-title {\n    align-self: center;\n    flex: 1;\n    min-inline-size: 0;\n    overflow-wrap: anywhere;\n    margin: 0;\n    padding-block: 0.75rem;\n    font: inherit;\n    font-size: 1.25rem;\n    font-weight: var(--solid-semibold);\n  }\n  .solid-panel-action {\n    align-self: center;\n  }\n  .solid-panel-content {\n    display: grid;\n    gap: var(--solid-gap);\n    min-inline-size: 0;\n    padding: var(--solid-inset);\n  }\n  .solid-panel-footer {\n    padding: calc(var(--solid-inset) * 0.5)\n      var(--solid-inset);\n    border-block-start: 1px solid var(--solid-divider);\n    background: var(--solid-surface);\n  }\n  .solid-close {\n    position: relative;\n    isolation: isolate;\n    display: grid;\n    place-items: center;\n    align-self: stretch;\n    flex: none;\n    min-inline-size: 3.375rem;\n    min-block-size: var(--solid-target);\n    margin: 0;\n    padding: 0.5rem 0.5625rem 0.5rem 1.25rem;\n    border: 0;\n    border-radius: 0;\n    background: transparent;\n    color: var(--solid-text);\n    font: inherit;\n    cursor: pointer;\n  }\n  /* Sizes The DS Feather icon (ds-icon ds-icon-feather) inside the close button. */\n  .solid-close-icon {\n    inline-size: 1.75rem;\n    block-size: 1.75rem;\n  }\n  /* Clip the decorative background, not the button or its focus indicator. */\n  .solid-close::before {\n    content: '';\n    position: absolute;\n    inset: 0;\n    z-index: -1;\n    background: var(--solid-close-surface);\n    clip-path: polygon(0 0, 15px 100%, 100% 100%, 100% 0);\n  }\n  .solid-close:dir(rtl)::before {\n    clip-path: polygon(0 0, 0 100%, calc(100% - 15px) 100%, 100% 0);\n  }\n  .solid-close:hover::before {\n    background: color-mix(in srgb, var(--solid-close-surface) 80%, var(--solid-text));\n  }\n  .solid-close:focus-visible {\n    outline-offset: -3px;\n  }\n  /* A dialog uses the page surface throughout, for header and body alike.\n   * More in docs/panel.md. */\n  .solid-form-dialog {\n    background: var(--solid-surface);\n    inline-size: min(34rem, calc(100% - 2rem));\n    max-inline-size: calc(100% - 2rem);\n    max-block-size: calc(100dvh - 2rem);\n    margin: auto;\n    overflow: auto;\n    /* Scrolling past the dialog's end does not move the page behind it. */\n    overscroll-behavior: contain;\n    box-shadow: var(--solid-elevation);\n    transition-property: opacity, translate;\n    transition-duration: var(--solid-duration-exit);\n    transition-timing-function: var(--solid-ease-exit);\n  }\n  /* On a single surface, the header needs no rule between it and the body. */\n  .solid-form-dialog .solid-panel-header {\n    border-block-end: 0;\n  }\n  /* A dialog built from the app frame (solid-app). More in docs/panel.md. */\n  .solid-frame-dialog {\n    --solid-title-size: clamp(2rem, 6vw, 2.75rem);\n    --solid-app-height: min(36rem, calc(100dvh - 2rem));\n    --solid-app-max-height: calc(100dvh - 2rem);\n    overflow: hidden;\n  }\n  /* A wider frame dialog for split-pane views such as preferences. */\n  .solid-dialog-wide {\n    inline-size: min(56rem, calc(100% - 2rem));\n    --solid-app-height: min(44rem, calc(100dvh - 2rem));\n  }\n  /* While a dialog is modal, the page behind it does not scroll, also when\n   * the wheel is used over a dialog with nothing to scroll. More in\n   * docs/panel.md. */\n  :root:has(.solid-form-dialog:modal):not(:has(> body.solid-app)) {\n    overflow: hidden;\n    scrollbar-gutter: stable;\n  }\n  .solid-form-dialog:not([open]) {\n    display: none;\n    opacity: 0;\n    translate: 0 1rem;\n  }\n  .solid-form-dialog[open] {\n    display: block;\n    transition-duration: var(--solid-duration);\n    transition-timing-function: var(--solid-ease);\n  }\n  @starting-style {\n    .solid-form-dialog[open] {\n      opacity: 0;\n      translate: 0 1rem;\n    }\n  }\n  .solid-form-dialog[data-solid-closing] {\n    opacity: 0;\n    translate: 0 1rem;\n    transition-duration: var(--solid-duration-exit);\n    transition-timing-function: var(--solid-ease-exit);\n  }\n  /* The backdrop fades with exactly the dialog's timing, so neither lingers. */\n  .solid-form-dialog::backdrop {\n    background: #0009;\n    transition-property: background-color;\n    transition-duration: var(--solid-duration-exit);\n    transition-timing-function: var(--solid-ease-exit);\n  }\n  .solid-form-dialog[open]::backdrop {\n    transition-duration: var(--solid-duration);\n    transition-timing-function: var(--solid-ease);\n  }\n  .solid-form-dialog:not([open])::backdrop,\n  .solid-form-dialog[data-solid-closing]::backdrop {\n    background: transparent;\n    transition-duration: var(--solid-duration-exit);\n    transition-timing-function: var(--solid-ease-exit);\n  }\n  /* A dialog opened from another one takes its place, like a new page. More\n   * in docs/panel.md. */\n  .solid-form-dialog[data-solid-covered] {\n    opacity: 0;\n    translate: 0 1rem;\n    visibility: hidden;\n    transition-property: opacity, translate, visibility;\n    transition-duration: var(--solid-duration-exit);\n    transition-timing-function: var(--solid-ease-exit);\n  }\n  /* The backdrop inherits from its dialog; the covered one keeps dimming. */\n  .solid-form-dialog[data-solid-covered]::backdrop {\n    visibility: visible;\n  }\n  .solid-form-dialog[data-solid-stacked]::backdrop {\n    background: transparent;\n  }\n  /* Keep a closing dialog rendered, and in the top layer, while it fades\n   * out. More in docs/panel.md. */\n  @supports (overlay: auto) {\n    .solid-form-dialog {\n      transition-property: opacity, translate, display, overlay;\n      transition-behavior: allow-discrete;\n    }\n    .solid-form-dialog::backdrop {\n      transition-property: background-color, display, overlay;\n      transition-behavior: allow-discrete;\n    }\n  }\n  @starting-style {\n    .solid-form-dialog[open]::backdrop {\n      background: transparent;\n    }\n  }\n  /* On a phone, a dialog spans the top of the screen. */\n  @media (max-width: 480px) {\n    .solid-form-dialog {\n      inline-size: 100%;\n      max-inline-size: 100%;\n      max-block-size: 100dvh;\n      margin: 0 0 auto;\n      border-inline: 0;\n      border-block-start: 0;\n    }\n    /* A list dialog takes the whole screen. */\n    .solid-frame-dialog {\n      --solid-app-height: 100dvh;\n      --solid-app-max-height: 100dvh;\n    }\n  }\n}\n\n@layer component {\n  .solid-disclosure {\n    box-sizing: border-box;\n    min-block-size: var(--solid-target);\n    padding: 0.75rem var(--solid-inset);\n    background: var(--solid-surface);\n    color: var(--solid-text);\n    font-weight: var(--solid-semibold);\n    cursor: pointer;\n  }\n}\n" };
  return __toCommonJS(stdin_exports);
})();
