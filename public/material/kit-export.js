/* Shared PDF & PNG drawing export for QSKit (Node + Browser compatible) */
(function (root) {
  "use strict";

  function asciiBytes(str) {
    var arr = new Uint8Array(str.length);
    for (var i = 0; i < str.length; i++) {
      arr[i] = str.charCodeAt(i) & 0xff;
    }
    return arr;
  }

  function pad10(n) {
    var s = String(n);
    while (s.length < 10) s = "0" + s;
    return s;
  }

  function makePdfFromJpeg(jpegBytes, imgWidth, imgHeight) {
    var data = jpegBytes instanceof Uint8Array ? jpegBytes : new Uint8Array(jpegBytes);
    var w = Math.max(1, Number(imgWidth) || 1);
    var h = Math.max(1, Number(imgHeight) || 1);

    // A4 portrait: 595 x 842 pt, 40pt margin
    var pageW = 595;
    var pageH = 842;
    var margin = 40;
    var maxW = pageW - margin * 2;
    var maxH = pageH - margin * 2;
    var scale = Math.min(maxW / w, maxH / h);
    var drawW = w * scale;
    var drawH = h * scale;
    var x = (pageW - drawW) / 2;
    var y = pageH - margin - drawH; // top-aligned at 40pt from top

    var contentStr =
      "q\n" +
      drawW.toFixed(2) + " 0 0 " + drawH.toFixed(2) + " " + x.toFixed(2) + " " + y.toFixed(2) + " cm\n" +
      "/Im0 Do\n" +
      "Q\n";
    var contentBytes = asciiBytes(contentStr);

    var chunks = [];
    var offset = 0;
    var offsets = [0, 0, 0, 0, 0, 0];

    function pushBytes(u8) {
      chunks.push(u8);
      offset += u8.length;
    }

    function pushAscii(str) {
      pushBytes(asciiBytes(str));
    }

    pushAscii("%PDF-1.4\n");
    pushBytes(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));

    offsets[1] = offset;
    pushAscii("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

    offsets[2] = offset;
    pushAscii("2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n");

    offsets[3] = offset;
    pushAscii(
      "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] " +
      "/Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n"
    );

    offsets[4] = offset;
    pushAscii(
      "4 0 obj\n<< /Type /XObject /Subtype /Image /Width " + Math.round(w) +
      " /Height " + Math.round(h) +
      " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " +
      data.length + " >>\nstream\n"
    );
    pushBytes(data);
    pushAscii("\nendstream\nendobj\n");

    offsets[5] = offset;
    pushAscii("5 0 obj\n<< /Length " + contentBytes.length + " >>\nstream\n");
    pushBytes(contentBytes);
    pushAscii("\nendstream\nendobj\n");

    var xrefOffset = offset;
    var xref =
      "xref\n" +
      "0 6\n" +
      "0000000000 65535 f \n" +
      pad10(offsets[1]) + " 00000 n \n" +
      pad10(offsets[2]) + " 00000 n \n" +
      pad10(offsets[3]) + " 00000 n \n" +
      pad10(offsets[4]) + " 00000 n \n" +
      pad10(offsets[5]) + " 00000 n \n" +
      "trailer\n<< /Size 6 /Root 1 0 R >>\n" +
      "startxref\n" + xrefOffset + "\n%%EOF";
    pushAscii(xref);

    var out = new Uint8Array(offset);
    var pos = 0;
    for (var i = 0; i < chunks.length; i++) {
      out.set(chunks[i], pos);
      pos += chunks[i].length;
    }
    return out;
  }

  function cleanShortName(raw) {
    var cleaned = String(raw || "")
      .trim()
      .replace(/[^a-zA-Z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    if (cleaned.length > 60) {
      cleaned = cleaned.slice(0, 60).replace(/-+$/g, "");
    }
    return cleaned || "drawing";
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { makePdfFromJpeg: makePdfFromJpeg, cleanShortName: cleanShortName };
  }

  if (typeof window === "undefined" || typeof document === "undefined") {
    return;
  }

  var toastTimer = null;
  function showToast(msg) {
    var el = document.getElementById("qsk-export-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "qsk-export-toast";
      el.setAttribute("role", "status");
      el.style.cssText =
        "position:fixed;left:50%;bottom:24px;transform:translateX(-50%);" +
        "background:rgba(15,23,42,0.92);color:#ffffff;padding:10px 18px;" +
        "border-radius:9999px;font-size:0.85rem;font-weight:600;z-index:99999;" +
        "pointer-events:none;box-shadow:0 6px 20px rgba(0,0,0,0.25);";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.style.display = "block";
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.style.display = "none";
    }, 2000);
  }

  var STYLE_PROPS = [
    "fill",
    "fill-opacity",
    "stroke",
    "stroke-width",
    "stroke-dasharray",
    "stroke-linecap",
    "stroke-linejoin",
    "opacity",
    "font-family",
    "font-size",
    "font-weight",
    "font-style",
    "text-anchor",
    "dominant-baseline",
    "letter-spacing",
    "visibility",
    "display"
  ];

  function copyComputedStyles(origSvg, cloneSvg) {
    var origNodes = [origSvg].concat(Array.prototype.slice.call(origSvg.querySelectorAll("*")));
    var cloneNodes = [cloneSvg].concat(Array.prototype.slice.call(cloneSvg.querySelectorAll("*")));
    var count = Math.min(origNodes.length, cloneNodes.length);
    for (var i = 0; i < count; i++) {
      var cs = window.getComputedStyle(origNodes[i]);
      var targetStyle = cloneNodes[i].style;
      for (var p = 0; p < STYLE_PROPS.length; p++) {
        var prop = STYLE_PROPS[p];
        var val = cs.getPropertyValue(prop);
        if (val) {
          targetStyle.setProperty(prop, val);
        }
      }
    }
  }

  function getSvgSize(svg) {
    var vb = svg.getAttribute("viewBox");
    if (vb) {
      var parts = vb.trim().split(/[\s,]+/);
      if (parts.length === 4) {
        var vw = parseFloat(parts[2]);
        var vh = parseFloat(parts[3]);
        if (vw > 0 && vh > 0) return { width: vw, height: vh };
      }
    }
    var rect = svg.getBoundingClientRect();
    return {
      width: rect && rect.width > 0 ? rect.width : 800,
      height: rect && rect.height > 0 ? rect.height : 600
    };
  }

  function drawingToCanvas(ctx) {
    var frame = ctx && ctx.drawingFrame;
    var svg = frame ? frame.querySelector("svg") : null;
    if (!svg || !svg.innerHTML || !svg.innerHTML.trim() || svg.children.length === 0) {
      showToast("Fill the form first");
      return Promise.resolve(null);
    }

    var clone = svg.cloneNode(true);
    copyComputedStyles(svg, clone);

    var size = getSvgSize(svg);
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    clone.setAttribute("width", String(size.width));
    clone.setAttribute("height", String(size.height));

    var xml = new XMLSerializer().serializeToString(clone);
    var url = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(xml);

    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () {
        var drawW = 2400;
        var drawH = Math.max(1, Math.round(drawW * (size.height / size.width)));
        var margin = 60;
        var canvas = document.createElement("canvas");
        canvas.width = drawW + margin * 2;
        canvas.height = drawH + margin * 2;
        var c2d = canvas.getContext("2d");
        if (!c2d) {
          reject(new Error("Canvas 2D context unavailable"));
          return;
        }
        c2d.fillStyle = "#ffffff";
        c2d.fillRect(0, 0, canvas.width, canvas.height);
        c2d.drawImage(img, margin, margin, drawW, drawH);
        resolve(canvas);
      };
      img.onerror = function () {
        reject(new Error("Failed to render SVG image"));
      };
      img.src = url;
    });
  }

  function getExportBaseName(ctx) {
    var modPrefix = cleanShortName((ctx && ctx.mod && ctx.mod.id) || (ctx && ctx.moduleId) || "item");
    var scope = (ctx && ctx.pageRoot) || document;
    var shortEl =
      scope.querySelector('input[id$="-short-box"], textarea[id$="-short-box"]') ||
      scope.querySelector('input[id$="-name-box"], textarea[id$="-name-box"]');
    var shortPart = cleanShortName(shortEl && shortEl.value ? shortEl.value : "");
    return modPrefix + "-" + shortPart;
  }

  function downloadBlob(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    if (typeof a.download === "string") {
      a.href = url;
      a.download = filename;
      a.style.display = "none";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } else {
      window.open(url, "_blank");
    }
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 5000);
  }

  var STYLE_ID = "qsk-export-styles";
  var MENU_ID = "qsk-export-menu";
  var DOWNLOAD_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>' +
      '<polyline points="7 10 12 15 17 10"></polyline>' +
      '<line x1="12" y1="15" x2="12" y2="3"></line>' +
    "</svg>";
  var IMAGE_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>' +
      '<circle cx="8.5" cy="8.5" r="1.5"></circle>' +
      '<polyline points="21 15 16 10 5 21"></polyline>' +
    "</svg>";
  var PDF_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>' +
      '<polyline points="14 2 14 8 20 8"></polyline>' +
      '<line x1="16" y1="13" x2="8" y2="13"></line>' +
      '<line x1="16" y1="17" x2="8" y2="17"></line>' +
    "</svg>";

  var activeMenu = null;

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent =
      ".qsk-pane {\n" +
      "  position: relative;\n" +
      "}\n" +
      ".qsk-export-btn {\n" +
      "  position: absolute;\n" +
      "  top: 58px;\n" +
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
      ".qsk-export-btn:hover {\n" +
      "  background: rgba(15,23,42,0.78);\n" +
      "}\n" +
      ".qsk-export-btn svg {\n" +
      "  width: 20px;\n" +
      "  height: 20px;\n" +
      "  display: block;\n" +
      "}\n" +
      ".qsk-export-menu {\n" +
      "  position: fixed;\n" +
      "  z-index: 99990;\n" +
      "  min-width: 156px;\n" +
      "  padding: 6px;\n" +
      "  border-radius: 12px;\n" +
      "  border: 1px solid rgba(15,23,42,0.14);\n" +
      "  background: #ffffff;\n" +
      "  color: #0f172a;\n" +
      "  box-shadow: 0 12px 28px rgba(15,23,42,0.24);\n" +
      "  display: flex;\n" +
      "  flex-direction: column;\n" +
      "  gap: 4px;\n" +
      "  box-sizing: border-box;\n" +
      "}\n" +
      ".qsk-export-menu-item {\n" +
      "  display: flex;\n" +
      "  align-items: center;\n" +
      "  gap: 8px;\n" +
      "  width: 100%;\n" +
      "  min-height: 40px;\n" +
      "  padding: 8px 12px;\n" +
      "  border: none;\n" +
      "  border-radius: 8px;\n" +
      "  background: transparent;\n" +
      "  color: #0f172a;\n" +
      "  font-family: inherit;\n" +
      "  font-size: 0.85rem;\n" +
      "  font-weight: 600;\n" +
      "  text-align: left;\n" +
      "  white-space: nowrap;\n" +
      "  cursor: pointer;\n" +
      "}\n" +
      ".qsk-export-menu-item:hover,\n" +
      ".qsk-export-menu-item:focus-visible {\n" +
      "  background: #eff9f5;\n" +
      "  outline: none;\n" +
      "}\n" +
      ".qsk-export-menu-item svg {\n" +
      "  width: 16px;\n" +
      "  height: 16px;\n" +
      "  flex-shrink: 0;\n" +
      "  display: block;\n" +
      "}\n";

    var target = document.head || document.documentElement;
    if (target) target.appendChild(style);
  }

  function exportAsImage(ctx) {
    drawingToCanvas(ctx)
      .then(function (canvas) {
        if (!canvas) return;
        var name = getExportBaseName(ctx) + ".png";
        canvas.toBlob(function (blob) {
          if (blob) downloadBlob(blob, name);
        }, "image/png");
      })
      .catch(function () {
        showToast("Could not export image");
      });
  }

  function exportAsPdf(ctx) {
    drawingToCanvas(ctx)
      .then(function (canvas) {
        if (!canvas) return;
        var dataUrl = canvas.toDataURL("image/jpeg", 0.92);
        var b64 = dataUrl.split(",")[1] || "";
        var bin = atob(b64);
        var jpegBytes = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) {
          jpegBytes[i] = bin.charCodeAt(i);
        }
        var pdfBytes = makePdfFromJpeg(jpegBytes, canvas.width, canvas.height);
        var pdfBlob = new Blob([pdfBytes], { type: "application/pdf" });
        downloadBlob(pdfBlob, getExportBaseName(ctx) + ".pdf");
      })
      .catch(function () {
        showToast("Could not export PDF");
      });
  }

  function closeMenu() {
    if (!activeMenu) return;
    var state = activeMenu;
    activeMenu = null;
    if (state.btn) {
      state.btn.setAttribute("aria-expanded", "false");
    }
    if (state.menu && state.menu.parentNode) {
      state.menu.parentNode.removeChild(state.menu);
    }
    document.removeEventListener("pointerdown", state.onOutside, true);
    document.removeEventListener("click", state.onOutside, true);
    document.removeEventListener("keydown", state.onKeyDown);
    window.removeEventListener("resize", state.onViewportChange);
    window.removeEventListener("scroll", state.onViewportChange, true);
  }

  function positionMenu(menu, btn) {
    var rect = btn.getBoundingClientRect();
    var vw = window.innerWidth || document.documentElement.clientWidth || 800;
    var vh = window.innerHeight || document.documentElement.clientHeight || 600;
    var menuRect = menu.getBoundingClientRect();
    var menuW = (menuRect && menuRect.width) || menu.offsetWidth || 164;
    var menuH = (menuRect && menuRect.height) || menu.offsetHeight || 96;
    var margin = 8;

    var left = rect.left - menuW - 8;
    if (left < margin) {
      var rightSide = rect.right + 8;
      if (rightSide + menuW <= vw - margin) {
        left = rightSide;
      } else {
        left = Math.max(margin, Math.min(vw - menuW - margin, left));
      }
    }

    var top = rect.top;
    if (top + menuH > vh - margin) {
      top = vh - menuH - margin;
    }
    if (top < margin) {
      top = margin;
    }

    menu.style.left = Math.round(left) + "px";
    menu.style.top = Math.round(top) + "px";
  }

  function openMenu(btn, ctx) {
    injectStyles();
    if (activeMenu && activeMenu.btn === btn) {
      closeMenu();
      return;
    }
    closeMenu();

    var existing = document.getElementById(MENU_ID);
    if (existing && existing.parentNode) {
      existing.parentNode.removeChild(existing);
    }

    var menu = document.createElement("div");
    menu.id = MENU_ID;
    menu.className = "qsk-export-menu";
    menu.setAttribute("role", "menu");
    menu.setAttribute("aria-label", "Save drawing");

    var imgBtn = document.createElement("button");
    imgBtn.type = "button";
    imgBtn.className = "qsk-export-menu-item";
    imgBtn.setAttribute("role", "menuitem");
    imgBtn.setAttribute("data-qsk-export-action", "image");
    imgBtn.innerHTML = IMAGE_ICON + "<span>Save image</span>";

    var pdfBtn = document.createElement("button");
    pdfBtn.type = "button";
    pdfBtn.className = "qsk-export-menu-item";
    pdfBtn.setAttribute("role", "menuitem");
    pdfBtn.setAttribute("data-qsk-export-action", "pdf");
    pdfBtn.innerHTML = PDF_ICON + "<span>Save PDF</span>";

    imgBtn.addEventListener("click", function () {
      closeMenu();
      exportAsImage(ctx);
    });

    pdfBtn.addEventListener("click", function () {
      closeMenu();
      exportAsPdf(ctx);
    });

    menu.appendChild(imgBtn);
    menu.appendChild(pdfBtn);

    var host = document.body || document.documentElement;
    if (!host) return;
    menu.style.visibility = "hidden";
    host.appendChild(menu);
    positionMenu(menu, btn);
    menu.style.visibility = "visible";

    btn.setAttribute("aria-expanded", "true");

    var state = {
      menu: menu,
      btn: btn,
      ctx: ctx,
      onOutside: function (e) {
        if (!e || !e.target) return;
        if (menu.contains(e.target) || btn.contains(e.target)) return;
        closeMenu();
      },
      onKeyDown: function (e) {
        if (e && (e.key === "Escape" || e.key === "Esc")) {
          closeMenu();
        }
      },
      onViewportChange: function () {
        closeMenu();
      }
    };
    activeMenu = state;

    document.addEventListener("pointerdown", state.onOutside, true);
    document.addEventListener("click", state.onOutside, true);
    document.addEventListener("keydown", state.onKeyDown);
    window.addEventListener("resize", state.onViewportChange);
    window.addEventListener("scroll", state.onViewportChange, true);
  }

  function addExportButton(pane, mode, ctx) {
    if (!pane) return;
    if (pane.querySelector(".qsk-export-btn")) return;

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "qsk-export-btn";
    btn.setAttribute("aria-label", "Save drawing");
    btn.setAttribute("aria-haspopup", "menu");
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("data-qsk-export-target", mode);
    btn.innerHTML = DOWNLOAD_ICON;
    btn.addEventListener("click", function () {
      openMenu(btn, ctx);
    });
    pane.appendChild(btn);
  }

  function attachToContext(ctx) {
    if (!ctx) return;
    closeMenu();
    injectStyles();
    if (ctx.pane2d) {
      addExportButton(ctx.pane2d, "2d", ctx);
    }
    if (ctx.pane3d) {
      addExportButton(ctx.pane3d, "3d", ctx);
    }
  }

  if (root.QSKit && typeof root.QSKit.onInit === "function") {
    root.QSKit.onInit(attachToContext);
  }
})(typeof window !== "undefined" ? window : globalThis);
