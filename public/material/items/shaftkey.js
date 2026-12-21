/* ----- SHAFT KEY MODULE ----- */
window.QS_MODULES.push({
  id: "shaftkey",
  name: "Shaft key",
  searchWords: [
    "shaft key",
    "key",
    "keyway",
    "feather key",
    "parallel key",
    "woodruff",
    "spline",
    "dowel key",
    "gib head"
  ],
  exportDefaults: {
    materialType: "ERSA",
    baseUnit: "EA",
    materialGroup: "Mechanical"
  },
  tileBg: "#E0F2FE",
  tileColor: "#0369A1",
  iconSvg:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<circle cx="8" cy="12" r="4"></circle>' +
      '<path d="M12 12h9v-3h-3v-2h-3"></path>' +
    '</svg>',

  shortTextMaxLength: 40,

  lists: {
    type: [
      "FEATHER", "PARALLEL", "SQUARE", "SUNK", "SLIDE",
      "GIB HEAD", "TAPERED", "STEP", "L", "WOODRUFF",
      "DISC", "DOWEL", "TANGENTIAL", "KENNEDY", "SADDLE", "SPLINE"
    ],
    material: [
      "MS", "CS", "SS304", "SS316", "AS", "C45", "42CRMO4"
    ],
    standard: [
      "DIN6885A", "DIN6885B"
    ],
    end: [
      "RND", "SQ", "1RND"
    ]
  },

  materialColors: {
    "MS": { c1: "#E3E8ED", c2: "#A9B4BF", c3: "#5E6B78", cs: "#3B4856" },
    "CS": { c1: "#E3E8ED", c2: "#A9B4BF", c3: "#5E6B78", cs: "#3B4856" },
    "SS304": { c1: "#FFFFFF", c2: "#D5DCE4", c3: "#7D8896", cs: "#5A6572" },
    "SS316": { c1: "#FFFFFF", c2: "#D5DCE4", c3: "#7D8896", cs: "#5A6572" },
    "AS": { c1: "#7B8794", c2: "#3B4551", c3: "#11161C", cs: "#0B0F13" },
    "C45": { c1: "#F1F5F9", c2: "#D5DCE3", c3: "#94A3B8", cs: "#64748B" },
    "42CRMO4": { c1: "#7B8794", c2: "#3B4551", c3: "#11161C", cs: "#0B0F13" }
  },

  explainer: {
    title: "How to read the Shaft key name",
    sample: { type: "FEATHER", material: "C45", s1: "16", s2: "10", s3: "50", standard: "DIN6885A", end: "RND" },
    steps: [
      {
        code: "C45",
        title: "Material: C45",
        text: "What the shaft key is made of. C45 means medium-carbon steel, widely used for machine shafts and keys.",
        pills: [["MS","mild steel"],["CS","carbon steel"],["SS304","stainless steel 304"],["SS316","stainless steel 316"],["AS","alloy steel"],["C45","C45 carbon steel"]],
        parts: ["shaftkey-all", "material"]
      },
      {
        code: "FEATHER",
        title: "Key type: FEATHER",
        text: "The style of the shaft key. FEATHER keys allow axial movement of the hub along the shaft.",
        pills: [["FEATHER","feather key"],["PARALLEL","parallel key"],["SQUARE","square key"],["WOODRUFF","Woodruff key"],["SPLINE","spline key"]],
        parts: ["type"]
      },
      {
        code: "SHAFT KEY",
        title: "The item name",
        text: "Identifies the component as a shaft key, transmitting torque between a rotating shaft and a hub.",
        pills: [["SHAFT KEY","torque transmission key"]],
        parts: ["shaftkey-all"]
      },
      {
        code: "16X10X50",
        title: "Size: 16 X 10 X 50",
        text: "Dimensions in millimeters: width 16 mm, height 10 mm, and length 50 mm.",
        pills: [["16","width (mm)"],["10","height (mm)"],["50","length (mm)"]],
        parts: ["s1", "s2", "s3"]
      },
      {
        code: "DIN6885A",
        title: "Standard: DIN6885A",
        text: "Design standard for parallel keys with rounded ends (Form A).",
        pills: [["DIN6885A","DIN 6885 Form A"],["DIN6885B","DIN 6885 Form B"]],
        parts: ["standard"]
      },
      {
        code: "RND",
        title: "End shape: RND",
        text: "Rounded ends of the key for smooth fitting into the shaft keyway.",
        pills: [["RND","rounded ends"],["SQ","square ends"],["1RND","one end rounded"]],
        parts: ["end"]
      }
    ]
  },

  endShapeTypes: ["FEATHER", "PARALLEL", "SUNK", "SLIDE"],

  getMissingRequired: function (values) {
    const clean = function (v) {
      return String(v || "").trim();
    };
    const v = values || {};
    const missing = [];
    let mat = v.material === undefined ? "C45" : clean(v.material);
    if (mat === "__OTHER__") {
      mat = clean(v.materialOther);
    }
    if (!mat) {
      missing.push("Material");
    }
    const type = clean(v.type);
    if (!type) {
      missing.push("Key type");
      return missing;
    }

    const typeRules = {
      "FEATHER": [{key:'s1', label:'Width'}, {key:'s2', label:'Height'}, {key:'s3', label:'Length'}],
      "PARALLEL": [{key:'s1', label:'Width'}, {key:'s2', label:'Height'}, {key:'s3', label:'Length'}],
      "SQUARE": [{key:'s1', label:'Width'}, {key:'s2', label:'Height'}, {key:'s3', label:'Length'}],
      "SUNK": [{key:'s1', label:'Width'}, {key:'s2', label:'Height'}, {key:'s3', label:'Length'}],
      "SLIDE": [{key:'s1', label:'Width'}, {key:'s2', label:'Height'}, {key:'s3', label:'Length'}],
      "GIB HEAD": [{key:'s1', label:'Width'}, {key:'s2', label:'Height'}, {key:'s3', label:'Length'}],
      "TAPERED": [{key:'s1', label:'Width'}, {key:'s2', label:'Height'}, {key:'s3', label:'Length'}],
      "STEP": [{key:'s1', label:'Width'}, {key:'s2', label:'Height'}, {key:'s3', label:'Length'}],
      "L": [{key:'s1', label:'Width'}, {key:'s2', label:'Height'}, {key:'s3', label:'Length'}],
      "WOODRUFF": [{key:'s1', label:'Width'}, {key:'s2', label:'Diameter'}],
      "DISC": [{key:'s1', label:'Diameter'}, {key:'s2', label:'Thickness'}],
      "DOWEL": [{key:'s1', label:'Diameter'}, {key:'s2', label:'Length'}],
      "TANGENTIAL": [{key:'s1', label:'Thickness'}, {key:'s2', label:'Width'}, {key:'s3', label:'Length'}],
      "KENNEDY": [{key:'s1', label:'Square side'}, {key:'s2', label:'Length'}],
      "SADDLE": [{key:'s1', label:'Width'}, {key:'s2', label:'Length'}, {key:'s3', label:'Shaft diameter'}],
      "SPLINE": [{key:'s1', label:'Teeth', isInt: true}, {key:'s2', label:'Outside diameter'}, {key:'s3', label:'Length'}]
    };

    const rules = typeRules[type] || [];
    rules.forEach(sz => {
      const val = clean(v[sz.key]);
      const num = parseFloat(val);
      const invalid = !val || isNaN(num) || num <= 0 || (sz.isInt && !Number.isInteger(num));
      if (invalid) {
        missing.push(sz.label);
      }
    });

    return missing;
  },

  buildShortText: function (values) {
    const clean = function (v) {
      return String(v || "").trim().replace(/\s+/g, " ").toUpperCase();
    };
    const v = values || {};
    const type = clean(v.type);
    if (!type) {
      return "SHAFT KEY ?";
    }

    let mat = v.material === undefined ? "C45" : clean(v.material);
    if (mat === "__OTHER__") {
      mat = clean(v.materialOther);
    }
    const matPart = mat || "?";

    const typeRules = {
      "FEATHER": ['s1', 's2', 's3'],
      "PARALLEL": ['s1', 's2', 's3'],
      "SQUARE": ['s1', 's2', 's3'],
      "SUNK": ['s1', 's2', 's3'],
      "SLIDE": ['s1', 's2', 's3'],
      "GIB HEAD": ['s1', 's2', 's3'],
      "TAPERED": ['s1', 's2', 's3'],
      "STEP": ['s1', 's2', 's3'],
      "L": ['s1', 's2', 's3'],
      "WOODRUFF": ['s1', 's2'],
      "DISC": ['s1', 's2'],
      "DOWEL": ['s1', 's2'],
      "TANGENTIAL": ['s1', 's2', 's3'],
      "KENNEDY": ['s1', 's2'],
      "SADDLE": ['s1', 's2', 's3'],
      "SPLINE": ['s1', 's2', 's3']
    };

    const keys = typeRules[type] || [];
    const sizes = keys.map(k => {
      const val = clean(v[k]);
      const num = parseFloat(val);
      const invalid = !val || isNaN(num) || num <= 0 || (k === 's1' && type === 'SPLINE' && !Number.isInteger(num));
      return invalid ? "?" : String(v[k]).trim();
    });

    const sizeStr = sizes.join("X");

    const stdCode = clean(v.standard);
    let stdPart = "";
    if (stdCode === "DIN6885A" || stdCode === "DIN6885B") {
      stdPart = stdCode;
    } else if (stdCode === "__OTHER__") {
      stdPart = clean(v.standardOther);
    }

    const endAllowedTypes = ["FEATHER", "PARALLEL", "SUNK", "SLIDE"];
    const ignoreEnd = (stdCode === "DIN6885A" || stdCode === "DIN6885B") || !endAllowedTypes.includes(type);
    const endCode = ignoreEnd ? "" : clean(v.end);
    let endPart = "";
    if (["RND", "SQ", "1RND"].includes(endCode)) {
      endPart = endCode;
    }

    return [matPart, "SHAFT KEY", type, sizeStr, stdPart, endPart].filter(Boolean).join(" ");
  },

  buildLongText: function (values) {
    const mod = this;
    const clean = function (v) {
      return String(v || "").trim().replace(/\s+/g, " ");
    };
    const upper = function (v) {
      return clean(v).toUpperCase();
    };
    const v = values || {};

    if (mod.getMissingRequired(v).length > 0) {
      return "";
    }

    let matKey = v.material === undefined ? "C45" : upper(v.material);
    let matWords = "";
    if (matKey === "__OTHER__") {
      matWords = clean(v.materialOther);
    } else {
      const matMeanings = {
        "MS": "mild steel",
        "CS": "carbon steel",
        "SS304": "stainless steel 304",
        "SS316": "stainless steel 316",
        "AS": "alloy steel",
        "C45": "C45 carbon steel",
        "42CRMO4": "42CrMo4 alloy steel"
      };
      matWords = matMeanings[matKey] || matKey.toLowerCase();
    }

    const typeCode = upper(v.type);
    const typeWordsMap = {
      "FEATHER": "feather",
      "PARALLEL": "parallel",
      "SQUARE": "square",
      "SUNK": "sunk",
      "SLIDE": "slide",
      "GIB HEAD": "gib head",
      "TAPERED": "tapered",
      "STEP": "step",
      "L": "L",
      "WOODRUFF": "Woodruff",
      "DISC": "disc",
      "DOWEL": "dowel",
      "TANGENTIAL": "tangential",
      "KENNEDY": "Kennedy",
      "SADDLE": "saddle",
      "SPLINE": "spline"
    };
    const typeWord = typeWordsMap[typeCode] || typeCode.toLowerCase();

    const s1 = clean(v.s1);
    const s2 = clean(v.s2);
    const s3 = clean(v.s3);

    let sizeWordsList = [];
    if (["FEATHER", "PARALLEL", "SQUARE", "SUNK", "SLIDE", "GIB HEAD", "TAPERED", "STEP", "L"].includes(typeCode)) {
      sizeWordsList = [
        "width " + s1 + " mm",
        "height " + s2 + " mm",
        "length " + s3 + " mm"
      ];
    } else if (typeCode === "WOODRUFF") {
      sizeWordsList = [
        "width " + s1 + " mm",
        "diameter " + s2 + " mm"
      ];
    } else if (typeCode === "DISC") {
      sizeWordsList = [
        "diameter " + s1 + " mm",
        "thickness " + s2 + " mm"
      ];
    } else if (typeCode === "DOWEL") {
      sizeWordsList = [
        "diameter " + s1 + " mm",
        "length " + s2 + " mm"
      ];
    } else if (typeCode === "TANGENTIAL") {
      sizeWordsList = [
        "thickness " + s1 + " mm",
        "width " + s2 + " mm",
        "length " + s3 + " mm"
      ];
    } else if (typeCode === "KENNEDY") {
      sizeWordsList = [
        "square side " + s1 + " mm",
        "length " + s2 + " mm"
      ];
    } else if (typeCode === "SADDLE") {
      sizeWordsList = [
        "width " + s1 + " mm",
        "length " + s2 + " mm",
        "for shaft diameter " + s3 + " mm"
      ];
    } else if (typeCode === "SPLINE") {
      sizeWordsList = [
        s1 + " teeth",
        "outside diameter " + s2 + " mm",
        "length " + s3 + " mm"
      ];
    }

    const stdCode = clean(v.standard);
    let stdWords = "";
    if (stdCode === "DIN6885A") {
      stdWords = "standard DIN 6885 form A";
    } else if (stdCode === "DIN6885B") {
      stdWords = "standard DIN 6885 form B";
    } else if (stdCode === "__OTHER__") {
      stdWords = "standard " + clean(v.standardOther);
    }

    const endAllowedTypes = ["FEATHER", "PARALLEL", "SUNK", "SLIDE"];
    const ignoreEnd = (stdCode === "DIN6885A" || stdCode === "DIN6885B") || !endAllowedTypes.includes(typeCode);
    const endCode = clean(v.end);
    let endWords = "";
    if (!ignoreEnd) {
      if (endCode === "RND") endWords = "rounded ends";
      else if (endCode === "SQ") endWords = "square ends";
      else if (endCode === "1RND") endWords = "one end rounded, one end square";
    }

    const lead = matWords + " shaft " + typeWord + " key, metric, " + sizeWordsList.join(", ");
    const parts = [lead];
    if (stdWords) parts.push(stdWords);
    if (endWords) parts.push(endWords);

    const sentence = parts.join(", ") + ".";
    return sentence.charAt(0).toUpperCase() + sentence.slice(1);
  },

  /* Draw the Shaft key screen */
  renderScreen: function (container, goBack) {
    const mod = this;

    function escAttr(s) {
      return String(s == null ? "" : s)
        .replace(/&/g, "&amp;")
        .replace(/"/g, "&quot;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
    }

    function makeOptionsHtml(items, placeholderText, includeOther, selectedVal) {
      const opts = placeholderText ? ['<option value="">' + escAttr(placeholderText) + '</option>'] : [];
      items.forEach(function (item) {
        const val = (item && typeof item === "object") ? item.code : item;
        const lbl = (item && typeof item === "object") ? item.label : item;
        const sel = String(val) === String(selectedVal) ? ' selected' : '';
        opts.push('<option value="' + escAttr(val) + '"' + sel + '>' + escAttr(lbl) + '</option>');
      });
      if (includeOther) {
        const sel = String(selectedVal) === "__OTHER__" ? ' selected' : '';
        opts.push('<option value="__OTHER__"' + sel + '>Other (type it)</option>');
      }
      return opts.join("");
    }

    container.innerHTML =
      '<div class="item-header card-stagger" style="--card-index: 0;">' +
        '<button type="button" class="back-btn" id="shaftkey-back-btn" aria-label="Back to Rules">' +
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
            '<button type="button" class="btn-secondary" id="shaftkey-rebuild-btn">Rebuild</button>' +
            '<button type="button" class="btn-primary" id="shaftkey-copy-btn">Copy</button>' +
          '</div>' +
        '</div>' +
        '<textarea id="shaftkey-name-box" class="name-textarea" rows="2" aria-label="SAP Short Text" autocapitalize="characters" spellcheck="false" placeholder="PICK FIELDS BELOW TO BUILD NAME..."></textarea>' +
        '<div class="name-meta-row">' +
          '<span id="shaftkey-char-counter" class="char-counter">0 / 40</span>' +
          '<p id="shaftkey-missing-note" class="missing-note"></p>' +
        '</div>' +
      '</section>' +

      '<section class="card name-card card-stagger" style="--card-index: 2;">' +
        '<div class="name-card-top">' +
          '<h2 class="name-card-title">Long text</h2>' +
          '<div class="name-actions">' +
            '<button type="button" class="btn-secondary" id="shaftkey-long-rebuild-btn">Rebuild</button>' +
            '<button type="button" class="btn-primary" id="shaftkey-long-copy-btn">Copy</button>' +
          '</div>' +
        '</div>' +
        '<textarea id="shaftkey-long-box" class="name-textarea long-textarea" rows="3" aria-label="Long text" placeholder="Pick fields below to build long text..."></textarea>' +
      '</section>' +

      '<section class="card name-card card-stagger" style="--card-index: 3;">' +
        '<div class="name-card-top">' +
          '<h2 class="name-card-title">Drawing &amp; 3D View</h2>' +
        '</div>' +
        '<div style="display: flex; gap: 1rem; flex-wrap: wrap;">' +
          '<div style="flex: 1; min-width: 260px;">' +
            '<div style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.35rem;">2D Drawing</div>' +
            '<div class="drawing-frame" id="shaftkey-drawing-frame"></div>' +
          '</div>' +
          '<div style="flex: 1; min-width: 260px; display: flex; flex-direction: column;">' +
            '<div style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.35rem;">3D Interactive View (Rotate &amp; Zoom)</div>' +
            '<div style="position: relative; flex: 1; min-height: 240px; background: #0b1311; border-radius: 8px; overflow: hidden; border: 1px solid var(--card-border);">' +
              '<div id="shaftkey-3d-canvas-container" style="width: 100%; height: 100%; min-height: 240px;"></div>' +
              '<div id="shaftkey-3d-error" style="position: absolute; inset: 0; padding: 1rem; color: #f87171; font-size: 0.85rem; background: rgba(15,23,42,0.95); display: none; z-index: 10; overflow: auto;"></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>' +

      '<section class="card add-export-card card-stagger" style="--card-index: 4;">' +
        '<button type="button" class="btn-primary add-export-btn" id="shaftkey-add-export-btn">Add to export list</button>' +
        '<p id="shaftkey-export-feedback" class="add-export-feedback is-hidden" role="status" aria-live="polite"></p>' +
      '</section>' +

      '<section class="card card-stagger" style="--card-index: 5;">' +
        '<div class="fields-grid" id="shaftkey-fields-grid"></div>' +
      '</section>';

    const backBtn = document.getElementById("shaftkey-back-btn");
    const nameBox = document.getElementById("shaftkey-name-box");
    const charCounter = document.getElementById("shaftkey-char-counter");
    const missingNote = document.getElementById("shaftkey-missing-note");
    const rebuildBtn = document.getElementById("shaftkey-rebuild-btn");
    const copyBtn = document.getElementById("shaftkey-copy-btn");
    const longBox = document.getElementById("shaftkey-long-box");
    const longRebuildBtn = document.getElementById("shaftkey-long-rebuild-btn");
    const longCopyBtn = document.getElementById("shaftkey-long-copy-btn");
    const addExportBtn = document.getElementById("shaftkey-add-export-btn");
    const exportFeedback = document.getElementById("shaftkey-export-feedback");
    const fieldsGrid = document.getElementById("shaftkey-fields-grid");
    const drawingFrame = document.getElementById("shaftkey-drawing-frame");

    let values = {
      type: "",
      material: "",
      materialOther: "",
      standard: "",
      standardOther: "",
      end: "",
      s1: "",
      s2: "",
      s3: ""
    };

    function updateDrawing() {
      if (drawingFrame && typeof mod.buildDrawingSvg === "function") {
        drawingFrame.innerHTML = mod.buildDrawingSvg(values, nameBox.value);
      }
    }

    function renderFields() {
      const type = values.type;
      const std = values.standard;
      const showEnd = mod.endShapeTypes.includes(type) && std !== "DIN6885A" && std !== "DIN6885B";
      if (!showEnd) {
        values.end = "";
      }

      let sizeHtml = "";
      if (!type) {
        sizeHtml = '<p class="placeholder-text" style="grid-column: 1 / -1; font-size:13px; color:var(--text-muted); margin:0;">Pick a key type first</p>';
      } else {
        const sizeDefsMap = {
          "FEATHER": [{k:'s1', l:'Width'}, {k:'s2', l:'Height'}, {k:'s3', l:'Length'}],
          "PARALLEL": [{k:'s1', l:'Width'}, {k:'s2', l:'Height'}, {k:'s3', l:'Length'}],
          "SQUARE": [{k:'s1', l:'Width'}, {k:'s2', l:'Height'}, {k:'s3', l:'Length'}],
          "SUNK": [{k:'s1', l:'Width'}, {k:'s2', l:'Height'}, {k:'s3', l:'Length'}],
          "SLIDE": [{k:'s1', l:'Width'}, {k:'s2', l:'Height'}, {k:'s3', l:'Length'}],
          "GIB HEAD": [{k:'s1', l:'Width'}, {k:'s2', l:'Height'}, {k:'s3', l:'Length'}],
          "TAPERED": [{k:'s1', l:'Width'}, {k:'s2', l:'Height'}, {k:'s3', l:'Length'}],
          "STEP": [{k:'s1', l:'Width'}, {k:'s2', l:'Height'}, {k:'s3', l:'Length'}],
          "L": [{k:'s1', l:'Width'}, {k:'s2', l:'Height'}, {k:'s3', l:'Length'}],
          "WOODRUFF": [{k:'s1', l:'Width'}, {k:'s2', l:'Diameter'}],
          "DISC": [{k:'s1', l:'Diameter'}, {k:'s2', l:'Thickness'}],
          "DOWEL": [{k:'s1', l:'Diameter'}, {k:'s2', l:'Length'}],
          "TANGENTIAL": [{k:'s1', l:'Thickness'}, {k:'s2', l:'Width'}, {k:'s3', l:'Length'}],
          "KENNEDY": [{k:'s1', l:'Square side'}, {k:'s2', l:'Length'}],
          "SADDLE": [{k:'s1', l:'Width'}, {k:'s2', l:'Length'}, {k:'s3', l:'Shaft diameter'}],
          "SPLINE": [{k:'s1', l:'Teeth', isInt: true}, {k:'s2', l:'Outside diameter'}, {k:'s3', l:'Length'}]
        };
        const defs = sizeDefsMap[type] || [];
        sizeHtml = defs.map(function(d) {
          let hintHtml = "";
          if (d.k === 's2' && (type === 'TAPERED' || type === 'GIB HEAD')) {
            hintHtml = '<span style="display:block; font-size:11px; color:var(--text-muted); font-weight:normal;">measure at the thick end</span>';
          } else if (d.k === 's3' && type === 'GIB HEAD') {
            hintHtml = '<span style="display:block; font-size:11px; color:var(--text-muted); font-weight:normal;">body only, without the head</span>';
          }
          const stepAttr = d.isInt ? ' step="1"' : ' step="any"';
          const val = values[d.k] != null ? String(values[d.k]) : "";
          return (
            '<div class="field-group">' +
              '<div class="field-label-row">' +
                '<label class="field-label" for="shaftkey-' + d.k + '">' + escAttr(d.l) + '</label>' +
                '<span class="field-tag is-required">Required</span>' +
              '</div>' +
              hintHtml +
              '<input id="shaftkey-' + d.k + '" type="number" inputmode="decimal"' + stepAttr + ' class="field-control" value="' + escAttr(val) + '" placeholder="e.g. 10" />' +
            '</div>'
          );
        }).join("");
      }

      fieldsGrid.innerHTML =
        '<div class="field-group">' +
          '<div class="field-label-row">' +
            '<label class="field-label" for="shaftkey-type">Key type</label>' +
            '<span class="field-tag is-required">Required</span>' +
          '</div>' +
          '<select id="shaftkey-type" class="field-control">' +
            makeOptionsHtml(mod.lists.type, "Select type", false, values.type) +
          '</select>' +
        '</div>' +

        '<div class="field-group">' +
          '<div class="field-label-row">' +
            '<label class="field-label" for="shaftkey-material">Material</label>' +
            '<span class="field-tag is-required">Required</span>' +
          '</div>' +
          '<select id="shaftkey-material" class="field-control">' +
            makeOptionsHtml(mod.lists.material, "Select material", true, values.material) +
          '</select>' +
          '<input id="shaftkey-material-other" type="text" class="field-control" style="margin-top:6px;' + (values.material === "__OTHER__" ? "" : "display:none;") + '" value="' + escAttr(values.materialOther) + '" placeholder="Type material" />' +
        '</div>' +

        '<p class="fields-subsection-title">SIZE (MM)</p>' +
        sizeHtml +

        '<p class="fields-subsection-title">STANDARDS & ENDS</p>' +
        '<div class="field-group">' +
          '<div class="field-label-row">' +
            '<label class="field-label" for="shaftkey-standard">Standard</label>' +
            '<span class="field-tag is-optional">Optional</span>' +
          '</div>' +
          '<select id="shaftkey-standard" class="field-control">' +
            makeOptionsHtml(mod.lists.standard, "Select standard", true, values.standard) +
          '</select>' +
          '<input id="shaftkey-standard-other" type="text" class="field-control" style="margin-top:6px;' + (values.standard === "__OTHER__" ? "" : "display:none;") + '" value="' + escAttr(values.standardOther) + '" placeholder="Type standard" />' +
        '</div>' +

        (showEnd
          ? '<div class="field-group">' +
              '<div class="field-label-row">' +
                '<label class="field-label" for="shaftkey-end">End shape</label>' +
                '<span class="field-tag is-optional">Optional</span>' +
              '</div>' +
              '<select id="shaftkey-end" class="field-control">' +
                makeOptionsHtml(mod.lists.end, "Select end shape", false, values.end) +
              '</select>' +
            '</div>'
          : '');

      bindFieldEvents();
    }

    function readFieldValues() {
      const typeEl = document.getElementById("shaftkey-type");
      const matEl = document.getElementById("shaftkey-material");
      const matOEl = document.getElementById("shaftkey-material-other");
      const stdEl = document.getElementById("shaftkey-standard");
      const stdOEl = document.getElementById("shaftkey-standard-other");
      const endEl = document.getElementById("shaftkey-end");
      const s1El = document.getElementById("shaftkey-s1");
      const s2El = document.getElementById("shaftkey-s2");
      const s3El = document.getElementById("shaftkey-s3");

      return {
        type: typeEl ? typeEl.value : values.type,
        material: matEl ? matEl.value : values.material,
        materialOther: matOEl ? matOEl.value : values.materialOther,
        standard: stdEl ? stdEl.value : values.standard,
        standardOther: stdOEl ? stdOEl.value : values.standardOther,
        end: endEl ? endEl.value : values.end,
        s1: s1El ? s1El.value : values.s1,
        s2: s2El ? s2El.value : values.s2,
        s3: s3El ? s3El.value : values.s3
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
      if (drawingFrame && typeof mod.buildDrawingSvg === "function") {
        drawingFrame.innerHTML = mod.buildDrawingSvg(readFieldValues(), nameBox.value);
      }
      const canvasContainer = document.getElementById("shaftkey-3d-canvas-container");
      const errorEl = document.getElementById("shaftkey-3d-error");
      if (canvasContainer && typeof window.renderSculta3D === "function") {
        window.renderSculta3D(mod.id, readFieldValues(), canvasContainer, errorEl);
      }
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

    function bindFieldEvents() {
      const typeEl = document.getElementById("shaftkey-type");
      const matEl = document.getElementById("shaftkey-material");
      const stdEl = document.getElementById("shaftkey-standard");

      if (typeEl) {
        typeEl.addEventListener("change", function () {
          const oldType = values.type;
          const currentVals = readFieldValues();
          values = currentVals;
          if (values.type !== oldType) {
            values.s1 = "";
            values.s2 = "";
            values.s3 = "";
            renderFields();
          }
          rebuildAllFromFields();
        });
      }

      if (matEl) {
        matEl.addEventListener("change", function () {
          values = readFieldValues();
          const otherIn = document.getElementById("shaftkey-material-other");
          if (otherIn) otherIn.style.display = matEl.value === "__OTHER__" ? "" : "none";
          rebuildAllFromFields();
        });
      }

      if (stdEl) {
        stdEl.addEventListener("change", function () {
          const oldStd = values.standard;
          values = readFieldValues();
          const otherIn = document.getElementById("shaftkey-standard-other");
          if (otherIn) otherIn.style.display = stdEl.value === "__OTHER__" ? "" : "none";
          if (values.standard !== oldStd) {
            renderFields();
          }
          rebuildAllFromFields();
        });
      }

      ["shaftkey-material-other", "shaftkey-standard-other", "shaftkey-end", "shaftkey-s1", "shaftkey-s2", "shaftkey-s3"].forEach(function(id) {
        const el = document.getElementById(id);
        if (el) {
          el.addEventListener("input", function() {
            values = readFieldValues();
            rebuildAllFromFields();
          });
          el.addEventListener("change", function() {
            values = readFieldValues();
            rebuildAllFromFields();
          });
        }
      });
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

    rebuildBtn.addEventListener("click", rebuildShortFromFields);
    copyBtn.addEventListener("click", function () {
      copyTextarea(nameBox, copyBtn);
    });

    longRebuildBtn.addEventListener("click", rebuildLongFromFields);
    longCopyBtn.addEventListener("click", function () {
      copyTextarea(longBox, longCopyBtn);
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

    addExportBtn.addEventListener("click", function () {
      const currentValues = readFieldValues();
      const shortName = String(nameBox.value || "").trim();
      const longText = String(longBox.value || "").trim();
      const missing = mod.getMissingRequired(currentValues);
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
        fields: Object.assign({}, currentValues),
        sapDefaults: {
          materialType: mod.exportDefaults.materialType,
          baseUnit: mod.exportDefaults.baseUnit,
          materialGroup: mod.exportDefaults.materialGroup
        }
      });

      showExportFeedback("Added. " + newCount + (newCount === 1 ? " item" : " items") + " in the list", false);
    });

    backBtn.addEventListener("click", goBack);

    renderFields();
    rebuildAllFromFields();
  },

  /* Build clean Shaft key SVG drawing */
  buildDrawingSvg: function (values, shortNameText) {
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

    const v = values || {};
    let mat = v.material === undefined ? "C45" : upper(v.material);
    if (mat === "__OTHER__") mat = upper(v.materialOther);
    const type = upper(v.type);
    const end = upper(v.end);
    const s1 = clean(v.s1);
    const s2 = clean(v.s2);
    const s3 = clean(v.s3);

    const defaultPal = { c1: "#F1F5F9", c2: "#D5DCE3", c3: "#94A3B8", cs: "#64748B" };
    const pal = (mod.materialColors && mod.materialColors[mat]) ? mod.materialColors[mat] : defaultPal;
    const c1 = pal.c1;
    const c2 = pal.c2;
    const c3 = pal.c3;
    const cs = pal.cs;

    mod._svgUid = (mod._svgUid || 0) + 1;
    const uid = "sk-g" + mod._svgUid + "-" + Math.random().toString(36).slice(2, 6);
    const gradId = uid + "-grad";

    const defsSvg =
      "<defs>" +
        '<linearGradient id="' + gradId + '" x1="0%" y1="0%" x2="100%" y2="100%">' +
          '<stop offset="0%" stop-color="' + c1 + '" />' +
          '<stop offset="50%" stop-color="' + c2 + '" />' +
          '<stop offset="100%" stop-color="' + c3 + '" />' +
        "</linearGradient>" +
      "</defs>";

    const topText = clean(shortNameText);
    const topLines = topText ? wrapLines(topText, 38) : ["SHAFT KEY ?"];
    const topIsPlaceholder = !topText;
    const topShift = Math.max(0, topLines.length - 1) * 15;

    const topSvg = topLines.map(function (line, i) {
      const y = 20 + i * 15;
      const color = topIsPlaceholder ? "#94A3B8" : "#10302A";
      return (
        '<text x="190" y="' + y + '" text-anchor="middle" font-size="13" font-weight="700" fill="' + color + '">' +
          esc(line) +
        "</text>"
      );
    }).join("");

    const supportedTypes = ["FEATHER", "PARALLEL", "SQUARE", "SUNK", "SLIDE", "GIB HEAD", "TAPERED", "STEP", "L", "WOODRUFF", "DISC", "DOWEL", "TANGENTIAL", "KENNEDY", "SADDLE", "SPLINE"];

    if (!type || !supportedTypes.includes(type)) {
      const fallbackMsg = !type ? "PICK A KEY TYPE" : "UNKNOWN KEY TYPE";
      const totalH = 240 + topShift;
      return (
        '<svg viewBox="0 0 380 ' + totalH + '" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">' +
          defsSvg +
          topSvg +
          '<rect x="40" y="' + (50 + topShift) + '" width="300" height="140" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5" />' +
          '<text x="190" y="' + (125 + topShift) + '" text-anchor="middle" font-size="14" font-weight="700" fill="#64748B">' + esc(fallbackMsg) + '</text>' +
        '</svg>'
      );
    }

    const s1Text = s1 ? s1 : "?";
    const s2Text = s2 ? s2 : "?";
    const s3Text = s3 ? s3 : "?";

    const cx = 190;
    const cy = Math.round(135 + topShift * 0.5);
    const blockW = 160;
    const blockH = 44;

    let shapeSvg = "";

    // 1. FEATHER & PARALLEL
    if (type === "FEATHER" || type === "PARALLEL") {
      let pathD = "";
      const xL = cx - blockW/2;
      const xR = cx + blockW/2;
      const yT = cy - blockH/2;
      const yB = cy + blockH/2;
      const r = blockH / 2;
      const sqRadius = 3;

      if (end === "RND") {
        pathD = "M " + (xL + r) + " " + yT +
                " H " + (xR - r) +
                " A " + r + " " + r + " 0 0 1 " + xR + " " + cy +
                " A " + r + " " + r + " 0 0 1 " + (xR - r) + " " + yB +
                " H " + (xL + r) +
                " A " + r + " " + r + " 0 0 1 " + xL + " " + cy +
                " A " + r + " " + r + " 0 0 1 " + (xL + r) + " " + yT + " Z";
      } else if (end === "1RND") {
        pathD = "M " + (xL + r) + " " + yT +
                " H " + (xR - sqRadius) +
                " Q " + xR + " " + yT + " " + xR + " " + (yT + sqRadius) +
                " V " + (yB - sqRadius) +
                " Q " + xR + " " + yB + " " + (xR - sqRadius) + " " + yB +
                " H " + (xL + r) +
                " A " + r + " " + r + " 0 0 1 " + xL + " " + cy +
                " A " + r + " " + r + " 0 0 1 " + (xL + r) + " " + yT + " Z";
      } else {
        pathD = "M " + (xL + sqRadius) + " " + yT +
                " H " + (xR - sqRadius) +
                " Q " + xR + " " + yT + " " + xR + " " + (yT + sqRadius) +
                " V " + (yB - sqRadius) +
                " Q " + xR + " " + yB + " " + (xR - sqRadius) + " " + yB +
                " H " + (xL + sqRadius) +
                " Q " + xL + " " + yB + " " + xL + " " + (yB - sqRadius) +
                " V " + (yT + sqRadius) +
                " Q " + xL + " " + yT + " " + (xL + sqRadius) + " " + yT + " Z";
      }
      shapeSvg = '<path d="' + pathD + '" fill="url(#' + gradId + ')" stroke="' + cs + '" stroke-width="1.5" stroke-linejoin="round" />';
    }
    // 2. SQUARE
    else if (type === "SQUARE") {
      const sqSize = 50;
      shapeSvg = '<rect x="' + (cx - sqSize/2) + '" y="' + (cy - sqSize/2) + '" width="' + sqSize + '" height="' + sqSize + '" rx="4" fill="url(#' + gradId + ')" stroke="' + cs + '" stroke-width="1.5" />';
    }
    // 3. SUNK
    else if (type === "SUNK") {
      const r = blockH / 2;
      const pathD = "M " + (cx - blockW/2 + r) + " " + (cy - r) +
                    " H " + (cx + blockW/2 - r) +
                    " A " + r + " " + r + " 0 0 1 " + (cx + blockW/2) + " " + cy +
                    " A " + r + " " + r + " 0 0 1 " + (cx + blockW/2 - r) + " " + (cy + r) +
                    " H " + (cx - blockW/2 + r) +
                    " A " + r + " " + r + " 0 0 1 " + (cx - blockW/2) + " " + cy +
                    " A " + r + " " + r + " 0 0 1 " + (cx - blockW/2 + r) + " " + (cy - r) + " Z";
      shapeSvg = '<path d="' + pathD + '" fill="url(#' + gradId + ')" stroke="' + cs + '" stroke-width="1.5" stroke-linejoin="round" />' +
                 '<circle cx="' + (cx - 30) + '" cy="' + cy + '" r="3" fill="' + cs + '" />' +
                 '<circle cx="' + (cx + 30) + '" cy="' + cy + '" r="3" fill="' + cs + '" />';
    }
    // 4. SLIDE
    else if (type === "SLIDE") {
      const r = blockH / 2;
      const pathD = "M " + (cx - blockW/2 + r) + " " + (cy - r) +
                    " H " + (cx + blockW/2 - r) +
                    " A " + r + " " + r + " 0 0 1 " + (cx + blockW/2) + " " + cy +
                    " A " + r + " " + r + " 0 0 1 " + (cx + blockW/2 - r) + " " + (cy + r) +
                    " H " + (cx - blockW/2 + r) +
                    " A " + r + " " + r + " 0 0 1 " + (cx - blockW/2) + " " + cy +
                    " A " + r + " " + r + " 0 0 1 " + (cx - blockW/2 + r) + " " + (cy - r) + " Z";
      shapeSvg = '<path d="' + pathD + '" fill="url(#' + gradId + ')" stroke="' + cs + '" stroke-width="1.5" stroke-linejoin="round" />' +
                 '<line x1="' + (cx - blockW/2 + 15) + '" y1="' + cy + '" x2="' + (cx + blockW/2 - 25) + '" y2="' + cy + '" stroke="' + cs + '" stroke-width="1.5" stroke-dasharray="4 2" />' +
                 '<rect x="' + (cx + blockW/2 - 22) + '" y="' + (cy - r - 6) + '" width="12" height="12" fill="url(#' + gradId + ')" stroke="' + cs + '" stroke-width="1.5" />';
    }
    // 5. GIB HEAD
    else if (type === "GIB HEAD") {
      const r = blockH / 2;
      const pathD = "M " + (cx - blockW/2 + r) + " " + (cy - r) +
                    " H " + (cx + blockW/2 - r) +
                    " A " + r + " " + r + " 0 0 1 " + (cx + blockW/2) + " " + cy +
                    " A " + r + " " + r + " 0 0 1 " + (cx + blockW/2 - r) + " " + (cy + r) +
                    " H " + (cx - blockW/2 + r) +
                    " A " + r + " " + r + " 0 0 1 " + (cx - blockW/2) + " " + cy +
                    " A " + r + " " + r + " 0 0 1 " + (cx - blockW/2 + r) + " " + (cy - r) + " Z";
      shapeSvg = '<path d="' + pathD + '" fill="url(#' + gradId + ')" stroke="' + cs + '" stroke-width="1.5" stroke-linejoin="round" />' +
                 '<path d="M ' + (cx - blockW/2) + ' ' + (cy - r - 10) + ' L ' + (cx - blockW/2 + 12) + ' ' + (cy - r) + ' V ' + (cy + r) + ' L ' + (cx - blockW/2) + ' ' + (cy + r + 6) + ' Z" fill="url(#' + gradId + ')" stroke="' + cs + '" stroke-width="1.5" stroke-linejoin="round" />';
    }
    // 6. TAPERED
    else if (type === "TAPERED") {
      const pathD = "M " + (cx - blockW/2) + " " + (cy - blockH/2 - 6) +
                    " L " + (cx + blockW/2) + " " + (cy - blockH/2 + 6) +
                    " L " + (cx + blockW/2) + " " + (cy + blockH/2) +
                    " L " + (cx - blockW/2) + " " + (cy + blockH/2) + " Z";
      shapeSvg = '<path d="' + pathD + '" fill="url(#' + gradId + ')" stroke="' + cs + '" stroke-width="1.5" stroke-linejoin="round" />';
    }
    // 7. STEP
    else if (type === "STEP") {
      const pathD = "M " + (cx - blockW/2) + " " + (cy - blockH/2) +
                    " H " + (cx + blockW/2) +
                    " V " + (cy + blockH/2) +
                    " H " + (cx) +
                    " V " + (cy) +
                    " H " + (cx - blockW/2) + " Z";
      shapeSvg = '<path d="' + pathD + '" fill="url(#' + gradId + ')" stroke="' + cs + '" stroke-width="1.5" stroke-linejoin="round" />';
    }
    // 8. L
    else if (type === "L") {
      const pathD = "M " + (cx - blockW/2) + " " + (cy - blockH) +
                    " H " + (cx - blockW/2 + 25) +
                    " V " + (cy + blockH/2 - 25) +
                    " H " + (cx + blockW/2) +
                    " V " + (cy + blockH/2) +
                    " H " + (cx - blockW/2) + " Z";
      shapeSvg = '<path d="' + pathD + '" fill="url(#' + gradId + ')" stroke="' + cs + '" stroke-width="1.5" stroke-linejoin="round" />';
    }
    // 9. WOODRUFF (half-moon key)
    else if (type === "WOODRUFF") {
      const wR = 50;
      const pathD = "M " + (cx - wR) + " " + cy + " A " + wR + " " + wR + " 0 0 1 " + (cx + wR) + " " + cy + " Z";
      shapeSvg = '<path d="' + pathD + '" fill="url(#' + gradId + ')" stroke="' + cs + '" stroke-width="1.5" stroke-linejoin="round" />';
    }
    // 10. DISC (half-disc head with stem)
    else if (type === "DISC") {
      const dR = 40;
      const pathD = "M " + (cx - dR) + " " + cy + " A " + dR + " " + dR + " 0 0 1 " + (cx + dR) + " " + cy + " H " + (cx + 12) + " V " + (cy + 25) + " H " + (cx - 12) + " V " + cy + " Z";
      shapeSvg = '<path d="' + pathD + '" fill="url(#' + gradId + ')" stroke="' + cs + '" stroke-width="1.5" stroke-linejoin="round" />';
    }
    // 11. DOWEL (round cylinder with slightly rounded end)
    else if (type === "DOWEL") {
      const pathD = "M " + (cx - blockW/2 + 10) + " " + (cy - blockH/2) +
                    " H " + (cx + blockW/2 - 15) +
                    " Q " + (cx + blockW/2) + " " + (cy - blockH/2) + " " + (cx + blockW/2) + " " + cy +
                    " Q " + (cx + blockW/2) + " " + (cy + blockH/2) + " " + (cx + blockW/2 - 15) + " " + (cy + blockH/2) +
                    " H " + (cx - blockW/2 + 10) + " Z";
      shapeSvg = '<path d="' + pathD + '" fill="url(#' + gradId + ')" stroke="' + cs + '" stroke-width="1.5" stroke-linejoin="round" />';
    }
    // 12. TANGENTIAL (two long wedge pieces side by side)
    else if (type === "TANGENTIAL") {
      shapeSvg = '<path d="M ' + (cx - blockW/2) + ' ' + (cy - blockH/2 - 4) + ' L ' + (cx + blockW/2) + ' ' + (cy - blockH/2 + 4) + ' V ' + cy + ' H ' + (cx - blockW/2) + ' Z" fill="url(#' + gradId + ')" stroke="' + cs + '" stroke-width="1.2" stroke-linejoin="round" />' +
                 '<path d="M ' + (cx - blockW/2) + ' ' + cy + ' H ' + (cx + blockW/2) + ' V ' + (cy + blockH/2 + 4) + ' L ' + (cx - blockW/2) + ' ' + (cy + blockH/2 - 4) + ' Z" fill="url(#' + gradId + ')" stroke="' + cs + '" stroke-width="1.2" stroke-linejoin="round" />';
    }
    // 13. KENNEDY (ring with two square keys across it)
    else if (type === "KENNEDY") {
      shapeSvg = '<circle cx="' + cx + '" cy="' + cy + '" r="38" fill="none" stroke="' + cs + '" stroke-width="3" />' +
                 '<rect x="' + (cx - 24) + '" y="' + (cy - 12) + '" width="48" height="24" rx="2" fill="url(#' + gradId + ')" stroke="' + cs + '" stroke-width="1.5" />';
    }
    // 14. SADDLE (curved saddle shape hugging a shaft)
    else if (type === "SADDLE") {
      shapeSvg = '<path d="M ' + (cx - blockW/2) + ' ' + (cy - blockH/2) + ' Q ' + cx + ' ' + (cy + blockH/2 + 15) + ' ' + (cx + blockW/2) + ' ' + (cy - blockH/2) + ' V ' + (cy - blockH/2 + 12) + ' Q ' + cx + ' ' + (cy + blockH/2 + 25) + ' ' + (cx - blockW/2) + ' ' + (cy - blockH/2 + 12) + ' Z" fill="url(#' + gradId + ')" stroke="' + cs + '" stroke-width="1.5" stroke-linejoin="round" />';
    }
    // 15. SPLINE (cylinder with teeth along length)
    else if (type === "SPLINE") {
      let teethSvg = '';
      const toothCount = 8;
      const stepX = blockW / toothCount;
      for (let i = 0; i < toothCount; i++) {
        const tx = cx - blockW/2 + i * stepX + stepX/2;
        teethSvg += '<line x1="' + tx + '" y1="' + (cy - blockH/2) + '" x2="' + tx + '" y2="' + (cy + blockH/2) + '" stroke="' + cs + '" stroke-width="1.5" />';
      }
      shapeSvg = '<rect x="' + (cx - blockW/2) + '" y="' + (cy - blockH/2) + '" width="' + blockW + '" height="' + blockH + '" rx="4" fill="url(#' + gradId + ')" stroke="' + cs + '" stroke-width="1.5" />' + teethSvg;
    }

    const shadowSvg =
      '<rect x="' + (cx - blockW/2 + 4) + '" y="' + (cy + blockH/2 + 4) + '" width="' + blockW + '" height="10" rx="5" fill="#0F172A" opacity="0.1" />';

    let label1 = "", label2 = "", label3 = "";
    if (type === "WOODRUFF") {
      label1 = "W " + s1Text;
      label2 = "D " + s2Text;
    } else if (type === "DISC") {
      label1 = "D " + s1Text;
      label2 = "T " + s2Text;
    } else if (type === "DOWEL") {
      label1 = "D " + s1Text;
      label2 = "L " + s2Text;
    } else if (type === "TANGENTIAL") {
      label1 = "T " + s1Text;
      label2 = "W " + s2Text;
      label3 = "L " + s3Text;
    } else if (type === "KENNEDY") {
      label1 = "S " + s1Text;
      label2 = "L " + s2Text;
    } else if (type === "SADDLE") {
      label1 = "W " + s1Text;
      label2 = "L " + s2Text;
      label3 = "shaft D " + s3Text;
    } else if (type === "SPLINE") {
      label1 = s1Text + " teeth";
      label2 = "OD " + s2Text;
      label3 = "L " + s3Text;
    } else {
      label1 = "W " + s1Text;
      label2 = "H " + s2Text + ((type === "TAPERED" || type === "GIB HEAD") ? " (thick end)" : "");
      label3 = "L " + s3Text;
    }

    let topLabelY = cy - blockH/2 - 16;
    if (type === "WOODRUFF") {
      topLabelY = cy - 65;
    } else if (type === "DISC") {
      topLabelY = cy - 55;
    } else if (type === "KENNEDY") {
      topLabelY = cy - 53;
    }

    let dimSvg = '<text x="' + cx + '" y="' + topLabelY + '" text-anchor="middle" font-size="12" font-weight="700" fill="#0D3A2F">' + esc(label1) + '</text>';
    if (label2) {
      dimSvg += '<text x="' + (cx + blockW/2 + 16) + '" y="' + (cy + 4) + '" text-anchor="start" font-size="12" font-weight="700" fill="#0D3A2F">' + esc(label2) + '</text>';
    }
    if (label3) {
      dimSvg += '<text x="' + cx + '" y="' + (cy + blockH/2 + 28) + '" text-anchor="middle" font-size="12" font-weight="700" fill="#0D3A2F">' + esc(label3) + '</text>';
    }

    const totalHeight = 250 + topShift;

    return (
      '<svg viewBox="0 0 380 ' + totalHeight + '" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">' +
        defsSvg +
        '<rect x="0" y="0" width="380" height="' + totalHeight + '" fill="#FFFFFF" />' +
        topSvg +
        shadowSvg +
        '<g class="bolt-shape-animate">' +
          shapeSvg +
        '</g>' +
        dimSvg +
      '</svg>'
    );
  }
});
