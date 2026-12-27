(() => {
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

  // js/example-design.mjs
  var hosted = document.currentScript.hasAttribute("data-host-design") && window !== top;
  var key = "solid-guide-design";
  async function restore() {
    if (hosted) return;
    let saved;
    try {
      saved = localStorage.getItem(key);
    } catch {
    }
    const first = !document.documentElement.dataset.solidDesign;
    try {
      await setDesignLanguage(saved);
    } catch (error) {
      console.error(error);
      if (first && getDesignLanguage() !== "metro") await setDesignLanguage("metro").catch(console.error);
      sync();
    }
  }
  async function choose(value) {
    let design;
    try {
      design = await setDesignLanguage(value);
    } catch (error) {
      console.error(error);
      sync();
      return;
    }
    if (!design) return;
    try {
      localStorage.setItem(key, design);
    } catch {
    }
  }
  function sync() {
    const language = getDesignLanguage();
    for (const button of document.querySelectorAll("[data-design-choice]")) {
      button.setAttribute("aria-pressed", String(button.dataset.designChoice === language));
    }
    for (const control of document.querySelectorAll("select[data-design-picker]")) control.value = language;
  }
  restore();
  document.addEventListener("DOMContentLoaded", sync);
  document.addEventListener("solid-design-change", sync);
  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-design-choice]");
    if (button) choose(button.dataset.designChoice);
  });
  document.addEventListener("change", (event) => {
    if (event.target.matches("select[data-design-picker]")) choose(event.target.value);
  }, true);
  addEventListener("storage", (event) => {
    if (!event.key || event.key === key) restore();
  });
  addEventListener("pageshow", (event) => {
    if (event.persisted) restore();
  });
  window.SolidExampleDesign = { get: getDesignLanguage, set: hosted ? setDesignLanguage : choose };
})();
