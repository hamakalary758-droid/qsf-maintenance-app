/* ----- T-BOLT CLAMP MODULE (STEP 1: LOGIC ONLY) ----- */
window.QS_MODULES.push({
  id: "tboltclamp",
  name: "T-bolt clamp",
  searchWords: [
    "T-BOLT CLAMP",
    "T BOLT CLAMP",
    "TBOLT CLAMP",
    "T-BOLT HOSE CLAMP"
  ],
  tileBg: "#D8F5EA",
  tileColor: "#0D3A2F",
  iconSvg:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<circle cx="12" cy="14" r="6"></circle>' +
      '<path d="M9 8.7V6h6v2.7"></path>' +
      '<line x1="6" y1="6" x2="18" y2="6"></line>' +
      '<circle cx="6" cy="6" r="1"></circle>' +
      '<line x1="17.5" y1="4.5" x2="17.5" y2="7.5"></line>' +
    '</svg>',

  /* SAP export defaults for T-bolt clamp */
  exportDefaults: {
    materialType: "HIBE",
    baseUnit: "EA",
    materialGroup: "MEC001"
  },

  /* Easy-to-edit T-bolt clamp dropdown lists */
  lists: {
    material: ["SS 304", "SS 316", "SS 201", "SS 304/CS", "MS ZP"],
    type: ["TWIN", "SPRING", "V-BAND", "LINED"],
    unit: ["MM", "IN"]
  },

  /* Easy-to-edit plain-word meanings for Long text */
  meanings: {
    material: {
      "SS 304": "Stainless Steel 304 Grade",
      "SS 316": "Stainless Steel 316 Grade",
      "SS 201": "Stainless Steel 201 Grade",
      "SS 304/CS": "Stainless Steel 304 Band with Zinc-Plated Carbon Steel Bolt and Nut",
      "MS ZP": "Zinc-Plated Mild Steel"
    },
    type: {
      "": "T-Bolt Clamp",
      "TWIN": "Twin T-Bolt Clamp (2 bolts)",
      "SPRING": "Spring-Loaded T-Bolt Clamp",
      "V-BAND": "V-Band T-Bolt Clamp",
      "LINED": "Lined (Cushioned) T-Bolt Clamp"
    }
  },

  /* Build SAP Short Text (uppercase, never auto-cut) */
  buildShortText: function (values) {
    const v = values || {};
    const clean = function (val) {
      return String(val || "").trim().replace(/\s+/g, " ");
    };
    const upper = function (val) {
      return clean(val).toUpperCase();
    };

    const material = v.material === "__OTHER__" ? upper(v.materialOther) : upper(v.material);
    const type = upper(v.type);
    const isVBand = type === "V-BAND";
    const unit = upper(v.unit) === "IN" ? "IN" : "MM";
    const sizeMin = upper(v.sizeMin);
    const sizeMax = upper(v.sizeMax);
    const vbandSize = upper(v.vbandSize);

    const hasAnyField = isVBand
      ? Boolean(material || type || vbandSize)
      : Boolean(material || type || sizeMin || sizeMax);
    if (!hasAnyField) {
      return "";
    }

    const sizePart = isVBand
      ? ((vbandSize || "?") + unit)
      : ((sizeMin || "?") + "-" + (sizeMax || "?") + unit);

    return [material || "?", type, "T-BOLT CLAMP", sizePart]
      .filter(Boolean)
      .join(" ");
  },

  /* Build plain-word Long Text from current values and meanings */
  buildLongText: function (values) {
    const mod = this;
    const v = values || {};
    const clean = function (val) {
      return String(val || "").trim().replace(/\s+/g, " ");
    };
    const upper = function (val) {
      return clean(val).toUpperCase();
    };

    const matRaw = v.material === "__OTHER__" ? clean(v.materialOther) : clean(v.material);
    const matCode = upper(matRaw);
    const typeCode = upper(v.type);
    const isVBand = typeCode === "V-BAND";
    const unitWord = upper(v.unit) === "IN" ? "in" : "mm";
    const sizeMin = clean(v.sizeMin);
    const sizeMax = clean(v.sizeMax);
    const vbandSize = clean(v.vbandSize);

    const hasAnyField = isVBand
      ? Boolean(matRaw || typeCode || vbandSize)
      : Boolean(matRaw || typeCode || sizeMin || sizeMax);
    if (!hasAnyField) {
      return "";
    }

    const typeLead = (mod.meanings && mod.meanings.type && mod.meanings.type[typeCode])
      ? mod.meanings.type[typeCode]
      : "T-Bolt Clamp";

    const parts = [typeLead];

    if (matRaw) {
      const matText = v.material === "__OTHER__"
        ? matRaw
        : ((mod.meanings && mod.meanings.material && mod.meanings.material[matCode]) || matRaw);
      parts.push(matText);
    }

    if (isVBand) {
      if (vbandSize) {
        parts.push("Size " + vbandSize + " " + unitWord);
      }
    } else if (sizeMin || sizeMax) {
      parts.push("Clamping Range " + (sizeMin || "?") + "-" + (sizeMax || "?") + " " + unitWord);
    }

    return parts.join(", ") + ".";
  },

  /* Find which Required fields are still empty or invalid */
  getMissingRequired: function (values) {
    const v = values || {};
    const clean = function (val) {
      return String(val || "").trim().replace(/\s+/g, " ");
    };
    const upper = function (val) {
      return clean(val).toUpperCase();
    };
    const parseSizeValue = function (raw) {
      const s = clean(raw);
      if (!s) return NaN;
      const mixed = s.match(/^(\d+)[.\s-]+(\d+)\s*\/\s*(\d+)$/);
      if (mixed) {
        const denom = Number(mixed[3]);
        return denom !== 0 ? (Number(mixed[1]) + (Number(mixed[2]) / denom)) : NaN;
      }
      const frac = s.match(/^(\d+)\s*\/\s*(\d+)$/);
      if (frac) {
        const denom = Number(frac[2]);
        return denom !== 0 ? (Number(frac[1]) / denom) : NaN;
      }
      if (/^\d+(?:\.\d+)?$/.test(s)) {
        return Number(s);
      }
      return NaN;
    };

    const missing = [];
    const material = v.material === "__OTHER__" ? clean(v.materialOther) : clean(v.material);
    if (!material) {
      missing.push("Material");
    }

    const isVBand = upper(v.type) === "V-BAND";
    if (isVBand) {
      if (!clean(v.vbandSize)) {
        missing.push("V-band size");
      }
      return missing;
    }

    const sizeMinRaw = clean(v.sizeMin);
    const sizeMaxRaw = clean(v.sizeMax);
    if (!sizeMinRaw) missing.push("Min size");
    if (!sizeMaxRaw) missing.push("Max size");

    if (sizeMinRaw && sizeMaxRaw) {
      const minVal = parseSizeValue(sizeMinRaw);
      const maxVal = parseSizeValue(sizeMaxRaw);
      if (!isNaN(minVal) && !isNaN(maxVal) && !(minVal < maxVal)) {
        missing.push("Min size must be smaller than max");
      }
    }

    return missing;
  },

  /* Simple placeholder SVG drawing (real drawing comes next) */
  buildDrawingSvg: function (values, shortNameText) {
    const clean = function (v) {
      return String(v || "").trim().replace(/\s+/g, " ");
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

    const topText = clean(shortNameText);
    const topLines = topText ? wrapLines(topText, 36) : ["NEW T-BOLT CLAMP"];
    const topColor = topText ? "#10302A" : "#94A3B8";
    const topShift = Math.max(0, topLines.length - 1) * 15;

    const topSvg = topLines.map(function (line, i) {
      const y = 24 + i * 15;
      return (
        '<text x="190" y="' + y + '" text-anchor="middle" font-size="13" font-weight="700" fill="' + topColor + '">' +
          esc(line) +
        '</text>'
      );
    }).join("");

    const boxY = 48 + topShift;
    const totalHeight = boxY + 132;

    return (
      '<svg viewBox="0 0 380 ' + totalHeight + '" shape-rendering="geometricPrecision" role="img" aria-label="T-bolt clamp drawing">' +
        '<rect x="0" y="0" width="380" height="' + totalHeight + '" fill="#FFFFFF" />' +
        topSvg +
        '<rect x="36" y="' + boxY + '" width="308" height="106" rx="10" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.4" stroke-dasharray="5 4" />' +
        '<text x="190" y="' + (boxY + 57) + '" text-anchor="middle" font-size="13.5" font-weight="600" fill="#64748B">Drawing comes next</text>' +
      '</svg>'
    );
  },

  /* Draw the T-bolt clamp screen */
  renderScreen: function (container, goBack) {
    const mod = this;

    function escAttr(s) {
      return String(s)
        .replace(/&/g, "&amp;")
        .replace(/"/g, "&quot;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
    }

    function makeOptionsHtml(items, placeholderText, includeOther) {
      const opts = placeholderText ? ['<option value="">' + escAttr(placeholderText) + '</option>'] : [];
      items.forEach(function (item) {
        if (item && typeof item === "object") {
          opts.push('<option value="' + escAttr(item.code) + '">' + escAttr(item.label) + '</option>');
        } else {
          opts.push('<option value="' + escAttr(item) + '">' + escAttr(item) + '</option>');
        }
      });
      if (includeOther) {
        opts.push('<option value="__OTHER__">Other (type it)</option>');
      }
      return opts.join("");
    }

    container.innerHTML =
      '<div class="item-header card-stagger" style="--card-index: 0;">' +
        '<button type="button" class="back-btn" id="tboltclamp-back-btn" aria-label="Back to Rules">' +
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
            '<button type="button" class="btn-secondary" id="tboltclamp-rebuild-btn">Rebuild</button>' +
            '<button type="button" class="btn-primary" id="tboltclamp-copy-btn">Copy</button>' +
          '</div>' +
        '</div>' +

        '<textarea id="tboltclamp-name-box" class="name-textarea" rows="2" aria-label="SAP Short Text" autocapitalize="characters" spellcheck="false" placeholder="PICK FIELDS BELOW TO BUILD NAME..."></textarea>' +

        '<div class="name-meta-row">' +
          '<span id="tboltclamp-char-counter" class="char-counter">0 / 40</span>' +
          '<p id="tboltclamp-missing-note" class="missing-note"></p>' +
        '</div>' +
      '</section>' +

      '<section class="card name-card card-stagger" style="--card-index: 2;">' +
        '<div class="name-card-top">' +
          '<h2 class="name-card-title">Long text</h2>' +
          '<div class="name-actions">' +
            '<button type="button" class="btn-secondary" id="tboltclamp-long-rebuild-btn">Rebuild</button>' +
            '<button type="button" class="btn-primary" id="tboltclamp-long-copy-btn">Copy</button>' +
          '</div>' +
        '</div>' +

        '<textarea id="tboltclamp-long-box" class="name-textarea long-textarea" rows="3" aria-label="Long text" placeholder="Pick fields below to build long text..."></textarea>' +
      '</section>' +

      '<section class="card name-card card-stagger" style="--card-index: 3;">' +
        '<div class="name-card-top">' +
          '<h2 class="name-card-title">Drawing</h2>' +
        '</div>' +
        '<div id="tboltclamp-drawing-frame" class="drawing-frame"></div>' +
      '</section>' +

      '<section class="card add-export-card card-stagger" style="--card-index: 4;">' +
        '<button type="button" class="btn-primary add-export-btn" id="tboltclamp-add-export-btn">Add to export list</button>' +
        '<p id="tboltclamp-export-feedback" class="add-export-feedback is-hidden" role="status" aria-live="polite"></p>' +
      '</section>' +

      '<section class="card card-stagger" style="--card-index: 5;">' +
        '<div class="fields-grid">' +
          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="tboltclamp-material">Material</label>' +
              '<span class="field-tag is-required">Required</span>' +
            '</div>' +
            '<select id="tboltclamp-material" class="field-control">' +
              makeOptionsHtml(mod.lists.material, "Select material", true) +
            '</select>' +
            '<input id="tboltclamp-material-other" type="text" class="field-control" style="display: none;" placeholder="Type material" />' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="tboltclamp-type">Type</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<select id="tboltclamp-type" class="field-control">' +
              makeOptionsHtml(mod.lists.type, "Standard", false) +
            '</select>' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="tboltclamp-unit">Unit</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<select id="tboltclamp-unit" class="field-control">' +
              makeOptionsHtml(mod.lists.unit, "", false) +
            '</select>' +
          '</div>' +

          '<div class="field-group" id="tboltclamp-size-min-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="tboltclamp-size-min">Min size</label>' +
              '<span class="field-tag is-required">Required</span>' +
            '</div>' +
            '<input id="tboltclamp-size-min" type="text" inputmode="text" class="field-control" placeholder="e.g. 35" />' +
          '</div>' +

          '<div class="field-group" id="tboltclamp-size-max-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="tboltclamp-size-max">Max size</label>' +
              '<span class="field-tag is-required">Required</span>' +
            '</div>' +
            '<input id="tboltclamp-size-max" type="text" inputmode="text" class="field-control" placeholder="e.g. 40" />' +
          '</div>' +

          '<div class="field-group" id="tboltclamp-vband-size-group" style="display: none;">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="tboltclamp-vband-size">V-band size</label>' +
              '<span class="field-tag is-required">Required</span>' +
            '</div>' +
            '<input id="tboltclamp-vband-size" type="text" inputmode="text" class="field-control" placeholder="e.g. 76" />' +
          '</div>' +
        '</div>' +
      '</section>';

    const backBtn = document.getElementById("tboltclamp-back-btn");
    const nameBox = document.getElementById("tboltclamp-name-box");
    const charCounter = document.getElementById("tboltclamp-char-counter");
    const missingNote = document.getElementById("tboltclamp-missing-note");
    const rebuildBtn = document.getElementById("tboltclamp-rebuild-btn");
    const copyBtn = document.getElementById("tboltclamp-copy-btn");
    const longBox = document.getElementById("tboltclamp-long-box");
    const longRebuildBtn = document.getElementById("tboltclamp-long-rebuild-btn");
    const longCopyBtn = document.getElementById("tboltclamp-long-copy-btn");
    const drawingFrame = document.getElementById("tboltclamp-drawing-frame");
    const addExportBtn = document.getElementById("tboltclamp-add-export-btn");
    const exportFeedback = document.getElementById("tboltclamp-export-feedback");

    const sizeMinGroup = document.getElementById("tboltclamp-size-min-group");
    const sizeMaxGroup = document.getElementById("tboltclamp-size-max-group");
    const vbandSizeGroup = document.getElementById("tboltclamp-vband-size-group");

    const inputs = {
      material: document.getElementById("tboltclamp-material"),
      materialOther: document.getElementById("tboltclamp-material-other"),
      type: document.getElementById("tboltclamp-type"),
      unit: document.getElementById("tboltclamp-unit"),
      sizeMin: document.getElementById("tboltclamp-size-min"),
      sizeMax: document.getElementById("tboltclamp-size-max"),
      vbandSize: document.getElementById("tboltclamp-vband-size")
    };

    inputs.unit.value = "MM";

    function syncConditionalControls() {
      const isVBand = String(inputs.type.value || "").trim().toUpperCase() === "V-BAND";
      inputs.materialOther.style.display = inputs.material.value === "__OTHER__" ? "" : "none";
      if (sizeMinGroup) sizeMinGroup.style.display = isVBand ? "none" : "";
      if (sizeMaxGroup) sizeMaxGroup.style.display = isVBand ? "none" : "";
      if (vbandSizeGroup) vbandSizeGroup.style.display = isVBand ? "" : "none";
    }

    function readFieldValues() {
      const isVBand = String(inputs.type.value || "").trim().toUpperCase() === "V-BAND";
      return {
        material: inputs.material.value,
        materialOther: inputs.material.value === "__OTHER__" ? inputs.materialOther.value : "",
        type: inputs.type.value,
        unit: inputs.unit.value || "MM",
        sizeMin: isVBand ? "" : inputs.sizeMin.value,
        sizeMax: isVBand ? "" : inputs.sizeMax.value,
        vbandSize: isVBand ? inputs.vbandSize.value : ""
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

      const issues = mod.getMissingRequired(readFieldValues());
      if (issues.length > 0) {
        const missingItems = issues.filter(function (msg) {
          return msg !== "Min size must be smaller than max";
        });
        const messages = [];
        if (missingItems.length > 0) messages.push("Missing: " + missingItems.join(", "));
        if (issues.indexOf("Min size must be smaller than max") !== -1) {
          messages.push("Min size must be smaller than max");
        }
        missingNote.textContent = messages.join(". ");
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
      syncConditionalControls();
      nameBox.value = mod.buildShortText(readFieldValues());
      updateStatusDisplay();
      updateDrawing();
      clearExportFeedback();
    }

    function rebuildLongFromFields() {
      syncConditionalControls();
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
      const issues = mod.getMissingRequired(values);
      const reasons = [];

      if (issues.length > 0) {
        const missingItems = issues.filter(function (msg) {
          return msg !== "Min size must be smaller than max";
        });
        if (missingItems.length > 0) {
          reasons.push("Missing required: " + missingItems.join(", "));
        }
        if (issues.indexOf("Min size must be smaller than max") !== -1) {
          reasons.push("Min size must be smaller than max");
        }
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
        fields: values,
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
