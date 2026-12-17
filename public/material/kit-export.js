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

  function registerButtons() {
    if (!root.QSKit || typeof root.QSKit.addButton !== "function") return;

    var downloadIcon =
      '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>' +
      '<polyline points="7 10 12 15 17 10"></polyline>' +
      '<line x1="12" y1="15" x2="12" y2="3"></line>';

    var fileIcon =
      '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>' +
      '<polyline points="14 2 14 8 20 8"></polyline>' +
      '<line x1="16" y1="13" x2="8" y2="13"></line>' +
      '<line x1="16" y1="17" x2="8" y2="17"></line>';

    root.QSKit.addButton({
      id: "save-image",
      label: "Save image",
      icon: downloadIcon,
      show: function (ctx) {
        return !!(ctx && ctx.drawingFrame);
      },
      onClick: function (ctx) {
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
    });

    root.QSKit.addButton({
      id: "save-pdf",
      label: "Save PDF",
      icon: fileIcon,
      show: function (ctx) {
        return !!(ctx && ctx.drawingFrame);
      },
      onClick: function (ctx) {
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
    });
  }

  registerButtons();
})(typeof window !== "undefined" ? window : globalThis);
