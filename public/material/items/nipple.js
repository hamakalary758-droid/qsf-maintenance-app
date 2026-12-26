/* ----- PIPE NIPPLE MODULE ----- */
window.QS_MODULES.push({
  id: "nipple",
  name: "Pipe nipple / pipe socket",
  searchWords: [
    "NIPPLE",
    "HEX NIPPLE",
    "BARREL NIPPLE",
    "EXTENSION NIPPLE",
    "REDUCING NIPPLE",
    "PIPE SOCKET",
    "SOCKET",
    "REDUCING SOCKET"
  ],
  searchRegexPatterns: [
    /(^|[^a-z0-9])(?:ms|cs|ss|ss\d{3}|gi|brass|pvc|ci|steel|mild[\s-]+steel|carbon[\s-]+steel|stainless[\s-]+steel|galv(?:anized|anised)?(?:[\s-]+iron)?|cast[\s-]+iron|copper)[\s-]+(?:nippler|nipel)($|[^a-z0-9])/i,
    /(^|[^a-z0-9])(?:\d+(?:[.\s-]+\d+\/\d+|\/\d+)?\s*(?:"\s*|inch[\s-]+|in[\s-]+|mm[\s-]+|nb[\s-]+)|(?:dn|nb)\s*\d+[\s-]+|\d+\/\d+[\s-]+)(?:nippler|nipel)($|[^a-z0-9])/i
  ],
  notAScrewWords: [
    "GREASE NIPPLE",
    "GREASE NIPPLER",
    "GREASE",
    "HOSE NIPPLER",
    "HOSE NIPPLE",
    "HOSE",
    "HOSES",
    "HYDRAULIC",
    "HYD",
    "LUBRICATION",
    "SOCKET HEAD",
    "SOCKET BOLT",
    "SOCKET SCREW",
    "ALLEN",
    "SOCKET WRENCH",
    "SOCKET SET",
    "IMPACT SOCKET",
    "DEEP SOCKET",
    "POWER SOCKET",
    "PLUG SOCKET",
    "ELECTRICAL SOCKET",
    "BEARING SOCKET",
    "SOCKET WELD FLANGE"
  ],
  socketNotWords: [
    "EXTENSION",
    "ELECTRIC",
    "ELECTRICAL",
    "ELECRICAL",
    "SWITCH",
    "JUNCTION BOX",
    "BOX",
    "HOLDER",
    "BULB",
    "LIGHT",
    "RELAY",
    "MALE",
    "FEMALE",
    "PLUG",
    "PHASE",
    "PIN",
    "HOLE",
    "CABLE",
    "RESISTANT",
    "IMPACT",
    "WRENCH",
    "DRIVE",
    "ADAPTER",
    "SET",
    "FLANGE"
  ],
  tileBg: "#D6F6E9",
  tileColor: "#0D3A2F",
  iconSvg:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M3 9h6v6H3z"></path>' +
      '<path d="M15 9h6v6h-6z"></path>' +
      '<rect x="9" y="7" width="6" height="10" rx="1"></rect>' +
      '<path d="M5 9v6"></path>' +
      '<path d="M7 9v6"></path>' +
      '<path d="M17 9v6"></path>' +
      '<path d="M19 9v6"></path>' +
    '</svg>',

  /* SAP export defaults for Pipe nipple */
  exportDefaults: {
    materialType: "ERSA",
    baseUnit: "EA",
    materialGroup: "Mechanical"
  },

  /* Easy-to-edit Pipe nipple dropdown lists */
  lists: {
    kind: ["NIPPLE", { code: "SOCKET", label: "PIPE SOCKET" }],
    material: ["MS", "CS", "SS", "GI", "BRASS", "PVC", "CI"],
    type: ["HEX", "BARREL", "EXTENSION", "REDUCING"],
    socketType: ["REDUCING"],
    endType: [
      { code: "THD", label: "Threaded (no M/F/THD in name)" },
      { code: "W", label: "W (weldable)" }
    ],
    endTypeExt: [
      { code: "M", label: "M (male threaded)" },
      { code: "F", label: "F (female threaded)" },
      { code: "W", label: "W (weldable)" }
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
    classOrSch: ["SCH10S", "SCH20", "SCH40", "SCH80", "SCH160", "150#", "300#", "600#", "2000#", "3000#", "6000#"],
    scheduleOnly: ["SCH10S", "SCH20", "SCH40", "SCH80", "SCH160"],
    classOnly: ["150#", "300#", "600#", "2000#", "3000#", "6000#"]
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
    type: {
      "HEX": "hex nipple",
      "BARREL": "barrel nipple",
      "EXTENSION": "extension nipple",
      "REDUCING": "reducing nipple"
    },
    socketType: {
      "REDUCING": "reducing pipe socket"
    },
    endType: {
      "THD": "threaded",
      "M": "male",
      "F": "female",
      "W": "weldable"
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
    const normalizeType = function (choice, otherVal) {
      const raw = choice === "__OTHER__" ? upper(otherVal) : upper(choice);
      if (!raw || raw === "NONE" || raw === "PLAIN") return "";
      return raw;
    };
    const isThd = function (e) {
      return e === "M" || e === "F" || e === "THD";
    };
    const normalizeThread = function (choice, otherVal, isSocketFlag, isExtFlag, e1, e2) {
      const raw = choice === "__OTHER__" ? clean(otherVal) : clean(choice);
      if (!raw) return "";
      const u = raw.toUpperCase();
      if (u === "BSPP" || u === "G") return "G";
      if (u === "BSPT" || u.indexOf("CONICAL") !== -1 || u === "R" || u === "RC" || u === "RXRC" || u.replace(/\s+/g, "") === "RXRC") {
        if (isExtFlag) {
          const hasM = e1 === "M" || e2 === "M";
          const hasF = e1 === "F" || e2 === "F";
          if (hasM && hasF) return "RXRc";
          if (hasF) return "Rc";
          if (hasM) return "R";
          if (u === "RC") return "Rc";
          if (u === "RXRC" || u.replace(/\s+/g, "") === "RXRC") return "RXRc";
          return "R";
        }
        return isSocketFlag ? "Rc" : "R";
      }
      if (u === "RP") return "Rp";
      if (u === "NPT") return "NPT";
      return u;
    };
    const stripLeadingG = function (s) {
      return String(s || "").replace(/^G(?=\d|\.|")/i, "");
    };
    const formatInchSize = function (choice, otherVal) {
      if (choice === "__OTHER__") {
        const typed = String(otherVal || "").trim();
        if (!typed) return "";
        return /"$/.test(typed) ? typed : (typed + '"');
      }
      const picked = clean(choice);
      if (!picked) return "";
      const core = picked.replace(/"/g, "").toUpperCase();
      return core ? (core + '"') : "";
    };
    const formatClassOrSch = function (choice, otherVal) {
      const raw = choice === "__OTHER__" ? upper(otherVal) : upper(choice);
      if (!raw) return "";
      if (/^SCH/.test(raw)) return raw;
      if (/#/.test(raw) || /CLASS|LB/.test(raw)) return raw;
      if (/^(?:5|10|20|30|40|60|80|100|120|140|160)S?$/.test(raw) || /^(?:STD|XS|XXS)$/.test(raw)) {
        return "SCH" + raw;
      }
      return raw;
    };
    const parseInchValue = function (sizeStr) {
      if (!sizeStr) return NaN;
      const s = String(sizeStr).replace(/"/g, "").trim();
      const mixed = s.match(/^(\d+)[.\s-]+(\d+)\/(\d+)$/);
      if (mixed) {
        return Number(mixed[1]) + (Number(mixed[2]) / Number(mixed[3]));
      }
      const frac = s.match(/^(\d+)\/(\d+)$/);
      if (frac) {
        return Number(frac[1]) / Number(frac[2]);
      }
      const num = parseFloat(s);
      return isNaN(num) ? NaN : num;
    };

    const isSocket = upper(values.kind) === "SOCKET" || upper(values.kind) === "PIPE SOCKET";
    const material = normalizeMaterial(values.material, values.materialOther);
    const nippleType = normalizeType(values.type, values.typeOther);
    const isHex = !isSocket && nippleType === "HEX";
    const isExtension = !isSocket && nippleType === "EXTENSION";
    const isBarrelOrExt = !isSocket && (nippleType === "BARREL" || isExtension);

    const end1 = upper(values.end1);
    const size1 = formatInchSize(values.size1, values.size1Other);
    const end2 = upper(values.end2);
    const size2 = formatInchSize(values.size2, values.size2Other);
    const lengthRaw = upper(values.length).replace(/^L\s*=?\s*/, "").replace(/\s*MM$/, "").trim();
    const thread = normalizeThread(values.thread, values.threadOther, isSocket, isExtension, end1, end2);
    const classOrSch = formatClassOrSch(values.classOrSch, values.classOrSchOther);

    const hasAnyField = Boolean(
      material ||
      nippleType ||
      (!isHex && (end1 || end2)) ||
      size1 ||
      size2 ||
      (isBarrelOrExt && lengthRaw) ||
      thread ||
      classOrSch
    );
    if (!hasAnyField) {
      return "";
    }

    const isG = thread === "G";
    const bothWeldable = !isHex && end1 === "W" && end2 === "W";

    let first = { end: end1, size: size1 };
    let second = { end: end2, size: size2 };
    const v1 = parseInchValue(size1);
    const v2 = parseInchValue(size2);
    if (!isNaN(v1) && !isNaN(v2) && v2 > v1) {
      first = { end: end2, size: size2 };
      second = { end: end1, size: size1 };
    }

    const formatExtEndPart = function (endCode, sizeStr) {
      if (!endCode && !sizeStr) return "?";
      return (endCode || "?") + (sizeStr || "?");
    };
    const formatPlainEndPart = function (endCode, sizeStr) {
      if (!sizeStr && endCode !== "W") return "?";
      if (endCode === "W") return "W" + (sizeStr || "?");
      if (isG) return "G" + stripLeadingG(sizeStr || "?");
      return sizeStr || "?";
    };

    const sizesEqual = function (a, b) {
      if (!a || !b) return false;
      const va = parseInchValue(a);
      const vb = parseInchValue(b);
      if (!isNaN(va) && !isNaN(vb)) return va === vb;
      return a === b;
    };
    const bothSizesEqual = sizesEqual(first.size, second.size);

    const matPart = material || "?";
    let sidesPart = "";
    let gPlacedInSides = false;
    if (isHex) {
      if (isG) {
        sidesPart = bothSizesEqual
          ? ("G" + stripLeadingG(first.size))
          : ("G" + stripLeadingG(first.size || "?") + "X" + stripLeadingG(second.size || "?"));
        gPlacedInSides = true;
      } else {
        sidesPart = bothSizesEqual
          ? first.size
          : ((first.size || "?") + "X" + (second.size || "?"));
      }
    } else if (isExtension) {
      const sameEndType = (first.end === "W" || isThd(first.end)) && first.end === second.end;
      if (sameEndType && bothSizesEqual) {
        sidesPart = first.end + first.size;
      } else if (sameEndType) {
        sidesPart = first.end + (first.size || "?") + "X" + (second.size || "?");
      } else {
        sidesPart = formatExtEndPart(first.end, first.size) + "X" + formatExtEndPart(second.end, second.size);
      }
    } else {
      /* Nipple (non-extension) and Socket: no M, F, or THD in the name; keep W or G prefix */
      const fIsW = first.end === "W";
      const sIsW = second.end === "W";
      if (fIsW && sIsW) {
        sidesPart = bothSizesEqual
          ? ("W" + first.size)
          : ("W" + (first.size || "?") + "X" + (second.size || "?"));
      } else if (!fIsW && !sIsW && isG) {
        sidesPart = bothSizesEqual
          ? ("G" + stripLeadingG(first.size))
          : ("G" + stripLeadingG(first.size || "?") + "X" + stripLeadingG(second.size || "?"));
        gPlacedInSides = true;
      } else if (!fIsW && !sIsW) {
        sidesPart = bothSizesEqual
          ? first.size
          : ((first.size || "?") + "X" + (second.size || "?"));
      } else {
        sidesPart = formatPlainEndPart(first.end, first.size) + "X" + formatPlainEndPart(second.end, second.size);
        if (isG) gPlacedInSides = true;
      }
    }
    const lengthPart = isBarrelOrExt ? (lengthRaw ? ("L" + lengthRaw) : "L?") : "";

    const hasThreadedEnd = isHex || isThd(end1) || isThd(end2);
    let threadPart = "";
    if (!bothWeldable) {
      if (gPlacedInSides) {
        threadPart = "";
      } else if (thread) {
        threadPart = thread;
      } else if (hasThreadedEnd || (!end1 && !end2)) {
        threadPart = "?";
      }
    }

    const isSchVal = function (val) {
      const r = upper(val);
      return /^SCH/.test(r) || /^(?:5|10|20|30|40|60|80|100|120|140|160)S?$/.test(r) || /^(?:STD|XS|XXS)$/.test(r);
    };
    const isBarrel = !isSocket && nippleType === "BARREL";
    const hasWeldEnd = !isHex && (end1 === "W" || end2 === "W");
    const useSch = isBarrel || (!isHex && hasWeldEnd);
    const classSchPart = useSch
      ? ((classOrSch && isSchVal(classOrSch)) ? classOrSch : "?")
      : ((classOrSch && !isSchVal(classOrSch)) ? classOrSch : "");

    if (isSocket) {
      return [matPart, "PIPE SOCKET", nippleType, sidesPart, threadPart, classSchPart]
        .filter(Boolean)
        .join(" ");
    }

    return [matPart, nippleType, "NIPPLE", sidesPart, lengthPart, threadPart, classSchPart]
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
    const normalizeType = function (choice, otherVal) {
      const raw = choice === "__OTHER__" ? clean(otherVal) : clean(choice);
      const u = raw.toUpperCase();
      if (!u || u === "NONE" || u === "PLAIN") return "";
      return raw;
    };
    const isThd = function (e) {
      return e === "M" || e === "F" || e === "THD";
    };
    const normalizeThread = function (choice, otherVal, isSocketFlag, isExtFlag, e1, e2) {
      const raw = choice === "__OTHER__" ? clean(otherVal) : clean(choice);
      if (!raw) return "";
      const u = raw.toUpperCase();
      if (u === "BSPP" || u === "G") return "G";
      if (u === "BSPT" || u.indexOf("CONICAL") !== -1 || u === "R" || u === "RC" || u === "RXRC" || u.replace(/\s+/g, "") === "RXRC") {
        if (isExtFlag) {
          const hasM = e1 === "M" || e2 === "M";
          const hasF = e1 === "F" || e2 === "F";
          if (hasM && hasF) return "RXRc";
          if (hasF) return "Rc";
          if (hasM) return "R";
          if (u === "RC") return "Rc";
          if (u === "RXRC" || u.replace(/\s+/g, "") === "RXRC") return "RXRc";
          return "R";
        }
        return isSocketFlag ? "Rc" : "R";
      }
      if (u === "RP") return "Rp";
      if (u === "NPT") return "NPT";
      return u;
    };
    const formatSizeValue = function (choice, otherVal) {
      const raw = choice === "__OTHER__" ? String(otherVal || "").trim() : clean(choice);
      if (!raw) return "";
      return raw.replace(/"/g, "").trim();
    };
    const parseInchValue = function (sizeStr) {
      if (!sizeStr) return NaN;
      const s = String(sizeStr).replace(/"/g, "").trim();
      const mixed = s.match(/^(\d+)[.\s-]+(\d+)\/(\d+)$/);
      if (mixed) return Number(mixed[1]) + (Number(mixed[2]) / Number(mixed[3]));
      const frac = s.match(/^(\d+)\/(\d+)$/);
      if (frac) return Number(frac[1]) / Number(frac[2]);
      const num = parseFloat(s);
      return isNaN(num) ? NaN : num;
    };
    const formatClassOrSch = function (choice, otherVal) {
      const raw = choice === "__OTHER__" ? upper(otherVal) : upper(choice);
      if (!raw) return "";
      if (/^SCH/.test(raw)) return "schedule " + raw.replace(/^SCH/, "").trim();
      if (/#/.test(raw) || /CLASS|LB/.test(raw)) return "class " + raw;
      if (/^(?:5|10|20|30|40|60|80|100|120|140|160)S?$/.test(raw) || /^(?:STD|XS|XXS)$/.test(raw)) {
        return "schedule " + raw;
      }
      return "class " + raw;
    };

    const isSocket = upper(values.kind) === "SOCKET" || upper(values.kind) === "PIPE SOCKET";
    const matRaw = normalizeMaterial(values.material, values.materialOther);
    const matCode = upper(matRaw);
    const typeRaw = normalizeType(values.type, values.typeOther);
    const typeCode = upper(typeRaw);
    const isHex = !isSocket && typeCode === "HEX";
    const isExtension = !isSocket && typeCode === "EXTENSION";
    const isBarrelOrExt = !isSocket && (typeCode === "BARREL" || isExtension);

    const end1 = isHex ? "THD" : upper(values.end1);
    const size1 = formatSizeValue(values.size1, values.size1Other);
    const end2 = isHex ? "THD" : upper(values.end2);
    const size2 = formatSizeValue(values.size2, values.size2Other);
    const lengthRaw = clean(values.length).replace(/^L\s*=?\s*/i, "").replace(/\s*mm$/i, "").trim();
    const threadRaw = normalizeThread(values.thread, values.threadOther, isSocket, isExtension, end1, end2);
    const threadCode = threadRaw;
    const isBarrel = !isSocket && typeCode === "BARREL";
    const hasWeldEnd = !isHex && (end1 === "W" || end2 === "W");
    const useSch = isBarrel || (!isHex && hasWeldEnd);
    const rawClassOrSch = values.classOrSch === "__OTHER__" ? upper(values.classOrSchOther) : upper(values.classOrSch);
    const formattedCS = formatClassOrSch(values.classOrSch, values.classOrSchOther);
    const isSchPhrase = /^schedule\s/i.test(formattedCS);
    const classSchPhrase = useSch
      ? (isSchPhrase ? formattedCS : "")
      : (rawClassOrSch && !isSchPhrase ? formattedCS : "");

    const hasAnyField = Boolean(
      matRaw ||
      typeRaw ||
      (!isHex && (values.end1 || values.end2)) ||
      size1 ||
      size2 ||
      (isBarrelOrExt && lengthRaw) ||
      threadRaw ||
      classSchPhrase
    );
    if (!hasAnyField) {
      return "";
    }

    const matWord = matCode ? (mod.meanings.material[matCode] || matRaw) : "Not specified";
    const matLead = matWord + " material";
    const typePhrase = isSocket
      ? (typeCode
          ? ((mod.meanings.socketType && mod.meanings.socketType[typeCode]) || (typeRaw.toLowerCase() + " pipe socket"))
          : "pipe socket")
      : (typeCode
          ? (mod.meanings.type[typeCode] || (typeRaw.toLowerCase() + " nipple"))
          : "plain nipple");
    const leadPhrase = matLead + " " + typePhrase;

    let first = { end: end1, size: size1 };
    let second = { end: end2, size: size2 };
    const v1 = parseInchValue(size1);
    const v2 = parseInchValue(size2);
    if (!isNaN(v1) && !isNaN(v2) && v2 > v1) {
      first = { end: end2, size: size2 };
      second = { end: end1, size: size1 };
    }

    const specParts = [];
    const sameSize = Boolean(first.size && second.size) && (
      (!isNaN(v1) && !isNaN(v2)) ? (v1 === v2) : (first.size === second.size)
    );
    const sameEnd = first.end === second.end;
    const endWordForLong = function (endCode) {
      if (endCode === "W") return "weldable";
      if (isExtension) {
        if (endCode === "M") return "male";
        if (endCode === "F") return "female";
        if (endCode === "THD") return "threaded";
        return endCode ? endCode.toLowerCase() : "";
      }
      if (isSocket) return "female";
      return "male";
    };

    if (sameSize && sameEnd) {
      if (isHex || !first.end || isThd(first.end)) {
        const genderWord = isExtension ? (first.end ? endWordForLong(first.end) : "") : (isSocket ? "female" : "male");
        specParts.push("nominal size = " + first.size + " inch" + (genderWord ? (" (" + genderWord + ")") : ""));
      } else {
        const endWord = endWordForLong(first.end);
        specParts.push("nominal size = " + first.size + " inch (" + endWord + ")");
      }
    } else if (first.size || second.size || (!isHex && (first.end || second.end))) {
      const describeEnd = function (side) {
        const sz = side.size ? (side.size + " inch") : "not specified";
        if (isHex) return sz + " (male)";
        if (!side.end) {
          return isExtension ? sz : (sz + " (" + (isSocket ? "female" : "male") + ")");
        }
        const ew = endWordForLong(side.end);
        return ew ? (sz + " (" + ew + ")") : sz;
      };
      specParts.push("nominal size end 1 = " + describeEnd(first));
      specParts.push("end 2 = " + describeEnd(second));
    }

    if (isBarrelOrExt && lengthRaw) {
      specParts.push("length = " + lengthRaw + " mm");
    }

    const bothWeldable = !isHex && end1 === "W" && end2 === "W";
    if (!bothWeldable && threadCode) {
      const threadMeaning = mod.meanings.thread ? (mod.meanings.thread[threadCode] || "") : "";
      const isKnownThread = threadCode === "G" || threadCode === "R" || threadCode === "Rc" || threadCode === "Rp" || threadCode === "RXRc" || threadCode === "NPT";
      specParts.push("thread type = " + ((isKnownThread && threadMeaning) ? threadMeaning : (threadCode + (threadMeaning ? (" (" + threadMeaning + ")") : ""))));
    }

    if (classSchPhrase) {
      specParts.push(classSchPhrase);
    }

    if (specParts.length === 0) {
      return leadPhrase;
    }
    return leadPhrase + " with " + specParts.join(", ");
  },

  /* Check for invalid combinations that must be preserved with a warning (e.g. Rp on a nipple / male end) */
  getWarnings: function (values) {
    const clean = function (v) { return String(v || "").trim().replace(/\s+/g, " "); };
    const upper = function (v) { return clean(v).toUpperCase(); };
    const k = upper(values && values.kind);
    const isSocket = k === "SOCKET" || k === "PIPE SOCKET";
    if (isSocket) return [];
    const typeVal = (values && values.type === "__OTHER__") ? clean(values.typeOther) : clean(values && values.type);
    const isExtension = upper(typeVal) === "EXTENSION";
    const e1 = upper(values && values.end1);
    const e2 = upper(values && values.end2);
    if (!isExtension && e1 === "W" && e2 === "W") return [];
    if (isExtension && e1 === "W" && e2 === "W") return [];
    const rawThread = (values && values.thread === "__OTHER__") ? clean(values.threadOther) : clean(values && values.thread);
    const isRp = upper(rawThread) === "RP";
    if (!isRp) return [];
    if (!isExtension) {
      return ["Warning: Rp is female only and cannot be used on a male nipple. The old value \"Rp\" was kept—please choose G, R, or NPT."];
    }
    if (e1 === "M" || e2 === "M") {
      return ["Warning: Rp is female only and cannot be used on an extension nipple with a male end. The old value \"Rp\" was kept—please choose G, R, RXRc, or NPT."];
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
    if (!clean(values.kind)) missing.push("Kind");
    if (!resolveChoice(values.material, values.materialOther)) missing.push("Material");
    return missing;
  },

  /* Build crisp SVG nipple drawing that adapts to plain, hex, barrel, extension, reducing */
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
      if (raw === "CARBON STEEL") return "CS";
      if (raw === "STAINLESS STEEL") return "SS";
      if (raw === "CAST IRON") return "CI";
      return raw;
    };
    const normalizeType = function (choice, otherVal) {
      const raw = choice === "__OTHER__" ? upper(otherVal) : upper(choice);
      if (!raw || raw === "NONE" || raw === "PLAIN") return "";
      return raw;
    };
    const isThd = function (e) {
      return e === "M" || e === "F" || e === "THD";
    };
    const normalizeThread = function (choice, otherVal, isSocketFlag, isExtFlag, e1, e2) {
      const raw = choice === "__OTHER__" ? clean(otherVal) : clean(choice);
      if (!raw) return "";
      const u = raw.toUpperCase();
      if (u === "BSPP" || u === "G") return "G";
      if (u === "BSPT" || u.indexOf("CONICAL") !== -1 || u === "R" || u === "RC" || u === "RXRC" || u.replace(/\s+/g, "") === "RXRC") {
        if (isExtFlag) {
          const hasM = e1 === "M" || e2 === "M";
          const hasF = e1 === "F" || e2 === "F";
          if (hasM && hasF) return "RXRc";
          if (hasF) return "Rc";
          if (hasM) return "R";
          if (u === "RC") return "Rc";
          if (u === "RXRC" || u.replace(/\s+/g, "") === "RXRC") return "RXRc";
          return "R";
        }
        return isSocketFlag ? "Rc" : "R";
      }
      if (u === "RP") return "Rp";
      if (u === "NPT") return "NPT";
      return u;
    };
    const stripLeadingG = function (s) {
      return String(s || "").replace(/^G(?=\d|\.|")/i, "");
    };
    const formatInchSize = function (choice, otherVal) {
      if (choice === "__OTHER__") {
        const typed = String(otherVal || "").trim();
        if (!typed) return "";
        return /"$/.test(typed) ? typed : (typed + '"');
      }
      const picked = clean(choice);
      if (!picked) return "";
      const core = picked.replace(/"/g, "").toUpperCase();
      return core ? (core + '"') : "";
    };
    const formatClassOrSch = function (choice, otherVal) {
      const raw = choice === "__OTHER__" ? upper(otherVal) : upper(choice);
      if (!raw) return "";
      if (/^SCH/.test(raw) || /#/.test(raw) || /CLASS|LB/.test(raw)) return raw;
      if (/^(?:5|10|20|30|40|60|80|100|120|140|160)S?$/.test(raw) || /^(?:STD|XS|XXS)$/.test(raw)) {
        return "SCH" + raw;
      }
      return raw;
    };
    const parseInchValue = function (sizeStr) {
      if (!sizeStr) return NaN;
      const s = String(sizeStr).replace(/"/g, "").trim();
      const mixed = s.match(/^(\d+)[.\s-]+(\d+)\/(\d+)$/);
      if (mixed) return Number(mixed[1]) + (Number(mixed[2]) / Number(mixed[3]));
      const frac = s.match(/^(\d+)\/(\d+)$/);
      if (frac) return Number(frac[1]) / Number(frac[2]);
      const num = parseFloat(s);
      return isNaN(num) ? NaN : num;
    };

    const isSocket = upper(values.kind) === "SOCKET" || upper(values.kind) === "PIPE SOCKET";
    const material = normalizeMaterial(values.material, values.materialOther);
    const nippleType = normalizeType(values.type, values.typeOther);
    const isHex = !isSocket && nippleType === "HEX";
    const isExtension = !isSocket && nippleType === "EXTENSION";
    const isBarrelOrExt = !isSocket && (nippleType === "BARREL" || isExtension);
    const isReducing = nippleType === "REDUCING";

    const end1 = isHex ? "THD" : upper(values.end1);
    const size1 = formatInchSize(values.size1, values.size1Other);
    const end2 = isHex ? "THD" : upper(values.end2);
    const size2 = formatInchSize(values.size2, values.size2Other);
    const lengthRaw = upper(values.length).replace(/^L\s*=?\s*/, "").replace(/\s*MM$/, "").trim();
    const thread = normalizeThread(values.thread, values.threadOther, isSocket, isExtension, end1, end2);
    const classOrSch = formatClassOrSch(values.classOrSch, values.classOrSchOther);

    let leftSide = { end: end1, size: size1 };
    let rightSide = { end: end2, size: size2 };
    const v1 = parseInchValue(size1);
    const v2 = parseInchValue(size2);
    if (!isNaN(v1) && !isNaN(v2) && v2 > v1) {
      leftSide = { end: end2, size: size2 };
      rightSide = { end: end1, size: size1 };
    }

    const sizesDiffer = !isNaN(v1) && !isNaN(v2) && v1 !== v2;
    const drawReducing = isReducing || sizesDiffer;

    const hasMat = Boolean(material);
    const matPalette = (material && mod.materialColors && mod.materialColors[material]) ? mod.materialColors[material] : null;
    const useShine = Boolean(matPalette && matPalette.shine);
    const fillColor = matPalette ? matPalette.fill : (hasMat ? "#D5DCE3" : "#EEF2F6");
    const shadeColor = matPalette ? matPalette.shade : (hasMat ? "#BCC7D2" : "#E2E8F0");
    const midColor = useShine ? "#FFFFFF" : fillColor;
    const strokeColor = matPalette ? matPalette.stroke : (hasMat ? "#475569" : "#94A3B8");
    const detailColor = matPalette ? matPalette.detail : (hasMat ? "#64748B" : "#94A3B8");
    const dotColor = matPalette ? matPalette.dot : (hasMat ? "#D5DCE3" : "#EEF2F6");

    mod._svgUid = (mod._svgUid || 0) + 1;
    const uid = "nipple-g" + mod._svgUid + "-" + Math.random().toString(36).slice(2, 6);

    const topText = clean(shortNameText);
    const topLines = topText ? wrapLines(topText, 36) : [isSocket ? "NEW PIPE SOCKET" : "NEW PIPE NIPPLE"];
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
    const cy = 118 + topShift;

    const buildEndDetails = function (endCode, xMouth, dirInward, halfH) {
      const effectiveEnd = endCode || (isHex ? "THD" : "");
      if (effectiveEnd === "W") {
        const bx = xMouth + dirInward * 7;
        return (
          '<line x1="' + bx + '" y1="' + (cy - halfH + 1) + '" x2="' + bx + '" y2="' + (cy + halfH - 1) + '" stroke="' + detailColor + '" stroke-width="1.1" />' +
          '<line x1="' + xMouth + '" y1="' + (cy - halfH) + '" x2="' + bx + '" y2="' + (cy - halfH + 4) + '" stroke="' + strokeColor + '" stroke-width="1" />' +
          '<line x1="' + xMouth + '" y1="' + (cy + halfH) + '" x2="' + bx + '" y2="' + (cy + halfH - 4) + '" stroke="' + strokeColor + '" stroke-width="1" />'
        );
      }
      if (isThd(effectiveEnd)) {
        const lines = [];
        for (let t = 5; t <= 25; t += 5) {
          const rx = xMouth + dirInward * t;
          lines.push(
            '<line x1="' + rx + '" y1="' + (cy - halfH) + '" x2="' + rx + '" y2="' + (cy + halfH) + '" stroke="' + strokeColor + '" stroke-width="1.2"' + (effectiveEnd === "F" ? ' stroke-dasharray="3 2"' : '') + ' />'
          );
        }
        return lines.join("");
      }
      const dx = xMouth + dirInward * 14;
      return '<line x1="' + dx + '" y1="' + (cy - halfH) + '" x2="' + dx + '" y2="' + (cy + halfH) + '" stroke="' + strokeColor + '" stroke-width="1" stroke-dasharray="3 3" />';
    };

    const cylStops =
      '<stop offset="0%" stop-color="' + shadeColor + '" />' +
      '<stop offset="28%" stop-color="' + fillColor + '" />' +
      '<stop offset="48%" stop-color="' + midColor + '" />' +
      '<stop offset="72%" stop-color="' + fillColor + '" />' +
      '<stop offset="100%" stop-color="' + shadeColor + '" />';

    const hiW = useShine ? "3.2" : "2.2";
    const hiOp = useShine ? "0.72" : "0.45";

    let xLeft = 96;
    let xRight = 284;
    let rLeft = 24;
    let rRight = 24;
    let defsSvg = "";
    let bodySvg = "";
    let shadowRx = 86;

    if (drawReducing) {
      xLeft = 86;
      xRight = 294;
      rLeft = 32;
      rRight = 18;
      shadowRx = 94;
      const xStep1 = 160;
      const xStep2 = 216;
      const leftTop = cy - rLeft;
      const leftBot = cy + rLeft;
      const rightTop = cy - rRight;
      const rightBot = cy + rRight;
      const taperMidTop = ((leftTop + rightTop) / 2).toFixed(1);
      const taperMidBot = ((leftBot + rightBot) / 2).toFixed(1);

      defsSvg =
        '<defs>' +
          '<linearGradient id="' + uid + '-big" gradientUnits="userSpaceOnUse" x1="0" y1="' + leftTop + '" x2="0" y2="' + leftBot + '">' +
            cylStops +
          '</linearGradient>' +
          '<linearGradient id="' + uid + '-taper" gradientUnits="userSpaceOnUse" x1="0" y1="' + taperMidTop + '" x2="0" y2="' + taperMidBot + '">' +
            cylStops +
          '</linearGradient>' +
          '<linearGradient id="' + uid + '-small" gradientUnits="userSpaceOnUse" x1="0" y1="' + rightTop + '" x2="0" y2="' + rightBot + '">' +
            cylStops +
          '</linearGradient>' +
        '</defs>';

      const bodyPath =
        "M " + xLeft + " " + leftTop +
        " L " + xStep1 + " " + leftTop +
        " L " + xStep2 + " " + rightTop +
        " L " + xRight + " " + rightTop +
        " L " + xRight + " " + rightBot +
        " L " + xStep2 + " " + rightBot +
        " L " + xStep1 + " " + leftBot +
        " L " + xLeft + " " + leftBot + " Z";

      bodySvg =
        '<rect x="' + xLeft + '" y="' + leftTop + '" width="' + (xStep1 - xLeft) + '" height="' + (rLeft * 2) + '" fill="url(#' + uid + '-big)" />' +
        '<polygon points="' + xStep1 + ',' + leftTop + ' ' + xStep2 + ',' + rightTop + ' ' + xStep2 + ',' + rightBot + ' ' + xStep1 + ',' + leftBot + '" fill="url(#' + uid + '-taper)" />' +
        '<rect x="' + xStep2 + '" y="' + rightTop + '" width="' + (xRight - xStep2) + '" height="' + (rRight * 2) + '" fill="url(#' + uid + '-small)" />' +
        '<line x1="' + (xLeft + 4) + '" y1="' + (leftTop + 7) + '" x2="' + (xStep1 - 2) + '" y2="' + (leftTop + 7) + '" stroke="#FFFFFF" stroke-width="' + hiW + '" stroke-linecap="round" opacity="' + hiOp + '" />' +
        '<line x1="' + (xStep1 + 2) + '" y1="' + (leftTop + 7) + '" x2="' + (xStep2 - 2) + '" y2="' + (rightTop + 5) + '" stroke="#FFFFFF" stroke-width="' + hiW + '" stroke-linecap="round" opacity="' + hiOp + '" />' +
        '<line x1="' + (xStep2 + 2) + '" y1="' + (rightTop + 5) + '" x2="' + (xRight - 4) + '" y2="' + (rightTop + 5) + '" stroke="#FFFFFF" stroke-width="' + hiW + '" stroke-linecap="round" opacity="' + hiOp + '" />' +
        '<path d="' + bodyPath + '" fill="none" stroke="' + strokeColor + '" stroke-width="1.2" stroke-linejoin="round" />' +
        '<line x1="' + xStep1 + '" y1="' + leftTop + '" x2="' + xStep1 + '" y2="' + leftBot + '" stroke="' + detailColor + '" stroke-width="0.9" stroke-dasharray="3 3" />' +
        '<line x1="' + xStep2 + '" y1="' + rightTop + '" x2="' + xStep2 + '" y2="' + rightBot + '" stroke="' + detailColor + '" stroke-width="0.9" stroke-dasharray="3 3" />';
    } else if (isHex) {
      xLeft = 96;
      xRight = 284;
      rLeft = 24;
      rRight = 24;
      shadowRx = 86;
      const hexW = 40;
      const hexX = 190 - hexW / 2;
      const hexHalfH = 38;
      const pipeTop = cy - rLeft;
      const pipeBot = cy + rLeft;
      const hexTop = cy - hexHalfH;
      const hexBot = cy + hexHalfH;

      defsSvg =
        '<defs>' +
          '<linearGradient id="' + uid + '-pipe" gradientUnits="userSpaceOnUse" x1="0" y1="' + pipeTop + '" x2="0" y2="' + pipeBot + '">' +
            cylStops +
          '</linearGradient>' +
          '<linearGradient id="' + uid + '-hex" gradientUnits="userSpaceOnUse" x1="0" y1="' + hexTop + '" x2="0" y2="' + hexBot + '">' +
            cylStops +
          '</linearGradient>' +
        '</defs>';

      bodySvg =
        '<rect x="' + xLeft + '" y="' + pipeTop + '" width="' + (xRight - xLeft) + '" height="' + (rLeft * 2) + '" fill="url(#' + uid + '-pipe)" />' +
        '<line x1="' + (xLeft + 4) + '" y1="' + (pipeTop + 6) + '" x2="' + (xRight - 4) + '" y2="' + (pipeTop + 6) + '" stroke="#FFFFFF" stroke-width="' + hiW + '" stroke-linecap="round" opacity="' + hiOp + '" />' +
        '<rect x="' + xLeft + '" y="' + pipeTop + '" width="' + (xRight - xLeft) + '" height="' + (rLeft * 2) + '" fill="none" stroke="' + strokeColor + '" stroke-width="1.2" />' +
        '<rect x="' + hexX + '" y="' + hexTop + '" width="' + hexW + '" height="' + (hexHalfH * 2) + '" rx="3" fill="url(#' + uid + '-hex)" />' +
        '<line x1="' + (hexX + 4) + '" y1="' + (hexTop + 7) + '" x2="' + (hexX + hexW - 4) + '" y2="' + (hexTop + 7) + '" stroke="#FFFFFF" stroke-width="' + hiW + '" stroke-linecap="round" opacity="' + hiOp + '" />' +
        '<rect x="' + hexX + '" y="' + hexTop + '" width="' + hexW + '" height="' + (hexHalfH * 2) + '" rx="3" fill="none" stroke="' + strokeColor + '" stroke-width="1.2" />' +
        '<line x1="' + hexX + '" y1="' + (cy - 18) + '" x2="' + (hexX + hexW) + '" y2="' + (cy - 18) + '" stroke="' + strokeColor + '" stroke-width="1" />' +
        '<line x1="' + hexX + '" y1="' + (cy + 18) + '" x2="' + (hexX + hexW) + '" y2="' + (cy + 18) + '" stroke="' + strokeColor + '" stroke-width="1" />';
    } else {
      xLeft = isBarrelOrExt ? 58 : 102;
      xRight = isBarrelOrExt ? 322 : 278;
      rLeft = 24;
      rRight = 24;
      shadowRx = isBarrelOrExt ? 116 : 82;
      const pipeTop = cy - rLeft;
      const pipeBot = cy + rLeft;

      defsSvg =
        '<defs>' +
          '<linearGradient id="' + uid + '-pipe" gradientUnits="userSpaceOnUse" x1="0" y1="' + pipeTop + '" x2="0" y2="' + pipeBot + '">' +
            cylStops +
          '</linearGradient>' +
        '</defs>';

      bodySvg =
        '<rect x="' + xLeft + '" y="' + pipeTop + '" width="' + (xRight - xLeft) + '" height="' + (rLeft * 2) + '" fill="url(#' + uid + '-pipe)" />' +
        '<line x1="' + (xLeft + 4) + '" y1="' + (pipeTop + 6) + '" x2="' + (xRight - 4) + '" y2="' + (pipeTop + 6) + '" stroke="#FFFFFF" stroke-width="' + hiW + '" stroke-linecap="round" opacity="' + hiOp + '" />' +
        '<rect x="' + xLeft + '" y="' + pipeTop + '" width="' + (xRight - xLeft) + '" height="' + (rLeft * 2) + '" fill="none" stroke="' + strokeColor + '" stroke-width="1.2" />';
    }

    const leftEndDetails = buildEndDetails(leftSide.end, xLeft, 1, rLeft);
    const rightEndDetails = buildEndDetails(rightSide.end, xRight, -1, rRight);
    const centerLineSvg =
      '<line x1="' + (xLeft - 8) + '" y1="' + cy + '" x2="' + (xRight + 8) + '" y2="' + cy + '" stroke="' + detailColor + '" stroke-width="1" stroke-dasharray="5 3" />';

    const formatEndLabel = function (side) {
      if (isHex) return side.size ? ((thread === "G" ? "G" : "") + (thread === "G" ? stripLeadingG(side.size) : side.size)) : "?";
      if (isExtension) {
        const eTxt = side.end || "?";
        return eTxt + (side.size ? (" " + side.size) : "");
      }
      if (side.end === "W") return "W" + (side.size ? (" " + side.size) : "");
      if (thread === "G") {
        return side.size ? ("G" + stripLeadingG(side.size)) : "G";
      }
      return side.size || "?";
    };

    const leftLabel = formatEndLabel(leftSide);
    const rightLabel = formatEndLabel(rightSide);
    const leftTopY = cy - rLeft - 12;
    const rightTopY = cy - rRight - 12;

    const endLabelsSvg =
      '<text x="' + (xLeft + 20) + '" y="' + leftTopY + '" text-anchor="middle" font-size="11.5" font-weight="700" fill="' + ((leftSide.end || leftSide.size) ? optColor : missingColor) + '">' +
        esc(leftLabel) +
      '</text>' +
      '<text x="' + (xRight - 20) + '" y="' + rightTopY + '" text-anchor="middle" font-size="11.5" font-weight="700" fill="' + ((rightSide.end || rightSide.size) ? optColor : missingColor) + '">' +
        esc(rightLabel) +
      '</text>';

    const maxR = Math.max(rLeft, rRight, isHex ? 38 : 24);
    const shadowSvg =
      '<ellipse cx="190" cy="' + (cy + maxR + 8) + '" rx="' + shadowRx + '" ry="4" fill="#0F172A" opacity="0.12" />';

    let lengthDimSvg = "";
    let infoStartY = cy + maxR + 34;

    if (isBarrelOrExt) {
      const dimY = cy + maxR + 18;
      const lenLabel = lengthRaw ? ("L = " + lengthRaw + " mm") : "L = ? mm";
      const lenCol = lengthRaw ? optColor : missingColor;
      lengthDimSvg =
        '<line x1="' + xLeft + '" y1="' + (cy + maxR + 4) + '" x2="' + xLeft + '" y2="' + (dimY + 5) + '" stroke="#94A3B8" stroke-width="1" stroke-dasharray="2 2" />' +
        '<line x1="' + xRight + '" y1="' + (cy + maxR + 4) + '" x2="' + xRight + '" y2="' + (dimY + 5) + '" stroke="#94A3B8" stroke-width="1" stroke-dasharray="2 2" />' +
        '<line x1="' + (xLeft + 3) + '" y1="' + dimY + '" x2="' + (xRight - 3) + '" y2="' + dimY + '" stroke="' + lenCol + '" stroke-width="1" />' +
        '<polygon points="' + xLeft + ',' + dimY + ' ' + (xLeft + 6) + ',' + (dimY - 3) + ' ' + (xLeft + 6) + ',' + (dimY + 3) + '" fill="' + lenCol + '" />' +
        '<polygon points="' + xRight + ',' + dimY + ' ' + (xRight - 6) + ',' + (dimY - 3) + ' ' + (xRight - 6) + ',' + (dimY + 3) + '" fill="' + lenCol + '" />' +
        '<text x="190" y="' + (dimY + 16) + '" text-anchor="middle" font-size="11.5" font-weight="700" fill="' + lenCol + '">' + esc(lenLabel) + '</text>';
      infoStartY = dimY + 38;
    }

    const matLabel = material ? ("Material: " + material) : "Material: ?";
    const matCol = material ? reqColor : missingColor;
    const typeDisplay = nippleType || "PLAIN";
    const bothWeldable = !isHex && end1 === "W" && end2 === "W";

    const isSchValDraw = function (val) {
      const r = upper(val);
      return /^SCH/.test(r) || /^(?:5|10|20|30|40|60|80|100|120|140|160)S?$/.test(r) || /^(?:STD|XS|XXS)$/.test(r);
    };
    const hasWeldDraw = !isHex && (end1 === "W" || end2 === "W");
    const useSchDraw = (!isSocket && nippleType === "BARREL") || (!isHex && hasWeldDraw);
    const specs = ["Type: " + typeDisplay];
    if (!bothWeldable) specs.push("Thread: " + (thread || "?"));
    if (useSchDraw) {
      specs.push("Schedule: " + ((classOrSch && isSchValDraw(classOrSch)) ? classOrSch : "?"));
    } else if (classOrSch && !isSchValDraw(classOrSch)) {
      specs.push("Class: " + classOrSch);
    }
    const specLines = wrapLines(specs.join("  |  "), 46);

    const infoSvg =
      '<circle cx="132" cy="' + (infoStartY - 4) + '" r="5" fill="' + dotColor + '" stroke="' + strokeColor + '" stroke-width="1" />' +
      '<text x="142" y="' + infoStartY + '" text-anchor="start" font-size="12" font-weight="700" fill="' + matCol + '">' + esc(matLabel) + '</text>' +
      specLines.map(function (line, i) {
        const y = infoStartY + 18 + i * 16;
        return '<text x="190" y="' + y + '" text-anchor="middle" font-size="11.5" font-weight="700" fill="' + optColor + '">' + esc(line) + '</text>';
      }).join("");

    const totalHeight = infoStartY + 18 + specLines.length * 16 + 12;

    if (isSocket) {
      const buildSocketEndHidden = function (endCode, xMouth, dirInward, rOuter, rBore) {
        const pocketDepth = 30;
        const xStop = xMouth + dirInward * pocketDepth;
        const wallThick = Math.max(8, rOuter - rBore);
        const boreTop = cy - rBore;
        const boreBot = cy + rBore;
        if (endCode === "W") {
          const recessR = Math.min(rOuter - 6, rBore + Math.max(4, wallThick * 0.32));
          const rTop = cy - recessR;
          const rBot = cy + recessR;
          return (
            '<line x1="' + xMouth + '" y1="' + rTop + '" x2="' + xStop + '" y2="' + rTop + '" stroke="' + strokeColor + '" stroke-width="1.2" stroke-dasharray="4 3" />' +
            '<line x1="' + xMouth + '" y1="' + rBot + '" x2="' + xStop + '" y2="' + rBot + '" stroke="' + strokeColor + '" stroke-width="1.2" stroke-dasharray="4 3" />' +
            '<line x1="' + xStop + '" y1="' + rTop + '" x2="' + xStop + '" y2="' + boreTop + '" stroke="' + strokeColor + '" stroke-width="1.1" stroke-dasharray="3 2" />' +
            '<line x1="' + xStop + '" y1="' + rBot + '" x2="' + xStop + '" y2="' + boreBot + '" stroke="' + strokeColor + '" stroke-width="1.1" stroke-dasharray="3 2" />' +
            '<line x1="' + xMouth + '" y1="' + (cy - rOuter + 1.5) + '" x2="' + xMouth + '" y2="' + (cy + rOuter - 1.5) + '" stroke="' + detailColor + '" stroke-width="1" opacity="0.55" />'
          );
        }
        if (isThd(endCode)) {
          const thdTop = boreTop - 3.5;
          const thdBot = boreBot + 3.5;
          const lines = [
            '<line x1="' + xMouth + '" y1="' + thdTop + '" x2="' + xStop + '" y2="' + thdTop + '" stroke="' + strokeColor + '" stroke-width="1" stroke-dasharray="3 3" />',
            '<line x1="' + xMouth + '" y1="' + thdBot + '" x2="' + xStop + '" y2="' + thdBot + '" stroke="' + strokeColor + '" stroke-width="1" stroke-dasharray="3 3" />'
          ];
          for (let t = 5; t <= pocketDepth - 2; t += 5) {
            const rx = xMouth + dirInward * t;
            lines.push(
              '<line x1="' + rx + '" y1="' + thdTop + '" x2="' + rx + '" y2="' + boreTop + '" stroke="' + strokeColor + '" stroke-width="1.1" stroke-dasharray="2.5 2" />' +
              '<line x1="' + rx + '" y1="' + boreBot + '" x2="' + rx + '" y2="' + thdBot + '" stroke="' + strokeColor + '" stroke-width="1.1" stroke-dasharray="2.5 2" />'
            );
          }
          return lines.join("");
        }
        return '<line x1="' + (xMouth + dirInward * 18) + '" y1="' + boreTop + '" x2="' + (xMouth + dirInward * 18) + '" y2="' + boreBot + '" stroke="' + strokeColor + '" stroke-width="1" stroke-dasharray="3 3" />';
      };

      let sLeft = 114;
      let sRight = 266;
      let srLeft = 34;
      let srRight = 34;
      let sbLeft = 18;
      let sbRight = 18;
      let sDefs = "";
      let sBody = "";
      let sHidden = "";
      let sShadowRx = 78;

      if (drawReducing) {
        sLeft = 104;
        sRight = 276;
        srLeft = 40;
        srRight = 26;
        sbLeft = 22;
        sbRight = 12;
        sShadowRx = 86;
        const xs1 = 166;
        const xs2 = 214;
        const lTop = cy - srLeft;
        const lBot = cy + srLeft;
        const rTop = cy - srRight;
        const rBot = cy + srRight;
        const mTop = ((lTop + rTop) / 2).toFixed(1);
        const mBot = ((lBot + rBot) / 2).toFixed(1);

        sDefs =
          '<defs>' +
            '<linearGradient id="' + uid + '-sk-big" gradientUnits="userSpaceOnUse" x1="0" y1="' + lTop + '" x2="0" y2="' + lBot + '">' + cylStops + '</linearGradient>' +
            '<linearGradient id="' + uid + '-sk-mid" gradientUnits="userSpaceOnUse" x1="0" y1="' + mTop + '" x2="0" y2="' + mBot + '">' + cylStops + '</linearGradient>' +
            '<linearGradient id="' + uid + '-sk-sm" gradientUnits="userSpaceOnUse" x1="0" y1="' + rTop + '" x2="0" y2="' + rBot + '">' + cylStops + '</linearGradient>' +
          '</defs>';

        const sPath =
          "M " + (sLeft + 3) + " " + lTop +
          " L " + xs1 + " " + lTop +
          " L " + xs2 + " " + rTop +
          " L " + (sRight - 3) + " " + rTop +
          " L " + sRight + " " + (rTop + 3) +
          " L " + sRight + " " + (rBot - 3) +
          " L " + (sRight - 3) + " " + rBot +
          " L " + xs2 + " " + rBot +
          " L " + xs1 + " " + lBot +
          " L " + (sLeft + 3) + " " + lBot +
          " L " + sLeft + " " + (lBot - 3) +
          " L " + sLeft + " " + (lTop + 3) + " Z";

        sBody =
          '<rect x="' + sLeft + '" y="' + lTop + '" width="' + (xs1 - sLeft) + '" height="' + (srLeft * 2) + '" rx="2" fill="url(#' + uid + '-sk-big)" />' +
          '<polygon points="' + xs1 + ',' + lTop + ' ' + xs2 + ',' + rTop + ' ' + xs2 + ',' + rBot + ' ' + xs1 + ',' + lBot + '" fill="url(#' + uid + '-sk-mid)" />' +
          '<rect x="' + xs2 + '" y="' + rTop + '" width="' + (sRight - xs2) + '" height="' + (srRight * 2) + '" rx="2" fill="url(#' + uid + '-sk-sm)" />' +
          '<line x1="' + (sLeft + 6) + '" y1="' + (lTop + 8) + '" x2="' + (xs1 - 2) + '" y2="' + (lTop + 8) + '" stroke="#FFFFFF" stroke-width="' + hiW + '" stroke-linecap="round" opacity="' + hiOp + '" />' +
          '<line x1="' + (xs1 + 2) + '" y1="' + (lTop + 8) + '" x2="' + (xs2 - 2) + '" y2="' + (rTop + 6) + '" stroke="#FFFFFF" stroke-width="' + hiW + '" stroke-linecap="round" opacity="' + hiOp + '" />' +
          '<line x1="' + (xs2 + 2) + '" y1="' + (rTop + 6) + '" x2="' + (sRight - 6) + '" y2="' + (rTop + 6) + '" stroke="#FFFFFF" stroke-width="' + hiW + '" stroke-linecap="round" opacity="' + hiOp + '" />' +
          '<path d="' + sPath + '" fill="none" stroke="' + strokeColor + '" stroke-width="1.35" stroke-linejoin="round" />';

        sHidden =
          '<path d="M ' + sLeft + ' ' + (cy - sbLeft) + ' L ' + xs1 + ' ' + (cy - sbLeft) + ' L ' + xs2 + ' ' + (cy - sbRight) + ' L ' + sRight + ' ' + (cy - sbRight) + '" fill="none" stroke="' + detailColor + '" stroke-width="1.15" stroke-dasharray="5 3" />' +
          '<path d="M ' + sLeft + ' ' + (cy + sbLeft) + ' L ' + xs1 + ' ' + (cy + sbLeft) + ' L ' + xs2 + ' ' + (cy + sbRight) + ' L ' + sRight + ' ' + (cy + sbRight) + '" fill="none" stroke="' + detailColor + '" stroke-width="1.15" stroke-dasharray="5 3" />' +
          buildSocketEndHidden(leftSide.end, sLeft, 1, srLeft, sbLeft) +
          buildSocketEndHidden(rightSide.end, sRight, -1, srRight, sbRight);
      } else {
        const sTop = cy - srLeft;
        const sBot = cy + srLeft;
        sDefs =
          '<defs>' +
            '<linearGradient id="' + uid + '-sk-body" gradientUnits="userSpaceOnUse" x1="0" y1="' + sTop + '" x2="0" y2="' + sBot + '">' + cylStops + '</linearGradient>' +
          '</defs>';

        const sPath =
          "M " + (sLeft + 3) + " " + sTop +
          " L " + (sRight - 3) + " " + sTop +
          " L " + sRight + " " + (sTop + 3) +
          " L " + sRight + " " + (sBot - 3) +
          " L " + (sRight - 3) + " " + sBot +
          " L " + (sLeft + 3) + " " + sBot +
          " L " + sLeft + " " + (sBot - 3) +
          " L " + sLeft + " " + (sTop + 3) + " Z";

        sBody =
          '<rect x="' + sLeft + '" y="' + sTop + '" width="' + (sRight - sLeft) + '" height="' + (srLeft * 2) + '" rx="3" fill="url(#' + uid + '-sk-body)" />' +
          '<line x1="' + (sLeft + 6) + '" y1="' + (sTop + 8) + '" x2="' + (sRight - 6) + '" y2="' + (sTop + 8) + '" stroke="#FFFFFF" stroke-width="' + hiW + '" stroke-linecap="round" opacity="' + hiOp + '" />' +
          '<path d="' + sPath + '" fill="none" stroke="' + strokeColor + '" stroke-width="1.35" stroke-linejoin="round" />';

        sHidden =
          '<line x1="' + sLeft + '" y1="' + (cy - sbLeft) + '" x2="' + sRight + '" y2="' + (cy - sbLeft) + '" stroke="' + detailColor + '" stroke-width="1.15" stroke-dasharray="5 3" />' +
          '<line x1="' + sLeft + '" y1="' + (cy + sbLeft) + '" x2="' + sRight + '" y2="' + (cy + sbLeft) + '" stroke="' + detailColor + '" stroke-width="1.15" stroke-dasharray="5 3" />' +
          buildSocketEndHidden(leftSide.end, sLeft, 1, srLeft, sbLeft) +
          buildSocketEndHidden(rightSide.end, sRight, -1, srRight, sbRight);
      }

      const sCenterLine =
        '<line x1="' + (sLeft - 10) + '" y1="' + cy + '" x2="' + (sRight + 10) + '" y2="' + cy + '" stroke="' + detailColor + '" stroke-width="1" stroke-dasharray="5 3" />';

      const sLeftLabel = formatEndLabel(leftSide);
      const sRightLabel = formatEndLabel(rightSide);
      const sEndLabels =
        '<text x="' + (sLeft + 22) + '" y="' + (cy - srLeft - 12) + '" text-anchor="middle" font-size="11.5" font-weight="700" fill="' + ((leftSide.end || leftSide.size) ? optColor : missingColor) + '">' +
          esc(sLeftLabel) +
        '</text>' +
        '<text x="' + (sRight - 22) + '" y="' + (cy - srRight - 12) + '" text-anchor="middle" font-size="11.5" font-weight="700" fill="' + ((rightSide.end || rightSide.size) ? optColor : missingColor) + '">' +
          esc(sRightLabel) +
        '</text>';

      const sMaxR = Math.max(srLeft, srRight);
      const sShadow =
        '<ellipse cx="190" cy="' + (cy + sMaxR + 9) + '" rx="' + sShadowRx + '" ry="4" fill="#0F172A" opacity="0.12" />';

      const sInfoY = cy + sMaxR + 34;
      const sMatLabel = material ? ("Material: " + material) : "Material: ?";
      const sMatCol = material ? reqColor : missingColor;
      const sBothWeld = end1 === "W" && end2 === "W";
      const sHasWeld = end1 === "W" || end2 === "W";
      const sSpecs = ["Type: " + (nippleType || "PLAIN")];
      if (!sBothWeld) sSpecs.push("Thread: " + (thread || "?"));
      if (sHasWeld) {
        sSpecs.push("Schedule: " + ((classOrSch && isSchValDraw(classOrSch)) ? classOrSch : "?"));
      } else if (classOrSch && !isSchValDraw(classOrSch)) {
        sSpecs.push("Class: " + classOrSch);
      }
      const sSpecLines = wrapLines(sSpecs.join("  |  "), 46);

      const sInfoSvg =
        '<circle cx="132" cy="' + (sInfoY - 4) + '" r="5" fill="' + dotColor + '" stroke="' + strokeColor + '" stroke-width="1" />' +
        '<text x="142" y="' + sInfoY + '" text-anchor="start" font-size="12" font-weight="700" fill="' + sMatCol + '">' + esc(sMatLabel) + '</text>' +
        sSpecLines.map(function (line, i) {
          const y = sInfoY + 18 + i * 16;
          return '<text x="190" y="' + y + '" text-anchor="middle" font-size="11.5" font-weight="700" fill="' + optColor + '">' + esc(line) + '</text>';
        }).join("");

      const sTotalHeight = sInfoY + 18 + sSpecLines.length * 16 + 12;

      return (
        '<svg viewBox="0 0 380 ' + sTotalHeight + '" shape-rendering="geometricPrecision" role="img" aria-label="Pipe socket technical drawing">' +
          sDefs +
          '<rect x="0" y="0" width="380" height="' + sTotalHeight + '" fill="#FFFFFF" />' +
          topSvg +
          sShadow +
          '<g class="bolt-shape-animate">' +
            sBody +
            sHidden +
            sCenterLine +
          '</g>' +
          sEndLabels +
          sInfoSvg +
        '</svg>'
      );
    }

    return (
      '<svg viewBox="0 0 380 ' + totalHeight + '" shape-rendering="geometricPrecision" role="img" aria-label="Pipe nipple technical drawing">' +
        defsSvg +
        '<rect x="0" y="0" width="380" height="' + totalHeight + '" fill="#FFFFFF" />' +
        topSvg +
        shadowSvg +
        '<g class="bolt-shape-animate">' +
          bodySvg +
          centerLineSvg +
          leftEndDetails +
          rightEndDetails +
        '</g>' +
        endLabelsSvg +
        lengthDimSvg +
        infoSvg +
      '</svg>'
    );
  },

  /* Draw the Pipe nipple screen */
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
        '<button type="button" class="back-btn" id="nipple-back-btn" aria-label="Back to Rules">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
            '<path d="M15 18l-6-6 6-6"></path>' +
          '</svg>' +
        '</button>' +
        '<h1 id="nipple-screen-title" class="item-screen-title">' + mod.name + '</h1>' +
      '</div>' +

      '<section class="card name-card card-stagger" style="--card-index: 1;">' +
        '<div class="name-card-top">' +
          '<h2 class="name-card-title">SAP Short Text</h2>' +
          '<div class="name-actions">' +
            '<button type="button" class="btn-secondary" id="nipple-rebuild-btn">Rebuild</button>' +
            '<button type="button" class="btn-primary" id="nipple-copy-btn">Copy</button>' +
          '</div>' +
        '</div>' +

        '<textarea id="nipple-name-box" class="name-textarea" rows="2" aria-label="SAP Short Text" autocapitalize="characters" spellcheck="false" placeholder="PICK FIELDS BELOW TO BUILD NAME..."></textarea>' +

        '<div class="name-meta-row">' +
          '<span id="nipple-char-counter" class="char-counter">0 / 40</span>' +
          '<p id="nipple-missing-note" class="missing-note"></p>' +
        '</div>' +
      '</section>' +

      '<section class="card name-card card-stagger" style="--card-index: 2;">' +
        '<div class="name-card-top">' +
          '<h2 class="name-card-title">Long text</h2>' +
          '<div class="name-actions">' +
            '<button type="button" class="btn-secondary" id="nipple-long-rebuild-btn">Rebuild</button>' +
            '<button type="button" class="btn-primary" id="nipple-long-copy-btn">Copy</button>' +
          '</div>' +
        '</div>' +

        '<textarea id="nipple-long-box" class="name-textarea long-textarea" rows="3" aria-label="Long text" placeholder="Pick fields below to build long text..."></textarea>' +
      '</section>' +

      '<section class="card name-card card-stagger" style="--card-index: 3;">' +
        '<div class="name-card-top">' +
          '<h2 class="name-card-title">Drawing &amp; 3D View</h2>' +
        '</div>' +
        '<div style="display: flex; gap: 1rem; flex-wrap: wrap;">' +
          '<div style="flex: 1; min-width: 260px;">' +
            '<div style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.35rem;">2D Drawing</div>' +
            '<div id="nipple-drawing-frame" class="drawing-frame"></div>' +
          '</div>' +
          '<div style="flex: 1; min-width: 260px; display: flex; flex-direction: column;">' +
            '<div style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.35rem;">3D Interactive View (Rotate &amp; Zoom)</div>' +
            '<div style="position: relative; flex: 1; min-height: 240px; background: #0b1311; border-radius: 8px; overflow: hidden; border: 1px solid var(--card-border);">' +
              '<div id="nipple-3d-canvas-container" style="width: 100%; height: 100%; min-height: 240px;"></div>' +
              '<div id="nipple-3d-error" style="position: absolute; inset: 0; padding: 1rem; color: #f87171; font-size: 0.85rem; background: rgba(15,23,42,0.95); display: none; z-index: 10; overflow: auto;"></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>' +

      '<section class="card add-export-card card-stagger" style="--card-index: 4;">' +
        '<button type="button" class="btn-primary add-export-btn" id="nipple-add-export-btn">Add to export list</button>' +
        '<p id="nipple-export-feedback" class="add-export-feedback is-hidden" role="status" aria-live="polite"></p>' +
      '</section>' +

      '<section class="card card-stagger" style="--card-index: 5;">' +
        '<div class="fields-grid">' +
          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="nipple-kind">Kind</label>' +
              '<span class="field-tag is-required">Required</span>' +
            '</div>' +
            '<select id="nipple-kind" class="field-control">' +
              makeOptionsHtml(mod.lists.kind, "Select kind", false) +
            '</select>' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="nipple-material">Material</label>' +
              '<span class="field-tag is-required">Required</span>' +
            '</div>' +
            '<select id="nipple-material" class="field-control">' +
              makeOptionsHtml(mod.lists.material, "Select material", true) +
            '</select>' +
            '<input id="nipple-material-other" type="text" class="field-control" style="display: none;" placeholder="Type material code" />' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="nipple-type">Type</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<select id="nipple-type" class="field-control">' +
              makeOptionsHtml(mod.lists.type, "None (plain nipple)", true) +
            '</select>' +
            '<input id="nipple-type-other" type="text" class="field-control" style="display: none;" placeholder="Type nipple type" />' +
          '</div>' +

          '<div class="field-group" id="nipple-end1-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="nipple-end1">End 1</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<select id="nipple-end1" class="field-control">' +
              makeOptionsHtml(mod.lists.endType, "Select end type", false) +
            '</select>' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="nipple-size1">Size 1 (inch)</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<select id="nipple-size1" class="field-control">' +
              makeOptionsHtml(mod.lists.inchSize, "Select size", true) +
            '</select>' +
            '<input id="nipple-size1-other" type="text" class="field-control" style="display: none;" placeholder="Type size, e.g. 2.1/4" />' +
          '</div>' +

          '<div class="field-group" id="nipple-end2-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="nipple-end2">End 2</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<select id="nipple-end2" class="field-control">' +
              makeOptionsHtml(mod.lists.endType, "Select end type", false) +
            '</select>' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="nipple-size2">Size 2 (inch)</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<select id="nipple-size2" class="field-control">' +
              makeOptionsHtml(mod.lists.inchSize, "Select size", true) +
            '</select>' +
            '<input id="nipple-size2-other" type="text" class="field-control" style="display: none;" placeholder="Type size, e.g. 1/2" />' +
          '</div>' +

          '<div class="field-group" id="nipple-length-group" style="display: none;">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="nipple-length">Length (mm)</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<input id="nipple-length" type="number" inputmode="decimal" min="0" step="any" class="field-control" placeholder="e.g. 120" />' +
          '</div>' +

          '<div class="field-group" id="nipple-thread-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="nipple-thread">Thread</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<select id="nipple-thread" class="field-control">' +
              makeOptionsHtml(mod.lists.thread, "Select thread", true) +
            '</select>' +
            '<input id="nipple-thread-other" type="text" class="field-control" style="display: none;" placeholder="Type thread, e.g. G, R, Rc, Rp, NPT" />' +
            '<div id="nipple-rp-warning" role="alert" style="display: none; margin-top: 0.35rem; padding: 0.45rem 0.6rem; border-radius: 6px; border: 1px solid #f59e0b; background: #fffbeb; color: #92400e; font-size: 0.78rem; line-height: 1.35;"></div>' +
          '</div>' +

          '<div class="field-group" id="nipple-class-sch-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" id="nipple-class-sch-label" for="nipple-class-sch">Class (optional)</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<select id="nipple-class-sch" class="field-control">' +
              makeOptionsHtml(mod.lists.classOnly, "None (optional)", true) +
            '</select>' +
            '<input id="nipple-class-sch-other" type="text" class="field-control" style="display: none;" placeholder="e.g. 3000#" />' +
          '</div>' +
        '</div>' +
      '</section>';

    const backBtn = document.getElementById("nipple-back-btn");
    const nameBox = document.getElementById("nipple-name-box");
    const charCounter = document.getElementById("nipple-char-counter");
    const missingNote = document.getElementById("nipple-missing-note");
    const rebuildBtn = document.getElementById("nipple-rebuild-btn");
    const copyBtn = document.getElementById("nipple-copy-btn");
    const longBox = document.getElementById("nipple-long-box");
    const longRebuildBtn = document.getElementById("nipple-long-rebuild-btn");
    const longCopyBtn = document.getElementById("nipple-long-copy-btn");
    const drawingFrame = document.getElementById("nipple-drawing-frame");
    const addExportBtn = document.getElementById("nipple-add-export-btn");
    const exportFeedback = document.getElementById("nipple-export-feedback");

    const end1Group = document.getElementById("nipple-end1-group");
    const end2Group = document.getElementById("nipple-end2-group");
    const lengthGroup = document.getElementById("nipple-length-group");
    const threadGroup = document.getElementById("nipple-thread-group");
    const rpWarning = document.getElementById("nipple-rp-warning");

    const screenTitle = document.getElementById("nipple-screen-title");
    const canvasBox = document.getElementById("nipple-3d-canvas-container");

    const inputs = {
      kind: document.getElementById("nipple-kind"),
      material: document.getElementById("nipple-material"),
      materialOther: document.getElementById("nipple-material-other"),
      type: document.getElementById("nipple-type"),
      typeOther: document.getElementById("nipple-type-other"),
      end1: document.getElementById("nipple-end1"),
      size1: document.getElementById("nipple-size1"),
      size1Other: document.getElementById("nipple-size1-other"),
      end2: document.getElementById("nipple-end2"),
      size2: document.getElementById("nipple-size2"),
      size2Other: document.getElementById("nipple-size2-other"),
      length: document.getElementById("nipple-length"),
      thread: document.getElementById("nipple-thread"),
      threadOther: document.getElementById("nipple-thread-other"),
      classOrSch: document.getElementById("nipple-class-sch"),
      classOrSchOther: document.getElementById("nipple-class-sch-other")
    };

    let currentTypeMode = "NIPPLE";
    let currentEndMode = "PLAIN";
    let currentClassMode = "CLASS";
    const classSchLabel = document.getElementById("nipple-class-sch-label");

    function isSocketMode() {
      const k = String(inputs.kind.value || "").trim().toUpperCase();
      return k === "SOCKET" || k === "PIPE SOCKET";
    }

    function syncTypeOptionsForKind() {
      const socket = isSocketMode();
      const targetMode = socket ? "SOCKET" : "NIPPLE";
      if (targetMode !== currentTypeMode) {
        currentTypeMode = targetMode;
        inputs.type.innerHTML = socket
          ? makeOptionsHtml(mod.lists.socketType, "None (plain pipe socket)", true)
          : makeOptionsHtml(mod.lists.type, "None (plain nipple)", true);
        inputs.typeOther.placeholder = socket ? "Type pipe socket type" : "Type nipple type";
      }
    }

    function syncEndOptionsForType(isExt) {
      const targetEndMode = isExt ? "EXT" : "PLAIN";
      if (targetEndMode !== currentEndMode) {
        currentEndMode = targetEndMode;
        const prev1 = inputs.end1.value;
        const prev2 = inputs.end2.value;
        const optsList = isExt ? mod.lists.endTypeExt : mod.lists.endType;
        const optsHtml = makeOptionsHtml(optsList, "Select end type", false);
        inputs.end1.innerHTML = optsHtml;
        inputs.end2.innerHTML = optsHtml;
        const validCodes = optsList.map(function (o) { return o.code; });
        inputs.end1.value = validCodes.indexOf(prev1) !== -1 ? prev1 : "";
        inputs.end2.value = validCodes.indexOf(prev2) !== -1 ? prev2 : "";
      }
    }

    function syncClassSchOptions(useSch) {
      const targetClassMode = useSch ? "SCH" : "CLASS";
      if (targetClassMode !== currentClassMode) {
        currentClassMode = targetClassMode;
        const prev = inputs.classOrSch.value;
        const optsList = useSch ? mod.lists.scheduleOnly : mod.lists.classOnly;
        inputs.classOrSch.innerHTML = makeOptionsHtml(
          optsList,
          useSch ? "Select schedule" : "None (optional)",
          true
        );
        if (classSchLabel) {
          classSchLabel.textContent = useSch ? "Schedule" : "Class (optional)";
        }
        inputs.classOrSchOther.placeholder = useSch ? "e.g. SCH40" : "e.g. 3000#";
        if (prev === "__OTHER__" || optsList.indexOf(prev) !== -1) {
          inputs.classOrSch.value = prev;
        } else {
          inputs.classOrSch.value = "";
        }
      }
    }

    function getResolvedTypeUpper() {
      const raw = inputs.type.value === "__OTHER__" ? inputs.typeOther.value : inputs.type.value;
      return String(raw || "").trim().toUpperCase();
    }

    let currentThreadMode = "";

    function syncThreadOptionsForKindAndEnds(socket, isExtension) {
      let taperCode = "";
      let disallowRp = false;
      if (socket) {
        taperCode = "Rc";
      } else if (isExtension) {
        const hasM = inputs.end1.value === "M" || inputs.end2.value === "M";
        const hasF = inputs.end1.value === "F" || inputs.end2.value === "F";
        taperCode = (hasM && hasF) ? "RXRc" : (hasF ? "Rc" : (hasM ? "R" : ""));
        disallowRp = hasM;
      } else {
        taperCode = "R";
        disallowRp = true;
      }
      const prev = inputs.thread.value;
      const keepOldRp = disallowRp && prev === "Rp";
      const targetMode = (taperCode || "ALL") + (disallowRp ? "_NO_RP" : "_RP") + (keepOldRp ? "_KEEP" : "");
      if (targetMode !== currentThreadMode) {
        currentThreadMode = targetMode;
        const optsList = mod.lists.thread.filter(function (o) {
          if (disallowRp && o.code === "Rp" && !keepOldRp) return false;
          if (!taperCode) return true;
          if (o.code === "R" || o.code === "Rc" || o.code === "RXRc") return o.code === taperCode;
          return true;
        });
        const mappedOpts = optsList.map(function (o) {
          if (keepOldRp && o.code === "Rp") {
            return { code: "Rp", label: "Rp (warning: female only, not valid on male end/nipple)" };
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
      const socket = isSocketMode();
      syncTypeOptionsForKind();

      const typeUpper = getResolvedTypeUpper();
      const isHex = !socket && typeUpper === "HEX";
      const isBarrel = !socket && typeUpper === "BARREL";
      const isExtension = !socket && typeUpper === "EXTENSION";
      const isBarrelOrExt = !socket && (isBarrel || isExtension);
      syncEndOptionsForType(isExtension);
      syncThreadOptionsForKindAndEnds(socket, isExtension);
      const bothWeldable = !isHex && inputs.end1.value === "W" && inputs.end2.value === "W";
      const hasWeldEnd = !isHex && (inputs.end1.value === "W" || inputs.end2.value === "W");
      syncClassSchOptions(isBarrel || (!isHex && hasWeldEnd));

      if (screenTitle) {
        screenTitle.textContent = socket ? "Pipe socket" : mod.name;
      }
      if (nameBox) {
        nameBox.setAttribute("aria-label", socket ? "Pipe socket SAP Short Text" : "SAP Short Text");
      }
      if (longBox) {
        longBox.setAttribute("aria-label", socket ? "Pipe socket Long text" : "Long text");
      }
      if (drawingFrame) {
        drawingFrame.setAttribute("aria-label", socket ? "Pipe socket 2D drawing" : "Pipe nipple 2D drawing");
      }
      if (canvasBox) {
        canvasBox.setAttribute("aria-label", socket ? "Pipe socket 3D view" : "Pipe nipple 3D view");
      }

      inputs.materialOther.style.display = inputs.material.value === "__OTHER__" ? "" : "none";
      inputs.typeOther.style.display = inputs.type.value === "__OTHER__" ? "" : "none";
      inputs.size1Other.style.display = inputs.size1.value === "__OTHER__" ? "" : "none";
      inputs.size2Other.style.display = inputs.size2.value === "__OTHER__" ? "" : "none";
      inputs.classOrSchOther.style.display = inputs.classOrSch.value === "__OTHER__" ? "" : "none";

      if (end1Group) end1Group.style.display = isHex ? "none" : "";
      if (end2Group) end2Group.style.display = isHex ? "none" : "";
      if (lengthGroup) lengthGroup.style.display = isBarrelOrExt ? "" : "none";
      if (threadGroup) threadGroup.style.display = bothWeldable ? "none" : "";
      inputs.threadOther.style.display = (!bothWeldable && inputs.thread.value === "__OTHER__") ? "" : "none";
      if (rpWarning) {
        const warns = !bothWeldable && typeof mod.getWarnings === "function" ? mod.getWarnings({
          kind: inputs.kind.value,
          type: inputs.type.value,
          typeOther: inputs.typeOther.value,
          end1: inputs.end1.value,
          end2: inputs.end2.value,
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
      const socket = isSocketMode();
      const typeUpper = getResolvedTypeUpper();
      if (socket || (typeUpper !== "BARREL" && typeUpper !== "EXTENSION")) {
        out.length = "";
      }
      if (!socket && typeUpper === "HEX") {
        out.end1 = "THD";
        out.end2 = "THD";
      } else if (out.end1 === "W" && out.end2 === "W") {
        out.thread = "";
        out.threadOther = "";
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
      const canvasContainer = document.getElementById("nipple-3d-canvas-container");
      const errorEl = document.getElementById("nipple-3d-error");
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
      if (key === "kind") {
        const onKindChange = function () {
          inputs.type.value = "";
          inputs.typeOther.value = "";
          rebuildAllFromFields();
        };
        el.addEventListener("change", onKindChange);
        return;
      }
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
