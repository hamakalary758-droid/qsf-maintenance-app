/* ----- ITEMNAME MODULE ----- */
// CHANGE THIS: replace ITEMID, ITEMNAME, ITEM_KEYWORD, LIST_ONE, LIST_ONE_LABEL, and OPTION_A..OPTION_D throughout this file
window.QS_MODULES.push({
  id: "ITEMID", // CHANGE THIS (lowercase letters/digits, matches <script> and IDs below)
  name: "ITEMNAME", // CHANGE THIS
  searchWords: ["ITEMNAME", "ITEM_KEYWORD"], // CHANGE THIS
  tileBg: "#CCEFE2", // CHANGE THIS
  tileColor: "#0E3B30", // CHANGE THIS
  iconSvg: // CHANGE THIS
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<rect x="5" y="4" width="14" height="16" rx="2"></rect>' +
      '<line x1="8" y1="9" x2="16" y2="9"></line>' +
      '<line x1="8" y1="13" x2="16" y2="13"></line>' +
      '<line x1="8" y1="17" x2="13" y2="17"></line>' +
    '</svg>',

  /* SAP export defaults for ITEMNAME */
  exportDefaults: { // CHANGE THIS if needed
    materialType: "ERSA",
    baseUnit: "EA",
    materialGroup: "Mechanical"
  },

  /* Easy-to-edit ITEMNAME dropdown list */
  lists: { // CHANGE THIS: rename LIST_ONE and options, or add more lists
    LIST_ONE: ["OPTION_A", "OPTION_B", "OPTION_C", "OPTION_D"]
  },

  /* Easy-to-edit colors for the drawing */
  itemColors: { // CHANGE THIS if your drawing uses colors
    base: { fill: "#D6B48C", backing: "#B59168", stroke: "#8C6842" },
    empty: { fill: "#EEF2F6", backing: "#E2E8F0", stroke: "#94A3B8" }
  },

  /* Easy-to-edit plain-word meanings for Long text (leave "" for default) */
  meanings: { // CHANGE THIS
    LIST_ONE: {
      "OPTION_A": "",
      "OPTION_B": "",
      "OPTION_C": "",
      "OPTION_D": ""
    }
  },

  /* Build SAP Short Text (max 40 chars) from current values */
  buildShortText: function (values) { // CHANGE THIS
    const valOne = String(values.LIST_ONE || "").trim().replace(/\s+/g, " ").toUpperCase();
    return "ITEMNAME " + (valOne || "?");
  },

  /* Build plain-word Long Text from current values and meanings */
  buildLongText: function (values) { // CHANGE THIS
    const mod = this;
    const valOne = String(values.LIST_ONE || "").trim().replace(/\s+/g, " ").toUpperCase();
    if (!valOne) {
      return "";
    }
    const wording = (mod.meanings && mod.meanings.LIST_ONE && mod.meanings.LIST_ONE[valOne])
      ? String(mod.meanings.LIST_ONE[valOne]).trim()
      : "";
    if (wording) {
      return wording;
    }
    return "ITEMNAME, LIST_ONE_LABEL " + valOne + ".";
  },

  /* Find which Required fields are still empty */
  getMissingRequired: function (values) { // CHANGE THIS
    const missing = [];
    if (!String(values.LIST_ONE || "").trim()) missing.push("LIST_ONE_LABEL");
    return missing;
  },

  /* Build clean ITEMNAME SVG drawing */
  buildDrawingSvg: function (values, shortNameText) { // CHANGE THIS
    const mod = this;
    const clean = function (v) {
      return String(v || "").trim().replace(/\s+/g, " ");
    };
    const upper = function (v) {
      return clean(v).toUpperCase();
    };
    const esc = function (s) {
      return String(s)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    };
    const wrapLines = function (text, maxChars) {
      const str = clean(text);
      if (!str) return [];
      const words = str.split(" ");
      const lines = [];
      let current = "";
      words.forEach(function (w) {
        if (w.length > maxChars) {
          if (current) {
            lines.push(current);
            current = "";
          }
          for (let i = 0; i < w.length; i += maxChars) {
            lines.push(w.slice(i, i + maxChars));
          }
        } else if (!current) {
          current = w;
        } else if ((current + " " + w).length <= maxChars) {
          current += " " + w;
        } else {
          lines.push(current);
          current = w;
        }
      });
      if (current) lines.push(current);
      return lines;
    };

    const valOne = upper(values.LIST_ONE);
    const colors = mod.itemColors || {};
    const palette = valOne
      ? (colors.base || { fill: "#D6B48C", backing: "#B59168", stroke: "#8C6842" })
      : (colors.empty || { fill: "#EEF2F6", backing: "#E2E8F0", stroke: "#94A3B8" });

    mod._svgUid = (mod._svgUid || 0) + 1;
    const uid = "ITEMID-g" + mod._svgUid + "-" + Math.random().toString(36).slice(2, 6);

    /* Top short-name lines */
    const topText = clean(shortNameText);
    const topLines = topText ? wrapLines(topText, 36) : ["ITEMNAME ?"];
    const topIsPlaceholder = !topText || topText === "ITEMNAME ?";
    const topShift = Math.max(0, topLines.length - 1) * 15;

    const topSvg = topLines.map(function (line, i) {
      const y = 22 + i * 15;
      const color = topIsPlaceholder ? "#64748B" : "#10302A";
      return (
        '<text x="190" y="' + y + '" text-anchor="middle" font-size="13" font-weight="700" fill="' + color + '">' +
          esc(line) +
        '</text>'
      );
    }).join("");

    const yOffset = topShift;
    const boxX = 76;
    const boxY = 66 + yOffset;
    const boxW = 148;
    const boxH = 168;

    const defsSvg =
      '<defs>' +
        '<linearGradient id="' + uid + '-fill" gradientUnits="userSpaceOnUse" x1="' + boxX + '" y1="' + boxY + '" x2="' + (boxX + boxW) + '" y2="' + (boxY + boxH) + '">' +
          '<stop offset="0%" stop-color="' + palette.fill + '" />' +
          '<stop offset="100%" stop-color="' + palette.backing + '" />' +
        '</linearGradient>' +
      '</defs>';

    const shapeSvg =
      '<rect x="' + (boxX + 8) + '" y="' + (boxY + 8) + '" width="' + boxW + '" height="' + boxH + '" rx="6" fill="#0F172A" opacity="0.12" />' +
      '<rect x="' + boxX + '" y="' + boxY + '" width="' + boxW + '" height="' + boxH + '" rx="4" fill="url(#' + uid + '-fill)" stroke="' + palette.stroke + '" stroke-width="1.6" />';

    const yLabel = 144 + yOffset;
    const valueLabel = valOne ? ("LIST_ONE_LABEL: " + valOne) : "LIST_ONE_LABEL: ?";
    const labelColor = valOne ? "#10302A" : "#64748B";
    const pointerSvg =
      '<polyline points="216,' + yLabel + ' 242,' + yLabel + ' 250,' + yLabel + '" fill="none" stroke="' + labelColor + '" stroke-width="1.2" />' +
      '<circle cx="216" cy="' + yLabel + '" r="2.3" fill="' + labelColor + '" />' +
      '<circle cx="258" cy="' + yLabel + '" r="4.8" fill="' + palette.fill + '" stroke="' + palette.stroke + '" stroke-width="1.1" />' +
      '<text x="268" y="' + (yLabel + 4) + '" text-anchor="start" font-size="12.5" font-weight="700" fill="' + labelColor + '">' + esc(valueLabel) + '</text>';

    const totalHeight = 258 + yOffset;

    return (
      '<svg viewBox="0 0 380 ' + totalHeight + '" shape-rendering="geometricPrecision" role="img" aria-label="ITEMNAME drawing">' +
        defsSvg +
        '<rect x="0" y="0" width="380" height="' + totalHeight + '" fill="#FFFFFF" />' +
        topSvg +
        '<g class="bolt-shape-animate">' +
          shapeSvg +
        '</g>' +
        pointerSvg +
      '</svg>'
    );
  },

  /* Draw the ITEMNAME screen */
  renderScreen: function (container, goBack) {
    const mod = this;

    function makeOptionsHtml(items, placeholderText) {
      const opts = ['<option value="">' + placeholderText + '</option>'];
      items.forEach(function (item) {
        opts.push('<option value="' + item + '">' + item + '</option>');
      });
      return opts.join("");
    }

    container.innerHTML =
      '<div class="item-header card-stagger" style="--card-index: 0;">' +
        '<button type="button" class="back-btn" id="ITEMID-back-btn" aria-label="Back to Rules">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
            '<path d="M15 18l-6-6 6-6"></path>' +
          '</svg>' +
        '</button>' +
        '<h1 class="item-screen-title">' + mod.name + '</h1>' +
      '</div>' +

      '<section class="card name-card card-stagger" style="--card-index: 1;">' +
        '<div class="name-card-top">' +
          '<h2 class="name-card-title">SAP Short Text</h2>' +
          '<div class="name-actions">' +
            '<button type="button" class="btn-secondary" id="ITEMID-rebuild-btn">Rebuild</button>' +
            '<button type="button" class="btn-primary" id="ITEMID-copy-btn">Copy</button>' +
          '</div>' +
        '</div>' +

        '<textarea id="ITEMID-name-box" class="name-textarea" rows="2" aria-label="SAP Short Text" autocapitalize="characters" spellcheck="false" placeholder="PICK FIELDS BELOW TO BUILD NAME..."></textarea>' +

        '<div class="name-meta-row">' +
          '<span id="ITEMID-char-counter" class="char-counter">0 / 40</span>' +
          '<p id="ITEMID-missing-note" class="missing-note"></p>' +
        '</div>' +
      '</section>' +

      '<section class="card name-card card-stagger" style="--card-index: 2;">' +
        '<div class="name-card-top">' +
          '<h2 class="name-card-title">Long text</h2>' +
          '<div class="name-actions">' +
            '<button type="button" class="btn-secondary" id="ITEMID-long-rebuild-btn">Rebuild</button>' +
            '<button type="button" class="btn-primary" id="ITEMID-long-copy-btn">Copy</button>' +
          '</div>' +
        '</div>' +

        '<textarea id="ITEMID-long-box" class="name-textarea long-textarea" rows="3" aria-label="Long text" placeholder="Pick fields below to build long text..."></textarea>' +
      '</section>' +

      /* Required by QSKit (provides export, full screen, how-to-read, and phone layout automatically) */
      '<section class="card name-card card-stagger" style="--card-index: 3;">' +
        '<div class="name-card-top">' +
          '<h2 class="name-card-title">Drawing</h2>' +
        '</div>' +
        '<div id="ITEMID-drawing-frame" class="drawing-frame"></div>' +
      '</section>' +

      '<section class="card add-export-card card-stagger" style="--card-index: 4;">' +
        '<button type="button" class="btn-primary add-export-btn" id="ITEMID-add-export-btn">Add to export list</button>' +
        '<p id="ITEMID-export-feedback" class="add-export-feedback is-hidden" role="status" aria-live="polite"></p>' +
      '</section>' +

      '<section class="card card-stagger" style="--card-index: 5;">' +
        '<div class="fields-grid">' + // CHANGE THIS: edit or add field-group blocks
          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="ITEMID-LIST_ONE">LIST_ONE_LABEL</label>' +
              '<span class="field-tag is-required">Required</span>' +
            '</div>' +
            '<select id="ITEMID-LIST_ONE" class="field-control">' +
              makeOptionsHtml(mod.lists.LIST_ONE, "Select LIST_ONE_LABEL") +
            '</select>' +
          '</div>' +
        '</div>' +
      '</section>';

    const backBtn = document.getElementById("ITEMID-back-btn");
    const nameBox = document.getElementById("ITEMID-name-box");
    const charCounter = document.getElementById("ITEMID-char-counter");
    const missingNote = document.getElementById("ITEMID-missing-note");
    const rebuildBtn = document.getElementById("ITEMID-rebuild-btn");
    const copyBtn = document.getElementById("ITEMID-copy-btn");
    const longBox = document.getElementById("ITEMID-long-box");
    const longRebuildBtn = document.getElementById("ITEMID-long-rebuild-btn");
    const longCopyBtn = document.getElementById("ITEMID-long-copy-btn");
    const drawingFrame = document.getElementById("ITEMID-drawing-frame");
    const addExportBtn = document.getElementById("ITEMID-add-export-btn");
    const exportFeedback = document.getElementById("ITEMID-export-feedback");

    const inputs = { // CHANGE THIS: match your fields above
      LIST_ONE: document.getElementById("ITEMID-LIST_ONE")
    };

    function readFieldValues() { // CHANGE THIS: read all inputs
      return {
        LIST_ONE: inputs.LIST_ONE.value
      };
    }

    function clearExportFeedback() {
      exportFeedback.textContent = "";
      exportFeedback.className = "add-export-feedback is-hidden";
    }

    function showExportFeedback(message, isError) {
      exportFeedback.textContent = message;
      exportFeedback.className = "add-export-feedback " + (isError ? "is-error" : "is-success");
    }

    function updateStatusDisplay() {
      const len = nameBox.value.length;
      const isOver = len > 40;
      const isNear = len >= 36 && !isOver;

      nameBox.classList.toggle("is-over", isOver);
      charCounter.classList.toggle("is-near", isNear);
      charCounter.classList.toggle("is-over", isOver);
      charCounter.textContent = isOver ? ("Too long: " + len + " / 40") : (len + " / 40");

      const missing = mod.getMissingRequired(readFieldValues());
      if (missing.length > 0) {
        missingNote.textContent = "Missing: " + missing.join(", ");
        missingNote.classList.remove("is-hidden");
      } else {
        missingNote.textContent = "";
        missingNote.classList.add("is-hidden");
      }
    }

    function updateDrawing() {
      drawingFrame.innerHTML = mod.buildDrawingSvg(readFieldValues(), nameBox.value);
    }

    function rebuildShortFromFields() {
      nameBox.value = mod.buildShortText(readFieldValues());
      updateStatusDisplay();
      updateDrawing();
      clearExportFeedback();
    }

    function rebuildLongFromFields() {
      longBox.value = mod.buildLongText(readFieldValues());
    }

    function rebuildAllFromFields() {
      rebuildShortFromFields();
      rebuildLongFromFields();
    }

    function copyTextarea(textarea, buttonEl) {
      const textToCopy = textarea.value;
      const showCopied = function () {
        buttonEl.textContent = "Copied";
        setTimeout(function () {
          buttonEl.textContent = "Copy";
        }, 1400);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(textToCopy).then(showCopied).catch(function () {
          textarea.select();
          document.execCommand("copy");
          showCopied();
        });
      } else {
        textarea.select();
        document.execCommand("copy");
        showCopied();
      }
    }

    Object.keys(inputs).forEach(function (key) {
      const el = inputs[key];
      el.addEventListener("input", rebuildAllFromFields);
      el.addEventListener("change", rebuildAllFromFields);
    });

    nameBox.addEventListener("input", function () {
      const start = nameBox.selectionStart;
      const end = nameBox.selectionEnd;
      const upper = nameBox.value.toUpperCase();
      if (nameBox.value !== upper) {
        nameBox.value = upper;
        if (typeof start === "number" && typeof end === "number") {
          nameBox.setSelectionRange(start, end);
        }
      }
      updateStatusDisplay();
      updateDrawing();
      clearExportFeedback();
    });

    rebuildBtn.addEventListener("click", rebuildShortFromFields);

    copyBtn.addEventListener("click", function () {
      copyTextarea(nameBox, copyBtn);
    });

    longRebuildBtn.addEventListener("click", rebuildLongFromFields);

    longCopyBtn.addEventListener("click", function () {
      copyTextarea(longBox, longCopyBtn);
    });

    addExportBtn.addEventListener("click", function () {
      const values = readFieldValues();
      const shortName = String(nameBox.value || "").trim();
      const longText = String(longBox.value || "").trim();
      const missing = mod.getMissingRequired(values);
      const reasons = [];

      if (missing.length > 0) {
        reasons.push("Missing required: " + missing.join(", "));
      }
      if (!shortName) {
        reasons.push("Short name is empty");
      } else if (shortName.length > 40) {
        reasons.push("Short name is over 40 characters (" + shortName.length + " / 40)");
      }

      if (reasons.length > 0) {
        showExportFeedback("Cannot add: " + reasons.join(". ") + ".", true);
        return;
      }

      const newCount = QSExport.add({
        moduleId: mod.id,
        moduleName: mod.name,
        shortName: shortName,
        longText: longText,
        fields: { // CHANGE THIS: export field values
          LIST_ONE: String(values.LIST_ONE || "").trim()
        },
        sapDefaults: {
          materialType: mod.exportDefaults.materialType,
          baseUnit: mod.exportDefaults.baseUnit,
          materialGroup: mod.exportDefaults.materialGroup
        }
      });

      showExportFeedback(
        "Added. " + newCount + (newCount === 1 ? " item" : " items") + " in the list",
        false
      );
    });

    backBtn.addEventListener("click", goBack);

    rebuildAllFromFields();
  }
});
