/* =========================================================
   QS FIND-A-CODE READER & MATCHER
   Separate from item drawings (items/*.js).
   Ports the Python SAP material classification & parsing
   reference, adds Bolt/Screw thread & pitch reading, stores
   the parsed list in IndexedDB (never localStorage or server),
   and provides Exact / Near / Check-this-one / fuzzy search.
   ========================================================= */
(function (root) {
  "use strict";

  const DB_NAME = "qs_find_code_db_v1";
  const DB_VERSION = 1;
  const STORE_NAME = "catalog";
  const RECORD_KEY = "current";

  let memoryCatalog = null;

  /* Order matters: first match wins (exact port of Python TYPES) */
  const TYPES = [
    ["SPARE ASSEMBLY / DRAWING", /^(SFG|FG|CON)\d/],
    ["T-bolt clamp", /T[- ]?BOLT.*CLAMP/],
    ["U-bolt", /\bU[- ]?BOLT/],
    ["Stauff / pipe clamp", /STAUFF|PIPE CLAMP/],
    ["Bearing", /^(?!.*\b(PIN|HOUSING|COVER|SEAT|SLEEVE|CAP|PULLER|SPACER)\b).*\bBEARING/],
    ["O-ring", /\bO[- ]?RINGS?\b/],
    ["Oil / other seal", /\bSEALS?\b/],
    ["Screw", /\bSCREWS?\b(?!.*(DRIVER|PUMP|COMPRESSOR|CONVEYOR))/],
    ["Bolt", /BOLTS?\b/],
    ["Washer", /^(?!.*\bBOLT).*\bWASHERS?\b/],
    ["Nut", /^(?!.*\bBOLT).*\bNUTS?\b/],
    ["Hose clamp", /HOSE.*CLAMP/],
    ["Hose joint", /HOSE (JOINT|FITTING)|FERRULE JOINT/],
    ["Hose", /\bHOSE\b/],
    ["Cable lug / accessory", /\bCABLE\b.*\b(LUG|TIE|GLAND|TUBE|TRAY|JOINT)|SHRINK/],
    ["Cable", /\bCABLE\b/],
    ["Elbow", /\bELBOW/],
    ["Nipple / socket", /\b(NIPPLE|SOCKET)\b(?!.*(SPANNER|WRENCH|HEAD CAP))/],
    ["Reducer (pipe)", /\bREDUCER\b/],
    ["Tee", /\bTEE\b(?!TH)/],
    ["Pipe union", /\bUNION\b/],
    ["Pipe", /\bPIPE\b/],
    ["Valve", /\bVALVE/],
    ["Drill bit", /DRILL ?BIT/],
    ["Sand paper", /SAND ?PAPER|EMERY/],
    ["Shaft key", /\bSHAFT KEY|\bPARALLEL KEY/]
  ];

  /* Exact port of Python NEED */
  const NEED = {
    "Hose clamp": ["size"],
    "Bolt": ["material", "head", "dia", "len", "grade"],
    "Screw": ["dia", "len"],
    "Nut": ["material", "dia"],
    "Washer": ["material", "dia"],
    "Bearing": ["number"],
    "O-ring": ["size"],
    "Oil / other seal": ["size"],
    "Hose": ["size"],
    "Cable": ["size"],
    "Elbow": ["material", "size"],
    "Nipple / socket": ["material", "size"],
    "Reducer (pipe)": ["material", "size"],
    "Tee": ["material", "size"],
    "Pipe union": ["material", "size"],
    "Pipe": ["material", "size"],
    "Hose joint": ["size"],
    "T-bolt clamp": ["size"],
    "U-bolt": ["size"],
    "Stauff / pipe clamp": ["size"],
    "Drill bit": ["size"]
  };

  const ALLOWED_MTYPS = { ERSA: true, HIBE: true, NLAG: true };

  const STATUS_LIST = [
    "Read",
    "Missing info",
    "Long text disagrees",
    "No rule yet",
    "Excluded"
  ];

  const MAT_PATTERNS = [
    ["SS", /\bSS|STAINLESS/],
    ["GI", /\bGI\b|GALVANI/],
    ["MS", /\bMS\b|MILD STEEL|CARBON STEEL/],
    ["BRASS", /BRASS/],
    ["COPPER", /COPPER/],
    ["PVC", /\bPVC/],
    ["HT", /\bHT\b|HIGH TENSILE/]
  ];

  const N_PAT = "\\d+(?:\\.\\d+)?";
  const FR_PAT = "(?:\\d+[-.]\\d+/\\d+|\\d+ \\d/\\d|\\d+/\\d+|\\d+(?:\\.\\d+)?)";

  const RX_DO_NOT_USE = /DO ?N.?T ?USE|OBSOLETE/;
  const RX_DIA_M = /\bM ?(\d{1,2}(?:\.\d)?)(?!\d)/;
  const RX_DIA_X = /(?<![\d.])(\d{1,2}) ?[X*] ?\d{2,3}(?!\d)/;
  const RX_LEN = /\d ?(?:MM)? ?[X*] ?(\d{2,4})(?!\d)/;
  const RX_GRADE = /GRADE ?:? ?(\d{1,2}\.\d)|\bG ?(8\.8|10\.9|12\.9)|\b(8\.8|10\.9|12\.9)\b|\b(A[24]-\d0)/;

  const RX_THREAD_FULL = /\bFULL(?:LY)?[\s-]*(?:THD|THREAD(?:ED)?|TH)\b|\bFULL(?=\s*(?:[,;)/-]|G?\d+\.\d|A[24]-|$))/;
  const RX_THREAD_HALF = /\bHALF(?:[\s-]*(?:THD|THREAD(?:ED)?|TH))?\b(?!\s*(?:INCH|ROUND|MOON|SET|SIZE|PIPE|RING|COUPLING|BUSH|SLEEVE|CLAMP))/;
  const RX_THREAD_QTR = /\b(?:QTR|QUARTER)(?:[\s-]*(?:THD|THREAD(?:ED)?|TH))?\b/;

  const RX_PITCH_EXPLICIT = /\bPITCH\s*[:=-]?\s*(\d(?:\.\d{1,2})?)(?:\s*MM)?\b|\bP\s*[:=]\s*(\d(?:\.\d{1,2})?)(?:\s*MM)?\b/;
  const RX_PITCH_M_L_P = /\bM ?\d{1,2}(?:\.\d)?\s*[X*×]\s*\d{2,4}\s*[X*×]\s*(\d(?:\.\d{1,2})?)(?![\d.])/;
  const RX_PITCH_M_P_L = /\bM ?\d{1,2}(?:\.\d)?\s*[X*×]\s*(\d(?:\.\d{1,2})?)\s*[X*×]\s*\d{2,4}(?![\d.])/;
  const RX_PITCH_M_DEC = /\bM ?\d{1,2}(?:\.\d)?\s*[X*×]\s*(\d\.\d{1,2})(?![\d.])/;
  const RX_PITCH_SUFFIX = /\b(\d(?:\.\d{1,2})?)\s*(?:MM\s*)?P(?:ITCH)?\b/;

  const RX_BEARING = /\b((?:NU|NJ|NN|HK|NA|NK|UCF|UCP|UCFL|UCT|QJ|SN|GE)[ -]?\d{2,5}[A-Z0-9/.-]*|\d{4,6}(?:[- /]?[A-Z0-9]{1,6})?)\b/;
  const RX_CABLE = /(\d+(?:\.\d+)?) ?MM2? ?[X*] ?(\d+) ?C/;

  const RX_SIZE_MULTI = new RegExp(
    FR_PAT + ' ?(?:"|\'\'|MM)? ?[X*×] ?' + FR_PAT +
    '(?: ?(?:"|\'\'|MM)? ?[X*×] ?' + FR_PAT + ')*(?: ?(?:"|\'\'|MM\\b))?'
  );
  const RX_SIZE_UNIT = new RegExp('(\\d+[- .]\\d/\\d+|\\d+/\\d+|' + N_PAT + ') ?("|\'\'|INCH|MM2?\\b)');
  const RX_SIZE_PREFIX = /(?:ID|OD|DN|DIA|SIZE)\W{0,3}(\d+(?:[./]\d+)*)/;
  const RX_SIZE_FRAC = /(\d+\.\d\/\d|\d\/\d)/;

  const HEAD_WORDS = ["ALLEN", "HEX", "ANCHOR", "STUD"];

  const TYPE_TO_MODULE = {
    "Bolt": "bolt",
    "Screw": "screw",
    "Nut": "nut",
    "Washer": "washer",
    "Bearing": "bearing",
    "Cable": "cable",
    "Hose": "hose",
    "Elbow": "elbow",
    "Nipple / socket": "nipple",
    "Reducer (pipe)": "reducer",
    "Tee": "tee",
    "Pipe union": "union",
    "Pipe": "pipe",
    "Hose joint": "hosejoint",
    "T-bolt clamp": "tboltclamp",
    "U-bolt": "ubolt",
    "Stauff / pipe clamp": "stauffclamp",
    "Drill bit": "drillbit",
    "Sand paper": "sandpaper",
    "Shaft key": "shaftkey"
  };

  function getSelectableTypes() {
    const names = TYPES.map(function (pair) { return pair[0]; });
    names.push("Other");
    return names;
  }

  function mat(s) {
    for (let i = 0; i < MAT_PATTERNS.length; i++) {
      if (MAT_PATTERNS[i][1].test(s)) return MAT_PATTERNS[i][0];
    }
    return undefined;
  }

  function parseThread(s) {
    if (RX_THREAD_FULL.test(s)) return "FULL THD";
    if (RX_THREAD_HALF.test(s)) return "HALF THD";
    if (RX_THREAD_QTR.test(s)) return "QTR THD";
    return undefined;
  }

  function parsePitch(s) {
    function okPitch(raw) {
      if (!raw) return undefined;
      const val = parseFloat(raw);
      if (!isFinite(val) || val <= 0 || val > 6) return undefined;
      return String(val);
    }
    let m = s.match(RX_PITCH_EXPLICIT);
    if (m) {
      const p = okPitch(m[1] || m[2]);
      if (p) return p;
    }
    m = s.match(RX_PITCH_M_L_P);
    if (m) {
      const p = okPitch(m[1]);
      if (p) return p;
    }
    m = s.match(RX_PITCH_M_P_L);
    if (m) {
      const p = okPitch(m[1]);
      if (p) return p;
    }
    m = s.match(RX_PITCH_M_DEC);
    if (m) {
      const p = okPitch(m[1]);
      if (p) return p;
    }
    m = s.match(RX_PITCH_SUFFIX);
    if (m) {
      const p = okPitch(m[1]);
      if (p) return p;
    }
    return undefined;
  }

  function fast(s) {
    const o = {};
    let m = s.match(RX_DIA_M) || s.match(RX_DIA_X);
    if (m) o.dia = "M" + m[1];
    m = s.match(RX_LEN);
    if (m) o.len = m[1];
    m = s.match(RX_GRADE);
    if (m) {
      for (let i = 1; i < m.length; i++) {
        if (m[i]) {
          o.grade = m[i];
          break;
        }
      }
    }
    return o;
  }

  function parse(t, s) {
    const o = {};
    const mt = mat(s);
    if (mt) o.material = mt;

    if (t === "Bolt" || t === "Screw" || t === "Nut" || t === "Washer") {
      Object.assign(o, fast(s));
      if (t === "Nut" || t === "Washer") {
        delete o.len;
      }
      if (t === "Bolt") {
        for (let i = 0; i < HEAD_WORDS.length; i++) {
          if (s.indexOf(HEAD_WORDS[i]) !== -1) {
            o.head = HEAD_WORDS[i];
            break;
          }
        }
      } else if (t === "Screw") {
        const screwHeads = [
          ["ALLEN", /\bALLEN\b|\bSOCKET\s+HEAD\b/],
          ["GRUB", /\bGRUB\b/],
          ["CSK", /\bCSK\b|\bCOUNTERSUNK\b/],
          ["PAN", /\bPAN\b/],
          ["PH", /\bPH\b|\bPHILLIPS\b/],
          ["SD", /\bSD\b|\bSELF[\s-]+DRILL/],
          ["ST", /\bST\b|\bSELF[\s-]+TAP/],
          ["SP", /\bSP\b/],
          ["SET", /\bSET\b/],
          ["LOCKING", /\bLOCKING\b/]
        ];
        for (let i = 0; i < screwHeads.length; i++) {
          if (screwHeads[i][1].test(s)) {
            o.head = screwHeads[i][0];
            break;
          }
        }
      }
      if (t === "Bolt" || t === "Screw") {
        const th = parseThread(s);
        if (th) o.thread = th;
        const pt = parsePitch(s);
        if (pt) o.pitch = pt;
      }
    } else if (t === "Bearing") {
      const m = s.match(RX_BEARING);
      if (m) o.number = m[1];
    } else if (t === "Cable") {
      const m = s.match(RX_CABLE);
      if (m) o.size = m[1] + "MM2 X " + m[2] + "C";
    } else {
      let m = s.match(RX_SIZE_MULTI);
      if (m) {
        o.size = m[0];
      } else {
        m = s.match(RX_SIZE_UNIT) || s.match(RX_SIZE_PREFIX) || s.match(RX_SIZE_FRAC);
        if (m) o.size = m[0];
      }
    }
    return o;
  }

  /* Match headers by name (case-insensitive, trimmed, single-spaced) */
  function detectHeaders(headers) {
    const norm = headers.map(function (h) {
      return String(h == null ? "" : h).trim().toLowerCase().replace(/[\s_-]+/g, " ");
    });

    function findCol(exactNames, fallbackFn) {
      for (let e = 0; e < exactNames.length; e++) {
        const target = exactNames[e];
        for (let i = 0; i < norm.length; i++) {
          if (norm[i] === target) return i;
        }
      }
      if (fallbackFn) {
        for (let i = 0; i < norm.length; i++) {
          if (fallbackFn(norm[i])) return i;
        }
      }
      return -1;
    }

    const matCol = findCol(["material", "matnr", "material number", "material no", "material code"]);
    const descCol = findCol(["material description", "maktx", "short text", "material description (max 40 char)"]);
    const mtypCol = findCol(["mtyp", "mtype", "mtart", "material type"]);
    const matlGroupCol = findCol(["matl group", "material group", "matkl", "mat group"]);
    const longTextCol = findCol(["long text", "longtext", "basic data text"], function (h) {
      return h.indexOf("long text") !== -1 || h.indexOf("longtext") !== -1;
    });

    const missing = [];
    if (matCol === -1) missing.push("Material");
    if (descCol === -1) missing.push("Material Description");
    if (mtypCol === -1) missing.push("MTyp");

    return {
      mat: matCol,
      desc: descCol,
      mtyp: mtypCol,
      matlGroup: matlGroupCol,
      longText: longTextCol,
      missing: missing
    };
  }

  function classifyType(upperDesc) {
    for (let i = 0; i < TYPES.length; i++) {
      if (TYPES[i][0] === "Bolt" && /\bWASHERS?\b.*\bFOR\b.*\bBOLTS?\b/.test(upperDesc)) {
        return "Washer";
      }
      if (TYPES[i][1].test(upperDesc)) return TYPES[i][0];
    }
    return "Other";
  }

  function numEq(a, b) {
    const na = parseFloat(String(a || "").replace(/^M/i, ""));
    const nb = parseFloat(String(b || "").replace(/^M/i, ""));
    return isFinite(na) && isFinite(nb) && na === nb;
  }

  function parseRecord(raw) {
    const dText = String(raw.d || "").trim();
    const lText = String(raw.l || "").trim();
    const d = dText.toUpperCase();
    const L = lText.toUpperCase();
    const mtyp = raw.t == null ? "" : String(raw.t).trim().toUpperCase();
    const matlGroup = raw.g == null ? "" : String(raw.g).trim();

    let t = "";
    let st = "";
    let o = {};
    let lo = {};
    let note = "";
    let fromlong = [];
    let conflict = [];
    let optConflict = [];
    let miss = [];

    if (RX_DO_NOT_USE.test(d)) {
      t = "DO NOT USE";
      st = "Excluded";
      o = {};
    } else if (!ALLOWED_MTYPS[mtyp]) {
      t = "NOT A SPARE (" + (raw.t == null ? "" : String(raw.t).trim()) + ")";
      st = "Excluded";
      o = {};
    } else {
      t = classifyType(d);
      if (NEED[t]) {
        o = parse(t, d);
        lo = L ? parse(t, L) : {};
        if (t === "Bolt" || t === "Screw") {
          ["dia", "len"].forEach(function (k) {
            if (o[k] !== undefined && lo[k] !== undefined && !numEq(o[k], lo[k])) {
              conflict.push(k);
            }
          });
          if (o.thread !== undefined && lo.thread !== undefined && o.thread !== lo.thread) {
            optConflict.push("thread");
          }
          if (o.pitch !== undefined && lo.pitch !== undefined && !numEq(o.pitch, lo.pitch)) {
            optConflict.push("pitch");
          }
        }
        if (conflict.length === 0) {
          NEED[t].forEach(function (k) {
            if (o[k] === undefined && lo[k] !== undefined) {
              o[k] = lo[k];
              fromlong.push(k);
            }
          });
          if (t === "Bolt" || t === "Screw") {
            if (o.thread === undefined && lo.thread !== undefined) {
              o.thread = lo.thread;
              fromlong.push("thread");
            }
            if (o.pitch === undefined && lo.pitch !== undefined) {
              o.pitch = lo.pitch;
              fromlong.push("pitch");
            }
          }
        }
        miss = NEED[t].filter(function (k) { return o[k] === undefined; });
        st = conflict.length > 0 ? "Long text disagrees" : (miss.length > 0 ? "Missing info" : "Read");
        const parts = [];
        if (conflict.length > 0) parts.push("differs: " + conflict.join(", "));
        if (optConflict.length > 0) parts.push("long text differs: " + optConflict.join(", "));
        if (miss.length > 0) parts.push("missing: " + miss.join(", "));
        if (fromlong.length > 0) parts.push("from long text: " + fromlong.join(", "));
        note = parts.join("; ");
      } else {
        st = "No rule yet";
        note = "";
      }
    }

    return {
      m: String(raw.m || "").trim(),
      d: dText,
      t: mtyp || String(raw.t || "").trim(),
      g: matlGroup,
      l: lText,
      type: t,
      st: st,
      o: o,
      lo: lo,
      note: note,
      fromlong: fromlong,
      conflict: conflict,
      optConflict: optConflict,
      miss: miss
    };
  }

  function processRows(headers, dataRows, fileName) {
    const colMap = detectHeaders(headers);
    if (colMap.missing.length > 0) {
      throw new Error(
        "Missing required column(s): " + colMap.missing.join(", ") +
        ". Expected headers: Material, Material Description, MTyp, Matl Group, Long Text."
      );
    }

    const byMat = new Map();
    let rawCount = 0;

    for (let i = 0; i < dataRows.length; i++) {
      const r = dataRows[i];
      if (!r) continue;
      const matVal = r[colMap.mat];
      if (matVal === undefined || matVal === null || String(matVal).trim() === "") continue;
      const m = String(matVal).trim();
      if (m === "Material") continue;
      rawCount++;

      const desc = colMap.desc >= 0 ? String(r[colMap.desc] == null ? "" : r[colMap.desc]).trim() : "";
      const mtyp = colMap.mtyp >= 0 ? String(r[colMap.mtyp] == null ? "" : r[colMap.mtyp]).trim() : "";
      const matlGrp = colMap.matlGroup >= 0 ? String(r[colMap.matlGroup] == null ? "" : r[colMap.matlGroup]).trim() : "";
      const longTxt = colMap.longText >= 0 ? String(r[colMap.longText] == null ? "" : r[colMap.longText]).trim() : "";

      if (!byMat.has(m)) {
        byMat.set(m, {
          m: m,
          d: desc,
          t: mtyp,
          g: matlGrp,
          l: longTxt
        });
      } else {
        const existing = byMat.get(m);
        /* Keep first non-empty Long Text per material number */
        if (!existing.l && longTxt) {
          existing.l = longTxt;
        }
      }
    }

    const items = [];
    const countsByStatus = {
      "Read": 0,
      "Missing info": 0,
      "Long text disagrees": 0,
      "No rule yet": 0,
      "Excluded": 0
    };
    const countsByType = {};

    byMat.forEach(function (rawItem) {
      const rec = parseRecord(rawItem);
      items.push(rec);
      countsByStatus[rec.st] = (countsByStatus[rec.st] || 0) + 1;
      if (!countsByType[rec.type]) {
        countsByType[rec.type] = {
          type: rec.type,
          total: 0,
          "Read": 0,
          "Missing info": 0,
          "Long text disagrees": 0,
          "No rule yet": 0,
          "Excluded": 0
        };
      }
      countsByType[rec.type].total++;
      countsByType[rec.type][rec.st]++;
    });

    return {
      key: RECORD_KEY,
      updatedAt: new Date().toISOString(),
      fileName: fileName || "SAP_Material_List.xlsx",
      rowCount: rawCount,
      uniqueCount: items.length,
      duplicateRowsMerged: Math.max(0, rawCount - items.length),
      headers: headers.slice(),
      columnMap: {
        mat: colMap.mat >= 0 ? headers[colMap.mat] : "",
        desc: colMap.desc >= 0 ? headers[colMap.desc] : "",
        mtyp: colMap.mtyp >= 0 ? headers[colMap.mtyp] : "",
        matlGroup: colMap.matlGroup >= 0 ? headers[colMap.matlGroup] : "",
        longText: colMap.longText >= 0 ? headers[colMap.longText] : ""
      },
      countsByStatus: countsByStatus,
      countsByType: countsByType,
      items: items
    };
  }

  /* ----- IndexedDB persistence (device-only, never localStorage/server) ----- */
  function openDb() {
    return new Promise(function (resolve, reject) {
      if (typeof indexedDB === "undefined") {
        reject(new Error("IndexedDB not available"));
        return;
      }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = function () {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: "key" });
        }
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error || new Error("IndexedDB open failed")); };
    });
  }

  function saveCatalog(catalog) {
    memoryCatalog = catalog;
    return openDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        const tx = db.transaction(STORE_NAME, "readwrite");
        const store = tx.objectStore(STORE_NAME);
        store.put(catalog);
        tx.oncomplete = function () {
          db.close();
          resolve({ savedToIndexedDB: true });
        };
        tx.onerror = function () {
          db.close();
          reject(tx.error || new Error("IndexedDB write failed"));
        };
      });
    }).catch(function () {
      return { savedToIndexedDB: false };
    });
  }

  function loadCatalog() {
    return openDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        const tx = db.transaction(STORE_NAME, "readonly");
        const store = tx.objectStore(STORE_NAME);
        const req = store.get(RECORD_KEY);
        req.onsuccess = function () {
          db.close();
          const val = req.result || memoryCatalog || null;
          memoryCatalog = val;
          resolve(val);
        };
        req.onerror = function () {
          db.close();
          reject(req.error || new Error("IndexedDB read failed"));
        };
      });
    }).catch(function () {
      return memoryCatalog || null;
    });
  }

  function clearCatalog() {
    memoryCatalog = null;
    return openDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        const tx = db.transaction(STORE_NAME, "readwrite");
        const store = tx.objectStore(STORE_NAME);
        store.delete(RECORD_KEY);
        tx.oncomplete = function () {
          db.close();
          resolve({ clearedFromIndexedDB: true });
        };
        tx.onerror = function () {
          db.close();
          reject(tx.error || new Error("IndexedDB delete failed"));
        };
      });
    }).catch(function () {
      return { clearedFromIndexedDB: false };
    });
  }

  /* ----- Normalization helpers for matching ----- */
  function normGrade(v) {
    return String(v || "").trim().toUpperCase().replace(/\s+/g, "").replace(/^G(?=\d)/, "");
  }

  function normDia(v) {
    const s = String(v || "").trim().toUpperCase().replace(/\s+/g, "");
    if (!s) return "";
    const m = s.match(/^M?(\d+(?:\.\d+)?)$/);
    return m ? ("M" + parseFloat(m[1])) : s;
  }

  function normNumStr(v) {
    const n = parseFloat(String(v || "").trim());
    return isFinite(n) ? String(n) : String(v || "").trim().toUpperCase();
  }

  function normThread(v) {
    const s = String(v || "").trim().toUpperCase();
    if (!s) return "";
    if (s.indexOf("FULL") === 0) return "FULL THD";
    if (s.indexOf("HALF") === 0) return "HALF THD";
    if (s.indexOf("QTR") === 0 || s.indexOf("QUARTER") === 0) return "QTR THD";
    return s;
  }

  function normSize(v) {
    let s = String(v || "").trim().toUpperCase();
    if (!s) return "";
    s = s.replace(/''/g, '"');
    s = s.replace(/INCH(ES)?\b/g, '"');
    s = s.replace(/×/g, "X").replace(/\*/g, "X");
    /* Normalize mixed fractions: 1.1/2, 1-1/2, 1 1/2 -> 1-1/2 */
    s = s.replace(/(\d+)[.\s-]+(\d+\/\d+)/g, "$1-$2");
    /* Normalize whitespace around X, -, / */
    s = s.replace(/\s*X\s*/g, "X");
    s = s.replace(/\s*-\s*/g, "-");
    s = s.replace(/\s*\/\s*/g, "/");
    s = s.replace(/\s+/g, " ");
    /* Remove space before unit */
    s = s.replace(/\s+("|MM2?|C\b)/g, "$1");
    /* Strip trailing decimal zeros in standalone numbers (e.g. 1.0MM -> 1MM) */
    s = s.replace(/(\d+)\.0+(?=$|["X\s]|MM|C\b)/g, "$1");
    /* Strip trailing quote/inch or MM for consistent core comparison when one side omits it */
    return s.trim();
  }

  function stripSizeUnit(s) {
    return String(s || "").replace(/"/g, "").replace(/MM2/g, "MM2").replace(/MM$/g, "").trim();
  }

  function sizesEqual(a, b) {
    const na = normSize(a);
    const nb = normSize(b);
    if (!na || !nb) return false;
    if (na === nb) return true;
    /* Only strip trailing inch quote or MM when neither specifies conflicting units */
    const aHasIn = na.indexOf('"') !== -1;
    const bHasIn = nb.indexOf('"') !== -1;
    const aHasMm = /MM/.test(na);
    const bHasMm = /MM/.test(nb);
    if ((aHasIn && bHasMm) || (aHasMm && bHasIn)) return false;
    const aHasMm2 = /MM2/.test(na);
    const bHasMm2 = /MM2/.test(nb);
    if (aHasMm2 !== bHasMm2) return false;
    /* Handle X-separated tokens individually */
    const sa = stripSizeUnit(na).replace(/MM/g, "");
    const sb = stripSizeUnit(nb).replace(/MM/g, "");
    if (sa === sb) return true;
    /* Check pure numeric equality on simple sizes like "05" vs "5" or "2.50" vs "2.5" */
    if (/^\d+(?:\.\d+)?$/.test(sa) && /^\d+(?:\.\d+)?$/.test(sb)) {
      return parseFloat(sa) === parseFloat(sb);
    }
    return false;
  }

  function extractBearingBase(val) {
    const s = String(val || "").trim().toUpperCase();
    if (!s) return "";
    /* Standard bearing series prefix + digits (e.g. NU 2212, UCF205, HK 2520) */
    let m = s.match(/(?:^|[^A-Z0-9])(NU|NJ|NN|HK|NA|NK|UCF|UCP|UCFL|UCT|QJ|SN|GE)[ -]?(\d{2,5})(?=$|[^0-9])/);
    if (m) return m[1] + m[2];
    /* 4-6 digit base number anywhere (e.g. 6306, 6306-2Z, 6306/2RS1/C3, UR 6306 A-2Z) */
    m = s.match(/(?:^|[^0-9])(\d{4,6})(?=$|[^0-9])/);
    if (m) return m[1];
    return "";
  }

  function normBearingFull(val) {
    return String(val || "").trim().toUpperCase().replace(/[\s-]+/g, "");
  }

  function bearingEqual(a, b) {
    const ca = normBearingFull(a);
    const cb = normBearingFull(b);
    return Boolean(ca && cb && ca === cb);
  }

  function bearingExactMatchesRecord(queryNum, rec) {
    const qFull = normBearingFull(queryNum);
    if (!qFull) return false;
    const oNum = rec.o && rec.o.number ? rec.o.number : "";
    if (!oNum) return false;
    const dUpper = String(rec.d || "").toUpperCase();
    const baseEsc = String(oNum).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const mExt = dUpper.match(new RegExp("(?:^|[^A-Z0-9])(" + baseEsc + "(?:[/-][A-Z0-9]+)*)(?=$|[^A-Z0-9/-])"));
    const fullToken = mExt ? mExt[1] : String(oNum);
    return normBearingFull(fullToken) === qFull;
  }

  function materialMatches(queryMat, rec) {
    const qm = String(queryMat || "").trim().toUpperCase();
    if (!qm) return true;
    const rm = rec.o && rec.o.material ? String(rec.o.material).toUpperCase() : "";
    if (!rm) return false;
    if (qm === rm) return true;
    /* Carbon steel in pipe modules is CS, while Python mat() maps CARBON STEEL -> MS */
    const fullText = (rec.d + " " + rec.l).toUpperCase();
    if (qm === "CS" && rm === "MS" && (/\bCS\b/.test(fullText) || fullText.indexOf("CARBON STEEL") !== -1)) {
      return true;
    }
    if (qm === "CI" && /\bCI\b|CAST IRON/.test(fullText)) {
      return true;
    }
    if (qm === "SS304" || qm === "SS316" || qm === "SS 304" || qm === "SS 316" || qm === "SS 201") {
      return rm === "SS" && fullText.replace(/\s+/g, "").indexOf(qm.replace(/\s+/g, "")) !== -1;
    }
    return false;
  }

  function headMatches(queryHead, rec) {
    const qh = String(queryHead || "").trim().toUpperCase();
    if (!qh) return true;
    const rh = rec.o && rec.o.head ? String(rec.o.head).toUpperCase() : "";
    if (qh === "WEDGE ANCHOR") {
      const fullText = (rec.d + " " + rec.l).toUpperCase();
      return /\bWEDGE\s*ANCHOR\b/.test(fullText);
    }
    if (!rh) return false;
    if (qh === "ANCHOR" && /\bWEDGE\s*ANCHOR\b/.test((rec.d + " " + rec.l).toUpperCase())) {
      return false;
    }
    return qh === rh;
  }

  function normObjForType(typeName, q) {
    const out = {};
    if (q.material) out.material = String(q.material).trim().toUpperCase();
    if (q.head) out.head = String(q.head).trim().toUpperCase();
    if (q.dia) out.dia = normDia(q.dia);
    if (q.len !== undefined && String(q.len).trim() !== "") out.len = normNumStr(q.len);
    if (q.grade) out.grade = normGrade(q.grade);
    if (q.thread) out.thread = normThread(q.thread);
    if (q.pitch !== undefined && String(q.pitch).trim() !== "") out.pitch = normNumStr(q.pitch);
    if (q.size !== undefined && String(q.size).trim() !== "") out.size = String(q.size).trim().toUpperCase();
    if (q.number !== undefined && String(q.number).trim() !== "") out.number = String(q.number).trim().toUpperCase();
    return out;
  }

  /* Key value required for "Check this one":
     Bolt/Screw -> if short text has dia, it must match; use long text dia only when short has none
     Nut/Washer -> diameter read & matches (short or long text)
     Bearing -> base number read & matches
     Other NEED types -> size read & matches */
  function keyValueMatchesForCheck(typeName, q, o, lo, allowLong) {
    if (typeName === "Bolt" || typeName === "Screw") {
      if (!q.dia) return false;
      if (o.dia) return normDia(o.dia) === q.dia;
      return allowLong && Boolean(lo.dia) && normDia(lo.dia) === q.dia;
    }
    if (typeName === "Nut" || typeName === "Washer") {
      if (!q.dia) return false;
      const dShort = Boolean(o.dia) && normDia(o.dia) === q.dia;
      const dLong = allowLong && Boolean(lo.dia) && normDia(lo.dia) === q.dia;
      return dShort || dLong;
    }
    if (typeName === "Bearing") {
      const qBase = extractBearingBase(q.number);
      if (!qBase) return false;
      const oBase = o.number ? extractBearingBase(o.number) : "";
      const lBase = allowLong && lo.number ? extractBearingBase(lo.number) : "";
      return (Boolean(oBase) && oBase === qBase) || (Boolean(lBase) && lBase === qBase);
    }
    if (!q.size) return false;
    const sShort = Boolean(o.size) && sizesEqual(q.size, o.size);
    const sLong = allowLong && Boolean(lo.size) && sizesEqual(q.size, lo.size);
    return sShort || sLong;
  }

  /* Match query against loaded catalog for a NEED-ruled type */
  function matchStructured(items, typeName, rawQuery) {
    const required = NEED[typeName] || [];
    const q = normObjForType(typeName, rawQuery || {});
    const isBoltOrScrew = (typeName === "Bolt" || typeName === "Screw");

    const exact = [];
    const near = [];
    const sameNumber = [];
    const check = [];

    for (let i = 0; i < items.length; i++) {
      const rec = items[i];
      if (rec.st === "Excluded") continue;
      if (rec.type !== typeName) continue;

      const o = rec.o || {};
      const lo = rec.lo || {};
      const hasOptionalDisagree = Array.isArray(rec.optConflict) && rec.optConflict.length > 0;
      const isLongDisagree = rec.st === "Long text disagrees" || hasOptionalDisagree;
      const isMissingInSap = rec.st === "Missing info";

      /* Thread & pitch: compare when BOTH sides have them; if different, NOT a match */
      if (isBoltOrScrew) {
        if (q.thread && o.thread && normThread(o.thread) !== q.thread) {
          /* If long text agrees with query while short differs, let it go to check below */
          if (!(isLongDisagree && lo.thread && normThread(lo.thread) === q.thread)) continue;
        }
        if (q.pitch && o.pitch && normNumStr(o.pitch) !== q.pitch) {
          if (!(isLongDisagree && lo.pitch && normNumStr(lo.pitch) === q.pitch)) continue;
        }
      }

      /* Handle "Long text disagrees" records carefully: never exact, never near */
      if (isLongDisagree) {
        if (!keyValueMatchesForCheck(typeName, q, o, lo, true)) continue;
        let compatible = true;
        if (q.material && o.material && !materialMatches(q.material, rec)) compatible = false;
        if (q.head && o.head && !headMatches(q.head, rec)) compatible = false;
        if (q.dia) {
          if (isBoltOrScrew) {
            const effDia = o.dia || lo.dia;
            if (effDia && normDia(effDia) !== q.dia) compatible = false;
          } else {
            const dShortOk = o.dia && normDia(o.dia) === q.dia;
            const dLongOk = lo.dia && normDia(lo.dia) === q.dia;
            if ((o.dia || lo.dia) && !dShortOk && !dLongOk) compatible = false;
          }
        }
        if (q.len) {
          const lShortOk = o.len && normNumStr(o.len) === q.len;
          const lLongOk = lo.len && normNumStr(lo.len) === q.len;
          if ((o.len || lo.len) && !lShortOk && !lLongOk) compatible = false;
        }
        if (q.grade && o.grade && normGrade(o.grade) !== q.grade) compatible = false;
        if (q.size) {
          const sShortOk = o.size && sizesEqual(q.size, o.size);
          const sLongOk = lo.size && sizesEqual(q.size, lo.size);
          if ((o.size || lo.size) && !sShortOk && !sLongOk) compatible = false;
        }
        if (isBoltOrScrew) {
          if (q.thread && (o.thread || lo.thread)) {
            const tOk = (o.thread && normThread(o.thread) === q.thread) || (lo.thread && normThread(lo.thread) === q.thread);
            if (!tOk) compatible = false;
          }
          if (q.pitch && (o.pitch || lo.pitch)) {
            const pOk = (o.pitch && normNumStr(o.pitch) === q.pitch) || (lo.pitch && normNumStr(lo.pitch) === q.pitch);
            if (!pOk) compatible = false;
          }
        }
        if (compatible) {
          check.push({
            rec: rec,
            reason: rec.note || "Long text disagrees with short text"
          });
        }
        continue;
      }

      /* Handle "Missing info" records: never exact, never near */
      if (isMissingInSap) {
        if (!keyValueMatchesForCheck(typeName, q, o, lo, false)) continue;
        let compatible = true;
        if (q.material && o.material && !materialMatches(q.material, rec)) compatible = false;
        if (q.head && o.head && !headMatches(q.head, rec)) compatible = false;
        if (q.dia && o.dia && normDia(o.dia) !== q.dia) compatible = false;
        if (q.len && o.len && normNumStr(o.len) !== q.len) compatible = false;
        if (q.grade && o.grade && normGrade(o.grade) !== q.grade) compatible = false;
        if (q.size && o.size && !sizesEqual(q.size, o.size)) compatible = false;
        if (compatible) {
          check.push({
            rec: rec,
            reason: rec.note || ("Missing in SAP: " + (rec.miss || []).join(", "))
          });
        }
        continue;
      }

      /* From here: rec.st === "Read" and no optConflict */
      if (isBoltOrScrew) {
        const matOk = q.material ? materialMatches(q.material, rec) : true;
        const headOk = q.head ? headMatches(q.head, rec) : true;
        const diaOk = q.dia ? (Boolean(o.dia) && normDia(o.dia) === q.dia) : true;
        const lenOk = q.len ? (Boolean(o.len) && normNumStr(o.len) === q.len) : true;
        const gradeOk = q.grade ? (Boolean(o.grade) && normGrade(o.grade) === q.grade) : true;

        /* If Screw has optional material/head/grade in query that SAP doesn't list,
           put in Check this one ONLY if diameter was read and matches */
        if (typeName === "Screw" && ((q.material && !o.material) || (q.head && !o.head) || (q.grade && !o.grade))) {
          const matCompatible = !q.material || !o.material || matOk;
          const headCompatible = !q.head || !o.head || headOk;
          const gradeCompatible = !q.grade || !o.grade || gradeOk;
          if (q.dia && o.dia && normDia(o.dia) === q.dia && matCompatible && headCompatible && lenOk && gradeCompatible) {
            const missingOpt = [];
            if (q.material && !o.material) missingOpt.push("material");
            if (q.head && !o.head) missingOpt.push("head type");
            if (q.grade && !o.grade) missingOpt.push("grade");
            check.push({ rec: rec, reason: "SAP text does not list " + missingOpt.join(", ") });
          }
          continue;
        }

        const missingReqQuery = required.some(function (k) { return !q[k]; });

        /* Different material, diameter or head is never a match / never near */
        if (!matOk || !headOk || !diaOk) continue;

        if (!missingReqQuery && lenOk && gradeOk) {
          const notes = [];
          if (q.thread && !o.thread) notes.push("SAP text does not list thread");
          if (q.pitch && !o.pitch) notes.push("SAP text does not list pitch");
          exact.push({ rec: rec, note: notes.join("; ") });
        } else if (matOk && headOk && diaOk && (!lenOk || !gradeOk)) {
          const diffs = [];
          if (!lenOk && q.len && o.len) {
            diffs.push("Length differs: you asked " + q.len + " mm, SAP has " + normNumStr(o.len) + " mm");
          }
          if (!gradeOk && q.grade && o.grade) {
            diffs.push("Grade differs: you asked G" + q.grade + ", SAP has " + (o.grade.indexOf("A") === 0 ? o.grade : "G" + normGrade(o.grade)));
          }
          if (diffs.length > 0) {
            near.push({
              rec: rec,
              diffs: diffs,
              warning: "Ask an engineer before using it"
            });
          }
        }
      } else if (typeName === "Bearing") {
        if (!q.number || !o.number) continue;
        if (bearingExactMatchesRecord(q.number, rec)) {
          exact.push({ rec: rec, note: "" });
        } else {
          const qBase = extractBearingBase(q.number);
          const oBase = extractBearingBase(o.number);
          if (qBase && oBase && qBase === oBase) {
            sameNumber.push({
              rec: rec,
              note: "Same base number (" + qBase + ") — check the ending"
            });
          }
        }
      } else {
        /* Non-bolt/screw types: NO near match on size. Different size is NEVER a match. */
        let allMatch = true;
        for (let k = 0; k < required.length; k++) {
          const key = required[k];
          if (!q[key]) {
            allMatch = false;
            break;
          }
          if (key === "material" && !materialMatches(q.material, rec)) {
            allMatch = false;
            break;
          }
          if (key === "dia" && (!o.dia || normDia(o.dia) !== q.dia)) {
            allMatch = false;
            break;
          }
          if (key === "size" && (!o.size || !sizesEqual(q.size, o.size))) {
            allMatch = false;
            break;
          }
        }
        if (allMatch) {
          exact.push({ rec: rec, note: "" });
        }
      }
    }

    return {
      exact: exact,
      near: near,
      sameNumber: sameNumber,
      check: check,
      notFound: exact.length === 0 && near.length === 0 && sameNumber.length === 0 && check.length === 0,
      notFoundMessage: "Check once more before opening a new code"
    };
  }

  /* ----- Word-order-free fuzzy text search (NEVER fuzzy on numbers/sizes) ----- */
  function damerauLevenshtein(a, b) {
    const la = a.length;
    const lb = b.length;
    if (la === 0) return lb;
    if (lb === 0) return la;
    const dp = new Array(la + 1);
    for (let i = 0; i <= la; i++) {
      dp[i] = new Array(lb + 1);
      dp[i][0] = i;
    }
    for (let j = 0; j <= lb; j++) dp[0][j] = j;
    for (let i = 1; i <= la; i++) {
      for (let j = 1; j <= lb; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        dp[i][j] = Math.min(
          dp[i - 1][j] + 1,
          dp[i][j - 1] + 1,
          dp[i - 1][j - 1] + cost
        );
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
          dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
        }
      }
    }
    return dp[la][lb];
  }

  function tokenizeText(str) {
    return String(str || "")
      .toUpperCase()
      .replace(/×/g, "X")
      .replace(/''/g, '"')
      .replace(/[,;:()[\]{}]+/g, " ")
      .split(/\s+/)
      .filter(Boolean);
  }

  function isNumericOrSizeToken(tok) {
    return /\d/.test(tok);
  }

  function maxTypoDist(word) {
    if (word.length <= 3) return 0;
    if (word.length <= 7) return 1;
    return 2;
  }

  function searchByText(items, typeName, queryText, limit) {
    const maxResults = limit || 10;
    const qTokens = tokenizeText(queryText);
    if (qTokens.length === 0) return [];

    const scored = [];
    for (let i = 0; i < items.length; i++) {
      const rec = items[i];
      if (rec.st === "Excluded") continue;
      if (typeName && typeName !== "ALL" && rec.type !== typeName) continue;

      const shortUpper = rec.d.toUpperCase();
      const longUpper = rec.l.toUpperCase();
      const shortTokens = tokenizeText(shortUpper);
      const allTokens = tokenizeText(shortUpper + " " + longUpper);
      const matUpper = rec.m.toUpperCase();

      let totalCost = 0;
      let matchedAll = true;

      for (let qIdx = 0; qIdx < qTokens.length; qIdx++) {
        const qt = qTokens[qIdx];
        if (qt === matUpper) continue;

        if (isNumericOrSizeToken(qt)) {
          /* STRICT exact token match for numbers and sizes — zero typo tolerance */
          const qNorm = normSize(qt);
          const qShortNorm = stripSizeUnit(qNorm);
          let foundExact = false;
          let inShort = false;
          for (let t = 0; t < allTokens.length; t++) {
            const ct = allTokens[t];
            if (ct === qt || (normSize(ct) === qNorm) || (qShortNorm && stripSizeUnit(normSize(ct)) === qShortNorm && !(/MM/.test(ct) !== /MM/.test(qt)) && !(/"/.test(ct) !== /"/.test(qt)))) {
              foundExact = true;
              if (t < shortTokens.length) inShort = true;
              break;
            }
          }
          if (!foundExact) {
            matchedAll = false;
            break;
          }
          totalCost += inShort ? 0 : 0.25;
        } else {
          /* Pure letter word: allow small spelling mistake */
          const allowed = maxTypoDist(qt);
          let bestDist = Infinity;
          let bestInShort = false;

          for (let t = 0; t < allTokens.length; t++) {
            const ct = allTokens[t];
            if (isNumericOrSizeToken(ct)) continue;
            if (ct === qt) {
              bestDist = 0;
              bestInShort = t < shortTokens.length;
              break;
            }
            if (ct.indexOf(qt) === 0 && qt.length >= 3) {
              const d = 0.5;
              if (d < bestDist) {
                bestDist = d;
                bestInShort = t < shortTokens.length;
              }
              continue;
            }
            if (allowed > 0 && Math.abs(ct.length - qt.length) <= allowed) {
              const dist = damerauLevenshtein(qt, ct);
              if (dist <= allowed && dist < bestDist) {
                bestDist = dist;
                bestInShort = t < shortTokens.length;
              }
            }
          }

          if (bestDist === Infinity) {
            matchedAll = false;
            break;
          }
          totalCost += bestDist + (bestInShort ? 0 : 0.25);
        }
      }

      if (matchedAll) {
        scored.push({ rec: rec, score: totalCost });
      }
    }

    scored.sort(function (a, b) {
      if (a.score !== b.score) return a.score - b.score;
      return a.rec.m.localeCompare(b.rec.m);
    });

    return scored.slice(0, maxResults).map(function (x) {
      return { rec: x.rec, exactWords: x.score === 0 };
    });
  }

  const api = {
    DB_NAME: DB_NAME,
    TYPES: TYPES,
    NEED: NEED,
    STATUS_LIST: STATUS_LIST,
    TYPE_TO_MODULE: TYPE_TO_MODULE,
    getSelectableTypes: getSelectableTypes,
    detectHeaders: detectHeaders,
    classifyType: classifyType,
    parse: parse,
    parseThread: parseThread,
    parsePitch: parsePitch,
    parseRecord: parseRecord,
    processRows: processRows,
    saveCatalog: saveCatalog,
    loadCatalog: loadCatalog,
    clearCatalog: clearCatalog,
    matchStructured: matchStructured,
    searchByText: searchByText,
    normSize: normSize,
    sizesEqual: sizesEqual,
    normGrade: normGrade,
    normDia: normDia,
    normThread: normThread
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.QSFindCodeReader = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
