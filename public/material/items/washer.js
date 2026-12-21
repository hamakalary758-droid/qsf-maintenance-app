/* ----- WASHER MODULE ----- */
window.QS_MODULES.push({
  id: "washer",
  name: "Washer",
  searchWords: [
    "WASHER",
    "PLAIN WASHER",
    "SPRING WASHER",
    "THRUST WASHER",
    "FLAT WASHER",
    "LOCK WASHER",
    "DISC SPRING WASHER"
  ],
  notAScrewWords: [
    "NUT",
    "BOLT",
    "BOLT WITH WASHER",
    "NUT AND BOLT"
  ],
  tileBg: "#CFF4E6",
  tileColor: "#0C392E",
  iconSvg:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<circle cx="12" cy="12" r="8.5"></circle>' +
      '<circle cx="12" cy="12" r="3.5"></circle>' +
    '</svg>',

  /* SAP export defaults for Washer */
  exportDefaults: {
    materialType: "ERSA",
    baseUnit: "EA",
    materialGroup: "Mechanical"
  },

  /* Easy-to-edit Washer dropdown lists */
  lists: {
    material: [
      "MS", "SS", "GI", "HT", "COPPER", "BRASS",
      "ALUMINUM", "RUBBER", "FIBER", "NYLON", "PLASTIC"
    ],
    type: [
      "PLAIN",
      "SPRING",
      "EXTERNAL TOOTH",
      "INTERNAL TOOTH",
      "SQUARE",
      "RECTANGULAR",
      "FENDER",
      "COUNTERSUNK",
      "CONICAL",
      "WAVE",
      "DISC SPRING",
      "TAB",
      "KEYED",
      "LOCK",
      "RETAINING",
      "SEALING",
      "SHOULDER",
      "THRUST",
      "SPHERICAL",
      "OFFSET",
      "SLOTTED",
      "C-WASHER",
      "FINGER SPRING",
      "TAP LOCK"
    ],
    size: [
      "M6", "M8", "M10", "M12", "M14", "M16", "M18",
      "M20", "M22", "M24", "M27", "M30", "M33", "M36"
    ],
    grade: ["G8.8", "G10.9", "G12.9", "A2-70"]
  },

  /* Easy-to-edit material colors for the drawing */
  materialColors: {
    "MS": { c1: "#E3E8ED", c2: "#A9B4BF", c3: "#5E6B78", cs: "#3B4856" },
    "SS": { c1: "#FFFFFF", c2: "#D5DCE4", c3: "#7D8896", cs: "#5A6572" },
    "GI": { c1: "#F6E7A6", c2: "#D8B94E", c3: "#8C7420", cs: "#6B5A18" },
    "HT": { c1: "#7B8794", c2: "#3B4551", c3: "#11161C", cs: "#0B0F13" },
    "COPPER": { c1: "#F2B58A", c2: "#E08A54", c3: "#A8501F", cs: "#6E3213" },
    "BRASS": { c1: "#FDE68A", c2: "#EAB308", c3: "#A16207", cs: "#713F12" },
    "ALUMINUM": { c1: "#F8FAFC", c2: "#CBD5E1", c3: "#94A3B8", cs: "#475569" },
    "RUBBER": { c1: "#475569", c2: "#334155", c3: "#1E293B", cs: "#0F172A" },
    "FIBER": { c1: "#FCA5A5", c2: "#DC2626", c3: "#991B1B", cs: "#7F1D1D" },
    "NYLON": { c1: "#FFFFFF", c2: "#E2E8F0", c3: "#CBD5E1", cs: "#64748B" },
    "PLASTIC": { c1: "#E0F2FE", c2: "#BAE6FD", c3: "#7DD3FC", cs: "#0284C7" }
  },

  /* Easy-to-edit plain-word meanings for Long text */
  meanings: {
    material: {
      "MS": "mild steel",
      "SS": "stainless steel",
      "GI": "galvanized iron",
      "HT": "high tensile steel",
      "COPPER": "copper",
      "BRASS": "brass",
      "ALUMINUM": "aluminum",
      "RUBBER": "rubber",
      "FIBER": "fiber",
      "NYLON": "nylon",
      "PLASTIC": "plastic"
    },
    type: {
      "PLAIN": "plain flat washer",
      "SPRING": "split spring lock washer",
      "EXTERNAL TOOTH": "external tooth lock washer",
      "INTERNAL TOOTH": "internal tooth lock washer",
      "SQUARE": "square washer",
      "RECTANGULAR": "rectangular washer",
      "FENDER": "fender washer",
      "COUNTERSUNK": "countersunk washer",
      "CONICAL": "conical washer",
      "WAVE": "wave spring washer",
      "DISC SPRING": "disc spring washer",
      "TAB": "tab lock washer",
      "KEYED": "keyed washer",
      "LOCK": "lock washer",
      "RETAINING": "retaining washer",
      "SEALING": "sealing washer",
      "SHOULDER": "shoulder washer",
      "THRUST": "thrust washer",
      "SPHERICAL": "spherical washer",
      "OFFSET": "offset washer",
      "SLOTTED": "slotted washer",
      "C-WASHER": "C-shaped slotted washer",
      "FINGER SPRING": "finger spring washer",
      "TAP LOCK": "tap lock washer"
    },
    grade: {
      "G8.8": "strength grade 8.8",
      "G10.9": "strength grade 10.9",
      "G12.9": "strength grade 12.9",
      "A2-70": "stainless steel A2, strength class 70"
    }
  },

  /* Find which Required fields are still empty */
  getMissingRequired: function (values) {
    const clean = function (v) {
      return String(v || "").trim().replace(/\s+/g, " ");
    };
    const v = values || {};
    const material = clean(v.material);
    const type = clean(v.type);
    const size = clean(v.size);
    const id = clean(v.id);
    const od = clean(v.od);
    const thk = clean(v.thk);

    const missing = [];
    if (!material) missing.push("Material");
    if (!type) missing.push("Type");

    const hasSomeDim = Boolean(id || od || thk);
    const hasAllDim = Boolean(id && od && thk);

    if (hasSomeDim && !hasAllDim) {
      if (!id) missing.push("ID");
      if (!od) missing.push("OD");
      if (!thk) missing.push("THK");
    } else if (!size && !hasAllDim) {
      missing.push("Bolt size, or ID X OD X THK");
    }

    return missing;
  },

  /* Build SAP Short Text (max 40 chars; do not auto-cut) */
  buildShortText: function (values) {
    const mod = this;
    const clean = function (v) {
      return String(v || "").trim().replace(/\s+/g, " ").toUpperCase();
    };
    const v = values || {};

    if (mod.getMissingRequired(v).length > 0) {
      return "";
    }

    const material = clean(v.material);
    const type = clean(v.type);
    const size = clean(v.size);
    const id = clean(v.id);
    const od = clean(v.od);
    const thk = clean(v.thk);
    const grade = clean(v.grade);
    const machine = clean(v.machine);

    const dims = (id && od && thk) ? (id + "X" + od + "X" + thk) : "";
    const forMachine = machine
      ? (/^FOR(?:\s|$)/.test(machine) ? machine : ("FOR " + machine))
      : "";

    return [material, type, "WASHER", size, dims, grade, forMachine]
      .filter(Boolean)
      .join(" ");
  },

  /* Build plain-word Long Text from current values and meanings */
  buildLongText: function (values) {
    const mod = this;
    const clean = function (v) {
      return String(v || "").trim().replace(/\s+/g, " ");
    };
    const upper = function (v) {
      return clean(v).toUpperCase();
    };
    const v = values || {};

    const matCode = upper(v.material);
    const typeCode = upper(v.type);
    const sizeCode = upper(v.size);
    const idVal = clean(v.id);
    const odVal = clean(v.od);
    const thkVal = clean(v.thk);
    const gradeCode = upper(v.grade);
    const machineVal = clean(v.machine);

    const matText = mod.meanings.material[matCode] || "";
    const typeText = mod.meanings.type[typeCode] || "";
    const leadPhrase = [matText, typeText].filter(Boolean).join(" ");

    const parts = [];
    if (leadPhrase) {
      parts.push(leadPhrase);
    }
    if (sizeCode) {
      parts.push("bolt size " + sizeCode);
    }
    if (idVal && odVal && thkVal) {
      parts.push("inner diameter " + idVal + " mm, outer diameter " + odVal + " mm, thickness " + thkVal + " mm");
    } else {
      if (idVal) parts.push("inner diameter " + idVal + " mm");
      if (odVal) parts.push("outer diameter " + odVal + " mm");
      if (thkVal) parts.push("thickness " + thkVal + " mm");
    }

    const gradeText = mod.meanings.grade[gradeCode] || "";
    if (gradeText) {
      parts.push(gradeText);
    }

    let sentence = "";
    if (parts.length > 0) {
      const joined = parts.join(", ");
      sentence = joined.charAt(0).toUpperCase() + joined.slice(1) + ".";
    }

    if (machineVal) {
      const machineClause = "For machine: " + machineVal + ".";
      sentence = sentence ? (sentence + " " + machineClause) : machineClause;
    }

    return sentence;
  },

  /* Build clean front-view + side-view SVG drawing with 3D shading & size scaling */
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
    const f2 = function (n) {
      return Number(n.toFixed(2));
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

    const circlePath = function (cx, cy, r, cw) {
      const d = cw ? 1 : 0;
      const xL = f2(cx - r);
      const xR = f2(cx + r);
      const yC = f2(cy);
      const rF = f2(r);
      return (
        "M " + xL + " " + yC +
        " A " + rF + " " + rF + " 0 1 " + d + " " + xR + " " + yC +
        " A " + rF + " " + rF + " 0 1 " + d + " " + xL + " " + yC + " Z"
      );
    };

    const v = values || {};
    const material = upper(v.material);
    const type = upper(v.type);
    const size = upper(v.size);
    const idStr = clean(v.id);
    const odStr = clean(v.od);
    const thkStr = clean(v.thk);
    const grade = upper(v.grade);
    const machine = clean(v.machine);

    const idNum = parseFloat(idStr);
    const odNum = parseFloat(odStr);
    const thkNum = parseFloat(thkStr);
    const hasRealDims = Boolean(
      idStr && odStr && thkStr &&
      !isNaN(idNum) && idNum > 0 &&
      !isNaN(odNum) && odNum > 0 &&
      !isNaN(thkNum) && thkNum > 0
    );

    const sMatch = size.match(/^M(\d+(?:\.\d+)?)$/);
    const boltNum = sMatch ? parseFloat(sMatch[1]) : 12;

    /* Palette (c1 light, c2 mid, c3 dark, cs outline) */
    const defaultPal = { c1: "#F1F5F9", c2: "#D5DCE3", c3: "#94A3B8", cs: "#64748B" };
    const pal = (material && mod.materialColors && mod.materialColors[material])
      ? mod.materialColors[material]
      : defaultPal;
    const c1 = pal.c1;
    const c2 = pal.c2;
    const c3 = pal.c3;
    const cs = pal.cs;

    mod._svgUid = (mod._svgUid || 0) + 1;
    const uid = "washer-g" + mod._svgUid + "-" + Math.random().toString(36).slice(2, 6);
    const gFace = uid + "-face";
    const gSide = uid + "-side";
    const gCup = uid + "-cup";
    const gRubber = uid + "-rubber";

    const defsSvg =
      "<defs>" +
        '<linearGradient id="' + gFace + '" x1="0%" y1="0%" x2="100%" y2="100%">' +
          '<stop offset="0%" stop-color="' + c1 + '" />' +
          '<stop offset="52%" stop-color="' + c2 + '" />' +
          '<stop offset="100%" stop-color="' + c3 + '" />' +
        "</linearGradient>" +
        '<linearGradient id="' + gSide + '" x1="0%" y1="0%" x2="0%" y2="100%">' +
          '<stop offset="0%" stop-color="' + c1 + '" />' +
          '<stop offset="45%" stop-color="' + c2 + '" />' +
          '<stop offset="100%" stop-color="' + c3 + '" />' +
        "</linearGradient>" +
        '<linearGradient id="' + gCup + '" x1="100%" y1="100%" x2="0%" y2="0%">' +
          '<stop offset="0%" stop-color="' + c1 + '" />' +
          '<stop offset="55%" stop-color="' + c2 + '" />' +
          '<stop offset="100%" stop-color="' + c3 + '" />' +
        "</linearGradient>" +
        '<linearGradient id="' + gRubber + '" x1="0%" y1="0%" x2="100%" y2="100%">' +
          '<stop offset="0%" stop-color="#475569" />' +
          '<stop offset="55%" stop-color="#1E293B" />' +
          '<stop offset="100%" stop-color="#0F172A" />' +
        "</linearGradient>" +
      "</defs>";

    /* Top short-name lines */
    const topText = clean(shortNameText);
    const topLines = topText ? wrapLines(topText, 36) : ["NEW WASHER"];
    const topIsPlaceholder = !topText;
    const topShift = Math.max(0, topLines.length - 1) * 15;

    const topSvg = topLines.map(function (line, i) {
      const y = 22 + i * 15;
      const color = topIsPlaceholder ? "#94A3B8" : "#10302A";
      return (
        '<text x="190" y="' + y + '" text-anchor="middle" font-size="13" font-weight="700" fill="' + color + '">' +
          esc(line) +
        "</text>"
      );
    }).join("");

    /* Dimensions scaling */
    let odPx, idPx, thkPx;
    if (hasRealDims) {
      const safeOd = Math.max(odNum, idNum + 0.5);
      const sc = Math.min(4.5, 96 / safeOd, 34 / thkNum);
      odPx = Math.max(44, Math.min(100, safeOd * sc));
      idPx = Math.max(10, Math.min(odPx - 10, odPx * (idNum / safeOd)));
      thkPx = Math.max(5, Math.min(34, thkNum * sc));
    } else {
      odPx = Math.max(46, Math.min(96, boltNum * 2.1 + 32));
      idPx = odPx * 0.52;
      thkPx = Math.max(6, Math.min(18, boltNum * 0.35 + 4));
      if (type === "FENDER") {
        odPx = Math.max(64, Math.min(104, boltNum * 2.3 + 42));
        idPx = odPx / 3;
        thkPx = Math.max(4, thkPx * 0.6);
      }
    }

    const odR = odPx / 2;
    const idR = idPx / 2;

    const fx = 126;
    const cy = Math.round(118 + topShift);
    const sx = 286;

    const stdSideRect = function (xCenter, width, height, holeR) {
      return (
        '<rect x="' + f2(xCenter - width / 2) + '" y="' + f2(cy - height / 2) + '" width="' + f2(width) + '" height="' + f2(height) + '" rx="1.5" fill="url(#' + gSide + ')" stroke="' + cs + '" stroke-width="1.15" />' +
        '<line x1="' + f2(xCenter - width / 2) + '" y1="' + f2(cy - holeR) + '" x2="' + f2(xCenter + width / 2) + '" y2="' + f2(cy - holeR) + '" stroke="' + c3 + '" stroke-width="1.1" stroke-dasharray="2.5 2" />' +
        '<line x1="' + f2(xCenter - width / 2) + '" y1="' + f2(cy + holeR) + '" x2="' + f2(xCenter + width / 2) + '" y2="' + f2(cy + holeR) + '" stroke="' + c3 + '" stroke-width="1.1" stroke-dasharray="2.5 2" />'
      );
    };

    let frontSvg = "";
    let sideSvg = "";
    let sideW = thkPx;
    let sideH = odPx;

    if (type === "SPRING") {
      const midR = (odR + idR) * 0.5;
      const bandW = Math.max(4, odR - idR);
      const gapDeg = 28;
      const aStart = (-40 + gapDeg / 2) * Math.PI / 180;
      const aEnd = (-40 + 360 - gapDeg / 2) * Math.PI / 180;

      const x1Out = fx + odR * Math.cos(aStart);
      const y1Out = cy + odR * Math.sin(aStart);
      const x1In = fx + idR * Math.cos(aStart);
      const y1In = cy + idR * Math.sin(aStart);
      const x2Out = fx + odR * Math.cos(aEnd);
      const y2Out = cy + odR * Math.sin(aEnd);
      const x2In = fx + idR * Math.cos(aEnd);
      const y2In = cy + idR * Math.sin(aEnd);

      const springPath =
        "M " + f2(x1Out) + " " + f2(y1Out) +
        " A " + f2(odR) + " " + f2(odR) + " 0 1 1 " + f2(x2Out) + " " + f2(y2Out) +
        " L " + f2(x2In) + " " + f2(y2In) +
        " A " + f2(idR) + " " + f2(idR) + " 0 1 0 " + f2(x1In) + " " + f2(y1In) + " Z";

      frontSvg =
        '<ellipse cx="' + fx + '" cy="' + f2(cy + odR + 7) + '" rx="' + f2(odR * 0.85) + '" ry="3.5" fill="#0F172A" opacity="0.1" />' +
        '<path d="' + springPath + '" fill="url(#' + gFace + ')" stroke="' + cs + '" stroke-width="1.25" stroke-linejoin="round" />' +
        '<circle cx="' + fx + '" cy="' + cy + '" r="' + f2(midR) + '" fill="none" stroke="' + c1 + '" stroke-width="' + f2(Math.max(1, bandW * 0.14)) + '" opacity="0.4" stroke-dasharray="140 60" />';

      const halfH = odPx / 2;
      const xL = sx - thkPx / 2;
      const xR = sx + thkPx / 2;
      const yT = cy - halfH;
      const yB = cy + halfH;
      const stepOff = Math.max(2.5, Math.min(6, thkPx * 0.45));
      sideW = thkPx + stepOff;

      sideSvg =
        '<path d="M ' + f2(xL) + " " + f2(yT) + " L " + f2(xR) + " " + f2(yT) +
          " L " + f2(xR + stepOff * 0.5) + " " + f2(cy - 2) + " L " + f2(xL + stepOff * 0.5) + " " + f2(cy - 2) + ' Z" fill="url(#' + gSide + ')" stroke="' + cs + '" stroke-width="1.15" stroke-linejoin="round" />' +
        '<path d="M ' + f2(xL - stepOff * 0.5) + " " + f2(cy + 2) + " L " + f2(xR - stepOff * 0.5) + " " + f2(cy + 2) +
          " L " + f2(xR) + " " + f2(yB) + " L " + f2(xL) + " " + f2(yB) + ' Z" fill="url(#' + gSide + ')" stroke="' + cs + '" stroke-width="1.15" stroke-linejoin="round" />';
    } else if (type === "SQUARE" || type === "RECTANGULAR") {
      const rectW = type === "RECTANGULAR" ? Math.min(112, odPx * 1.16) : odPx;
      const rectH = type === "RECTANGULAR" ? Math.max(36, odPx * 0.78) : odPx;
      const rx = 3;
      const x0 = fx - rectW / 2;
      const y0 = cy - rectH / 2;
      const x1 = fx + rectW / 2;
      const y1 = cy + rectH / 2;
      const safeHoleR = Math.min(idR, Math.min(rectW, rectH) * 0.36);

      const outerRect =
        "M " + f2(x0 + rx) + " " + f2(y0) +
        " H " + f2(x1 - rx) +
        " Q " + f2(x1) + " " + f2(y0) + " " + f2(x1) + " " + f2(y0 + rx) +
        " V " + f2(y1 - rx) +
        " Q " + f2(x1) + " " + f2(y1) + " " + f2(x1 - rx) + " " + f2(y1) +
        " H " + f2(x0 + rx) +
        " Q " + f2(x0) + " " + f2(y1) + " " + f2(x0) + " " + f2(y1 - rx) +
        " V " + f2(y0 + rx) +
        " Q " + f2(x0) + " " + f2(y0) + " " + f2(x0 + rx) + " " + f2(y0) + " Z";

      const rectWithHole = outerRect + " " + circlePath(fx, cy, safeHoleR, false);
      sideH = rectH;

      frontSvg =
        '<ellipse cx="' + fx + '" cy="' + f2(y1 + 7) + '" rx="' + f2(rectW * 0.44) + '" ry="3.5" fill="#0F172A" opacity="0.1" />' +
        '<path d="' + rectWithHole + '" fill="url(#' + gFace + ')" fill-rule="evenodd" stroke="' + cs + '" stroke-width="1.25" stroke-linejoin="round" />';

      sideSvg = stdSideRect(sx, thkPx, rectH, safeHoleR);
    } else if (type === "EXTERNAL TOOTH") {
      const teeth = 16;
      const rootR = Math.max(idR + 4, odR * 0.85);
      const tipR = odR;
      const pts = [];
      for (let i = 0; i < teeth * 2; i++) {
        const ang = (i * Math.PI) / teeth;
        const r = (i % 2 === 0) ? tipR : rootR;
        pts.push((i === 0 ? "M " : "L ") + f2(fx + r * Math.cos(ang)) + " " + f2(cy + r * Math.sin(ang)));
      }
      const toothPath = pts.join(" ") + " Z " + circlePath(fx, cy, idR, false);

      frontSvg =
        '<ellipse cx="' + fx + '" cy="' + f2(cy + odR + 7) + '" rx="' + f2(odR * 0.85) + '" ry="3.5" fill="#0F172A" opacity="0.1" />' +
        '<path d="' + toothPath + '" fill="url(#' + gFace + ')" fill-rule="evenodd" stroke="' + cs + '" stroke-width="1.15" stroke-linejoin="round" />' +
        '<circle cx="' + fx + '" cy="' + cy + '" r="' + f2(rootR) + '" fill="none" stroke="' + cs + '" stroke-width="0.7" opacity="0.45" />';

      sideSvg = stdSideRect(sx, thkPx, odPx, idR);
    } else if (type === "INTERNAL TOOTH") {
      const teeth = 14;
      const toothTipR = idR;
      const toothRootR = Math.min(odR - 4, idR * 1.24);
      const inPts = [];
      for (let i = 0; i < teeth * 2; i++) {
        const ang = -(i * Math.PI) / teeth;
        const r = (i % 2 === 0) ? toothTipR : toothRootR;
        inPts.push((i === 0 ? "M " : "L ") + f2(fx + r * Math.cos(ang)) + " " + f2(cy + r * Math.sin(ang)));
      }
      const toothHolePath = circlePath(fx, cy, odR, true) + " " + inPts.join(" ") + " Z";

      frontSvg =
        '<ellipse cx="' + fx + '" cy="' + f2(cy + odR + 7) + '" rx="' + f2(odR * 0.85) + '" ry="3.5" fill="#0F172A" opacity="0.1" />' +
        '<path d="' + toothHolePath + '" fill="url(#' + gFace + ')" fill-rule="evenodd" stroke="' + cs + '" stroke-width="1.15" stroke-linejoin="round" />' +
        '<circle cx="' + fx + '" cy="' + cy + '" r="' + f2(toothRootR) + '" fill="none" stroke="' + cs + '" stroke-width="0.7" opacity="0.45" />';

      sideSvg = stdSideRect(sx, thkPx, odPx, idR);
    } else if (type === "WAVE") {
      const ringPath = circlePath(fx, cy, odR, true) + " " + circlePath(fx, cy, idR, false);
      const midR = (odR + idR) * 0.5;
      const waveAmp = Math.max(2.5, Math.min(6, thkPx * 0.5));
      sideW = thkPx + waveAmp * 2;

      frontSvg =
        '<ellipse cx="' + fx + '" cy="' + f2(cy + odR + 7) + '" rx="' + f2(odR * 0.85) + '" ry="3.5" fill="#0F172A" opacity="0.1" />' +
        '<path d="' + ringPath + '" fill="url(#' + gFace + ')" fill-rule="evenodd" stroke="' + cs + '" stroke-width="1.2" />' +
        '<path d="M ' + f2(fx - midR * 0.7) + " " + f2(cy - midR * 0.55) + " A " + f2(midR * 0.9) + " " + f2(midR * 0.9) + " 0 0 1 " + f2(fx + midR * 0.7) + " " + f2(cy - midR * 0.55) + '" fill="none" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" opacity="0.6" />' +
        '<path d="M ' + f2(fx - midR * 0.7) + " " + f2(cy + midR * 0.55) + " A " + f2(midR * 0.9) + " " + f2(midR * 0.9) + " 0 0 0 " + f2(fx + midR * 0.7) + " " + f2(cy + midR * 0.55) + '" fill="none" stroke="' + c3 + '" stroke-width="1.6" stroke-linecap="round" opacity="0.55" />';

      const yT = cy - odR;
      const yM = cy;
      const yB = cy + odR;
      const xL = sx - thkPx / 2;
      const xR = sx + thkPx / 2;
      const waveSide =
        "M " + f2(xL - waveAmp) + " " + f2(yT) +
        " L " + f2(xR - waveAmp) + " " + f2(yT) +
        " Q " + f2(xR + waveAmp) + " " + f2((yT + yM) * 0.5) + " " + f2(xR) + " " + f2(yM) +
        " Q " + f2(xR - waveAmp) + " " + f2((yM + yB) * 0.5) + " " + f2(xR + waveAmp) + " " + f2(yB) +
        " L " + f2(xL + waveAmp) + " " + f2(yB) +
        " Q " + f2(xL - waveAmp) + " " + f2((yM + yB) * 0.5) + " " + f2(xL) + " " + f2(yM) +
        " Q " + f2(xL + waveAmp) + " " + f2((yT + yM) * 0.5) + " " + f2(xL - waveAmp) + " " + f2(yT) + " Z";

      sideSvg =
        '<path d="' + waveSide + '" fill="url(#' + gSide + ')" stroke="' + cs + '" stroke-width="1.15" stroke-linejoin="round" />';
    } else if (type === "FENDER") {
      const fIdR = hasRealDims ? idR : odR / 3;
      const ringPath = circlePath(fx, cy, odR, true) + " " + circlePath(fx, cy, fIdR, false);
      frontSvg =
        '<ellipse cx="' + fx + '" cy="' + f2(cy + odR + 7) + '" rx="' + f2(odR * 0.85) + '" ry="3.5" fill="#0F172A" opacity="0.1" />' +
        '<path d="' + ringPath + '" fill="url(#' + gFace + ')" fill-rule="evenodd" stroke="' + cs + '" stroke-width="1.2" />' +
        '<circle cx="' + fx + '" cy="' + cy + '" r="' + f2((odR + fIdR) * 0.5) + '" fill="none" stroke="#FFFFFF" stroke-width="1" opacity="0.28" />';
      sideSvg = stdSideRect(sx, thkPx, odPx, fIdR);
    } else if (type === "COUNTERSUNK") {
      const outerRimR = idR + (odR - idR) * 0.72;
      const outerRing = circlePath(fx, cy, odR, true) + " " + circlePath(fx, cy, outerRimR, false);
      const cupRing = circlePath(fx, cy, outerRimR, true) + " " + circlePath(fx, cy, idR, false);
      frontSvg =
        '<ellipse cx="' + fx + '" cy="' + f2(cy + odR + 7) + '" rx="' + f2(odR * 0.85) + '" ry="3.5" fill="#0F172A" opacity="0.1" />' +
        '<path d="' + outerRing + '" fill="url(#' + gFace + ')" fill-rule="evenodd" stroke="' + cs + '" stroke-width="1.2" />' +
        '<path d="' + cupRing + '" fill="url(#' + gCup + ')" fill-rule="evenodd" stroke="' + cs + '" stroke-width="1" />';

      const cupDepth = Math.max(8, Math.min(16, thkPx * 1.35));
      const rimW = Math.max(3, Math.min(6, thkPx * 0.55));
      const cupR = idR + (odR - idR) * 0.42;
      sideW = rimW + cupDepth;
      const xL = sx - sideW / 2;
      const xRim = xL + cupDepth;
      const xR = sx + sideW / 2;
      const cupPath =
        "M " + f2(xL) + " " + f2(cy - cupR) +
        " Q " + f2(xRim - cupDepth * 0.35) + " " + f2(cy - odR * 0.94) + " " + f2(xRim) + " " + f2(cy - odR) +
        " H " + f2(xR) +
        " V " + f2(cy + odR) +
        " H " + f2(xRim) +
        " Q " + f2(xRim - cupDepth * 0.35) + " " + f2(cy + odR * 0.94) + " " + f2(xL) + " " + f2(cy + cupR) + " Z";
      sideSvg =
        '<path d="' + cupPath + '" fill="url(#' + gSide + ')" stroke="' + cs + '" stroke-width="1.15" stroke-linejoin="round" />' +
        '<line x1="' + f2(xL) + '" y1="' + f2(cy - outerRimR) + '" x2="' + f2(xR) + '" y2="' + f2(cy - idR) + '" stroke="' + c3 + '" stroke-width="1.05" stroke-dasharray="2.5 2" />' +
        '<line x1="' + f2(xL) + '" y1="' + f2(cy + outerRimR) + '" x2="' + f2(xR) + '" y2="' + f2(cy + idR) + '" stroke="' + c3 + '" stroke-width="1.05" stroke-dasharray="2.5 2" />';
    } else if (type === "CONICAL") {
      const topR = idR + (odR - idR) * 0.28;
      const slopeRing = circlePath(fx, cy, odR, true) + " " + circlePath(fx, cy, topR, false);
      const crownRing = circlePath(fx, cy, topR, true) + " " + circlePath(fx, cy, idR, false);
      frontSvg =
        '<ellipse cx="' + fx + '" cy="' + f2(cy + odR + 7) + '" rx="' + f2(odR * 0.85) + '" ry="3.5" fill="#0F172A" opacity="0.1" />' +
        '<path d="' + slopeRing + '" fill="url(#' + gFace + ')" fill-rule="evenodd" stroke="' + cs + '" stroke-width="1.2" />' +
        '<path d="' + crownRing + '" fill="url(#' + gCup + ')" fill-rule="evenodd" stroke="' + cs + '" stroke-width="1" />';

      const coneW = Math.max(12, Math.min(22, thkPx * 1.9));
      sideW = coneW;
      const xL = sx - coneW / 2;
      const xR = sx + coneW / 2;
      const conePath =
        "M " + f2(xL) + " " + f2(cy - topR) +
        " L " + f2(xR) + " " + f2(cy - odR) +
        " V " + f2(cy + odR) +
        " L " + f2(xL) + " " + f2(cy + topR) + " Z";
      sideSvg =
        '<path d="' + conePath + '" fill="url(#' + gSide + ')" stroke="' + cs + '" stroke-width="1.15" stroke-linejoin="round" />' +
        '<line x1="' + f2(xL) + '" y1="' + f2(cy - idR) + '" x2="' + f2(xR) + '" y2="' + f2(cy - idR) + '" stroke="' + c3 + '" stroke-width="1.1" stroke-dasharray="2.5 2" />' +
        '<line x1="' + f2(xL) + '" y1="' + f2(cy + idR) + '" x2="' + f2(xR) + '" y2="' + f2(cy + idR) + '" stroke="' + c3 + '" stroke-width="1.1" stroke-dasharray="2.5 2" />';
    } else if (type === "DISC SPRING") {
      const ringPath = circlePath(fx, cy, odR, true) + " " + circlePath(fx, cy, idR, false);
      const innerBevelR = idR + (odR - idR) * 0.3;
      frontSvg =
        '<ellipse cx="' + fx + '" cy="' + f2(cy + odR + 7) + '" rx="' + f2(odR * 0.85) + '" ry="3.5" fill="#0F172A" opacity="0.1" />' +
        '<path d="' + ringPath + '" fill="url(#' + gFace + ')" fill-rule="evenodd" stroke="' + cs + '" stroke-width="1.2" />' +
        '<circle cx="' + fx + '" cy="' + cy + '" r="' + f2(innerBevelR) + '" fill="none" stroke="' + cs + '" stroke-width="0.85" opacity="0.55" />';

      const dishOff = Math.max(4, Math.min(8, thkPx * 0.65));
      sideW = thkPx + dishOff;
      const xL = sx - sideW / 2;
      const xR = sx + sideW / 2;
      const topLeg =
        "M " + f2(xL) + " " + f2(cy - idR) +
        " L " + f2(xL + thkPx) + " " + f2(cy - idR) +
        " L " + f2(xR) + " " + f2(cy - odR) +
        " L " + f2(xR - thkPx) + " " + f2(cy - odR) + " Z";
      const botLeg =
        "M " + f2(xL) + " " + f2(cy + idR) +
        " L " + f2(xL + thkPx) + " " + f2(cy + idR) +
        " L " + f2(xR) + " " + f2(cy + odR) +
        " L " + f2(xR - thkPx) + " " + f2(cy + odR) + " Z";
      sideSvg =
        '<path d="' + topLeg + '" fill="url(#' + gSide + ')" stroke="' + cs + '" stroke-width="1.15" stroke-linejoin="round" />' +
        '<path d="' + botLeg + '" fill="url(#' + gSide + ')" stroke="' + cs + '" stroke-width="1.15" stroke-linejoin="round" />' +
        '<line x1="' + f2(xL) + '" y1="' + f2(cy - idR) + '" x2="' + f2(xL) + '" y2="' + f2(cy + idR) + '" stroke="' + c3 + '" stroke-width="1" stroke-dasharray="2.5 2" />';
    } else if (type === "TAB") {
      const tabW = Math.max(10, odR * 0.38);
      const tabH = Math.max(11, odR * 0.34);
      const ringPath = circlePath(fx, cy, odR, true) + " " + circlePath(fx, cy, idR, false);
      const tabY = cy - odR - tabH + 3;
      frontSvg =
        '<ellipse cx="' + fx + '" cy="' + f2(cy + odR + 7) + '" rx="' + f2(odR * 0.85) + '" ry="3.5" fill="#0F172A" opacity="0.1" />' +
        '<rect x="' + f2(fx - tabW / 2) + '" y="' + f2(tabY) + '" width="' + f2(tabW) + '" height="' + f2(tabH) + '" rx="2" fill="url(#' + gFace + ')" stroke="' + cs + '" stroke-width="1.15" />' +
        '<path d="' + ringPath + '" fill="url(#' + gFace + ')" fill-rule="evenodd" stroke="' + cs + '" stroke-width="1.2" />';

      sideH = odPx + tabH * 2;
      sideSvg =
        stdSideRect(sx, thkPx, odPx, idR) +
        '<rect x="' + f2(sx - thkPx / 2) + '" y="' + f2(cy - odR - tabH + 1) + '" width="' + f2(thkPx) + '" height="' + f2(tabH) + '" rx="1.2" fill="url(#' + gSide + ')" stroke="' + cs + '" stroke-width="1.1" />';
    } else if (type === "KEYED") {
      const keyHalf = Math.min(idR * 0.36, Math.max(2.6, idR * 0.24));
      const keyDepth = Math.max(4, idR * 0.42);
      const xKeyEdge = fx + Math.sqrt(Math.max(1, idR * idR - keyHalf * keyHalf));
      const xKeyTip = fx + Math.max(2, idR - keyDepth);
      const keyedHole =
        "M " + f2(xKeyEdge) + " " + f2(cy - keyHalf) +
        " H " + f2(xKeyTip) +
        " V " + f2(cy + keyHalf) +
        " H " + f2(xKeyEdge) +
        " A " + f2(idR) + " " + f2(idR) + " 0 1 1 " + f2(xKeyEdge) + " " + f2(cy - keyHalf) + " Z";
      const keyedPath = circlePath(fx, cy, odR, true) + " " + keyedHole;
      frontSvg =
        '<ellipse cx="' + fx + '" cy="' + f2(cy + odR + 7) + '" rx="' + f2(odR * 0.85) + '" ry="3.5" fill="#0F172A" opacity="0.1" />' +
        '<path d="' + keyedPath + '" fill="url(#' + gFace + ')" fill-rule="evenodd" stroke="' + cs + '" stroke-width="1.2" stroke-linejoin="round" />';
      sideSvg = stdSideRect(sx, thkPx, odPx, idR);
    } else if (type === "LOCK") {
      const lockIdR = Math.min(idR, odR * 0.46);
      const gapDeg = 18;
      const a1 = (-35 + gapDeg / 2) * Math.PI / 180;
      const a2 = (-35 + 360 - gapDeg / 2) * Math.PI / 180;
      const mainArc =
        "M " + f2(fx + odR * Math.cos(a1)) + " " + f2(cy + odR * Math.sin(a1)) +
        " A " + f2(odR) + " " + f2(odR) + " 0 1 1 " + f2(fx + odR * Math.cos(a2)) + " " + f2(cy + odR * Math.sin(a2)) +
        " L " + f2(fx + lockIdR * Math.cos(a2)) + " " + f2(cy + lockIdR * Math.sin(a2)) +
        " A " + f2(lockIdR) + " " + f2(lockIdR) + " 0 1 0 " + f2(fx + lockIdR * Math.cos(a1)) + " " + f2(cy + lockIdR * Math.sin(a1)) + " Z";
      const o1 = (-35 - 12) * Math.PI / 180;
      const o2 = (-35 + 16) * Math.PI / 180;
      const overOutR = odR + 2.5;
      const overInR = lockIdR + 2;
      const overlapTab =
        "M " + f2(fx + overOutR * Math.cos(o1)) + " " + f2(cy + overOutR * Math.sin(o1)) +
        " A " + f2(overOutR) + " " + f2(overOutR) + " 0 0 1 " + f2(fx + overOutR * Math.cos(o2)) + " " + f2(cy + overOutR * Math.sin(o2)) +
        " L " + f2(fx + overInR * Math.cos(o2)) + " " + f2(cy + overInR * Math.sin(o2)) +
        " A " + f2(overInR) + " " + f2(overInR) + " 0 0 0 " + f2(fx + overInR * Math.cos(o1)) + " " + f2(cy + overInR * Math.sin(o1)) + " Z";

      frontSvg =
        '<ellipse cx="' + fx + '" cy="' + f2(cy + odR + 7) + '" rx="' + f2(odR * 0.85) + '" ry="3.5" fill="#0F172A" opacity="0.1" />' +
        '<path d="' + mainArc + '" fill="url(#' + gFace + ')" stroke="' + cs + '" stroke-width="1.25" stroke-linejoin="round" />' +
        '<path d="' + overlapTab + '" fill="url(#' + gCup + ')" stroke="' + cs + '" stroke-width="1.2" stroke-linejoin="round" />';

      const thickW = Math.max(9, thkPx * 1.4);
      const step = 3.5;
      sideW = thickW + step;
      const xL = sx - thickW / 2;
      const xR = sx + thickW / 2;
      sideSvg =
        '<path d="M ' + f2(xL) + " " + f2(cy - odR) + " H " + f2(xR) + " V " + f2(cy + 3) + " H " + f2(xL + step) + ' Z" fill="url(#' + gSide + ')" stroke="' + cs + '" stroke-width="1.15" stroke-linejoin="round" />' +
        '<path d="M ' + f2(xL - step) + " " + f2(cy - 3) + " H " + f2(xR - step) + " V " + f2(cy + odR) + " H " + f2(xL) + ' Z" fill="url(#' + gSide + ')" stroke="' + cs + '" stroke-width="1.15" stroke-linejoin="round" />';
    } else if (type === "RETAINING") {
      const innerR = idR + (odR - idR) * 0.26;
      const outerPath = [];
      const nSteps = 36;
      for (let i = 0; i < nSteps; i++) {
        const deg = (i * 360) / nSteps;
        const modDeg = deg % 120;
        const r = (modDeg < 18 || modDeg > 102) ? Math.max(innerR + 4, odR * 0.84) : odR;
        const a = (deg - 90) * Math.PI / 180;
        outerPath.push((i === 0 ? "M " : "L ") + f2(fx + r * Math.cos(a)) + " " + f2(cy + r * Math.sin(a)));
      }
      const retPath = outerPath.join(" ") + " Z " + circlePath(fx, cy, innerR, false);
      let inTabsSvg = "";
      for (let k = 0; k < 3; k++) {
        const ang = (k * 120 - 30) * Math.PI / 180;
        const tx = fx + (innerR - 3) * Math.cos(ang);
        const ty = cy + (innerR - 3) * Math.sin(ang);
        const rot = k * 120 - 30;
        inTabsSvg +=
          '<rect x="' + f2(tx - 3.5) + '" y="' + f2(ty - 3) + '" width="7" height="6" rx="1.2" transform="rotate(' + rot + " " + f2(tx) + " " + f2(ty) + ')" fill="url(#' + gFace + ')" stroke="' + cs + '" stroke-width="1.05" />';
      }
      frontSvg =
        '<ellipse cx="' + fx + '" cy="' + f2(cy + odR + 7) + '" rx="' + f2(odR * 0.85) + '" ry="3.5" fill="#0F172A" opacity="0.1" />' +
        '<path d="' + retPath + '" fill="url(#' + gFace + ')" fill-rule="evenodd" stroke="' + cs + '" stroke-width="1.2" stroke-linejoin="round" />' +
        inTabsSvg;
      sideSvg = stdSideRect(sx, thkPx, odPx, idR);
    } else if (type === "SEALING") {
      const rubOuterR = idR + (odR - idR) * 0.45;
      const metalRing = circlePath(fx, cy, odR, true) + " " + circlePath(fx, cy, rubOuterR, false);
      const rubberRing = circlePath(fx, cy, rubOuterR, true) + " " + circlePath(fx, cy, idR, false);
      frontSvg =
        '<ellipse cx="' + fx + '" cy="' + f2(cy + odR + 7) + '" rx="' + f2(odR * 0.85) + '" ry="3.5" fill="#0F172A" opacity="0.1" />' +
        '<path d="' + metalRing + '" fill="url(#' + gFace + ')" fill-rule="evenodd" stroke="' + cs + '" stroke-width="1.2" />' +
        '<path d="' + rubberRing + '" fill="url(#' + gRubber + ')" fill-rule="evenodd" stroke="#0F172A" stroke-width="1.05" />';

      const xL = sx - thkPx / 2;
      const rubH = (rubOuterR - idR);
      sideSvg =
        '<rect x="' + f2(xL) + '" y="' + f2(cy - odR) + '" width="' + f2(thkPx) + '" height="' + f2(odPx) + '" rx="1.5" fill="url(#' + gSide + ')" stroke="' + cs + '" stroke-width="1.15" />' +
        '<rect x="' + f2(xL) + '" y="' + f2(cy - rubOuterR) + '" width="' + f2(thkPx) + '" height="' + f2(rubH) + '" fill="#1E293B" stroke="#0F172A" stroke-width="0.8" />' +
        '<rect x="' + f2(xL) + '" y="' + f2(cy + idR) + '" width="' + f2(thkPx) + '" height="' + f2(rubH) + '" fill="#1E293B" stroke="#0F172A" stroke-width="0.8" />' +
        '<line x1="' + f2(xL) + '" y1="' + f2(cy - idR) + '" x2="' + f2(xL + thkPx) + '" y2="' + f2(cy - idR) + '" stroke="#94A3B8" stroke-width="1" stroke-dasharray="2.5 2" />' +
        '<line x1="' + f2(xL) + '" y1="' + f2(cy + idR) + '" x2="' + f2(xL + thkPx) + '" y2="' + f2(cy + idR) + '" stroke="#94A3B8" stroke-width="1" stroke-dasharray="2.5 2" />';
    } else if (type === "SHOULDER") {
      const bossR = idR + (odR - idR) * 0.48;
      const flangeRing = circlePath(fx, cy, odR, true) + " " + circlePath(fx, cy, bossR, false);
      const bossRing = circlePath(fx, cy, bossR, true) + " " + circlePath(fx, cy, idR, false);
      frontSvg =
        '<ellipse cx="' + fx + '" cy="' + f2(cy + odR + 7) + '" rx="' + f2(odR * 0.85) + '" ry="3.5" fill="#0F172A" opacity="0.1" />' +
        '<path d="' + flangeRing + '" fill="url(#' + gFace + ')" fill-rule="evenodd" stroke="' + cs + '" stroke-width="1.2" />' +
        '<path d="' + bossRing + '" fill="url(#' + gCup + ')" fill-rule="evenodd" stroke="' + cs + '" stroke-width="1.35" />';

      const bossW = Math.max(7, Math.min(14, thkPx * 1.1));
      sideW = thkPx + bossW;
      const xL = sx - sideW / 2;
      const xStep = xL + bossW;
      const xR = sx + sideW / 2;
      const stepPath =
        "M " + f2(xStep) + " " + f2(cy - odR) +
        " H " + f2(xR) +
        " V " + f2(cy + odR) +
        " H " + f2(xStep) +
        " V " + f2(cy + bossR) +
        " H " + f2(xL) +
        " V " + f2(cy - bossR) +
        " H " + f2(xStep) + " Z";
      sideSvg =
        '<path d="' + stepPath + '" fill="url(#' + gSide + ')" stroke="' + cs + '" stroke-width="1.15" stroke-linejoin="round" />' +
        '<line x1="' + f2(xL) + '" y1="' + f2(cy - idR) + '" x2="' + f2(xR) + '" y2="' + f2(cy - idR) + '" stroke="' + c3 + '" stroke-width="1.1" stroke-dasharray="2.5 2" />' +
        '<line x1="' + f2(xL) + '" y1="' + f2(cy + idR) + '" x2="' + f2(xR) + '" y2="' + f2(cy + idR) + '" stroke="' + c3 + '" stroke-width="1.1" stroke-dasharray="2.5 2" />';
    } else if (type === "THRUST") {
      const ringPath = circlePath(fx, cy, odR, true) + " " + circlePath(fx, cy, idR, false);
      const rIn = idR + (odR - idR) * 0.18;
      const rOut = odR - (odR - idR) * 0.18;
      let needlesSvg = "";
      const needleCount = 24;
      for (let i = 0; i < needleCount; i++) {
        const ang = (i * 2 * Math.PI) / needleCount;
        needlesSvg +=
          '<line x1="' + f2(fx + rIn * Math.cos(ang)) + '" y1="' + f2(cy + rIn * Math.sin(ang)) +
          '" x2="' + f2(fx + rOut * Math.cos(ang)) + '" y2="' + f2(cy + rOut * Math.sin(ang)) +
          '" stroke="' + cs + '" stroke-width="1.4" stroke-linecap="round" />';
      }
      frontSvg =
        '<ellipse cx="' + fx + '" cy="' + f2(cy + odR + 7) + '" rx="' + f2(odR * 0.85) + '" ry="3.5" fill="#0F172A" opacity="0.1" />' +
        '<path d="' + ringPath + '" fill="url(#' + gFace + ')" fill-rule="evenodd" stroke="' + cs + '" stroke-width="1.2" />' +
        '<circle cx="' + fx + '" cy="' + cy + '" r="' + f2(rOut + 1.5) + '" fill="none" stroke="' + cs + '" stroke-width="0.7" opacity="0.55" />' +
        '<circle cx="' + fx + '" cy="' + cy + '" r="' + f2(rIn - 1.5) + '" fill="none" stroke="' + cs + '" stroke-width="0.7" opacity="0.55" />' +
        needlesSvg;

      const xL = sx - thkPx / 2;
      const xR = sx + thkPx / 2;
      let sideNeedles = "";
      for (let y = cy - odR + 4; y <= cy + odR - 4; y += 5) {
        if (Math.abs(y - cy) < idR) continue;
        sideNeedles += '<line x1="' + f2(xL + 1.5) + '" y1="' + f2(y) + '" x2="' + f2(xR - 1.5) + '" y2="' + f2(y) + '" stroke="' + cs + '" stroke-width="1" />';
      }
      sideSvg = stdSideRect(sx, thkPx, odPx, idR) + sideNeedles;
    } else if (type === "SPHERICAL") {
      const ringPath = circlePath(fx, cy, odR, true) + " " + circlePath(fx, cy, idR, false);
      const midR = (odR + idR) * 0.5;
      frontSvg =
        '<ellipse cx="' + fx + '" cy="' + f2(cy + odR + 7) + '" rx="' + f2(odR * 0.85) + '" ry="3.5" fill="#0F172A" opacity="0.1" />' +
        '<path d="' + ringPath + '" fill="url(#' + gFace + ')" fill-rule="evenodd" stroke="' + cs + '" stroke-width="1.2" />' +
        '<path d="M ' + f2(fx - midR * 0.72) + " " + f2(cy - midR * 0.48) + " A " + f2(midR * 0.9) + " " + f2(midR * 0.9) + " 0 0 1 " + f2(fx + midR * 0.5) + " " + f2(cy - midR * 0.72) + '" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity="0.65" />' +
        '<circle cx="' + fx + '" cy="' + cy + '" r="' + f2(idR + (odR - idR) * 0.35) + '" fill="none" stroke="' + c3 + '" stroke-width="0.9" opacity="0.45" />';

      const bowW = Math.max(7, Math.min(14, thkPx * 1.1));
      sideW = thkPx + bowW;
      const xL = sx - sideW / 2;
      const xR = sx + sideW / 2;
      const domeSide =
        "M " + f2(xR - thkPx) + " " + f2(cy - odR) +
        " H " + f2(xR) +
        " V " + f2(cy + odR) +
        " H " + f2(xR - thkPx) +
        " Q " + f2(xL - bowW * 0.5) + " " + f2(cy) + " " + f2(xR - thkPx) + " " + f2(cy - odR) + " Z";
      sideSvg =
        '<path d="' + domeSide + '" fill="url(#' + gSide + ')" stroke="' + cs + '" stroke-width="1.15" stroke-linejoin="round" />' +
        '<line x1="' + f2(xL + 2) + '" y1="' + f2(cy - idR) + '" x2="' + f2(xR) + '" y2="' + f2(cy - idR) + '" stroke="' + c3 + '" stroke-width="1.1" stroke-dasharray="2.5 2" />' +
        '<line x1="' + f2(xL + 2) + '" y1="' + f2(cy + idR) + '" x2="' + f2(xR) + '" y2="' + f2(cy + idR) + '" stroke="' + c3 + '" stroke-width="1.1" stroke-dasharray="2.5 2" />';
    } else if (type === "OFFSET") {
      const shiftMax = Math.max(4, (odR - idR) * 0.45);
      const holeCx = fx + shiftMax;
      const holeCy = cy + shiftMax * 0.35;
      const offPath = circlePath(fx, cy, odR, true) + " " + circlePath(holeCx, holeCy, idR, false);
      frontSvg =
        '<ellipse cx="' + fx + '" cy="' + f2(cy + odR + 7) + '" rx="' + f2(odR * 0.85) + '" ry="3.5" fill="#0F172A" opacity="0.1" />' +
        '<path d="' + offPath + '" fill="url(#' + gFace + ')" fill-rule="evenodd" stroke="' + cs + '" stroke-width="1.2" />';

      const bend = Math.max(3.5, Math.min(7, thkPx * 0.6));
      sideW = thkPx + bend;
      const xL = sx - sideW / 2;
      const xR = sx + sideW / 2;
      const bendPath =
        "M " + f2(xL) + " " + f2(cy - odR) +
        " H " + f2(xL + thkPx) +
        " L " + f2(xR) + " " + f2(cy + 2) +
        " V " + f2(cy + odR) +
        " H " + f2(xR - thkPx) +
        " L " + f2(xL) + " " + f2(cy - 2) + " Z";
      sideSvg =
        '<path d="' + bendPath + '" fill="url(#' + gSide + ')" stroke="' + cs + '" stroke-width="1.15" stroke-linejoin="round" />' +
        '<line x1="' + f2(xL + 1) + '" y1="' + f2(cy - idR * 0.6) + '" x2="' + f2(xR - 1) + '" y2="' + f2(cy - idR * 0.6) + '" stroke="' + c3 + '" stroke-width="1.1" stroke-dasharray="2.5 2" />' +
        '<line x1="' + f2(xL + 1) + '" y1="' + f2(cy + idR * 1.25) + '" x2="' + f2(xR - 1) + '" y2="' + f2(cy + idR * 1.25) + '" stroke="' + c3 + '" stroke-width="1.1" stroke-dasharray="2.5 2" />';
    } else if (type === "SLOTTED") {
      const slotDepth = Math.max(5, (odR - idR) * 0.45);
      const slotHalf = Math.max(2.5, odR * 0.085);
      const rCut = odR - slotDepth;
      const pts = [];
      for (let k = 0; k < 4; k++) {
        const aBase = (k * 90 - 90) * Math.PI / 180;
        const dAng = Math.atan2(slotHalf, odR);
        const aL = aBase - dAng;
        const aR = aBase + dAng;
        const aNextL = (aBase + Math.PI / 2) - dAng;
        if (k === 0) {
          pts.push("M " + f2(fx + rCut * Math.cos(aL)) + " " + f2(cy + rCut * Math.sin(aL)));
        } else {
          pts.push("L " + f2(fx + rCut * Math.cos(aL)) + " " + f2(cy + rCut * Math.sin(aL)));
        }
        pts.push("L " + f2(fx + rCut * Math.cos(aR)) + " " + f2(cy + rCut * Math.sin(aR)));
        pts.push("L " + f2(fx + odR * Math.cos(aR)) + " " + f2(cy + odR * Math.sin(aR)));
        pts.push("A " + f2(odR) + " " + f2(odR) + " 0 0 1 " + f2(fx + odR * Math.cos(aNextL)) + " " + f2(cy + odR * Math.sin(aNextL)));
      }
      const slotPath = pts.join(" ") + " Z " + circlePath(fx, cy, idR, false);

      frontSvg =
        '<ellipse cx="' + fx + '" cy="' + f2(cy + odR + 7) + '" rx="' + f2(odR * 0.85) + '" ry="3.5" fill="#0F172A" opacity="0.1" />' +
        '<path d="' + slotPath + '" fill="url(#' + gFace + ')" fill-rule="evenodd" stroke="' + cs + '" stroke-width="1.2" stroke-linejoin="round" />';

      const xL = sx - thkPx / 2;
      const xR = sx + thkPx / 2;
      sideSvg =
        stdSideRect(sx, thkPx, odPx, idR) +
        '<rect x="' + f2(xL - 0.5) + '" y="' + f2(cy - odR) + '" width="' + f2(thkPx + 1) + '" height="4" fill="#FFFFFF" stroke="' + cs + '" stroke-width="0.9" />' +
        '<rect x="' + f2(xL - 0.5) + '" y="' + f2(cy + odR - 4) + '" width="' + f2(thkPx + 1) + '" height="4" fill="#FFFFFF" stroke="' + cs + '" stroke-width="0.9" />';
    } else if (type === "C-WASHER") {
      const slotHalf = Math.min(idR * 0.92, odR * 0.46);
      const xOut = fx + Math.sqrt(Math.max(1, odR * odR - slotHalf * slotHalf));
      const xIn = fx + Math.sqrt(Math.max(1, idR * idR - slotHalf * slotHalf));
      const cPath =
        "M " + f2(xOut) + " " + f2(cy + slotHalf) +
        " A " + f2(odR) + " " + f2(odR) + " 0 1 1 " + f2(xOut) + " " + f2(cy - slotHalf) +
        " L " + f2(xIn) + " " + f2(cy - slotHalf) +
        " A " + f2(idR) + " " + f2(idR) + " 0 1 0 " + f2(xIn) + " " + f2(cy + slotHalf) + " Z";

      frontSvg =
        '<ellipse cx="' + fx + '" cy="' + f2(cy + odR + 7) + '" rx="' + f2(odR * 0.85) + '" ry="3.5" fill="#0F172A" opacity="0.1" />' +
        '<path d="' + cPath + '" fill="url(#' + gFace + ')" stroke="' + cs + '" stroke-width="1.25" stroke-linejoin="round" />';
      sideSvg = stdSideRect(sx, thkPx, odPx, idR);
    } else if (type === "FINGER SPRING") {
      const ringR = idR + (odR - idR) * 0.36;
      const ringPath = circlePath(fx, cy, ringR, true) + " " + circlePath(fx, cy, idR, false);
      let fingersSvg = "";
      for (let k = 0; k < 3; k++) {
        const a0 = (k * 120 - 80) * Math.PI / 180;
        const aMid = (k * 120 - 45) * Math.PI / 180;
        const aTip = (k * 120 - 10) * Math.PI / 180;
        const p1x = fx + (ringR - 1) * Math.cos(a0);
        const p1y = cy + (ringR - 1) * Math.sin(a0);
        const p2x = fx + odR * Math.cos(aMid);
        const p2y = cy + odR * Math.sin(aMid);
        const p3x = fx + (odR + 2) * Math.cos(aTip);
        const p3y = cy + (odR + 2) * Math.sin(aTip);
        const i3x = fx + (odR - 4) * Math.cos(aTip);
        const i3y = cy + (odR - 4) * Math.sin(aTip);
        const i2x = fx + (odR - 4.5) * Math.cos(aMid);
        const i2y = cy + (odR - 4.5) * Math.sin(aMid);
        const i1x = fx + (ringR - 1) * Math.cos(a0 + 0.32);
        const i1y = cy + (ringR - 1) * Math.sin(a0 + 0.32);
        const fPath =
          "M " + f2(p1x) + " " + f2(p1y) +
          " Q " + f2(p2x) + " " + f2(p2y) + " " + f2(p3x) + " " + f2(p3y) +
          " L " + f2(i3x) + " " + f2(i3y) +
          " Q " + f2(i2x) + " " + f2(i2y) + " " + f2(i1x) + " " + f2(i1y) + " Z";
        fingersSvg += '<path d="' + fPath + '" fill="url(#' + gFace + ')" stroke="' + cs + '" stroke-width="1.1" stroke-linejoin="round" />';
      }
      frontSvg =
        '<ellipse cx="' + fx + '" cy="' + f2(cy + odR + 7) + '" rx="' + f2(odR * 0.85) + '" ry="3.5" fill="#0F172A" opacity="0.1" />' +
        fingersSvg +
        '<path d="' + ringPath + '" fill="url(#' + gFace + ')" fill-rule="evenodd" stroke="' + cs + '" stroke-width="1.15" />';

      const earW = 5;
      sideW = thkPx + earW;
      const xL = sx - thkPx / 2;
      const xR = sx + thkPx / 2;
      sideSvg =
        stdSideRect(sx, thkPx, odPx * 0.72, idR) +
        '<path d="M ' + f2(xL) + " " + f2(cy - odR * 0.72) + " Q " + f2(xL - earW) + " " + f2(cy - odR * 0.9) + " " + f2(xR) + " " + f2(cy - odR) + '" fill="none" stroke="' + cs + '" stroke-width="2" stroke-linecap="round" />' +
        '<path d="M ' + f2(xL) + " " + f2(cy + odR * 0.72) + " Q " + f2(xL - earW) + " " + f2(cy + odR * 0.9) + " " + f2(xR) + " " + f2(cy + odR) + '" fill="none" stroke="' + cs + '" stroke-width="2" stroke-linecap="round" />';
    } else if (type === "TAP LOCK") {
      const tabW = Math.max(9, odR * 0.32);
      const tabH = Math.max(9, odR * 0.28);
      const ringPath = circlePath(fx, cy, odR, true) + " " + circlePath(fx, cy, idR, false);
      frontSvg =
        '<ellipse cx="' + fx + '" cy="' + f2(cy + odR + 7) + '" rx="' + f2(odR * 0.85) + '" ry="3.5" fill="#0F172A" opacity="0.1" />' +
        '<rect x="' + f2(fx - tabW / 2) + '" y="' + f2(cy - odR - tabH + 2) + '" width="' + f2(tabW) + '" height="' + f2(tabH) + '" rx="2" fill="url(#' + gFace + ')" stroke="' + cs + '" stroke-width="1.15" />' +
        '<rect x="' + f2(fx - tabW / 2) + '" y="' + f2(cy + odR - 2) + '" width="' + f2(tabW) + '" height="' + f2(tabH) + '" rx="2" fill="url(#' + gFace + ')" stroke="' + cs + '" stroke-width="1.15" />' +
        '<path d="' + ringPath + '" fill="url(#' + gFace + ')" fill-rule="evenodd" stroke="' + cs + '" stroke-width="1.2" />';

      sideH = odPx + tabH * 2;
      sideSvg =
        stdSideRect(sx, thkPx, odPx, idR) +
        '<rect x="' + f2(sx - thkPx / 2) + '" y="' + f2(cy - odR - tabH + 1) + '" width="' + f2(thkPx) + '" height="' + f2(tabH) + '" rx="1.2" fill="url(#' + gSide + ')" stroke="' + cs + '" stroke-width="1.1" />' +
        '<rect x="' + f2(sx - thkPx / 2) + '" y="' + f2(cy + odR - 1) + '" width="' + f2(thkPx) + '" height="' + f2(tabH) + '" rx="1.2" fill="url(#' + gSide + ')" stroke="' + cs + '" stroke-width="1.1" />';
    } else {
      /* PLAIN */
      const ringPath = circlePath(fx, cy, odR, true) + " " + circlePath(fx, cy, idR, false);
      const midR = (odR + idR) * 0.5;
      frontSvg =
        '<ellipse cx="' + fx + '" cy="' + f2(cy + odR + 7) + '" rx="' + f2(odR * 0.85) + '" ry="3.5" fill="#0F172A" opacity="0.1" />' +
        '<path d="' + ringPath + '" fill="url(#' + gFace + ')" fill-rule="evenodd" stroke="' + cs + '" stroke-width="1.2" />' +
        '<circle cx="' + fx + '" cy="' + cy + '" r="' + f2(midR) + '" fill="none" stroke="#FFFFFF" stroke-width="1.1" opacity="0.32" />';

      sideSvg = stdSideRect(sx, thkPx, odPx, idR);
    }

    /* Labels above front view and side view */
    const viewLabelY = Math.round(cy - Math.max(odR, sideH / 2) - 14);
    const viewsHeaderSvg =
      '<text x="' + fx + '" y="' + viewLabelY + '" text-anchor="middle" font-size="11" font-weight="700" fill="#476B62">Front view</text>' +
      '<text x="' + sx + '" y="' + viewLabelY + '" text-anchor="middle" font-size="11" font-weight="700" fill="#476B62">Side view</text>';

    /* Thickness dimension line below side view */
    const yThkBar = Math.round(cy + sideH / 2 + 16);
    const xThkL = f2(sx - sideW / 2);
    const xThkR = f2(sx + sideW / 2);
    const thkText = hasRealDims ? ("THK: " + thkStr + " mm") : "THK: ?";
    const thkColor = hasRealDims ? "#10302A" : "#64748B";
    const thkSvg =
      '<line x1="' + xThkL + '" y1="' + (yThkBar - 4) + '" x2="' + xThkL + '" y2="' + (yThkBar + 4) + '" stroke="' + thkColor + '" stroke-width="1.2" />' +
      '<line x1="' + xThkR + '" y1="' + (yThkBar - 4) + '" x2="' + xThkR + '" y2="' + (yThkBar + 4) + '" stroke="' + thkColor + '" stroke-width="1.2" />' +
      '<line x1="' + xThkL + '" y1="' + yThkBar + '" x2="' + xThkR + '" y2="' + yThkBar + '" stroke="' + thkColor + '" stroke-width="1.2" />' +
      '<text x="' + sx + '" y="' + (yThkBar + 15) + '" text-anchor="middle" font-size="11" font-weight="700" fill="' + thkColor + '">' + esc(thkText) + "</text>";

    /* Front view dimension summary below front view */
    const yFrontInfo = Math.round(cy + sideH / 2 + 28);
    const frontDimText = hasRealDims
      ? ("ID: " + idStr + " mm  |  OD: " + odStr + " mm")
      : (size ? ("Bolt size: " + size) : "ID / OD: ?");
    const frontDimColor = (hasRealDims || size) ? "#10302A" : "#64748B";
    const frontInfoSvg =
      '<text x="' + fx + '" y="' + yFrontInfo + '" text-anchor="middle" font-size="11" font-weight="700" fill="' + frontDimColor + '">' + esc(frontDimText) + "</text>";

    /* Bottom spec lines + optional notice when scaled from bolt size only */
    const infoBaseY = Math.max(yThkBar + 34, yFrontInfo + 18);
    const specLine =
      "Material: " + (material || "?") +
      "  |  Type: " + (type || "?") +
      (grade ? ("  |  Grade: " + grade) : "");

    let extraY = infoBaseY + 18;
    let noticeSvg = "";
    if (!hasRealDims && size) {
      noticeSvg =
        '<text x="190" y="' + extraY + '" text-anchor="middle" font-size="10.5" font-weight="600" fill="#64748B">Drawing only, not a standard size</text>';
      extraY += 16;
    }

    let machineSvg = "";
    if (machine) {
      const mLines = wrapLines("For machine: " + machine, 40);
      machineSvg = mLines.map(function (line, i) {
        return (
          '<text x="190" y="' + (extraY + i * 15) + '" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0F3B33">' +
            esc(line) +
          "</text>"
        );
      }).join("");
      extraY += mLines.length * 15;
    }

    const totalHeight = extraY + 8;

    return (
      '<svg viewBox="0 0 380 ' + totalHeight + '" shape-rendering="geometricPrecision" role="img" aria-label="Washer technical drawing">' +
        defsSvg +
        '<rect x="0" y="0" width="380" height="' + totalHeight + '" fill="#FFFFFF" />' +
        topSvg +
        viewsHeaderSvg +
        '<g class="bolt-shape-animate">' +
          frontSvg +
        "</g>" +
        '<g class="head-view-animate">' +
          sideSvg +
        "</g>" +
        thkSvg +
        frontInfoSvg +
        '<line x1="24" y1="' + (infoBaseY - 14) + '" x2="356" y2="' + (infoBaseY - 14) + '" stroke="#E2E8F0" stroke-width="1" />' +
        '<text x="190" y="' + infoBaseY + '" text-anchor="middle" font-size="11" font-weight="700" fill="#10302A">' + esc(specLine) + "</text>" +
        noticeSvg +
        machineSvg +
      "</svg>"
    );
  },

  /* Draw the Washer screen */
  renderScreen: function (container, goBack) {
    const mod = this;

    function escAttr(s) {
      return String(s)
        .replace(/&/g, "&amp;")
        .replace(/"/g, "&quot;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
    }

    function makeOptionsHtml(items, placeholderText) {
      const opts = ['<option value="">' + escAttr(placeholderText) + '</option>'];
      items.forEach(function (item) {
        opts.push('<option value="' + escAttr(item) + '">' + escAttr(item) + '</option>');
      });
      return opts.join("");
    }

    container.innerHTML =
      '<div class="item-header card-stagger" style="--card-index: 0;">' +
        '<button type="button" class="back-btn" id="washer-back-btn" aria-label="Back to Rules">' +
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
            '<button type="button" class="btn-secondary" id="washer-rebuild-btn">Rebuild</button>' +
            '<button type="button" class="btn-primary" id="washer-copy-btn">Copy</button>' +
          '</div>' +
        '</div>' +

        '<textarea id="washer-name-box" class="name-textarea" rows="2" aria-label="SAP Short Text" autocapitalize="characters" spellcheck="false" placeholder="PICK FIELDS BELOW TO BUILD NAME..."></textarea>' +

        '<div class="name-meta-row">' +
          '<span id="washer-char-counter" class="char-counter">0 / 40</span>' +
          '<p id="washer-missing-note" class="missing-note"></p>' +
        '</div>' +
      '</section>' +

      '<section class="card name-card card-stagger" style="--card-index: 2;">' +
        '<div class="name-card-top">' +
          '<h2 class="name-card-title">Long text</h2>' +
          '<div class="name-actions">' +
            '<button type="button" class="btn-secondary" id="washer-long-rebuild-btn">Rebuild</button>' +
            '<button type="button" class="btn-primary" id="washer-long-copy-btn">Copy</button>' +
          '</div>' +
        '</div>' +

        '<textarea id="washer-long-box" class="name-textarea long-textarea" rows="3" aria-label="Long text" placeholder="Pick fields below to build long text..."></textarea>' +
      '</section>' +

      '<section class="card name-card card-stagger" style="--card-index: 3;">' +
        '<div class="name-card-top">' +
          '<h2 class="name-card-title">Drawing &amp; 3D View</h2>' +
        '</div>' +
        '<div style="display: flex; gap: 1rem; flex-wrap: wrap;">' +
          '<div style="flex: 1; min-width: 260px;">' +
            '<div style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.35rem;">2D Drawing</div>' +
            '<div id="washer-drawing-frame" class="drawing-frame"></div>' +
          '</div>' +
          '<div style="flex: 1; min-width: 260px; display: flex; flex-direction: column;">' +
            '<div style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.35rem;">3D Interactive View (Rotate &amp; Zoom)</div>' +
            '<div style="position: relative; flex: 1; min-height: 240px; background: #0b1311; border-radius: 8px; overflow: hidden; border: 1px solid var(--card-border);">' +
              '<div id="washer-3d-canvas-container" style="width: 100%; height: 100%; min-height: 240px;"></div>' +
              '<div id="washer-3d-error" style="position: absolute; inset: 0; padding: 1rem; color: #f87171; font-size: 0.85rem; background: rgba(15,23,42,0.95); display: none; z-index: 10; overflow: auto;"></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>' +

      '<section class="card add-export-card card-stagger" style="--card-index: 4;">' +
        '<button type="button" class="btn-primary add-export-btn" id="washer-add-export-btn">Add to export list</button>' +
        '<p id="washer-export-feedback" class="add-export-feedback is-hidden" role="status" aria-live="polite"></p>' +
      '</section>' +

      '<section class="card card-stagger" style="--card-index: 5;">' +
        '<div class="fields-grid">' +
          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="washer-material">Material</label>' +
              '<span class="field-tag is-required">Required</span>' +
            '</div>' +
            '<select id="washer-material" class="field-control">' +
              makeOptionsHtml(mod.lists.material, "Select material") +
            '</select>' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="washer-type">Type</label>' +
              '<span class="field-tag is-required">Required</span>' +
            '</div>' +
            '<select id="washer-type" class="field-control">' +
              makeOptionsHtml(mod.lists.type, "Select type") +
            '</select>' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="washer-size">Bolt Size</label>' +
              '<span id="washer-size-tag" class="field-tag is-required">Required</span>' +
            '</div>' +
            '<select id="washer-size" class="field-control">' +
              makeOptionsHtml(mod.lists.size, "Select bolt size") +
            '</select>' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="washer-id">ID (mm)</label>' +
              '<span id="washer-id-tag" class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<input id="washer-id" type="number" step="any" min="0" inputmode="decimal" class="field-control" placeholder="e.g. 13" />' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="washer-od">OD (mm)</label>' +
              '<span id="washer-od-tag" class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<input id="washer-od" type="number" step="any" min="0" inputmode="decimal" class="field-control" placeholder="e.g. 24" />' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="washer-thk">THK (mm)</label>' +
              '<span id="washer-thk-tag" class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<input id="washer-thk" type="number" step="any" min="0" inputmode="decimal" class="field-control" placeholder="e.g. 2.5" />' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="washer-grade">Grade</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<select id="washer-grade" class="field-control">' +
              makeOptionsHtml(mod.lists.grade, "Select grade") +
            '</select>' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="washer-machine">For machine</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<input id="washer-machine" type="text" class="field-control" placeholder="e.g. PUMP" />' +
          '</div>' +
        '</div>' +
      '</section>';

    const backBtn = document.getElementById("washer-back-btn");
    const nameBox = document.getElementById("washer-name-box");
    const charCounter = document.getElementById("washer-char-counter");
    const missingNote = document.getElementById("washer-missing-note");
    const rebuildBtn = document.getElementById("washer-rebuild-btn");
    const copyBtn = document.getElementById("washer-copy-btn");
    const longBox = document.getElementById("washer-long-box");
    const longRebuildBtn = document.getElementById("washer-long-rebuild-btn");
    const longCopyBtn = document.getElementById("washer-long-copy-btn");
    const drawingFrame = document.getElementById("washer-drawing-frame");
    const addExportBtn = document.getElementById("washer-add-export-btn");
    const exportFeedback = document.getElementById("washer-export-feedback");
    const sizeTag = document.getElementById("washer-size-tag");
    const idTag = document.getElementById("washer-id-tag");
    const odTag = document.getElementById("washer-od-tag");
    const thkTag = document.getElementById("washer-thk-tag");

    const inputs = {
      material: document.getElementById("washer-material"),
      type: document.getElementById("washer-type"),
      size: document.getElementById("washer-size"),
      id: document.getElementById("washer-id"),
      od: document.getElementById("washer-od"),
      thk: document.getElementById("washer-thk"),
      grade: document.getElementById("washer-grade"),
      machine: document.getElementById("washer-machine")
    };

    function readFieldValues() {
      return {
        material: inputs.material.value,
        type: inputs.type.value,
        size: inputs.size.value,
        id: inputs.id.value,
        od: inputs.od.value,
        thk: inputs.thk.value,
        grade: inputs.grade.value,
        machine: inputs.machine.value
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

    function updateFieldTags(values) {
      const hasAllDim = Boolean(
        String(values.id || "").trim() &&
        String(values.od || "").trim() &&
        String(values.thk || "").trim()
      );
      const hasSomeDim = Boolean(
        String(values.id || "").trim() ||
        String(values.od || "").trim() ||
        String(values.thk || "").trim()
      );

      if (hasAllDim) {
        sizeTag.textContent = "Optional";
        sizeTag.className = "field-tag is-optional";
      } else {
        sizeTag.textContent = "Required";
        sizeTag.className = "field-tag is-required";
      }

      [idTag, odTag, thkTag].forEach(function (tagEl) {
        if (hasSomeDim && !hasAllDim) {
          tagEl.textContent = "Required";
          tagEl.className = "field-tag is-required";
        } else {
          tagEl.textContent = "Optional";
          tagEl.className = "field-tag is-optional";
        }
      });
    }

    function updateStatusDisplay() {
      const values = readFieldValues();
      updateFieldTags(values);

      const len = nameBox.value.length;
      const isOver = len > 40;
      const isNear = len >= 36 && !isOver;

      nameBox.classList.toggle("is-over", isOver);
      charCounter.classList.toggle("is-near", isNear);
      charCounter.classList.toggle("is-over", isOver);
      charCounter.textContent = isOver ? ("Too long: " + len + " / 40") : (len + " / 40");

      const missing = mod.getMissingRequired(values);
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
      const canvasContainer = document.getElementById("washer-3d-canvas-container");
      const errorEl = document.getElementById("washer-3d-error");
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
        fields: {
          material: String(values.material || "").trim(),
          type: String(values.type || "").trim(),
          size: String(values.size || "").trim(),
          id: String(values.id || "").trim(),
          od: String(values.od || "").trim(),
          thk: String(values.thk || "").trim(),
          grade: String(values.grade || "").trim(),
          machine: String(values.machine || "").trim()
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
