/* ----- CABLE MODULE ----- */
window.QS_MODULES.push({
  id: "cable",
  name: "Cable",
  searchWords: [
    "CABLE",
    "POWER CABLE",
    "CONTROL CABLE",
    "INSTRUMENTATION CABLE",
    "EARTHING CABLE",
    "FLEXIBLE CABLE",
    "FIBER OPTIC CABLE",
    "SWA",
    "XLPE",
    "ARMOURED CABLE",
    "ARMORED CABLE"
  ],
  searchRegexPatterns: [
    /(^|[^a-z0-9])(?:\d+(?:\.\d+)?[cpt]\s*[x*]\s*\d+(?:\.\d+)?\s*(?:sq\.?\s*mm|mm2|awg)?|\d+(?:\.\d+)?\s*(?:sq\.?\s*mm|mm2|kv))[\s\S]*?\bcable($|[^a-z0-9])/i
  ],
  notAScrewWords: [
    "CABLE TRAY",
    "CABLE GLAND",
    "CABLE TIE",
    "CABLE LUG",
    "CABLE CLEAT",
    "CABLE CLAMP",
    "WIRE ROPE",
    "STEEL WIRE ROPE"
  ],
  tileBg: "#D4F1EC",
  tileColor: "#0B3A34",
  iconSvg:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<rect x="2" y="8" width="11" height="8" rx="1.5"></rect>' +
      '<path d="M13 10h4"></path>' +
      '<path d="M13 14h4"></path>' +
      '<path d="M17 10h4"></path>' +
      '<path d="M17 14h4"></path>' +
      '<path d="M5 10v4"></path>' +
      '<path d="M8 10v4"></path>' +
    '</svg>',

  /* SAP export defaults for Cable */
  exportDefaults: {
    materialType: "ERSA",
    baseUnit: "EA",
    materialGroup: "Electrical"
  },

  /* Cable dropdown lists */
  lists: {
    cableType: [
      { code: "PWR", label: "Power Cable (PWR)" },
      { code: "CTRL", label: "Control Cable (CTRL)" },
      { code: "INST", label: "Instrumentation Cable (INST)" },
      { code: "EARTH", label: "Earthing Cable (EARTH)" },
      { code: "FLEX", label: "Flexible Cable (FLEX)" },
      { code: "FO", label: "Fiber Optic (FO)" }
    ],
    conductor: [
      { code: "CU", label: "Copper (CU)" },
      { code: "TCU", label: "Tinned Copper (TCU)" },
      { code: "AL", label: "Aluminum (AL)" }
    ],
    cores: [
      "1C",
      "2C",
      "3C",
      "3.5C",
      "4C",
      "5C",
      "7C",
      "12C",
      { code: "1P", label: "1P (1 Pair)" },
      { code: "2P", label: "2P (2 Pair)" },
      { code: "4P", label: "4P (4 Pair)" },
      { code: "1T", label: "1T (1 Triad)" }
    ],
    size: [
      "0.5", "0.75", "1.0", "1.5", "2.5", "4", "6", "10", "16", "25",
      "35", "50", "70", "95", "120", "150", "185", "240", "300", "400", "500", "630"
    ],
    unit: ["MM2", "AWG"],
    insulation: ["XLPE", "PVC", "EPR", "LSZH", "PE"],
    armor: [
      "SWA",
      "AWA",
      "STA",
      "BRAID",
      { code: "UNARM", label: "Unarmored" }
    ],
    sheath: ["PVC", "LSZH", "FR-PVC", "PE"],
    voltage: ["300/500V", "450/750V", "0.6/1KV", "6/10KV", "6.35/11KV", "19/33KV"],
    color: [
      { code: "BLACK", label: "Black" },
      { code: "BLUE", label: "Blue (IS)" },
      { code: "RED", label: "Red (Fire)" },
      { code: "ORANGE", label: "Orange" },
      { code: "GREY", label: "Grey" },
      { code: "GREEN/YELLOW", label: "Green/Yellow" }
    ]
  },

  /* Sheath and conductor colors for the drawing */
  materialColors: {
    sheath: {
      "BLACK": { fill: "#334155", shade: "#1E293B", highlight: "#64748B", stroke: "#0F172A" },
      "RED": { fill: "#DC2626", shade: "#991B1B", highlight: "#F87171", stroke: "#7F1D1D" },
      "BLUE": { fill: "#2563EB", shade: "#1D4ED8", highlight: "#60A5FA", stroke: "#1E3A8A" },
      "ORANGE": { fill: "#EA580C", shade: "#C2410C", highlight: "#FB923C", stroke: "#9A3412" },
      "GREY": { fill: "#64748B", shade: "#475569", highlight: "#94A3B8", stroke: "#334155" },
      "GREEN/YELLOW": { fill: "#16A34A", shade: "#15803D", highlight: "#4ADE80", stroke: "#14532D" }
    },
    conductor: {
      "CU": { fill: "#D97706", shade: "#B45309", highlight: "#FBBF24", stroke: "#92400E" },
      "TCU": { fill: "#D97706", shade: "#B45309", highlight: "#FBBF24", stroke: "#92400E" },
      "AL": { fill: "#CBD5E1", shade: "#94A3B8", highlight: "#F1F5F9", stroke: "#475569" }
    }
  },

  /* Full technical explanations for Long text */
  meanings: {
    type: {
      "PWR": "PWR (Power Cable - Distribution & Feeder)",
      "CTRL": "CTRL (Control Cable - Multi-Core Signaling)",
      "INST": "INST (Instrumentation Cable - Process Signal)",
      "EARTH": "EARTH (Earthing / Grounding Cable)",
      "FLEX": "FLEX (Flexible Stranded Cable)",
      "FO": "FO (Fiber Optic Communication Cable)"
    },
    conductor: {
      "CU": "CU (Bare Stranded Copper Conductor)",
      "TCU": "TCU (Tinned Copper Conductor - Corrosion Resistant)",
      "AL": "AL (Stranded Aluminum Conductor)"
    },
    insulation: {
      "XLPE": "XLPE (Cross-Linked Polyethylene - Max 90°C)",
      "PVC": "PVC (Polyvinyl Chloride - Max 70°C)",
      "EPR": "EPR (Ethylene Propylene Rubber - Flexible/High Temp)",
      "LSZH": "LSZH (Low Smoke Zero Halogen)",
      "PE": "PE (Polyethylene Insulation)"
    },
    armor: {
      "SWA": "SWA (Steel Wire Armored - Mechanical & Direct Burial Protection)",
      "AWA": "AWA (Aluminum Wire Armored - Non-Magnetic Single Core)",
      "STA": "STA (Steel Tape Armored - Crushing Protection)",
      "BRAID": "BRAID (Braided Metallic Screen / Mechanical Protection)",
      "UNARM": "UNARMORED (No Metallic Armor Layer)"
    },
    sheath: {
      "PVC": "PVC (Polyvinyl Chloride Outer Jacket)",
      "LSZH": "LSZH (Low Smoke Zero Halogen Outer Jacket)",
      "FR-PVC": "FR-PVC (Flame Retardant PVC Outer Jacket)",
      "PE": "PE (Polyethylene Moisture-Resistant Outer Jacket)"
    }
  },

  /* Build SAP Short Text (max 40 chars, shortened by priority if longer) */
  buildShortText: function (values) {
    const clean = function (v) {
      return String(v || "").trim().replace(/\s+/g, " ");
    };
    const upper = function (v) {
      return clean(v).toUpperCase();
    };

    const v = values || {};
    const cableType = upper(v.cableType);
    const conductor = upper(v.conductor);
    const cores = upper(v.cores);
    const size = upper(v.size);
    const unit = upper(v.unit) || "MM2";
    const insulation = upper(v.insulation);
    const armor = upper(v.armor);
    const sheath = upper(v.sheath);
    const voltage = upper(v.voltage);
    const color = upper(v.color);
    const standard = upper(v.standard);

    const layers = [insulation, (armor && armor !== "UNARM") ? armor : "", sheath].filter(Boolean).join("/");
    const partsFull = ["CABLE"];
    if (cableType) partsFull.push(cableType);
    if (cores && size) partsFull.push(cores + "X" + size + unit);
    else if (cores) partsFull.push(cores);
    else if (size) partsFull.push(size + unit);
    if (conductor) partsFull.push(conductor);
    if (layers) partsFull.push(layers);
    if (voltage) partsFull.push(voltage);
    if (color && color !== "BLACK") partsFull.push(color);
    if (standard) partsFull.push(standard);

    const fullDesc = partsFull.join(" ").replace(/\s+/g, " ").trim();
    if (fullDesc.length <= 40) {
      return fullDesc;
    }

    const crossSec = (cores && size) ? (cores + "X" + size + unit) : (cores || (size ? (size + unit) : ""));
    const layersInsArmor = [insulation, (armor && armor !== "UNARM") ? armor : ""].filter(Boolean).join("/");
    const layersIns = insulation;
    const shortVolt = voltage === "0.6/1KV" ? "1KV" : voltage;

    const makeCandidate = function (layerPart, voltPart, stdPart) {
      return [
        "CABLE",
        cableType,
        crossSec,
        conductor,
        layerPart,
        voltPart,
        stdPart
      ].filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
    };

    const candidates = [
      standard ? makeCandidate(layers, voltage, standard) : "",
      makeCandidate(layers, voltage, ""),
      layersInsArmor ? makeCandidate(layersInsArmor, voltage, "") : "",
      layersIns ? makeCandidate(layersIns, voltage, "") : ""
    ];

    if (shortVolt && shortVolt !== voltage) {
      if (layersIns) {
        candidates.push(makeCandidate(layersIns, shortVolt, ""));
      }
      candidates.push(makeCandidate("", shortVolt, ""));
    }

    candidates.push(makeCandidate("", voltage, ""));

    for (let i = 0; i < candidates.length; i++) {
      if (candidates[i] && candidates[i].length <= 40) {
        return candidates[i];
      }
    }

    return makeCandidate("", shortVolt || voltage, "");
  },

  /* Build full SAP Long Text with expanded specifications */
  buildLongText: function (values) {
    const mod = this;
    const clean = function (v) {
      return String(v || "").trim().replace(/\s+/g, " ");
    };
    const upper = function (v) {
      return clean(v).toUpperCase();
    };

    const v = values || {};
    const cableType = upper(v.cableType);
    const conductor = upper(v.conductor);
    const cores = upper(v.cores);
    const size = upper(v.size);
    const unit = upper(v.unit) || "MM2";
    const insulation = upper(v.insulation);
    const armor = upper(v.armor);
    const sheath = upper(v.sheath);
    const voltage = upper(v.voltage);
    const color = upper(v.color);
    const standard = upper(v.standard);

    const layers = [insulation, (armor && armor !== "UNARM") ? armor : "", sheath].filter(Boolean).join("/");
    const partsFull = ["CABLE"];
    if (cableType) partsFull.push(cableType);
    if (cores && size) partsFull.push(cores + "X" + size + unit);
    else if (cores) partsFull.push(cores);
    else if (size) partsFull.push(size + unit);
    if (conductor) partsFull.push(conductor);
    if (layers) partsFull.push(layers);
    if (voltage) partsFull.push(voltage);
    if (color && color !== "BLACK") partsFull.push(color);
    if (standard) partsFull.push(standard);

    const fullDesc = partsFull.join(" ").replace(/\s+/g, " ").trim();

    const hasAnyField = Boolean(
      cableType ||
      conductor ||
      cores ||
      size ||
      insulation ||
      armor ||
      sheath ||
      voltage ||
      color ||
      standard
    );
    if (!hasAnyField) {
      return "";
    }

    const lines = [
      "FULL DESCRIPTION: " + fullDesc,
      "----------------------------------------",
      "ITEM CATEGORY: ELECTRICAL CABLE",
      cableType ? ("CABLE TYPE: " + (mod.meanings.type[cableType] || cableType)) : null,
      (cores || size) ? ("CROSS SECTION: " + (cores ? (cores + " x ") : "") + (size || "?") + " " + (unit === "MM2" ? "mm\u00B2 (Square Millimeter)" : "AWG")) : null,
      conductor ? ("CONDUCTOR: " + (mod.meanings.conductor[conductor] || conductor)) : null,
      insulation ? ("INSULATION: " + (mod.meanings.insulation[insulation] || insulation)) : null,
      armor ? ("ARMOR / PROTECTION: " + (mod.meanings.armor[armor] || armor)) : null,
      sheath ? ("OUTER SHEATH: " + (mod.meanings.sheath[sheath] || sheath)) : null,
      voltage ? ("RATED VOLTAGE: " + voltage) : null,
      color ? ("SHEATH COLOR: " + color) : null,
      standard ? ("STANDARD / NOTES: " + standard) : null
    ].filter(Boolean);

    return lines.join("\n");
  },

  /* Find which Required fields are still empty */
  getMissingRequired: function (values) {
    const clean = function (v) {
      return String(v || "").trim().replace(/\s+/g, " ");
    };
    const v = values || {};
    const missing = [];
    if (!clean(v.cableType)) missing.push("Cable Type");
    if (!clean(v.conductor)) missing.push("Conductor");
    if (!clean(v.voltage)) missing.push("Voltage");
    return missing;
  },

  /* Build live SVG Cable drawing (side view + end view) */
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
    const cableType = upper(v.cableType);
    const conductor = upper(v.conductor);
    const cores = upper(v.cores);
    const size = upper(v.size);
    const unit = upper(v.unit) || "MM2";
    const insulation = upper(v.insulation);
    const armor = upper(v.armor);
    const sheath = upper(v.sheath);
    const voltage = upper(v.voltage);
    const color = upper(v.color) || "BLACK";

    const sheathPal = (mod.materialColors && mod.materialColors.sheath && mod.materialColors.sheath[color])
      ? mod.materialColors.sheath[color]
      : mod.materialColors.sheath.BLACK;
    const condPal = (mod.materialColors && mod.materialColors.conductor && mod.materialColors.conductor[conductor])
      ? mod.materialColors.conductor[conductor]
      : mod.materialColors.conductor.CU;

    const isArmored = Boolean(armor && armor !== "UNARM");

    mod._svgUid = (mod._svgUid || 0) + 1;
    const uid = "cable-g" + mod._svgUid + "-" + Math.random().toString(36).slice(2, 6);

    const topText = clean(shortNameText);
    const topLines = topText ? wrapLines(topText, 36) : ["NEW CABLE"];
    const topIsPlaceholder = !topText || topText === "CABLE";
    const topShift = Math.max(0, topLines.length - 1) * 15;

    const topSvg = topLines.map(function (line, i) {
      const y = 22 + i * 15;
      const fill = topIsPlaceholder ? "#64748B" : "#10302A";
      return (
        '<text x="190" y="' + y + '" text-anchor="middle" font-size="13" font-weight="700" fill="' + fill + '">' +
          esc(line) +
        '</text>'
      );
    }).join("");

    const yBase = 62 + topShift;
    const cy = yBase + 46;

    const defsSvg =
      '<defs>' +
        '<linearGradient id="' + uid + '-sheath" gradientUnits="userSpaceOnUse" x1="0" y1="' + (cy - 22) + '" x2="0" y2="' + (cy + 22) + '">' +
          '<stop offset="0%" stop-color="' + sheathPal.shade + '" />' +
          '<stop offset="28%" stop-color="' + sheathPal.highlight + '" />' +
          '<stop offset="55%" stop-color="' + sheathPal.fill + '" />' +
          '<stop offset="100%" stop-color="' + sheathPal.shade + '" />' +
        '</linearGradient>' +
        '<linearGradient id="' + uid + '-armor" gradientUnits="userSpaceOnUse" x1="0" y1="' + (cy - 18) + '" x2="0" y2="' + (cy + 18) + '">' +
          '<stop offset="0%" stop-color="#64748B" />' +
          '<stop offset="35%" stop-color="#E2E8F0" />' +
          '<stop offset="70%" stop-color="#94A3B8" />' +
          '<stop offset="100%" stop-color="#475569" />' +
        '</linearGradient>' +
        '<linearGradient id="' + uid + '-insul" gradientUnits="userSpaceOnUse" x1="0" y1="' + (cy - 13) + '" x2="0" y2="' + (cy + 13) + '">' +
          '<stop offset="0%" stop-color="#CBD5E1" />' +
          '<stop offset="35%" stop-color="#FFFFFF" />' +
          '<stop offset="70%" stop-color="#E2E8F0" />' +
          '<stop offset="100%" stop-color="#94A3B8" />' +
        '</linearGradient>' +
        '<linearGradient id="' + uid + '-cond" gradientUnits="userSpaceOnUse" x1="0" y1="' + (cy - 7) + '" x2="0" y2="' + (cy + 7) + '">' +
          '<stop offset="0%" stop-color="' + condPal.shade + '" />' +
          '<stop offset="35%" stop-color="' + condPal.highlight + '" />' +
          '<stop offset="70%" stop-color="' + condPal.fill + '" />' +
          '<stop offset="100%" stop-color="' + condPal.shade + '" />' +
        '</linearGradient>' +
      '</defs>';

    /* Side View (left column, x=24..210) */
    const sideTitle = (cores && size) ? ("Size: " + cores + " x " + size + " " + unit) : "Size: ?";
    const sideTitleColor = (cores && size) ? "#10302A" : "#64748B";

    const armorX = 148;
    const armorW = isArmored ? 18 : 0;
    const insulX = armorX + armorW;
    const insulW = 16;
    const condX = insulX + insulW;
    const condW = 18;

    let sideSvg =
      '<text x="115" y="' + (yBase - 2) + '" text-anchor="middle" font-size="11.5" font-weight="700" fill="' + sideTitleColor + '">' + esc(sideTitle) + '</text>' +
      '<ellipse cx="114" cy="' + (cy + 30) + '" rx="88" ry="4" fill="#0F172A" opacity="0.11" />' +
      '<rect x="26" y="' + (cy - 22) + '" width="122" height="44" rx="4" fill="url(#' + uid + '-sheath)" stroke="' + sheathPal.stroke + '" stroke-width="1.2" />' +
      '<line x1="32" y1="' + (cy - 15) + '" x2="142" y2="' + (cy - 15) + '" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" opacity="0.45" />';

    if (color === "GREEN/YELLOW") {
      sideSvg += '<rect x="26" y="' + (cy - 5) + '" width="122" height="10" fill="#EAB308" opacity="0.88" />';
    }

    if (isArmored) {
      sideSvg +=
        '<rect x="' + armorX + '" y="' + (cy - 18) + '" width="' + armorW + '" height="36" fill="url(#' + uid + '-armor)" stroke="#475569" stroke-width="1" stroke-dasharray="2.5 2" />' +
        '<line x1="' + (armorX + 6) + '" y1="' + (cy - 18) + '" x2="' + (armorX + 6) + '" y2="' + (cy + 18) + '" stroke="#475569" stroke-width="0.8" opacity="0.55" />' +
        '<line x1="' + (armorX + 12) + '" y1="' + (cy - 18) + '" x2="' + (armorX + 12) + '" y2="' + (cy + 18) + '" stroke="#475569" stroke-width="0.8" opacity="0.55" />';
    }

    sideSvg +=
      '<rect x="' + insulX + '" y="' + (cy - 13) + '" width="' + insulW + '" height="26" fill="url(#' + uid + '-insul)" stroke="#64748B" stroke-width="1" />' +
      '<rect x="' + condX + '" y="' + (cy - 7) + '" width="' + condW + '" height="14" rx="2" fill="url(#' + uid + '-cond)" stroke="' + condPal.stroke + '" stroke-width="1" />';

    /* End View (right column, cx=298) */
    const endCx = 298;
    const endCy = cy;
    const parsedCores = parseFloat(cores || "3");
    const numCores = Math.min(Math.ceil(isNaN(parsedCores) ? 3 : parsedCores) || 3, 7);
    const coreColors = ["#DC2626", "#2563EB", "#CA8A04", "#16A34A", "#1E293B"];
    let coresSvg = "";

    if (numCores === 1) {
      coresSvg =
        '<circle cx="' + endCx + '" cy="' + endCy + '" r="10.5" fill="' + condPal.fill + '" stroke="' + condPal.stroke + '" stroke-width="1" />' +
        '<circle cx="' + (endCx - 2) + '" cy="' + (endCy - 2) + '" r="3.5" fill="' + condPal.highlight + '" opacity="0.65" />';
    } else {
      const orbitR = numCores === 2 ? 9.5 : 11.5;
      const insR = numCores >= 6 ? 5.6 : 6.6;
      const wireR = numCores >= 6 ? 2.8 : 3.4;
      for (let i = 0; i < numCores; i++) {
        const ang = (i * 2 * Math.PI) / numCores - Math.PI / 2;
        const px = Number((endCx + orbitR * Math.cos(ang)).toFixed(2));
        const py = Number((endCy + orbitR * Math.sin(ang)).toFixed(2));
        const cCol = coreColors[i % coreColors.length];
        coresSvg +=
          '<circle cx="' + px + '" cy="' + py + '" r="' + insR + '" fill="' + cCol + '" stroke="#0F172A" stroke-width="0.6" />' +
          '<circle cx="' + px + '" cy="' + py + '" r="' + wireR + '" fill="' + condPal.fill + '" stroke="' + condPal.stroke + '" stroke-width="0.5" />';
      }
    }

    const voltText = "Voltage: " + (voltage || "?");
    const voltColor = voltage ? "#10302A" : "#64748B";

    let endSvg =
      '<text x="' + endCx + '" y="' + (yBase - 2) + '" text-anchor="middle" font-size="11.5" font-weight="700" fill="#10302A">End view</text>' +
      '<ellipse cx="' + endCx + '" cy="' + (endCy + 36) + '" rx="28" ry="3.5" fill="#0F172A" opacity="0.11" />' +
      '<circle cx="' + endCx + '" cy="' + endCy + '" r="31" fill="' + sheathPal.fill + '" stroke="' + sheathPal.stroke + '" stroke-width="1.3" />';

    if (color === "GREEN/YELLOW") {
      endSvg += '<path d="M ' + (endCx - 31) + ' ' + endCy + ' A 31 31 0 0 1 ' + (endCx + 31) + ' ' + endCy + ' Z" fill="#EAB308" opacity="0.82" />';
    }

    if (isArmored) {
      endSvg += '<circle cx="' + endCx + '" cy="' + endCy + '" r="26.5" fill="none" stroke="#CBD5E1" stroke-width="3" stroke-dasharray="3.2 2.2" />';
    }

    endSvg +=
      '<circle cx="' + endCx + '" cy="' + endCy + '" r="23" fill="#F1F5F9" stroke="#64748B" stroke-width="0.9" />' +
      coresSvg +
      '<text x="' + endCx + '" y="' + (endCy + 48) + '" text-anchor="middle" font-size="11" font-weight="700" fill="' + voltColor + '">' + esc(voltText) + '</text>';

    /* Bottom spec lines matching app styling */
    const line1 = "Conductor: " + (conductor || "?") + "  |  Armor: " + (armor || "?");
    const line2 = "Type: " + (cableType || "?") + "  |  Insulation: " + (insulation || "?") + "  |  Sheath: " + (sheath || "?");
    const infoY1 = endCy + 68;
    const infoY2 = infoY1 + 16;

    const infoSvg =
      '<line x1="24" y1="' + (infoY1 - 14) + '" x2="356" y2="' + (infoY1 - 14) + '" stroke="#E2E8F0" stroke-width="1" />' +
      '<text x="190" y="' + infoY1 + '" text-anchor="middle" font-size="11.5" font-weight="700" fill="#10302A">' + esc(line1) + '</text>' +
      '<text x="190" y="' + infoY2 + '" text-anchor="middle" font-size="11" font-weight="600" fill="#0F3B33">' + esc(line2) + '</text>';

    const totalHeight = infoY2 + 16;

    return (
      '<svg viewBox="0 0 380 ' + totalHeight + '" shape-rendering="geometricPrecision" role="img" aria-label="Cable technical drawing">' +
        defsSvg +
        '<rect x="0" y="0" width="380" height="' + totalHeight + '" fill="#FFFFFF" />' +
        topSvg +
        '<g class="bolt-shape-animate">' +
          sideSvg +
          endSvg +
        '</g>' +
        infoSvg +
      '</svg>'
    );
  },

  /* Draw the Cable screen */
  renderScreen: function (container, goBack) {
    const mod = this;

    const escAttr = function (s) {
      return String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    };

    function makeOptionsHtml(items, placeholderText) {
      const opts = placeholderText ? ['<option value="">' + escAttr(placeholderText) + '</option>'] : [];
      items.forEach(function (item) {
        if (item && typeof item === "object") {
          opts.push('<option value="' + escAttr(item.code) + '">' + escAttr(item.label) + '</option>');
        } else {
          opts.push('<option value="' + escAttr(item) + '">' + escAttr(item) + '</option>');
        }
      });
      return opts.join("");
    }

    container.innerHTML =
      '<div class="item-header card-stagger" style="--card-index: 0;">' +
        '<button type="button" class="back-btn" id="cable-back-btn" aria-label="Back to Rules">' +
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
            '<button type="button" class="btn-secondary" id="cable-rebuild-btn">Rebuild</button>' +
            '<button type="button" class="btn-primary" id="cable-copy-btn">Copy</button>' +
          '</div>' +
        '</div>' +

        '<textarea id="cable-name-box" class="name-textarea" rows="2" aria-label="SAP Short Text" autocapitalize="characters" spellcheck="false" placeholder="PICK FIELDS BELOW TO BUILD NAME..."></textarea>' +

        '<div class="name-meta-row">' +
          '<span id="cable-char-counter" class="char-counter">0 / 40</span>' +
          '<p id="cable-missing-note" class="missing-note"></p>' +
        '</div>' +
      '</section>' +

      '<section class="card name-card card-stagger" style="--card-index: 2;">' +
        '<div class="name-card-top">' +
          '<h2 class="name-card-title">Long text</h2>' +
          '<div class="name-actions">' +
            '<button type="button" class="btn-secondary" id="cable-long-rebuild-btn">Rebuild</button>' +
            '<button type="button" class="btn-primary" id="cable-long-copy-btn">Copy</button>' +
          '</div>' +
        '</div>' +

        '<textarea id="cable-long-box" class="name-textarea long-textarea" rows="6" aria-label="Long text" placeholder="Pick fields below to build long text..."></textarea>' +
      '</section>' +

      '<section class="card name-card card-stagger" style="--card-index: 3;">' +
        '<div class="name-card-top">' +
          '<h2 class="name-card-title">Drawing &amp; 3D View</h2>' +
        '</div>' +
        '<div style="display: flex; gap: 1rem; flex-wrap: wrap;">' +
          '<div style="flex: 1; min-width: 260px;">' +
            '<div style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.35rem;">2D Drawing</div>' +
            '<div id="cable-drawing-frame" class="drawing-frame"></div>' +
          '</div>' +
          '<div style="flex: 1; min-width: 260px; display: flex; flex-direction: column;">' +
            '<div style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.35rem;">3D Interactive View (Rotate &amp; Zoom)</div>' +
            '<div style="position: relative; flex: 1; min-height: 240px; background: #0b1311; border-radius: 8px; overflow: hidden; border: 1px solid var(--card-border);">' +
              '<div id="cable-3d-canvas-container" style="width: 100%; height: 100%; min-height: 240px;"></div>' +
              '<div id="cable-3d-error" style="position: absolute; inset: 0; padding: 1rem; color: #f87171; font-size: 0.85rem; background: rgba(15,23,42,0.95); display: none; z-index: 10; overflow: auto;"></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>' +

      '<section class="card add-export-card card-stagger" style="--card-index: 4;">' +
        '<button type="button" class="btn-primary add-export-btn" id="cable-add-export-btn">Add to export list</button>' +
        '<p id="cable-export-feedback" class="add-export-feedback is-hidden" role="status" aria-live="polite"></p>' +
      '</section>' +

      '<section class="card card-stagger" style="--card-index: 5;">' +
        '<div class="fields-grid">' +
          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="cable-type">Cable Type</label>' +
              '<span class="field-tag is-required">Required</span>' +
            '</div>' +
            '<select id="cable-type" class="field-control">' +
              makeOptionsHtml(mod.lists.cableType, "Select cable type") +
            '</select>' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="cable-conductor">Conductor</label>' +
              '<span class="field-tag is-required">Required</span>' +
            '</div>' +
            '<select id="cable-conductor" class="field-control">' +
              makeOptionsHtml(mod.lists.conductor, "Select conductor") +
            '</select>' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="cable-cores">Cores</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<select id="cable-cores" class="field-control">' +
              makeOptionsHtml(mod.lists.cores, "Cores") +
            '</select>' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="cable-size">Size</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<select id="cable-size" class="field-control">' +
              makeOptionsHtml(mod.lists.size, "Size") +
            '</select>' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="cable-unit">Unit</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<select id="cable-unit" class="field-control">' +
              makeOptionsHtml(mod.lists.unit, "") +
            '</select>' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="cable-insulation">Insulation</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<select id="cable-insulation" class="field-control">' +
              makeOptionsHtml(mod.lists.insulation, "Select") +
            '</select>' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="cable-armor">Armor</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<select id="cable-armor" class="field-control">' +
              makeOptionsHtml(mod.lists.armor, "") +
            '</select>' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="cable-sheath">Sheath</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<select id="cable-sheath" class="field-control">' +
              makeOptionsHtml(mod.lists.sheath, "") +
            '</select>' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="cable-voltage">Voltage</label>' +
              '<span class="field-tag is-required">Required</span>' +
            '</div>' +
            '<select id="cable-voltage" class="field-control">' +
              makeOptionsHtml(mod.lists.voltage, "Select") +
            '</select>' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="cable-color">Sheath Color</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<select id="cable-color" class="field-control">' +
              makeOptionsHtml(mod.lists.color, "") +
            '</select>' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="cable-standard">Standard / Extra Specs</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<input id="cable-standard" type="text" class="field-control" placeholder="e.g. IEC 60502-1, FIRE RESISTANT" />' +
          '</div>' +
        '</div>' +
      '</section>';

    const backBtn = document.getElementById("cable-back-btn");
    const nameBox = document.getElementById("cable-name-box");
    const charCounter = document.getElementById("cable-char-counter");
    const missingNote = document.getElementById("cable-missing-note");
    const rebuildBtn = document.getElementById("cable-rebuild-btn");
    const copyBtn = document.getElementById("cable-copy-btn");
    const longBox = document.getElementById("cable-long-box");
    const longRebuildBtn = document.getElementById("cable-long-rebuild-btn");
    const longCopyBtn = document.getElementById("cable-long-copy-btn");
    const drawingFrame = document.getElementById("cable-drawing-frame");
    const addExportBtn = document.getElementById("cable-add-export-btn");
    const exportFeedback = document.getElementById("cable-export-feedback");

    const inputs = {
      cableType: document.getElementById("cable-type"),
      conductor: document.getElementById("cable-conductor"),
      cores: document.getElementById("cable-cores"),
      size: document.getElementById("cable-size"),
      unit: document.getElementById("cable-unit"),
      insulation: document.getElementById("cable-insulation"),
      armor: document.getElementById("cable-armor"),
      sheath: document.getElementById("cable-sheath"),
      voltage: document.getElementById("cable-voltage"),
      color: document.getElementById("cable-color"),
      standard: document.getElementById("cable-standard")
    };

    function readFieldValues() {
      const out = {};
      Object.keys(inputs).forEach(function (k) {
        out[k] = inputs[k].value;
      });
      return out;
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
      const canvasContainer = document.getElementById("cable-3d-canvas-container");
      const errorEl = document.getElementById("cable-3d-error");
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
