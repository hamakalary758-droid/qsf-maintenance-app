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

  /* Build technical SVG drawing for T-bolt clamp (Front View + Side View) */
  buildDrawingSvg: function (values, shortNameText) {
    const v = values || {};
    const clean = function (val) {
      return String(val || "").trim().replace(/\s+/g, " ");
    };
    const upper = function (val) {
      return clean(val).toUpperCase();
    };
    const esc = function (s) {
      return String(s)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
    };
    const f1 = function (n) {
      return Number(n).toFixed(1).replace(/\.0$/, "");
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

    const typeCode = upper(v.type);
    const isTwin = typeCode === "TWIN";
    const isSpring = typeCode === "SPRING";
    const isVBand = typeCode === "V-BAND";
    const isLined = typeCode === "LINED";

    const rawMat = v.material === "__OTHER__" ? clean(v.materialOther) : clean(v.material);
    const matKey = rawMat ? (v.material === "__OTHER__" ? "SILVER" : upper(rawMat)) : "EMPTY";
    const unit = upper(v.unit) === "IN" ? "IN" : "MM";
    const sizeMin = upper(v.sizeMin);
    const sizeMax = upper(v.sizeMax);
    const vbandSize = upper(v.vbandSize);

    const sizeLabel = isVBand
      ? ((vbandSize || "?") + unit)
      : ((sizeMin || "?") + "-" + (sizeMax || "?") + unit);

    /* Material color palettes */
    const SILVER = {
      bandStops: ["#8A97A6", "#F1F5F9", "#C5CFD9", "#8E9BAA", "#62707F"],
      bandEdge: "#3D4B5A",
      bandInner: "#556372",
      bandFillFlat: "#CBD5E1",
      bridgeFill: "#98AAB9",
      bridgeStroke: "#334155",
      plateFill: "#B7C4D0",
      plateStroke: "#334155",
      loopStops: ["#82909E", "#EEF3F8", "#BCC8D4", "#6B7B8C"],
      loopStroke: "#374554",
      boltStops: ["#7E8C9B", "#F1F5F9", "#C4CFD9", "#697787"],
      boltStroke: "#334155",
      nutFill: "#C7D2DD",
      nutTop: "#ECF1F6",
      nutBot: "#94A2B1",
      nutStroke: "#334155",
      threadLine: "#475569"
    };
    const SS_CS = {
      bandStops: SILVER.bandStops,
      bandEdge: SILVER.bandEdge,
      bandInner: SILVER.bandInner,
      bandFillFlat: SILVER.bandFillFlat,
      bridgeFill: SILVER.bridgeFill,
      bridgeStroke: SILVER.bridgeStroke,
      plateFill: SILVER.plateFill,
      plateStroke: SILVER.plateStroke,
      loopStops: SILVER.loopStops,
      loopStroke: SILVER.loopStroke,
      /* Zinc-plated steel silver bolt & nut for SS 304/CS (never black) */
      boltStops: ["#5E6E7F", "#CFD9E3", "#96A5B5", "#4D5C6D"],
      boltStroke: "#2D3B4A",
      nutFill: "#96A5B5",
      nutTop: "#C5D1DD",
      nutBot: "#6C7C8E",
      nutStroke: "#2D3B4A",
      threadLine: "#334155"
    };
    const MS_ZP = {
      bandStops: ["#5E7791", "#CFE0F0", "#91AAC4", "#5F7893", "#40566D"],
      bandEdge: "#2D4257",
      bandInner: "#3F5872",
      bandFillFlat: "#9CB4CC",
      bridgeFill: "#7A95B0",
      bridgeStroke: "#243649",
      plateFill: "#97B0C9",
      plateStroke: "#243649",
      loopStops: ["#58718C", "#C5D8EB", "#87A1BC", "#455B73"],
      loopStroke: "#2B3E54",
      boltStops: ["#5A738D", "#D1E2F2", "#93ACC6", "#4B647E"],
      boltStroke: "#243649",
      nutFill: "#8CA6BF",
      nutTop: "#B9CDE0",
      nutBot: "#5D7690",
      nutStroke: "#243649",
      threadLine: "#2B3E54"
    };
    const EMPTY_MAT = {
      bandStops: ["#C8D1DC", "#F5F7FA", "#E3E8EE", "#CFD7E1", "#B5C0CC"],
      bandEdge: "#7A8899",
      bandInner: "#8B98A8",
      bandFillFlat: "#E2E8F0",
      bridgeFill: "#C7D2DE",
      bridgeStroke: "#64748B",
      plateFill: "#D8E0E8",
      plateStroke: "#64748B",
      loopStops: ["#C2CCD8", "#F1F5F9", "#DCE3EB", "#AEB9C7"],
      loopStroke: "#728091",
      boltStops: ["#B8C3D0", "#EEF2F6", "#D2DBE5", "#A4B1C0"],
      boltStroke: "#64748B",
      nutFill: "#D5DDE6",
      nutTop: "#ECF0F4",
      nutBot: "#B4C0CE",
      nutStroke: "#64748B",
      threadLine: "#7A8899"
    };

    let pal = SILVER;
    if (matKey === "EMPTY") {
      pal = EMPTY_MAT;
    } else if (matKey === "SS 304/CS") {
      pal = SS_CS;
    } else if (matKey === "MS ZP") {
      pal = MS_ZP;
    }

    /* Unique-prefix SVG gradients (safe for full-screen clone & image/PDF export) */
    const defs =
      '<defs>' +
        '<linearGradient id="tbc-band-v" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="' + pal.bandStops[0] + '" />' +
          '<stop offset="22%" stop-color="' + pal.bandStops[1] + '" />' +
          '<stop offset="50%" stop-color="' + pal.bandStops[2] + '" />' +
          '<stop offset="78%" stop-color="' + pal.bandStops[3] + '" />' +
          '<stop offset="100%" stop-color="' + pal.bandStops[4] + '" />' +
        '</linearGradient>' +
        '<linearGradient id="tbc-band-h" x1="0" y1="0" x2="1" y2="0">' +
          '<stop offset="0%" stop-color="' + pal.bandStops[0] + '" />' +
          '<stop offset="28%" stop-color="' + pal.bandStops[1] + '" />' +
          '<stop offset="58%" stop-color="' + pal.bandStops[2] + '" />' +
          '<stop offset="85%" stop-color="' + pal.bandStops[3] + '" />' +
          '<stop offset="100%" stop-color="' + pal.bandStops[4] + '" />' +
        '</linearGradient>' +
        '<linearGradient id="tbc-bolt-v" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="' + pal.boltStops[0] + '" />' +
          '<stop offset="30%" stop-color="' + pal.boltStops[1] + '" />' +
          '<stop offset="68%" stop-color="' + pal.boltStops[2] + '" />' +
          '<stop offset="100%" stop-color="' + pal.boltStops[3] + '" />' +
        '</linearGradient>' +
        '<linearGradient id="tbc-loop-v" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="' + pal.loopStops[1] + '" />' +
          '<stop offset="48%" stop-color="' + pal.loopStops[2] + '" />' +
          '<stop offset="100%" stop-color="' + pal.loopStops[3] + '" />' +
        '</linearGradient>' +
        '<linearGradient id="tbc-ring-g" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0%" stop-color="' + pal.bandStops[1] + '" />' +
          '<stop offset="40%" stop-color="' + pal.bandStops[2] + '" />' +
          '<stop offset="75%" stop-color="' + pal.bandStops[0] + '" />' +
          '<stop offset="100%" stop-color="' + pal.bandStops[4] + '" />' +
        '</linearGradient>' +
      '</defs>';

    /* Helper for numbered callout balloon + leader line */
    function balloon(bx, by, num, tx, ty) {
      const dx = tx - bx;
      const dy = ty - by;
      const dist = Math.sqrt(dx * dx + dy * dy) || 1;
      const sx = bx + (dx / dist) * 9;
      const sy = by + (dy / dist) * 9;
      return (
        '<line x1="' + f1(sx) + '" y1="' + f1(sy) + '" x2="' + f1(tx) + '" y2="' + f1(ty) + '" stroke="#10302A" stroke-width="1" stroke-linecap="round" />' +
        '<circle cx="' + f1(tx) + '" cy="' + f1(ty) + '" r="1.9" fill="#10302A" stroke="#FFFFFF" stroke-width="0.7" />' +
        '<circle cx="' + f1(bx) + '" cy="' + f1(by) + '" r="9" fill="#FFFFFF" stroke="#10302A" stroke-width="1.25" />' +
        '<text x="' + f1(bx) + '" y="' + f1(by + 3.6) + '" text-anchor="middle" font-size="10.2" font-weight="700" fill="#10302A">' + num + '</text>'
      );
    }

    /* Polar to Cartesian helper (0 deg = +X, -90 deg = top) */
    function pt(cx, cy, r, deg) {
      const rad = deg * Math.PI / 180;
      return { x: cx + Math.cos(rad) * r, y: cy + Math.sin(rad) * r };
    }

    /* Thick arc path (ring sector) from a1 to a2 clockwise */
    function ringArcPath(cx, cy, rOut, rIn, a1, a2) {
      const p1 = pt(cx, cy, rOut, a1);
      const p2 = pt(cx, cy, rOut, a2);
      const p3 = pt(cx, cy, rIn, a2);
      const p4 = pt(cx, cy, rIn, a1);
      const large = ((a2 - a1 + 360) % 360) > 180 ? 1 : 0;
      return (
        "M " + f1(p1.x) + " " + f1(p1.y) +
        " A " + rOut + " " + rOut + " 0 " + large + " 1 " + f1(p2.x) + " " + f1(p2.y) +
        " L " + f1(p3.x) + " " + f1(p3.y) +
        " A " + rIn + " " + rIn + " 0 " + large + " 0 " + f1(p4.x) + " " + f1(p4.y) +
        " Z"
      );
    }

    /* Hex nut face helper for Side View */
    function hexPoints(cx, cy, r) {
      const pts = [];
      for (let i = 0; i < 6; i++) {
        const p = pt(cx, cy, r, i * 60 - 30);
        pts.push(f1(p.x) + "," + f1(p.y));
      }
      return pts.join(" ");
    }

    /* ----- TOP SHORT TEXT (wrapped, never cut off) ----- */
    const topText = clean(shortNameText);
    const topLines = topText ? wrapLines(topText, 34) : ["NEW T-BOLT CLAMP"];
    const topColor = topText ? "#10302A" : "#94A3B8";
    const topShift = Math.max(0, topLines.length - 1) * 16;

    const topSvg = topLines.map(function (line, i) {
      const y = 23 + i * 16;
      return (
        '<text x="190" y="' + y + '" text-anchor="middle" font-size="13" font-weight="700" fill="' + topColor + '">' +
          esc(line) +
        '</text>'
      );
    }).join("");

    /* ----- LAYOUT ANCHORS ----- */
    const headerY = 50 + topShift;
    const fcx = 116;          // Front view center X
    const scx = 300;          // Side view center X
    const cy = headerY + 114; // Ring / band center Y
    const rOut = 52;
    const rIn = 45;
    const gapHalfDeg = isSpring ? 27 : 18; // gap at top (-90 deg)
    const gapStartDeg = -90 + gapHalfDeg;  // clockwise right end of ring
    const gapEndDeg = -90 - gapHalfDeg + 360; // clockwise left end of ring

    const boltY = cy - 64;
    const loopDx = isSpring ? 33 : 22;
    const txL = fcx - loopDx;
    const txR = fcx + loopDx;
    const loopOuterR = 9.5;
    const nutX = txR + 11.5;
    const nutW = 12.5;
    const nutH = 15;
    const boltTailEnd = nutX + nutW + 10;

    let frontSvg = "";
    let sideSvg = "";

    /* ----- DEDICATED TWIN T-BOLT CLAMP 2D DRAWING (2 wrapped half bands, slotted side plates, opposite bolts) ----- */
    if (isTwin) {
      const tfx = 114;
      const tsx = 298;
      const tcy = headerY + 124;
      const trOut = 42;
      const trIn = 36;
      const tGapDeg = 20;
      const tBoltOff = 51; // distance from center to top/bottom bolt axis
      const tLoopDx = 17.5;
      const tTrunR = 7.4;
      const tLoopOutR = 10.6;
      const tHeadW = 10.2;
      const tHeadH = 11.4;
      const tTailExt = 13;

      const tDivTop = headerY - 12;
      const tDivBot = tcy + tBoltOff + 24;
      const tHeaders =
        '<line x1="224" y1="' + tDivTop + '" x2="224" y2="' + tDivBot + '" stroke="#E2E8F0" stroke-width="1" stroke-dasharray="3 3" />' +
        '<text x="' + tfx + '" y="' + headerY + '" text-anchor="middle" font-size="10.5" font-weight="700" letter-spacing="0.8" fill="#64748B">FRONT VIEW</text>' +
        '<text x="' + tsx + '" y="' + headerY + '" text-anchor="middle" font-size="10.5" font-weight="700" letter-spacing="0.8" fill="#64748B">SIDE VIEW</text>' +
        '<text x="' + tsx + '" y="' + (headerY + 12) + '" text-anchor="middle" font-size="9" font-weight="600" fill="#64748B">(2 half rings, 180°)</text>';

      let tFront = "";
      let tSide = "";

      /* Contact shadow beneath bottom bolt assembly */
      tFront += '<ellipse cx="' + tfx + '" cy="' + (tcy + tBoltOff + 18) + '" rx="34" ry="3.5" fill="#0F172A" opacity="0.09" />';

      /* Outer rounded-end side plate silhouette behind the band (running top bolt to bottom bolt) */
      const tpLobeR = tLoopOutR + 2.4;
      const tpOutR = trOut + 3.2;
      const tpTopY = tcy - tBoltOff;
      const tpBotY = tcy + tBoltOff;
      const tpBandA = 0.44;
      const sidePlateD =
        "M " + f1(tfx + tpOutR * Math.cos(-tpBandA)) + " " + f1(tcy + tpOutR * Math.sin(-tpBandA)) +
        " A " + f1(tpOutR) + " " + f1(tpOutR) + " 0 0 1 " + f1(tfx + tpOutR * Math.cos(tpBandA)) + " " + f1(tcy + tpOutR * Math.sin(tpBandA)) +
        " L " + f1(tfx + tLoopDx + tpLobeR) + " " + f1(tpBotY) +
        " A " + f1(tpLobeR) + " " + f1(tpLobeR) + " 0 0 1 " + f1(tfx + tLoopDx) + " " + f1(tpBotY + tpLobeR) +
        " L " + f1(tfx - tLoopDx) + " " + f1(tpBotY + tpLobeR) +
        " A " + f1(tpLobeR) + " " + f1(tpLobeR) + " 0 0 1 " + f1(tfx - tLoopDx - tpLobeR) + " " + f1(tpBotY) +
        " L " + f1(tfx + tpOutR * Math.cos(Math.PI - tpBandA)) + " " + f1(tcy + tpOutR * Math.sin(Math.PI - tpBandA)) +
        " A " + f1(tpOutR) + " " + f1(tpOutR) + " 0 0 1 " + f1(tfx + tpOutR * Math.cos(Math.PI + tpBandA)) + " " + f1(tcy + tpOutR * Math.sin(Math.PI + tpBandA)) +
        " L " + f1(tfx - tLoopDx - tpLobeR) + " " + f1(tpTopY) +
        " A " + f1(tpLobeR) + " " + f1(tpLobeR) + " 0 0 1 " + f1(tfx - tLoopDx) + " " + f1(tpTopY - tpLobeR) +
        " L " + f1(tfx + tLoopDx) + " " + f1(tpTopY - tpLobeR) +
        " A " + f1(tpLobeR) + " " + f1(tpLobeR) + " 0 0 1 " + f1(tfx + tLoopDx + tpLobeR) + " " + f1(tpTopY) +
        " Z";
      tFront += '<path d="' + sidePlateD + '" fill="' + pal.plateFill + '" stroke="' + pal.plateStroke + '" stroke-width="1.2" stroke-linejoin="round" />';

      /* Punch open central bore circle inside side plate */
      tFront += '<circle cx="' + tfx + '" cy="' + tcy + '" r="' + trIn + '" fill="#FFFFFF" stroke="' + pal.plateStroke + '" stroke-width="0.9" />';

      /* Two long rounded horizontal slots on the side plate (where the bolts pass) */
      const tSlotR = 6.2;
      [tpTopY, tpBotY].forEach(function (sy) {
        tFront +=
          '<rect x="' + f1(tfx - tLoopDx - tSlotR) + '" y="' + f1(sy - tSlotR) + '" width="' + f1((tLoopDx + tSlotR) * 2) + '" height="' + f1(tSlotR * 2) + '" rx="' + f1(tSlotR) + '" fill="#E2E8F0" stroke="' + pal.plateStroke + '" stroke-width="1" />';
      });

      /* Two prominent curved bridge plates (top -90° and bottom +90°) tucked under each gap */
      const tBrSpan = tGapDeg + 25;
      tFront +=
        '<path d="' + ringArcPath(tfx, tcy, trIn + 1.0, trIn - 4.2, -90 - tBrSpan, -90 + tBrSpan) + '" fill="' + pal.bridgeFill + '" stroke="' + pal.bridgeStroke + '" stroke-width="1.25" stroke-linejoin="round" />' +
        '<path d="' + ringArcPath(tfx, tcy, trIn + 1.0, trIn - 4.2, 90 - tBrSpan, 90 + tBrSpan) + '" fill="' + pal.bridgeFill + '" stroke="' + pal.bridgeStroke + '" stroke-width="1.25" stroke-linejoin="round" />';

      /* Two integral single-piece wrapped half-bands (left half and right half), each wrapping its trunnions */
      function wrappedHalfBandPath(sideSign) {
        const s = sideSign; // +1 right, -1 left
        const txL = tfx + s * tLoopDx;
        const aTopOut = s === 1 ? (-90 + tGapDeg + 14) : (270 - tGapDeg - 14);
        const aBotOut = s === 1 ? (90 - tGapDeg - 14) : (90 + tGapDeg + 14);
        const aTopIn = s === 1 ? (-90 + tGapDeg) : (270 - tGapDeg);
        const aBotIn = s === 1 ? (90 - tGapDeg) : (90 + tGapDeg);
        const pOutTop = pt(tfx, tcy, trOut, aTopOut);
        const pOutBot = pt(tfx, tcy, trOut, aBotOut);
        const pInTop = pt(tfx, tcy, trIn, aTopIn);
        const pInBot = pt(tfx, tcy, trIn, aBotIn);
        const swOut = s === 1 ? 0 : 1;
        const swIn = s === 1 ? 1 : 0;
        return (
          "M " + f1(pOutBot.x) + " " + f1(pOutBot.y) +
          " A " + trOut + " " + trOut + " 0 0 " + swOut + " " + f1(pOutTop.x) + " " + f1(pOutTop.y) +
          " L " + f1(txL + s * tLoopOutR) + " " + f1(tpTopY) +
          " A " + tLoopOutR + " " + tLoopOutR + " 0 0 " + swOut + " " + f1(txL - s * tLoopOutR) + " " + f1(tpTopY) +
          " L " + f1(pInTop.x) + " " + f1(pInTop.y) +
          " A " + trIn + " " + trIn + " 0 0 " + swIn + " " + f1(pInBot.x) + " " + f1(pInBot.y) +
          " L " + f1(txL - s * tLoopOutR) + " " + f1(tpBotY) +
          " A " + tLoopOutR + " " + tLoopOutR + " 0 0 " + swOut + " " + f1(txL + s * tLoopOutR) + " " + f1(tpBotY) +
          " Z"
        );
      }
      tFront +=
        '<path d="' + wrappedHalfBandPath(1) + '" fill="url(#tbc-ring-g)" stroke="' + pal.bandEdge + '" stroke-width="1.25" stroke-linejoin="round" />' +
        '<path d="' + wrappedHalfBandPath(-1) + '" fill="url(#tbc-ring-g)" stroke="' + pal.bandEdge + '" stroke-width="1.25" stroke-linejoin="round" />';

      /* Outer specular highlights on both half rings */
      [[-90 + tGapDeg + 16, 90 - tGapDeg - 16], [90 + tGapDeg + 16, 270 - tGapDeg - 16]].forEach(function (arc) {
        const s0 = pt(tfx, tcy, trOut - 1.9, arc[0]);
        const s1 = pt(tfx, tcy, trOut - 1.9, arc[1]);
        tFront += '<path d="M ' + f1(s0.x) + ' ' + f1(s0.y) + ' A ' + (trOut - 1.9) + ' ' + (trOut - 1.9) + ' 0 0 1 ' + f1(s1.x) + ' ' + f1(s1.y) + '" fill="none" stroke="#FFFFFF" stroke-width="1.15" opacity="0.5" stroke-linecap="round" />';
      });

      /* Draw both opposite bolt assemblies: sZ = -1 (top, head on LEFT), sZ = +1 (bottom, head on RIGHT) */
      [{ sZ: -1, headLeft: true }, { sZ: 1, headLeft: false }].forEach(function (asm) {
        const by = tcy + asm.sZ * tBoltOff;
        const txL2 = tfx - tLoopDx;
        const txR2 = tfx + tLoopDx;

        /* Socket-head (Allen) bolt shaft + threaded end (NO hex nut, NO Allen key) */
        const shaftH = 5.6;
        const sY = by - shaftH / 2;
        const headX = asm.headLeft ? (txL2 - tLoopOutR - tHeadW + 0.6) : (txR2 + tLoopOutR - 0.6);
        const sStart = asm.headLeft ? (txL2 - tLoopOutR + 1) : (txL2 - tLoopOutR - tTailExt);
        const sEnd = asm.headLeft ? (txR2 + tLoopOutR + tTailExt) : (txR2 + tLoopOutR - 1);

        tFront +=
          '<rect x="' + f1(sStart) + '" y="' + f1(sY) + '" width="' + f1(sEnd - sStart) + '" height="' + shaftH + '" rx="1.2" fill="url(#tbc-bolt-v)" stroke="' + pal.boltStroke + '" stroke-width="1" />';

        /* Thread ticks across gap and on exposed threaded end */
        for (let txTick = txL2 + tLoopOutR + 1; txTick < txR2 - tLoopOutR - 0.5; txTick += 2.8) {
          tFront += '<line x1="' + f1(txTick) + '" y1="' + f1(sY + 0.6) + '" x2="' + f1(txTick - 1.2) + '" y2="' + f1(sY + shaftH - 0.6) + '" stroke="' + pal.threadLine + '" stroke-width="0.7" opacity="0.75" />';
        }
        const tailStart = asm.headLeft ? (txR2 + tLoopOutR + 1.5) : (txL2 - tLoopOutR - tTailExt + 1.6);
        const tailEnd = asm.headLeft ? (sEnd - 1.2) : (txL2 - tLoopOutR - 1.2);
        for (let txTick = tailStart; txTick < tailEnd; txTick += 2.6) {
          tFront += '<line x1="' + f1(txTick) + '" y1="' + f1(sY + 0.6) + '" x2="' + f1(txTick - 1.2) + '" y2="' + f1(sY + shaftH - 0.6) + '" stroke="' + pal.threadLine + '" stroke-width="0.75" opacity="0.85" />';
        }

        /* Round trunnion pins seated snugly inside the integral wrapped loops */
        [txL2, txR2].forEach(function (txP) {
          tFront +=
            '<circle cx="' + f1(txP) + '" cy="' + f1(by) + '" r="' + tTrunR + '" fill="url(#tbc-bolt-v)" stroke="' + pal.boltStroke + '" stroke-width="1.1" />' +
            '<circle cx="' + f1(txP) + '" cy="' + f1(by) + '" r="2.2" fill="' + pal.boltStroke + '" opacity="0.32" />';
        });

        /* Cylindrical Allen socket head with recessed inner dark edge hint */
        tFront +=
          '<rect x="' + f1(headX) + '" y="' + f1(by - tHeadH / 2) + '" width="' + tHeadW + '" height="' + tHeadH + '" rx="1.8" fill="url(#tbc-bolt-v)" stroke="' + pal.boltStroke + '" stroke-width="1.15" />' +
          '<rect x="' + f1(asm.headLeft ? headX + 1.2 : headX + tHeadW - 4.0) + '" y="' + f1(by - 2.4) + '" width="2.8" height="4.8" rx="0.6" fill="' + pal.boltStroke + '" opacity="0.48" />';
      });

      /* Inside-the-ring dimension line & size label */
      const tDimR = trIn - 5;
      const tDimL = tfx - tDimR + 2;
      const tDimRgt = tfx + tDimR - 2;
      const tFontSize = sizeLabel.length > 13 ? 6.8 : (sizeLabel.length > 10 ? 7.8 : (sizeLabel.length > 7 ? 8.8 : 9.6));
      const tPillW = Math.min(tDimR * 2 - 10, Math.max(36, Math.round(sizeLabel.length * tFontSize * 0.68 + 8)));
      tFront +=
        '<line x1="' + f1(tDimL) + '" y1="' + f1(tcy) + '" x2="' + f1(tDimRgt) + '" y2="' + f1(tcy) + '" stroke="#10302A" stroke-width="1" />' +
        '<polygon points="' + f1(tDimL) + ',' + f1(tcy) + ' ' + f1(tDimL + 5) + ',' + f1(tcy - 2.4) + ' ' + f1(tDimL + 5) + ',' + f1(tcy + 2.4) + '" fill="#10302A" />' +
        '<polygon points="' + f1(tDimRgt) + ',' + f1(tcy) + ' ' + f1(tDimRgt - 5) + ',' + f1(tcy - 2.4) + ' ' + f1(tDimRgt - 5) + ',' + f1(tcy + 2.4) + '" fill="#10302A" />' +
        '<rect x="' + f1(tfx - tPillW / 2) + '" y="' + f1(tcy - 7.5) + '" width="' + tPillW + '" height="15" rx="3" fill="#FFFFFF" />' +
        '<text x="' + tfx + '" y="' + f1(tcy + tFontSize * 0.36) + '" text-anchor="middle" font-size="' + tFontSize + '" font-weight="700" fill="#10302A">' + esc(sizeLabel) + '</text>';

      /* Callout balloons on Front View */
      tFront += balloon(28, tcy - tBoltOff, 2, tfx - tLoopDx - tLoopOutR - tHeadW, tcy - tBoltOff);
      tFront += balloon(200, tcy - tBoltOff + 2, 3, tfx + tLoopDx + 1, tcy - tBoltOff);
      const tBandPt = pt(tfx, tcy, (trOut + trIn) / 2, 18);
      tFront += balloon(198, tcy + 24, 1, tBandPt.x, tBandPt.y);
      const tBrPt = pt(tfx, tcy, trIn - 2.2, -90);
      tFront += balloon(32, tcy - 22, 5, tBrPt.x - 10, tBrPt.y + 1);
      tFront += balloon(28, tcy + tBoltOff, 4, tfx - tLoopDx - tpLobeR, tcy + tBoltOff);

      /* ----- SIDE VIEW (two half rings, rounded-end side plates on both edges, central bolt slot) ----- */
      const tbw = 60;
      const tPlateW = 6.5;
      const tbx0 = tsx - tbw / 2;
      const tbyTop = tcy - trOut;
      const tbyBot = tcy + trOut;
      const tSlotW = 16;
      const tEarW = (tbw - tSlotW) / 2;
      const tPlateTop = tcy - tBoltOff - tpLobeR;
      const tPlateBot = tcy + tBoltOff + tpLobeR;

      tSide += '<ellipse cx="' + tsx + '" cy="' + (tcy + tBoltOff + 18) + '" rx="' + f1(tbw / 2 + tPlateW + 6) + '" ry="3.5" fill="#0F172A" opacity="0.09" />';

      /* Cylindrical band body */
      tSide +=
        '<rect x="' + f1(tbx0) + '" y="' + f1(tbyTop) + '" width="' + tbw + '" height="' + f1(tbyBot - tbyTop) + '" rx="1.5" fill="url(#tbc-band-v)" stroke="' + pal.bandEdge + '" stroke-width="1.25" />' +
        '<line x1="' + f1(tbx0 + 3) + '" y1="' + f1(tbyTop + 2) + '" x2="' + f1(tbx0 + 3) + '" y2="' + f1(tbyBot - 2) + '" stroke="#FFFFFF" stroke-width="1" opacity="0.45" />' +
        '<line x1="' + f1(tbx0 + tbw - 3) + '" y1="' + f1(tbyTop + 2) + '" x2="' + f1(tbx0 + tbw - 3) + '" y2="' + f1(tbyBot - 2) + '" stroke="' + pal.bandEdge + '" stroke-width="0.8" opacity="0.35" />';

      /* Top and Bottom opposite assemblies showing two wrapped ears + central slot + trunnion + bolt end */
      [{ sZ: -1, showHead: true }, { sZ: 1, showHead: false }].forEach(function (asm) {
        const yEdge = asm.sZ === -1 ? tbyTop : tbyBot;
        const lH = 20;
        const lTop = asm.sZ === -1 ? (yEdge - lH + 3) : (yEdge - 3);
        const midY = lTop + lH / 2;

        /* Round trunnion pin visible across full width including inside open center slot and past side plates */
        tSide +=
          '<rect x="' + f1(tbx0 - tPlateW - 2.2) + '" y="' + f1(midY - 5.0) + '" width="' + f1(tbw + tPlateW * 2 + 4.4) + '" height="10.0" rx="2" fill="url(#tbc-bolt-v)" stroke="' + pal.boltStroke + '" stroke-width="1" />';

        /* Left & right integral rolled band ears framing the open central slot */
        [tbx0, tbx0 + tEarW + tSlotW].forEach(function (ex) {
          tSide +=
            '<rect x="' + f1(ex) + '" y="' + f1(lTop) + '" width="' + f1(tEarW) + '" height="' + lH + '" rx="3.5" fill="url(#tbc-loop-v)" stroke="' + pal.loopStroke + '" stroke-width="1.2" />' +
            '<line x1="' + f1(ex + 3) + '" y1="' + f1(lTop + 3.5) + '" x2="' + f1(ex + tEarW - 3) + '" y2="' + f1(lTop + 3.5) + '" stroke="#FFFFFF" stroke-width="1.1" opacity="0.48" stroke-linecap="round" />';
        });

        /* Central bolt shaft end inside the open slot (top: Allen head with hex socket; bottom: threaded end) */
        if (asm.showHead) {
          tSide +=
            '<circle cx="' + tsx + '" cy="' + f1(midY) + '" r="6.4" fill="url(#tbc-bolt-v)" stroke="' + pal.boltStroke + '" stroke-width="1.1" />' +
            '<polygon points="' + hexPoints(tsx, midY, 3.5) + '" fill="' + pal.boltStroke + '" opacity="0.55" />';
        } else {
          tSide +=
            '<circle cx="' + tsx + '" cy="' + f1(midY) + '" r="4.6" fill="url(#tbc-bolt-v)" stroke="' + pal.boltStroke + '" stroke-width="1.05" />' +
            '<circle cx="' + tsx + '" cy="' + f1(midY) + '" r="2.8" fill="none" stroke="' + pal.threadLine + '" stroke-width="0.7" stroke-dasharray="1.8 1.2" />';
        }
      });

      /* Rounded-end side plates running from top bolt to bottom bolt on BOTH edges */
      [tbx0 - tPlateW + 0.5, tbx0 + tbw - 0.5].forEach(function (px) {
        tSide +=
          '<rect x="' + f1(px) + '" y="' + f1(tPlateTop) + '" width="' + f1(tPlateW) + '" height="' + f1(tPlateBot - tPlateTop) + '" rx="' + f1(tPlateW / 2) + '" fill="' + pal.plateFill + '" stroke="' + pal.plateStroke + '" stroke-width="1.15" />' +
          '<rect x="' + f1(px + 1.2) + '" y="' + f1(tcy - tBoltOff - 4.8) + '" width="' + f1(tPlateW - 2.4) + '" height="9.6" rx="1.6" fill="url(#tbc-bolt-v)" stroke="' + pal.boltStroke + '" stroke-width="0.8" />' +
          '<rect x="' + f1(px + 1.2) + '" y="' + f1(tcy + tBoltOff - 4.8) + '" width="' + f1(tPlateW - 2.4) + '" height="9.6" rx="1.6" fill="url(#tbc-bolt-v)" stroke="' + pal.boltStroke + '" stroke-width="0.8" />';
      });

      /* Side View band-width dimension arrows underneath */
      const tSwDimY = tPlateBot + 14;
      const tLeftEdge = tbx0 - tPlateW;
      const tRightEdge = tbx0 + tbw + tPlateW;
      tSide +=
        '<line x1="' + f1(tLeftEdge) + '" y1="' + f1(tPlateBot + 3) + '" x2="' + f1(tLeftEdge) + '" y2="' + f1(tSwDimY + 4) + '" stroke="#94A3B8" stroke-width="0.8" />' +
        '<line x1="' + f1(tRightEdge) + '" y1="' + f1(tPlateBot + 3) + '" x2="' + f1(tRightEdge) + '" y2="' + f1(tSwDimY + 4) + '" stroke="#94A3B8" stroke-width="0.8" />' +
        '<line x1="' + f1(tLeftEdge) + '" y1="' + f1(tSwDimY) + '" x2="' + f1(tRightEdge) + '" y2="' + f1(tSwDimY) + '" stroke="#10302A" stroke-width="0.95" />' +
        '<polygon points="' + f1(tLeftEdge) + ',' + f1(tSwDimY) + ' ' + f1(tLeftEdge + 5) + ',' + f1(tSwDimY - 2.3) + ' ' + f1(tLeftEdge + 5) + ',' + f1(tSwDimY + 2.3) + '" fill="#10302A" />' +
        '<polygon points="' + f1(tRightEdge) + ',' + f1(tSwDimY) + ' ' + f1(tRightEdge - 5) + ',' + f1(tSwDimY - 2.3) + ' ' + f1(tRightEdge - 5) + ',' + f1(tSwDimY + 2.3) + '" fill="#10302A" />' +
        '<text x="' + tsx + '" y="' + f1(tSwDimY + 13) + '" text-anchor="middle" font-size="9.5" font-weight="600" fill="#64748B">Twin band width</text>';

      /* Parts list box */
      const tLegendItems = [
        ["1", "Band (2 wrapped halves)"],
        ["2", "Socket-head bolt"],
        ["3", "Round trunnion"],
        ["4", "Side plate (slotted)"],
        ["5", "Bridge plate"]
      ];
      const tRows = Math.ceil(tLegendItems.length / 2);
      const tLegendY = tSwDimY + 24;
      const tLegendH = 30 + tRows * 21;
      let tLegendSvg =
        '<rect x="16" y="' + tLegendY + '" width="348" height="' + tLegendH + '" rx="8" fill="#F8FAFC" stroke="#E2E8F0" stroke-width="1" />' +
        '<text x="28" y="' + (tLegendY + 17) + '" font-size="9.5" font-weight="700" letter-spacing="0.8" fill="#64748B">PARTS</text>';
      tLegendItems.forEach(function (item, idx) {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const lx = col === 0 ? 36 : 202;
        const ly = tLegendY + 37 + row * 21;
        tLegendSvg +=
          '<circle cx="' + lx + '" cy="' + (ly - 3) + '" r="8" fill="#FFFFFF" stroke="#10302A" stroke-width="1.15" />' +
          '<text x="' + lx + '" y="' + (ly + 0.5) + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="#10302A">' + item[0] + '</text>' +
          '<text x="' + (lx + 14) + '" y="' + (ly + 0.5) + '" font-size="11" font-weight="500" fill="#1E293B">' + esc(item[1]) + '</text>';
      });
      const tTotalH = tLegendY + tLegendH + 14;
      const tAria = esc((topText || "Twin T-bolt clamp") + " technical drawing");
      return (
        '<svg viewBox="0 0 380 ' + tTotalH + '" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" shape-rendering="geometricPrecision" role="img" aria-label="' + tAria + '">' +
          defs +
          '<rect x="0" y="0" width="380" height="' + tTotalH + '" fill="#FFFFFF" />' +
          topSvg +
          tHeaders +
          tFront +
          tSide +
          tLegendSvg +
        '</svg>'
      );
    }

    /* Subtle section divider & view headings */
    const divTop = headerY - 12;
    const divBot = cy + rOut + 26;
    const viewHeadersSvg =
      '<line x1="226" y1="' + divTop + '" x2="226" y2="' + divBot + '" stroke="#E2E8F0" stroke-width="1" stroke-dasharray="3 3" />' +
      '<text x="' + fcx + '" y="' + headerY + '" text-anchor="middle" font-size="10.5" font-weight="700" letter-spacing="0.8" fill="#64748B">FRONT VIEW</text>' +
      '<text x="' + scx + '" y="' + headerY + '" text-anchor="middle" font-size="10.5" font-weight="700" letter-spacing="0.8" fill="#64748B">SIDE VIEW</text>' +
      (isVBand ? '<text x="' + scx + '" y="' + (headerY + 12) + '" text-anchor="middle" font-size="9" font-weight="600" fill="#64748B">(V-section)</text>' : '') +
      (isTwin ? '<text x="' + scx + '" y="' + (headerY + 12) + '" text-anchor="middle" font-size="9" font-weight="600" fill="#64748B">(2 bolts)</text>' : '');

    /* ----- FRONT VIEW ----- */
    /* Soft contact shadow beneath the ring */
    frontSvg += '<ellipse cx="' + fcx + '" cy="' + (cy + rOut + 6) + '" rx="38" ry="3.8" fill="#0F172A" opacity="0.09" />';

    /* Rubber liner inside the ring (behind bridge and band) for LINED */
    if (isLined) {
      frontSvg +=
        '<circle cx="' + fcx + '" cy="' + cy + '" r="42.4" fill="none" stroke="#252B33" stroke-width="5.2" />' +
        '<circle cx="' + fcx + '" cy="' + cy + '" r="44.8" fill="none" stroke="#111827" stroke-width="0.9" />' +
        '<circle cx="' + fcx + '" cy="' + cy + '" r="39.8" fill="none" stroke="#4B5563" stroke-width="0.9" opacity="0.7" />';
    }

    /* Bridge strip (saddle) tucked directly under the top gap */
    const brSpanDeg = gapHalfDeg + 15;
    const bridgePath = ringArcPath(fcx, cy, rIn + 1.2, rIn - 2.6, -90 - brSpanDeg, -90 + brSpanDeg);
    frontSvg += '<path d="' + bridgePath + '" fill="' + pal.bridgeFill + '" stroke="' + pal.bridgeStroke + '" stroke-width="1" stroke-linejoin="round" />';

    /* Main steel circular band with top gap */
    const mainBandPath = ringArcPath(fcx, cy, rOut, rIn, gapStartDeg, gapEndDeg);
    frontSvg += '<path d="' + mainBandPath + '" fill="url(#tbc-ring-g)" stroke="' + pal.bandEdge + '" stroke-width="1.25" stroke-linejoin="round" />';

    /* Inner metallic specular rim highlight on the band */
    const specStart = pt(fcx, cy, rOut - 2.1, gapStartDeg + 4);
    const specEnd = pt(fcx, cy, rOut - 2.1, gapEndDeg - 4);
    frontSvg +=
      '<path d="M ' + f1(specStart.x) + ' ' + f1(specStart.y) + ' A ' + (rOut - 2.1) + ' ' + (rOut - 2.1) + ' 0 1 1 ' + f1(specEnd.x) + ' ' + f1(specEnd.y) +
      '" fill="none" stroke="#FFFFFF" stroke-width="1.2" opacity="0.45" stroke-linecap="round" />';

    /* Tiny spot-weld / rivet dots securing bridge strip under band ends */
    [-1, 1].forEach(function (side) {
      const wPt = pt(fcx, cy, (rOut + rIn) / 2, -90 + side * (gapHalfDeg + 7));
      frontSvg += '<circle cx="' + f1(wPt.x) + '" cy="' + f1(wPt.y) + '" r="1.4" fill="' + pal.bandEdge + '" opacity="0.65" />';
    });

    /* Rolled steel ears / necks connecting band ends up to left & right loops */
    const endL = pt(fcx, cy, rOut - 3.5, -90 - gapHalfDeg);
    const endR = pt(fcx, cy, rOut - 3.5, -90 + gapHalfDeg);
    frontSvg +=
      '<path d="M ' + f1(endL.x - 3) + ' ' + f1(endL.y + 4) +
        ' L ' + f1(txL - 4) + ' ' + f1(boltY + 5) +
        ' L ' + f1(txL + 6) + ' ' + f1(boltY + 6) +
        ' L ' + f1(endL.x + 5) + ' ' + f1(endL.y + 5) + ' Z" fill="url(#tbc-loop-v)" stroke="' + pal.loopStroke + '" stroke-width="1.15" stroke-linejoin="round" />' +
      '<path d="M ' + f1(endR.x + 3) + ' ' + f1(endR.y + 4) +
        ' L ' + f1(txR + 4) + ' ' + f1(boltY + 5) +
        ' L ' + f1(txR - 6) + ' ' + f1(boltY + 6) +
        ' L ' + f1(endR.x - 5) + ' ' + f1(endR.y + 5) + ' Z" fill="url(#tbc-loop-v)" stroke="' + pal.loopStroke + '" stroke-width="1.15" stroke-linejoin="round" />';

    /* T-bolt threaded shaft passing through both loops */
    const shaftLeft = txL - 5;
    const shaftY = boltY - 3.3;
    frontSvg +=
      '<rect x="' + f1(shaftLeft) + '" y="' + f1(shaftY) + '" width="' + f1(boltTailEnd - shaftLeft) + '" height="6.6" rx="1.6" fill="url(#tbc-bolt-v)" stroke="' + pal.boltStroke + '" stroke-width="1.05" />';

    /* Thread ticks along exposed shaft (gap & protruding tail) */
    for (let tx = txL + loopOuterR + 1; tx < txR - loopOuterR - 1; tx += 3.6) {
      if (!isSpring) {
        frontSvg += '<line x1="' + f1(tx) + '" y1="' + f1(shaftY + 0.7) + '" x2="' + f1(tx - 1.4) + '" y2="' + f1(shaftY + 5.9) + '" stroke="' + pal.threadLine + '" stroke-width="0.75" opacity="0.75" />';
      }
    }
    for (let tx = nutX + nutW + 1.8; tx < boltTailEnd - 1.5; tx += 3.2) {
      frontSvg += '<line x1="' + f1(tx) + '" y1="' + f1(shaftY + 0.7) + '" x2="' + f1(tx - 1.4) + '" y2="' + f1(shaftY + 5.9) + '" stroke="' + pal.threadLine + '" stroke-width="0.75" opacity="0.8" />';
    }

    /* Coil spring on the bolt between the two loops (SPRING only) */
    if (isSpring) {
      const spStart = txL + loopOuterR + 2;
      const spEnd = txR - loopOuterR - 2;
      const coils = 5;
      const step = (spEnd - spStart) / coils;
      /* End retainer washers */
      frontSvg +=
        '<rect x="' + f1(spStart - 1.4) + '" y="' + f1(boltY - 8.5) + '" width="2.4" height="17" rx="0.8" fill="' + pal.nutFill + '" stroke="' + pal.boltStroke + '" stroke-width="0.9" />' +
        '<rect x="' + f1(spEnd - 1) + '" y="' + f1(boltY - 8.5) + '" width="2.4" height="17" rx="0.8" fill="' + pal.nutFill + '" stroke="' + pal.boltStroke + '" stroke-width="0.9" />';
      /* Back coil strokes */
      for (let i = 0; i < coils; i++) {
        const x1 = spStart + i * step + step * 0.45;
        const x2 = spStart + (i + 1) * step;
        frontSvg += '<line x1="' + f1(x1) + '" y1="' + f1(boltY + 7.2) + '" x2="' + f1(x2) + '" y2="' + f1(boltY - 7.2) + '" stroke="' + pal.boltStroke + '" stroke-width="2.1" stroke-linecap="round" opacity="0.45" />';
      }
      /* Front bright coil strokes */
      for (let i = 0; i < coils; i++) {
        const x1 = spStart + i * step;
        const x2 = spStart + i * step + step * 0.52;
        frontSvg +=
          '<line x1="' + f1(x1) + '" y1="' + f1(boltY - 7.2) + '" x2="' + f1(x2) + '" y2="' + f1(boltY + 7.2) + '" stroke="' + pal.boltStroke + '" stroke-width="3.2" stroke-linecap="round" />' +
          '<line x1="' + f1(x1) + '" y1="' + f1(boltY - 7.2) + '" x2="' + f1(x2) + '" y2="' + f1(boltY + 7.2) + '" stroke="' + pal.boltStops[1] + '" stroke-width="1.5" stroke-linecap="round" />';
      }
    }

    /* Two rolled trunnion loops (left & right) */
    [txL, txR].forEach(function (tx, idx) {
      frontSvg +=
        '<circle cx="' + f1(tx) + '" cy="' + f1(boltY) + '" r="' + loopOuterR + '" fill="url(#tbc-loop-v)" stroke="' + pal.loopStroke + '" stroke-width="1.25" />' +
        '<circle cx="' + f1(tx) + '" cy="' + f1(boltY) + '" r="5.1" fill="url(#tbc-bolt-v)" stroke="' + pal.boltStroke + '" stroke-width="1.05" />' +
        (idx === 0
          /* Left trunnion T-bolt cross-pin slot/dot */
          ? '<circle cx="' + f1(tx) + '" cy="' + f1(boltY) + '" r="2.2" fill="' + pal.boltStroke + '" opacity="0.45" />'
          /* Right trunnion hollow bushing highlight */
          : '<circle cx="' + f1(tx - 1) + '" cy="' + f1(boltY - 1) + '" r="1.4" fill="#FFFFFF" opacity="0.55" />');
    });

    /* T-bolt outer T-cap shoulder on far left of left loop */
    frontSvg += '<rect x="' + f1(txL - loopOuterR - 2.6) + '" y="' + f1(boltY - 6) + '" width="3.2" height="12" rx="1.4" fill="url(#tbc-bolt-v)" stroke="' + pal.boltStroke + '" stroke-width="0.95" />';

    /* Flat washer + chamfered Hex Nut on right side */
    frontSvg +=
      '<rect x="' + f1(txR + loopOuterR - 0.6) + '" y="' + f1(boltY - 8.6) + '" width="2.6" height="17.2" rx="0.8" fill="' + pal.nutTop + '" stroke="' + pal.boltStroke + '" stroke-width="0.9" />' +
      '<rect x="' + f1(nutX) + '" y="' + f1(boltY - nutH / 2) + '" width="' + nutW + '" height="' + nutH + '" rx="1.6" fill="' + pal.nutFill + '" stroke="' + pal.nutStroke + '" stroke-width="1.1" />' +
      '<rect x="' + f1(nutX + 0.8) + '" y="' + f1(boltY - nutH / 2 + 0.8) + '" width="' + f1(nutW - 1.6) + '" height="3.8" rx="0.8" fill="' + pal.nutTop + '" opacity="0.92" />' +
      '<rect x="' + f1(nutX + 0.8) + '" y="' + f1(boltY + nutH / 2 - 4.6) + '" width="' + f1(nutW - 1.6) + '" height="3.8" rx="0.8" fill="' + pal.nutBot + '" opacity="0.9" />' +
      '<line x1="' + f1(nutX) + '" y1="' + f1(boltY - 3.1) + '" x2="' + f1(nutX + nutW) + '" y2="' + f1(boltY - 3.1) + '" stroke="' + pal.nutStroke + '" stroke-width="0.7" opacity="0.55" />' +
      '<line x1="' + f1(nutX) + '" y1="' + f1(boltY + 3.1) + '" x2="' + f1(nutX + nutW) + '" y2="' + f1(boltY + 3.1) + '" stroke="' + pal.nutStroke + '" stroke-width="0.7" opacity="0.55" />';

    /* Inside-the-ring dimension line & size label */
    const dimR = isLined ? 39.2 : (rIn - 0.8);
    const dimY = cy + 3;
    const dimL = fcx - dimR + 2;
    const dimRgt = fcx + dimR - 2;
    const sizeFontSize = sizeLabel.length > 14 ? 7.2 : (sizeLabel.length > 11 ? 8.4 : (sizeLabel.length > 8 ? 9.6 : 10.5));
    const pillW = Math.min(dimR * 2 - 10, Math.max(38, Math.round(sizeLabel.length * sizeFontSize * 0.68 + 10)));

    frontSvg +=
      '<line x1="' + f1(dimL) + '" y1="' + f1(dimY) + '" x2="' + f1(dimRgt) + '" y2="' + f1(dimY) + '" stroke="#10302A" stroke-width="1" />' +
      '<polygon points="' + f1(dimL) + ',' + f1(dimY) + ' ' + f1(dimL + 5.5) + ',' + f1(dimY - 2.6) + ' ' + f1(dimL + 5.5) + ',' + f1(dimY + 2.6) + '" fill="#10302A" />' +
      '<polygon points="' + f1(dimRgt) + ',' + f1(dimY) + ' ' + f1(dimRgt - 5.5) + ',' + f1(dimY - 2.6) + ' ' + f1(dimRgt - 5.5) + ',' + f1(dimY + 2.6) + '" fill="#10302A" />' +
      '<rect x="' + f1(fcx - pillW / 2) + '" y="' + f1(dimY - 8.5) + '" width="' + pillW + '" height="17" rx="3" fill="#FFFFFF" />' +
      '<text x="' + fcx + '" y="' + f1(dimY + sizeFontSize * 0.36) + '" text-anchor="middle" font-size="' + sizeFontSize + '" font-weight="700" fill="#10302A">' + esc(sizeLabel) + '</text>';

    /* Front View Callout Balloons (zero overlap with clamp, labels or divider) */
    frontSvg += balloon(34, boltY + 2, 4, txL - loopOuterR - 2, boltY);
    if (isSpring) {
      frontSvg += balloon(88, headerY + 21, 2, txL + loopOuterR - 2, boltY - 4);
      frontSvg += balloon(144, headerY + 21, 5, fcx + 4, boltY - 7.2);
    } else {
      frontSvg += balloon(fcx, headerY + 21, 2, fcx, shaftY);
    }
    frontSvg += balloon(204, headerY + 34, 3, nutX + nutW - 2, boltY - nutH / 2 + 1);
    const bandCallPt = pt(fcx, cy, (rOut + rIn) / 2, 40);
    frontSvg += balloon(186, cy + 38, 1, bandCallPt.x, bandCallPt.y);
    if (isLined) {
      const linerCallPt = pt(fcx, cy, 42.4, 144);
      frontSvg += balloon(42, cy + 38, 5, linerCallPt.x, linerCallPt.y);
    }

    /* ----- SIDE VIEW ----- */
    const bw = isTwin ? 82 : (isVBand ? 58 : 54);
    const bx0 = scx - bw / 2;
    const byTop = cy - rOut;
    const byBot = cy + rOut;
    const bandH = byBot - byTop;

    /* Contact shadow under side view */
    sideSvg += '<ellipse cx="' + scx + '" cy="' + (byBot + 6) + '" rx="' + f1(bw / 2 + 8) + '" ry="3.8" fill="#0F172A" opacity="0.09" />';

    /* Side View band body */
    if (isVBand) {
      /* Outer V-band strap with flared V-section flange profile on top & bottom */
      const flare = 5;
      const notch = 13;
      const vTop = byTop + 14;
      const vBot = byBot - 14;
      /* Main flat outer cylindrical strap */
      sideSvg +=
        '<rect x="' + f1(bx0) + '" y="' + f1(vTop) + '" width="' + bw + '" height="' + f1(vBot - vTop) + '" rx="1.5" fill="url(#tbc-band-v)" stroke="' + pal.bandEdge + '" stroke-width="1.25" />' +
        /* Top flared V-channel wall */
        '<polygon points="' +
          f1(bx0 - flare) + ',' + f1(vTop) + ' ' +
          f1(bx0) + ',' + f1(byTop + 2) + ' ' +
          f1(bx0 + notch) + ',' + f1(byTop + 2) + ' ' +
          f1(bx0 + notch + 7) + ',' + f1(vTop - 4) + ' ' +
          f1(bx0 + bw - notch - 7) + ',' + f1(vTop - 4) + ' ' +
          f1(bx0 + bw - notch) + ',' + f1(byTop + 2) + ' ' +
          f1(bx0 + bw) + ',' + f1(byTop + 2) + ' ' +
          f1(bx0 + bw + flare) + ',' + f1(vTop) +
        '" fill="url(#tbc-band-h)" stroke="' + pal.bandEdge + '" stroke-width="1.2" stroke-linejoin="round" />' +
        /* Inner dark V-groove recess line at top */
        '<polyline points="' + f1(bx0 + 6) + ',' + f1(byTop + 3) + ' ' + f1(scx) + ',' + f1(vTop - 1) + ' ' + f1(bx0 + bw - 6) + ',' + f1(byTop + 3) + '" fill="none" stroke="' + pal.bandEdge + '" stroke-width="1" stroke-dasharray="2.5 2" opacity="0.7" />' +
        /* Bottom flared V-channel wall */
        '<polygon points="' +
          f1(bx0 - flare) + ',' + f1(vBot) + ' ' +
          f1(bx0) + ',' + f1(byBot - 2) + ' ' +
          f1(bx0 + notch) + ',' + f1(byBot - 2) + ' ' +
          f1(bx0 + notch + 7) + ',' + f1(vBot + 4) + ' ' +
          f1(bx0 + bw - notch - 7) + ',' + f1(vBot + 4) + ' ' +
          f1(bx0 + bw - notch) + ',' + f1(byBot - 2) + ' ' +
          f1(bx0 + bw) + ',' + f1(byBot - 2) + ' ' +
          f1(bx0 + bw + flare) + ',' + f1(vBot) +
        '" fill="url(#tbc-band-h)" stroke="' + pal.bandEdge + '" stroke-width="1.2" stroke-linejoin="round" />' +
        /* Clean V-shape section cutaway badge right in middle of V-band face */
        '<path d="M ' + f1(scx - 19) + ' ' + f1(cy - 13) +
          ' L ' + f1(scx - 9) + ' ' + f1(cy + 8) +
          ' L ' + f1(scx + 9) + ' ' + f1(cy + 8) +
          ' L ' + f1(scx + 19) + ' ' + f1(cy - 13) +
          ' L ' + f1(scx + 13.5) + ' ' + f1(cy - 13) +
          ' L ' + f1(scx + 6) + ' ' + f1(cy + 2.5) +
          ' L ' + f1(scx - 6) + ' ' + f1(cy + 2.5) +
          ' L ' + f1(scx - 13.5) + ' ' + f1(cy - 13) + ' Z" fill="#FFFFFF" fill-opacity="0.72" stroke="' + pal.bandEdge + '" stroke-width="1.15" stroke-linejoin="round" />' +
        '<text x="' + scx + '" y="' + f1(cy + 22) + '" text-anchor="middle" font-size="8.2" font-weight="700" fill="' + pal.bandEdge + '">V-PROFILE</text>';
    } else {
      /* Rubber cushion liner protruding along both outer band edges for LINED */
      if (isLined) {
        sideSvg +=
          '<rect x="' + f1(bx0 - 5.5) + '" y="' + f1(byTop + 1) + '" width="6.5" height="' + f1(bandH - 2) + '" rx="2.5" fill="#252B33" stroke="#111827" stroke-width="1" />' +
          '<rect x="' + f1(bx0 + bw - 1) + '" y="' + f1(byTop + 1) + '" width="6.5" height="' + f1(bandH - 2) + '" rx="2.5" fill="#252B33" stroke="#111827" stroke-width="1" />' +
          '<line x1="' + f1(bx0 - 2.8) + '" y1="' + f1(byTop + 6) + '" x2="' + f1(bx0 - 2.8) + '" y2="' + f1(byBot - 6) + '" stroke="#4B5563" stroke-width="0.9" opacity="0.7" />' +
          '<line x1="' + f1(bx0 + bw + 2.8) + '" y1="' + f1(byTop + 6) + '" x2="' + f1(bx0 + bw + 2.8) + '" y2="' + f1(byBot - 6) + '" stroke="#4B5563" stroke-width="0.9" opacity="0.7" />';
      }

      /* Cylindrical brushed steel band face */
      sideSvg +=
        '<rect x="' + f1(bx0) + '" y="' + f1(byTop) + '" width="' + bw + '" height="' + f1(bandH) + '" rx="2" fill="url(#tbc-band-v)" stroke="' + pal.bandEdge + '" stroke-width="1.25" />' +
        /* Rolled/beveled left & right band edge highlights */
        '<line x1="' + f1(bx0 + 3.5) + '" y1="' + f1(byTop + 2) + '" x2="' + f1(bx0 + 3.5) + '" y2="' + f1(byBot - 2) + '" stroke="#FFFFFF" stroke-width="1" opacity="0.45" />' +
        '<line x1="' + f1(bx0 + bw - 3.5) + '" y1="' + f1(byTop + 2) + '" x2="' + f1(bx0 + bw - 3.5) + '" y2="' + f1(byBot - 2) + '" stroke="' + pal.bandEdge + '" stroke-width="0.8" opacity="0.35" />';

      /* Center seam line / double spot-welds for TWIN */
      if (isTwin) {
        sideSvg +=
          '<line x1="' + scx + '" y1="' + f1(byTop + 2) + '" x2="' + scx + '" y2="' + f1(byBot - 2) + '" stroke="' + pal.bandEdge + '" stroke-width="0.9" stroke-dasharray="4 3" opacity="0.45" />';
        [scx - 20, scx + 20].forEach(function (wx) {
          sideSvg +=
            '<circle cx="' + f1(wx) + '" cy="' + f1(byTop + 14) + '" r="1.5" fill="' + pal.bandEdge + '" opacity="0.55" />' +
            '<circle cx="' + f1(wx) + '" cy="' + f1(byTop + 24) + '" r="1.5" fill="' + pal.bandEdge + '" opacity="0.55" />';
        });
      } else {
        /* Single band center spot-welds */
        [scx - 10, scx + 10].forEach(function (wx) {
          sideSvg += '<circle cx="' + f1(wx) + '" cy="' + f1(byTop + 16) + '" r="1.5" fill="' + pal.bandEdge + '" opacity="0.55" />';
        });
      }
    }

    /* Top bridge/loop + T-bolt assembly(ies) on Side View */
    const boltPositions = isTwin ? [scx - 20, scx + 20] : [scx];
    const saddleTop = isVBand ? (byTop + 2) : byTop;
    boltPositions.forEach(function (bxPos) {
      const lW = isTwin ? 26 : 36;
      const lH = 18;
      const lTop = saddleTop - lH + 2;
      /* Rolled trunnion loop sleeve sitting on top of the band */
      sideSvg +=
        '<rect x="' + f1(bxPos - lW / 2) + '" y="' + f1(lTop) + '" width="' + lW + '" height="' + lH + '" rx="4" fill="url(#tbc-loop-v)" stroke="' + pal.loopStroke + '" stroke-width="1.2" />' +
        '<line x1="' + f1(bxPos - lW / 2 + 3) + '" y1="' + f1(lTop + 3.2) + '" x2="' + f1(bxPos + lW / 2 - 3) + '" y2="' + f1(lTop + 3.2) + '" stroke="#FFFFFF" stroke-width="1.2" opacity="0.5" stroke-linecap="round" />';

      /* Optional coil spring bands peeking on left/right of nut in Side View */
      if (isSpring) {
        [-13, 13].forEach(function (ox) {
          sideSvg +=
            '<rect x="' + f1(bxPos + ox - 3.2) + '" y="' + f1(lTop + 2.5) + '" width="6.4" height="' + f1(lH - 5) + '" rx="1.6" fill="url(#tbc-bolt-v)" stroke="' + pal.boltStroke + '" stroke-width="0.85" />' +
            '<line x1="' + f1(bxPos + ox - 2.6) + '" y1="' + f1(lTop + 6) + '" x2="' + f1(bxPos + ox + 2.6) + '" y2="' + f1(lTop + 4.5) + '" stroke="' + pal.boltStroke + '" stroke-width="0.8" />' +
            '<line x1="' + f1(bxPos + ox - 2.6) + '" y1="' + f1(lTop + 10.5) + '" x2="' + f1(bxPos + ox + 2.6) + '" y2="' + f1(lTop + 9) + '" stroke="' + pal.boltStroke + '" stroke-width="0.8" />';
        });
      }

      /* Axial view of washer + 6-sided hex nut + bolt shaft end centered on loop */
      const ny = lTop + lH / 2;
      const wR = isTwin ? 8.2 : 9.4;
      const nR = isTwin ? 6.6 : 7.6;
      sideSvg +=
        '<circle cx="' + f1(bxPos) + '" cy="' + f1(ny) + '" r="' + wR + '" fill="' + pal.nutTop + '" stroke="' + pal.boltStroke + '" stroke-width="0.9" />' +
        '<polygon points="' + hexPoints(bxPos, ny, nR) + '" fill="' + pal.nutFill + '" stroke="' + pal.nutStroke + '" stroke-width="1.05" stroke-linejoin="round" />' +
        '<circle cx="' + f1(bxPos) + '" cy="' + f1(ny) + '" r="' + f1(nR * 0.48) + '" fill="url(#tbc-bolt-v)" stroke="' + pal.boltStroke + '" stroke-width="0.9" />';
    });

    /* Side View band-width dimension arrows underneath */
    const swDimY = byBot + 15;
    const swL = isLined ? (bx0 - 5) : (isVBand ? (bx0 - 4) : bx0);
    const swR = isLined ? (bx0 + bw + 5) : (isVBand ? (bx0 + bw + 4) : (bx0 + bw));
    const swCaption = isVBand ? "V-channel width" : (isTwin ? "Twin band width" : (isLined ? "Lined band width" : "Band width"));
    sideSvg +=
      '<line x1="' + f1(swL) + '" y1="' + f1(byBot + 4) + '" x2="' + f1(swL) + '" y2="' + f1(swDimY + 4) + '" stroke="#94A3B8" stroke-width="0.8" />' +
      '<line x1="' + f1(swR) + '" y1="' + f1(byBot + 4) + '" x2="' + f1(swR) + '" y2="' + f1(swDimY + 4) + '" stroke="#94A3B8" stroke-width="0.8" />' +
      '<line x1="' + f1(swL) + '" y1="' + f1(swDimY) + '" x2="' + f1(swR) + '" y2="' + f1(swDimY) + '" stroke="#10302A" stroke-width="0.95" />' +
      '<polygon points="' + f1(swL) + ',' + f1(swDimY) + ' ' + f1(swL + 5) + ',' + f1(swDimY - 2.3) + ' ' + f1(swL + 5) + ',' + f1(swDimY + 2.3) + '" fill="#10302A" />' +
      '<polygon points="' + f1(swR) + ',' + f1(swDimY) + ' ' + f1(swR - 5) + ',' + f1(swDimY - 2.3) + ' ' + f1(swR - 5) + ',' + f1(swDimY + 2.3) + '" fill="#10302A" />' +
      '<text x="' + scx + '" y="' + f1(swDimY + 13) + '" text-anchor="middle" font-size="9.5" font-weight="600" fill="#64748B">' + swCaption + '</text>';

    /* ----- PARTS LIST BOX ----- */
    const legendItems = [
      ["1", "Band"],
      ["2", "T-bolt"],
      ["3", "Nut"],
      ["4", "Loop (trunnion)"]
    ];
    if (isSpring) legendItems.push(["5", "Spring"]);
    if (isLined) legendItems.push(["5", "Rubber liner"]);

    const rows = Math.ceil(legendItems.length / 2);
    const legendY = swDimY + 25;
    const legendH = 30 + rows * 21;

    let legendSvg =
      '<rect x="16" y="' + legendY + '" width="348" height="' + legendH + '" rx="8" fill="#F8FAFC" stroke="#E2E8F0" stroke-width="1" />' +
      '<text x="28" y="' + (legendY + 17) + '" font-size="9.5" font-weight="700" letter-spacing="0.8" fill="#64748B">PARTS</text>';

    legendItems.forEach(function (item, idx) {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const lx = col === 0 ? 36 : 202;
      const ly = legendY + 37 + row * 21;
      legendSvg +=
        '<circle cx="' + lx + '" cy="' + (ly - 3) + '" r="8" fill="#FFFFFF" stroke="#10302A" stroke-width="1.15" />' +
        '<text x="' + lx + '" y="' + (ly + 0.5) + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="#10302A">' + item[0] + '</text>' +
        '<text x="' + (lx + 14) + '" y="' + (ly + 0.5) + '" font-size="11" font-weight="500" fill="#1E293B">' + esc(item[1]) + '</text>';
    });

    const totalHeight = legendY + legendH + 14;
    const ariaLabel = esc((topText || "T-bolt clamp") + " technical drawing");

    return (
      '<svg viewBox="0 0 380 ' + totalHeight + '" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" shape-rendering="geometricPrecision" role="img" aria-label="' + ariaLabel + '">' +
        defs +
        '<rect x="0" y="0" width="380" height="' + totalHeight + '" fill="#FFFFFF" />' +
        topSvg +
        viewHeadersSvg +
        frontSvg +
        sideSvg +
        legendSvg +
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
          '<h2 class="name-card-title">Drawing &amp; 3D View</h2>' +
        '</div>' +
        '<div style="display: flex; gap: 1rem; flex-wrap: wrap;">' +
          '<div style="flex: 1; min-width: 260px;">' +
            '<div style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.35rem;">2D Drawing</div>' +
            '<div id="tboltclamp-drawing-frame" class="drawing-frame"></div>' +
          '</div>' +
          '<div style="flex: 1; min-width: 260px; display: flex; flex-direction: column;">' +
            '<div style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.35rem;">3D Interactive View (Rotate &amp; Zoom)</div>' +
            '<div style="position: relative; flex: 1; min-height: 240px; background: #0b1311; border-radius: 8px; overflow: hidden; border: 1px solid var(--card-border);">' +
              '<div id="tboltclamp-3d-canvas-container" style="width: 100%; height: 100%; min-height: 240px;"></div>' +
              '<div id="tboltclamp-3d-error" style="position: absolute; inset: 0; padding: 1rem; color: #f87171; font-size: 0.85rem; background: rgba(15,23,42,0.95); display: none; z-index: 10; overflow: auto;"></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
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
      const canvasContainer = document.getElementById("tboltclamp-3d-canvas-container");
      const errorEl = document.getElementById("tboltclamp-3d-error");
      if (canvasContainer && typeof window.renderSculta3D === "function") {
        window.renderSculta3D(mod.id, readFieldValues(), canvasContainer, errorEl);
      }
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
