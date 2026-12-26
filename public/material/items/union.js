/* ----- PIPE UNION MODULE ----- */
window.QS_MODULES.push({
  id: "union",
  name: "Pipe union",
  searchWords: [
    "UNION",
    "PIPE UNION",
    "TUBE UNION",
    "FERRULE UNION",
    "REDUCING UNION",
    "WELD UNION",
    "UNION 3PC",
    "UNION 5PC"
  ],
  tileBg: "#D6F6E9",
  tileColor: "#0D3A2F",
  iconSvg:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M2 9h5v6H2z"></path>' +
      '<path d="M17 9h5v6h-5z"></path>' +
      '<rect x="7" y="7" width="3" height="10" rx="0.5"></rect>' +
      '<rect x="14" y="7" width="3" height="10" rx="0.5"></rect>' +
      '<rect x="10" y="5.5" width="4" height="13" rx="0.8"></rect>' +
      '<path d="M10 9.5h4"></path>' +
      '<path d="M10 14.5h4"></path>' +
    '</svg>',

  /* SAP export defaults for Pipe union */
  exportDefaults: {
    materialType: "ERSA",
    baseUnit: "EA",
    materialGroup: "Mechanical"
  },

  /* Easy-to-edit Pipe union dropdown lists */
  lists: {
    material: ["MS", "CS", "SS", "GI", "BRASS", "PVC", "CI"],
    unionType: [
      { code: "NORMAL", label: "Normal (threaded)" },
      { code: "FERRULE", label: "Ferrule" },
      { code: "FERRULE W 3PC", label: "Ferrule W 3PC" },
      { code: "FERRULE W 5PC", label: "Ferrule W 5PC" }
    ],
    sizeUnit: [
      { code: "INCH", label: "Inch" },
      { code: "MM", label: "MM" }
    ],
    inchSize: ["1/8", "1/4", "3/8", "1/2", "3/4", "1", "1.1/4", "1.1/2", "2", "2.1/2", "3", "4", "5", "6", "8", "10", "12"],
    thread: [
      { code: "G", label: "G (parallel, male or female, seals with washer or O-ring)" },
      { code: "R", label: "R (taper male, BSPT)" },
      { code: "Rc", label: "Rc (taper female, BSPT)" },
      { code: "Rp", label: "Rp (parallel female, takes an R male, seals on the thread)" },
      { code: "RXRc", label: "RXRc (BSPT male + female)" },
      { code: "NPT", label: "NPT thread (taper)" }
    ],
    schedule: ["150#", "300#", "600#", "2000#", "3000#", "6000#"],
    pressureRating: ["150#", "300#", "600#", "2000#", "3000#", "6000#", "PN16", "PN25", "PN40"]
  },

  /* Easy-to-edit material colors for the drawing */
  materialColors: {
    "MS": { fill: "#6B7280", shade: "#4B5563", stroke: "#1F2937", detail: "#374151", dot: "#5B6472", shine: false },
    "CS": { fill: "#525C68", shade: "#363F4A", stroke: "#111827", detail: "#1F2937", dot: "#414A54", shine: false },
    "SS": { fill: "#E8EEF4", shade: "#CBD5E1", stroke: "#475569", detail: "#64748B", dot: "#DCE5EE", shine: true },
    "GI": { fill: "#F1F5F9", shade: "#DCE4EC", stroke: "#64748B", detail: "#94A3B8", dot: "#E5ECF3", shine: false },
    "BRASS": { fill: "#E9C46A", shade: "#CCA03F", stroke: "#7C5810", detail: "#9A7018", dot: "#E0B347", shine: false },
    "PVC": { fill: "#CBD5E1", shade: "#94A3B8", stroke: "#334155", detail: "#475569", dot: "#B8C4D4", shine: false },
    "CI": { fill: "#4B5563", shade: "#374151", stroke: "#111827", detail: "#1F2937", dot: "#434C59", shine: false }
  },

  /* Easy-to-edit plain-word meanings for Long text */
  meanings: {
    material: {
      "MS": "Mild steel",
      "CS": "Carbon steel",
      "SS": "Stainless steel",
      "GI": "Galvanized iron",
      "BRASS": "Brass",
      "PVC": "PVC",
      "CI": "Cast iron"
    },
    unionType: {
      "NORMAL": "Normal (threaded)",
      "FERRULE": "Ferrule",
      "FERRULE W 3PC": "Ferrule W 3PC",
      "FERRULE W 5PC": "Ferrule W 5PC"
    },
    sizeUnit: {
      "INCH": "inch",
      "MM": "mm"
    },
    thread: {
      "G": "G thread (BSPP parallel, seals with washer or O-ring)",
      "R": "R thread (BSPT taper male)",
      "Rc": "Rc thread (BSPT taper female)",
      "Rp": "Rp thread (BSPT system parallel female, takes an R male)",
      "RXRc": "R male and Rc female threads (BSPT taper)",
      "NPT": "NPT thread (taper)"
    }
  },

  /* Build SAP Short Text (max 40 chars, never auto-cut) */
  buildShortText: function (values) {
    const clean = function (v) {
      return String(v || "").trim().replace(/\s+/g, " ");
    };
    const upper = function (v) {
      return clean(v).toUpperCase();
    };
    const normalizeMaterial = function (choice, otherVal) {
      const raw = choice === "__OTHER__" ? upper(otherVal) : upper(choice);
      if (!raw) return "";
      if (raw === "STEEL" || raw === "MILD STEEL") return "MS";
      if (raw === "GALVANIZED" || raw === "GALVANISED" || raw === "GALVANIZED IRON") return "GI";
      if (raw === "CARBON STEEL") return "CS";
      if (raw === "STAINLESS STEEL") return "SS";
      if (raw === "CAST IRON") return "CI";
      return raw;
    };
    const normalizeUnionType = function (val) {
      const raw = upper(val);
      if (!raw) return "";
      if (raw === "NORMAL" || raw === "NORMAL (THREADED)" || raw === "THREADED") return "NORMAL";
      if (raw === "FERRULE") return "FERRULE";
      if (raw === "FERRULE W 3PC" || raw === "WELD 3PC" || raw === "3PC" || raw === "W 3PC") return "FERRULE W 3PC";
      if (raw === "FERRULE W 5PC" || raw === "WELD 5PC" || raw === "5PC" || raw === "W 5PC") return "FERRULE W 5PC";
      return raw;
    };
    const normalizeSizeUnit = function (val) {
      const raw = upper(val);
      if (raw === "MM") return "MM";
      if (raw === "INCH" || raw === "IN") return "INCH";
      return "";
    };
    const normalizeThread = function (choice, otherVal) {
      const raw = choice === "__OTHER__" ? clean(otherVal) : clean(choice);
      if (!raw) return "";
      const u = raw.toUpperCase();
      if (u === "BSPP" || u === "G") return "G";
      if (u === "BSPT" || u.indexOf("CONICAL") !== -1) return "Rc";
      if (u === "R") return "R";
      if (u === "RC") return "Rc";
      if (u === "RP") return "Rp";
      if (u === "RXRC" || u.replace(/\s+/g, "") === "RXRC") return "RXRc";
      if (u === "NPT") return "NPT";
      return u;
    };
    const formatSchedule = function (choice, otherVal) {
      const raw = choice === "__OTHER__" ? upper(otherVal) : upper(choice);
      if (!raw) return "";
      if (/^SCH/.test(raw)) return raw;
      if (/#/.test(raw) || /CLASS|LB/.test(raw)) return raw;
      if (/^(?:5|10|20|30|40|60|80|100|120|140|160)S?$/.test(raw) || /^(?:STD|XS|XXS)$/.test(raw)) {
        return "SCH" + raw;
      }
      return raw;
    };
    const formatRating = function (choice, otherVal) {
      return choice === "__OTHER__" ? upper(otherVal) : upper(choice);
    };
    const parseSizeValue = function (raw) {
      if (!raw) return NaN;
      const s = String(raw).replace(/"/g, "").replace(/MM$/i, "").trim();
      const mixed = s.match(/^(\d+)[.\s-]+(\d+)\/(\d+)$/);
      if (mixed) return Number(mixed[1]) + (Number(mixed[2]) / Number(mixed[3]));
      const frac = s.match(/^(\d+)\/(\d+)$/);
      if (frac) return Number(frac[1]) / Number(frac[2]);
      const num = parseFloat(s);
      return isNaN(num) ? NaN : num;
    };
    const cleanRawSize = function (choice, otherVal, unit) {
      const raw = choice === "__OTHER__" ? clean(otherVal) : clean(choice);
      if (!raw) return "";
      if (unit === "MM") {
        return raw.replace(/\s*mm$/i, "").trim();
      }
      return raw.replace(/"/g, "").toUpperCase().trim();
    };

    const material = normalizeMaterial(values.material, values.materialOther);
    const unionType = normalizeUnionType(values.unionType);
    const isNormal = !unionType || unionType === "NORMAL";
    const sizeUnitRaw = normalizeSizeUnit(values.sizeUnit);
    const unit = sizeUnitRaw || "INCH";

    const s1 = cleanRawSize(values.size1, values.size1Other, unit);
    const s2 = cleanRawSize(values.size2, values.size2Other, unit);
    const thread = isNormal ? normalizeThread(values.thread, values.threadOther) : "";
    const legacySchedRaw = isNormal ? formatSchedule(values.schedule, values.scheduleOther) : "";
    const isLegacySch = /^SCH/i.test(legacySchedRaw);
    const pressureRating = formatRating(values.pressureRating, values.pressureRatingOther) || (isLegacySch ? "" : legacySchedRaw);

    const hasAnyField = Boolean(material || unionType || sizeUnitRaw || s1 || s2 || thread || pressureRating);
    if (!hasAnyField) {
      return "";
    }

    const isG = isNormal && thread === "G";

    let first = s1;
    let second = s2;
    if (s1 && s2) {
      const v1 = parseSizeValue(s1);
      const v2 = parseSizeValue(s2);
      if (!isNaN(v1) && !isNaN(v2) && v2 > v1) {
        first = s2;
        second = s1;
      }
    }

    let sizePart = "";
    if (first && second) {
      const v1 = parseSizeValue(first);
      const v2 = parseSizeValue(second);
      const same = (!isNaN(v1) && !isNaN(v2)) ? (v1 === v2) : (first === second);
      if (same) {
        sizePart = unit === "MM" ? (first + "MM") : (first + '"');
      } else {
        sizePart = unit === "MM" ? (first + "X" + second + "MM") : (first + '"X' + second + '"');
      }
    } else if (first || second) {
      const single = first || second;
      sizePart = unit === "MM" ? (single + "MM") : (single + '"');
    }

    if (isG && sizePart) {
      sizePart = "G" + sizePart.replace(/^G(?=\d|\.|")/i, "");
    }

    const matPart = material || "?";
    let typeWords = "PIPE UNION";
    if (unionType === "FERRULE") {
      typeWords = "PIPE UNION FERRULE";
    } else if (unionType === "FERRULE W 3PC") {
      typeWords = "PIPE UNION FERRULE W 3PC";
    } else if (unionType === "FERRULE W 5PC") {
      typeWords = "PIPE UNION FERRULE W 5PC";
    }

    const threadPart = (isNormal && thread && !isG) ? thread : "";

    return [matPart, typeWords, sizePart, threadPart, pressureRating]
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
    const normalizeMaterial = function (choice, otherVal) {
      const raw = choice === "__OTHER__" ? clean(otherVal) : clean(choice);
      if (!raw) return "";
      const u = raw.toUpperCase();
      if (u === "STEEL" || u === "MILD STEEL") return "MS";
      if (u === "GALVANIZED" || u === "GALVANISED" || u === "GALVANIZED IRON") return "GI";
      if (u === "CARBON STEEL") return "CS";
      if (u === "STAINLESS STEEL") return "SS";
      if (u === "CAST IRON") return "CI";
      return raw;
    };
    const normalizeUnionType = function (val) {
      const raw = upper(val);
      if (!raw) return "";
      if (raw === "NORMAL" || raw === "NORMAL (THREADED)" || raw === "THREADED") return "NORMAL";
      if (raw === "FERRULE") return "FERRULE";
      if (raw === "FERRULE W 3PC" || raw === "WELD 3PC" || raw === "3PC" || raw === "W 3PC") return "FERRULE W 3PC";
      if (raw === "FERRULE W 5PC" || raw === "WELD 5PC" || raw === "5PC" || raw === "W 5PC") return "FERRULE W 5PC";
      return raw;
    };
    const normalizeSizeUnit = function (val) {
      const raw = upper(val);
      if (raw === "MM") return "MM";
      if (raw === "INCH" || raw === "IN") return "INCH";
      return "";
    };
    const normalizeThread = function (choice, otherVal) {
      const raw = choice === "__OTHER__" ? clean(otherVal) : clean(choice);
      if (!raw) return "";
      const u = raw.toUpperCase();
      if (u === "BSPP" || u === "G") return "G";
      if (u === "BSPT" || u.indexOf("CONICAL") !== -1) return "Rc";
      if (u === "R") return "R";
      if (u === "RC") return "Rc";
      if (u === "RP") return "Rp";
      if (u === "RXRC" || u.replace(/\s+/g, "") === "RXRC") return "RXRc";
      if (u === "NPT") return "NPT";
      return u;
    };
    const formatSchedule = function (choice, otherVal) {
      const raw = choice === "__OTHER__" ? upper(otherVal) : upper(choice);
      if (!raw) return "";
      if (/^SCH/.test(raw) || /#/.test(raw) || /CLASS|LB/.test(raw)) return raw;
      if (/^(?:5|10|20|30|40|60|80|100|120|140|160)S?$/.test(raw) || /^(?:STD|XS|XXS)$/.test(raw)) {
        return "SCH" + raw;
      }
      return raw;
    };
    const formatRating = function (choice, otherVal) {
      return choice === "__OTHER__" ? upper(otherVal) : upper(choice);
    };
    const parseSizeValue = function (raw) {
      if (!raw) return NaN;
      const s = String(raw).replace(/"/g, "").replace(/MM$/i, "").trim();
      const mixed = s.match(/^(\d+)[.\s-]+(\d+)\/(\d+)$/);
      if (mixed) return Number(mixed[1]) + (Number(mixed[2]) / Number(mixed[3]));
      const frac = s.match(/^(\d+)\/(\d+)$/);
      if (frac) return Number(frac[1]) / Number(frac[2]);
      const num = parseFloat(s);
      return isNaN(num) ? NaN : num;
    };
    const cleanRawSize = function (choice, otherVal, unit) {
      const raw = choice === "__OTHER__" ? clean(otherVal) : clean(choice);
      if (!raw) return "";
      if (unit === "MM") {
        return raw.replace(/\s*mm$/i, "").trim();
      }
      return raw.replace(/"/g, "").trim();
    };

    const matRaw = normalizeMaterial(values.material, values.materialOther);
    const matCode = upper(matRaw);
    const unionType = normalizeUnionType(values.unionType);
    const sizeUnitRaw = normalizeSizeUnit(values.sizeUnit);
    const unit = sizeUnitRaw || "INCH";
    const isNormal = !unionType || unionType === "NORMAL";

    const s1 = cleanRawSize(values.size1, values.size1Other, unit);
    const s2 = cleanRawSize(values.size2, values.size2Other, unit);
    const thread = isNormal ? normalizeThread(values.thread, values.threadOther) : "";
    const legacySchedRaw = isNormal ? formatSchedule(values.schedule, values.scheduleOther) : "";
    const isLegacySch = /^SCH/i.test(legacySchedRaw);
    const pressureRating = formatRating(values.pressureRating, values.pressureRatingOther) || (isLegacySch ? "" : legacySchedRaw);

    const hasAnyField = Boolean(matRaw || unionType || sizeUnitRaw || s1 || s2 || thread || pressureRating);
    if (!hasAnyField) {
      return "";
    }

    let first = s1;
    let second = s2;
    let sizesDiffer = false;
    if (s1 && s2) {
      const v1 = parseSizeValue(s1);
      const v2 = parseSizeValue(s2);
      if (!isNaN(v1) && !isNaN(v2)) {
        sizesDiffer = v1 !== v2;
        if (v2 > v1) {
          first = s2;
          second = s1;
        }
      } else {
        sizesDiffer = upper(s1) !== upper(s2);
      }
    }

    const matWord = matCode ? (mod.meanings.material[matCode] || matRaw) : "Not specified";
    let baseSentence = "";

    if (unionType === "FERRULE") {
      baseSentence = matWord + " tube union, ferrule type, with middle body, 2 nuts and ferrule rings, for joining two tubes without welding or threading.";
    } else if (unionType === "FERRULE W 3PC") {
      baseSentence = matWord + " pipe union, ferrule type, weldable, 3 piece (2 weld end pieces and 1 nut), welded to the pipe and opened by the nut.";
    } else if (unionType === "FERRULE W 5PC") {
      baseSentence = matWord + " pipe union, ferrule type, weldable, 5 piece (2 weld end pieces, 2 nuts and 1 middle body), middle body can be removed without cutting.";
    } else if (sizesDiffer) {
      baseSentence = matWord + " reducing pipe union, threaded, 3 piece (2 end pieces and 1 nut), for joining two pipes of different size.";
    } else {
      baseSentence = matWord + " pipe union, threaded, 3 piece (2 end pieces and 1 nut), for joining two pipes so they can be disconnected without cutting.";
    }

    const details = [];
    const unitWord = unit === "MM" ? "mm" : "inch";
    if (first && second && sizesDiffer) {
      details.push("Size: " + first + " " + unitWord + " x " + second + " " + unitWord + ".");
    } else if (first || second) {
      details.push("Size: " + (first || second) + " " + unitWord + ".");
    }

    if (isNormal && thread) {
      const threadMeaning = mod.meanings.thread ? (mod.meanings.thread[thread] || "") : "";
      const isKnownThread = thread === "G" || thread === "R" || thread === "Rc" || thread === "Rp" || thread === "RXRc" || thread === "NPT";
      details.push("Thread type: " + ((isKnownThread && threadMeaning) ? threadMeaning : (thread + (threadMeaning ? (" (" + threadMeaning + ")") : ""))) + ".");
    }
    if (pressureRating) {
      details.push("Pressure rating: " + pressureRating + ".");
    }

    return details.length > 0 ? (baseSentence + " " + details.join(" ")) : baseSentence;
  },

  /* Find which Required fields are still empty */
  getMissingRequired: function (values) {
    const clean = function (v) {
      return String(v || "").trim().replace(/\s+/g, " ");
    };
    const resolveChoice = function (choice, otherVal) {
      if (choice === "__OTHER__") return clean(otherVal);
      return clean(choice);
    };

    const missing = [];
    if (!resolveChoice(values.material, values.materialOther)) missing.push("Material");
    if (!clean(values.unionType)) missing.push("Union type");
    return missing;
  },

  /* Build crisp 2D SVG drawing showing exact part count for each union type */
  buildDrawingSvg: function (values, shortNameText, extraArgs) {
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
    const normalizeMaterial = function (choice, otherVal) {
      const raw = choice === "__OTHER__" ? upper(otherVal) : upper(choice);
      if (!raw) return "";
      if (raw === "STEEL" || raw === "MILD STEEL") return "MS";
      if (raw === "GALVANIZED" || raw === "GALVANISED" || raw === "GALVANIZED IRON") return "GI";
      if (raw === "CARBON STEEL") return "CS";
      if (raw === "STAINLESS STEEL") return "SS";
      if (raw === "CAST IRON") return "CI";
      return raw;
    };
    const normalizeUnionType = function (val) {
      const raw = upper(val);
      if (!raw) return "";
      if (raw === "NORMAL" || raw === "NORMAL (THREADED)" || raw === "THREADED") return "NORMAL";
      if (raw === "FERRULE") return "FERRULE";
      if (raw === "FERRULE W 3PC" || raw === "WELD 3PC" || raw === "3PC" || raw === "W 3PC") return "FERRULE W 3PC";
      if (raw === "FERRULE W 5PC" || raw === "WELD 5PC" || raw === "5PC" || raw === "W 5PC") return "FERRULE W 5PC";
      return raw;
    };
    const normalizeThread = function (choice, otherVal) {
      const raw = choice === "__OTHER__" ? clean(otherVal) : clean(choice);
      if (!raw) return "";
      const u = raw.toUpperCase();
      if (u === "BSPP" || u === "G") return "G";
      if (u === "BSPT" || u.indexOf("CONICAL") !== -1) return "Rc";
      if (u === "R") return "R";
      if (u === "RC") return "Rc";
      if (u === "RP") return "Rp";
      if (u === "RXRC" || u.replace(/\s+/g, "") === "RXRC") return "RXRc";
      if (u === "NPT") return "NPT";
      return u;
    };
    const formatSchedule = function (choice, otherVal) {
      const raw = choice === "__OTHER__" ? upper(otherVal) : upper(choice);
      if (!raw) return "";
      if (/^SCH/.test(raw) || /#/.test(raw) || /CLASS|LB/.test(raw)) return raw;
      if (/^(?:5|10|20|30|40|60|80|100|120|140|160)S?$/.test(raw) || /^(?:STD|XS|XXS)$/.test(raw)) {
        return "SCH" + raw;
      }
      return raw;
    };
    const parseSizeValue = function (raw) {
      if (!raw) return NaN;
      const s = String(raw).replace(/"/g, "").replace(/MM$/i, "").trim();
      const mixed = s.match(/^(\d+)[.\s-]+(\d+)\/(\d+)$/);
      if (mixed) return Number(mixed[1]) + (Number(mixed[2]) / Number(mixed[3]));
      const frac = s.match(/^(\d+)\/(\d+)$/);
      if (frac) return Number(frac[1]) / Number(frac[2]);
      const num = parseFloat(s);
      return isNaN(num) ? NaN : num;
    };
    const cleanRawSize = function (choice, otherVal, unit) {
      const raw = choice === "__OTHER__" ? clean(otherVal) : clean(choice);
      if (!raw) return "";
      if (unit === "MM") {
        return raw.replace(/\s*mm$/i, "").trim();
      }
      return raw.replace(/"/g, "").toUpperCase().trim();
    };

    const material = normalizeMaterial(values.material, values.materialOther);
    const unionType = normalizeUnionType(values.unionType) || "NORMAL";
    const isNormal = unionType === "NORMAL";
    const isFerrule = unionType === "FERRULE";
    const isWeld3 = unionType === "FERRULE W 3PC";
    const isWeld5 = unionType === "FERRULE W 5PC";
    const unit = upper(values.sizeUnit) === "MM" ? "MM" : "INCH";

    const s1 = cleanRawSize(values.size1, values.size1Other, unit);
    const s2 = cleanRawSize(values.size2, values.size2Other, unit);
    const thread = isNormal ? normalizeThread(values.thread, values.threadOther) : "";
    const legacySchedRaw = isNormal ? formatSchedule(values.schedule, values.scheduleOther) : "";
    const isLegacySch = /^SCH/i.test(legacySchedRaw);
    const pressureRating = (values.pressureRating === "__OTHER__"
      ? upper(values.pressureRatingOther)
      : upper(values.pressureRating)) || (isLegacySch ? "" : legacySchedRaw);

    let leftRaw = s1;
    let rightRaw = s2;
    let v1 = parseSizeValue(s1);
    let v2 = parseSizeValue(s2);
    if (s1 && s2 && !isNaN(v1) && !isNaN(v2) && v2 > v1) {
      leftRaw = s2;
      rightRaw = s1;
      const tmp = v1;
      v1 = v2;
      v2 = tmp;
    } else if (!s1 && s2) {
      leftRaw = s2;
      rightRaw = s2;
      v1 = v2;
    } else if (s1 && !s2) {
      rightRaw = s1;
      v2 = v1;
    }

    const sizesDiffer = Boolean(s1 && s2 && !isNaN(v1) && !isNaN(v2) && v1 !== v2);

    /* Scale pipe half-heights from actual sizes */
    const computeRadius = function (val, isSmaller) {
      if (sizesDiffer) {
        const bigV = Math.max(v1, v2);
        const smallV = Math.min(v1, v2);
        const ratio = bigV > 0 ? (smallV / bigV) : 0.65;
        const clampedRatio = Math.max(0.48, Math.min(0.8, ratio));
        return isSmaller ? Math.round(28 * clampedRatio) : 28;
      }
      if (!isNaN(val) && val > 0) {
        if (unit === "MM") {
          return Math.round(Math.max(15, Math.min(28, 13 + val * 0.25)));
        }
        return Math.round(Math.max(15, Math.min(28, 15 + Math.log2(val + 1) * 4.5)));
      }
      return isFerrule ? 18 : 22;
    };

    const rLeft = computeRadius(v1, false);
    const rRight = sizesDiffer ? computeRadius(v2, true) : rLeft;

    const formatSideLabel = function (raw) {
      if (!raw) return "?";
      const base = unit === "MM" ? (raw + "MM") : (raw + '"');
      return (isNormal && thread === "G") ? ("G" + base.replace(/^G(?=\d|\.|")/i, "")) : base;
    };

    const hasMat = Boolean(material);
    const matPalette = (material && mod.materialColors && mod.materialColors[material]) ? mod.materialColors[material] : null;
    const useShine = Boolean(matPalette && matPalette.shine);
    const fillColor = matPalette ? matPalette.fill : (hasMat ? "#D5DCE3" : "#EEF2F6");
    const shadeColor = matPalette ? matPalette.shade : (hasMat ? "#BCC7D2" : "#E2E8F0");
    const midColor = useShine ? "#FFFFFF" : fillColor;
    const strokeColor = matPalette ? matPalette.stroke : (hasMat ? "#475569" : "#94A3B8");
    const detailColor = matPalette ? matPalette.detail : (hasMat ? "#64748B" : "#94A3B8");
    const dotColor = matPalette ? matPalette.dot : (hasMat ? "#D5DCE3" : "#EEF2F6");

    /* Accent shade for ferrule rings so they stand out cleanly */
    const ringFill = material === "BRASS" ? "#F5E1A4" : "#94A3B8";
    const ringStroke = material === "BRASS" ? "#7C5810" : "#334155";

    mod._svgUid = (mod._svgUid || 0) + 1;
    const uid = "union-g" + mod._svgUid + "-" + Math.random().toString(36).slice(2, 6);

    const topText = clean(shortNameText);
    const topLines = topText ? wrapLines(topText, 38) : ["NEW PIPE UNION"];
    const topIsPlaceholder = !topText;
    const topShift = Math.max(0, topLines.length - 1) * 15;

    const topSvg = topLines.map(function (line, i) {
      const y = 22 + i * 15;
      const color = topIsPlaceholder ? "#94A3B8" : (topText.length > 40 ? "#B91C1C" : "#10302A");
      return (
        '<text x="190" y="' + y + '" text-anchor="middle" font-size="13" font-weight="700" fill="' + color + '">' +
          esc(line) +
        '</text>'
      );
    }).join("");

    const cy = 120 + topShift;
    const cylStops =
      '<stop offset="0%" stop-color="' + shadeColor + '" />' +
      '<stop offset="28%" stop-color="' + fillColor + '" />' +
      '<stop offset="48%" stop-color="' + midColor + '" />' +
      '<stop offset="72%" stop-color="' + fillColor + '" />' +
      '<stop offset="100%" stop-color="' + shadeColor + '" />';

    const nutStops =
      '<stop offset="0%" stop-color="' + shadeColor + '" />' +
      '<stop offset="20%" stop-color="' + fillColor + '" />' +
      '<stop offset="50%" stop-color="' + midColor + '" />' +
      '<stop offset="80%" stop-color="' + fillColor + '" />' +
      '<stop offset="100%" stop-color="' + shadeColor + '" />';

    const defsSvg =
      '<defs>' +
        '<linearGradient id="' + uid + '-cyl" x1="0" y1="0" x2="0" y2="1">' + cylStops + '</linearGradient>' +
        '<linearGradient id="' + uid + '-nut" x1="0" y1="0" x2="0" y2="1">' + nutStops + '</linearGradient>' +
      '</defs>';

    const drawHexNut = function (x, w, halfH, labelNum) {
      const top = cy - halfH;
      const h = halfH * 2;
      const flat = halfH * 0.48;
      let svg =
        '<rect x="' + x + '" y="' + top + '" width="' + w + '" height="' + h + '" rx="3" fill="url(#' + uid + '-nut)" stroke="' + strokeColor + '" stroke-width="1.35" />' +
        '<line x1="' + (x + 2) + '" y1="' + (cy - flat) + '" x2="' + (x + w - 2) + '" y2="' + (cy - flat) + '" stroke="' + strokeColor + '" stroke-width="1" opacity="0.85" />' +
        '<line x1="' + (x + 2) + '" y1="' + (cy + flat) + '" x2="' + (x + w - 2) + '" y2="' + (cy + flat) + '" stroke="' + strokeColor + '" stroke-width="1" opacity="0.85" />';
      if (labelNum) {
        svg +=
          '<text x="' + (x + w / 2) + '" y="' + (cy + 3.5) + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="' + strokeColor + '">' + esc(labelNum) + '</text>';
      }
      return svg;
    };

    const drawPipePiece = function (x1, x2, halfH, mode, labelNum) {
      const top = cy - halfH;
      const bot = cy + halfH;
      const w = x2 - x1;
      let svg =
        '<rect x="' + x1 + '" y="' + top + '" width="' + w + '" height="' + (halfH * 2) + '" fill="url(#' + uid + '-cyl)" stroke="' + strokeColor + '" stroke-width="1.25" />';
      if (mode === "thd-left") {
        for (let dx = 6; dx <= Math.min(22, w - 4); dx += 5) {
          svg += '<line x1="' + (x1 + dx) + '" y1="' + top + '" x2="' + (x1 + dx) + '" y2="' + bot + '" stroke="' + strokeColor + '" stroke-width="1" opacity="0.7" />';
        }
      } else if (mode === "thd-right") {
        for (let dx = 6; dx <= Math.min(22, w - 4); dx += 5) {
          svg += '<line x1="' + (x2 - dx) + '" y1="' + top + '" x2="' + (x2 - dx) + '" y2="' + bot + '" stroke="' + strokeColor + '" stroke-width="1" opacity="0.7" />';
        }
      } else if (mode === "weld-left") {
        svg +=
          '<line x1="' + (x1 + 7) + '" y1="' + (top + 1) + '" x2="' + (x1 + 7) + '" y2="' + (bot - 1) + '" stroke="' + detailColor + '" stroke-width="1.1" />' +
          '<line x1="' + x1 + '" y1="' + top + '" x2="' + (x1 + 7) + '" y2="' + (top + 4) + '" stroke="' + strokeColor + '" stroke-width="1" />' +
          '<line x1="' + x1 + '" y1="' + bot + '" x2="' + (x1 + 7) + '" y2="' + (bot - 4) + '" stroke="' + strokeColor + '" stroke-width="1" />';
      } else if (mode === "weld-right") {
        svg +=
          '<line x1="' + (x2 - 7) + '" y1="' + (top + 1) + '" x2="' + (x2 - 7) + '" y2="' + (bot - 1) + '" stroke="' + detailColor + '" stroke-width="1.1" />' +
          '<line x1="' + x2 + '" y1="' + top + '" x2="' + (x2 - 7) + '" y2="' + (top + 4) + '" stroke="' + strokeColor + '" stroke-width="1" />' +
          '<line x1="' + x2 + '" y1="' + bot + '" x2="' + (x2 - 7) + '" y2="' + (bot - 4) + '" stroke="' + strokeColor + '" stroke-width="1" />';
      }
      if (labelNum) {
        svg +=
          '<text x="' + ((x1 + x2) / 2) + '" y="' + (cy + 3.5) + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="' + strokeColor + '">' + esc(labelNum) + '</text>';
      }
      return svg;
    };

    const drawShoulder = function (x, w, halfH) {
      return '<rect x="' + x + '" y="' + (cy - halfH) + '" width="' + w + '" height="' + (halfH * 2) + '" rx="1.5" fill="url(#' + uid + '-cyl)" stroke="' + strokeColor + '" stroke-width="1.2" />';
    };

    let partsSvg = "";
    let calloutLines = "";
    let maxHalfH = Math.max(rLeft, rRight);
    let labelHalfHA = rLeft;
    let labelHalfHB = rRight;
    let labelLeftX = null;
    let labelRightX = null;
    let xStart = 76;
    let xEnd = 304;
    let partSummary = "";

    if (isFerrule) {
      /* Middle body + 2 nuts + 2 ferrule rings */
      xStart = 54;
      xEnd = 326;
      const midW = 54;
      const midX = 190 - midW / 2;
      const midH = Math.max(rLeft, rRight) + 12;
      const nutW = 28;
      const nutLeftH = rLeft + 17;
      const nutRightH = rRight + 17;
      const ringW = 11;
      const ringGap = 5;

      const leftNutX = midX - ringGap - ringW - ringGap - nutW;
      const leftRingX = midX - ringGap - ringW;
      const rightRingX = midX + midW + ringGap;
      const rightNutX = midX + midW + ringGap + ringW + ringGap;

      maxHalfH = Math.max(midH, nutLeftH, nutRightH);

      /* Left and right tubes entering the union */
      partsSvg += drawPipePiece(xStart, leftNutX, rLeft, "tube", "");
      partsSvg += drawPipePiece(rightNutX + nutW, xEnd, rRight, "tube", "");

      /* Left nut */
      partsSvg += drawHexNut(leftNutX, nutW, nutLeftH, "N1");

      /* Left ferrule ring (tapered cone collar) */
      partsSvg +=
        '<polygon points="' +
          leftRingX + ',' + (cy - rLeft - 6) + ' ' +
          (leftRingX + ringW) + ',' + (cy - rLeft - 2) + ' ' +
          (leftRingX + ringW) + ',' + (cy + rLeft + 2) + ' ' +
          leftRingX + ',' + (cy + rLeft + 6) +
        '" fill="' + ringFill + '" stroke="' + ringStroke + '" stroke-width="1.2" />';

      /* Middle body */
      partsSvg += drawHexNut(midX, midW, midH, "BODY");

      /* Right ferrule ring (mirrored tapered cone collar) */
      partsSvg +=
        '<polygon points="' +
          rightRingX + ',' + (cy - rRight - 2) + ' ' +
          (rightRingX + ringW) + ',' + (cy - rRight - 6) + ' ' +
          (rightRingX + ringW) + ',' + (cy + rRight + 6) + ' ' +
          rightRingX + ',' + (cy + rRight + 2) +
        '" fill="' + ringFill + '" stroke="' + ringStroke + '" stroke-width="1.2" />';

      /* Right nut */
      partsSvg += drawHexNut(rightNutX, nutW, nutRightH, "N2");

      const ringLabelY = cy + maxHalfH + 22;
      calloutLines =
        '<line x1="' + (leftRingX + ringW / 2) + '" y1="' + (cy + rLeft + 6) + '" x2="' + (leftRingX + ringW / 2) + '" y2="' + (ringLabelY - 10) + '" stroke="' + ringStroke + '" stroke-width="0.9" stroke-dasharray="2 2" />' +
        '<text x="' + (leftRingX + ringW / 2) + '" y="' + ringLabelY + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="' + ringStroke + '">Ferrule</text>' +
        '<line x1="' + (rightRingX + ringW / 2) + '" y1="' + (cy + rRight + 6) + '" x2="' + (rightRingX + ringW / 2) + '" y2="' + (ringLabelY - 10) + '" stroke="' + ringStroke + '" stroke-width="0.9" stroke-dasharray="2 2" />' +
        '<text x="' + (rightRingX + ringW / 2) + '" y="' + ringLabelY + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="' + ringStroke + '">Ferrule</text>';

      partSummary = "Middle body + 2 nuts + 2 ferrule rings";
    } else if (isWeld5) {
      /* 5 piece: 2 weld end pieces, 2 nuts, 1 removable middle body */
      xStart = 54;
      xEnd = 326;
      const midW = 54;
      const midX = 190 - midW / 2;
      const nutW = 28;
      const leftNutX = midX - nutW - 4;
      const rightNutX = midX + midW + 4;
      const midH = Math.max(rLeft, rRight) + 6;
      const nutLeftH = rLeft + 18;
      const nutRightH = rRight + 18;
      maxHalfH = Math.max(midH, nutLeftH, nutRightH);

      /* Left weld end (piece 1) */
      partsSvg += drawPipePiece(xStart, leftNutX, rLeft, "weld-left", "1");
      /* Left nut (piece 2) */
      partsSvg += drawHexNut(leftNutX, nutW, nutLeftH, "2");
      /* Removable middle body (piece 3) */
      partsSvg +=
        '<rect x="' + midX + '" y="' + (cy - midH) + '" width="' + midW + '" height="' + (midH * 2) + '" rx="2" fill="url(#' + uid + '-cyl)" stroke="' + strokeColor + '" stroke-width="1.35" />' +
        '<line x1="' + (midX + 6) + '" y1="' + (cy - midH + 5) + '" x2="' + (midX + midW - 6) + '" y2="' + (cy - midH + 5) + '" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="0.55" />' +
        '<text x="190" y="' + (cy + 3.5) + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="' + strokeColor + '">3</text>';
      /* Right nut (piece 4) */
      partsSvg += drawHexNut(rightNutX, nutW, nutRightH, "4");
      /* Right weld end (piece 5) */
      partsSvg += drawPipePiece(rightNutX + nutW, xEnd, rRight, "weld-right", "5");

      const lblY = cy + maxHalfH + 22;
      calloutLines =
        '<line x1="' + midX + '" y1="' + (cy + midH + 2) + '" x2="' + midX + '" y2="' + (lblY - 9) + '" stroke="' + detailColor + '" stroke-width="0.9" stroke-dasharray="2 2" />' +
        '<line x1="' + (midX + midW) + '" y1="' + (cy + midH + 2) + '" x2="' + (midX + midW) + '" y2="' + (lblY - 9) + '" stroke="' + detailColor + '" stroke-width="0.9" stroke-dasharray="2 2" />' +
        '<text x="190" y="' + lblY + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="' + detailColor + '">Removable middle body</text>';

      partSummary = "5 pieces: 2 weld ends + 2 nuts + 1 middle body";
    } else if (isWeld3) {
      /* 3 piece: 2 weld end pieces + 1 central nut */
      xStart = 72;
      xEnd = 308;
      const nutW = 46;
      const nutX = 190 - nutW / 2;
      const shW = 14;
      const nutH = Math.max(rLeft, rRight) + 18;
      maxHalfH = nutH;

      /* Left weld end (piece 1) */
      partsSvg += drawPipePiece(xStart, nutX - shW - 3, rLeft, "weld-left", "1");
      partsSvg += drawShoulder(nutX - shW - 3, shW, rLeft + 8);
      /* Central union nut (piece 2) */
      partsSvg += drawHexNut(nutX, nutW, nutH, "2");
      /* Right weld end (piece 3) */
      partsSvg += drawShoulder(nutX + nutW + 3, shW, rRight + 8);
      partsSvg += drawPipePiece(nutX + nutW + 3 + shW, xEnd, rRight, "weld-right", "3");

      partSummary = "3 pieces: 2 weld ends + 1 nut";
    } else {
      /* Normal (threaded) 3-part octagonal pipe union: End A + Nut + End B */
      const exploded = Boolean((extraArgs && extraArgs.exploded) || values.exploded);
      const dimsTable = [
        { inch: 0.125, B: 1.375, L: 1.625 },
        { inch: 0.25,  B: 1.375, L: 1.625 },
        { inch: 0.375, B: 1.625, L: 1.750 },
        { inch: 0.5,   B: 1.813, L: 2.000 },
        { inch: 0.75,  B: 2.250, L: 2.313 },
        { inch: 1.0,   B: 2.563, L: 2.500 },
        { inch: 1.25,  B: 3.063, L: 2.813 },
        { inch: 2.0,   B: 4.063, L: 3.438 }
      ];
      const lookupBL = function (rawSize) {
        let nomIn = NaN;
        if (rawSize) {
          const parsed = parseSizeValue(String(rawSize).replace(/-/g, "."));
          if (!isNaN(parsed) && parsed > 0) {
            nomIn = unit === "MM" ? Math.max(0.125, (parsed - 6) / 25.4) : parsed;
          }
        }
        if (isNaN(nomIn)) nomIn = 1.0;
        if (nomIn <= dimsTable[0].inch) return { B: dimsTable[0].B, L: dimsTable[0].L };
        for (let i = 0; i < dimsTable.length - 1; i++) {
          const a = dimsTable[i];
          const b = dimsTable[i + 1];
          if (Math.abs(nomIn - a.inch) < 0.01) return { B: a.B, L: a.L };
          if (Math.abs(nomIn - b.inch) < 0.01) return { B: b.B, L: b.L };
          if (nomIn > a.inch && nomIn < b.inch) {
            const t = (nomIn - a.inch) / (b.inch - a.inch);
            return { B: a.B + (b.B - a.B) * t, L: a.L + (b.L - a.L) * t };
          }
        }
        const last = dimsTable[dimsTable.length - 1];
        const sc = nomIn / last.inch;
        return { B: last.B * (0.35 + 0.65 * sc), L: last.L * (0.55 + 0.45 * sc) };
      };

      const dMain = lookupBL(leftRaw || rightRaw || "1");
      const dA = lookupBL(leftRaw || rightRaw || "1");
      const dB = lookupBL(rightRaw || leftRaw || "1");

      // Map inch proportions cleanly onto 380px SVG canvas
      const targetLenPx = exploded ? 176 : 196;
      const targetNutPx = 96;
      const pxPerIn = Math.min(targetLenPx / dMain.L, targetNutPx / dMain.B);

      const nutHalfH = Math.max(36, Math.min(50, (dMain.B * pxPerIn) / 2));
      const totalL = Math.max(118, Math.min(208, dMain.L * pxPerIn));
      const nutW = Math.max(46, totalL * 0.38);
      const bodyWA = (totalL - nutW) / 2;
      const bodyWB = (totalL - nutW) / 2;

      const halfHA = Math.min(nutHalfH * 0.78, Math.max(20, (dA.B * 0.70 * pxPerIn) / 2));
      const halfHB = Math.min(nutHalfH * 0.78, Math.max(18, (dB.B * 0.70 * pxPerIn) / 2));
      const boreHA = Math.max(9, halfHA * 0.48);
      const boreHB = Math.max(8, halfHB * 0.48);

      const collarW = 11;
      const seatW = 10;
      const spigotW = 24;
      const sepGap = exploded ? 26 : 0;

      const nutX = 190 - nutW / 2;
      const endABodyRight = exploded ? (nutX - sepGap - collarW - seatW) : (nutX - 1.5);
      const endABodyLeft = endABodyRight - bodyWA;
      const endBBodyLeft = exploded ? (nutX + nutW + sepGap + spigotW) : (nutX + nutW + 1.5);
      const endBBodyRight = endBBodyLeft + bodyWB;

      xStart = endABodyLeft;
      xEnd = endBBodyRight;
      maxHalfH = nutHalfH;
      labelHalfHA = halfHA;
      labelHalfHB = halfHB;
      labelLeftX = (endABodyLeft + endABodyRight) / 2;
      labelRightX = (endBBodyLeft + endBBodyRight) / 2;

      const drawOctagon = function (x, w, hh) {
        const top = cy - hh;
        const h = hh * 2;
        const ch = Math.min(5, w * 0.12, hh * 0.16);
        const flat = hh * 0.46; // 3 visible faces of an 8-sided prism in elevation
        const pts = [
          (x + ch) + "," + top,
          (x + w - ch) + "," + top,
          (x + w) + "," + (top + ch),
          (x + w) + "," + (top + h - ch),
          (x + w - ch) + "," + (top + h),
          (x + ch) + "," + (top + h),
          x + "," + (top + h - ch),
          x + "," + (top + ch)
        ].join(" ");
        return (
          '<polygon points="' + pts + '" fill="url(#' + uid + '-nut)" stroke="' + strokeColor + '" stroke-width="1.35" stroke-linejoin="round" />' +
          '<line x1="' + (x + 2) + '" y1="' + (cy - flat) + '" x2="' + (x + w - 2) + '" y2="' + (cy - flat) + '" stroke="' + strokeColor + '" stroke-width="1.0" opacity="0.82" />' +
          '<line x1="' + (x + 2) + '" y1="' + (cy + flat) + '" x2="' + (x + w - 2) + '" y2="' + (cy + flat) + '" stroke="' + strokeColor + '" stroke-width="1.0" opacity="0.82" />' +
          '<line x1="' + (x + 5) + '" y1="' + (cy - hh + 4) + '" x2="' + (x + w - 5) + '" y2="' + (cy - hh + 4) + '" stroke="#FFFFFF" stroke-width="2" opacity="0.35" stroke-linecap="round" />'
        );
      };

      const drawFemaleThd = function (xOuter, wBody, boreH, dirIn) {
        const depth = Math.max(14, wBody * 0.62);
        const xIn = xOuter + dirIn * depth;
        const thdTop = cy - boreH - 3.5;
        const thdBot = cy + boreH + 3.5;
        let svg =
          '<line x1="' + xOuter + '" y1="' + (cy - boreH) + '" x2="' + xIn + '" y2="' + (cy - boreH) + '" stroke="' + detailColor + '" stroke-width="1" stroke-dasharray="3 2.5" opacity="0.85" />' +
          '<line x1="' + xOuter + '" y1="' + (cy + boreH) + '" x2="' + xIn + '" y2="' + (cy + boreH) + '" stroke="' + detailColor + '" stroke-width="1" stroke-dasharray="3 2.5" opacity="0.85" />' +
          '<line x1="' + xOuter + '" y1="' + thdTop + '" x2="' + xIn + '" y2="' + thdTop + '" stroke="' + strokeColor + '" stroke-width="0.9" stroke-dasharray="2.5 2.5" opacity="0.7" />' +
          '<line x1="' + xOuter + '" y1="' + thdBot + '" x2="' + xIn + '" y2="' + thdBot + '" stroke="' + strokeColor + '" stroke-width="0.9" stroke-dasharray="2.5 2.5" opacity="0.7" />';
        for (let t = 5; t <= depth - 2; t += 5) {
          const tx = xOuter + dirIn * t;
          svg +=
            '<line x1="' + tx + '" y1="' + thdTop + '" x2="' + tx + '" y2="' + (cy - boreH) + '" stroke="' + strokeColor + '" stroke-width="0.9" stroke-dasharray="2 2" opacity="0.65" />' +
            '<line x1="' + tx + '" y1="' + (cy + boreH) + '" x2="' + tx + '" y2="' + thdBot + '" stroke="' + strokeColor + '" stroke-width="0.9" stroke-dasharray="2 2" opacity="0.65" />';
        }
        return svg;
      };

      /* 1. End A (left): short 8-sided body + hidden female thread (+ collar & rounded seat face when apart) */
      if (exploded) {
        const colH = Math.min(nutHalfH - 5, halfHA + 6);
        const seatH = Math.max(boreHA + 4, halfHA - 1);
        const colX = endABodyRight;
        const seatX = colX + collarW;
        // Collar
        partsSvg +=
          '<rect x="' + colX + '" y="' + (cy - colH) + '" width="' + collarW + '" height="' + (colH * 2) + '" rx="1.5" fill="url(#' + uid + '-cyl)" stroke="' + strokeColor + '" stroke-width="1.25" />';
        // Rounded convex seat face
        const seatPath =
          "M " + seatX + " " + (cy - seatH) +
          " Q " + (seatX + seatW * 1.15) + " " + (cy - seatH * 0.55) + " " + (seatX + seatW) + " " + cy +
          " Q " + (seatX + seatW * 1.15) + " " + (cy + seatH * 0.55) + " " + seatX + " " + (cy + seatH) + " Z";
        partsSvg +=
          '<path d="' + seatPath + '" fill="url(#' + uid + '-cyl)" stroke="' + strokeColor + '" stroke-width="1.25" />';
      }
      partsSvg += drawOctagon(endABodyLeft, bodyWA, halfHA);
      partsSvg += drawFemaleThd(endABodyLeft, bodyWA, boreHA, 1);

      /* 2. Central large 8-sided nut */
      partsSvg += drawOctagon(nutX, nutW, nutHalfH);

      /* 3. End B (right): short 8-sided body + hidden female thread (+ male thread spigot when apart) */
      if (exploded) {
        const spigH = Math.min(nutHalfH - 8, Math.max(halfHB + 4.5, halfHA - 2.5));
        const spigX = endBBodyLeft - spigotW;
        partsSvg +=
          '<rect x="' + spigX + '" y="' + (cy - spigH) + '" width="' + spigotW + '" height="' + (spigH * 2) + '" rx="1.5" fill="url(#' + uid + '-cyl)" stroke="' + strokeColor + '" stroke-width="1.25" />';
        for (let tx = 4; tx <= spigotW - 4; tx += 4.5) {
          partsSvg +=
            '<line x1="' + (spigX + tx) + '" y1="' + (cy - spigH) + '" x2="' + (spigX + tx) + '" y2="' + (cy + spigH) + '" stroke="' + strokeColor + '" stroke-width="1.15" opacity="0.82" />';
        }
      }
      partsSvg += drawOctagon(endBBodyLeft, bodyWB, halfHB);
      partsSvg += drawFemaleThd(endBBodyRight, bodyWB, boreHB, -1);

      /* Callouts when apart so every hidden detail is labeled cleanly */
      if (exploded) {
        const lblY = cy + maxHalfH + 22;
        const aSeatCenterX = endABodyRight + collarW + seatW * 0.5;
        const bThdCenterX = endBBodyLeft - spigotW * 0.5;
        calloutLines =
          '<line x1="' + aSeatCenterX + '" y1="' + (cy + halfHA + 6) + '" x2="' + aSeatCenterX + '" y2="' + (lblY - 9) + '" stroke="' + detailColor + '" stroke-width="0.9" stroke-dasharray="2 2" />' +
          '<text x="' + aSeatCenterX + '" y="' + lblY + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="' + detailColor + '">Collar &amp; seat</text>' +
          '<line x1="' + bThdCenterX + '" y1="' + (cy + halfHB + 5) + '" x2="' + bThdCenterX + '" y2="' + (lblY - 9) + '" stroke="' + detailColor + '" stroke-width="0.9" stroke-dasharray="2 2" />' +
          '<text x="' + bThdCenterX + '" y="' + lblY + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="' + detailColor + '">Male thread</text>' +
          '<text x="' + ((endABodyLeft + endABodyRight) / 2) + '" y="' + (cy + 3.5) + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="' + strokeColor + '">A</text>' +
          '<text x="190" y="' + (cy + 3.5) + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="' + strokeColor + '">NUT</text>' +
          '<text x="' + ((endBBodyLeft + endBBodyRight) / 2) + '" y="' + (cy + 3.5) + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="' + strokeColor + '">B</text>';
      } else {
        calloutLines =
          '<text x="' + ((endABodyLeft + endABodyRight) / 2) + '" y="' + (cy + 3.5) + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="' + strokeColor + '">A</text>' +
          '<text x="190" y="' + (cy + 3.5) + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="' + strokeColor + '">NUT</text>' +
          '<text x="' + ((endBBodyLeft + endBBodyRight) / 2) + '" y="' + (cy + 3.5) + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="' + strokeColor + '">B</text>';
      }

      partSummary = exploded
        ? "3 pieces (apart): End A (female, collar & seat) + Nut + End B (female & male joint)"
        : "3 pieces: End A (female) + 8-sided Nut + End B (female)";
    }

    const centerLineSvg =
      '<line x1="' + (xStart - 10) + '" y1="' + cy + '" x2="' + (xEnd + 10) + '" y2="' + cy + '" stroke="' + detailColor + '" stroke-width="0.9" stroke-dasharray="5 3" opacity="0.7" />';

    const leftLabel = formatSideLabel(leftRaw);
    const rightLabel = formatSideLabel(rightRaw);
    const leftTopY = cy - Math.max(labelHalfHA + 18, maxHalfH) - 8;
    const rightTopY = cy - Math.max(labelHalfHB + 18, maxHalfH) - 8;
    const resolvedLeftX = labelLeftX !== null ? labelLeftX : (xStart + 22);
    const resolvedRightX = labelRightX !== null ? labelRightX : (xEnd - 22);

    const endLabelsSvg =
      '<text x="' + resolvedLeftX + '" y="' + (cy - labelHalfHA - 8) + '" text-anchor="middle" font-size="11.5" font-weight="700" fill="' + (leftRaw ? "#0F3B33" : "#64748B") + '">' +
        esc(leftLabel) +
      '</text>' +
      '<text x="' + resolvedRightX + '" y="' + (cy - labelHalfHB - 8) + '" text-anchor="middle" font-size="11.5" font-weight="700" fill="' + (rightRaw ? "#0F3B33" : "#64748B") + '">' +
        esc(rightLabel) +
      '</text>' +
      (sizesDiffer
        ? '<text x="190" y="' + Math.min(leftTopY, rightTopY) + '" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0F3B33">Reducing</text>'
        : '');

    const shadowRx = Math.round((xEnd - xStart) * 0.44);
    const shadowSvg =
      '<ellipse cx="190" cy="' + (cy + maxHalfH + 8) + '" rx="' + shadowRx + '" ry="4" fill="#0F172A" opacity="0.11" />';

    const infoStartY = cy + maxHalfH + (calloutLines ? 44 : 30);
    const matLabel = material ? ("Material: " + material) : "Material: ?";
    const typeLabel = isNormal ? "Normal" : unionType;
    const specs = ["Type: " + typeLabel];
    if (isNormal && thread) specs.push("Thread: " + thread);
    if (pressureRating) specs.push("Rating: " + pressureRating);
    const partLines = wrapLines(partSummary, 48);
    const partExtraY = Math.max(0, partLines.length - 1) * 15;
    const specLines = wrapLines(specs.join("  |  "), 46);

    const infoSvg =
      partLines.map(function (line, i) {
        return '<text x="190" y="' + (infoStartY + i * 15) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#475569">' + esc(line) + '</text>';
      }).join("") +
      '<circle cx="132" cy="' + (infoStartY + partExtraY + 16) + '" r="5" fill="' + dotColor + '" stroke="' + strokeColor + '" stroke-width="1" />' +
      '<text x="142" y="' + (infoStartY + partExtraY + 20) + '" text-anchor="start" font-size="12" font-weight="700" fill="' + (material ? "#10302A" : "#64748B") + '">' + esc(matLabel) + '</text>' +
      specLines.map(function (line, i) {
        const y = infoStartY + partExtraY + 38 + i * 16;
        return '<text x="190" y="' + y + '" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0F3B33">' + esc(line) + '</text>';
      }).join("");

    const totalHeight = infoStartY + partExtraY + 38 + specLines.length * 16 + 12;

    return (
      '<svg viewBox="0 0 380 ' + totalHeight + '" shape-rendering="geometricPrecision" role="img" aria-label="Pipe union 2D technical drawing">' +
        defsSvg +
        '<rect x="0" y="0" width="380" height="' + totalHeight + '" fill="#FFFFFF" />' +
        topSvg +
        shadowSvg +
        '<g class="bolt-shape-animate">' +
          centerLineSvg +
          partsSvg +
        '</g>' +
        calloutLines +
        endLabelsSvg +
        infoSvg +
      '</svg>'
    );
  },

  /* Draw the Pipe union screen */
  renderScreen: function (container, goBack) {
    const mod = this;

    function makeOptionsHtml(items, placeholderText, includeOther) {
      const opts = placeholderText ? ['<option value="">' + placeholderText + '</option>'] : [];
      items.forEach(function (item) {
        if (item && typeof item === "object") {
          opts.push('<option value="' + item.code + '">' + item.label + '</option>');
        } else {
          opts.push('<option value="' + item + '">' + item + '</option>');
        }
      });
      if (includeOther) {
        opts.push('<option value="__OTHER__">Other (type it)</option>');
      }
      return opts.join("");
    }

    container.innerHTML =
      '<div class="item-header card-stagger" style="--card-index: 0;">' +
        '<button type="button" class="back-btn" id="union-back-btn" aria-label="Back to Rules">' +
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
            '<button type="button" class="btn-secondary" id="union-rebuild-btn">Rebuild</button>' +
            '<button type="button" class="btn-primary" id="union-copy-btn">Copy</button>' +
          '</div>' +
        '</div>' +

        '<textarea id="union-name-box" class="name-textarea" rows="2" aria-label="SAP Short Text" autocapitalize="characters" spellcheck="false" placeholder="PICK FIELDS BELOW TO BUILD NAME..."></textarea>' +

        '<div class="name-meta-row">' +
          '<span id="union-char-counter" class="char-counter">0 / 40</span>' +
          '<p id="union-missing-note" class="missing-note"></p>' +
        '</div>' +
      '</section>' +

      '<section class="card name-card card-stagger" style="--card-index: 2;">' +
        '<div class="name-card-top">' +
          '<h2 class="name-card-title">Long text</h2>' +
          '<div class="name-actions">' +
            '<button type="button" class="btn-secondary" id="union-long-rebuild-btn">Rebuild</button>' +
            '<button type="button" class="btn-primary" id="union-long-copy-btn">Copy</button>' +
          '</div>' +
        '</div>' +

        '<textarea id="union-long-box" class="name-textarea long-textarea" rows="3" aria-label="Long text" placeholder="Pick fields below to build long text..."></textarea>' +
      '</section>' +

      '<section class="card name-card card-stagger" style="--card-index: 3;">' +
        '<div class="name-card-top">' +
          '<h2 class="name-card-title">Drawing &amp; 3D View</h2>' +
        '</div>' +
        '<div style="display: flex; gap: 1rem; flex-wrap: wrap;">' +
          '<div style="flex: 1; min-width: 260px;">' +
            '<div style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.35rem;">2D Drawing</div>' +
            '<div id="union-drawing-frame" class="drawing-frame"></div>' +
          '</div>' +
          '<div style="flex: 1; min-width: 260px; display: flex; flex-direction: column;">' +
            '<div style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.35rem;">3D Interactive View (Rotate &amp; Zoom)</div>' +
            '<div style="position: relative; flex: 1; min-height: 240px; background: #0b1311; border-radius: 8px; overflow: hidden; border: 1px solid var(--card-border);">' +
              '<div id="union-3d-canvas-container" style="width: 100%; height: 100%; min-height: 240px;"></div>' +
              '<div id="union-3d-error" style="position: absolute; inset: 0; padding: 1rem; color: #f87171; font-size: 0.85rem; background: rgba(15,23,42,0.95); display: none; z-index: 10; overflow: auto;"></div>' +
              '<button type="button" id="union-explode-btn" aria-pressed="false" style="position: absolute; bottom: 8px; left: 8px; z-index: 15; min-height: 36px; padding: 6px 14px; border-radius: 9999px; border: 1px solid rgba(255,255,255,0.28); background: rgba(15,23,42,0.72); color: #ffffff; font-family: inherit; font-size: 0.8rem; font-weight: 600; line-height: 1.2; cursor: pointer; display: inline-flex; align-items: center; justify-content: center;">Apart</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>' +

      '<section class="card add-export-card card-stagger" style="--card-index: 4;">' +
        '<button type="button" class="btn-primary add-export-btn" id="union-add-export-btn">Add to export list</button>' +
        '<p id="union-export-feedback" class="add-export-feedback is-hidden" role="status" aria-live="polite"></p>' +
      '</section>' +

      '<section class="card card-stagger" style="--card-index: 5;">' +
        '<div class="fields-grid">' +
          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="union-material">Material</label>' +
              '<span class="field-tag is-required">Required</span>' +
            '</div>' +
            '<select id="union-material" class="field-control">' +
              makeOptionsHtml(mod.lists.material, "Select material", true) +
            '</select>' +
            '<input id="union-material-other" type="text" class="field-control" style="display: none;" placeholder="Type material code" />' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="union-type">Union type</label>' +
              '<span class="field-tag is-required">Required</span>' +
            '</div>' +
            '<select id="union-type" class="field-control">' +
              makeOptionsHtml(mod.lists.unionType, "Select union type", false) +
            '</select>' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="union-size-unit">Size unit</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<select id="union-size-unit" class="field-control">' +
              makeOptionsHtml(mod.lists.sizeUnit, "", false) +
            '</select>' +
          '</div>' +

          '<div class="field-group" id="union-size1-inch-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="union-size1">End 1 size (inch)</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<select id="union-size1" class="field-control">' +
              makeOptionsHtml(mod.lists.inchSize, "Select size", true) +
            '</select>' +
            '<input id="union-size1-other" type="text" class="field-control" style="display: none;" placeholder="Type size, e.g. 2.1/4" />' +
          '</div>' +

          '<div class="field-group" id="union-size2-inch-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="union-size2">End 2 size (inch)</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<select id="union-size2" class="field-control">' +
              makeOptionsHtml(mod.lists.inchSize, "Select size", true) +
            '</select>' +
            '<input id="union-size2-other" type="text" class="field-control" style="display: none;" placeholder="Type size, e.g. 1/2" />' +
          '</div>' +

          '<div class="field-group" id="union-size1-mm-group" style="display: none;">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="union-size1-mm">End 1 size (mm)</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<input id="union-size1-mm" type="number" inputmode="decimal" min="0" step="any" class="field-control" placeholder="e.g. 25" />' +
          '</div>' +

          '<div class="field-group" id="union-size2-mm-group" style="display: none;">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="union-size2-mm">End 2 size (mm)</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<input id="union-size2-mm" type="number" inputmode="decimal" min="0" step="any" class="field-control" placeholder="e.g. 20" />' +
          '</div>' +

          '<div class="field-group" id="union-thread-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="union-thread">Thread type</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<select id="union-thread" class="field-control">' +
              makeOptionsHtml(mod.lists.thread, "Select thread", true) +
            '</select>' +
            '<input id="union-thread-other" type="text" class="field-control" style="display: none;" placeholder="Type thread, e.g. UNF" />' +
          '</div>' +

          '<div class="field-group" id="union-schedule-group" style="display: none;">' +
            '<input id="union-schedule" type="hidden" value="" />' +
            '<input id="union-schedule-other" type="hidden" value="" />' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="union-pressure-rating">Pressure rating</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<select id="union-pressure-rating" class="field-control">' +
              makeOptionsHtml(mod.lists.pressureRating, "None", true) +
            '</select>' +
            '<input id="union-pressure-rating-other" type="text" class="field-control" style="display: none;" placeholder="e.g. PN63 or 600#" />' +
          '</div>' +
        '</div>' +
      '</section>';

    const backBtn = document.getElementById("union-back-btn");
    const nameBox = document.getElementById("union-name-box");
    const charCounter = document.getElementById("union-char-counter");
    const missingNote = document.getElementById("union-missing-note");
    const rebuildBtn = document.getElementById("union-rebuild-btn");
    const copyBtn = document.getElementById("union-copy-btn");
    const longBox = document.getElementById("union-long-box");
    const longRebuildBtn = document.getElementById("union-long-rebuild-btn");
    const longCopyBtn = document.getElementById("union-long-copy-btn");
    const drawingFrame = document.getElementById("union-drawing-frame");
    const explodeBtn = document.getElementById("union-explode-btn");
    const addExportBtn = document.getElementById("union-add-export-btn");
    const exportFeedback = document.getElementById("union-export-feedback");
    let isExploded = false;

    const size1InchGroup = document.getElementById("union-size1-inch-group");
    const size2InchGroup = document.getElementById("union-size2-inch-group");
    const size1MmGroup = document.getElementById("union-size1-mm-group");
    const size2MmGroup = document.getElementById("union-size2-mm-group");
    const threadGroup = document.getElementById("union-thread-group");
    const scheduleGroup = document.getElementById("union-schedule-group");

    const inputs = {
      material: document.getElementById("union-material"),
      materialOther: document.getElementById("union-material-other"),
      unionType: document.getElementById("union-type"),
      sizeUnit: document.getElementById("union-size-unit"),
      size1: document.getElementById("union-size1"),
      size1Other: document.getElementById("union-size1-other"),
      size2: document.getElementById("union-size2"),
      size2Other: document.getElementById("union-size2-other"),
      size1Mm: document.getElementById("union-size1-mm"),
      size2Mm: document.getElementById("union-size2-mm"),
      thread: document.getElementById("union-thread"),
      threadOther: document.getElementById("union-thread-other"),
      schedule: document.getElementById("union-schedule"),
      scheduleOther: document.getElementById("union-schedule-other"),
      pressureRating: document.getElementById("union-pressure-rating"),
      pressureRatingOther: document.getElementById("union-pressure-rating-other")
    };

    function isNormalMode() {
      const t = String(inputs.unionType.value || "").trim().toUpperCase();
      return !t || t === "NORMAL";
    }

    function isMmMode() {
      return String(inputs.sizeUnit.value || "").trim().toUpperCase() === "MM";
    }

    function syncConditionalControls() {
      const normal = isNormalMode();
      const mm = isMmMode();

      inputs.materialOther.style.display = inputs.material.value === "__OTHER__" ? "" : "none";
      inputs.pressureRatingOther.style.display = inputs.pressureRating.value === "__OTHER__" ? "" : "none";

      if (size1InchGroup) size1InchGroup.style.display = mm ? "none" : "";
      if (size2InchGroup) size2InchGroup.style.display = mm ? "none" : "";
      if (size1MmGroup) size1MmGroup.style.display = mm ? "" : "none";
      if (size2MmGroup) size2MmGroup.style.display = mm ? "" : "none";
      inputs.size1Other.style.display = (!mm && inputs.size1.value === "__OTHER__") ? "" : "none";
      inputs.size2Other.style.display = (!mm && inputs.size2.value === "__OTHER__") ? "" : "none";

      if (threadGroup) threadGroup.style.display = normal ? "" : "none";
      if (scheduleGroup) scheduleGroup.style.display = "none";
      inputs.threadOther.style.display = (normal && inputs.thread.value === "__OTHER__") ? "" : "none";
      inputs.scheduleOther.style.display = "none";
    }

    function readFieldValues() {
      const normal = isNormalMode();
      const mm = isMmMode();
      return {
        material: inputs.material.value,
        materialOther: inputs.materialOther.value,
        unionType: inputs.unionType.value,
        sizeUnit: inputs.sizeUnit.value,
        size1: mm ? inputs.size1Mm.value : inputs.size1.value,
        size1Other: mm ? "" : inputs.size1Other.value,
        size2: mm ? inputs.size2Mm.value : inputs.size2.value,
        size2Other: mm ? "" : inputs.size2Other.value,
        thread: normal ? inputs.thread.value : "",
        threadOther: normal ? inputs.threadOther.value : "",
        schedule: normal ? inputs.schedule.value : "",
        scheduleOther: normal ? inputs.scheduleOther.value : "",
        pressureRating: inputs.pressureRating.value,
        pressureRatingOther: inputs.pressureRatingOther.value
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
      const vals = readFieldValues();
      drawingFrame.innerHTML = mod.buildDrawingSvg(vals, nameBox.value, { exploded: isExploded });
      const canvasContainer = document.getElementById("union-3d-canvas-container");
      const errorEl = document.getElementById("union-3d-error");
      if (canvasContainer && typeof window.renderSculta3D === "function") {
        window.renderSculta3D(mod.id, vals, canvasContainer, errorEl, { exploded: isExploded });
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
      const upper = nameBox.value.toUpperCase()
        .replace(/\bRXRC\b/g, "RXRc")
        .replace(/\bRC\b/g, "Rc")
        .replace(/\bRP\b/g, "Rp");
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

    if (explodeBtn) {
      explodeBtn.addEventListener("click", function () {
        isExploded = !isExploded;
        explodeBtn.textContent = isExploded ? "Together" : "Apart";
        explodeBtn.setAttribute("aria-pressed", String(isExploded));
        updateDrawing();
      });
    }

    backBtn.addEventListener("click", goBack);

    rebuildAllFromFields();
  }
});
