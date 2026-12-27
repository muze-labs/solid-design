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

  // js/row-heights.mjs
  function rowHeights(length, estimate) {
    const sums = new Float64Array(length + 1);
    const measured = new Float64Array(length);
    const firstBit = length ? 2 ** Math.floor(Math.log2(length)) : 0;
    return {
      top(index) {
        let pixels = index * estimate;
        for (let i = index; i > 0; i -= i & -i) pixels += sums[i];
        return pixels;
      },
      at(pixels) {
        let row = 0, correction = 0;
        for (let bit = firstBit; bit; bit >>= 1) {
          const next = row + bit;
          if (next <= length && next * estimate + correction + sums[next] <= pixels) {
            correction += sums[next];
            row = next;
          }
        }
        return Math.min(row, Math.max(0, length - 1));
      },
      set(index, height) {
        if (index < 0 || index >= length || !Number.isFinite(height) || height <= 0) return false;
        const delta = height - (measured[index] || estimate);
        if (!delta) return false;
        measured[index] = height;
        for (let i = index + 1; i <= length; i += i & -i) sums[i] += delta;
        return true;
      }
    };
  }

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
    const group = node("div", "presentation", "solid-grid-window");
    body.append(group);
    let from = 0;
    let sticky = host.scrolling !== "continuous";
    body.dataset.scrolling = sticky ? "sticky" : "continuous";
    function setScrolling(mode) {
      if (mode !== "sticky" && mode !== "continuous") throw TypeError("Unknown grid scrolling mode");
      sticky = mode === "sticky";
      body.dataset.scrolling = mode;
      if (root.clientHeight) paint();
    }
    function placeGroup() {
      if (!rows.length) return;
      if (!sticky) {
        group.style.top = top(from) + "px";
        group.style.height = "";
        return;
      }
      const available = viewport(), y = root.scrollTop, total = top(rows.length);
      const start = top(from), inside = Math.max(0, y - start);
      const excess = Math.max(0, top(from + 1) - start - available);
      const shift = y + available >= total - 0.5 ? Math.max(0, total - available - start) : Math.min(inside, excess);
      group.style.top = height - shift + "px";
      group.style.height = Math.min(total, available + shift) + "px";
    }
    let rows = [], cols = [], indexes = /* @__PURE__ */ new Map(), rendered = /* @__PURE__ */ new Map(), height = 46;
    let active, anchor, editor, frame;
    let sizes, measured = false, width = 0;
    const top = (i) => sizes ? sizes.top(i) : i * height;
    const rowAt = (y) => sizes ? sizes.at(y) : Math.max(0, Math.floor(y / height));
    const viewport = () => Math.max(1, root.clientHeight - height);
    function bookmark() {
      const y = root.scrollTop, i = rowAt(y);
      return { i, fraction: (y - top(i)) / Math.max(1, top(i + 1) - top(i)), bottom: y > 0 && y + viewport() >= top(rows.length) - 1 };
    }
    function position(mark) {
      body.style.height = top(rows.length) + "px";
      if (mark && rows.length) {
        const i = Math.min(mark.i, rows.length - 1);
        const y = mark.bottom ? top(rows.length) - viewport() : top(i) + Math.min(mark.fraction * (top(i + 1) - top(i)), top(i + 1) - top(i) - 1);
        if (Math.abs(y - root.scrollTop) > 0.5) root.scrollTop = y;
      }
      if (rendered.size) placeGroup();
    }
    function resetLayout(mark) {
      width = root.clientWidth;
      sizes = measured ? rowHeights(rows.length, Math.round(height * 1.8)) : null;
      position(mark);
    }
    function reconcile() {
      if (!sizes || !root.clientHeight) return;
      const mark = bookmark();
      let changed = false;
      for (const [i, tr] of rendered) {
        if (sizes.set(i, tr.getBoundingClientRect().height)) changed = true;
      }
      if (changed) {
        position(mark);
        scroll();
      }
    }
    const rowObserver = new ResizeObserver(reconcile);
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
      if (measured) rowObserver.observe(tr);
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
      const first = Math.max(0, rowAt(root.scrollTop) - (sticky ? 0 : 3));
      const count = sizes ? rowAt(root.scrollTop + viewport()) - first + 5 : Math.ceil(root.clientHeight / height) + 7;
      const slice = host.window?.(rows, first, count, scroll);
      const offset = slice?.length ? indexes.get(slice[0].id) : first;
      const start = sticky ? first : offset;
      const end = Math.min(rows.length, offset + (slice?.length ?? count));
      from = start;
      const [r, c] = pos(active), box = range();
      const wanted = /* @__PURE__ */ new Set();
      if (r != null && r < start) wanted.add(r);
      for (let i = start; i < end; i++) wanted.add(i);
      if (r != null) wanted.add(r);
      for (const [i, tr] of rendered) if (!wanted.has(i)) {
        rowObserver.unobserve(tr);
        tr.remove();
        rendered.delete(i);
      }
      let previous = null;
      for (const i of wanted) {
        let tr = rendered.get(i);
        if (!tr) {
          tr = drawRow(rows[i], i);
          rendered.set(i, tr);
          group.insertBefore(tr, previous ? previous.nextSibling : group.firstChild);
        }
        tr.toggleAttribute("data-parked", i < start || i >= end);
        previous = tr;
        [...tr.children].forEach((td, j) => {
          td.toggleAttribute("data-active", i === r && j === c);
          td.setAttribute("aria-selected", i >= box.top && i <= box.bottom && j >= box.left && j <= box.right);
        });
      }
      placeGroup();
      reconcile();
      if (r == null) root.removeAttribute("aria-activedescendant");
      else root.setAttribute("aria-activedescendant", cellId(r, c));
    }
    function reveal() {
      const [r, c] = pos(active);
      if (r == null || !root.clientHeight) return;
      for (let pass = 0; pass < (measured ? 2 : 1); pass++) {
        const y = root.scrollTop, start = top(r), end = top(r + 1);
        const visibleTop = sticky ? top(rowAt(y)) : y;
        if (start < visibleTop || end - start > viewport() || start < y && y + viewport() >= top(rows.length) - 0.5)
          root.scrollTop = sticky ? Math.ceil(start) : start;
        else if (end > visibleTop + viewport()) {
          const target = end - viewport(), first2 = rowAt(target);
          root.scrollTop = sticky && top(first2) < target ? Math.ceil(top(first2 + 1)) : target;
        } else if (pass) break;
        paint();
      }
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
      if (size !== height || measured && width !== root.clientWidth) {
        const mark = bookmark();
        height = size;
        resetLayout(mark);
      }
      paint();
    }
    function update(next, columns, sort, { reset = false, focus = false, preferred, measureRows = false } = {}) {
      if (editor) throw Error("Finish the active cell before changing the view.");
      const mark = reset ? null : bookmark();
      measured = measureRows;
      root.toggleAttribute("data-measure-rows", measured);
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
      rowObserver.disconnect();
      rendered.clear();
      group.replaceChildren();
      from = 0;
      group.style.top = group.style.height = "";
      resetLayout(mark);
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
        rowObserver.unobserve(rendered.get(r));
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
      if (measured) td.parentNode.style.minHeight = top(r + 1) - top(r) + "px";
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
          next = [sizes ? Math.min(r - 1, rowAt(top(r) - viewport())) : r - page, c];
          break;
        case "PageDown":
          next = [sizes ? Math.max(r + 1, rowAt(top(r) + viewport())) : r + page, c];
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
      const { top: top2, left, bottom, right } = range();
      const text = rows.slice(top2, bottom + 1).map((row) => cols.slice(left, right + 1).map((col) => host.read(row, col)).join("	")).join("\n");
      e.preventDefault();
      e.clipboardData.setData("text/plain", text);
    }
    function paste(e) {
      if (editor || !active || e.target !== root) return;
      e.preventDefault();
      const { top: top2, left } = range();
      const changes = [];
      const lines = e.clipboardData.getData("text/plain").replace(/\r/g, "").replace(/\n$/, "").split("\n");
      for (const [i, line] of lines.entries()) for (const [j, text] of line.split("	").entries()) {
        if (!rows[top2 + i] || !cols[left + j] || !editable(top2 + i, left + j))
          return host.error("The paste would cross a read-only cell or the edge of the grid.");
        changes.push({ ...point(top2 + i, left + j), text });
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
      setScrolling,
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
        rowObserver.disconnect();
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
    const deferred = doc.querySelector?.("link[data-solid-sheet][data-solid-href]");
    const selector = deferred ? "use[href], use[data-solid-href]" : "use[href]";
    const update = (use) => {
      const href = use.dataset?.solidHref || use.getAttribute("href");
      if (!href) return;
      const next = href.replace(pattern, "$1" + name + "-icons.svg$2");
      if (use.dataset?.solidHref) delete use.dataset.solidHref;
      if (use.getAttribute("href") !== next) use.setAttribute("href", next);
    };
    doc[watching]?.disconnect();
    delete doc[watching];
    if (deferred || name !== "feather" || previous !== name) doc.querySelectorAll(selector).forEach(update);
    if (deferred || name !== "feather") {
      const observer = new MutationObserver((records) => {
        for (const change of records) {
          if (change.type === "attributes" && change.target.localName === "use") update(change.target);
          for (const node of change.addedNodes) {
            if (node.nodeType !== 1) continue;
            if (node.localName === "use") update(node);
            else node.querySelectorAll(selector).forEach(update);
          }
        }
      });
      observer.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ["href", "data-solid-href"] });
      doc[watching] = observer;
    }
    return name;
  }

  // js/design.mjs
  var request = /* @__PURE__ */ Symbol.for("solid-design.request");
  var loading = /* @__PURE__ */ Symbol.for("solid-design.loading");
  function getDesignLanguage(doc = document) {
    const value = doc.documentElement.dataset.solidDesign;
    return Object.hasOwn(designLanguages, value) ? value : "metro";
  }
  function loadSheet(sheet, initial) {
    if (sheet[loading]) return sheet[loading];
    if (sheet.hasAttribute("href")) return;
    if (initial) sheet.setAttribute("blocking", "render");
    sheet.media = initial ? "all" : "not all";
    sheet[loading] = new Promise((resolve, reject) => {
      function finish(event) {
        sheet.removeEventListener("load", finish);
        sheet.removeEventListener("error", finish);
        sheet.removeAttribute("blocking");
        delete sheet[loading];
        if (event.type === "error") {
          sheet.removeAttribute("href");
          sheet.replaceWith(sheet.cloneNode());
          reject(new Error("Cannot load " + sheet.dataset.solidHref));
        } else {
          resolve();
        }
      }
      sheet.addEventListener("load", finish);
      sheet.addEventListener("error", finish);
      sheet.href = sheet.dataset.solidHref;
    });
    return sheet[loading];
  }
  function setDesignLanguage(value, doc = document) {
    const language = typeof value === "string" && Object.hasOwn(designLanguages, value) ? value : "metro";
    const root = doc.documentElement;
    const sheets = [...doc.querySelectorAll('link[rel="stylesheet"][data-solid-sheet]')];
    if (sheets.length && !sheets.some((s) => s.dataset.solidSheet === language)) {
      throw new Error("Missing stylesheet for " + language);
    }
    const selected = sheets.filter((s) => s.dataset.solidSheet.split(/\s+/).includes(language));
    const current = doc[request] = /* @__PURE__ */ Symbol();
    function apply() {
      const previous = root.dataset.solidDesign;
      for (const sheet of sheets) {
        const media = selected.includes(sheet) ? "all" : "not all";
        if (sheet.dataset.solidHref && sheet.sheet) {
          sheet.sheet.media.mediaText = media;
        } else if (sheet.media !== media) {
          sheet.media = media;
        }
      }
      root.dataset.solidDesign = language;
      setIconSet(designLanguages[language], doc);
      if (previous !== language) {
        doc.dispatchEvent(new CustomEvent("solid-design-change", { detail: { language, previous } }));
      }
      return language;
    }
    const lazy = selected.filter((sheet) => sheet.dataset.solidHref);
    if (!lazy.length) return apply();
    const initial = !root.dataset.solidDesign;
    const ready = Promise.all(lazy.map((sheet) => loadSheet(sheet, initial)));
    if (initial) apply();
    return ready.then(() => {
      if (doc[request] !== current) return;
      return initial ? language : apply();
    }, (error) => {
      if (doc[request] === current) throw error;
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
  return __toCommonJS(stdin_exports);
})();
