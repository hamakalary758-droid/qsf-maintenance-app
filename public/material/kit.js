(function () {
  "use strict";

  var STYLE_ID = "qsk-kit-styles";
  var DEFAULT_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<circle cx="12" cy="12" r="8"></circle>' +
    '</svg>';

  var buttonRegistry = [];
  var initCallbacks = [];
  var currentCtx = {
    pageRoot: null,
    mod: null,
    moduleId: null,
    card: null,
    pane2d: null,
    pane3d: null,
    drawingFrame: null,
    container3d: null,
    error3d: null
  };

  function injectStyles() {
    if (typeof document === "undefined") return;
    if (document.getElementById(STYLE_ID)) return;

    var style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent =
      ".qsk-tabs {\n" +
      "  display: none;\n" +
      "}\n" +
      ".qsk-toolbar {\n" +
      "  display: flex;\n" +
      "  flex-wrap: wrap;\n" +
      "  align-items: center;\n" +
      "  gap: 8px;\n" +
      "  margin-bottom: 10px;\n" +
      "}\n" +
      ".qsk-toolbar:empty {\n" +
      "  display: none;\n" +
      "  margin-bottom: 0;\n" +
      "}\n" +
      ".qsk-btn {\n" +
      "  display: inline-flex;\n" +
      "  align-items: center;\n" +
      "  justify-content: center;\n" +
      "  gap: 6px;\n" +
      "  min-height: 40px;\n" +
      "  padding: 6px 12px;\n" +
      "  border-radius: 10px;\n" +
      "  border: 1px solid var(--input-border, #D5E6DF);\n" +
      "  background: var(--secondary-btn-bg, #EFF9F5);\n" +
      "  color: var(--text-main, #0E2B23);\n" +
      "  font-family: inherit;\n" +
      "  font-size: 0.8rem;\n" +
      "  font-weight: 600;\n" +
      "  line-height: 1.2;\n" +
      "  cursor: pointer;\n" +
      "  white-space: nowrap;\n" +
      "  flex-shrink: 0;\n" +
      "  transition: background-color 0.15s ease, border-color 0.15s ease;\n" +
      "}\n" +
      ".qsk-btn:hover {\n" +
      "  background: var(--secondary-btn-hover, #D6F6E9);\n" +
      "}\n" +
      ".qsk-btn svg {\n" +
      "  width: 16px;\n" +
      "  height: 16px;\n" +
      "  flex-shrink: 0;\n" +
      "  display: block;\n" +
      "}\n" +
      "div:has(> [id$=\"-3d-canvas-container\"]) {\n" +
      "  background: #c3c8ce !important;\n" +
      "  border-color: rgba(0,0,0,0.12) !important;\n" +
      "}\n" +
      "@media (max-width: 700px) {\n" +
      "  .item-drawing-card.qsk-card {\n" +
      "    display: flex;\n" +
      "    flex-direction: column;\n" +
      "    gap: 6px;\n" +
      "    max-height: min(38vh, 320px);\n" +
      "    overflow: hidden;\n" +
      "  }\n" +
      "  .item-drawing-card.qsk-card .qsk-tabs {\n" +
      "    display: flex;\n" +
      "    align-items: center;\n" +
      "    gap: 4px;\n" +
      "    flex-shrink: 0;\n" +
      "    background: var(--input-bg, #EFF9F5);\n" +
      "    padding: 3px;\n" +
      "    border-radius: 10px;\n" +
      "    border: 1px solid var(--input-border, #D5E6DF);\n" +
      "  }\n" +
      "  .item-drawing-card.qsk-card .qsk-tab {\n" +
      "    flex: 1;\n" +
      "    min-height: 32px;\n" +
      "    padding: 4px 10px;\n" +
      "    border: none;\n" +
      "    border-radius: 8px;\n" +
      "    background: transparent;\n" +
      "    color: var(--text-muted, #647871);\n" +
      "    font-family: inherit;\n" +
      "    font-size: 0.8rem;\n" +
      "    font-weight: 700;\n" +
      "    cursor: pointer;\n" +
      "  }\n" +
      "  .item-drawing-card.qsk-card .qsk-tab[aria-selected=\"true\"] {\n" +
      "    background: var(--primary-btn-bg, #0D3A2F);\n" +
      "    color: var(--primary-btn-text, #FFFFFF);\n" +
      "  }\n" +
      "  .item-drawing-card.qsk-card .qsk-toolbar {\n" +
      "    display: flex;\n" +
      "    flex-wrap: nowrap;\n" +
      "    overflow-x: auto;\n" +
      "    overflow-y: hidden;\n" +
      "    -webkit-overflow-scrolling: touch;\n" +
      "    gap: 6px;\n" +
      "    margin-bottom: 0;\n" +
      "    flex-shrink: 0;\n" +
      "  }\n" +
      "  .item-drawing-card.qsk-card .qsk-toolbar:empty {\n" +
      "    display: none;\n" +
      "  }\n" +
      "  .item-drawing-card.qsk-card .qsk-panes {\n" +
      "    display: flex !important;\n" +
      "    flex-direction: column !important;\n" +
      "    flex-wrap: nowrap !important;\n" +
      "    gap: 0 !important;\n" +
      "    flex: 1 1 auto;\n" +
      "    min-height: 0;\n" +
      "  }\n" +
      "  .item-drawing-card.qsk-card .qsk-pane {\n" +
      "    min-width: 0 !important;\n" +
      "    flex: 1 1 auto !important;\n" +
      "    min-height: 0;\n" +
      "    display: flex;\n" +
      "    flex-direction: column;\n" +
      "  }\n" +
      "  .item-drawing-card.qsk-card[data-qsk-tab=\"2d\"] .qsk-pane-3d {\n" +
      "    display: none !important;\n" +
      "  }\n" +
      "  .item-drawing-card.qsk-card[data-qsk-tab=\"3d\"] .qsk-pane-2d {\n" +
      "    display: none !important;\n" +
      "  }\n" +
      "  .item-drawing-card.qsk-card .qsk-pane > div:first-child:not(.drawing-frame) {\n" +
      "    display: none !important;\n" +
      "  }\n" +
      "  .item-drawing-card.qsk-card .qsk-pane-2d .drawing-frame {\n" +
      "    flex: 1 1 auto;\n" +
      "    min-height: 0;\n" +
      "    height: 100%;\n" +
      "    display: flex;\n" +
      "    align-items: center;\n" +
      "    justify-content: center;\n" +
      "    padding: 4px;\n" +
      "  }\n" +
      "  .item-drawing-card.qsk-card .qsk-panes .qsk-pane-2d .drawing-frame svg {\n" +
      "    height: 100%;\n" +
      "    max-height: 100%;\n" +
      "    width: auto;\n" +
      "    max-width: 100%;\n" +
      "    margin-left: auto;\n" +
      "    margin-right: auto;\n" +
      "  }\n" +
      "  .item-drawing-card.qsk-card .qsk-pane-3d > div {\n" +
      "    min-height: 0 !important;\n" +
      "    height: 100%;\n" +
      "    flex: 1 1 auto;\n" +
      "  }\n" +
      "  .item-drawing-card.qsk-card .qsk-pane-3d [id$=\"-3d-canvas-container\"] {\n" +
      "    min-height: 0 !important;\n" +
      "    height: 100% !important;\n" +
      "  }\n" +
      "}\n";

    var target = document.head || document.documentElement;
    if (target) target.appendChild(style);
  }

  function directChildContaining(parent, node) {
    if (!parent || !node) return null;
    var cur = node;
    while (cur && cur.parentElement !== parent) {
      cur = cur.parentElement;
    }
    return cur || null;
  }

  function buildIconHtml(icon) {
    if (typeof icon === "string" && icon.trim()) {
      var trimmed = icon.trim();
      if (trimmed.indexOf("<svg") === 0) return trimmed;
      return (
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          trimmed +
        "</svg>"
      );
    }
    return DEFAULT_ICON;
  }

  function getContext() {
    return {
      pageRoot: currentCtx.pageRoot,
      mod: currentCtx.mod,
      moduleId: currentCtx.moduleId,
      card: currentCtx.card,
      pane2d: currentCtx.pane2d,
      pane3d: currentCtx.pane3d,
      drawingFrame: currentCtx.drawingFrame,
      container3d: currentCtx.container3d,
      error3d: currentCtx.error3d
    };
  }

  function renderToolbar() {
    if (!currentCtx.card) return;
    var toolbar = currentCtx.card.querySelector(".qsk-toolbar");
    if (!toolbar) return;

    toolbar.innerHTML = "";
    var ctx = getContext();

    for (var i = 0; i < buttonRegistry.length; i++) {
      var item = buttonRegistry[i];
      if (typeof item.show === "function" && item.show(ctx) === false) {
        continue;
      }

      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "qsk-btn";
      if (item.id) btn.setAttribute("data-qsk-btn-id", String(item.id));
      btn.innerHTML = buildIconHtml(item.icon);

      var textSpan = document.createElement("span");
      textSpan.className = "qsk-btn-label";
      textSpan.textContent = String(item.label == null ? "" : item.label);
      btn.appendChild(textSpan);

      (function (entry) {
        btn.addEventListener("click", function () {
          if (typeof entry.onClick === "function") {
            entry.onClick(getContext());
          }
        });
      })(item);

      toolbar.appendChild(btn);
    }
  }

  function dispatchResizeSafe() {
    var fire = function () {
      try {
        window.dispatchEvent(new Event("resize"));
      } catch (e) {}
    };
    if (typeof window.requestAnimationFrame === "function") {
      window.requestAnimationFrame(fire);
    } else {
      setTimeout(fire, 0);
    }
  }

  function init(pageRoot, mod) {
    injectStyles();
    if (!pageRoot || typeof pageRoot.querySelector !== "function") return;

    var card = pageRoot.querySelector(".item-drawing-card");
    if (!card) return;
    if (card.getAttribute("data-qsk-ready") === "1") return;

    var drawingFrame = card.querySelector(".drawing-frame");
    if (!drawingFrame) return;

    var container3d = card.querySelector('[id$="-3d-canvas-container"]') || null;
    var error3d = card.querySelector('[id$="-3d-error"]') || null;

    var panes = null;
    var pane2d = null;
    var pane3d = null;

    if (drawingFrame.parentElement === card) {
      panes = document.createElement("div");
      pane2d = document.createElement("div");
      card.insertBefore(panes, drawingFrame);
      pane2d.appendChild(drawingFrame);
      panes.appendChild(pane2d);
    } else {
      panes = directChildContaining(card, drawingFrame);
      if (panes) {
        pane2d = directChildContaining(panes, drawingFrame);
        if (container3d && panes.contains(container3d)) {
          var candidate3d = directChildContaining(panes, container3d);
          if (candidate3d && candidate3d !== pane2d) {
            pane3d = candidate3d;
          }
        }
      }
    }

    if (!panes || !pane2d) return;

    card.classList.add("qsk-card");
    panes.classList.add("qsk-panes");
    pane2d.classList.add("qsk-pane", "qsk-pane-2d");
    if (pane3d) {
      pane3d.classList.add("qsk-pane", "qsk-pane-3d");
    }

    var toolbar = document.createElement("div");
    toolbar.className = "qsk-toolbar";
    card.insertBefore(toolbar, panes);

    card.setAttribute("data-qsk-tab", "2d");

    if (pane3d) {
      var tabs = document.createElement("div");
      tabs.className = "qsk-tabs";
      tabs.setAttribute("role", "tablist");

      var btn2d = document.createElement("button");
      btn2d.type = "button";
      btn2d.className = "qsk-tab";
      btn2d.setAttribute("role", "tab");
      btn2d.setAttribute("aria-selected", "true");
      btn2d.textContent = "2D";

      var btn3d = document.createElement("button");
      btn3d.type = "button";
      btn3d.className = "qsk-tab";
      btn3d.setAttribute("role", "tab");
      btn3d.setAttribute("aria-selected", "false");
      btn3d.textContent = "3D";

      function selectTab(nextTab) {
        card.setAttribute("data-qsk-tab", nextTab);
        btn2d.setAttribute("aria-selected", nextTab === "2d" ? "true" : "false");
        btn3d.setAttribute("aria-selected", nextTab === "3d" ? "true" : "false");
        if (nextTab === "3d") {
          dispatchResizeSafe();
        }
      }

      btn2d.addEventListener("click", function () {
        selectTab("2d");
      });
      btn3d.addEventListener("click", function () {
        selectTab("3d");
      });

      tabs.appendChild(btn2d);
      tabs.appendChild(btn3d);
      card.insertBefore(tabs, toolbar);
    }

    card.setAttribute("data-qsk-ready", "1");

    currentCtx = {
      pageRoot: pageRoot,
      mod: mod || null,
      moduleId: mod && mod.id ? mod.id : null,
      card: card,
      pane2d: pane2d,
      pane3d: pane3d,
      drawingFrame: drawingFrame,
      container3d: container3d,
      error3d: error3d
    };

    renderToolbar();

    if (mod && !mod.explainer && typeof window.QSKit.buildAutoExplainer === "function") {
      try {
        var autoExp = window.QSKit.buildAutoExplainer(mod);
        if (autoExp && Array.isArray(autoExp.steps) && autoExp.steps.length >= 1) {
          mod.explainer = autoExp;
          if (typeof window.QS_EXPLAINER !== "undefined" && window.QS_EXPLAINER && typeof window.QS_EXPLAINER.attachButton === "function") {
            window.QS_EXPLAINER.attachButton(pageRoot, mod);
          }
        }
      } catch (e) {
        if (typeof console !== "undefined" && typeof console.warn === "function") {
          console.warn("QSKit auto explainer failed", e);
        }
      }
    }

    var readyCtx = getContext();
    for (var j = 0; j < initCallbacks.length; j++) {
      try {
        initCallbacks[j](readyCtx);
      } catch (e) {}
    }
  }

  function onInit(callback) {
    if (typeof callback !== "function") return;
    initCallbacks.push(callback);
    if (currentCtx.card && currentCtx.card.getAttribute("data-qsk-ready") === "1") {
      try {
        callback(getContext());
      } catch (e) {}
    }
  }

  function addButton(def) {
    if (!def || typeof def !== "object") return;
    var entry = {
      id: def.id,
      label: def.label,
      icon: def.icon,
      onClick: def.onClick,
      show: def.show
    };
    var replaced = false;
    if (entry.id != null) {
      for (var i = 0; i < buttonRegistry.length; i++) {
        if (buttonRegistry[i].id === entry.id) {
          buttonRegistry[i] = entry;
          replaced = true;
          break;
        }
      }
    }
    if (!replaced) {
      buttonRegistry.push(entry);
    }
    renderToolbar();
  }

  window.QSKit = {
    init: init,
    addButton: addButton,
    onInit: onInit,
    getContext: getContext
  };
})();
