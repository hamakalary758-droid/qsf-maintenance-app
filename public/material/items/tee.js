/* ----- PIPE TEE MODULE ----- */
window.QS_MODULES.push({
  id: "tee",
  name: "Pipe tee",
  searchWords: ["PIPE TEE", "EQUAL TEE", "UNEQUAL TEE", "LATERAL TEE"],
  searchRegexPatterns: [
    /(^|[^a-z0-9])tee[\s-]+(?:lat|swp|crn|var|w|thd|m|f)?[\s-]*(?:\d+(?:[.\s]+\d+\/\d+|\/\d+)?\s*(?:"|inch|in|mm|nb)|dn\s*\d+)/i,
    /(^|[^a-z0-9])(?:\d+(?:[.\s]+\d+\/\d+|\/\d+)?\s*(?:"|inch|in|mm|nb)|dn\s*\d+)[\s-]+(?:[a-z0-9.]+\s+){0,2}tee($|[^a-z0-9])/i
  ],
  notAScrewWords: [
    "TEE HANDLE", "HANDLE", "NUT", "TEE NUT", "BOLT", "TEE BOLT",
    "T-BOLT", "T BOLT", "CLAMP", "HOSE", "HOSES", "HOSE TEE",
    "HYDRAULIC", "HYD", "ELECTRICAL", "ELECTRIC", "CABLE", "CONDUIT",
    "TORCH", "CUTTING TORCH"
  ],
  tileBg: "#CBEFE3",
  tileColor: "#0D3A2F",
  iconSvg:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M4 13h16"></path>' +
      '<path d="M4 18h16"></path>' +
      '<path d="M4 13v5"></path>' +
      '<path d="M20 13v5"></path>' +
      '<path d="M9.5 13V5h5v8"></path>' +
      '<path d="M9.5 5h5"></path>' +
    '</svg>',

  /* SAP export defaults for Pipe tee */
  exportDefaults: {
    materialType: "ERSA",
    baseUnit: "EA",
    materialGroup: "Mechanical"
  },

  /* Easy-to-edit Pipe tee dropdown lists */
  lists: {
    material: ["MS", "CS", "SS", "GI", "PVC", "CI"],
    special: [
      { code: "LAT", label: "LAT (45 degree lateral / wye)" },
      { code: "SWP", label: "SWP (sanitary / sweep)" },
      { code: "CRN", label: "CRN (3-way corner)" },
      { code: "VAR", label: "VAR (variable angle, structural)" }
    ],
    endType: [
      { code: "W", label: "W (weldable)" },
      { code: "M", label: "M (male threaded)" },
      { code: "F", label: "F (female threaded)" }
    ],
    inchSize: ["1/2", "3/4", "1", "1.1/4", "1.1/2", "2", "2.1/2", "3", "4", "5", "6", "8", "10", "12", "14", "16", "18", "20", "24"],
    threadType: [
      { code: "G", label: "G (parallel, male or female, seals with washer or O-ring)" },
      { code: "R", label: "R (taper male, BSPT)" },
      { code: "Rc", label: "Rc (taper female, BSPT)" },
      { code: "Rp", label: "Rp (parallel female, takes an R male, seals on the thread)" },
      { code: "RXRc", label: "RXRc (BSPT male + female)" },
      { code: "NPT", label: "NPT thread (taper)" }
    ],
    schedule: ["SCH10S", "SCH20", "SCH40", "SCH80", "SCH160"],
    pressureClass: ["150#", "300#", "600#", "2000#", "3000#", "6000#"]
  },

  /* Easy-to-edit material colors for the drawing */
  materialColors: {
    "MS": { fill: "#6B7280", shade: "#4B5563", stroke: "#1F2937", detail: "#374151", dot: "#5B6472", shine: false },
    "CS": { fill: "#525C68", shade: "#363F4A", stroke: "#111827", detail: "#1F2937", dot: "#414A54", shine: false },
    "SS": { fill: "#E8EEF4", shade: "#CBD5E1", stroke: "#475569", detail: "#64748B", dot: "#DCE5EE", shine: true },
    "GI": { fill: "#F1F5F9", shade: "#DCE4EC", stroke: "#64748B", detail: "#94A3B8", dot: "#E5ECF3", shine: false },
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
      "PVC": "PVC",
      "CI": "Cast iron"
    },
    special: {
      "LAT": "lateral 45 degree",
      "SWP": "sanitary sweep",
      "CRN": "3-way corner",
      "VAR": "variable angle"
    },
    endType: {
      "W": "weldable",
      "M": "male",
      "F": "female",
      "THD": "threaded"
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

  /* Build SAP Short Text (max 40 chars, UPPERCASE, no commas) */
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
      return raw;
    };
    const resolveChoiceUpper = function (choice, otherVal) {
      return choice === "__OTHER__" ? upper(otherVal) : upper(choice);
    };
    const formatInchSize = function (choice, otherVal) {
      if (choice === "__OTHER__") {
        const typed = String(otherVal || "").trim();
        if (!typed) return "";
        const u = typed.toUpperCase();
        return /"$/.test(u) ? u : (u + '"');
      }
      const picked = clean(choice);
      if (!picked) return "";
      const core = picked.replace(/"/g, "").toUpperCase();
      return core ? (core + '"') : "";
    };
    const formatSchedule = function (choice, otherVal) {
      const raw = resolveChoiceUpper(choice, otherVal);
      if (!raw) return "";
      return /^SCH/.test(raw) ? raw : ("SCH" + raw);
    };

    const parseInchValue = function (sizeStr) {
      if (!sizeStr) return NaN;
      const s = String(sizeStr).replace(/"/g, "").trim();
      const mixed = s.match(/^(\d+)[.\s]+(\d+)\/(\d+)$/);
      if (mixed) return Number(mixed[1]) + (Number(mixed[2]) / Number(mixed[3]));
      const frac = s.match(/^(\d+)\/(\d+)$/);
      if (frac) return Number(frac[1]) / Number(frac[2]);
      const num = parseFloat(s);
      return isNaN(num) ? NaN : num;
    };
    const sizesEqual = function (a, b) {
      if (!a || !b) return false;
      const va = parseInchValue(a);
      const vb = parseInchValue(b);
      if (!isNaN(va) && !isNaN(vb)) return va === vb;
      return a === b;
    };
    const isThd = function (e) {
      return e === "M" || e === "F" || e === "THD";
    };
    const normalizeThread = function (choice, otherVal, e1, e2, e3) {
      const raw = choice === "__OTHER__" ? clean(otherVal) : clean(choice);
      if (!raw) return "";
      const u = raw.toUpperCase();
      if (u === "BSPP" || u === "G") return "G";
      if (u === "BSPT" || u.indexOf("CONICAL") !== -1 || u === "R" || u === "RC" || u === "RXRC" || u.replace(/\s+/g, "") === "RXRC") {
        const list = [e1, e2, e3];
        const hasM = list.indexOf("M") !== -1;
        const hasF = list.indexOf("F") !== -1;
        if (hasM && hasF) return "RXRc";
        if (hasM) return "R";
        if (hasF) return "Rc";
        if (u === "R") return "R";
        if (u === "RXRC" || u.replace(/\s+/g, "") === "RXRC") return "RXRc";
        return "Rc";
      }
      if (u === "RP") return "Rp";
      if (u === "NPT") return "NPT";
      return u;
    };

    const material = normalizeMaterial(values.material, values.materialOther);
    const special = resolveChoiceUpper(values.special, values.specialOther);
    const end1 = upper(values.end1);
    const size1 = formatInchSize(values.size1, values.size1Other);
    const end2 = upper(values.end2);
    const size2 = formatInchSize(values.size2, values.size2Other);
    const end3 = upper(values.end3);
    const size3 = formatInchSize(values.size3, values.size3Other);
    const thread = normalizeThread(values.thread, values.threadOther, end1, end2, end3);
    const schedule = formatSchedule(values.schedule, values.scheduleOther);
    const pressureClass = resolveChoiceUpper(values.pressureClass, values.pressureClassOther);

    const hasAnyField = Boolean(
      material || special || end1 || size1 || end2 || size2 || end3 || size3 || thread || schedule || pressureClass
    );
    if (!hasAnyField) {
      return "";
    }

    const matPart = material || "?";
    const hasSide2 = Boolean(end2 || size2);
    const hasSide3 = Boolean(end3 || size3);
    const hasSide1 = Boolean(end1 || size1);

    let endSizePart = "?";

    let effEnd1 = end1 || "";
    let effEnd2 = end2 || effEnd1;
    let effEnd3 = end3 || effEnd1;

    if (!hasSide1 && !hasSide2 && !hasSide3) {
      endSizePart = "?";
    } else if (!hasSide2 && !hasSide3) {
      /* Only side 1 picked -> same end & size on all three sides */
      endSizePart = (end1 || "?") + (size1 || "?");
    } else {
      const effSize1 = size1 || "";
      const effSize2 = size2 || effSize1;
      const effSize3 = size3 || effSize1;

      let r1 = { end: effEnd1, size: effSize1 };
      let r2 = { end: effEnd2, size: effSize2 };
      const br = { end: effEnd3, size: effSize3 };
      const v1 = parseInchValue(r1.size);
      const v2 = parseInchValue(r2.size);
      if (!isNaN(v1) && !isNaN(v2) && v2 > v1) {
        const tmp = r1;
        r1 = r2;
        r2 = tmp;
      }

      const allEndsSameType = (r1.end === "W" || isThd(r1.end)) && r2.end === r1.end && br.end === r1.end;
      const eq12 = sizesEqual(r1.size, r2.size);
      const eq23 = sizesEqual(r2.size, br.size);
      const allSizesEqual = Boolean(r1.size && r2.size && br.size && eq12 && eq23);

      if (allEndsSameType && allSizesEqual) {
        endSizePart = r1.end + r1.size;
      } else if (allEndsSameType) {
        if (eq12) {
          /* Both run ends equal and middle differs -> write 2 sizes: run X middle */
          endSizePart = r1.end + (r1.size || "?") + "X" + (br.size || "?");
        } else {
          /* Run ends differ -> always write all 3 sizes: run (bigger), run (smaller), middle */
          endSizePart = r1.end + (r1.size || "?") + "X" + (r2.size || "?") + "X" + (br.size || "?");
        }
      } else if (allSizesEqual && r1.end && r2.end && br.end && (r1.end === r2.end || r1.end === br.end || r2.end === br.end)) {
        /* Two ends share same type & size, third end different type, same size -> write 2 tokens (e.g. W2"XF2") */
        const p1 = r1.end + r1.size;
        const p2 = r2.end + r2.size;
        const p3 = br.end + br.size;
        const uniq = [p1];
        if (uniq.indexOf(p2) === -1) uniq.push(p2);
        if (uniq.indexOf(p3) === -1) uniq.push(p3);
        endSizePart = uniq.join("X");
      } else {
        const p1 = (r1.end || "?") + (r1.size || "?");
        const p2 = (r2.end || "?") + (r2.size || "?");
        const p3 = (br.end || "?") + (br.size || "?");
        endSizePart = p1 + "X" + p2 + "X" + p3;
      }
    }

    const hasWeldEnd = effEnd1 === "W" || effEnd2 === "W" || effEnd3 === "W";
    const hasThdEnd = isThd(effEnd1) || isThd(effEnd2) || isThd(effEnd3);
    const useSch = hasWeldEnd || !hasThdEnd;
    const threadPart = hasThdEnd ? (thread || "?") : "";
    const schPart = useSch ? (schedule || "?") : "";
    const classPart = (hasThdEnd && !hasWeldEnd) ? pressureClass : "";

    const parts = [matPart, "TEE"];
    if (special) parts.push(special);
    parts.push(endSizePart);
    if (threadPart) parts.push(threadPart);
    if (classPart) parts.push(classPart);
    if (schPart) parts.push(schPart);
    return parts.join(" ");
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
      return raw;
    };
    const resolveChoiceClean = function (choice, otherVal) {
      return choice === "__OTHER__" ? clean(otherVal) : clean(choice);
    };
    const formatInchSize = function (choice, otherVal) {
      if (choice === "__OTHER__") {
        const typed = String(otherVal || "").trim();
        if (!typed) return "";
        return /"$/.test(typed) ? typed : (typed + '"');
      }
      const picked = clean(choice);
      if (!picked) return "";
      const core = picked.replace(/"/g, "");
      return core ? (core + '"') : "";
    };

    const matRaw = normalizeMaterial(values.material, values.materialOther);
    const matCode = upper(matRaw);
    const specialRaw = resolveChoiceClean(values.special, values.specialOther);
    const specialCode = upper(specialRaw);

    const end1 = upper(values.end1);
    const size1 = formatInchSize(values.size1, values.size1Other);
    const end2 = upper(values.end2);
    const size2 = formatInchSize(values.size2, values.size2Other);
    const end3 = upper(values.end3);
    const size3 = formatInchSize(values.size3, values.size3Other);

    const normalizeThread = function (choice, otherVal, e1, e2, e3) {
      const raw = choice === "__OTHER__" ? clean(otherVal) : clean(choice);
      if (!raw) return "";
      const u = raw.toUpperCase();
      if (u === "BSPP" || u === "G") return "G";
      if (u === "BSPT" || u.indexOf("CONICAL") !== -1 || u === "R" || u === "RC" || u === "RXRC" || u.replace(/\s+/g, "") === "RXRC") {
        const list = [e1, e2, e3];
        const hasM = list.indexOf("M") !== -1;
        const hasF = list.indexOf("F") !== -1;
        if (hasM && hasF) return "RXRc";
        if (hasM) return "R";
        if (hasF) return "Rc";
        if (u === "R") return "R";
        if (u === "RXRC" || u.replace(/\s+/g, "") === "RXRC") return "RXRc";
        return "Rc";
      }
      if (u === "RP") return "Rp";
      if (u === "NPT") return "NPT";
      return u;
    };

    const threadRaw = resolveChoiceClean(values.thread, values.threadOther);
    const threadCode = normalizeThread(values.thread, values.threadOther, end1, end2, end3);
    const schRaw = resolveChoiceClean(values.schedule, values.scheduleOther);
    const schClean = schRaw ? schRaw.replace(/^SCH/i, "").trim() : "";
    const pressureRaw = resolveChoiceClean(values.pressureClass, values.pressureClassOther);

    const hasAnyField = Boolean(
      matRaw || specialRaw || end1 || size1 || end2 || size2 || end3 || size3 || threadRaw || schClean || pressureRaw
    );
    if (!hasAnyField) {
      return "";
    }

    const matWord = matCode ? (mod.meanings.material[matCode] || matRaw) : "";
    const specialWord = specialCode ? (mod.meanings.special[specialCode] || specialRaw) : "";
    const lead = [matWord, specialWord, "pipe tee"].filter(Boolean).join(" ");
    const leadFormatted = lead.charAt(0).toUpperCase() + lead.slice(1);

    const endWord = function (code) {
      return code ? (mod.meanings.endType[code] || code.toLowerCase()) : "";
    };
    const formatSizePhrase = function (sizeStr) {
      const s = clean(sizeStr).replace(/"/g, "").trim();
      if (!s) return "";
      return "size " + s + " inch";
    };
    const sidePhrase = function (label, e, s) {
      const ew = endWord(e);
      const sz = formatSizePhrase(s);
      if (ew && sz) return label + " is " + ew + ", " + sz;
      if (ew) return label + " is " + ew;
      if (sz) return label + ", " + sz;
      return "";
    };

    const hasSide1 = Boolean(end1 || size1);
    const hasSide2 = Boolean(end2 || size2);
    const hasSide3 = Boolean(end3 || size3);
    let endsClause = "";

    if (hasSide1 && !hasSide2 && !hasSide3) {
      const ew = endWord(end1);
      const sz = formatSizePhrase(size1);
      if (ew && sz) endsClause = "all three sides are " + ew + ", " + sz;
      else if (ew) endsClause = "all three sides are " + ew;
      else if (sz) endsClause = "all three sides, " + sz;
    } else if (hasSide1 || hasSide2 || hasSide3) {
      const effEnd1 = end1;
      const effEnd2 = end2 || effEnd1;
      const effEnd3 = end3 || effEnd1;
      const effSize1 = size1;
      const effSize2 = size2 || effSize1;
      const effSize3 = size3 || effSize1;

      const parseInchValue = function (sizeStr) {
        if (!sizeStr) return NaN;
        const s = String(sizeStr).replace(/"/g, "").trim();
        const mixed = s.match(/^(\d+)[.\s]+(\d+)\/(\d+)$/);
        if (mixed) return Number(mixed[1]) + (Number(mixed[2]) / Number(mixed[3]));
        const frac = s.match(/^(\d+)\/(\d+)$/);
        if (frac) return Number(frac[1]) / Number(frac[2]);
        const num = parseFloat(s);
        return isNaN(num) ? NaN : num;
      };
      const sizesEqual = function (a, b) {
        if (!a || !b) return false;
        const va = parseInchValue(a);
        const vb = parseInchValue(b);
        if (!isNaN(va) && !isNaN(vb)) return va === vb;
        return a === b;
      };

      let r1 = { end: effEnd1, size: effSize1 };
      let r2 = { end: effEnd2, size: effSize2 };
      const br = { end: effEnd3, size: effSize3 };
      const v1 = parseInchValue(r1.size);
      const v2 = parseInchValue(r2.size);
      if (!isNaN(v1) && !isNaN(v2) && v2 > v1) {
        const tmp = r1;
        r1 = r2;
        r2 = tmp;
      }

      if (r1.end === r2.end && r2.end === br.end && sizesEqual(r1.size, r2.size) && sizesEqual(r2.size, br.size)) {
        const ew = endWord(r1.end);
        const sz = formatSizePhrase(r1.size);
        if (ew && sz) endsClause = "all three sides are " + ew + ", " + sz;
        else if (ew) endsClause = "all three sides are " + ew;
        else if (sz) endsClause = "all three sides, " + sz;
      } else {
        endsClause = [
          sidePhrase("side 1 (first end)", r1.end, r1.size),
          sidePhrase("side 2 (last end)", r2.end, r2.size),
          sidePhrase("side 3 (middle)", br.end, br.size)
        ].filter(Boolean).join(", ");
      }
    }

    const clauses = [leadFormatted];
    if (endsClause) clauses.push(endsClause);
    const effLongEnd1 = end1 || "";
    const effLongEnd2 = end2 || effLongEnd1;
    const effLongEnd3 = end3 || effLongEnd1;
    const hasWeldEnd = effLongEnd1 === "W" || effLongEnd2 === "W" || effLongEnd3 === "W";
    const hasThdEnd = (effLongEnd1 === "M" || effLongEnd1 === "F" || effLongEnd1 === "THD" || effLongEnd2 === "M" || effLongEnd2 === "F" || effLongEnd2 === "THD" || effLongEnd3 === "M" || effLongEnd3 === "F" || effLongEnd3 === "THD");
    const useSch = hasWeldEnd || !hasThdEnd;
    if (hasThdEnd && threadCode) {
      const threadMeaning = mod.meanings.thread ? (mod.meanings.thread[threadCode] || "") : "";
      const isKnownThread = threadCode === "G" || threadCode === "R" || threadCode === "Rc" || threadCode === "Rp" || threadCode === "RXRc" || threadCode === "NPT";
      clauses.push("with " + ((isKnownThread && threadMeaning) ? threadMeaning : (threadCode + (threadMeaning ? (" (" + threadMeaning + ")") : "") + " thread")));
    }
    if (useSch && schClean) clauses.push("with the schedule " + schClean + " thickness");
    if (hasThdEnd && !hasWeldEnd && pressureRaw) clauses.push("with " + pressureRaw + " pressure class");

    if (clauses.length === 1) {
      return clauses[0];
    }
    return clauses[0] + ", " + clauses.slice(1).join(", ");
  },

  /* Check for invalid combinations that must be preserved with a warning (e.g. Rp on a male end) */
  getWarnings: function (values) {
    const clean = function (v) { return String(v || "").trim().replace(/\s+/g, " "); };
    const upper = function (v) { return clean(v).toUpperCase(); };
    const e1 = upper(values && values.end1);
    const e2 = upper(values && values.end2) || e1;
    const e3 = upper(values && values.end3) || e1;
    const hasM = e1 === "M" || e2 === "M" || e3 === "M";
    const rawThread = (values && values.thread === "__OTHER__") ? clean(values.threadOther) : clean(values && values.thread);
    const isRp = upper(rawThread) === "RP";
    if (hasM && isRp) {
      return ["Warning: Rp is female only and cannot be used on a male end. The old value \"Rp\" was kept—please choose G, R, RXRc, or NPT."];
    }
    return [];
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
    return missing;
  },

  /* Build crisp T-shape or 45-degree LAT SVG drawing showing W or THD on each of the 3 sides */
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
    const normalizeMaterial = function (choice, otherVal) {
      const raw = choice === "__OTHER__" ? upper(otherVal) : upper(choice);
      if (!raw) return "";
      if (raw === "STEEL" || raw === "MILD STEEL") return "MS";
      if (raw === "GALVANIZED" || raw === "GALVANISED" || raw === "GALVANIZED IRON") return "GI";
      return raw;
    };
    const resolveChoiceUpper = function (choice, otherVal) {
      return choice === "__OTHER__" ? upper(otherVal) : upper(choice);
    };
    const formatInchSize = function (choice, otherVal) {
      if (choice === "__OTHER__") {
        const typed = String(otherVal || "").trim();
        if (!typed) return "";
        const u = typed.toUpperCase();
        return /"$/.test(u) ? u : (u + '"');
      }
      const picked = clean(choice);
      if (!picked) return "";
      const core = picked.replace(/"/g, "").toUpperCase();
      return core ? (core + '"') : "";
    };
    const formatSchedule = function (choice, otherVal) {
      const raw = resolveChoiceUpper(choice, otherVal);
      if (!raw) return "";
      return /^SCH/.test(raw) ? raw : ("SCH" + raw);
    };

    const material = normalizeMaterial(values.material, values.materialOther);
    const special = resolveChoiceUpper(values.special, values.specialOther);
    const end1Raw = upper(values.end1);
    const size1Raw = formatInchSize(values.size1, values.size1Other);
    const end2Raw = upper(values.end2);
    const size2Raw = formatInchSize(values.size2, values.size2Other);
    const end3Raw = upper(values.end3);
    const size3Raw = formatInchSize(values.size3, values.size3Other);
    const isThd = function (e) {
      return e === "M" || e === "F" || e === "THD";
    };
    const normalizeThread = function (choice, otherVal, e1, e2, e3) {
      const raw = choice === "__OTHER__" ? clean(otherVal) : clean(choice);
      if (!raw) return "";
      const u = raw.toUpperCase();
      if (u === "BSPP" || u === "G") return "G";
      if (u === "BSPT" || u.indexOf("CONICAL") !== -1 || u === "R" || u === "RC" || u === "RXRC" || u.replace(/\s+/g, "") === "RXRC") {
        const list = [e1, e2, e3];
        const hasM = list.indexOf("M") !== -1;
        const hasF = list.indexOf("F") !== -1;
        if (hasM && hasF) return "RXRc";
        if (hasM) return "R";
        if (hasF) return "Rc";
        if (u === "R") return "R";
        if (u === "RXRC" || u.replace(/\s+/g, "") === "RXRC") return "RXRc";
        return "Rc";
      }
      if (u === "RP") return "Rp";
      if (u === "NPT") return "NPT";
      return u;
    };
    const thread = normalizeThread(values.thread, values.threadOther, end1Raw, end2Raw, end3Raw);
    const schedule = formatSchedule(values.schedule, values.scheduleOther);
    const pressure = resolveChoiceUpper(values.pressureClass, values.pressureClassOther);

    const side1End = end1Raw;
    const side1Size = size1Raw;
    const side2End = end2Raw || end1Raw;
    const side2Size = size2Raw || size1Raw;
    const side3End = end3Raw || end1Raw;
    const side3Size = size3Raw || size1Raw;

    const hasMat = Boolean(material);
    const matPalette = (material && mod.materialColors && mod.materialColors[material]) ? mod.materialColors[material] : null;
    const useShine = Boolean(matPalette && matPalette.shine);
    const cFill = matPalette ? matPalette.fill : (hasMat ? "#D5DCE3" : "#EEF2F6");
    const cShade = matPalette ? matPalette.shade : (hasMat ? "#94A3B8" : "#CBD5E1");
    const cMidHi = useShine ? "#FFFFFF" : cFill;
    const strokeColor = matPalette ? matPalette.stroke : (hasMat ? "#475569" : "#94A3B8");
    const detailColor = matPalette ? matPalette.detail : (hasMat ? "#64748B" : "#94A3B8");
    const dotColor = matPalette ? matPalette.dot : (hasMat ? "#D5DCE3" : "#EEF2F6");

    mod._svgUid = (mod._svgUid || 0) + 1;
    const uid = "tee-g" + mod._svgUid + "-" + Math.random().toString(36).slice(2, 6);

    const topText = clean(shortNameText);
    const topLines = topText ? wrapLines(topText, 36) : ["NEW PIPE TEE"];
    const topIsPlaceholder = !topText;
    const topShift = Math.max(0, topLines.length - 1) * 15;

    const topSvg = topLines.map(function (line, i) {
      const y = 22 + i * 15;
      const color = topIsPlaceholder ? "#94A3B8" : "#10302A";
      return (
        '<text x="190" y="' + y + '" text-anchor="middle" font-size="13" font-weight="700" fill="' + color + '">' +
          esc(line) +
        '</text>'
      );
    }).join("");

    const reqColor = "#10302A";
    const optColor = "#0F3B33";
    const missingColor = "#64748B";
    const isLat = special === "LAT";

    const yOff = topShift;
    const cx = 190;
    const cy = 152 + yOff;
    const halfW = 19;
    const runLeft = 72;
    const runRight = 308;

    const buildEndFeature = function (endCode, mx, my, tx, ty, nx, ny, gradId) {
      if (endCode === "W") {
        /* Machined weld bevel: thin light ring + thin dark ring + chamfered edges */
        const bx = mx + tx * 5;
        const by = my + ty * 5;
        const lx = mx + tx * 2.4;
        const ly = my + ty * 2.4;
        const dx = mx + tx * 4.8;
        const dy = my + ty * 4.8;
        return (
          '<line x1="' + (lx - nx * (halfW - 1.5)).toFixed(1) + '" y1="' + (ly - ny * (halfW - 1.5)).toFixed(1) +
            '" x2="' + (lx + nx * (halfW - 1.5)).toFixed(1) + '" y2="' + (ly + ny * (halfW - 1.5)).toFixed(1) +
            '" stroke="#FFFFFF" stroke-width="1.3" opacity="0.72" />' +
          '<line x1="' + (dx - nx * (halfW - 1)).toFixed(1) + '" y1="' + (dy - ny * (halfW - 1)).toFixed(1) +
            '" x2="' + (dx + nx * (halfW - 1)).toFixed(1) + '" y2="' + (dy + ny * (halfW - 1)).toFixed(1) +
            '" stroke="' + detailColor + '" stroke-width="1.2" />' +
          '<line x1="' + (mx - nx * halfW).toFixed(1) + '" y1="' + (my - ny * halfW).toFixed(1) +
            '" x2="' + (bx - nx * (halfW - 4)).toFixed(1) + '" y2="' + (by - ny * (halfW - 4)).toFixed(1) +
            '" stroke="' + strokeColor + '" stroke-width="1" />' +
          '<line x1="' + (mx + nx * halfW).toFixed(1) + '" y1="' + (my + ny * halfW).toFixed(1) +
            '" x2="' + (bx + nx * (halfW - 4)).toFixed(1) + '" y2="' + (by + ny * (halfW - 4)).toFixed(1) +
            '" stroke="' + strokeColor + '" stroke-width="1" />'
        );
      }
      if (isThd(endCode)) {
        /* Threaded end: slightly thicker shaded collar with crisp slanted thread lines (dashed for internal F) */
        const cHalf = halfW + 2.5;
        const cLen = 18;
        const p1x = mx - nx * cHalf;
        const p1y = my - ny * cHalf;
        const p2x = mx + tx * cLen - nx * cHalf;
        const p2y = my + ty * cLen - ny * cHalf;
        const p3x = mx + tx * cLen + nx * cHalf;
        const p3y = my + ty * cLen + ny * cHalf;
        const p4x = mx + nx * cHalf;
        const p4y = my + ny * cHalf;
        const collarPath =
          "M " + p1x.toFixed(1) + " " + p1y.toFixed(1) +
          " L " + p2x.toFixed(1) + " " + p2y.toFixed(1) +
          " L " + p3x.toFixed(1) + " " + p3y.toFixed(1) +
          " L " + p4x.toFixed(1) + " " + p4y.toFixed(1) + " Z";
        const ridges = [];
        for (let t = 3.5; t <= 15.5; t += 3) {
          const rx = mx + tx * t;
          const ry = my + ty * t;
          ridges.push(
            '<line x1="' + (rx + tx * 1.1 - nx * (cHalf - 1.2)).toFixed(1) + '" y1="' + (ry + ty * 1.1 - ny * (cHalf - 1.2)).toFixed(1) +
              '" x2="' + (rx - tx * 1.1 + nx * (cHalf - 1.2)).toFixed(1) + '" y2="' + (ry - ty * 1.1 + ny * (cHalf - 1.2)).toFixed(1) +
              '" stroke="' + strokeColor + '" stroke-width="1.15"' + (endCode === "F" ? ' stroke-dasharray="2.5 1.8"' : '') + ' />'
          );
        }
        return (
          '<path d="' + collarPath + '" fill="url(#' + gradId + ')" stroke="' + strokeColor + '" stroke-width="1.1" stroke-linejoin="round" />' +
          '<line x1="' + (p1x + tx * 2).toFixed(1) + '" y1="' + (p1y + ty * 2).toFixed(1) +
            '" x2="' + (p2x - tx * 1).toFixed(1) + '" y2="' + (p2y - ty * 1).toFixed(1) +
            '" stroke="#FFFFFF" stroke-width="1.1" opacity="' + (useShine ? "0.65" : "0.42") + '" />' +
          ridges.join("")
        );
      }
      return (
        '<line x1="' + (mx + tx * 10 - nx * halfW).toFixed(1) + '" y1="' + (my + ty * 10 - ny * halfW).toFixed(1) +
          '" x2="' + (mx + tx * 10 + nx * halfW).toFixed(1) + '" y2="' + (my + ty * 10 + ny * halfW).toFixed(1) +
          '" stroke="' + strokeColor + '" stroke-width="1" stroke-dasharray="3 3" />'
      );
    };

    const cylStops =
      '<stop offset="0%" stop-color="' + cShade + '" />' +
      '<stop offset="28%" stop-color="' + cFill + '" />' +
      '<stop offset="48%" stop-color="' + cMidHi + '" />' +
      '<stop offset="72%" stop-color="' + cFill + '" />' +
      '<stop offset="100%" stop-color="' + cShade + '" />';

    const topY = cy - halfW;
    const botY = cy + halfW;

    const runGrad =
      '<linearGradient id="' + uid + '-run" gradientUnits="userSpaceOnUse" x1="' + runLeft + '" y1="' + topY + '" x2="' + runLeft + '" y2="' + botY + '">' +
        cylStops +
      '</linearGradient>';

    const runFillSvg =
      '<rect x="' + (runLeft - 2) + '" y="' + (topY - 2) + '" width="' + (runRight - runLeft + 4) + '" height="' + (halfW * 2 + 4) + '" fill="url(#' + uid + '-run)" />';

    const runHighlightSvg =
      '<line x1="' + runLeft + '" y1="' + (topY + 8) + '" x2="' + runRight + '" y2="' + (topY + 8) + '" stroke="#FFFFFF" stroke-width="' + (useShine ? "3.2" : "2.2") + '" stroke-linecap="round" opacity="' + (useShine ? "0.72" : "0.45") + '" />';

    let bodyPath = "";
    let branchGrad = "";
    let branchFillSvg = "";
    let branchHighlightSvg = "";
    let junctionBlendSvg = "";
    let centerPath = "";
    let end1Features = "";
    let end2Features = "";
    let end3Features = "";
    let angleGuideSvg = "";
    let branchLabelX = cx;
    let branchLabelY = cy - 92;

    if (isLat) {
      /* 45-degree lateral / wye tee: branch angles up-right at 45° from junction */
      const c45 = Math.SQRT1_2;
      const jx = 166; /* shift junction slightly left so branch stays balanced horizontally */
      const bLen = 84;
      const bx = jx + bLen * c45;
      const by = cy - bLen * c45;

      /* Pipe half-width perpendicular to 45° up-right vector (c45, -c45) is (c45, c45) */
      const wOff = halfW / c45; /* intersection offset along horizontal top wall */
      const jLeftX = jx - wOff + halfW;
      const jRightX = jx + wOff + halfW;

      /* Upper-left and lower-right corners of 45° branch mouth */
      const mUpperX = bx - halfW * c45;
      const mUpperY = by - halfW * c45;
      const mLowerX = bx + halfW * c45;
      const mLowerY = by + halfW * c45;

      bodyPath =
        "M " + runLeft + " " + botY +
        " L " + runRight + " " + botY +
        " L " + runRight + " " + topY +
        " L " + jRightX.toFixed(1) + " " + topY +
        " L " + mLowerX.toFixed(1) + " " + mLowerY.toFixed(1) +
        " L " + mUpperX.toFixed(1) + " " + mUpperY.toFixed(1) +
        " L " + jLeftX.toFixed(1) + " " + topY +
        " L " + runLeft + " " + topY + " Z";

      branchGrad =
        '<linearGradient id="' + uid + '-br" gradientUnits="userSpaceOnUse" x1="' + mUpperX.toFixed(1) + '" y1="' + mUpperY.toFixed(1) + '" x2="' + mLowerX.toFixed(1) + '" y2="' + mLowerY.toFixed(1) + '">' +
          cylStops +
        '</linearGradient>';

      const saddleCx = (jLeftX + jRightX) / 2 + 2;
      const saddleCy = topY + 12;
      const branchPoly =
        "M " + jLeftX.toFixed(1) + " " + topY +
        " Q " + saddleCx.toFixed(1) + " " + saddleCy.toFixed(1) + " " + jRightX.toFixed(1) + " " + topY +
        " L " + (mLowerX + 2).toFixed(1) + " " + (mLowerY - 2).toFixed(1) +
        " L " + (mUpperX - 2).toFixed(1) + " " + (mUpperY - 2).toFixed(1) + " Z";
      branchFillSvg = '<path d="' + branchPoly + '" fill="url(#' + uid + '-br)" />';

      const hiOff = halfW - 8;
      const bHiStartX = jLeftX + hiOff * c45;
      const bHiStartY = topY + 3;
      const bHiEndX = bx - hiOff * c45;
      const bHiEndY = by - hiOff * c45;
      branchHighlightSvg =
        '<line x1="' + bHiStartX.toFixed(1) + '" y1="' + bHiStartY.toFixed(1) + '" x2="' + bHiEndX.toFixed(1) + '" y2="' + bHiEndY.toFixed(1) + '" stroke="#FFFFFF" stroke-width="' + (useShine ? "3" : "2") + '" stroke-linecap="round" opacity="' + (useShine ? "0.68" : "0.42") + '" />';

      junctionBlendSvg =
        '<path d="M ' + (jLeftX + 1.5).toFixed(1) + ' ' + topY + ' Q ' + saddleCx.toFixed(1) + ' ' + (saddleCy - 0.5).toFixed(1) + ' ' + (jRightX - 1.5).toFixed(1) + ' ' + topY + '" fill="none" stroke="' + cShade + '" stroke-width="1.5" opacity="0.52" />' +
        '<path d="M ' + (jLeftX + 2.5).toFixed(1) + ' ' + (topY + 1.5) + ' Q ' + saddleCx.toFixed(1) + ' ' + (saddleCy + 1.2).toFixed(1) + ' ' + (jRightX - 2.5).toFixed(1) + ' ' + (topY + 1.5) + '" fill="none" stroke="#FFFFFF" stroke-width="1.1" opacity="' + (useShine ? "0.65" : "0.44") + '" />';

      centerPath =
        "M " + (runLeft - 6) + " " + cy + " L " + (runRight + 6) + " " + cy +
        " M " + jx + " " + cy + " L " + (bx + 6 * c45).toFixed(1) + " " + (by - 6 * c45).toFixed(1);

      end1Features = buildEndFeature(side1End, runLeft, cy, 1, 0, 0, 1, uid + "-run");
      end2Features = buildEndFeature(side2End, runRight, cy, -1, 0, 0, 1, uid + "-run");
      end3Features = buildEndFeature(side3End, bx, by, -c45, c45, c45, c45, uid + "-br");

      angleGuideSvg =
        '<path d="M ' + (jx + 34) + ' ' + cy + ' A 34 34 0 0 0 ' + (jx + 24) + ' ' + (cy - 24) + '" fill="none" stroke="' + reqColor + '" stroke-width="1.1" />' +
        '<text x="' + (jx + 42) + '" y="' + (cy - 26) + '" text-anchor="start" font-size="11" font-weight="700" fill="' + reqColor + '">45 deg</text>';

      branchLabelX = bx + 12;
      branchLabelY = mUpperY - 10;
    } else {
      /* Standard 90-degree T shape */
      const branchTop = cy - 78;
      const branchLeft = cx - halfW;
      const branchRight = cx + halfW;

      bodyPath =
        "M " + runLeft + " " + botY +
        " L " + runRight + " " + botY +
        " L " + runRight + " " + topY +
        " L " + branchRight + " " + topY +
        " L " + branchRight + " " + branchTop +
        " L " + branchLeft + " " + branchTop +
        " L " + branchLeft + " " + topY +
        " L " + runLeft + " " + topY + " Z";

      branchGrad =
        '<linearGradient id="' + uid + '-br" gradientUnits="userSpaceOnUse" x1="' + branchLeft + '" y1="' + branchTop + '" x2="' + branchRight + '" y2="' + branchTop + '">' +
          cylStops +
        '</linearGradient>';

      const saddleCy = topY + 12;
      const branchPoly =
        "M " + branchLeft + " " + topY +
        " Q " + cx + " " + saddleCy + " " + branchRight + " " + topY +
        " L " + (branchRight + 1) + " " + (branchTop - 2) +
        " L " + (branchLeft - 1) + " " + (branchTop - 2) + " Z";
      branchFillSvg = '<path d="' + branchPoly + '" fill="url(#' + uid + '-br)" />';

      branchHighlightSvg =
        '<line x1="' + (branchLeft + 8) + '" y1="' + (branchTop + 2) + '" x2="' + (branchLeft + 8) + '" y2="' + (topY + 2) + '" stroke="#FFFFFF" stroke-width="' + (useShine ? "3" : "2") + '" stroke-linecap="round" opacity="' + (useShine ? "0.68" : "0.42") + '" />';

      junctionBlendSvg =
        '<path d="M ' + (branchLeft + 1.5) + ' ' + topY + ' Q ' + cx + ' ' + (saddleCy - 0.5) + ' ' + (branchRight - 1.5) + ' ' + topY + '" fill="none" stroke="' + cShade + '" stroke-width="1.5" opacity="0.52" />' +
        '<path d="M ' + (branchLeft + 2.5) + ' ' + (topY + 1.5) + ' Q ' + cx + ' ' + (saddleCy + 1.2) + ' ' + (branchRight - 2.5) + ' ' + (topY + 1.5) + '" fill="none" stroke="#FFFFFF" stroke-width="1.1" opacity="' + (useShine ? "0.65" : "0.44") + '" />';

      centerPath =
        "M " + (runLeft - 6) + " " + cy + " L " + (runRight + 6) + " " + cy +
        " M " + cx + " " + cy + " L " + cx + " " + (branchTop - 6);

      end1Features = buildEndFeature(side1End, runLeft, cy, 1, 0, 0, 1, uid + "-run");
      end2Features = buildEndFeature(side2End, runRight, cy, -1, 0, 0, 1, uid + "-run");
      end3Features = buildEndFeature(side3End, cx, branchTop, 0, 1, 1, 0, uid + "-br");

      branchLabelX = cx;
      branchLabelY = branchTop - 12;
    }

    const defsSvg =
      '<defs>' +
        runGrad +
        branchGrad +
        '<clipPath id="' + uid + '-clip"><path d="' + bodyPath + '" /></clipPath>' +
      '</defs>';

    const s1Text = "1 (first): " + (side1End || "?") + (side1Size ? (" " + side1Size) : "");
    const s2Text = "2 (last): " + (side2End || "?") + (side2Size ? (" " + side2Size) : "");
    const s3Text = "3 (middle): " + (side3End || "?") + (side3Size ? (" " + side3Size) : "");

    const endLabelsSvg =
      '<text x="' + (runLeft + 26) + '" y="' + (cy + halfW + 22) + '" text-anchor="middle" font-size="11" font-weight="700" fill="' + ((side1End || side1Size) ? optColor : missingColor) + '">' +
        esc(s1Text) +
      '</text>' +
      '<text x="' + (runRight - 26) + '" y="' + (cy + halfW + 22) + '" text-anchor="middle" font-size="11" font-weight="700" fill="' + ((side2End || side2Size) ? optColor : missingColor) + '">' +
        esc(s2Text) +
      '</text>' +
      '<text x="' + branchLabelX.toFixed(0) + '" y="' + branchLabelY.toFixed(0) + '" text-anchor="middle" font-size="11" font-weight="700" fill="' + ((side3End || side3Size) ? optColor : missingColor) + '">' +
        esc(s3Text) +
      '</text>';

    const infoStartY = cy + halfW + 50;
    const matLabel = material ? ("Material: " + material) : "Material: ?";
    const matCol = material ? reqColor : missingColor;

    const hasWeldDraw = side1End === "W" || side2End === "W" || side3End === "W";
    const hasThdDraw = isThd(side1End) || isThd(side2End) || isThd(side3End);
    const useSchDraw = hasWeldDraw || !hasThdDraw;
    const specItems = [];
    if (special) specItems.push("Type: " + special);
    if (hasThdDraw) specItems.push("Thread: " + (thread || "?"));
    if (useSchDraw) specItems.push("Schedule: " + (schedule || "?"));
    if (hasThdDraw && !hasWeldDraw && pressure) specItems.push("Class: " + pressure);

    const specLines = wrapLines(specItems.join("  |  "), 46);

    const infoSvg =
      '<circle cx="132" cy="' + (infoStartY - 4) + '" r="5" fill="' + dotColor + '" stroke="' + strokeColor + '" stroke-width="1" />' +
      '<text x="142" y="' + infoStartY + '" text-anchor="start" font-size="12" font-weight="700" fill="' + matCol + '">' + esc(matLabel) + '</text>' +
      specLines.map(function (line, i) {
        const y = infoStartY + 18 + i * 16;
        return '<text x="190" y="' + y + '" text-anchor="middle" font-size="11.5" font-weight="700" fill="' + optColor + '">' + esc(line) + '</text>';
      }).join("");

    const totalHeight = infoStartY + 18 + specLines.length * 16 + 12;

    return (
      '<svg viewBox="0 0 380 ' + totalHeight + '" shape-rendering="geometricPrecision" role="img" aria-label="Pipe tee technical drawing">' +
        defsSvg +
        '<rect x="0" y="0" width="380" height="' + totalHeight + '" fill="#FFFFFF" />' +
        topSvg +
        '<ellipse cx="190" cy="' + (botY + 7) + '" rx="96" ry="4" fill="#0f172a" opacity="0.12" />' +
        '<g class="bolt-shape-animate">' +
          '<g clip-path="url(#' + uid + '-clip)">' +
            runFillSvg +
            runHighlightSvg +
            branchFillSvg +
            branchHighlightSvg +
            junctionBlendSvg +
          '</g>' +
          '<path d="' + bodyPath + '" fill="none" stroke="' + strokeColor + '" stroke-width="1.2" stroke-linejoin="round" />' +
          '<path d="' + centerPath + '" fill="none" stroke="' + detailColor + '" stroke-width="1" stroke-dasharray="5 3" />' +
          end1Features +
          end2Features +
          end3Features +
        '</g>' +
        angleGuideSvg +
        endLabelsSvg +
        infoSvg +
      '</svg>'
    );
  },

  /* Draw the Pipe tee screen */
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
        '<button type="button" class="back-btn" id="tee-back-btn" aria-label="Back to Rules">' +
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
            '<button type="button" class="btn-secondary" id="tee-rebuild-btn">Rebuild</button>' +
            '<button type="button" class="btn-primary" id="tee-copy-btn">Copy</button>' +
          '</div>' +
        '</div>' +

        '<textarea id="tee-name-box" class="name-textarea" rows="2" aria-label="SAP Short Text" autocapitalize="characters" spellcheck="false" placeholder="PICK FIELDS BELOW TO BUILD NAME..."></textarea>' +

        '<div class="name-meta-row">' +
          '<span id="tee-char-counter" class="char-counter">0 / 40</span>' +
          '<p id="tee-missing-note" class="missing-note"></p>' +
        '</div>' +
      '</section>' +

      '<section class="card name-card card-stagger" style="--card-index: 2;">' +
        '<div class="name-card-top">' +
          '<h2 class="name-card-title">Long text</h2>' +
          '<div class="name-actions">' +
            '<button type="button" class="btn-secondary" id="tee-long-rebuild-btn">Rebuild</button>' +
            '<button type="button" class="btn-primary" id="tee-long-copy-btn">Copy</button>' +
          '</div>' +
        '</div>' +

        '<textarea id="tee-long-box" class="name-textarea long-textarea" rows="3" aria-label="Long text" placeholder="Pick fields below to build long text..."></textarea>' +
      '</section>' +

      '<section class="card name-card card-stagger" style="--card-index: 3;">' +
        '<div class="name-card-top">' +
          '<h2 class="name-card-title">Drawing &amp; 3D View</h2>' +
        '</div>' +
        '<div style="display: flex; gap: 1rem; flex-wrap: wrap;">' +
          '<div style="flex: 1; min-width: 260px;">' +
            '<div style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.35rem;">2D Drawing</div>' +
            '<div id="tee-drawing-frame" class="drawing-frame"></div>' +
          '</div>' +
          '<div style="flex: 1; min-width: 260px; display: flex; flex-direction: column;">' +
            '<div style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.35rem;">3D Interactive View (Rotate &amp; Zoom)</div>' +
            '<div style="position: relative; flex: 1; min-height: 240px; background: #0b1311; border-radius: 8px; overflow: hidden; border: 1px solid var(--card-border);">' +
              '<div id="tee-3d-canvas-container" style="width: 100%; height: 100%; min-height: 240px;"></div>' +
              '<div id="tee-3d-error" style="position: absolute; inset: 0; padding: 1rem; color: #f87171; font-size: 0.85rem; background: rgba(15,23,42,0.95); display: none; z-index: 10; overflow: auto;"></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>' +

      '<section class="card add-export-card card-stagger" style="--card-index: 4;">' +
        '<button type="button" class="btn-primary add-export-btn" id="tee-add-export-btn">Add to export list</button>' +
        '<p id="tee-export-feedback" class="add-export-feedback is-hidden" role="status" aria-live="polite"></p>' +
      '</section>' +

      '<section class="card card-stagger" style="--card-index: 5;">' +
        '<div class="fields-grid">' +
          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="tee-material">Material</label>' +
              '<span class="field-tag is-required">Required</span>' +
            '</div>' +
            '<select id="tee-material" class="field-control">' +
              makeOptionsHtml(mod.lists.material, "Select material", true) +
            '</select>' +
            '<input id="tee-material-other" type="text" class="field-control" style="display: none;" placeholder="Type material code" />' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="tee-special">Special tee type</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<select id="tee-special" class="field-control">' +
              makeOptionsHtml(mod.lists.special, "Normal tee", true) +
            '</select>' +
            '<input id="tee-special-other" type="text" class="field-control" style="display: none;" placeholder="Type special code" />' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="tee-end1">Side 1 (first end): type</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<select id="tee-end1" class="field-control">' +
              makeOptionsHtml(mod.lists.endType, "Select end type", false) +
            '</select>' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="tee-size1">Side 1 (first end): size</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<select id="tee-size1" class="field-control">' +
              makeOptionsHtml(mod.lists.inchSize, "Select size", true) +
            '</select>' +
            '<input id="tee-size1-other" type="text" class="field-control" style="display: none;" placeholder="Type size, e.g. 2.1/4" />' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="tee-end2">Side 2 (last end): type</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<select id="tee-end2" class="field-control">' +
              makeOptionsHtml(mod.lists.endType, "Same as side 1", false) +
            '</select>' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="tee-size2">Side 2 (last end): size</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<select id="tee-size2" class="field-control">' +
              makeOptionsHtml(mod.lists.inchSize, "Same as side 1", true) +
            '</select>' +
            '<input id="tee-size2-other" type="text" class="field-control" style="display: none;" placeholder="Type size, e.g. 1.1/2" />' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="tee-end3">Side 3 (middle): type</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<select id="tee-end3" class="field-control">' +
              makeOptionsHtml(mod.lists.endType, "Same as side 1", false) +
            '</select>' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="tee-size3">Side 3 (middle): size</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<select id="tee-size3" class="field-control">' +
              makeOptionsHtml(mod.lists.inchSize, "Same as side 1", true) +
            '</select>' +
            '<input id="tee-size3-other" type="text" class="field-control" style="display: none;" placeholder="Type size, e.g. 1" />' +
          '</div>' +

          '<div class="field-group" id="tee-thread-group" style="display: none;">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="tee-thread">Thread</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<select id="tee-thread" class="field-control">' +
              makeOptionsHtml(mod.lists.threadType, "Select thread", true) +
            '</select>' +
            '<input id="tee-thread-other" type="text" class="field-control" style="display: none;" placeholder="Type thread, e.g. G, R, Rc, Rp, NPT" />' +
            '<div id="tee-rp-warning" role="alert" style="display: none; margin-top: 0.35rem; padding: 0.45rem 0.6rem; border-radius: 6px; border: 1px solid #f59e0b; background: #fffbeb; color: #92400e; font-size: 0.78rem; line-height: 1.35;"></div>' +
          '</div>' +

          '<div class="field-group" id="tee-schedule-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="tee-schedule">Schedule</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<select id="tee-schedule" class="field-control">' +
              makeOptionsHtml(mod.lists.schedule, "Select schedule", true) +
            '</select>' +
            '<input id="tee-schedule-other" type="text" class="field-control" style="display: none;" placeholder="Type schedule, e.g. SCH10S" />' +
          '</div>' +

          '<div class="field-group" id="tee-pressure-group" style="display: none;">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="tee-pressure">Class (optional)</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<select id="tee-pressure" class="field-control">' +
              makeOptionsHtml(mod.lists.pressureClass, "None (optional)", true) +
            '</select>' +
            '<input id="tee-pressure-other" type="text" class="field-control" style="display: none;" placeholder="Type class, e.g. 3000#" />' +
          '</div>' +
        '</div>' +
      '</section>';

    const backBtn = document.getElementById("tee-back-btn");
    const nameBox = document.getElementById("tee-name-box");
    const charCounter = document.getElementById("tee-char-counter");
    const missingNote = document.getElementById("tee-missing-note");
    const rebuildBtn = document.getElementById("tee-rebuild-btn");
    const copyBtn = document.getElementById("tee-copy-btn");
    const longBox = document.getElementById("tee-long-box");
    const longRebuildBtn = document.getElementById("tee-long-rebuild-btn");
    const longCopyBtn = document.getElementById("tee-long-copy-btn");
    const drawingFrame = document.getElementById("tee-drawing-frame");
    const addExportBtn = document.getElementById("tee-add-export-btn");
    const exportFeedback = document.getElementById("tee-export-feedback");
    const threadGroup = document.getElementById("tee-thread-group");
    const rpWarning = document.getElementById("tee-rp-warning");
    const scheduleGroup = document.getElementById("tee-schedule-group");
    const pressureGroup = document.getElementById("tee-pressure-group");

    const inputs = {
      material: document.getElementById("tee-material"),
      materialOther: document.getElementById("tee-material-other"),
      special: document.getElementById("tee-special"),
      specialOther: document.getElementById("tee-special-other"),
      end1: document.getElementById("tee-end1"),
      size1: document.getElementById("tee-size1"),
      size1Other: document.getElementById("tee-size1-other"),
      end2: document.getElementById("tee-end2"),
      size2: document.getElementById("tee-size2"),
      size2Other: document.getElementById("tee-size2-other"),
      end3: document.getElementById("tee-end3"),
      size3: document.getElementById("tee-size3"),
      size3Other: document.getElementById("tee-size3-other"),
      thread: document.getElementById("tee-thread"),
      threadOther: document.getElementById("tee-thread-other"),
      schedule: document.getElementById("tee-schedule"),
      scheduleOther: document.getElementById("tee-schedule-other"),
      pressureClass: document.getElementById("tee-pressure"),
      pressureClassOther: document.getElementById("tee-pressure-other")
    };

    function hasThreadedEnd() {
      const isT = function (v) { return v === "M" || v === "F" || v === "THD"; };
      return (
        isT(inputs.end1.value) ||
        isT(inputs.end2.value) ||
        isT(inputs.end3.value)
      );
    }

    function hasWeldableEnd() {
      return (
        inputs.end1.value === "W" ||
        inputs.end2.value === "W" ||
        inputs.end3.value === "W"
      );
    }

    let currentThreadMode = "ALL";

    function syncThreadOptionsForEnds() {
      const e1 = inputs.end1.value || "";
      const e2 = inputs.end2.value || e1;
      const e3 = inputs.end3.value || e1;
      const list = [e1, e2, e3];
      const hasM = list.indexOf("M") !== -1;
      const hasF = list.indexOf("F") !== -1;
      const taperCode = (hasM && hasF) ? "RXRc" : (hasM ? "R" : (hasF ? "Rc" : ""));
      const prev = inputs.thread.value;
      const keepOldRp = hasM && prev === "Rp";
      const targetMode = (taperCode || "ALL") + (hasM ? "_NO_RP" : "_RP") + (keepOldRp ? "_KEEP" : "");
      if (targetMode !== currentThreadMode) {
        currentThreadMode = targetMode;
        const optsList = mod.lists.threadType.filter(function (o) {
          if (hasM && o.code === "Rp" && !keepOldRp) return false;
          if (!taperCode) return true;
          if (o.code === "R" || o.code === "Rc" || o.code === "RXRc") return o.code === taperCode;
          return true;
        });
        const mappedOpts = optsList.map(function (o) {
          if (keepOldRp && o.code === "Rp") {
            return { code: "Rp", label: "Rp (warning: female only, not valid on male end)" };
          }
          return o;
        });
        inputs.thread.innerHTML = makeOptionsHtml(mappedOpts, "Select thread type", true);
        if (prev === "R" || prev === "Rc" || prev === "RXRc") {
          inputs.thread.value = taperCode || prev;
        } else if (prev === "__OTHER__" || mappedOpts.some(function (o) { return o.code === prev; })) {
          inputs.thread.value = prev;
        } else {
          inputs.thread.value = "";
        }
      }
    }

    function syncConditionalControls() {
      inputs.materialOther.style.display = inputs.material.value === "__OTHER__" ? "" : "none";
      inputs.specialOther.style.display = inputs.special.value === "__OTHER__" ? "" : "none";
      inputs.size1Other.style.display = inputs.size1.value === "__OTHER__" ? "" : "none";
      inputs.size2Other.style.display = inputs.size2.value === "__OTHER__" ? "" : "none";
      inputs.size3Other.style.display = inputs.size3.value === "__OTHER__" ? "" : "none";

      syncThreadOptionsForEnds();
      const showThread = hasThreadedEnd();
      const showSchedule = hasWeldableEnd() || !showThread;
      const showPressure = showThread && !hasWeldableEnd();
      if (threadGroup) threadGroup.style.display = showThread ? "" : "none";
      if (scheduleGroup) scheduleGroup.style.display = showSchedule ? "" : "none";
      if (pressureGroup) pressureGroup.style.display = showPressure ? "" : "none";
      inputs.threadOther.style.display = (showThread && inputs.thread.value === "__OTHER__") ? "" : "none";
      inputs.scheduleOther.style.display = (showSchedule && inputs.schedule.value === "__OTHER__") ? "" : "none";
      inputs.pressureClassOther.style.display = (showPressure && inputs.pressureClass.value === "__OTHER__") ? "" : "none";
      if (rpWarning) {
        const warns = showThread && typeof mod.getWarnings === "function" ? mod.getWarnings({
          end1: inputs.end1.value,
          end2: inputs.end2.value,
          end3: inputs.end3.value,
          thread: inputs.thread.value,
          threadOther: inputs.threadOther.value
        }) : [];
        if (warns.length > 0) {
          rpWarning.textContent = warns.join(" ");
          rpWarning.style.display = "";
        } else {
          rpWarning.textContent = "";
          rpWarning.style.display = "none";
        }
      }
    }

    function readFieldValues() {
      const out = {};
      Object.keys(inputs).forEach(function (k) {
        out[k] = inputs[k].value;
      });
      const showThread = hasThreadedEnd();
      const showSchedule = hasWeldableEnd() || !showThread;
      const showPressure = showThread && !hasWeldableEnd();
      if (!showThread) {
        out.thread = "";
        out.threadOther = "";
      }
      if (!showSchedule) {
        out.schedule = "";
        out.scheduleOther = "";
      }
      if (!showPressure) {
        out.pressureClass = "";
        out.pressureClassOther = "";
      }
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
      const canvasContainer = document.getElementById("tee-3d-canvas-container");
      const errorEl = document.getElementById("tee-3d-error");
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

    backBtn.addEventListener("click", goBack);

    rebuildAllFromFields();
  }
});
