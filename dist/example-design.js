(() => {
  // js/icons.mjs
  var watching = /* @__PURE__ */ Symbol.for("solid-design.iconObserver");
  var pattern = /(^|\/)(?:feather|tokamak)-icons\.svg(#[-\w]+)$/;
  function getIconSet(doc = document) {
    return doc.documentElement.dataset.solidIcons === "tokamak" ? "tokamak" : "feather";
  }
  function setIconSet(value, doc = document) {
    const name = value === "tokamak" ? "tokamak" : "feather";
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
    if (name === "tokamak" || previous !== name) doc.querySelectorAll("use[href]").forEach(update);
    if (name === "tokamak") {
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
    return doc.documentElement.dataset.solidDesign === "tokamak" ? "tokamak" : "metro";
  }
  function setDesignLanguage(value, doc = document) {
    const language = value === "tokamak" ? "tokamak" : "metro";
    const root = doc.documentElement;
    const previous = root.dataset.solidDesign;
    const sheets = doc.querySelectorAll('link[rel="stylesheet"][data-solid-sheet]');
    if (sheets.length && ![...sheets].some((s) => s.dataset.solidSheet === language)) {
      throw new Error("Missing stylesheet for " + language);
    }
    for (const sheet of sheets) {
      const media = sheet.dataset.solidSheet === language ? "all" : "not all";
      if (sheet.media !== media) sheet.media = media;
    }
    root.dataset.solidDesign = language;
    setIconSet(language === "tokamak" ? "tokamak" : "feather", doc);
    if (previous !== language) {
      doc.dispatchEvent(new CustomEvent("solid-design-change", { detail: { language, previous } }));
    }
    return language;
  }

  // js/example-design.mjs
  var key = "solid-guide-design";
  function restore() {
    let saved;
    try {
      saved = localStorage.getItem(key);
    } catch {
    }
    setDesignLanguage(saved);
  }
  function choose(value) {
    const design = setDesignLanguage(value);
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
  window.SolidExampleDesign = { get: getDesignLanguage, set: choose };
})();
