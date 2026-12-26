/* Automatic "How to read the name" explainer builder for QSKit */
(function (root) {
  "use strict";

  function decodeHtml(str) {
    return String(str || "")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/\s+/g, " ")
      .trim();
  }

  function escapeRegex(str) {
    return String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function capFirst(str) {
    var s = String(str || "").trim();
    if (!s) return "";
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  function camelToKebab(str) {
    return String(str || "")
      .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
      .replace(/([a-zA-Z])(\d+)/g, "$1-$2")
      .replace(/(\d+)([a-zA-Z])/g, "$1-$2")
      .toLowerCase();
  }

  function getOptionValue(opt) {
    if (typeof opt === "string") return opt.trim();
    if (opt && typeof opt === "object") {
      if (opt.code != null) return String(opt.code).trim();
      if (opt.value != null) return String(opt.value).trim();
      if (opt.label != null) return String(opt.label).trim();
    }
    return "";
  }

  function getRealOptions(arr) {
    if (!Array.isArray(arr)) return [];
    var out = [];
    for (var i = 0; i < arr.length; i++) {
      var val = getOptionValue(arr[i]);
      if (!val || val === "__OTHER__") continue;
      out.push({
        value: val,
        rawLabel: arr[i] && typeof arr[i] === "object" && arr[i].label ? String(arr[i].label).trim() : val
      });
    }
    return out;
  }

  function extractShortTextKeys(mod) {
    var keys = [];
    var seen = {};
    if (mod && typeof mod.buildShortText === "function") {
      var src = String(mod.buildShortText);
      var re = /\b(?:values|v)\.([A-Za-z0-9_]+)/g;
      var m;
      while ((m = re.exec(src)) !== null) {
        var k = m[1];
        if (/Other$/.test(k)) continue;
        if (!seen[k]) {
          seen[k] = true;
          keys.push(k);
        }
      }
    }
    if (keys.length === 0 && mod && mod.lists && typeof mod.lists === "object") {
      var listKeys = Object.keys(mod.lists);
      for (var i = 0; i < listKeys.length; i++) {
        keys.push(listKeys[i]);
      }
    }
    return keys;
  }

  function extractScreenMeta(mod) {
    var labelById = {};
    var idToListKey = {};
    var keyToId = {};
    var inputMetaById = {};

    if (!mod || typeof mod.renderScreen !== "function") {
      return {
        labelById: labelById,
        idToListKey: idToListKey,
        keyToId: keyToId,
        inputMetaById: inputMetaById
      };
    }

    var src = String(mod.renderScreen);

    // 1. <label ... for="elemId">Text</label>
    var labelRe = /<label\b[^>]*\bfor="([^"]+)"[^>]*>([^<]+)<\/label>/g;
    var lm;
    while ((lm = labelRe.exec(src)) !== null) {
      var lid = lm[1];
      var ltext = lm[2];
      if (lid.indexOf("'") !== -1 || ltext.indexOf("'") !== -1) continue;
      labelById[lid] = decodeHtml(ltext);
    }

    // 2. <select id="elemId" ...> ... mod.lists.listKey
    var selectRe = /<select\b[^>]*\bid="([^"]+)"[^>]*>[\s\S]{0,220}?mod\.lists\.([A-Za-z0-9_]+)/g;
    var sm;
    while ((sm = selectRe.exec(src)) !== null) {
      if (sm[1].indexOf("'") === -1) {
        idToListKey[sm[1]] = sm[2];
      }
    }

    // 3. <input id="elemId" ...>
    var inputRe = /<input\b([^>]*\bid="([^"]+)"[^>]*)>/g;
    var im;
    while ((im = inputRe.exec(src)) !== null) {
      var attrs = im[1];
      var iid = im[2];
      if (iid.indexOf("'") !== -1) continue;
      var typeM = attrs.match(/\btype="([^"]+)"/);
      var modeM = attrs.match(/\binputmode="([^"]+)"/);
      var phM = attrs.match(/\bplaceholder="([^"]+)"/);
      inputMetaById[iid] = {
        type: typeM ? typeM[1] : "text",
        inputmode: modeM ? modeM[1] : "",
        placeholder: phM ? decodeHtml(phM[1]) : ""
      };
    }

    // 4. key: document.getElementById("elemId") or key: ...
    var mapRe = /\b([A-Za-z0-9_]+)\s*:\s*(?:document\.getElementById\("([^"]+)"\)|inputs\.([A-Za-z0-9_]+))/g;
    var mm;
    while ((mm = mapRe.exec(src)) !== null) {
      var key = mm[1];
      var targetId = mm[2];
      if (targetId && !keyToId[key]) {
        keyToId[key] = targetId;
      }
    }

    return {
      labelById: labelById,
      idToListKey: idToListKey,
      keyToId: keyToId,
      inputMetaById: inputMetaById
    };
  }

  function findListKeyForField(key, elemId, meta, mod) {
    if (elemId && meta.idToListKey[elemId] && mod.lists && mod.lists[meta.idToListKey[elemId]]) {
      return meta.idToListKey[elemId];
    }
    if (mod.lists && mod.lists[key]) {
      return key;
    }
    if (mod.lists) {
      var lowerKey = key.toLowerCase();
      var listKeys = Object.keys(mod.lists);
      for (var i = 0; i < listKeys.length; i++) {
        if (listKeys[i].toLowerCase() === lowerKey) return listKeys[i];
      }
      // Match shared lists for numbered fields like end1Size -> size, suffix1 -> suffix, end1 -> endType, boltType -> uBoltType
      var stripped = lowerKey.replace(/^(end\d+|clamp|bolt|side\d+)/, "").replace(/\d+$/, "");
      if (stripped) {
        for (var j = 0; j < listKeys.length; j++) {
          var lk = listKeys[j].toLowerCase();
          if (lk === stripped || lk === stripped + "type" || lk.indexOf(stripped) !== -1 && stripped.length >= 3) {
            return listKeys[j];
          }
        }
      }
      // Special fallback for Inch/Mm size fields (e.g. size1 -> inchSize, end1SizeInch -> inchSize, boltPipeSize -> inchSize)
      if (lowerKey.indexOf("size") !== -1) {
        if (lowerKey.indexOf("mm") !== -1 && mod.lists.mmSize) return "mmSize";
        if (mod.lists.inchSize) return "inchSize";
        if (mod.lists.size) return "size";
      }
      if (lowerKey.indexOf("letter") !== -1 && mod.lists.endLetter) return "endLetter";
      if (lowerKey.indexOf("unit") !== -1 && mod.lists.sizeUnit) return "sizeUnit";
      if (lowerKey.indexOf("hole") !== -1 && mod.lists.threadOrHole) return "threadOrHole";
    }
    return null;
  }

  function findElemIdForKey(key, meta, mod) {
    if (meta.keyToId[key]) return meta.keyToId[key];
    var modId = mod && mod.id ? String(mod.id) : "";
    var kebab = camelToKebab(key);
    var candidates = [modId + "-" + kebab, modId.slice(0, 3) + "-" + kebab];
    var allIds = Object.keys(meta.labelById).concat(Object.keys(meta.inputMetaById));
    for (var c = 0; c < candidates.length; c++) {
      if (meta.labelById[candidates[c]] || meta.inputMetaById[candidates[c]] || meta.idToListKey[candidates[c]]) {
        return candidates[c];
      }
    }
    var compactKey = key.toLowerCase().replace(/[^a-z0-9]/g, "");
    for (var i = 0; i < allIds.length; i++) {
      var aid = allIds[i];
      var afterDash = aid.indexOf("-") !== -1 ? aid.slice(aid.indexOf("-") + 1) : aid;
      if (afterDash.toLowerCase().replace(/[^a-z0-9]/g, "") === compactKey) {
        return aid;
      }
    }
    return "";
  }

  function findLabelForKey(key, elemId, meta) {
    if (elemId && meta.labelById[elemId]) {
      return meta.labelById[elemId];
    }
    var compact = key.toLowerCase().replace(/[^a-z0-9]/g, "");
    var ids = Object.keys(meta.labelById);
    for (var i = 0; i < ids.length; i++) {
      var afterDash = ids[i].indexOf("-") !== -1 ? ids[i].slice(ids[i].indexOf("-") + 1) : ids[i];
      if (afterDash.toLowerCase().replace(/[^a-z0-9]/g, "") === compact) {
        return meta.labelById[ids[i]];
      }
    }
    var fallback = key.replace(/([a-z])([A-Z])/g, "$1 $2");
    return capFirst(fallback);
  }

  function chooseExampleValue(key, elemId, meta) {
    var inputMeta = elemId ? meta.inputMetaById[elemId] : null;
    if (inputMeta && inputMeta.placeholder) {
      var egMatch = inputMeta.placeholder.match(/e\.g\.\s*([^\s,;]+)/i);
      if (egMatch && egMatch[1]) {
        return egMatch[1].trim();
      }
    }
    if (inputMeta && (inputMeta.type === "number" || inputMeta.inputmode === "decimal")) {
      return "10";
    }
    if (/length|pitch|od|id|thk|width|height|pressure|size|leg|num|count/i.test(key)) {
      return "10";
    }
    return "10";
  }

  function getMeaningMap(mod, key, listKey) {
    if (!mod || !mod.meanings || typeof mod.meanings !== "object") return null;
    if (mod.meanings[key] && typeof mod.meanings[key] === "object") return mod.meanings[key];
    if (listKey && mod.meanings[listKey] && typeof mod.meanings[listKey] === "object") return mod.meanings[listKey];
    if (key.toLowerCase().indexOf("type") !== -1 && mod.meanings.type && typeof mod.meanings.type === "object") {
      return mod.meanings.type;
    }
    return null;
  }

  function lookupMeaning(meaningMap, val) {
    if (!meaningMap || !val) return "";
    if (meaningMap[val]) return String(meaningMap[val]).trim();
    var upper = String(val).toUpperCase();
    if (meaningMap[upper]) return String(meaningMap[upper]).trim();
    var lower = String(val).toLowerCase();
    if (meaningMap[lower]) return String(meaningMap[lower]).trim();
    var keys = Object.keys(meaningMap);
    for (var i = 0; i < keys.length; i++) {
      if (keys[i].toLowerCase() === lower) {
        return String(meaningMap[keys[i]]).trim();
      }
    }
    return "";
  }

  function tryBuildShortText(mod, sample) {
    if (!mod || typeof mod.buildShortText !== "function") return "";
    try {
      var out = mod.buildShortText(sample);
      return typeof out === "string" ? out.trim() : "";
    } catch (e) {
      return "";
    }
  }

  function findMatchPosition(shortText, rawValue, usedRanges) {
    var val = String(rawValue || "").trim();
    if (!val || !shortText) return null;

    var lowerText = shortText.toLowerCase();
    var candidates = [val];
    if (/^inch$/i.test(val) || /^mm$/i.test(val)) {
      // keep verbatim
    }
    var strippedQuote = val.replace(/"/g, "");
    if (strippedQuote && strippedQuote !== val) candidates.push(strippedQuote);

    function overlaps(start, end) {
      for (var i = 0; i < usedRanges.length; i++) {
        if (start < usedRanges[i].end && end > usedRanges[i].start) return true;
      }
      return false;
    }

    for (var c = 0; c < candidates.length; c++) {
      var needle = candidates[c];
      var lowerNeedle = needle.toLowerCase();

      // Prefer word/delimiter bounded match first
      var esc = escapeRegex(needle);
      var boundRe = new RegExp("(?:^|[^A-Za-z0-9])(" + esc + ")(?=$|[^A-Za-z0-9])", "gi");
      var bm;
      while ((bm = boundRe.exec(shortText)) !== null) {
        var bStart = bm.index + bm[0].length - bm[1].length;
        var bEnd = bStart + bm[1].length;
        if (!overlaps(bStart, bEnd)) {
          return { start: bStart, end: bEnd, code: shortText.slice(bStart, bEnd) };
        }
      }

      // Fallback: any unclaimed substring match (handles packed codes like SCH10, M6X10, L10, WP10b)
      var searchFrom = 0;
      while (searchFrom <= lowerText.length - lowerNeedle.length) {
        var idx = lowerText.indexOf(lowerNeedle, searchFrom);
        if (idx === -1) break;
        var sEnd = idx + needle.length;
        if (!overlaps(idx, sEnd)) {
          return { start: idx, end: sEnd, code: shortText.slice(idx, sEnd) };
        }
        searchFrom = idx + 1;
      }
    }
    return null;
  }

  function buildAutoExplainer(mod) {
    if (!mod || typeof mod !== "object") return null;
    if (mod.explainer) return mod.explainer;
    if (typeof mod.buildShortText !== "function") return null;

    var valKeys = extractShortTextKeys(mod);
    var meta = extractScreenMeta(mod);
    var fieldInfos = [];
    var sample = {};

    for (var i = 0; i < valKeys.length; i++) {
      var key = valKeys[i];
      var elemId = findElemIdForKey(key, meta, mod);
      var listKey = findListKeyForField(key, elemId, meta, mod);
      var options = listKey && mod.lists ? getRealOptions(mod.lists[listKey]) : [];
      var label = findLabelForKey(key, elemId, meta);
      var meaningMap = getMeaningMap(mod, key, listKey);

      var val;
      if (options.length > 0) {
        val = options[0].value;
      } else {
        val = chooseExampleValue(key, elemId, meta);
      }

      sample[key] = val;
      fieldInfos.push({
        key: key,
        label: label,
        options: options,
        meaningMap: meaningMap
      });
    }

    var shortText = tryBuildShortText(mod, sample);

    // If full sample failed or returned "", try dropping optional / free-text / duplicate keys one by one
    if (!shortText) {
      var keysOrder = Object.keys(sample);
      for (var d = keysOrder.length - 1; d >= 0 && !shortText; d--) {
        var reduced = {};
        for (var k = 0; k < keysOrder.length; k++) {
          if (k !== d) reduced[keysOrder[k]] = sample[keysOrder[k]];
        }
        var attempt = tryBuildShortText(mod, reduced);
        if (attempt) {
          sample = reduced;
          shortText = attempt;
        }
      }
    }

    // Last resort: find minimal non-empty field set
    if (!shortText) {
      var allKeys = Object.keys(sample);
      for (var a = 0; a < allKeys.length && !shortText; a++) {
        var single = {};
        single[allKeys[a]] = sample[allKeys[a]];
        var singleOut = tryBuildShortText(mod, single);
        if (singleOut) {
          sample = single;
          shortText = singleOut;
        }
      }
    }

    if (!shortText) {
      return null;
    }

    var usedRanges = [];
    var rawSteps = [];

    for (var f = 0; f < fieldInfos.length; f++) {
      var info = fieldInfos[f];
      if (!Object.prototype.hasOwnProperty.call(sample, info.key)) continue;
      var chosen = String(sample[info.key] || "").trim();
      if (!chosen) continue;

      var match = findMatchPosition(shortText, chosen, usedRanges);
      if (!match) continue;

      usedRanges.push({ start: match.start, end: match.end });

      var meaning = lookupMeaning(info.meaningMap, chosen);
      if (!meaning && info.options.length > 0) {
        for (var o = 0; o < info.options.length; o++) {
          if (info.options[o].value === chosen && info.options[o].rawLabel !== chosen) {
            meaning = info.options[o].rawLabel;
            break;
          }
        }
      }

      var sentence = info.label + " is written as " + chosen + " here.";
      if (meaning && meaning.toLowerCase() !== chosen.toLowerCase()) {
        sentence += " " + capFirst(meaning) + (/[.!?]$/.test(meaning) ? "" : ".");
      }

      var pills = [];
      for (var p = 0; p < info.options.length; p++) {
        var opt = info.options[p];
        var optMeaning = lookupMeaning(info.meaningMap, opt.value) || opt.rawLabel || opt.value;
        pills.push([opt.value, optMeaning]);
      }

      rawSteps.push({
        _pos: match.start,
        code: match.code,
        title: info.label + ": " + chosen,
        text: sentence,
        pills: pills,
        parts: []
      });
    }

    // Check if the item's own name (e.g. "SAND PAPER", "WASHER", "BEARING") appears unclaimed in shortText
    if (mod.name) {
      var itemName = String(mod.name).trim();
      var nameMatch = findMatchPosition(shortText, itemName, usedRanges);
      if (nameMatch) {
        usedRanges.push({ start: nameMatch.start, end: nameMatch.end });
        rawSteps.push({
          _pos: nameMatch.start,
          code: nameMatch.code,
          title: "The word " + nameMatch.code,
          text: "Item name is written as " + nameMatch.code + " here. Always written so anyone can see what the item is.",
          pills: [[nameMatch.code, itemName]],
          parts: []
        });
      }
    }

    rawSteps.sort(function (a, b) {
      return a._pos - b._pos;
    });

    var steps = [];
    for (var s = 0; s < rawSteps.length; s++) {
      steps.push({
        code: rawSteps[s].code,
        title: rawSteps[s].title,
        text: rawSteps[s].text,
        pills: rawSteps[s].pills,
        parts: rawSteps[s].parts
      });
    }

    return {
      title: "How to read the " + (mod.name || "item") + " name",
      sample: sample,
      steps: steps
    };
  }

  root.QSKit = root.QSKit || {};
  root.QSKit.buildAutoExplainer = buildAutoExplainer;

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { buildAutoExplainer: buildAutoExplainer };
  }
})(typeof window !== "undefined" ? window : globalThis);
