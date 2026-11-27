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
    css: () => css,
    init: () => init
  });

  // js/filter.mjs
  function enhanceFilter(list) {
    const field = list.querySelector("[data-solid-search]");
    const input = field?.querySelector('input[type="search"]');
    if (!input) return;
    function filter() {
      const query = input.value.trim().toLocaleLowerCase();
      let count = 0;
      for (const group of list.querySelectorAll("[data-solid-group]")) {
        let matches = 0;
        for (const item of group.querySelectorAll(".solid-list > li")) {
          item.hidden = !item.textContent.toLocaleLowerCase().includes(query);
          if (!item.hidden) matches++;
        }
        group.hidden = matches === 0;
        count += matches;
      }
      const index = list.querySelector(".solid-jump-index");
      if (index) index.hidden = Boolean(query);
      const feedback = list.querySelector("[data-solid-results]");
      if (feedback) feedback.textContent = query ? `${count} ${count === 1 ? "match" : "matches"}` : "";
    }
    input.addEventListener("input", filter);
    field.hidden = false;
    filter();
  }

  // js/letter-list.mjs
  function enhanceLetterList(list) {
    const doc = list.ownerDocument;
    const win = doc.defaultView;
    const reduceMotion = win.matchMedia("(prefers-reduced-motion: reduce)");
    const box = scroller(list);
    list.addEventListener("click", (event) => {
      const link = event.target.closest('.solid-jump-index a[href^="#"]');
      if (!link || reduceMotion.matches || event.defaultPrevented) return;
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = doc.getElementById(decodeURIComponent(link.hash.slice(1)));
      if (!target) return;
      event.preventDefault();
      const top = box.scrollTop;
      win.location.hash = link.hash;
      box.scrollTop = top;
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }
  function scroller(element) {
    for (let node = element; node; node = node.parentElement) {
      if (/auto|scroll/.test(getComputedStyle(node).overflowY)) return node;
    }
    return element.ownerDocument.scrollingElement;
  }

  // js/list-detail.mjs
  function enhanceListDetail(layout) {
    const doc = layout.ownerDocument;
    const win = doc.defaultView;
    const master = layout.querySelector(".solid-master");
    function select(event) {
      if (event && event.newURL !== win.location.href) return;
      const target = layout.querySelector(".solid-detail:target");
      const links = master?.querySelectorAll(".solid-row[href]") || [];
      let previous;
      for (const link of links) {
        if (target && link.hash === "#" + target.id) {
          link.setAttribute("aria-current", "true");
        } else {
          link.removeAttribute("aria-current");
        }
        if (link.href === event?.oldURL) previous = link;
      }
      if (target) {
        target.focus({ preventScroll: true });
      } else if (previous) {
        const destination = doc.querySelector(":target");
        if (!destination || master.contains(destination)) previous.focus();
      }
    }
    win.addEventListener("hashchange", select);
    select();
  }

  // js/index.mjs
  var enhanced = /* @__PURE__ */ new WeakSet();
  function init(root = document) {
    for (const element of root.querySelectorAll("[data-solid-filter], .solid-letter-list, .solid-list-detail")) {
      if (enhanced.has(element)) continue;
      if (element.matches("[data-solid-filter]")) enhanceFilter(element);
      if (element.matches(".solid-letter-list")) enhanceLetterList(element);
      if (element.matches(".solid-list-detail")) enhanceListDetail(element);
      enhanced.add(element);
    }
  }

  // <stdin>
  var css = { "solid-theme": `@layer reset, setup, theme, base, component, page, utility;

/* Text boxes use a light color-scheme in both modes. Registering the colours
 * they consume resolves light-dark() on the theme element, so the box still
 * receives the dark-mode values. */
@property --solid-control-surface { syntax: '<color>'; inherits: true; initial-value: #ffffff; }
@property --solid-border { syntax: '<color>'; inherits: true; initial-value: #767676; }
@property --solid-accent { syntax: '<color>'; inherits: true; initial-value: #0050ef; }
@property --solid-error { syntax: '<color>'; inherits: true; initial-value: #c50f00; }

@layer theme {
  /* THE DS ADAPTER. Keep all --ds-* references in this section.
   * Reapply .solid-theme at an independently themed boundary to resolve aliases
   * against that boundary's host tokens. Override on the same element.
   *
   * The remaining values follow the Windows Phone 8 design library: black or
   * white surfaces, one accent colour, flat chrome, Segoe type in light weights
   * for display sizes, and short exponential motion. Values that fall short of
   * WCAG AA contrast in the original (subtle text, white on cyan) are adjusted.
   */
  .solid-theme {
    --solid-space: var(--ds-space, 1.6rem);

    --solid-font: "Segoe UI", "Segoe WP", Selawik, "Open Sans", "Noto Sans", "Helvetica Neue", Arial, sans-serif;
    --solid-light: 300;
    --solid-semibold: 600;

    --solid-surface: light-dark(#ffffff, #000000);
    --solid-chrome: light-dark(#e6e6e6, #1f1f1f);
    --solid-text: light-dark(#1a1a1a, #ffffff);
    --solid-muted: light-dark(#616161, #a6a6a6);
    --solid-divider: light-dark(#cccccc, #333333);
    --solid-close-surface: light-dark(#d4d4d4, #333333);
    --solid-accent: light-dark(#0050ef, #1ba1e2);
    --solid-on-accent: light-dark(#ffffff, #000000);
    --solid-selected: light-dark(rgb(0 0 0 / 0.08), rgb(255 255 255 / 0.14));
    --solid-error: light-dark(#c50f00, #ff5c4d);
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

    --solid-ease: cubic-bezier(0.1, 0.9, 0.2, 1);
    --solid-duration: 0.25s;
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
  :where(.solid-theme) a { color: var(--solid-accent); }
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
}
`, "solid-heading": "@layer component {\n  /* An uppercase application title above a large, light page title. */\n  .solid-context, .solid-title, .solid-section-title, .solid-caption {\n    margin: 0;\n    font-family: var(--solid-font);\n    overflow-wrap: anywhere;\n  }\n  .solid-context {\n    font-size: 0.875rem;\n    font-weight: var(--solid-semibold);\n    line-height: 1.5;\n    letter-spacing: 0.04em;\n    text-transform: uppercase;\n    color: var(--solid-text);\n  }\n  .solid-title {\n    margin-inline-start: -0.04em;\n    font-size: clamp(2.75rem, 8vw, 5rem);\n    font-weight: var(--solid-light);\n    line-height: 1.05;\n    letter-spacing: -0.02em;\n  }\n  .solid-section-title {\n    font-size: clamp(1.75rem, 3.5vw, 2.5rem);\n    font-weight: var(--solid-light);\n    line-height: 1.15;\n    letter-spacing: -0.01em;\n  }\n  .solid-caption { color: var(--solid-muted); font-size: 0.9375rem; }\n}\n", "solid-button": "@layer component {\n  /* Metro buttons are outlined in the text colour and fill with the accent while pressed. */\n  .solid-button {\n    box-sizing: border-box;\n    display: inline-flex;\n    align-items: center;\n    justify-content: center;\n    gap: 0.5rem;\n    min-block-size: var(--solid-target);\n    min-inline-size: var(--solid-target);\n    padding: 0.4375rem 1.25rem;\n    margin: 0;\n    border: var(--solid-stroke) solid var(--solid-text);\n    border-radius: var(--solid-radius);\n    background: transparent;\n    color: var(--solid-text);\n    font: inherit;\n    font-size: 1rem;\n    font-weight: var(--solid-semibold);\n    line-height: 1.4;\n    text-transform: none;\n    text-decoration: none;\n    cursor: pointer;\n    transition: scale var(--solid-duration) var(--solid-ease);\n  }\n  .solid-button-primary {\n    border-color: var(--solid-accent);\n    background: var(--solid-accent);\n    color: var(--solid-on-accent);\n  }\n  .solid-button-quiet {\n    border-color: transparent;\n  }\n  .solid-button:hover {\n    background: var(--solid-selected);\n  }\n  .solid-button-primary:hover {\n    background: color-mix(in srgb, var(--solid-accent) 85%, var(--solid-surface));\n  }\n  .solid-button[aria-expanded='true'] {\n    background: var(--solid-selected);\n  }\n  .solid-button[aria-pressed='true'],\n  .solid-button:active {\n    border-color: var(--solid-accent);\n    background: var(--solid-accent);\n    color: var(--solid-on-accent);\n  }\n  .solid-button:active {\n    scale: var(--solid-press);\n  }\n  .solid-button:disabled {\n    opacity: 0.4;\n    cursor: default;\n    pointer-events: none;\n  }\n  @media (forced-colors: active) {\n    .solid-button { border-color: ButtonText; }\n  }\n}\n", "solid-command-bar": `@layer component {
  /* An application bar: flat chrome with lowercase commands, as on Windows Phone. */
  .solid-command-bar {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0;
    padding: 0 0.5rem;
    background: var(--solid-chrome);
    color: var(--solid-text);
  }
  .solid-command {
    display: inline-flex;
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
    font-size: 1rem;
    text-decoration: none;
    text-transform: lowercase;
    cursor: pointer;
    transition: scale var(--solid-duration) var(--solid-ease);
  }
  .solid-command:hover {
    background: var(--solid-selected);
  }
  .solid-command[aria-current="page"] {
    color: var(--solid-accent);
    box-shadow: inset 0 -3px var(--solid-accent);
  }
  .solid-command:active {
    scale: var(--solid-press);
  }
  .solid-overflow { position: relative; margin-inline-start: auto; }
  .solid-overflow-trigger { list-style: none; }
  .solid-overflow-trigger::-webkit-details-marker { display: none; }
  /* The menu continues the bar's chrome, like the expanded application bar. */
  .solid-overflow-items {
    position: absolute;
    z-index: 2;
    inset-inline-end: 0;
    display: grid;
    padding-block: 0.5rem;
    min-inline-size: 12rem;
    background: var(--solid-chrome);
    color: var(--solid-text);
    box-shadow: var(--solid-popup-elevation);
  }
  .solid-overflow-items > .solid-command {
    justify-content: flex-start;
    padding-inline: 1rem;
    font-size: 1.125rem;
  }
  @media (forced-colors: active) {
    .solid-overflow-items { border: 1px solid CanvasText; }
  }
}
`, "solid-field": "@layer component {\n  .solid-label {\n    display: block;\n    margin: 0;\n    font-size: 0.9375rem;\n    font-weight: 400;\n    color: var(--solid-muted);\n  }\n  .solid-hint,\n  .solid-error,\n  .solid-status {\n    margin: 0;\n    font-size: 0.875rem;\n    line-height: 1.45;\n    color: var(--solid-muted);\n  }\n  .solid-error {\n    color: var(--solid-error);\n  }\n  /* A light text box in both modes. It turns white with an accent border while editing. */\n  .solid-control {\n    box-sizing: border-box;\n    display: block;\n    inline-size: 100%;\n    min-inline-size: 0;\n    min-block-size: var(--solid-target);\n    block-size: auto;\n    padding: 0.5rem 0.625rem;\n    margin: 0;\n    border: var(--solid-stroke) solid var(--solid-border);\n    border-radius: var(--solid-radius);\n    outline: none;\n    background: var(--solid-control-surface);\n    color: var(--solid-control-text);\n    caret-color: var(--solid-accent);\n    color-scheme: light;\n    font: inherit;\n    font-size: 1rem;\n    line-height: 1.45;\n  }\n  .solid-control::placeholder {\n    color: var(--solid-control-hint);\n    opacity: 1;\n  }\n  .solid-control:focus {\n    border-color: var(--solid-accent);\n    background: var(--solid-control-focus-surface);\n  }\n  .solid-control[readonly] {\n    border-color: var(--solid-divider);\n    background: transparent;\n    color: var(--solid-text);\n    color-scheme: inherit;\n  }\n  .solid-control:disabled {\n    opacity: 0.4;\n    cursor: default;\n  }\n  .solid-control[aria-invalid='true'] {\n    border-color: var(--solid-error);\n  }\n  .solid-textarea {\n    min-block-size: 6rem;\n    resize: vertical;\n  }\n  .solid-field {\n    display: grid;\n    gap: 0.25rem;\n    min-inline-size: 0;\n    margin: 0;\n  }\n  .solid-fields {\n    display: grid;\n    gap: var(--solid-gap);\n    min-inline-size: 0;\n  }\n  .solid-field-row {\n    display: grid;\n    grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));\n    gap: var(--solid-gap);\n  }\n  .solid-choices {\n    min-inline-size: 0;\n    border: 0;\n    padding: 0;\n    margin: 0;\n  }\n  .solid-legend {\n    padding: 0;\n    margin-block-end: 0.25rem;\n    font-size: 0.9375rem;\n    font-weight: 400;\n    color: var(--solid-muted);\n  }\n  .solid-choice {\n    display: flex;\n    align-items: center;\n    gap: 0.75rem;\n    min-block-size: var(--solid-target);\n    margin: 0;\n    font-size: 1rem;\n  }\n  .solid-choice-input {\n    flex: none;\n    inline-size: 1.25rem;\n    block-size: 1.25rem;\n    margin: 0;\n    accent-color: var(--solid-accent);\n  }\n  .solid-actions {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    justify-content: flex-end;\n    gap: 0.75rem;\n    margin: 0;\n  }\n}\n\n@layer component {\n  /* .solid-control removes the outline for pointer focus; restore it for keyboard focus. */\n  .solid-control:focus-visible {\n    outline: 2px solid var(--solid-focus);\n    outline-offset: 2px;\n  }\n}\n", "solid-grouped-list": '@layer component {\n  /* Group headings in the accent colour; rows lead with large light type. */\n  .solid-group-title {\n    margin: 1.25rem 0 0.25rem;\n    font: var(--solid-light) 1.75rem/1.2 var(--solid-font);\n    color: var(--solid-accent);\n    text-transform: lowercase;\n  }\n  .solid-list { list-style: none; margin: 0; padding: 0; }\n  .solid-list > li { margin: 0; }\n  .solid-row {\n    box-sizing: border-box;\n    display: grid;\n    align-content: center;\n    gap: 0.125rem;\n    min-block-size: var(--solid-target);\n    padding: 0.5rem 0.75rem;\n    color: inherit;\n    text-decoration: none;\n    font-size: 1.375rem;\n    font-weight: var(--solid-light);\n    line-height: 1.25;\n    overflow-wrap: anywhere;\n    transition: scale var(--solid-duration) var(--solid-ease);\n  }\n  .solid-row:hover {\n    background: var(--solid-selected);\n  }\n  .solid-row:active {\n    scale: var(--solid-press);\n  }\n  .solid-row[aria-current="true"] {\n    color: var(--solid-accent);\n    box-shadow: inset 4px 0 var(--solid-accent);\n  }\n  .solid-row-note {\n    font-size: 0.9375rem;\n    font-weight: 400;\n    color: var(--solid-muted);\n  }\n  @media (forced-colors: active) {\n    .solid-row[aria-current="true"] { outline: 2px solid Highlight; }\n  }\n}\n', "solid-jump-index": "@layer component {\n  /* Accent tiles with the letter in the lower corner, as in a Windows Phone jump list. */\n  .solid-jump-index { display: flex; flex-wrap: wrap; gap: 0.375rem; }\n  .solid-jump {\n    box-sizing: border-box;\n    display: inline-flex;\n    align-items: flex-end;\n    justify-content: flex-start;\n    min-inline-size: 3rem;\n    min-block-size: 3rem;\n    padding: 0.125rem 0.375rem;\n    background: var(--solid-accent);\n    color: var(--solid-on-accent);\n    font-size: 1.625rem;\n    font-weight: var(--solid-light);\n    line-height: 1;\n    text-decoration: none;\n    text-transform: lowercase;\n    transition: scale var(--solid-duration) var(--solid-ease);\n  }\n  .solid-jump:hover {\n    background: color-mix(in srgb, var(--solid-accent) 85%, var(--solid-surface));\n  }\n  .solid-jump:active {\n    scale: var(--solid-press);\n  }\n\n  /* A list grouped by initial. Each group heading holds its initial as a tile\n   * that stays at the top while the group scrolls past. The tile links to the\n   * alphabet index. While the index is the URL target it replaces the list;\n   * choosing an initial targets that group and brings the list back. */\n  .solid-group-letter {\n    position: sticky;\n    inset-block-start: var(--solid-sticky-top);\n    z-index: 1;\n    display: flex;\n    inline-size: fit-content;\n    /* No bottom margin: a sticky box keeps its margin inside its group, which\n     * would let the group's last row show below the tile as it leaves. */\n    margin: 0.75rem 0 0;\n    font: inherit;\n  }\n  /* A group heading only takes focus as a link target; its tile link shows focus. */\n  .solid-group-letter:focus {\n    outline: none;\n  }\n  .solid-letter-list > .solid-jump-index {\n    padding-block: 0.75rem;\n  }\n  .solid-letter-list > .solid-jump-index:not(:target) {\n    display: none;\n  }\n  .solid-letter-list:has(> .solid-jump-index:target) > :not(.solid-jump-index) {\n    display: none;\n  }\n\n  @media (forced-colors: active) {\n    .solid-jump { border: 1px solid LinkText; }\n  }\n}\n", "solid-list-detail": "@layer component {\n  /* A list and its detail. On a narrow layout they form a horizontal strip of\n   * two panes: swipe between them, or follow a row's link and the strip scrolls\n   * to its detail. On a wide layout they sit side by side. Either way each pane\n   * scrolls vertically on its own.\n   *\n   * The layout is at most as tall as the viewport. Give it a height (for example\n   * as a flex item filling the app below its header) to make it fill exactly\n   * that space. Its own container query cannot restyle it, so the strip settings\n   * stay on in the wide layout, where the panes fit and nothing scrolls. */\n  .solid-list-detail {\n    container: solid-list-detail / inline-size;\n    display: flex;\n    gap: var(--solid-gap);\n    max-block-size: var(--solid-list-detail-height, 100dvh);\n    overflow-x: auto;\n    overflow-y: hidden;\n    overscroll-behavior-x: contain;\n    scroll-snap-type: x mandatory;\n    scrollbar-width: none;\n  }\n  @media (prefers-reduced-motion: no-preference) {\n    .solid-list-detail { scroll-behavior: smooth; }\n  }\n  .solid-master, .solid-detail, .solid-detail-empty {\n    box-sizing: border-box;\n    flex: 0 0 100%;\n    min-inline-size: 0;\n    margin: 0;\n    /* Room for focus outlines at the sides of the scrolling pane. No block\n     * padding, so sticky content meets the top edge exactly. */\n    padding-inline: 0.25rem;\n    overflow-y: auto;\n    scroll-snap-align: start;\n  }\n  .solid-detail { display: none; }\n  .solid-detail:target {\n    display: block;\n    animation: solid-enter var(--solid-duration) var(--solid-ease);\n  }\n  /* The detail takes focus so reading continues there, but it is not a control\n   * and Tab cannot reach it, so it shows no focus outline. */\n  .solid-detail:focus {\n    outline: none;\n  }\n  .solid-detail-empty { color: var(--solid-muted); }\n  .solid-list-detail:has(> .solid-detail:target) > .solid-detail-empty { display: none; }\n  @container solid-list-detail (min-width: 40rem) {\n    .solid-master { flex: 2 1 0; }\n    .solid-detail, .solid-detail-empty { flex: 3 1 0; }\n  }\n}\n", "solid-panel": "@layer component {\n  /* Flat two-tone panels: the heading on the page surface, controls on chrome. */\n  .solid-panel,\n  .solid-form-dialog {\n    box-sizing: border-box;\n    padding: 0;\n    border: 1px solid var(--solid-divider);\n    border-radius: var(--solid-radius);\n    background: var(--solid-chrome);\n    color: var(--solid-text);\n    font: inherit;\n    min-inline-size: 0;\n  }\n  .solid-panel {\n    container-type: inline-size;\n  }\n  .solid-panel-floating {\n    margin: 1rem;\n    box-shadow: var(--solid-elevation);\n  }\n  .solid-panel-docked {\n    margin: 0;\n    border-inline: 0;\n    border-block-end: 0;\n    box-shadow: none;\n  }\n  .solid-panel-header {\n    display: flex;\n    align-items: stretch;\n    gap: 0.5rem;\n    min-block-size: 3.625rem;\n    padding-inline-start: var(--solid-inset);\n    background: var(--solid-surface);\n    border-block-end: 1px solid var(--solid-divider);\n  }\n  .solid-panel-title {\n    align-self: center;\n    flex: 1;\n    min-inline-size: 0;\n    overflow-wrap: anywhere;\n    margin: 0;\n    padding-block: 0.75rem;\n    font: inherit;\n    font-size: 1.25rem;\n    font-weight: var(--solid-semibold);\n  }\n  .solid-panel-action {\n    align-self: center;\n  }\n  .solid-panel-content {\n    display: grid;\n    gap: var(--solid-gap);\n    min-inline-size: 0;\n    padding: var(--solid-inset);\n  }\n  .solid-panel-footer {\n    padding: calc(var(--solid-inset) * 0.5)\n      var(--solid-inset);\n    border-block-start: 1px solid var(--solid-divider);\n    background: var(--solid-surface);\n  }\n  .solid-close {\n    position: relative;\n    isolation: isolate;\n    display: grid;\n    place-items: center;\n    align-self: stretch;\n    flex: none;\n    min-inline-size: 3.375rem;\n    min-block-size: var(--solid-target);\n    margin: 0;\n    padding: 0.5rem 0.5625rem 0.5rem 1.25rem;\n    border: 0;\n    border-radius: 0;\n    background: transparent;\n    color: var(--solid-text);\n    font: inherit;\n    cursor: pointer;\n  }\n  /* Sizes The DS Feather icon (ds-icon ds-icon-feather) inside the close button. */\n  .solid-close-icon {\n    inline-size: 1.75rem;\n    block-size: 1.75rem;\n  }\n  /* Clip the decorative background, not the button or its focus indicator. */\n  .solid-close::before {\n    content: '';\n    position: absolute;\n    inset: 0;\n    z-index: -1;\n    background: var(--solid-close-surface);\n    clip-path: polygon(0 0, 15px 100%, 100% 100%, 100% 0);\n  }\n  .solid-close:dir(rtl)::before {\n    clip-path: polygon(0 0, 0 100%, calc(100% - 15px) 100%, 100% 0);\n  }\n  .solid-close:focus-visible {\n    outline-offset: -3px;\n  }\n  /* A dialog uses the page surface throughout, for header and body alike. */\n  .solid-form-dialog {\n    background: var(--solid-surface);\n    inline-size: min(34rem, calc(100% - 2rem));\n    max-inline-size: calc(100% - 2rem);\n    max-block-size: calc(100dvh - 2rem);\n    margin: auto;\n    overflow: auto;\n    box-shadow: var(--solid-elevation);\n  }\n  /* On a single surface, the header needs no rule between it and the body. */\n  .solid-form-dialog .solid-panel-header {\n    border-block-end: 0;\n  }\n  .solid-form-dialog:not([open]) {\n    display: none;\n  }\n  .solid-form-dialog[open] {\n    display: block;\n    animation: solid-enter var(--solid-duration) var(--solid-ease);\n  }\n  .solid-form-dialog::backdrop {\n    background: #0009;\n  }\n  /* On a phone, a dialog spans the top of the screen like a Windows Phone message box. */\n  @media (max-width: 480px) {\n    .solid-form-dialog {\n      inline-size: 100%;\n      max-inline-size: 100%;\n      max-block-size: 100dvh;\n      margin: 0 0 auto;\n      border-inline: 0;\n      border-block-start: 0;\n    }\n  }\n}\n\n@layer component {\n  .solid-disclosure {\n    box-sizing: border-box;\n    min-block-size: var(--solid-target);\n    padding: 0.75rem var(--solid-inset);\n    background: var(--solid-surface);\n    color: var(--solid-text);\n    font-weight: var(--solid-semibold);\n    cursor: pointer;\n  }\n}\n" };
  return __toCommonJS(stdin_exports);
})();
