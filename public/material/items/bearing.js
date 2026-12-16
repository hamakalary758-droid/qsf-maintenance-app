/* ----- BEARING MODULE ----- */
window.QS_MODULES.push({
  id: "bearing",
  name: "Bearing",
  searchWords: ["BEARINGS"],
  notAScrewWords: [
    "HOUSING", "PLUMMER", "PILLOW", "BUSH", "BUSHING", "PULLER", "GREASE",
    "HEATER", "SLEEVE", "ADAPTER", "NUT", "WASHER", "SEAL", "BLOCK"
  ],
  tileBg: "#D2F2E6",
  tileColor: "#0D3A2F",
  iconSvg:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<circle cx="12" cy="12" r="9"></circle>' +
      '<circle cx="12" cy="12" r="4"></circle>' +
      '<circle cx="12" cy="5.5" r="1.2"></circle>' +
      '<circle cx="18.5" cy="12" r="1.2"></circle>' +
      '<circle cx="12" cy="18.5" r="1.2"></circle>' +
      '<circle cx="5.5" cy="12" r="1.2"></circle>' +
    '</svg>',

  /* SAP export defaults for Bearing */
  exportDefaults: {
    materialType: "ERSA",
    baseUnit: "EA",
    materialGroup: "Mechanical"
  },

  /* Easy-to-edit Bearing dropdown lists */
  lists: {
    numberKind: ["ISO number", "Part number"],
    suffix: ["2Z", "2RS", "C3", "K"],
    brand: ["SKF", "FAG", "NSK", "KOYO"],
    drawingType: [
      "Auto",
      "Ball",
      "Cylindrical roller",
      "Tapered roller",
      "Spherical roller",
      "Thrust ball",
      "Needle roller",
      "Neutral"
    ]
  },

  /* Easy-to-edit rules to detect Bearing type & drawing family from ISO number */
  typeRules: {
    prefixRules: [
      { prefixes: ["HMK", "RNA", "NKI", "HK", "NK", "NA", "BK"], label: "Needle roller", family: "needle" },
      { prefixes: ["NNCF", "NNU", "NUP", "NU", "NJ", "NF", "NN", "NCF", "N"], label: "Cylindrical roller", family: "cylindrical" }
    ],
    digitRules: [
      { length: 3, startsWith: ["6"], label: "Deep groove ball", family: "ball" },
      { length: [4, 5], startsWith: ["6"], label: "Deep groove ball", family: "ball" },
      { length: 5, startsWith: ["16"], label: "Deep groove ball", family: "ball" },
      { length: 4, startsWith: ["7"], label: "Angular contact ball", family: "ball" },
      { length: 4, startsWith: ["12", "13"], label: "Self-aligning ball", family: "ball" },
      { length: 4, startsWith: ["22", "23"], label: "Self-aligning ball", family: "ball" },
      { length: 4, startsWith: ["32", "33"], label: "Double row angular contact ball", family: "ball" },
      { length: 5, startsWith: ["20", "21", "22", "23", "24"], label: "Spherical roller", family: "spherical" },
      { length: 5, startsWith: ["30", "31", "32", "33"], label: "Tapered roller", family: "tapered" },
      { length: 5, startsWith: ["51", "52", "53", "54"], label: "Thrust ball", family: "thrust" }
    ]
  },

  /* Detect bearing type label and drawing family from number kind and bearing number */
  detectBearingType: function (numberKind, bearingNumber) {
    const kind = String(numberKind || "").trim().toLowerCase();
    const cleaned = String(bearingNumber || "").toUpperCase().replace(/[\s-]+/g, "");
    if (kind === "part number" || !cleaned) {
      return { label: "not recognized", family: "none" };
    }

    const rules = this.typeRules || {};
    const prefixRules = Array.isArray(rules.prefixRules) ? rules.prefixRules : [];
    for (let i = 0; i < prefixRules.length; i++) {
      const rule = prefixRules[i];
      for (let p = 0; p < rule.prefixes.length; p++) {
        const prefix = rule.prefixes[p];
        if (cleaned.indexOf(prefix) === 0 && /^\d/.test(cleaned.slice(prefix.length))) {
          return { label: rule.label, family: rule.family };
        }
      }
    }

    const slashMatch = cleaned.match(/^(\d+)\/(\d{2,})/);
    const digitMatch = cleaned.match(/^(\d+)/);
    if (!slashMatch && !digitMatch) {
      return { label: "not recognized", family: "none" };
    }
    const digits = slashMatch ? (slashMatch[1] + "00") : digitMatch[1];
    const len = digits.length;

    const digitRules = Array.isArray(rules.digitRules) ? rules.digitRules : [];
    for (let j = 0; j < digitRules.length; j++) {
      const dRule = digitRules[j];
      const lenOk = Array.isArray(dRule.length)
        ? dRule.length.indexOf(len) !== -1
        : dRule.length === len;
      if (!lenOk) continue;

      for (let s = 0; s < dRule.startsWith.length; s++) {
        if (digits.indexOf(dRule.startsWith[s]) === 0) {
          return { label: dRule.label, family: dRule.family };
        }
      }
    }

    return { label: "not recognized", family: "none" };
  },

  /* Easy-to-edit steel & seal colors for the drawing */
  drawingColors: {
    steelFill: "#E8EEF4",
    steelShade: "#CBD5E1",
    steelDark: "#94A3B8",
    steelStroke: "#334155",
    ballLight: "#F8FAFC",
    ballDark: "#94A3B8",
    rubberFill: "#374151",
    rubberStroke: "#111827"
  },

  /* Suffix dictionary with plain-word meanings */
  meanings: {
    suffix: {
      "2Z": "two metal shields",
      "Z": "single metal shield",
      "ZZ": "two metal shields",
      "2RS": "two rubber seals",
      "2RSR": "two rubber seals",
      "2RSC": "two rubber seals",
      "2RS1": "two rubber seals",
      "2RSH": "two rubber seals",
      "RS": "single rubber seal",
      "C2": "radial clearance smaller than normal",
      "CN": "CN Clearance",
      "C3": "C3 Clearance (Greater than normal clearance)",
      "C4": "C4 Clearance (larger than C3)",
      "C5": "C5 Clearance (larger than C4)",
      "E": "E enhanced Internal Design",
      "EK": "tapered bore with adapter sleeve",
      "K": "tapered bore (1:12 taper)",
      "CA": "CA brass caged",
      "CC": "CC design with two-piece stamped steel cage and loose guide ring",
      "W33": "W33 standard with groove & holes ( for greasing)",
      "J": "pressed steel cage (CHECK)",
      "J2": "pressed steel cage, variant design (CHECK)",
      "J2/Q": "pressed steel cage with high precision geometry (CHECK)",
      "Q": "high precision / optimized internal geometry (CHECK)",
      "ECM": "solid brass cage, optimized internal design (CHECK)",
      "ECP": "polyamide cage, optimized internal design (CHECK)",
      "N": "snap ring groove in outer ring",
      "NR": "snap ring groove and snap ring in outer ring",
      "M": "machined brass cage",
      "MA": "machined brass cage, outer ring centered",
      "DR": "special design / drawing requirement (CHECK)",
      "ARB": "brand or special manufacturer code (CHECK)"
    }
  },

  /* Split bearing number into base number (without trailing suffixes) and trailing suffix text */
  parseBearingNumber: function (bearingNumber) {
    const raw = String(bearingNumber || "").trim().replace(/\s+/g, " ").toUpperCase();
    if (!raw) {
      return { baseNumber: "", trailing: "" };
    }
    const prefixMatch = raw.match(/^(UCFL|UCF|UCP|NNCF|NNU|NUP|NU|NJ|NF|NN|NCF|HMK|RNA|NKI|HK|NK|NA|BK|N)[\s-]*(\d+(?:\/\d{2,})?)(.*)$/);
    if (prefixMatch) {
      return {
        baseNumber: (prefixMatch[1] + prefixMatch[2]).replace(/\s*\/\s*/g, "/"),
        trailing: String(prefixMatch[3] || "").trim()
      };
    }
    const digitMatch = raw.match(/^(\d+(?:\/\d{2,})?)(.*)$/);
    if (digitMatch) {
      return {
        baseNumber: digitMatch[1].replace(/\s*\/\s*/g, "/"),
        trailing: String(digitMatch[2] || "").trim()
      };
    }
    return {
      baseNumber: raw.replace(/[\s-]+/g, ""),
      trailing: ""
    };
  },

  /* Collect unique suffix codes from dropdowns and trailing text without splitting a matched suffix into a shorter one */
  extractSuffixCodes: function (trailingText, rawSuffixes) {
    const suffixDict = (this.meanings && this.meanings.suffix) ? this.meanings.suffix : {};
    const knownByLen = Object.keys(suffixDict).sort(function (a, b) {
      return b.length - a.length;
    });
    const suffixes = [];
    const seen = {};

    const addSuffix = function (code) {
      const uc = String(code || "").trim().toUpperCase();
      if (!uc) return;
      if (!seen[uc]) {
        seen[uc] = true;
        suffixes.push(uc);
      }
    };

    const addToken = function (tok) {
      const uc = String(tok || "").trim().toUpperCase();
      if (!uc) return;
      if (suffixDict[uc]) {
        addSuffix(uc);
        return;
      }
      const matched = [];
      let pos = 0;
      let allMatched = true;
      while (pos < uc.length) {
        let hit = "";
        for (let i = 0; i < knownByLen.length; i++) {
          const ks = knownByLen[i];
          if (uc.indexOf(ks, pos) === pos) {
            hit = ks;
            break;
          }
        }
        if (hit) {
          matched.push(hit);
          pos += hit.length;
        } else {
          allMatched = false;
          break;
        }
      }
      if (allMatched && matched.length > 0) {
        matched.forEach(addSuffix);
      } else {
        addSuffix(uc);
      }
    };

    (rawSuffixes || []).forEach(function (s) {
      const val = String(s || "").trim().toUpperCase();
      if (!val) return;
      if (suffixDict[val]) {
        addSuffix(val);
      } else {
        val.split(/[\/\s,+-]+/).forEach(function (p) {
          if (p) addToken(p);
        });
      }
    });

    const trailing = String(trailingText || "").trim().toUpperCase();
    if (trailing) {
      trailing.split(/[\/\s,+-]+/).forEach(function (p) {
        if (p) addToken(p);
      });
    }

    return suffixes;
  },

  /* Comprehensive ISO/SKF Size Table with EXACT match only (Catalog checked) */
  getDimensions: function (bearingNumber) {
    const cleanNum = this.parseBearingNumber(bearingNumber).baseNumber;
    const dimMap = {
      // Requested test bearings & corrections
      "16010": { bore: "50mm", od: "80mm", width: "10mm" },
      "23212": { bore: "60mm", od: "110mm", width: "34mm" },
      "32303": { bore: "17mm", od: "47mm", width: "20.25mm" },
      "3212": { bore: "60mm", od: "110mm", width: "36.5mm" },
      "22216": { bore: "80mm", od: "140mm", width: "33mm" },
      "22213": { bore: "65mm", od: "120mm", width: "31mm" },
      "6308": { bore: "40mm", od: "90mm", width: "23mm" },
      "6205": { bore: "25mm", od: "52mm", width: "15mm" },
      "22212": { bore: "60mm", od: "110mm", width: "28mm" },
      "6215": { bore: "75mm", od: "130mm", width: "25mm" },
      "6307": { bore: "35mm", od: "80mm", width: "21mm" },
      "6318": { bore: "90mm", od: "190mm", width: "43mm" },
      "22234": { bore: "170mm", od: "310mm", width: "86mm" },
      "23036": { bore: "180mm", od: "280mm", width: "74mm" },
      "6309": { bore: "45mm", od: "100mm", width: "25mm" },
      "2312": { bore: "60mm", od: "130mm", width: "46mm" },

      // ISO deep groove 62xx
      "6200": { bore: "10mm", od: "30mm", width: "9mm" },
      "6201": { bore: "12mm", od: "32mm", width: "10mm" },
      "6202": { bore: "15mm", od: "35mm", width: "11mm" },
      "6203": { bore: "17mm", od: "40mm", width: "12mm" },
      "6204": { bore: "20mm", od: "47mm", width: "14mm" },
      "6206": { bore: "30mm", od: "62mm", width: "16mm" },
      "6208": { bore: "40mm", od: "80mm", width: "18mm" },
      "6209": { bore: "45mm", od: "85mm", width: "19mm" },
      "6210": { bore: "50mm", od: "90mm", width: "20mm" },
      "6212": { bore: "60mm", od: "110mm", width: "22mm" },
      "6213": { bore: "65mm", od: "120mm", width: "23mm" },
      "6216": { bore: "80mm", od: "140mm", width: "26mm" },

      // ISO deep groove 63xx
      "6300": { bore: "10mm", od: "35mm", width: "11mm" },
      "6301": { bore: "12mm", od: "37mm", width: "12mm" },
      "6302": { bore: "15mm", od: "42mm", width: "13mm" },
      "6303": { bore: "17mm", od: "47mm", width: "14mm" },
      "6306": { bore: "30mm", od: "72mm", width: "19mm" },
      "6310": { bore: "50mm", od: "110mm", width: "27mm" },
      "6311": { bore: "55mm", od: "120mm", width: "29mm" },
      "6312": { bore: "60mm", od: "130mm", width: "31mm" },
      "6313": { bore: "65mm", od: "140mm", width: "33mm" },
      "6315": { bore: "75mm", od: "160mm", width: "37mm" },
      "6316": { bore: "80mm", od: "170mm", width: "39mm" },
      "6322": { bore: "110mm", od: "240mm", width: "50mm" },

      // ISO deep groove 60xx
      "6004": { bore: "20mm", od: "42mm", width: "12mm" },
      "6008": { bore: "40mm", od: "68mm", width: "15mm" },
      "6010": { bore: "50mm", od: "80mm", width: "16mm" },

      // Thin section 618xx
      "61836": { bore: "180mm", od: "225mm", width: "22mm" },
      "61860": { bore: "300mm", od: "380mm", width: "38mm" },

      // Spherical roller bearings
      "22210": { bore: "50mm", od: "90mm", width: "23mm" },
      "22215": { bore: "75mm", od: "130mm", width: "31mm" },
      "22217": { bore: "85mm", od: "150mm", width: "36mm" },
      "22218": { bore: "90mm", od: "160mm", width: "40mm" },
      "22220": { bore: "100mm", od: "180mm", width: "46mm" },
      "22222": { bore: "110mm", od: "200mm", width: "53mm" },
      "22224": { bore: "120mm", od: "215mm", width: "58mm" },
      "22226": { bore: "130mm", od: "230mm", width: "64mm" },
      "22230": { bore: "150mm", od: "270mm", width: "73mm" },
      "22232": { bore: "160mm", od: "290mm", width: "80mm" },
      "22318": { bore: "90mm", od: "190mm", width: "64mm" },
      "22322": { bore: "110mm", od: "240mm", width: "80mm" },
      "23026": { bore: "130mm", od: "210mm", width: "52mm" },
      "23030": { bore: "150mm", od: "250mm", width: "80mm" },
      "23040": { bore: "200mm", od: "310mm", width: "82mm" },
      "23052": { bore: "260mm", od: "440mm", width: "115mm" },
      "23122": { bore: "110mm", od: "180mm", width: "56mm" },
      "23130": { bore: "150mm", od: "250mm", width: "80mm" },
      "23144": { bore: "220mm", od: "370mm", width: "120mm" },
      "23152": { bore: "260mm", od: "440mm", width: "144mm" },
      "23232": { bore: "160mm", od: "290mm", width: "104mm" },
      "23240": { bore: "200mm", od: "360mm", width: "98mm" },
      "24036": { bore: "180mm", od: "280mm", width: "100mm" },
      "24040": { bore: "200mm", od: "310mm", width: "109mm" },
      "24044": { bore: "220mm", od: "340mm", width: "118mm" },
      "24048": { bore: "240mm", od: "360mm", width: "118mm" },
      "24052": { bore: "260mm", od: "440mm", width: "140mm" },
      "24060": { bore: "300mm", od: "460mm", width: "160mm" },
      "24136": { bore: "180mm", od: "300mm", width: "118mm" },

      // Tapered roller bearings
      "30203": { bore: "17mm", od: "40mm", width: "13.25mm" },
      "30205": { bore: "25mm", od: "52mm", width: "16.25mm" },
      "30206": { bore: "30mm", od: "62mm", width: "17.25mm" },
      "30213": { bore: "65mm", od: "120mm", width: "23mm" },
      "30302": { bore: "15mm", od: "42mm", width: "14mm" },
      "30303": { bore: "17mm", od: "47mm", width: "15.25mm" },
      "30306": { bore: "30mm", od: "72mm", width: "20.75mm" },
      "31330": { bore: "150mm", od: "320mm", width: "80mm" },
      "32203": { bore: "17mm", od: "40mm", width: "16mm" },
      "32206": { bore: "30mm", od: "62mm", width: "21.25mm" },
      "32228": { bore: "140mm", od: "250mm", width: "68mm" },
      "32308": { bore: "40mm", od: "90mm", width: "35.25mm" },
      "33205": { bore: "25mm", od: "52mm", width: "22mm" },
      "33206": { bore: "30mm", od: "62mm", width: "25mm" },

      // Angular contact & Cylindrical & Units & Needle
      "7006": { bore: "30mm", od: "55mm", width: "13mm" },
      "7007": { bore: "35mm", od: "62mm", width: "14mm" },
      "7203": { bore: "17mm", od: "40mm", width: "12mm" },
      "7206": { bore: "30mm", od: "62mm", width: "16mm" },
      "NU330": { bore: "150mm", od: "320mm", width: "65mm" },
      "UCF206": { bore: "30mm", od: "108mm", width: "40.1mm" },
      "UCF212": { bore: "60mm", od: "175mm", width: "68.5mm" },
      "UCF308": { bore: "40mm", od: "130mm", width: "52mm" },
      "51108": { bore: "40mm", od: "60mm", width: "13mm" },
      "NK2512": { bore: "25mm", od: "32mm", width: "12mm" },
      "1217": { bore: "85mm", od: "150mm", width: "28mm" },
      "2217": { bore: "85mm", od: "150mm", width: "36mm" }
    };

    if (dimMap[cleanNum]) {
      return dimMap[cleanNum];
    }
    return null;
  },

  /* Code decoder for live screen display */
  decodeBearingCode: function (values) {
    const mod = this;
    const clean = function (v) {
      return String(v || "").trim().replace(/\s+/g, " ");
    };
    const upper = function (v) {
      return clean(v).toUpperCase();
    };
    const resolveChoice = function (choice, otherVal) {
      if (choice === "__OTHER__") return upper(otherVal);
      return upper(choice);
    };

    const bearingNumber = upper(values.bearingNumber);
    const rawSuffixes = [
      resolveChoice(values.suffix1, values.suffix1Other),
      resolveChoice(values.suffix2, values.suffix2Other),
      resolveChoice(values.suffix3, values.suffix3Other)
    ];

    if (!bearingNumber) {
      return ["Type a bearing number to decode"];
    }

    const parsed = mod.parseBearingNumber(bearingNumber);
    const upperClean = parsed.baseNumber;
    const lines = [];

    let seriesDesc = "";
    let isComplete = false;
    let borePartDigits = "";
    let isDirectBoreNeedle = false;
    let isSingleDigitBore = false;
    let directBoreCode = "";

    const extractPrefixBore = function (rest) {
      const sIdx = rest.indexOf("/");
      if (sIdx !== -1) {
        const afterSlash = rest.slice(sIdx + 1);
        if (/^\d+$/.test(afterSlash)) {
          directBoreCode = afterSlash;
          return true;
        }
        return false;
      }
      return /^\d+$/.test(rest);
    };

    if (upperClean.startsWith("UCFL")) {
      seriesDesc = "oval flanged ball bearing unit, series UCFL";
      borePartDigits = upperClean.slice(4);
      isComplete = /^\d+$/.test(borePartDigits) && borePartDigits.length >= 2;
    } else if (upperClean.startsWith("UCF")) {
      seriesDesc = "square flanged ball bearing unit, series UCF";
      borePartDigits = upperClean.slice(3);
      isComplete = /^\d+$/.test(borePartDigits) && borePartDigits.length >= 2;
    } else if (upperClean.startsWith("UCP")) {
      seriesDesc = "pillow block ball bearing unit, series UCP";
      borePartDigits = upperClean.slice(3);
      isComplete = /^\d+$/.test(borePartDigits) && borePartDigits.length >= 2;
    } else if (upperClean.startsWith("NNCF")) {
      seriesDesc = "cylindrical roller bearing, series NNCF";
      borePartDigits = upperClean.slice(4);
      isComplete = extractPrefixBore(borePartDigits);
    } else if (upperClean.startsWith("NNU")) {
      seriesDesc = "double-row cylindrical roller bearing, series NNU";
      borePartDigits = upperClean.slice(3);
      isComplete = extractPrefixBore(borePartDigits);
    } else if (upperClean.startsWith("NUP")) {
      seriesDesc = "cylindrical roller bearing, series NUP";
      borePartDigits = upperClean.slice(3);
      isComplete = extractPrefixBore(borePartDigits);
    } else if (upperClean.startsWith("NU")) {
      seriesDesc = "cylindrical roller bearing, series NU";
      borePartDigits = upperClean.slice(2);
      isComplete = extractPrefixBore(borePartDigits);
    } else if (upperClean.startsWith("NJ")) {
      seriesDesc = "cylindrical roller bearing, series NJ";
      borePartDigits = upperClean.slice(2);
      isComplete = extractPrefixBore(borePartDigits);
    } else if (upperClean.startsWith("NF")) {
      seriesDesc = "cylindrical roller bearing, series NF";
      borePartDigits = upperClean.slice(2);
      isComplete = extractPrefixBore(borePartDigits);
    } else if (upperClean.startsWith("NN")) {
      seriesDesc = "double-row cylindrical roller bearing, series NN";
      borePartDigits = upperClean.slice(2);
      isComplete = extractPrefixBore(borePartDigits);
    } else if (upperClean.startsWith("NCF")) {
      seriesDesc = "cylindrical roller bearing, series NCF";
      borePartDigits = upperClean.slice(3);
      isComplete = extractPrefixBore(borePartDigits);
    } else if (upperClean.startsWith("HMK") || upperClean.startsWith("RNA") || upperClean.startsWith("NKI") || upperClean.startsWith("HK") || upperClean.startsWith("NK") || upperClean.startsWith("NA") || upperClean.startsWith("BK")) {
      const matchPrefix = upperClean.match(/^(HMK|RNA|NKI|HK|NK|NA|BK)/);
      const pref = matchPrefix ? matchPrefix[1] : "";
      seriesDesc = "needle roller bearing, series " + pref;
      borePartDigits = upperClean.slice(pref.length);
      isDirectBoreNeedle = (pref === "HK" || pref === "BK");
      isComplete = extractPrefixBore(borePartDigits) && (Boolean(directBoreCode) || borePartDigits.length >= 2);
    } else if (upperClean.startsWith("N") && (/^\d+(?:\/\d+)?$/.test(upperClean.slice(1)))) {
      seriesDesc = "cylindrical roller bearing, series N";
      borePartDigits = upperClean.slice(1);
      isComplete = extractPrefixBore(borePartDigits);
    } else {
      const slashMatch = upperClean.match(/^(\d+)\/(\d{2,})$/);
      if (slashMatch) {
        const ser = slashMatch[1];
        directBoreCode = slashMatch[2];
        isComplete = true;

        if (ser.startsWith("222") || ser.startsWith("223") || ser.startsWith("230") || ser.startsWith("231") || ser.startsWith("232") || ser.startsWith("239") || ser.startsWith("240") || ser.startsWith("241") || ser.startsWith("202") || ser.startsWith("213")) {
          seriesDesc = "double-row spherical roller bearing, series " + ser;
        } else if (ser.startsWith("22") || ser.startsWith("23")) {
          if (ser.length === 2) {
            seriesDesc = "double-row self-aligning ball bearing, series " + ser;
          } else {
            seriesDesc = "double-row spherical roller bearing, series " + ser;
          }
        } else if (ser.startsWith("30") || ser.startsWith("31") || ser.startsWith("32") || ser.startsWith("33")) {
          if (ser.length === 2 && (ser.startsWith("32") || ser.startsWith("33"))) {
            seriesDesc = "double-row angular contact ball bearing, series " + ser;
          } else {
            seriesDesc = "single-row tapered roller bearing, series " + ser;
          }
        } else if (ser.startsWith("6") || ser.startsWith("160")) {
          seriesDesc = "single-row deep groove ball bearing, series " + ser;
        } else if (ser.length === 2 && ser.startsWith("7")) {
          seriesDesc = "single-row angular contact ball bearing, series " + ser;
        } else if (ser === "12" || ser === "13") {
          seriesDesc = "double-row self-aligning ball bearing, series " + ser;
        } else if (ser.startsWith("51") || ser.startsWith("52") || ser.startsWith("53") || ser.startsWith("54")) {
          seriesDesc = "thrust ball bearing, series " + ser;
        } else {
          return ["Not recognized"];
        }
      } else {
        const digitMatch = upperClean.match(/^(\d+)/);
        if (!digitMatch) {
          return ["Not recognized"];
        }
        const digits = digitMatch[1];
        const len = digits.length;

        if (digits.startsWith("222") || digits.startsWith("223") || digits.startsWith("230") || digits.startsWith("231") || digits.startsWith("232") || digits.startsWith("239") || digits.startsWith("240") || digits.startsWith("241")) {
          const ser = digits.slice(0, 3);
          seriesDesc = "double-row spherical roller bearing, series " + ser;
          borePartDigits = digits.slice(3);
          isComplete = len >= 5;
        } else if (digits.startsWith("22") || digits.startsWith("23")) {
          if (len === 4) {
            const ser = digits.slice(0, 2);
            seriesDesc = "double-row self-aligning ball bearing, series " + ser;
            borePartDigits = digits.slice(2);
            isComplete = true;
          } else if (len === 3) {
            seriesDesc = "double-row self-aligning ball bearing, series " + digits;
            isComplete = false;
          } else {
            const ser = digits.slice(0, 3);
            seriesDesc = "double-row spherical roller bearing, series " + ser;
            borePartDigits = digits.slice(3);
            isComplete = len >= 5;
          }
        } else if (digits.startsWith("30") || digits.startsWith("31") || digits.startsWith("32") || digits.startsWith("33")) {
          if (len === 4 && (digits.startsWith("32") || digits.startsWith("33"))) {
            const ser = digits.slice(0, 2);
            seriesDesc = "double-row angular contact ball bearing, series " + ser;
            borePartDigits = digits.slice(2);
            isComplete = true;
          } else if (len >= 5) {
            const ser = digits.slice(0, 5).startsWith("313") ? "313" : digits.slice(0, 5).startsWith("332") ? "332" : digits.slice(0, 3);
            seriesDesc = "single-row tapered roller bearing, series " + ser;
            borePartDigits = digits.slice(ser.length);
            isComplete = true;
          } else {
            const ser = digits.slice(0, 2);
            seriesDesc = "single-row tapered roller bearing, series " + ser;
            isComplete = false;
          }
        } else if (digits.startsWith("618") || digits.startsWith("619")) {
          const ser = digits.slice(0, 3);
          seriesDesc = "single-row deep groove ball bearing, series " + ser;
          borePartDigits = digits.slice(3);
          isComplete = len >= 5;
        } else if (digits.startsWith("160")) {
          seriesDesc = "single-row deep groove ball bearing, series 160";
          borePartDigits = digits.slice(3);
          isComplete = len >= 5;
        } else if (digits.startsWith("6")) {
          if (len === 3) {
            const ser = digits.slice(0, 2);
            seriesDesc = "single-row deep groove ball bearing, series " + ser;
            borePartDigits = digits.slice(2);
            isSingleDigitBore = true;
            isComplete = true;
          } else if (len === 4 || len === 5) {
            const ser = digits.slice(0, 2);
            seriesDesc = "single-row deep groove ball bearing, series " + ser;
            borePartDigits = digits.slice(2);
            isComplete = true;
          } else if (len === 1 || len === 2) {
            seriesDesc = "single-row deep groove ball bearing, series " + digits;
            isComplete = false;
          }
        } else if (digits.startsWith("7")) {
          const ser = digits.slice(0, 2);
          seriesDesc = "single-row angular contact ball bearing, series " + ser;
          borePartDigits = digits.slice(2);
          isComplete = len >= 4;
        } else if (digits.startsWith("12") || digits.startsWith("13")) {
          const ser = digits.slice(0, 2);
          seriesDesc = "double-row self-aligning ball bearing, series " + ser;
          borePartDigits = digits.slice(2);
          isComplete = len >= 4;
        } else if (digits.startsWith("51")) {
          const ser = digits.slice(0, 3);
          seriesDesc = "thrust ball bearing, series " + ser;
          borePartDigits = digits.slice(3);
          isComplete = len >= 5;
        } else {
          return ["Not recognized"];
        }
      }
    }

    if (!seriesDesc) {
      return ["Not recognized"];
    }

    lines.push(bearingNumber + " = " + seriesDesc);

    if (!isComplete && (!borePartDigits || borePartDigits.length < 2)) {
      lines.push("Bore not given yet, add 2 digits, for example " + upperClean + "16.");
    } else if (directBoreCode) {
      const directSlashNum = parseInt(directBoreCode, 10);
      if (!isNaN(directSlashNum) && directSlashNum > 0) {
        lines.push(directBoreCode + " = bore " + directSlashNum + " mm");
      }
    } else if (isSingleDigitBore && borePartDigits && borePartDigits.length === 1) {
      const singleNum = parseInt(borePartDigits, 10);
      if (!isNaN(singleNum) && singleNum > 0) {
        lines.push(borePartDigits + " = bore " + singleNum + " mm");
      }
    } else if (isDirectBoreNeedle && borePartDigits && borePartDigits.length >= 2) {
      const directCode = borePartDigits.slice(0, 2);
      const directNum = parseInt(directCode, 10);
      if (!isNaN(directNum) && directNum > 0) {
        lines.push(directCode + " = bore " + directNum + " mm");
      }
    } else if (borePartDigits && borePartDigits.length >= 2) {
      const boreCode = borePartDigits.slice(-2);
      let boreVal = "";
      if (boreCode === "00") boreVal = "10 mm";
      else if (boreCode === "01") boreVal = "12 mm";
      else if (boreCode === "02") boreVal = "15 mm";
      else if (boreCode === "03") boreVal = "17 mm";
      else {
        const num = parseInt(boreCode, 10);
        if (!isNaN(num) && num >= 4) {
          boreVal = (num * 5) + " mm";
        }
      }
      if (boreVal) {
        lines.push(boreCode + " = bore code, " + boreCode + " x 5 = " + boreVal);
      }
    }

    const dims = mod.getDimensions(bearingNumber);
    if (dims) {
      lines.push("Size from the table: Bore " + dims.bore + ", OD " + dims.od + ", Width " + dims.width);
    } else if (isComplete || (borePartDigits && borePartDigits.length >= 2)) {
      lines.push("Size not in table");
    }

    const suffixes = mod.extractSuffixCodes(parsed.trailing, rawSuffixes);

    suffixes.forEach(function (code) {
      const rawMeaning = mod.meanings.suffix[code];
      if (rawMeaning) {
        let cleanMeaning = rawMeaning.replace(/\s*\(CHECK\)/gi, "").replace(/\s*CHECK/gi, "").trim();
        const codePrefixReg = new RegExp("^" + code + "([\\s\\/:-]+)?", "i");
        cleanMeaning = cleanMeaning.replace(codePrefixReg, "").trim();
        lines.push(code + " = " + cleanMeaning);
      } else {
        lines.push("Suffix " + code + " not in dictionary");
      }
    });

    return lines;
  },

  /* Build SAP Short Text (max 40 chars, UPPERCASE, no commas) */
  buildShortText: function (values) {
    const clean = function (v) {
      return String(v || "").trim().replace(/\s+/g, " ");
    };
    const upper = function (v) {
      return clean(v).toUpperCase();
    };
    const resolveChoice = function (choice, otherVal) {
      if (choice === "__OTHER__") return upper(otherVal);
      return upper(choice);
    };

    const numberKind = clean(values.numberKind) || "ISO number";
    const bearingNumber = upper(values.bearingNumber);
    const rawSuffixes = [
      resolveChoice(values.suffix1, values.suffix1Other),
      resolveChoice(values.suffix2, values.suffix2Other),
      resolveChoice(values.suffix3, values.suffix3Other)
    ];
    const brand = resolveChoice(values.brand, values.brandOther);

    const suffixes = [];
    const seen = {};
    rawSuffixes.forEach(function (s) {
      if (s && !seen[s]) {
        seen[s] = true;
        suffixes.push(s);
      }
    });

    const hasAnyField = Boolean(
      numberKind !== "ISO number" ||
      bearingNumber ||
      suffixes.length > 0 ||
      brand
    );
    if (!hasAnyField) {
      return "";
    }

    const numPart = numberKind === "Part number"
      ? ("P/N: " + (bearingNumber || "?"))
      : (bearingNumber || "?");

    return ["BEARING", numPart].concat(suffixes).concat(brand ? [brand] : [])
      .filter(Boolean)
      .join(" ");
  },

  /* Build long text and collect screen warnings separately */
  buildLongTextAndWarnings: function (values) {
    const mod = this;
    const clean = function (v) {
      return String(v || "").trim().replace(/\s+/g, " ");
    };
    const upper = function (v) {
      return clean(v).toUpperCase();
    };
    const resolveChoice = function (choice, otherVal) {
      if (choice === "__OTHER__") return upper(otherVal);
      return upper(choice);
    };

    const numberKind = clean(values.numberKind) || "ISO number";
    const bearingNumber = upper(values.bearingNumber);
    const rawSuffixes = [
      resolveChoice(values.suffix1, values.suffix1Other),
      resolveChoice(values.suffix2, values.suffix2Other),
      resolveChoice(values.suffix3, values.suffix3Other)
    ];
    const brand = resolveChoice(values.brand, values.brandOther);

    const parsed = mod.parseBearingNumber(bearingNumber);
    const suffixes = mod.extractSuffixCodes(parsed.trailing, rawSuffixes);

    const hasAnyField = Boolean(
      numberKind !== "ISO number" ||
      bearingNumber ||
      suffixes.length > 0 ||
      brand
    );
    if (!hasAnyField) {
      return { longText: "", warnings: [] };
    }

    const longLabelMap = {
      "Needle roller": "needle roller bearing",
      "Cylindrical roller": "cylindrical roller bearing",
      "Deep groove ball": "single-row deep groove ball bearing",
      "Angular contact ball": "single-row angular contact ball bearing",
      "Self-aligning ball": "double-row self-aligning ball bearing",
      "Double row angular contact ball": "double-row angular contact ball bearing",
      "Spherical roller": "double-row spherical roller bearing",
      "Tapered roller": "single-row tapered roller bearing",
      "Thrust ball": "thrust ball bearing"
    };

    const bearingTypeInfo = mod.detectBearingType(numberKind, parsed.baseNumber || bearingNumber);
    let typeLabel = longLabelMap[bearingTypeInfo.label] || "bearing";
    if (numberKind !== "Part number" && parsed.baseNumber.startsWith("UCF")) {
      typeLabel = "square flanged ball bearing unit";
    }

    const dims = mod.getDimensions(bearingNumber);
    const dimParts = [];
    const warnings = [];

    if (dims) {
      dimParts.push("Bore Diameter= " + dims.bore);
      dimParts.push("OD=" + dims.od);
      dimParts.push("Width=" + dims.width);
    } else if (bearingNumber) {
      warnings.push("Size not in table");
    }

    const suffixPhrases = [];
    const unknownSuffixes = [];
    let hasSeal = false;
    let hasShield = false;

    suffixes.forEach(function (code) {
      if (["2RS", "2RSR", "2RSC", "2RS1", "2RSH", "RS"].indexOf(code) !== -1) hasSeal = true;
      if (["2Z", "Z", "ZZ"].indexOf(code) !== -1) hasShield = true;

      const rawMeaning = mod.meanings.suffix[code];
      if (rawMeaning) {
        const cleanMeaning = rawMeaning.replace(/\s*\(CHECK\)/gi, "").replace(/\s*CHECK/gi, "").trim();
        suffixPhrases.push(cleanMeaning);
      } else {
        unknownSuffixes.push(code);
        suffixPhrases.push(code);
      }
    });

    if (hasSeal && hasShield) {
      warnings.push("Bearing cannot have both seals and shields");
    }

    if (unknownSuffixes.length > 0) {
      warnings.push("Suffix " + unknownSuffixes.join(", ") + " not in dictionary");
    }

    const line2Parts = [];
    if (dimParts.length > 0) {
      line2Parts.push(dimParts.join(", "));
    }

    let line2Text = "";
    if (line2Parts.length > 0) {
      line2Text = line2Parts.join(", ");
      if (suffixPhrases.length > 0) {
        line2Text += " , " + suffixPhrases.join(", ");
      }
      if (brand) {
        line2Text += " . Brand " + brand;
      }
    } else {
      if (suffixPhrases.length > 0) {
        line2Text = suffixPhrases.join(", ");
        if (brand) line2Text += " . Brand " + brand;
      } else if (brand) {
        line2Text = "Brand " + brand;
      }
    }

    const bodyText = line2Text ? (typeLabel + "\n" + line2Text) : typeLabel;
    const longText = bearingNumber ? ("Bearing number " + bearingNumber + ". " + bodyText) : bodyText;

    return { longText: longText, warnings: warnings };
  },

  /* Build plain-word Long Text from current values and meanings */
  buildLongText: function (values) {
    return this.buildLongTextAndWarnings(values).longText;
  },

  /* Find which Required fields are still empty */
  getMissingRequired: function (values) {
    const missing = [];
    if (!String(values.numberKind || "").trim()) missing.push("Number kind");
    if (!String(values.bearingNumber || "").trim()) missing.push("Bearing number");
    return missing;
  },

  /* Build realistic shaded front + section SVG drawing across 7 bearing families */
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
    const resolveChoice = function (choice, otherVal) {
      if (choice === "__OTHER__") return upper(otherVal);
      return upper(choice);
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

    const numberKind = clean(values.numberKind) || "ISO number";
    const bearingNumber = upper(values.bearingNumber);
    const rawSuffixes = [
      resolveChoice(values.suffix1, values.suffix1Other),
      resolveChoice(values.suffix2, values.suffix2Other),
      resolveChoice(values.suffix3, values.suffix3Other)
    ];
    const brand = resolveChoice(values.brand, values.brandOther);

    const suffixes = [];
    const seen = {};
    rawSuffixes.forEach(function (s) {
      if (s && !seen[s]) {
        seen[s] = true;
        suffixes.push(s);
      }
    });

    const has2Z = Boolean(seen["2Z"]);
    const has2RS = Boolean(seen["2RS"]);

    const drawingChoiceMap = {
      "Ball": "ball",
      "Cylindrical roller": "cylindrical",
      "Tapered roller": "tapered",
      "Spherical roller": "spherical",
      "Thrust ball": "thrust",
      "Needle roller": "needle",
      "Neutral": "none"
    };
    const drawingChoice = clean(values.drawingType) || "Auto";
    const detected = mod.detectBearingType(numberKind, bearingNumber);
    const isChosen = drawingChoice !== "Auto" && Boolean(drawingChoiceMap[drawingChoice]);
    const family = isChosen ? drawingChoiceMap[drawingChoice] : detected.family;
    const typeLineText = isChosen
      ? ("Type: " + drawingChoice + " (chosen)")
      : (detected.family === "none"
          ? "Type: not recognized"
          : ("Type: " + detected.label + " (from number)"));

    const topText = clean(shortNameText);
    const topLines = topText ? wrapLines(topText, 36) : ["NEW BEARING"];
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

    /* Unique gradient IDs per drawing */
    mod._svgUid = (mod._svgUid || 0) + 1;
    const uid = "brg-g" + mod._svgUid + "-" + Math.random().toString(36).slice(2, 6);
    const gOuterRing = uid + "-oring";
    const gInnerRing = uid + "-iring";
    const gNeedleOuter = uid + "-noring";
    const gNeedleInner = uid + "-niring";
    const gRaceway = uid + "-race";
    const gNeedleRaceway = uid + "-nrace";
    const gRacewaySide = uid + "-raceside";
    const gSteelSide = uid + "-steelside";
    const gBall = uid + "-ball";
    const gRollerH = uid + "-rollh";
    const gRollerV = uid + "-rollv";
    const gBore = uid + "-bore";
    const gBoreSide = uid + "-boreside";
    const gShield = uid + "-shield";
    const gRubber = uid + "-rubber";

    const makeRingRadial = function (id, innerPct) {
      const mid1 = (innerPct + (100 - innerPct) * 0.42).toFixed(1);
      const mid2 = (innerPct + (100 - innerPct) * 0.76).toFixed(1);
      return (
        '<radialGradient id="' + id + '" cx="50%" cy="50%" r="50%">' +
          '<stop offset="0%" stop-color="#77828F" />' +
          '<stop offset="' + innerPct.toFixed(1) + '%" stop-color="#8E9AA8" />' +
          '<stop offset="' + mid1 + '%" stop-color="#F1F5F9" />' +
          '<stop offset="' + mid2 + '%" stop-color="#C3CDD8" />' +
          '<stop offset="100%" stop-color="#77828F" />' +
        '</radialGradient>'
      );
    };

    const defsSvg =
      '<defs>' +
        makeRingRadial(gOuterRing, (51 / 66) * 100) +
        makeRingRadial(gInnerRing, (16 / 27) * 100) +
        makeRingRadial(gNeedleOuter, (55 / 64) * 100) +
        makeRingRadial(gNeedleInner, (33 / 42) * 100) +
        '<radialGradient id="' + gRaceway + '" cx="50%" cy="50%" r="50%">' +
          '<stop offset="0%" stop-color="#5F6B79" />' +
          '<stop offset="52%" stop-color="#5F6B79" />' +
          '<stop offset="82%" stop-color="#838F9D" />' +
          '<stop offset="100%" stop-color="#A3AEBB" />' +
        '</radialGradient>' +
        '<radialGradient id="' + gNeedleRaceway + '" cx="50%" cy="50%" r="50%">' +
          '<stop offset="0%" stop-color="#5F6B79" />' +
          '<stop offset="76%" stop-color="#5F6B79" />' +
          '<stop offset="90%" stop-color="#838F9D" />' +
          '<stop offset="100%" stop-color="#A3AEBB" />' +
        '</radialGradient>' +
        '<linearGradient id="' + gRacewaySide + '" x1="0%" y1="0%" x2="0%" y2="100%">' +
          '<stop offset="0%" stop-color="#5F6B79" />' +
          '<stop offset="50%" stop-color="#A3AEBB" />' +
          '<stop offset="100%" stop-color="#5F6B79" />' +
        '</linearGradient>' +
        '<linearGradient id="' + gSteelSide + '" x1="0%" y1="0%" x2="0%" y2="100%">' +
          '<stop offset="0%" stop-color="#8E9AA8" />' +
          '<stop offset="35%" stop-color="#F1F5F9" />' +
          '<stop offset="72%" stop-color="#C3CDD8" />' +
          '<stop offset="100%" stop-color="#77828F" />' +
        '</linearGradient>' +
        '<radialGradient id="' + gBall + '" cx="35%" cy="35%" r="65%">' +
          '<stop offset="0%" stop-color="#FFFFFF" />' +
          '<stop offset="60%" stop-color="#CBD5E1" />' +
          '<stop offset="100%" stop-color="#64748B" />' +
        '</radialGradient>' +
        '<linearGradient id="' + gRollerH + '" x1="0%" y1="0%" x2="100%" y2="0%">' +
          '<stop offset="0%" stop-color="#64748B" />' +
          '<stop offset="35%" stop-color="#FFFFFF" />' +
          '<stop offset="65%" stop-color="#CBD5E1" />' +
          '<stop offset="100%" stop-color="#64748B" />' +
        '</linearGradient>' +
        '<linearGradient id="' + gRollerV + '" x1="0%" y1="0%" x2="0%" y2="100%">' +
          '<stop offset="0%" stop-color="#64748B" />' +
          '<stop offset="35%" stop-color="#FFFFFF" />' +
          '<stop offset="65%" stop-color="#CBD5E1" />' +
          '<stop offset="100%" stop-color="#64748B" />' +
        '</linearGradient>' +
        '<radialGradient id="' + gBore + '" cx="50%" cy="50%" r="50%">' +
          '<stop offset="0%" stop-color="#FFFFFF" />' +
          '<stop offset="65%" stop-color="#F1F5F9" />' +
          '<stop offset="100%" stop-color="#94A3B8" />' +
        '</radialGradient>' +
        '<linearGradient id="' + gBoreSide + '" x1="0%" y1="0%" x2="0%" y2="100%">' +
          '<stop offset="0%" stop-color="#94A3B8" />' +
          '<stop offset="25%" stop-color="#F1F5F9" />' +
          '<stop offset="50%" stop-color="#FFFFFF" />' +
          '<stop offset="75%" stop-color="#F1F5F9" />' +
          '<stop offset="100%" stop-color="#94A3B8" />' +
        '</linearGradient>' +
        '<linearGradient id="' + gShield + '" x1="0%" y1="0%" x2="100%" y2="100%">' +
          '<stop offset="0%" stop-color="#B8C2CE" />' +
          '<stop offset="48%" stop-color="#EEF2F6" />' +
          '<stop offset="100%" stop-color="#8E9AA8" />' +
        '</linearGradient>' +
        '<linearGradient id="' + gRubber + '" x1="0%" y1="0%" x2="100%" y2="100%">' +
          '<stop offset="0%" stop-color="#1F2937" />' +
          '<stop offset="48%" stop-color="#4B5563" />' +
          '<stop offset="100%" stop-color="#111827" />' +
        '</linearGradient>' +
      '</defs>';

    const steelStroke = "#5F6B79";
    const centerLineCol = "#94A3B8";
    const yOffset = topShift;
    const cx = 136;
    const cy = 132 + yOffset;
    const rOut = 66;
    const rOuterRace = 51;
    const rBallCenter = 39;
    const rBall = 10;
    const rInnerRace = 27;
    const rBore = 16;

    const sx = 282;
    const swHalf = 22;
    const sLeft = sx - swHalf;
    const sRight = sx + swHalf;

    const outerHighlightArc = function (outerR) {
      const hr = outerR - 3.5;
      const a1 = (-138 * Math.PI) / 180;
      const a2 = (-48 * Math.PI) / 180;
      const x1 = (cx + hr * Math.cos(a1)).toFixed(2);
      const y1 = (cy + hr * Math.sin(a1)).toFixed(2);
      const x2 = (cx + hr * Math.cos(a2)).toFixed(2);
      const y2 = (cy + hr * Math.sin(a2)).toFixed(2);
      return '<path d="M ' + x1 + ' ' + y1 + ' A ' + hr + ' ' + hr + ' 0 0 1 ' + x2 + ' ' + y2 + '" fill="none" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" opacity="0.65" />';
    };

    const shadowFront = function (outerR) {
      return '<ellipse cx="' + cx + '" cy="' + (cy + outerR + 7) + '" rx="52" ry="5" fill="#0f172a" opacity="0.12" />';
    };
    const shadowSide = function (outerR) {
      return '<ellipse cx="' + sx + '" cy="' + (cy + outerR + 7) + '" rx="22" ry="4" fill="#0f172a" opacity="0.12" />';
    };

    const sideBacking = function (outerR, boreR) {
      return (
        '<rect x="' + sLeft + '" y="' + (cy - outerR) + '" width="' + (swHalf * 2) + '" height="' + (outerR * 2) + '" fill="url(#' + gRacewaySide + ')" stroke="' + steelStroke + '" stroke-width="1" stroke-linejoin="miter" />' +
        '<rect x="' + sLeft + '" y="' + (cy - boreR) + '" width="' + (swHalf * 2) + '" height="' + (boreR * 2) + '" fill="url(#' + gBoreSide + ')" />'
      );
    };

    let frontViewSvg = '<text x="' + cx + '" y="' + (cy - rOut - 10) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#476B62">Front view</text>';
    let sideViewSvg = '<text x="' + sx + '" y="' + (cy - rOut - 10) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#476B62">Side section</text>';

    if (family === "ball") {
      let ballSubType = "deep";
      if (!isChosen) {
        if (detected.label === "Angular contact ball") {
          ballSubType = "angular";
        } else if (detected.label === "Self-aligning ball") {
          ballSubType = "self_aligning";
        } else if (detected.label === "Double row angular contact ball") {
          ballSubType = "double_angular";
        }
      }

      let ballsSvg = "";
      if (ballSubType === "angular") {
        for (let k = 0; k < 11; k++) {
          const ang = (k * 360 / 11) * Math.PI / 180;
          const bx = (cx + rBallCenter * Math.cos(ang)).toFixed(2);
          const by = (cy + rBallCenter * Math.sin(ang)).toFixed(2);
          ballsSvg +=
            '<circle cx="' + bx + '" cy="' + by + '" r="9" fill="url(#' + gBall + ')" stroke="' + steelStroke + '" stroke-width="1" />';
        }
      } else if (ballSubType === "self_aligning") {
        const backR = rBallCenter - 2;
        for (let k = 0; k < 12; k++) {
          const angBack = (k * 30 + 15) * Math.PI / 180;
          const bxB = (cx + backR * Math.cos(angBack)).toFixed(2);
          const byB = (cy + backR * Math.sin(angBack)).toFixed(2);
          ballsSvg +=
            '<circle cx="' + bxB + '" cy="' + byB + '" r="7" fill="url(#' + gBall + ')" stroke="' + steelStroke + '" stroke-width="0.95" opacity="0.82" />';
        }
        for (let k = 0; k < 12; k++) {
          const angFront = (k * 30) * Math.PI / 180;
          const bxF = (cx + rBallCenter * Math.cos(angFront)).toFixed(2);
          const byF = (cy + rBallCenter * Math.sin(angFront)).toFixed(2);
          ballsSvg +=
            '<circle cx="' + bxF + '" cy="' + byF + '" r="7" fill="url(#' + gBall + ')" stroke="' + steelStroke + '" stroke-width="1" />';
        }
      } else if (ballSubType === "double_angular") {
        for (let k = 0; k < 10; k++) {
          const ang = (k * 36) * Math.PI / 180;
          const bx = (cx + rBallCenter * Math.cos(ang)).toFixed(2);
          const by = (cy + rBallCenter * Math.sin(ang)).toFixed(2);
          ballsSvg +=
            '<circle cx="' + bx + '" cy="' + by + '" r="8.5" fill="url(#' + gBall + ')" stroke="' + steelStroke + '" stroke-width="1" />';
        }
      } else {
        for (let k = 0; k < 8; k++) {
          const ang = (k * 45) * Math.PI / 180;
          const bx = (cx + rBallCenter * Math.cos(ang)).toFixed(2);
          const by = (cy + rBallCenter * Math.sin(ang)).toFixed(2);
          ballsSvg +=
            '<circle cx="' + bx + '" cy="' + by + '" r="' + rBall + '" fill="url(#' + gBall + ')" stroke="' + steelStroke + '" stroke-width="1" />';
        }
      }

      let frontClosureSvg = "";
      if (has2RS || has2Z) {
        const sealTextColor = has2RS ? "#CBD5E1" : "#334155";
        const brandFs = brand.length > 10 ? 6.5 : (brand.length > 7 ? 7.5 : 8.5);
        const numFs = bearingNumber.length > 10 ? 6.5 : (bearingNumber.length > 7 ? 7.5 : 8.5);
        const sealLabelsSvg =
          (brand
            ? '<text x="' + cx + '" y="' + (cy - 36) + '" text-anchor="middle" font-size="' + brandFs + '" font-weight="500" fill="' + sealTextColor + '">' + esc(brand) + '</text>'
            : "") +
          (bearingNumber
            ? '<text x="' + cx + '" y="' + (cy + 41) + '" text-anchor="middle" font-size="' + numFs + '" font-weight="500" fill="' + sealTextColor + '">' + esc(bearingNumber) + '</text>'
            : "");

        if (has2RS) {
          frontClosureSvg =
            '<circle cx="' + cx + '" cy="' + cy + '" r="' + rOuterRace + '" fill="url(#' + gRubber + ')" stroke="#111827" stroke-width="1.1" />' +
            '<circle cx="' + cx + '" cy="' + cy + '" r="' + (rInnerRace + 3) + '" fill="none" stroke="#6B7280" stroke-width="1.1" />' +
            sealLabelsSvg;
        } else {
          frontClosureSvg =
            '<circle cx="' + cx + '" cy="' + cy + '" r="' + rOuterRace + '" fill="url(#' + gShield + ')" stroke="' + steelStroke + '" stroke-width="1.1" />' +
            '<circle cx="' + cx + '" cy="' + cy + '" r="' + (rOuterRace - 3) + '" fill="none" stroke="#8E9AA8" stroke-width="0.95" />' +
            sealLabelsSvg;
        }
      }

      frontViewSvg +=
        shadowFront(rOut) +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + rOut + '" fill="url(#' + gOuterRing + ')" stroke="' + steelStroke + '" stroke-width="1.2" />' +
        outerHighlightArc(rOut) +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + rOuterRace + '" fill="url(#' + gRaceway + ')" stroke="' + steelStroke + '" stroke-width="1" />' +
        ballsSvg +
        frontClosureSvg +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + rInnerRace + '" fill="url(#' + gInnerRing + ')" stroke="' + steelStroke + '" stroke-width="1.1" />' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + rBore + '" fill="url(#' + gBore + ')" stroke="' + steelStroke + '" stroke-width="1.2" />';

      let sideClosureSvg = "";
      if (ballSubType === "angular") {
        const angOuterTop =
          "M " + sLeft + " " + (cy - rOut) +
          " H " + sRight +
          " V " + (cy - rBallCenter + 2) +
          " H " + (sx + 8) +
          " Q " + (sx + 1) + " " + (cy - rOuterRace - 1) + " " + (sx - 7) + " " + (cy - rOuterRace - 3) +
          " H " + sLeft + " Z";
        const angOuterBot =
          "M " + sLeft + " " + (cy + rOut) +
          " H " + sRight +
          " V " + (cy + rBallCenter - 2) +
          " H " + (sx + 8) +
          " Q " + (sx + 1) + " " + (cy + rOuterRace + 1) + " " + (sx - 7) + " " + (cy + rOuterRace + 3) +
          " H " + sLeft + " Z";
        const angInnerTop =
          "M " + sLeft + " " + (cy - rBore) +
          " H " + sRight +
          " V " + (cy - rInnerRace + 3) +
          " H " + (sx + 7) +
          " Q " + (sx - 1) + " " + (cy - rInnerRace - 1) + " " + (sx - 8) + " " + (cy - rBallCenter - 2) +
          " H " + sLeft + " Z";
        const angInnerBot =
          "M " + sLeft + " " + (cy + rBore) +
          " H " + sRight +
          " V " + (cy + rInnerRace - 3) +
          " H " + (sx + 7) +
          " Q " + (sx - 1) + " " + (cy + rInnerRace + 1) + " " + (sx - 8) + " " + (cy + rBallCenter + 2) +
          " H " + sLeft + " Z";

        if (has2RS || has2Z) {
          const fillId = has2RS ? gRubber : gShield;
          const sStroke = has2RS ? "#111827" : steelStroke;
          const sealW = has2RS ? 3.5 : 3;
          sideClosureSvg =
            '<rect x="' + (sLeft + 3) + '" y="' + (cy - rOuterRace - 3) + '" width="' + sealW + '" height="' + ((rOuterRace + 3) - (rBallCenter + 2)) + '" fill="url(#' + fillId + ')" stroke="' + sStroke + '" stroke-width="0.9" stroke-linejoin="miter" />' +
            '<rect x="' + (sRight - 3 - sealW) + '" y="' + (cy - rBallCenter + 2) + '" width="' + sealW + '" height="' + ((rBallCenter - 2) - (rInnerRace - 3)) + '" fill="url(#' + fillId + ')" stroke="' + sStroke + '" stroke-width="0.9" stroke-linejoin="miter" />' +
            '<rect x="' + (sLeft + 3) + '" y="' + (cy + rBallCenter + 2) + '" width="' + sealW + '" height="' + ((rOuterRace + 3) - (rBallCenter + 2)) + '" fill="url(#' + fillId + ')" stroke="' + sStroke + '" stroke-width="0.9" stroke-linejoin="miter" />' +
            '<rect x="' + (sRight - 3 - sealW) + '" y="' + (cy + rInnerRace - 3) + '" width="' + sealW + '" height="' + ((rBallCenter - 2) - (rInnerRace - 3)) + '" fill="url(#' + fillId + ')" stroke="' + sStroke + '" stroke-width="0.9" stroke-linejoin="miter" />';
        }

        sideViewSvg +=
          shadowSide(rOut) +
          sideBacking(rOut, rBore) +
          '<path d="' + angOuterTop + '" fill="url(#' + gSteelSide + ')" stroke="' + steelStroke + '" stroke-width="1.1" stroke-linejoin="miter" />' +
          '<path d="' + angOuterBot + '" fill="url(#' + gSteelSide + ')" stroke="' + steelStroke + '" stroke-width="1.1" stroke-linejoin="miter" />' +
          '<path d="' + angInnerTop + '" fill="url(#' + gSteelSide + ')" stroke="' + steelStroke + '" stroke-width="1.1" stroke-linejoin="miter" />' +
          '<path d="' + angInnerBot + '" fill="url(#' + gSteelSide + ')" stroke="' + steelStroke + '" stroke-width="1.1" stroke-linejoin="miter" />' +
          '<line x1="' + (sLeft - 6) + '" y1="' + cy + '" x2="' + (sRight + 6) + '" y2="' + cy + '" stroke="' + centerLineCol + '" stroke-width="0.9" stroke-dasharray="4 3" />' +
          '<circle cx="' + sx + '" cy="' + (cy - rBallCenter) + '" r="' + rBall + '" fill="url(#' + gBall + ')" stroke="' + steelStroke + '" stroke-width="1" />' +
          '<circle cx="' + sx + '" cy="' + (cy + rBallCenter) + '" r="' + rBall + '" fill="url(#' + gBall + ')" stroke="' + steelStroke + '" stroke-width="1" />' +
          '<line x1="' + (sx - 13) + '" y1="' + (cy - rBallCenter + 9) + '" x2="' + (sx + 13) + '" y2="' + (cy - rBallCenter - 9) + '" stroke="#334155" stroke-width="1.2" stroke-dasharray="2.5 2" />' +
          '<line x1="' + (sx - 13) + '" y1="' + (cy + rBallCenter - 9) + '" x2="' + (sx + 13) + '" y2="' + (cy + rBallCenter + 9) + '" stroke="#334155" stroke-width="1.2" stroke-dasharray="2.5 2" />' +
          sideClosureSvg;
      } else if (ballSubType === "self_aligning") {
        const saBallY = 38;
        const saBallR = 8.5;
        const saEdgeY = 42;
        const saSphereR = 46;
        const saOuterTop =
          "M " + sLeft + " " + (cy - rOut) +
          " H " + sRight +
          " V " + (cy - saEdgeY) +
          " A " + saSphereR + " " + saSphereR + " 0 0 0 " + sLeft + " " + (cy - saEdgeY) + " Z";
        const saOuterBot =
          "M " + sLeft + " " + (cy + rOut) +
          " H " + sRight +
          " V " + (cy + saEdgeY) +
          " A " + saSphereR + " " + saSphereR + " 0 0 1 " + sLeft + " " + (cy + saEdgeY) + " Z";
        const saInnerTop =
          "M " + sLeft + " " + (cy - rBore) +
          " H " + sRight +
          " V " + (cy - 31) +
          " Q " + (sx + 10) + " " + (cy - 28.5) + " " + (sx + 2) + " " + (cy - 32.5) +
          " H " + (sx - 2) +
          " Q " + (sx - 10) + " " + (cy - 28.5) + " " + sLeft + " " + (cy - 31) + " Z";
        const saInnerBot =
          "M " + sLeft + " " + (cy + rBore) +
          " H " + sRight +
          " V " + (cy + 31) +
          " Q " + (sx + 10) + " " + (cy + 28.5) + " " + (sx + 2) + " " + (cy + 32.5) +
          " H " + (sx - 2) +
          " Q " + (sx - 10) + " " + (cy + 28.5) + " " + sLeft + " " + (cy + 31) + " Z";

        if (has2RS || has2Z) {
          const fillId = has2RS ? gRubber : gShield;
          const sStroke = has2RS ? "#111827" : steelStroke;
          const sealW = 2.4;
          const sealTopY = cy - saEdgeY;
          const sealH = saEdgeY - 31;
          sideClosureSvg =
            '<rect x="' + (sLeft + 0.8) + '" y="' + sealTopY + '" width="' + sealW + '" height="' + sealH + '" fill="url(#' + fillId + ')" stroke="' + sStroke + '" stroke-width="0.8" stroke-linejoin="miter" />' +
            '<rect x="' + (sRight - 0.8 - sealW) + '" y="' + sealTopY + '" width="' + sealW + '" height="' + sealH + '" fill="url(#' + fillId + ')" stroke="' + sStroke + '" stroke-width="0.8" stroke-linejoin="miter" />' +
            '<rect x="' + (sLeft + 0.8) + '" y="' + (cy + 31) + '" width="' + sealW + '" height="' + sealH + '" fill="url(#' + fillId + ')" stroke="' + sStroke + '" stroke-width="0.8" stroke-linejoin="miter" />' +
            '<rect x="' + (sRight - 0.8 - sealW) + '" y="' + (cy + 31) + '" width="' + sealW + '" height="' + sealH + '" fill="url(#' + fillId + ')" stroke="' + sStroke + '" stroke-width="0.8" stroke-linejoin="miter" />';
        }

        sideViewSvg +=
          shadowSide(rOut) +
          sideBacking(rOut, rBore) +
          '<path d="' + saOuterTop + '" fill="url(#' + gSteelSide + ')" stroke="' + steelStroke + '" stroke-width="1.1" stroke-linejoin="miter" />' +
          '<path d="' + saOuterBot + '" fill="url(#' + gSteelSide + ')" stroke="' + steelStroke + '" stroke-width="1.1" stroke-linejoin="miter" />' +
          '<path d="' + saInnerTop + '" fill="url(#' + gSteelSide + ')" stroke="' + steelStroke + '" stroke-width="1.1" stroke-linejoin="miter" />' +
          '<path d="' + saInnerBot + '" fill="url(#' + gSteelSide + ')" stroke="' + steelStroke + '" stroke-width="1.1" stroke-linejoin="miter" />' +
          '<line x1="' + (sLeft - 6) + '" y1="' + cy + '" x2="' + (sRight + 6) + '" y2="' + cy + '" stroke="' + centerLineCol + '" stroke-width="0.9" stroke-dasharray="4 3" />' +
          '<circle cx="' + (sx - 10) + '" cy="' + (cy - saBallY) + '" r="' + saBallR + '" fill="url(#' + gBall + ')" stroke="' + steelStroke + '" stroke-width="1" />' +
          '<circle cx="' + (sx + 10) + '" cy="' + (cy - saBallY) + '" r="' + saBallR + '" fill="url(#' + gBall + ')" stroke="' + steelStroke + '" stroke-width="1" />' +
          '<circle cx="' + (sx - 10) + '" cy="' + (cy + saBallY) + '" r="' + saBallR + '" fill="url(#' + gBall + ')" stroke="' + steelStroke + '" stroke-width="1" />' +
          '<circle cx="' + (sx + 10) + '" cy="' + (cy + saBallY) + '" r="' + saBallR + '" fill="url(#' + gBall + ')" stroke="' + steelStroke + '" stroke-width="1" />' +
          sideClosureSvg;
      } else if (ballSubType === "double_angular") {
        const daBallY = 38;
        const daBallR = 8.5;
        const daOuterTop =
          "M " + sLeft + " " + (cy - rOut) +
          " H " + sRight +
          " V " + (cy - 43) +
          " H " + (sRight - 3) +
          " Q " + (sx + 10) + " " + (cy - 49.5) + " " + (sx + 2) + " " + (cy - 41) +
          " H " + (sx - 2) +
          " Q " + (sx - 10) + " " + (cy - 49.5) + " " + (sLeft + 3) + " " + (cy - 43) +
          " H " + sLeft + " Z";
        const daOuterBot =
          "M " + sLeft + " " + (cy + rOut) +
          " H " + sRight +
          " V " + (cy + 43) +
          " H " + (sRight - 3) +
          " Q " + (sx + 10) + " " + (cy + 49.5) + " " + (sx + 2) + " " + (cy + 41) +
          " H " + (sx - 2) +
          " Q " + (sx - 10) + " " + (cy + 49.5) + " " + (sLeft + 3) + " " + (cy + 43) +
          " H " + sLeft + " Z";
        const daInnerTop =
          "M " + sLeft + " " + (cy - rBore) +
          " H " + sRight +
          " V " + (cy - 33) +
          " H " + (sRight - 3) +
          " Q " + (sx + 10) + " " + (cy - 26.5) + " " + (sx + 2) + " " + (cy - 35) +
          " H " + (sx - 2) +
          " Q " + (sx - 10) + " " + (cy - 26.5) + " " + (sLeft + 3) + " " + (cy - 33) +
          " H " + sLeft + " Z";
        const daInnerBot =
          "M " + sLeft + " " + (cy + rBore) +
          " H " + sRight +
          " V " + (cy + 33) +
          " H " + (sRight - 3) +
          " Q " + (sx + 10) + " " + (cy + 26.5) + " " + (sx + 2) + " " + (cy + 35) +
          " H " + (sx - 2) +
          " Q " + (sx - 10) + " " + (cy + 26.5) + " " + (sLeft + 3) + " " + (cy + 33) +
          " H " + sLeft + " Z";

        if (has2RS || has2Z) {
          const fillId = has2RS ? gRubber : gShield;
          const sStroke = has2RS ? "#111827" : steelStroke;
          const sealW = 2.4;
          sideClosureSvg =
            '<rect x="' + (sLeft + 0.8) + '" y="' + (cy - 43) + '" width="' + sealW + '" height="10" fill="url(#' + fillId + ')" stroke="' + sStroke + '" stroke-width="0.8" stroke-linejoin="miter" />' +
            '<rect x="' + (sRight - 0.8 - sealW) + '" y="' + (cy - 43) + '" width="' + sealW + '" height="10" fill="url(#' + fillId + ')" stroke="' + sStroke + '" stroke-width="0.8" stroke-linejoin="miter" />' +
            '<rect x="' + (sLeft + 0.8) + '" y="' + (cy + 33) + '" width="' + sealW + '" height="10" fill="url(#' + fillId + ')" stroke="' + sStroke + '" stroke-width="0.8" stroke-linejoin="miter" />' +
            '<rect x="' + (sRight - 0.8 - sealW) + '" y="' + (cy + 33) + '" width="' + sealW + '" height="10" fill="url(#' + fillId + ')" stroke="' + sStroke + '" stroke-width="0.8" stroke-linejoin="miter" />';
        }

        sideViewSvg +=
          shadowSide(rOut) +
          sideBacking(rOut, rBore) +
          '<path d="' + daOuterTop + '" fill="url(#' + gSteelSide + ')" stroke="' + steelStroke + '" stroke-width="1.1" stroke-linejoin="miter" />' +
          '<path d="' + daOuterBot + '" fill="url(#' + gSteelSide + ')" stroke="' + steelStroke + '" stroke-width="1.1" stroke-linejoin="miter" />' +
          '<path d="' + daInnerTop + '" fill="url(#' + gSteelSide + ')" stroke="' + steelStroke + '" stroke-width="1.1" stroke-linejoin="miter" />' +
          '<path d="' + daInnerBot + '" fill="url(#' + gSteelSide + ')" stroke="' + steelStroke + '" stroke-width="1.1" stroke-linejoin="miter" />' +
          '<line x1="' + (sLeft - 6) + '" y1="' + cy + '" x2="' + (sRight + 6) + '" y2="' + cy + '" stroke="' + centerLineCol + '" stroke-width="0.9" stroke-dasharray="4 3" />' +
          '<circle cx="' + (sx - 10) + '" cy="' + (cy - daBallY) + '" r="' + daBallR + '" fill="url(#' + gBall + ')" stroke="' + steelStroke + '" stroke-width="1" />' +
          '<circle cx="' + (sx + 10) + '" cy="' + (cy - daBallY) + '" r="' + daBallR + '" fill="url(#' + gBall + ')" stroke="' + steelStroke + '" stroke-width="1" />' +
          '<circle cx="' + (sx - 10) + '" cy="' + (cy + daBallY) + '" r="' + daBallR + '" fill="url(#' + gBall + ')" stroke="' + steelStroke + '" stroke-width="1" />' +
          '<circle cx="' + (sx + 10) + '" cy="' + (cy + daBallY) + '" r="' + daBallR + '" fill="url(#' + gBall + ')" stroke="' + steelStroke + '" stroke-width="1" />' +
          '<line x1="' + (sx - 15) + '" y1="' + (cy - daBallY + 7) + '" x2="' + (sx - 5) + '" y2="' + (cy - daBallY - 7) + '" stroke="#334155" stroke-width="1.2" stroke-dasharray="2.5 2" />' +
          '<line x1="' + (sx + 5) + '" y1="' + (cy - daBallY - 7) + '" x2="' + (sx + 15) + '" y2="' + (cy - daBallY + 7) + '" stroke="#334155" stroke-width="1.2" stroke-dasharray="2.5 2" />' +
          '<line x1="' + (sx - 15) + '" y1="' + (cy + daBallY - 7) + '" x2="' + (sx - 5) + '" y2="' + (cy + daBallY + 7) + '" stroke="#334155" stroke-width="1.2" stroke-dasharray="2.5 2" />' +
          '<line x1="' + (sx + 5) + '" y1="' + (cy + daBallY + 7) + '" x2="' + (sx + 15) + '" y2="' + (cy + daBallY - 7) + '" stroke="#334155" stroke-width="1.2" stroke-dasharray="2.5 2" />' +
          sideClosureSvg;
      } else {
        if (has2RS) {
          sideClosureSvg =
            '<rect x="' + (sLeft + 4) + '" y="' + (cy - rOuterRace) + '" width="4" height="' + (rOuterRace - rInnerRace) + '" fill="url(#' + gRubber + ')" stroke="#111827" stroke-width="0.9" stroke-linejoin="miter" />' +
            '<rect x="' + (sRight - 8) + '" y="' + (cy - rOuterRace) + '" width="4" height="' + (rOuterRace - rInnerRace) + '" fill="url(#' + gRubber + ')" stroke="#111827" stroke-width="0.9" stroke-linejoin="miter" />' +
            '<rect x="' + (sLeft + 4) + '" y="' + (cy + rInnerRace) + '" width="4" height="' + (rOuterRace - rInnerRace) + '" fill="url(#' + gRubber + ')" stroke="#111827" stroke-width="0.9" stroke-linejoin="miter" />' +
            '<rect x="' + (sRight - 8) + '" y="' + (cy + rInnerRace) + '" width="4" height="' + (rOuterRace - rInnerRace) + '" fill="url(#' + gRubber + ')" stroke="#111827" stroke-width="0.9" stroke-linejoin="miter" />';
        } else if (has2Z) {
          sideClosureSvg =
            '<rect x="' + (sLeft + 4) + '" y="' + (cy - rOuterRace) + '" width="3.5" height="' + (rOuterRace - rInnerRace) + '" fill="url(#' + gShield + ')" stroke="' + steelStroke + '" stroke-width="0.9" stroke-linejoin="miter" />' +
            '<rect x="' + (sRight - 7.5) + '" y="' + (cy - rOuterRace) + '" width="3.5" height="' + (rOuterRace - rInnerRace) + '" fill="url(#' + gShield + ')" stroke="' + steelStroke + '" stroke-width="0.9" stroke-linejoin="miter" />' +
            '<rect x="' + (sLeft + 4) + '" y="' + (cy + rInnerRace) + '" width="3.5" height="' + (rOuterRace - rInnerRace) + '" fill="url(#' + gShield + ')" stroke="' + steelStroke + '" stroke-width="0.9" stroke-linejoin="miter" />' +
            '<rect x="' + (sRight - 7.5) + '" y="' + (cy + rInnerRace) + '" width="3.5" height="' + (rOuterRace - rInnerRace) + '" fill="url(#' + gShield + ')" stroke="' + steelStroke + '" stroke-width="0.9" stroke-linejoin="miter" />';
        }

        sideViewSvg +=
          shadowSide(rOut) +
          sideBacking(rOut, rBore) +
          '<rect x="' + sLeft + '" y="' + (cy - rOut) + '" width="' + (swHalf * 2) + '" height="' + (rOut - rOuterRace) + '" fill="url(#' + gSteelSide + ')" stroke="' + steelStroke + '" stroke-width="1.1" stroke-linejoin="miter" />' +
          '<rect x="' + sLeft + '" y="' + (cy + rOuterRace) + '" width="' + (swHalf * 2) + '" height="' + (rOut - rOuterRace) + '" fill="url(#' + gSteelSide + ')" stroke="' + steelStroke + '" stroke-width="1.1" stroke-linejoin="miter" />' +
          '<rect x="' + sLeft + '" y="' + (cy - rInnerRace) + '" width="' + (swHalf * 2) + '" height="' + (rInnerRace - rBore) + '" fill="url(#' + gSteelSide + ')" stroke="' + steelStroke + '" stroke-width="1.1" stroke-linejoin="miter" />' +
          '<rect x="' + sLeft + '" y="' + (cy + rBore) + '" width="' + (swHalf * 2) + '" height="' + (rInnerRace - rBore) + '" fill="url(#' + gSteelSide + ')" stroke="' + steelStroke + '" stroke-width="1.1" stroke-linejoin="miter" />' +
          '<line x1="' + (sLeft - 6) + '" y1="' + cy + '" x2="' + (sRight + 6) + '" y2="' + cy + '" stroke="' + centerLineCol + '" stroke-width="0.9" stroke-dasharray="4 3" />' +
          '<circle cx="' + sx + '" cy="' + (cy - rBallCenter) + '" r="' + rBall + '" fill="url(#' + gBall + ')" stroke="' + steelStroke + '" stroke-width="1" />' +
          '<circle cx="' + sx + '" cy="' + (cy + rBallCenter) + '" r="' + rBall + '" fill="url(#' + gBall + ')" stroke="' + steelStroke + '" stroke-width="1" />' +
          sideClosureSvg;
      }
    } else if (family === "cylindrical") {
      let cylFrontRollers = "";
      for (let k = 0; k < 10; k++) {
        const deg = k * 36;
        cylFrontRollers +=
          '<rect x="' + (cx - 7) + '" y="' + (cy - rBallCenter - 7) + '" width="14" height="14" rx="2.5" ' +
            'transform="rotate(' + deg + ' ' + cx + ' ' + cy + ')" ' +
            'fill="url(#' + gRollerH + ')" stroke="' + steelStroke + '" stroke-width="1" stroke-linejoin="miter" />';
      }
      frontViewSvg +=
        shadowFront(rOut) +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + rOut + '" fill="url(#' + gOuterRing + ')" stroke="' + steelStroke + '" stroke-width="1.2" />' +
        outerHighlightArc(rOut) +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + rOuterRace + '" fill="url(#' + gRaceway + ')" stroke="' + steelStroke + '" stroke-width="1" />' +
        cylFrontRollers +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + rInnerRace + '" fill="url(#' + gInnerRing + ')" stroke="' + steelStroke + '" stroke-width="1.1" />' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + rBore + '" fill="url(#' + gBore + ')" stroke="' + steelStroke + '" stroke-width="1.2" />';

      const cylLen = 24;
      const cylX = sx - 12;
      const cylH = rOuterRace - rInnerRace;
      sideViewSvg +=
        shadowSide(rOut) +
        sideBacking(rOut, rBore) +
        '<rect x="' + sLeft + '" y="' + (cy - rOut) + '" width="' + (swHalf * 2) + '" height="' + (rOut - rOuterRace) + '" fill="url(#' + gSteelSide + ')" stroke="' + steelStroke + '" stroke-width="1.1" stroke-linejoin="miter" />' +
        '<rect x="' + sLeft + '" y="' + (cy + rOuterRace) + '" width="' + (swHalf * 2) + '" height="' + (rOut - rOuterRace) + '" fill="url(#' + gSteelSide + ')" stroke="' + steelStroke + '" stroke-width="1.1" stroke-linejoin="miter" />' +
        '<rect x="' + sLeft + '" y="' + (cy - rInnerRace) + '" width="' + (swHalf * 2) + '" height="' + (rInnerRace - rBore) + '" fill="url(#' + gSteelSide + ')" stroke="' + steelStroke + '" stroke-width="1.1" stroke-linejoin="miter" />' +
        '<rect x="' + sLeft + '" y="' + (cy + rBore) + '" width="' + (swHalf * 2) + '" height="' + (rInnerRace - rBore) + '" fill="url(#' + gSteelSide + ')" stroke="' + steelStroke + '" stroke-width="1.1" stroke-linejoin="miter" />' +
        '<line x1="' + (sLeft - 6) + '" y1="' + cy + '" x2="' + (sRight + 6) + '" y2="' + cy + '" stroke="' + centerLineCol + '" stroke-width="0.9" stroke-dasharray="4 3" />' +
        '<rect x="' + cylX + '" y="' + (cy - rOuterRace) + '" width="' + cylLen + '" height="' + cylH + '" fill="url(#' + gRollerV + ')" stroke="' + steelStroke + '" stroke-width="1.1" stroke-linejoin="miter" />' +
        '<rect x="' + cylX + '" y="' + (cy + rInnerRace) + '" width="' + cylLen + '" height="' + cylH + '" fill="url(#' + gRollerV + ')" stroke="' + steelStroke + '" stroke-width="1.1" stroke-linejoin="miter" />' +
        '<line x1="' + cylX + '" y1="' + (cy - rBallCenter) + '" x2="' + (cylX + cylLen) + '" y2="' + (cy - rBallCenter) + '" stroke="' + steelStroke + '" stroke-width="0.7" opacity="0.55" />' +
        '<line x1="' + cylX + '" y1="' + (cy + rBallCenter) + '" x2="' + (cylX + cylLen) + '" y2="' + (cy + rBallCenter) + '" stroke="' + steelStroke + '" stroke-width="0.7" opacity="0.55" />';
    } else if (family === "tapered") {
      let tapFrontRollers = "";
      for (let k = 0; k < 10; k++) {
        const deg = k * 36;
        const pts = [
          (cx - 8) + "," + (cy - rOuterRace + 3),
          (cx + 8) + "," + (cy - rOuterRace + 3),
          (cx + 5) + "," + (cy - rInnerRace - 3),
          (cx - 5) + "," + (cy - rInnerRace - 3)
        ].join(" ");
        tapFrontRollers +=
          '<polygon points="' + pts + '" transform="rotate(' + deg + ' ' + cx + ' ' + cy + ')" ' +
            'fill="url(#' + gRollerH + ')" stroke="' + steelStroke + '" stroke-width="1" stroke-linejoin="miter" />';
      }
      frontViewSvg +=
        shadowFront(rOut) +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + rOut + '" fill="url(#' + gOuterRing + ')" stroke="' + steelStroke + '" stroke-width="1.2" />' +
        outerHighlightArc(rOut) +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + rOuterRace + '" fill="url(#' + gRaceway + ')" stroke="' + steelStroke + '" stroke-width="1" />' +
        tapFrontRollers +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + rInnerRace + '" fill="url(#' + gInnerRing + ')" stroke="' + steelStroke + '" stroke-width="1.1" />' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + rBore + '" fill="url(#' + gBore + ')" stroke="' + steelStroke + '" stroke-width="1.2" />';

      const cupTopPts = sLeft + "," + (cy - rOut) + " " + sRight + "," + (cy - rOut) + " " + sRight + "," + (cy - rOuterRace + 4) + " " + sLeft + "," + (cy - rOuterRace - 5);
      const cupBotPts = sLeft + "," + (cy + rOut) + " " + sRight + "," + (cy + rOut) + " " + sRight + "," + (cy + rOuterRace - 4) + " " + sLeft + "," + (cy + rOuterRace + 5);

      const coneTopPts = sLeft + "," + (cy - rBore) + " " + sRight + "," + (cy - rBore) + " " + sRight + "," + (cy - rInnerRace - 3) + " " + sLeft + "," + (cy - rInnerRace - 7);
      const coneBotPts = sLeft + "," + (cy + rBore) + " " + sRight + "," + (cy + rBore) + " " + sRight + "," + (cy + rInnerRace + 3) + " " + sLeft + "," + (cy + rInnerRace + 7);

      const rollerTopPts = (sLeft + 6) + "," + (cy - rOuterRace - 4) + " " + (sRight - 6) + "," + (cy - rOuterRace + 3) + " " + (sRight - 6) + "," + (cy - rInnerRace - 3) + " " + (sLeft + 6) + "," + (cy - rInnerRace - 6);
      const rollerBotPts = (sLeft + 6) + "," + (cy + rOuterRace + 4) + " " + (sRight - 6) + "," + (cy + rOuterRace - 3) + " " + (sRight - 6) + "," + (cy + rInnerRace + 3) + " " + (sLeft + 6) + "," + (cy + rInnerRace + 6);

      sideViewSvg +=
        shadowSide(rOut) +
        sideBacking(rOut, rBore) +
        '<polygon points="' + cupTopPts + '" fill="url(#' + gSteelSide + ')" stroke="' + steelStroke + '" stroke-width="1.1" stroke-linejoin="miter" />' +
        '<polygon points="' + cupBotPts + '" fill="url(#' + gSteelSide + ')" stroke="' + steelStroke + '" stroke-width="1.1" stroke-linejoin="miter" />' +
        '<polygon points="' + coneTopPts + '" fill="url(#' + gSteelSide + ')" stroke="' + steelStroke + '" stroke-width="1.1" stroke-linejoin="miter" />' +
        '<polygon points="' + coneBotPts + '" fill="url(#' + gSteelSide + ')" stroke="' + steelStroke + '" stroke-width="1.1" stroke-linejoin="miter" />' +
        '<line x1="' + (sLeft - 6) + '" y1="' + cy + '" x2="' + (sRight + 6) + '" y2="' + cy + '" stroke="' + centerLineCol + '" stroke-width="0.9" stroke-dasharray="4 3" />' +
        '<polygon points="' + rollerTopPts + '" fill="url(#' + gRollerV + ')" stroke="' + steelStroke + '" stroke-width="1.1" stroke-linejoin="miter" />' +
        '<polygon points="' + rollerBotPts + '" fill="url(#' + gRollerV + ')" stroke="' + steelStroke + '" stroke-width="1.1" stroke-linejoin="miter" />';
    } else if (family === "spherical") {
      let sphFrontRollers = "";
      for (let k = 0; k < 10; k++) {
        const deg = k * 36;
        sphFrontRollers +=
          '<ellipse cx="' + cx + '" cy="' + (cy - rBallCenter) + '" rx="6.5" ry="10.5" ' +
            'transform="rotate(' + deg + ' ' + cx + ' ' + cy + ')" ' +
            'fill="url(#' + gRollerH + ')" stroke="' + steelStroke + '" stroke-width="1" />';
      }
      frontViewSvg +=
        shadowFront(rOut) +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + rOut + '" fill="url(#' + gOuterRing + ')" stroke="' + steelStroke + '" stroke-width="1.2" />' +
        outerHighlightArc(rOut) +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + rOuterRace + '" fill="url(#' + gRaceway + ')" stroke="' + steelStroke + '" stroke-width="1" />' +
        sphFrontRollers +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + rInnerRace + '" fill="url(#' + gInnerRing + ')" stroke="' + steelStroke + '" stroke-width="1.1" />' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + rBore + '" fill="url(#' + gBore + ')" stroke="' + steelStroke + '" stroke-width="1.2" />';

      const sphOuterTop =
        'M ' + sLeft + ' ' + (cy - rOut) +
        ' L ' + sRight + ' ' + (cy - rOut) +
        ' L ' + sRight + ' ' + (cy - rOuterRace + 3) +
        ' Q ' + sx + ' ' + (cy - rOuterRace - 8) + ' ' + sLeft + ' ' + (cy - rOuterRace + 3) + ' Z';
      const sphOuterBot =
        'M ' + sLeft + ' ' + (cy + rOut) +
        ' L ' + sRight + ' ' + (cy + rOut) +
        ' L ' + sRight + ' ' + (cy + rOuterRace - 3) +
        ' Q ' + sx + ' ' + (cy + rOuterRace + 8) + ' ' + sLeft + ' ' + (cy + rOuterRace - 3) + ' Z';

      const sphInnerTop =
        'M ' + sLeft + ' ' + (cy - rBore) +
        ' L ' + sRight + ' ' + (cy - rBore) +
        ' L ' + sRight + ' ' + (cy - rInnerRace + 1) +
        ' L ' + (sx + 3) + ' ' + (cy - rInnerRace - 4) +
        ' L ' + (sx - 3) + ' ' + (cy - rInnerRace - 4) +
        ' L ' + sLeft + ' ' + (cy - rInnerRace + 1) + ' Z';
      const sphInnerBot =
        'M ' + sLeft + ' ' + (cy + rBore) +
        ' L ' + sRight + ' ' + (cy + rBore) +
        ' L ' + sRight + ' ' + (cy + rInnerRace - 1) +
        ' L ' + (sx + 3) + ' ' + (cy + rInnerRace + 4) +
        ' L ' + (sx - 3) + ' ' + (cy + rInnerRace + 4) +
        ' L ' + sLeft + ' ' + (cy + rInnerRace - 1) + ' Z';

      const lx = sx - 10;
      const rx = sx + 10;
      const ty = cy - rBallCenter;
      const by = cy + rBallCenter;
      sideViewSvg +=
        shadowSide(rOut) +
        sideBacking(rOut, rBore) +
        '<path d="' + sphOuterTop + '" fill="url(#' + gSteelSide + ')" stroke="' + steelStroke + '" stroke-width="1.1" stroke-linejoin="miter" />' +
        '<path d="' + sphOuterBot + '" fill="url(#' + gSteelSide + ')" stroke="' + steelStroke + '" stroke-width="1.1" stroke-linejoin="miter" />' +
        '<path d="' + sphInnerTop + '" fill="url(#' + gSteelSide + ')" stroke="' + steelStroke + '" stroke-width="1.1" stroke-linejoin="miter" />' +
        '<path d="' + sphInnerBot + '" fill="url(#' + gSteelSide + ')" stroke="' + steelStroke + '" stroke-width="1.1" stroke-linejoin="miter" />' +
        '<line x1="' + (sLeft - 6) + '" y1="' + cy + '" x2="' + (sRight + 6) + '" y2="' + cy + '" stroke="' + centerLineCol + '" stroke-width="0.9" stroke-dasharray="4 3" />' +
        '<ellipse cx="' + lx + '" cy="' + ty + '" rx="7" ry="10.5" transform="rotate(-14 ' + lx + ' ' + ty + ')" fill="url(#' + gRollerH + ')" stroke="' + steelStroke + '" stroke-width="1" />' +
        '<ellipse cx="' + rx + '" cy="' + ty + '" rx="7" ry="10.5" transform="rotate(14 ' + rx + ' ' + ty + ')" fill="url(#' + gRollerH + ')" stroke="' + steelStroke + '" stroke-width="1" />' +
        '<ellipse cx="' + lx + '" cy="' + by + '" rx="7" ry="10.5" transform="rotate(14 ' + lx + ' ' + by + ')" fill="url(#' + gRollerH + ')" stroke="' + steelStroke + '" stroke-width="1" />' +
        '<ellipse cx="' + rx + '" cy="' + by + '" rx="7" ry="10.5" transform="rotate(-14 ' + rx + ' ' + by + ')" fill="url(#' + gRollerH + ')" stroke="' + steelStroke + '" stroke-width="1" />';
    } else if (family === "thrust") {
      let thrBalls = "";
      for (let k = 0; k < 10; k++) {
        const ang = (k * 36) * Math.PI / 180;
        const bx = (cx + rBallCenter * Math.cos(ang)).toFixed(2);
        const by = (cy + rBallCenter * Math.sin(ang)).toFixed(2);
        thrBalls +=
          '<circle cx="' + bx + '" cy="' + by + '" r="8.5" fill="url(#' + gBall + ')" stroke="' + steelStroke + '" stroke-width="1" />';
      }
      frontViewSvg +=
        shadowFront(rOut) +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + rOut + '" fill="url(#' + gOuterRing + ')" stroke="' + steelStroke + '" stroke-width="1.2" />' +
        outerHighlightArc(rOut) +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + (rOut - 9) + '" fill="none" stroke="' + steelStroke + '" stroke-width="0.9" opacity="0.65" />' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + rOuterRace + '" fill="url(#' + gRaceway + ')" stroke="' + steelStroke + '" stroke-width="1" />' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + rBallCenter + '" fill="none" stroke="#CBD5E1" stroke-width="0.9" stroke-dasharray="3 3" opacity="0.7" />' +
        thrBalls +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + rInnerRace + '" fill="url(#' + gInnerRing + ')" stroke="' + steelStroke + '" stroke-width="1.1" />' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + rBore + '" fill="url(#' + gBore + ')" stroke="' + steelStroke + '" stroke-width="1.2" />';

      const washerW = 12;
      const rWasherIn = rBore + 2;
      const washerH = rOut - rWasherIn;
      sideViewSvg +=
        shadowSide(rOut) +
        sideBacking(rOut, rBore) +
        '<rect x="' + sLeft + '" y="' + (cy - rOut) + '" width="' + washerW + '" height="' + washerH + '" fill="url(#' + gSteelSide + ')" stroke="' + steelStroke + '" stroke-width="1.1" stroke-linejoin="miter" />' +
        '<rect x="' + sLeft + '" y="' + (cy + rWasherIn) + '" width="' + washerW + '" height="' + washerH + '" fill="url(#' + gSteelSide + ')" stroke="' + steelStroke + '" stroke-width="1.1" stroke-linejoin="miter" />' +
        '<rect x="' + (sRight - washerW) + '" y="' + (cy - rOut) + '" width="' + washerW + '" height="' + washerH + '" fill="url(#' + gSteelSide + ')" stroke="' + steelStroke + '" stroke-width="1.1" stroke-linejoin="miter" />' +
        '<rect x="' + (sRight - washerW) + '" y="' + (cy + rWasherIn) + '" width="' + washerW + '" height="' + washerH + '" fill="url(#' + gSteelSide + ')" stroke="' + steelStroke + '" stroke-width="1.1" stroke-linejoin="miter" />' +
        '<line x1="' + (sLeft - 6) + '" y1="' + cy + '" x2="' + (sRight + 6) + '" y2="' + cy + '" stroke="' + centerLineCol + '" stroke-width="0.9" stroke-dasharray="4 3" />' +
        '<circle cx="' + sx + '" cy="' + (cy - rBallCenter) + '" r="9.5" fill="url(#' + gBall + ')" stroke="' + steelStroke + '" stroke-width="1" />' +
        '<circle cx="' + sx + '" cy="' + (cy + rBallCenter) + '" r="9.5" fill="url(#' + gBall + ')" stroke="' + steelStroke + '" stroke-width="1" />';
    } else if (family === "needle") {
      const nOut = 64;
      const nOuterRace = 55;
      const nNeedleCenter = 48.5;
      const nNeedleR = 3.2;
      const nInnerRace = 42;
      const nBore = 33;

      let needlesSvg = "";
      for (let k = 0; k < 24; k++) {
        const ang = (k * 15) * Math.PI / 180;
        const nx = (cx + nNeedleCenter * Math.cos(ang)).toFixed(2);
        const ny = (cy + nNeedleCenter * Math.sin(ang)).toFixed(2);
        needlesSvg +=
          '<circle cx="' + nx + '" cy="' + ny + '" r="' + nNeedleR + '" fill="url(#' + gBall + ')" stroke="' + steelStroke + '" stroke-width="0.8" />';
      }
      frontViewSvg +=
        shadowFront(nOut) +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + nOut + '" fill="url(#' + gNeedleOuter + ')" stroke="' + steelStroke + '" stroke-width="1.2" />' +
        outerHighlightArc(nOut) +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + nOuterRace + '" fill="url(#' + gNeedleRaceway + ')" stroke="' + steelStroke + '" stroke-width="1" />' +
        needlesSvg +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + nInnerRace + '" fill="url(#' + gNeedleInner + ')" stroke="' + steelStroke + '" stroke-width="1.1" />' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + nBore + '" fill="url(#' + gBore + ')" stroke="' + steelStroke + '" stroke-width="1.2" />';

      const nSideLen = 34;
      const nSideX = sx - 17;
      const nRollerH = 6.5;
      sideViewSvg +=
        shadowSide(nOut) +
        sideBacking(nOut, nBore) +
        '<rect x="' + sLeft + '" y="' + (cy - nOut) + '" width="' + (swHalf * 2) + '" height="' + (nOut - nOuterRace) + '" fill="url(#' + gSteelSide + ')" stroke="' + steelStroke + '" stroke-width="1.1" stroke-linejoin="miter" />' +
        '<rect x="' + sLeft + '" y="' + (cy + nOuterRace) + '" width="' + (swHalf * 2) + '" height="' + (nOut - nOuterRace) + '" fill="url(#' + gSteelSide + ')" stroke="' + steelStroke + '" stroke-width="1.1" stroke-linejoin="miter" />' +
        '<rect x="' + sLeft + '" y="' + (cy - nInnerRace) + '" width="' + (swHalf * 2) + '" height="' + (nInnerRace - nBore) + '" fill="url(#' + gSteelSide + ')" stroke="' + steelStroke + '" stroke-width="1.1" stroke-linejoin="miter" />' +
        '<rect x="' + sLeft + '" y="' + (cy + nBore) + '" width="' + (swHalf * 2) + '" height="' + (nInnerRace - nBore) + '" fill="url(#' + gSteelSide + ')" stroke="' + steelStroke + '" stroke-width="1.1" stroke-linejoin="miter" />' +
        '<line x1="' + (sLeft - 6) + '" y1="' + cy + '" x2="' + (sRight + 6) + '" y2="' + cy + '" stroke="' + centerLineCol + '" stroke-width="0.9" stroke-dasharray="4 3" />' +
        '<rect x="' + nSideX + '" y="' + (cy - nOuterRace + 3) + '" width="' + nSideLen + '" height="' + nRollerH + '" fill="url(#' + gRollerV + ')" stroke="' + steelStroke + '" stroke-width="1" stroke-linejoin="miter" />' +
        '<rect x="' + nSideX + '" y="' + (cy + nInnerRace + 3) + '" width="' + nSideLen + '" height="' + nRollerH + '" fill="url(#' + gRollerV + ')" stroke="' + steelStroke + '" stroke-width="1" stroke-linejoin="miter" />';
    } else {
      /* Neutral (none): outer ring and inner ring only, no rolling elements */
      frontViewSvg +=
        shadowFront(rOut) +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + rOut + '" fill="url(#' + gOuterRing + ')" stroke="' + steelStroke + '" stroke-width="1.2" />' +
        outerHighlightArc(rOut) +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + rOuterRace + '" fill="url(#' + gRaceway + ')" stroke="' + steelStroke + '" stroke-width="1" />' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + rInnerRace + '" fill="url(#' + gInnerRing + ')" stroke="' + steelStroke + '" stroke-width="1.1" />' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + rBore + '" fill="url(#' + gBore + ')" stroke="' + steelStroke + '" stroke-width="1.2" />';

      sideViewSvg +=
        shadowSide(rOut) +
        sideBacking(rOut, rBore) +
        '<rect x="' + sLeft + '" y="' + (cy - rOut) + '" width="' + (swHalf * 2) + '" height="' + (rOut - rOuterRace) + '" fill="url(#' + gSteelSide + ')" stroke="' + steelStroke + '" stroke-width="1.1" stroke-linejoin="miter" />' +
        '<rect x="' + sLeft + '" y="' + (cy + rOuterRace) + '" width="' + (swHalf * 2) + '" height="' + (rOut - rOuterRace) + '" fill="url(#' + gSteelSide + ')" stroke="' + steelStroke + '" stroke-width="1.1" stroke-linejoin="miter" />' +
        '<rect x="' + sLeft + '" y="' + (cy - rInnerRace) + '" width="' + (swHalf * 2) + '" height="' + (rInnerRace - rBore) + '" fill="url(#' + gSteelSide + ')" stroke="' + steelStroke + '" stroke-width="1.1" stroke-linejoin="miter" />' +
        '<rect x="' + sLeft + '" y="' + (cy + rBore) + '" width="' + (swHalf * 2) + '" height="' + (rInnerRace - rBore) + '" fill="url(#' + gSteelSide + ')" stroke="' + steelStroke + '" stroke-width="1.1" stroke-linejoin="miter" />' +
        '<line x1="' + (sLeft - 6) + '" y1="' + cy + '" x2="' + (sRight + 6) + '" y2="' + cy + '" stroke="' + centerLineCol + '" stroke-width="0.9" stroke-dasharray="4 3" />';
    }

    /* Separate info lines below drawing (never starting with |, omit empty values) */
    const reqColor = "#10302A";
    const optColor = "#0F3B33";
    const missingColor = "#64748B";
    const infoStartY = cy + rOut + 24;

    const infoEntries = [];
    infoEntries.push({
      text: typeLineText,
      color: (detected.family === "none" && !isChosen) ? missingColor : reqColor
    });

    if (bearingNumber) {
      infoEntries.push({
        text: numberKind === "Part number" ? ("Part No: " + bearingNumber) : ("Number: " + bearingNumber),
        color: reqColor
      });
    }
    if (suffixes.length > 0) {
      infoEntries.push({
        text: "Suffixes: " + suffixes.join(" "),
        color: optColor
      });
    }
    if (has2RS || has2Z) {
      const closureParts = [];
      if (has2RS) closureParts.push("Rubber seals (2RS)");
      if (has2Z) closureParts.push("Metal shields (2Z)");
      infoEntries.push({
        text: "Closure: " + closureParts.join(", "),
        color: optColor
      });
    }
    if (brand) {
      infoEntries.push({
        text: "Brand: " + brand,
        color: optColor
      });
    }

    const renderedInfoLines = [];
    infoEntries.forEach(function (entry) {
      wrapLines(entry.text, 56).forEach(function (line) {
        renderedInfoLines.push({ text: line, color: entry.color });
      });
    });

    const infoSvg = renderedInfoLines.map(function (item, idx) {
      const y = infoStartY + idx * 17;
      return (
        '<text x="190" y="' + y + '" text-anchor="middle" font-size="11.5" font-weight="700" fill="' + item.color + '">' +
          esc(item.text) +
        '</text>'
      );
    }).join("");

    const totalHeight = infoStartY + Math.max(1, renderedInfoLines.length) * 17 + 10;

    return (
      '<svg viewBox="0 0 380 ' + totalHeight + '" data-bearing-family="' + esc(family) + '" shape-rendering="geometricPrecision" role="img" aria-label="Bearing technical drawing">' +
        defsSvg +
        '<rect x="0" y="0" width="380" height="' + totalHeight + '" fill="#FFFFFF" />' +
        topSvg +
        '<g class="bolt-shape-animate">' +
          frontViewSvg +
          sideViewSvg +
        '</g>' +
        infoSvg +
      '</svg>'
    );
  },

  /* Draw the Bearing screen */
  renderScreen: function (container, goBack) {
    const mod = this;

    function makeOptionsHtml(items, placeholderText, includeOther) {
      const opts = placeholderText ? ['<option value="">' + placeholderText + '</option>'] : [];
      items.forEach(function (item) {
        opts.push('<option value="' + item + '">' + item + '</option>');
      });
      if (includeOther) {
        opts.push('<option value="__OTHER__">Other (type it)</option>');
      }
      return opts.join("");
    }

    container.innerHTML =
      '<style>' +
        '@media (max-width: 700px) {' +
          '.item-drawing-card .drawing-frame svg[data-bearing-family] {' +
            'width: 100%;' +
            'height: auto;' +
            'max-height: 34vh;' +
          '}' +
        '}' +
      '</style>' +
      '<div class="item-header card-stagger" style="--card-index: 0;">' +
        '<button type="button" class="back-btn" id="brg-back-btn" aria-label="Back to Rules">' +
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
            '<button type="button" class="btn-secondary" id="brg-rebuild-btn">Rebuild</button>' +
            '<button type="button" class="btn-primary" id="brg-copy-btn">Copy</button>' +
          '</div>' +
        '</div>' +

        '<textarea id="brg-name-box" class="name-textarea" rows="2" aria-label="SAP Short Text" autocapitalize="characters" spellcheck="false" placeholder="PICK FIELDS BELOW TO BUILD NAME..."></textarea>' +

        '<div class="name-meta-row">' +
          '<span id="brg-char-counter" class="char-counter">0 / 40</span>' +
          '<p id="brg-missing-note" class="missing-note"></p>' +
        '</div>' +
      '</section>' +

      '<section class="card name-card card-stagger" style="--card-index: 2;">' +
        '<div class="name-card-top">' +
          '<h2 class="name-card-title">Long text</h2>' +
          '<div class="name-actions">' +
            '<button type="button" class="btn-secondary" id="brg-long-rebuild-btn">Rebuild</button>' +
            '<button type="button" class="btn-primary" id="brg-long-copy-btn">Copy</button>' +
          '</div>' +
        '</div>' +

        '<textarea id="brg-long-box" class="name-textarea long-textarea" rows="4" aria-label="Long text" placeholder="Pick fields below to build long text..."></textarea>' +
        '<div id="brg-warnings-box" style="display:none; background:#FEF2F2; border:1px solid #FECACA; color:#B91C1C; padding:8px 12px; border-radius:6px; margin-top:8px; font-size:13px; font-weight:500;" role="alert"></div>' +
      '</section>' +

      '<section class="card name-card card-stagger" style="--card-index: 3;">' +
        '<div class="name-card-top">' +
          '<h2 class="name-card-title">Drawing &amp; 3D View</h2>' +
        '</div>' +
        '<div style="display: flex; gap: 1rem; flex-wrap: wrap;">' +
          '<div style="flex: 1; min-width: 260px;">' +
            '<div style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.35rem;">2D Drawing</div>' +
            '<div id="brg-drawing-frame" class="drawing-frame"></div>' +
          '</div>' +
          '<div style="flex: 1; min-width: 260px; display: flex; flex-direction: column;">' +
            '<div style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.35rem;">3D Interactive View (Rotate &amp; Zoom)</div>' +
            '<div style="position: relative; flex: 1; min-height: 240px; background: #0b1311; border-radius: 8px; overflow: hidden; border: 1px solid var(--card-border);">' +
              '<div id="brg-3d-canvas-container" style="width: 100%; height: 100%; min-height: 240px;"></div>' +
              '<div id="brg-3d-error" style="position: absolute; inset: 0; padding: 1rem; color: #f87171; font-size: 0.85rem; background: rgba(15,23,42,0.95); display: none; z-index: 10; overflow: auto;"></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<details style="border-top: 1px solid var(--border-color, #E2E8F0); margin-top: 14px; padding-top: 12px;" ' + ((typeof window !== "undefined" && window.innerWidth > 700) ? 'open' : '') + '>' +
          '<summary class="brg-decoder-summary">Code decoder</summary>' +
          '<div id="brg-decoder-box" style="background:#0F172A; color:#E2E8F0; padding:12px 16px; border-radius:8px; font-size:13.5px; font-family:monospace; line-height:1.6; max-height: 25vh; overflow-y: auto; margin-top: 6px;" aria-live="polite">Type a bearing number to decode</div>' +
        '</details>' +
        '<style>' +
          'details summary::-webkit-details-marker { display: none; }' +
          '.brg-decoder-summary {' +
            'list-style: none;' +
            'position: relative;' +
            'padding-right: 24px;' +
            'cursor: pointer;' +
            'min-height: 40px;' +
            'height: 40px;' +
            'display: flex;' +
            'align-items: center;' +
            'font-size: 13px;' +
            'font-weight: 700;' +
            'color: var(--text-muted);' +
            'letter-spacing: 0.01em;' +
            'user-select: none;' +
          '}' +
          '.brg-decoder-summary::after {' +
            'content: "";' +
            'position: absolute;' +
            'right: 8px;' +
            'top: 50%;' +
            'transform: translateY(-50%) rotate(0deg);' +
            'width: 0;' +
            'height: 0;' +
            'border-left: 5px solid transparent;' +
            'border-right: 5px solid transparent;' +
            'border-top: 6px solid var(--text-muted, #64748B);' +
            'transition: transform 0.2s ease;' +
          '}' +
          'details[open] .brg-decoder-summary::after {' +
            'transform: translateY(-50%) rotate(180deg);' +
          '}' +
        '</style>' +
      '</section>' +

      '<section class="card add-export-card card-stagger" style="--card-index: 4;">' +
        '<button type="button" class="btn-primary add-export-btn" id="brg-add-export-btn">Add to export list</button>' +
        '<p id="brg-export-feedback" class="add-export-feedback is-hidden" role="status" aria-live="polite"></p>' +
      '</section>' +

      '<section class="card card-stagger" style="--card-index: 5;">' +
        '<div class="fields-grid">' +
          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="brg-number-kind">Number kind</label>' +
              '<span class="field-tag is-required">Required</span>' +
            '</div>' +
            '<select id="brg-number-kind" class="field-control">' +
              '<option value="ISO number" selected>ISO number</option>' +
              '<option value="Part number">Part number</option>' +
            '</select>' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="brg-number">Bearing number</label>' +
              '<span class="field-tag is-required">Required</span>' +
            '</div>' +
            '<input id="brg-number" type="text" class="field-control" placeholder="e.g. 6307 or NU 2312" />' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="brg-suffix1">Suffix 1</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<select id="brg-suffix1" class="field-control">' +
              makeOptionsHtml(mod.lists.suffix, "Select suffix 1", true) +
            '</select>' +
            '<input id="brg-suffix1-other" type="text" class="field-control" style="display: none;" placeholder="Type suffix, e.g. NR" />' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="brg-suffix2">Suffix 2</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<select id="brg-suffix2" class="field-control">' +
              makeOptionsHtml(mod.lists.suffix, "Select suffix 2", true) +
            '</select>' +
            '<input id="brg-suffix2-other" type="text" class="field-control" style="display: none;" placeholder="Type suffix, e.g. W33" />' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="brg-suffix3">Suffix 3</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<select id="brg-suffix3" class="field-control">' +
              makeOptionsHtml(mod.lists.suffix, "Select suffix 3", true) +
            '</select>' +
            '<input id="brg-suffix3-other" type="text" class="field-control" style="display: none;" placeholder="Type suffix" />' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="brg-brand">Brand</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<select id="brg-brand" class="field-control">' +
              makeOptionsHtml(mod.lists.brand, "Select brand", true) +
            '</select>' +
            '<input id="brg-brand-other" type="text" class="field-control" style="display: none;" placeholder="Type brand, e.g. KOYO" />' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="brg-drawing-type">Drawing type</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<select id="brg-drawing-type" class="field-control">' +
              '<option value="Auto" selected>Auto</option>' +
              makeOptionsHtml(mod.lists.drawingType.slice(1), "", false) +
            '</select>' +
          '</div>' +
        '</div>' +
      '</section>';

    const backBtn = document.getElementById("brg-back-btn");
    const nameBox = document.getElementById("brg-name-box");
    const charCounter = document.getElementById("brg-char-counter");
    const missingNote = document.getElementById("brg-missing-note");
    const rebuildBtn = document.getElementById("brg-rebuild-btn");
    const copyBtn = document.getElementById("brg-copy-btn");
    const longBox = document.getElementById("brg-long-box");
    const warningsBox = document.getElementById("brg-warnings-box");
    const longRebuildBtn = document.getElementById("brg-long-rebuild-btn");
    const longCopyBtn = document.getElementById("brg-long-copy-btn");
    const drawingFrame = document.getElementById("brg-drawing-frame");
    const addExportBtn = document.getElementById("brg-add-export-btn");
    const exportFeedback = document.getElementById("brg-export-feedback");
    const decoderBox = document.getElementById("brg-decoder-box");

    const inputs = {
      numberKind: document.getElementById("brg-number-kind"),
      bearingNumber: document.getElementById("brg-number"),
      suffix1: document.getElementById("brg-suffix1"),
      suffix1Other: document.getElementById("brg-suffix1-other"),
      suffix2: document.getElementById("brg-suffix2"),
      suffix2Other: document.getElementById("brg-suffix2-other"),
      suffix3: document.getElementById("brg-suffix3"),
      suffix3Other: document.getElementById("brg-suffix3-other"),
      brand: document.getElementById("brg-brand"),
      brandOther: document.getElementById("brg-brand-other"),
      drawingType: document.getElementById("brg-drawing-type")
    };

    function syncConditionalControls() {
      inputs.suffix1Other.style.display = inputs.suffix1.value === "__OTHER__" ? "" : "none";
      inputs.suffix2Other.style.display = inputs.suffix2.value === "__OTHER__" ? "" : "none";
      inputs.suffix3Other.style.display = inputs.suffix3.value === "__OTHER__" ? "" : "none";
      inputs.brandOther.style.display = inputs.brand.value === "__OTHER__" ? "" : "none";
    }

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
      const canvasContainer = document.getElementById("brg-3d-canvas-container");
      const errorEl = document.getElementById("brg-3d-error");
      if (canvasContainer && typeof window.renderSculta3D === "function") {
        const values = readFieldValues();
        const dims = mod.getDimensions(values.bearingNumber);
        window.renderSculta3D(mod.id, values, canvasContainer, errorEl, dims);
      }
    }

    function updateDecoder() {
      if (!decoderBox) return;
      const values = readFieldValues();
      const lines = mod.decodeBearingCode(values);
      if (lines && lines.length > 0) {
        decoderBox.innerHTML = lines.map(function (l) {
          return String(l).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
        }).join("<br>");
      } else {
        decoderBox.innerHTML = "Type a bearing number to decode";
      }
    }

    function rebuildShortFromFields() {
      syncConditionalControls();
      nameBox.value = mod.buildShortText(readFieldValues());
      updateStatusDisplay();
      updateDrawing();
      updateDecoder();
      clearExportFeedback();
    }

    function rebuildLongFromFields() {
      syncConditionalControls();
      const res = mod.buildLongTextAndWarnings(readFieldValues());
      longBox.value = res.longText;
      if (warningsBox) {
        if (res.warnings.length > 0) {
          warningsBox.style.display = "";
          warningsBox.innerHTML = res.warnings.map(function (w) {
            return "⚠️ " + String(w).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
          }).join("<br>");
        } else {
          warningsBox.style.display = "none";
          warningsBox.innerHTML = "";
        }
      }
      updateDecoder();
    }

    function rebuildAllFromFields() {
      rebuildShortFromFields();
      rebuildLongFromFields();
      updateDecoder();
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
      if (key === "drawingType") {
        el.addEventListener("input", updateDrawing);
        el.addEventListener("change", updateDrawing);
      } else {
        el.addEventListener("input", rebuildAllFromFields);
        el.addEventListener("change", rebuildAllFromFields);
      }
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
