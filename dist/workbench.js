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
    for (const element of root.querySelectorAll("[data-solid-filter], .solid-list-detail")) {
      if (enhanced.has(element)) continue;
      if (element.matches("[data-solid-filter]")) enhanceFilter(element);
      if (element.matches(".solid-list-detail")) enhanceListDetail(element);
      enhanced.add(element);
    }
  }

  // <stdin>
  var css = { "solid-theme": "@layer reset, setup, theme, base, component, page, utility;\n\n@layer theme {\n  /* THE DS ADAPTER. Keep all --ds-* references in this section.\n   * Reapply .solid-theme at an independently themed boundary to resolve aliases\n   * against that boundary's host tokens. Override on the same element.\n   */\n  .solid-theme {\n    --solid-font: var(--ds-font-body, Arial, Helvetica, sans-serif);\n    --solid-space: var(--ds-space, 1.6rem);\n    --solid-shadow: var(--ds-shadow-medium, 0 4px 18px #20304233);\n    --solid-popup-glow: var(--ds-glow-medium, 0 0 18px #d7e7ff45);\n    --solid-glow: var(--ds-glow-small, 0 0 14px #d7e7ff38);\n    --solid-surface: light-dark(#ffffff, #22272d);\n    --solid-chrome: light-dark(#f1f4f6, #2d343c);\n    --solid-text: light-dark(#222b35, #eef1f5);\n    --solid-muted: light-dark(#576472, #b5bfca);\n    --solid-border: light-dark(#83909b, #778593);\n    --solid-divider: light-dark(#d2d9df, #4a535d);\n    --solid-close-surface: light-dark(#e2e8ed, #3a444f);\n    --solid-accent: light-dark(#225d96, #9ccaff);\n    --solid-on-accent: light-dark(#ffffff, #142435);\n    --solid-selected: light-dark(#dfebf6, #384d63);\n    --solid-error: light-dark(#ac2929, #ffaaaa);\n    --solid-focus: var(--solid-accent);\n    --solid-radius: 0;\n    --solid-target: 2.75rem;\n    --solid-gap: calc(var(--solid-space) * 0.75);\n    --solid-inset: var(--solid-space);\n    --solid-elevation: var(--solid-shadow);\n    --solid-popup-elevation: var(--solid-shadow);\n    color-scheme: light;\n  }\n  @media (prefers-color-scheme: dark) {\n    .solid-theme {\n      color-scheme: dark;\n      --solid-elevation: var(--solid-glow);\n      --solid-popup-elevation: var(--solid-popup-glow);\n    }\n  }\n  .solid-theme.ds-lightmode,\n  :where(.ds-lightmode) .solid-theme {\n    color-scheme: light;\n    --solid-elevation: var(--solid-shadow);\n    --solid-popup-elevation: var(--solid-shadow);\n  }\n  .solid-theme.ds-darkmode,\n  :where(.ds-darkmode) .solid-theme {\n    color-scheme: dark;\n    --solid-elevation: var(--solid-glow);\n    --solid-popup-elevation: var(--solid-popup-glow);\n  }\n}\n\n@layer base {\n  .solid-theme {\n    font-family: var(--solid-font);\n    font-size: 1rem;\n    font-weight: 400;\n    line-height: 1.45;\n    color: var(--solid-text);\n    background: var(--solid-surface);\n  }\n}\n\n\n@layer base {\n  :where(.solid-theme) a { color: var(--solid-accent); }\n  :where(.solid-theme) :focus-visible {\n    outline: 2px solid var(--solid-focus);\n    outline-offset: 2px;\n  }\n}\n@layer utility {\n  .solid-theme [hidden] { display: none !important; }\n}\n", "solid-heading": "@layer component {\n  .solid-context, .solid-title, .solid-section-title, .solid-caption {\n    margin: 0;\n    font-family: var(--solid-font);\n    overflow-wrap: anywhere;\n  }\n  .solid-context {\n    font-size: 0.875rem;\n    font-weight: 600;\n    line-height: 1.5;\n    color: var(--solid-muted);\n  }\n  .solid-title {\n    font-size: clamp(2.25rem, 5vw, 4.5rem);\n    font-weight: 400;\n    line-height: 1.06;\n    letter-spacing: -0.045em;\n  }\n  .solid-section-title {\n    font-size: clamp(1.4rem, 3vw, 2rem);\n    font-weight: 500;\n    line-height: 1.2;\n    letter-spacing: -0.025em;\n  }\n  .solid-caption { color: var(--solid-muted); font-size: 0.9375rem; }\n}\n", "solid-button": "@layer component {\n  .solid-button {\n    box-sizing: border-box;\n    display: inline-flex;\n    align-items: center;\n    justify-content: center;\n    gap: 0.5rem;\n    min-block-size: var(--solid-target);\n    min-inline-size: var(--solid-target);\n    padding: 0.5rem 1rem;\n    margin: 0;\n    border: 1px solid transparent;\n    border-radius: var(--solid-radius);\n    background: var(--solid-chrome);\n    color: var(--solid-text);\n    font: inherit;\n    font-size: 0.875rem;\n    font-weight: 500;\n    line-height: 1.4;\n    text-transform: none;\n    text-decoration: none;\n    cursor: pointer;\n  }\n  .solid-button-primary {\n    background: var(--solid-accent);\n    color: var(--solid-on-accent);\n  }\n  .solid-button-quiet {\n    background: transparent;\n  }\n  .solid-button:hover {\n    filter: brightness(0.96);\n  }\n  .solid-button[aria-pressed='true'],\n  .solid-button[aria-expanded='true'] {\n    background: var(--solid-selected);\n    color: var(--solid-text);\n  }\n  .solid-button:disabled {\n    opacity: 0.6;\n    cursor: default;\n    filter: none;\n  }\n  .solid-button:focus-visible { outline: 2px solid var(--solid-focus); outline-offset: -3px; }\n  @media (forced-colors: active) {\n    .solid-button { border: 1px solid ButtonText; }\n  }\n}\n", "solid-command-bar": '@layer component {\n  .solid-command-bar {\n    display: flex;\n    align-items: center;\n    flex-wrap: wrap;\n    gap: 0.25rem;\n    padding: 0.25rem;\n    background: var(--solid-chrome);\n    color: var(--solid-text);\n  }\n  .solid-command {\n    display: inline-flex;\n    justify-content: center;\n    align-items: center;\n    box-sizing: border-box;\n    min-block-size: var(--solid-target);\n    min-inline-size: var(--solid-target);\n    padding: 0.375rem 0.75rem;\n    margin: 0;\n    border: 0;\n    border-radius: 0;\n    background: transparent;\n    color: inherit;\n    font: inherit;\n    font-size: 0.9375rem;\n    text-decoration: none;\n    cursor: pointer;\n  }\n  .solid-command:hover, .solid-command[aria-current="page"] {\n    background: var(--solid-selected);\n    color: var(--solid-text);\n  }\n  .solid-overflow { position: relative; margin-inline-start: auto; }\n  .solid-overflow-trigger { list-style: none; }\n  .solid-overflow-trigger::-webkit-details-marker { display: none; }\n  .solid-overflow-items {\n    position: absolute;\n    z-index: 2;\n    inset-inline-end: 0;\n    display: grid;\n    padding: 0.25rem;\n    min-inline-size: 9rem;\n    background: var(--solid-surface);\n    color: var(--solid-text);\n    border: 1px solid var(--solid-divider);\n    box-shadow: var(--solid-popup-elevation);\n  }\n}\n', "solid-field": "@layer component {\n  .solid-label {\n    display: block;\n    margin: 0;\n    font-size: 0.875rem;\n    font-weight: 500;\n  }\n  .solid-hint,\n  .solid-error,\n  .solid-status {\n    margin: 0;\n    font-size: 0.8125rem;\n    line-height: 1.45;\n    color: var(--solid-muted);\n  }\n  .solid-error {\n    color: var(--solid-error);\n  }\n  .solid-control {\n    box-sizing: border-box;\n    display: block;\n    inline-size: 100%;\n    min-inline-size: 0;\n    min-block-size: var(--solid-target);\n    block-size: auto;\n    padding: 0.5625rem 0.6875rem;\n    margin: 0;\n    border: 1px solid var(--solid-border);\n    border-radius: var(--solid-radius);\n    outline: none;\n    background: var(--solid-surface);\n    color: var(--solid-text);\n    font: inherit;\n    font-size: 1rem;\n    line-height: 1.45;\n  }\n  .solid-control::placeholder {\n    color: var(--solid-muted);\n    opacity: 1;\n  }\n  .solid-control[readonly] {\n    background: var(--solid-chrome);\n  }\n  .solid-control:disabled {\n    opacity: 0.65;\n    cursor: default;\n  }\n  .solid-control[aria-invalid='true'] {\n    border-color: var(--solid-error);\n    box-shadow: inset 0 0 0 1px var(--solid-error);\n  }\n  .solid-textarea {\n    min-block-size: 6rem;\n    resize: vertical;\n  }\n  .solid-field {\n    display: grid;\n    gap: 0.375rem;\n    min-inline-size: 0;\n    margin: 0;\n  }\n  .solid-fields {\n    display: grid;\n    gap: var(--solid-gap);\n    min-inline-size: 0;\n  }\n  .solid-field-row {\n    display: grid;\n    grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));\n    gap: var(--solid-gap);\n  }\n  .solid-choices {\n    min-inline-size: 0;\n    border: 0;\n    padding: 0;\n    margin: 0;\n  }\n  .solid-legend {\n    padding: 0;\n    margin-block-end: 0.375rem;\n    font-size: 0.875rem;\n    font-weight: 500;\n  }\n  .solid-choice {\n    display: flex;\n    align-items: center;\n    gap: 0.625rem;\n    min-block-size: var(--solid-target);\n    margin: 0;\n    font-size: 0.875rem;\n  }\n  .solid-choice-input {\n    flex: none;\n    inline-size: 1.125rem;\n    block-size: 1.125rem;\n    margin: 0;\n    accent-color: var(--solid-accent);\n  }\n  .solid-actions {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    justify-content: flex-end;\n    gap: 0.5rem;\n    margin: 0;\n  }\n}\n\n@layer component {\n  .solid-control:focus-visible {\n    outline: 2px solid var(--solid-focus);\n    outline-offset: 2px;\n  }\n}\n", "solid-grouped-list": '@layer component {\n  .solid-group-title {\n    margin: 1rem 0 0.25rem;\n    font: 500 1.5rem/1.25 var(--solid-font);\n    color: var(--solid-accent);\n    border-block-end: 1px solid var(--solid-divider);\n  }\n  .solid-list { list-style: none; margin: 0; padding: 0; }\n  .solid-list > li { margin: 0; }\n  .solid-row {\n    box-sizing: border-box;\n    display: grid;\n    align-content: center;\n    gap: 0.125rem;\n    min-block-size: var(--solid-target);\n    padding: 0.625rem 0.5rem;\n    color: inherit;\n    text-decoration: none;\n    font-size: 1.125rem;\n    line-height: 1.3;\n    overflow-wrap: anywhere;\n  }\n  .solid-row:hover, .solid-row[aria-current="true"] {\n    background: var(--solid-selected);\n    color: var(--solid-text);\n  }\n  .solid-row[aria-current="true"] { box-shadow: inset 3px 0 var(--solid-accent); }\n  .solid-row-note { font-size: 0.875rem; color: var(--solid-muted); }\n  @media (forced-colors: active) {\n    .solid-row[aria-current="true"] { outline: 2px solid Highlight; }\n  }\n}\n', "solid-jump-index": "@layer component {\n  .solid-jump-index { display: flex; flex-wrap: wrap; gap: 0.25rem; }\n  .solid-jump {\n    display: inline-grid;\n    place-items: center;\n    min-inline-size: var(--solid-target);\n    min-block-size: var(--solid-target);\n    background: var(--solid-chrome);\n    color: var(--solid-accent);\n    font-size: 1.125rem;\n    text-decoration: none;\n  }\n  .solid-jump:hover { background: var(--solid-selected); }\n}\n", "solid-list-detail": "@layer component {\n  .solid-list-detail {\n    container: solid-list-detail / inline-size;\n    display: grid;\n    grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);\n    gap: var(--solid-gap);\n    align-items: start;\n  }\n  .solid-master, .solid-detail {\n    grid-column: 1 / -1;\n    min-inline-size: 0;\n  }\n  .solid-detail, .solid-detail-empty { display: none; }\n  .solid-detail:target { display: block; }\n  .solid-list-detail:has(> .solid-detail:target) > .solid-master { display: none; }\n  @container solid-list-detail (min-width: 40rem) {\n    .solid-master { grid-column: 1; }\n    .solid-list-detail:has(> .solid-detail:target) > .solid-master { display: block; }\n    .solid-detail, .solid-detail-empty { grid-column: 2; grid-row: 1; }\n    .solid-detail-empty { display: block; color: var(--solid-muted); }\n    .solid-list-detail:has(> .solid-detail:target) > .solid-detail-empty { display: none; }\n  }\n}\n", "solid-panel": "@layer component {\n  .solid-panel,\n  .solid-form-dialog {\n    box-sizing: border-box;\n    padding: 0;\n    border: 1px solid var(--solid-divider);\n    border-radius: var(--solid-radius);\n    background: var(--solid-chrome);\n    color: var(--solid-text);\n    font: inherit;\n    min-inline-size: 0;\n  }\n  .solid-panel {\n    container-type: inline-size;\n  }\n  .solid-panel-floating {\n    margin: 1rem;\n    border: 0;\n    box-shadow: var(--solid-elevation);\n  }\n  .solid-panel-docked {\n    margin: 0;\n    border-inline: 0;\n    border-block-end: 0;\n    box-shadow: none;\n  }\n  .solid-panel-header {\n    display: flex;\n    align-items: stretch;\n    gap: 0.5rem;\n    min-block-size: 3.625rem;\n    padding-inline-start: var(--solid-inset);\n    background: var(--solid-surface);\n    border-block-end: 1px solid var(--solid-divider);\n  }\n  .solid-panel-title {\n    align-self: center;\n    flex: 1;\n    min-inline-size: 0;\n    overflow-wrap: anywhere;\n    margin: 0;\n    padding-block: 0.75rem;\n    font: inherit;\n    font-size: 1.125rem;\n    font-weight: 500;\n  }\n  .solid-panel-action {\n    align-self: center;\n  }\n  .solid-panel-content {\n    display: grid;\n    gap: var(--solid-gap);\n    min-inline-size: 0;\n    padding: var(--solid-inset);\n  }\n  .solid-panel-footer {\n    padding: calc(var(--solid-inset) * 0.5)\n      var(--solid-inset);\n    border-block-start: 1px solid var(--solid-divider);\n    background: var(--solid-surface);\n  }\n  .solid-form-dialog {\n    box-sizing: border-box;\n    padding: 0;\n    border: 1px solid var(--solid-divider);\n    border-radius: var(--solid-radius);\n    background: var(--solid-chrome);\n    color: var(--solid-text);\n    font: inherit;\n    min-inline-size: 0;\n  }\n  .solid-panel {\n    container-type: inline-size;\n  }\n  .solid-panel-floating {\n    margin: 1rem;\n    border: 0;\n    box-shadow: var(--solid-elevation);\n  }\n  .solid-panel-docked {\n    margin: 0;\n    border-inline: 0;\n    border-block-end: 0;\n    box-shadow: none;\n  }\n  .solid-panel-header {\n    display: flex;\n    align-items: stretch;\n    gap: 0.5rem;\n    min-block-size: 3.625rem;\n    padding-inline-start: var(--solid-inset);\n    background: var(--solid-surface);\n    border-block-end: 1px solid var(--solid-divider);\n  }\n  .solid-panel-title {\n    align-self: center;\n    flex: 1;\n    min-inline-size: 0;\n    overflow-wrap: anywhere;\n    margin: 0;\n    padding-block: 0.75rem;\n    font: inherit;\n    font-size: 1.125rem;\n    font-weight: 500;\n  }\n  .solid-panel-action {\n    align-self: center;\n  }\n  .solid-panel-content {\n    display: grid;\n    gap: var(--solid-gap);\n    min-inline-size: 0;\n    padding: var(--solid-inset);\n  }\n  .solid-panel-footer {\n    padding: calc(var(--solid-inset) * 0.5)\n      var(--solid-inset);\n    border-block-start: 1px solid var(--solid-divider);\n    background: var(--solid-surface);\n  }\n  .solid-close {\n    position: relative;\n    isolation: isolate;\n    display: grid;\n    place-items: center;\n    align-self: stretch;\n    flex: none;\n    min-inline-size: 3.375rem;\n    min-block-size: var(--solid-target);\n    margin: 0;\n    padding: 0.5rem 0.5625rem 0.5rem 1.25rem;\n    border: 0;\n    border-radius: 0;\n    background: transparent;\n    color: var(--solid-text);\n    font: inherit;\n    cursor: pointer;\n  }\n  /* Clip the decorative background, not the button or its focus indicator. */\n  .solid-close::before {\n    content: '';\n    position: absolute;\n    inset: 0;\n    z-index: -1;\n    background: var(--solid-close-surface);\n    clip-path: polygon(0 0, 15px 100%, 100% 100%, 100% 0);\n  }\n  .solid-close:dir(rtl)::before {\n    clip-path: polygon(0 0, 0 100%, calc(100% - 15px) 100%, 100% 0);\n  }\n  .solid-close:focus-visible {\n    outline-offset: -3px;\n  }\n  .solid-form-dialog {\n    inline-size: min(34rem, calc(100% - 2rem));\n    max-inline-size: calc(100% - 2rem);\n    max-block-size: calc(100dvh - 2rem);\n    margin: auto;\n    overflow: auto;\n    box-shadow: var(--solid-elevation);\n  }\n  .solid-form-dialog:not([open]) {\n    display: none;\n  }\n  .solid-form-dialog[open] {\n    display: block;\n  }\n  .solid-form-dialog::backdrop {\n    background: #0007;\n  }\n  @media (max-width: 480px) {\n    .solid-form-dialog {\n      inline-size: calc(100% - 1rem);\n      max-inline-size: calc(100% - 1rem);\n      max-block-size: calc(100dvh - 1rem);\n    }\n  }\n}\n\n@layer component {\n  .solid-disclosure {\n    box-sizing: border-box;\n    min-block-size: var(--solid-target);\n    padding: 0.75rem var(--solid-inset);\n    background: var(--solid-surface);\n    color: var(--solid-text);\n    font-weight: 500;\n    cursor: pointer;\n  }\n}\n" };
  return __toCommonJS(stdin_exports);
})();
