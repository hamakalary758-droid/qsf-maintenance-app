/* Shared 2D (zoomable) & 3D full-screen viewer overlay for QSKit */
(function (root) {
  "use strict";

  var STYLE_ID = "qsk-viewer-styles";
  var EXPAND_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<polyline points="15 3 21 3 21 9"></polyline>' +
      '<polyline points="9 21 3 21 3 15"></polyline>' +
      '<line x1="21" y1="3" x2="14" y2="10"></line>' +
      '<line x1="3" y1="21" x2="10" y2="14"></line>' +
    "</svg>";
  var CLOSE_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<line x1="18" y1="6" x2="6" y2="18"></line>' +
      '<line x1="6" y1="6" x2="18" y2="18"></line>' +
    "</svg>";

  function clampZoom(scale, tx, ty, viewW, viewH, contentW, contentH) {
    var s = Number(scale);
    if (!isFinite(s) || s < 1) s = 1;
    if (s > 6) s = 6;
    if (s <= 1) {
      return { scale: 1, tx: 0, ty: 0 };
    }

    var vw = Number(viewW) || 0;
    var vh = Number(viewH) || 0;
    var cw = Number(contentW) || 0;
    var ch = Number(contentH) || 0;
    var nx = isFinite(Number(tx)) ? Number(tx) : 0;
    var ny = isFinite(Number(ty)) ? Number(ty) : 0;

    var baseLeft = (vw - cw) / 2;
    var baseTop = (vh - ch) / 2;
    var scaledW = cw * s;
    var scaledH = ch * s;

    var clampedTx;
    if (scaledW <= vw) {
      clampedTx = (vw - scaledW) / 2 - baseLeft;
    } else {
      var minTx = vw - scaledW - baseLeft;
      var maxTx = -baseLeft;
      clampedTx = Math.max(minTx, Math.min(maxTx, nx));
    }

    var clampedTy;
    if (scaledH <= vh) {
      clampedTy = (vh - scaledH) / 2 - baseTop;
    } else {
      var minTy = vh - scaledH - baseTop;
      var maxTy = -baseTop;
      clampedTy = Math.max(minTy, Math.min(maxTy, ny));
    }

    return { scale: s, tx: clampedTx, ty: clampedTy };
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { clampZoom: clampZoom };
  }

  if (typeof window === "undefined" || typeof document === "undefined") {
    return;
  }

  root.QSKitViewer = { clampZoom: clampZoom };

  var activeSession = null;

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent =
      ".qsk-pane {\n" +
      "  position: relative;\n" +
      "}\n" +
      ".qsk-fs-btn {\n" +
      "  position: absolute;\n" +
      "  top: 6px;\n" +
      "  right: 6px;\n" +
      "  z-index: 15;\n" +
      "  width: 44px;\n" +
      "  height: 44px;\n" +
      "  padding: 0;\n" +
      "  border-radius: 9999px;\n" +
      "  border: 1px solid rgba(255,255,255,0.22);\n" +
      "  background: rgba(15,23,42,0.58);\n" +
      "  color: #ffffff;\n" +
      "  display: inline-flex;\n" +
      "  align-items: center;\n" +
      "  justify-content: center;\n" +
      "  cursor: pointer;\n" +
      "}\n" +
      ".qsk-fs-btn:hover {\n" +
      "  background: rgba(15,23,42,0.78);\n" +
      "}\n" +
      ".qsk-fs-btn svg,\n" +
      ".qsk-fs-close svg {\n" +
      "  width: 20px;\n" +
      "  height: 20px;\n" +
      "  display: block;\n" +
      "}\n" +
      ".qsk-fs {\n" +
      "  position: fixed;\n" +
      "  inset: 0;\n" +
      "  z-index: 100000;\n" +
      "  display: flex;\n" +
      "  flex-direction: column;\n" +
      "  padding-top: env(safe-area-inset-top);\n" +
      "  padding-right: env(safe-area-inset-right);\n" +
      "  padding-bottom: env(safe-area-inset-bottom);\n" +
      "  padding-left: env(safe-area-inset-left);\n" +
      "  box-sizing: border-box;\n" +
      "}\n" +
      ".qsk-fs[data-qsk-fs-mode=\"2d\"] {\n" +
      "  background: #1b1f24;\n" +
      "  color: #f8fafc;\n" +
      "}\n" +
      ".qsk-fs[data-qsk-fs-mode=\"3d\"] {\n" +
      "  background: #c3c8ce;\n" +
      "  color: #0f172a;\n" +
      "}\n" +
      ".qsk-fs-topbar {\n" +
      "  display: flex;\n" +
      "  align-items: center;\n" +
      "  justify-content: space-between;\n" +
      "  gap: 12px;\n" +
      "  min-height: 52px;\n" +
      "  padding: 6px 12px;\n" +
      "  flex-shrink: 0;\n" +
      "}\n" +
      ".qsk-fs-title {\n" +
      "  font-size: 0.95rem;\n" +
      "  font-weight: 700;\n" +
      "  overflow: hidden;\n" +
      "  text-overflow: ellipsis;\n" +
      "  white-space: nowrap;\n" +
      "}\n" +
      ".qsk-fs-close {\n" +
      "  width: 44px;\n" +
      "  height: 44px;\n" +
      "  padding: 0;\n" +
      "  border-radius: 9999px;\n" +
      "  border: 1px solid rgba(255,255,255,0.22);\n" +
      "  background: rgba(15,23,42,0.68);\n" +
      "  color: #ffffff;\n" +
      "  display: inline-flex;\n" +
      "  align-items: center;\n" +
      "  justify-content: center;\n" +
      "  cursor: pointer;\n" +
      "  flex-shrink: 0;\n" +
      "}\n" +
      ".qsk-fs-body {\n" +
      "  flex: 1 1 auto;\n" +
      "  min-height: 0;\n" +
      "  position: relative;\n" +
      "  display: flex;\n" +
      "  align-items: center;\n" +
      "  justify-content: center;\n" +
      "  overflow: hidden;\n" +
      "}\n" +
      ".qsk-fs-stage {\n" +
      "  width: 100%;\n" +
      "  height: 100%;\n" +
      "  position: relative;\n" +
      "  display: flex;\n" +
      "  align-items: center;\n" +
      "  justify-content: center;\n" +
      "  overflow: hidden;\n" +
      "  padding: 12px;\n" +
      "  box-sizing: border-box;\n" +
      "}\n" +
      ".qsk-fs-zoom-wrap {\n" +
      "  transform-origin: 0 0;\n" +
      "  touch-action: none;\n" +
      "  display: flex;\n" +
      "  align-items: center;\n" +
      "  justify-content: center;\n" +
      "  will-change: transform;\n" +
      "}\n" +
      ".qsk-fs-sheet {\n" +
      "  background: #ffffff;\n" +
      "  border-radius: 12px;\n" +
      "  padding: 14px;\n" +
      "  box-shadow: 0 12px 40px rgba(0,0,0,0.45);\n" +
      "  display: flex;\n" +
      "  align-items: center;\n" +
      "  justify-content: center;\n" +
      "  max-width: 100%;\n" +
      "  max-height: 100%;\n" +
      "  box-sizing: border-box;\n" +
      "}\n" +
      ".qsk-fs-sheet svg {\n" +
      "  display: block;\n" +
      "  max-width: 100%;\n" +
      "  max-height: 100%;\n" +
      "  width: 100%;\n" +
      "  height: 100%;\n" +
      "}\n" +
      ".qsk-fs-hint {\n" +
      "  position: absolute;\n" +
      "  left: 50%;\n" +
      "  bottom: 20px;\n" +
      "  transform: translateX(-50%);\n" +
      "  background: rgba(15,23,42,0.85);\n" +
      "  color: #ffffff;\n" +
      "  padding: 8px 14px;\n" +
      "  border-radius: 9999px;\n" +
      "  font-size: 0.8rem;\n" +
      "  font-weight: 600;\n" +
      "  pointer-events: none;\n" +
      "  z-index: 5;\n" +
      "}\n";

    var target = document.head || document.documentElement;
    if (target) target.appendChild(style);
  }

  function dispatchResizeSafe() {
    try {
      window.dispatchEvent(new Event("resize"));
    } catch (e) {}
    if (typeof window.requestAnimationFrame === "function") {
      window.requestAnimationFrame(function () {
        try {
          window.dispatchEvent(new Event("resize"));
        } catch (e) {}
      });
    }
  }

  function getItemTitle(ctx) {
    if (ctx && ctx.mod && ctx.mod.name) return String(ctx.mod.name);
    if (ctx && ctx.card) {
      var titleEl = ctx.card.querySelector(".name-card-title");
      if (titleEl && titleEl.textContent) return titleEl.textContent.trim();
    }
    return "Viewer";
  }

  function getSvgAspect(svg) {
    if (!svg) return 4 / 3;
    var vb = svg.getAttribute("viewBox");
    if (vb) {
      var parts = vb.trim().split(/[\s,]+/);
      if (parts.length === 4) {
        var vw = parseFloat(parts[2]);
        var vh = parseFloat(parts[3]);
        if (vw > 0 && vh > 0) return vw / vh;
      }
    }
    var w = parseFloat(svg.getAttribute("width") || "0");
    var h = parseFloat(svg.getAttribute("height") || "0");
    if (w > 0 && h > 0) return w / h;
    return 4 / 3;
  }

  function closeActive(fromPopstate) {
    if (!activeSession || activeSession.closing) return;
    var session = activeSession;
    session.closing = true;
    activeSession = null;

    document.removeEventListener("keydown", session.onKeyDown);
    window.removeEventListener("popstate", session.onPopState);

    if (typeof session.cleanup === "function") {
      session.cleanup();
    }

    if (session.overlay && session.overlay.parentNode) {
      session.overlay.parentNode.removeChild(session.overlay);
    }

    if (document.body) {
      document.body.style.overflow = session.prevOverflow;
    }

    if (!fromPopstate && session.pushedHistory && window.history && typeof window.history.back === "function") {
      try {
        window.history.back();
      } catch (e) {}
    }
  }

  function openOverlay(mode, ctx) {
    injectStyles();
    if (activeSession || document.querySelector(".qsk-fs")) {
      return;
    }

    var overlay = document.createElement("div");
    overlay.className = "qsk-fs";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("data-qsk-fs-mode", mode);

    var topbar = document.createElement("div");
    topbar.className = "qsk-fs-topbar";

    var titleEl = document.createElement("div");
    titleEl.className = "qsk-fs-title";
    titleEl.textContent = getItemTitle(ctx);

    var closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "qsk-fs-close";
    closeBtn.setAttribute("aria-label", "Close");
    closeBtn.innerHTML = CLOSE_ICON;

    topbar.appendChild(titleEl);
    topbar.appendChild(closeBtn);

    var body = document.createElement("div");
    body.className = "qsk-fs-body";

    overlay.appendChild(topbar);
    overlay.appendChild(body);

    var prevOverflow = document.body ? document.body.style.overflow : "";
    if (document.body) {
      document.body.style.overflow = "hidden";
      document.body.appendChild(overlay);
    } else {
      document.documentElement.appendChild(overlay);
    }

    var pushedHistory = false;
    if (window.history && typeof window.history.pushState === "function") {
      try {
        window.history.pushState({ qskFs: true }, "");
        pushedHistory = true;
      } catch (e) {}
    }

    var session = {
      overlay: overlay,
      prevOverflow: prevOverflow,
      pushedHistory: pushedHistory,
      closing: false,
      cleanup: null,
      onKeyDown: function (e) {
        if (e && (e.key === "Escape" || e.key === "Esc")) {
          closeActive(false);
        }
      },
      onPopState: function () {
        closeActive(true);
      }
    };
    activeSession = session;

    closeBtn.addEventListener("click", function () {
      closeActive(false);
    });
    document.addEventListener("keydown", session.onKeyDown);
    window.addEventListener("popstate", session.onPopState);

    if (mode === "3d") {
      session.cleanup = mount3D(ctx, body);
    } else {
      session.cleanup = mount2D(ctx, body);
    }
  }

  function mount3D(ctx, body) {
    var box = ctx && ctx.container3d ? ctx.container3d.parentElement : null;
    if (!box || !box.parentElement) return null;

    var origParent = box.parentElement;
    var placeholder = document.createComment("qsk-3d-placeholder");
    origParent.insertBefore(placeholder, box);

    var origStyleAttr = box.getAttribute("style");

    body.appendChild(box);
    box.style.width = "100%";
    box.style.height = "100%";
    box.style.minHeight = "0";
    box.style.flex = "1 1 auto";
    box.style.border = "none";
    box.style.borderRadius = "0";

    dispatchResizeSafe();

    return function () {
      if (placeholder.parentNode) {
        placeholder.parentNode.insertBefore(box, placeholder);
        placeholder.parentNode.removeChild(placeholder);
      }
      if (origStyleAttr === null) {
        box.removeAttribute("style");
      } else {
        box.setAttribute("style", origStyleAttr);
      }
      dispatchResizeSafe();
    };
  }

  function mount2D(ctx, body) {
    var stage = document.createElement("div");
    stage.className = "qsk-fs-stage";

    var wrap = document.createElement("div");
    wrap.className = "qsk-fs-zoom-wrap";

    var sheet = document.createElement("div");
    sheet.className = "qsk-fs-sheet";

    var srcSvg = ctx && ctx.drawingFrame ? ctx.drawingFrame.querySelector("svg") : null;
    if (srcSvg) {
      var clone = srcSvg.cloneNode(true);
      sheet.appendChild(clone);

      var stageW = stage.clientWidth || body.clientWidth || 0;
      var stageH = stage.clientHeight || body.clientHeight || 0;
      if (stageW > 40 && stageH > 40) {
        var availW = Math.max(120, stageW - 24);
        var availH = Math.max(120, stageH - 24);
        var aspect = getSvgAspect(srcSvg);
        var sheetW = availW;
        var sheetH = sheetW / aspect;
        if (sheetH > availH) {
          sheetH = availH;
          sheetW = sheetH * aspect;
        }
        sheet.style.width = Math.round(sheetW) + "px";
        sheet.style.height = Math.round(sheetH) + "px";
      }
    } else {
      var msg = document.createElement("div");
      msg.style.cssText = "color:#64748b;font-size:0.9rem;padding:2rem;text-align:center;";
      msg.textContent = "Fill the form first";
      sheet.appendChild(msg);
    }

    wrap.appendChild(sheet);
    stage.appendChild(wrap);
    body.appendChild(stage);

    var state = { scale: 1, tx: 0, ty: 0 };
    var pointers = new Map();
    var lastTapTime = 0;
    var lastTapX = 0;
    var lastTapY = 0;
    var downMeta = null;

    function getMetrics() {
      var rect = stage.getBoundingClientRect();
      var vw = rect && rect.width > 0 ? rect.width : stage.clientWidth || 800;
      var vh = rect && rect.height > 0 ? rect.height : stage.clientHeight || 600;
      var cw = wrap.offsetWidth || sheet.offsetWidth || vw;
      var ch = wrap.offsetHeight || sheet.offsetHeight || vh;
      return {
        left: rect ? rect.left : 0,
        top: rect ? rect.top : 0,
        vw: vw,
        vh: vh,
        cw: cw,
        ch: ch
      };
    }

    function applyTransform() {
      wrap.style.transform =
        "translate(" + state.tx.toFixed(2) + "px, " + state.ty.toFixed(2) + "px) scale(" + state.scale.toFixed(4) + ")";
    }

    function zoomAround(nextScale, clientX, clientY, extraDx, extraDy) {
      var m = getMetrics();
      var px = clientX - m.left;
      var py = clientY - m.top;
      var baseLeft = (m.vw - m.cw) / 2;
      var baseTop = (m.vh - m.ch) / 2;
      var localX = (px - baseLeft - state.tx) / state.scale;
      var localY = (py - baseTop - state.ty) / state.scale;
      var targetTx = px - baseLeft - localX * nextScale + (extraDx || 0);
      var targetTy = py - baseTop - localY * nextScale + (extraDy || 0);
      state = clampZoom(nextScale, targetTx, targetTy, m.vw, m.vh, m.cw, m.ch);
      applyTransform();
    }

    function toggleDoubleTap(clientX, clientY) {
      if (state.scale > 1.05) {
        state = { scale: 1, tx: 0, ty: 0 };
        applyTransform();
      } else {
        zoomAround(3, clientX, clientY, 0, 0);
      }
    }

    wrap.addEventListener("pointerdown", function (e) {
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (typeof wrap.setPointerCapture === "function") {
        try {
          wrap.setPointerCapture(e.pointerId);
        } catch (err) {}
      }
      if (pointers.size === 1) {
        downMeta = { x: e.clientX, y: e.clientY, moved: false, type: e.pointerType };
      } else {
        downMeta = null;
      }
    });

    wrap.addEventListener("pointermove", function (e) {
      if (!pointers.has(e.pointerId)) return;

      if (pointers.size === 1) {
        var prev = pointers.get(e.pointerId);
        var dx = e.clientX - prev.x;
        var dy = e.clientY - prev.y;
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (downMeta && (Math.abs(e.clientX - downMeta.x) > 8 || Math.abs(e.clientY - downMeta.y) > 8)) {
          downMeta.moved = true;
        }
        if (state.scale > 1) {
          var m = getMetrics();
          state = clampZoom(state.scale, state.tx + dx, state.ty + dy, m.vw, m.vh, m.cw, m.ch);
          applyTransform();
        }
      } else if (pointers.size >= 2) {
        var ids = Array.from(pointers.keys());
        var p1Before = pointers.get(ids[0]);
        var p2Before = pointers.get(ids[1]);
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        var p1After = pointers.get(ids[0]);
        var p2After = pointers.get(ids[1]);

        var distBefore = Math.hypot(p2Before.x - p1Before.x, p2Before.y - p1Before.y);
        var distAfter = Math.hypot(p2After.x - p1After.x, p2After.y - p1After.y);
        var midBeforeX = (p1Before.x + p2Before.x) / 2;
        var midBeforeY = (p1Before.y + p2Before.y) / 2;
        var midAfterX = (p1After.x + p2After.x) / 2;
        var midAfterY = (p1After.y + p2After.y) / 2;

        if (distBefore > 1 && distAfter > 1) {
          var ratio = distAfter / distBefore;
          zoomAround(state.scale * ratio, midAfterX, midAfterY, midAfterX - midBeforeX, midAfterY - midBeforeY);
        }
      }
    });

    function onPointerEnd(e) {
      pointers.delete(e.pointerId);
      if (downMeta && !downMeta.moved && downMeta.type !== "mouse" && pointers.size === 0) {
        var now = Date.now();
        if (now - lastTapTime < 320 && Math.hypot(e.clientX - lastTapX, e.clientY - lastTapY) < 36) {
          lastTapTime = 0;
          toggleDoubleTap(e.clientX, e.clientY);
        } else {
          lastTapTime = now;
          lastTapX = e.clientX;
          lastTapY = e.clientY;
        }
      }
      if (pointers.size === 0) {
        downMeta = null;
      }
    }

    wrap.addEventListener("pointerup", onPointerEnd);
    wrap.addEventListener("pointercancel", onPointerEnd);

    stage.addEventListener(
      "wheel",
      function (e) {
        e.preventDefault();
        var factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
        zoomAround(state.scale * factor, e.clientX, e.clientY, 0, 0);
      },
      { passive: false }
    );

    stage.addEventListener("dblclick", function (e) {
      toggleDoubleTap(e.clientX, e.clientY);
    });

    applyTransform();

    var hintTimer = null;
    var isTouch = "ontouchstart" in window || (typeof navigator !== "undefined" && navigator.maxTouchPoints > 0);
    if (isTouch && srcSvg) {
      var hint = document.createElement("div");
      hint.className = "qsk-fs-hint";
      hint.textContent = "Pinch to zoom";
      stage.appendChild(hint);
      hintTimer = setTimeout(function () {
        if (hint.parentNode) hint.parentNode.removeChild(hint);
      }, 2000);
    }

    return function () {
      if (hintTimer) clearTimeout(hintTimer);
    };
  }

  function addExpandButton(pane, mode, ctx) {
    if (!pane) return;
    if (pane.querySelector(".qsk-fs-btn")) return;

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "qsk-fs-btn";
    btn.setAttribute("aria-label", "Full screen");
    btn.setAttribute("data-qsk-fs-target", mode);
    btn.innerHTML = EXPAND_ICON;
    btn.addEventListener("click", function () {
      openOverlay(mode, ctx);
    });
    pane.appendChild(btn);
  }

  function attachToContext(ctx) {
    if (!ctx) return;
    injectStyles();
    if (ctx.pane2d) {
      addExpandButton(ctx.pane2d, "2d", ctx);
    }
    if (ctx.pane3d) {
      addExpandButton(ctx.pane3d, "3d", ctx);
    }
  }

  if (root.QSKit && typeof root.QSKit.onInit === "function") {
    root.QSKit.onInit(attachToContext);
  }
})(typeof window !== "undefined" ? window : globalThis);
