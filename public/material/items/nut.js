/* ----- NUT MODULE ----- */
window.QS_MODULES.push({
  id: "nut",
  name: "Nut",
  searchWords: ["nut", "nuts", "nyloc", "lock", "star knob", "star knob nut", "knob nut", "hand knob", "clamping knob", "lobe knob"],
  tileBg: "#C4EFE0",
  tileColor: "#0A2E25",
  iconSvg:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<polygon points="12 3 20 7.5 20 16.5 12 21 4 16.5 4 7.5"></polygon>' +
      '<circle cx="12" cy="12" r="4"></circle>' +
    '</svg>',

  /* SAP export defaults for Nut */
  exportDefaults: {
    materialType: "ERSA",
    baseUnit: "EA",
    materialGroup: "Mechanical"
  },

  /* Easy-to-edit Nut dropdown lists */
  lists: {
    material: ["MS", "SS", "GI", "HT", "COPPER"],
    type: ["HEX", "NYLOC", "SELF LOCKING", "THIN", "JAM", "COUPLING", "SLOTTED", "CASTLE", "FLANGE", "CAP", "WING", "SQUARE", "HEAVY HEX", "NYLOC JAM", "K-LOCK", "SERRATED FLANGE", "MACHINE", "KNURLED", "TEE", "BARREL", "CROSS BARREL", "CAGE", "G", "J", "U", "T-SLOT", "THREADED INSERT", "LEVELLING", "SPLIT", "STAR KNOB"],
    diameter: ["M6", "M8", "M10", "M12", "M14", "M16", "M18", "M20", "M22", "M24", "M27", "M30"],
    starKnobDiameter: ["M6", "M8", "M10", "M12", "M16"],
    holeType: ["BLIND", "THROUGH"],
    grade: ["G8.8", "G10.9", "G12.9", "A2-70"]
  },

  /* Easy-to-edit material colors for the drawing (NYLOC ring stays dark blue) */
  materialColors: {
    "MS": { c1: "#E3E8ED", c2: "#A9B4BF", c3: "#5E6B78", cs: "#3B4856" },
    "GI": { c1: "#F6E7A6", c2: "#D8B94E", c3: "#8C7420", cs: "#6B5A18" },
    "SS": { c1: "#FFFFFF", c2: "#D5DCE4", c3: "#7D8896", cs: "#5A6572" },
    "HT": { c1: "#7B8794", c2: "#3B4551", c3: "#11161C", cs: "#0B0F13" },
    "COPPER": { c1: "#F2B58A", c2: "#E08A54", c3: "#A8501F", cs: "#6E3213" }
  },

  /* Easy-to-edit plain-word meanings for Long text */
  meanings: {
    material: {
      "MS": "mild steel",
      "SS": "stainless steel",
      "GI": "galvanized iron",
      "HT": "high tensile steel",
      "COPPER": "copper"
    },
    type: {
      "HEX": "hexagon nut",
      "NYLOC": "nylon insert lock nut",
      "SELF LOCKING": "self locking nut",
      "THIN": "thin hexagon nut",
      "JAM": "jam nut (thin lock nut)",
      "COUPLING": "long coupling nut",
      "SLOTTED": "slotted nut, has slots for a split pin",
      "CASTLE": "castle nut, has a raised slotted top for a split pin",
      "FLANGE": "flange nut, has a built-in washer",
      "CAP": "cap nut, has a closed dome top that covers the bolt end",
      "WING": "wing nut, has two wings to tighten by hand",
      "SQUARE": "square nut, has four sides",
      "HEAVY HEX": "heavier and thicker hexagon nut",
      "NYLOC JAM": "thin nylon insert lock nut",
      "K-LOCK": "nut with an attached spinning tooth lock washer",
      "SERRATED FLANGE": "flange nut with teeth under the base to resist loosening",
      "MACHINE": "small hexagon machine screw nut",
      "KNURLED": "round nut with a rough grip edge, turned by hand",
      "TEE": "nut with a pronged flange, driven into wood",
      "BARREL": "round bar nut with a cross threaded hole",
      "CROSS BARREL": "barrel nut with a cross slot in the end",
      "CAGE": "square nut held in a spring cage",
      "G": "G shaped spring clip nut",
      "J": "J shaped clip nut that slides onto a panel edge",
      "U": "U shaped clip nut that slides onto a panel edge",
      "T-SLOT": "nut that slides inside a T shaped slot",
      "THREADED INSERT": "threaded sleeve screwed into wood or soft material",
      "LEVELLING": "nut with a rounded seat for levelling",
      "SPLIT": "nut in two halves that clamps around a thread",
      "STAR KNOB": "star-shaped hand knob nut"
    },
    grade: {
      "G8.8": "material grade 8.8",
      "G10.9": "material grade 10.9",
      "G12.9": "material grade 12.9",
      "A2-70": "stainless steel A2, strength class 70"
    }
  },

  explainer: {
    sample: { material: "MS", type: "HEX", diameter: "M12", pitch: "1.75", grade: "G8.8", machine: "" },
    steps: [
      { code: "MS", title: "Material: MS",
        text: "What the nut is made of. MS means mild steel, which is normal steel.",
        pills: [["MS","mild steel"],["SS","stainless steel"],["GI","galvanized iron"],["HT","high tensile steel"],["COPPER","copper"]],
        parts: ["nut-all","material"] },
      { code: "HEX", title: "Type: HEX",
        text: "The shape of the nut. HEX has six sides. You turn it with a spanner.",
        pills: [
          ["HEX","hexagon nut"],
          ["NYLOC","nylon insert lock nut"],
          ["SELF LOCKING","self locking nut"],
          ["THIN","thin hexagon nut"],
          ["JAM","jam nut (thin lock nut)"],
          ["COUPLING","long coupling nut"],
          ["SLOTTED","slotted nut, has slots for a split pin"],
          ["CASTLE","castle nut, has a raised slotted top for a split pin"],
          ["FLANGE","flange nut, has a built-in washer"],
          ["CAP","cap nut, has a closed dome top that covers the bolt end"],
          ["WING","wing nut, has two wings to tighten by hand"],
          ["SQUARE","square nut, has four sides"],
          ["HEAVY HEX","heavier and thicker hexagon nut"],
          ["NYLOC JAM","thin nylon insert lock nut"],
          ["K-LOCK","nut with an attached spinning tooth lock washer"],
          ["SERRATED FLANGE","flange nut with teeth under the base to resist loosening"],
          ["MACHINE","small hexagon machine screw nut"],
          ["KNURLED","round nut with a rough grip edge, turned by hand"],
          ["TEE","nut with a pronged flange, driven into wood"],
          ["BARREL","round bar nut with a cross threaded hole"],
          ["CROSS BARREL","barrel nut with a cross slot in the end"],
          ["CAGE","square nut held in a spring cage"],
          ["G","G shaped spring clip nut"],
          ["J","J shaped clip nut that slides onto a panel edge"],
          ["U","U shaped clip nut that slides onto a panel edge"],
          ["T-SLOT","nut that slides inside a T shaped slot"],
          ["THREADED INSERT","threaded sleeve screwed into wood or soft material"],
          ["LEVELLING","nut with a rounded seat for levelling"],
          ["SPLIT","nut in two halves that clamps around a thread"]
        ],
        parts: ["type"] },
      { code: "NUT", title: "The word NUT",
        text: "Always written, so anyone can see what the item is. It never changes.",
        pills: [["NUT","always written"]],
        parts: ["nut-all"] },
      { code: "M12X1.75", title: "Size: M12 X 1.75",
        text: "Two numbers, always in this order: width 12 mm, then thread gap 1.75 mm.",
        pills: [["M12","width (diameter) 12 mm"],["1.75","thread gap (pitch)"]],
        parts: ["diameter","pitch"] },
      { code: "G8.8", title: "Material grade: G8.8",
        text: "How strong the nut is. A bigger number means stronger. It is marked on the nut.",
        pills: [["G8.8","strong"],["G10.9","stronger"],["G12.9","strongest"],["A2-70","stainless steel A2"]],
        parts: ["grade"] }
    ]
  },

  /* Hand-written How to read explainer for STAR KNOB type */
  buildStarKnobExplainer: function (holeTypeVal, diameterVal) {
    const hole = String(holeTypeVal || "").trim().toUpperCase() === "THROUGH" ? "THROUGH" : "BLIND";
    const dia = String(diameterVal || "").trim().toUpperCase();
    const sampleDia = (dia === "M6" || dia === "M8" || dia === "M10" || dia === "M12" || dia === "M16") ? dia : "M12";
    return {
      sample: { type: "STAR KNOB", diameter: sampleDia, holeType: hole },
      steps: [
        {
          code: "STAR KNOB",
          title: "Type: STAR KNOB",
          text: "A black hand knob with 6 rounded star points and a round raised hub, so you can tighten or loosen it by hand without a spanner.",
          pills: [["STAR KNOB", "6-point hand grip knob"]],
          parts: ["star-knob"]
        },
        {
          code: "NUT",
          title: "The word NUT",
          text: "Always written so anyone can see it is a female threaded nut that screws onto a bolt or stud.",
          pills: [["NUT", "always written"]],
          parts: ["nut-all"]
        },
        {
          code: sampleDia,
          title: "Thread size: " + sampleDia,
          text: "The internal metric thread size inside the metal insert. The letter M stands for metric, and the number is the diameter in mm.",
          pills: [["M6", "6 mm"], ["M8", "8 mm"], ["M10", "10 mm"], ["M12", "12 mm"], ["M16", "16 mm"]],
          parts: ["diameter"]
        },
        {
          code: hole,
          title: "Hole type: " + hole,
          text: hole === "BLIND"
            ? "BLIND means the threaded hole stops inside the knob. The opposite face is solid and closed, hiding the bolt end."
            : "THROUGH means the threaded hole goes all the way through the knob, open on both sides so a long bolt can pass through.",
          pills: [["BLIND", "closed back face (non-through)"], ["THROUGH", "open all the way through"]],
          parts: ["hole-type"]
        },
        {
          code: "THD",
          title: "Threaded: THD",
          text: "Short for threaded. It tells you there is a metal threaded insert fitted inside the black star knob.",
          pills: [["THD", "metal internal thread insert"]],
          parts: ["thread"]
        }
      ]
    };
  },

  /* Return STAR KNOB explainer when selected, otherwise keep normal HEX nut explainer */
  getExplainer: function () {
    const typeEl = (typeof document !== "undefined") ? document.getElementById("nut-type") : null;
    if (typeEl && String(typeEl.value || "").trim().toUpperCase() === "STAR KNOB") {
      const holeEl = document.getElementById("nut-hole-type");
      const diaEl = document.getElementById("nut-sk-diameter");
      return this.buildStarKnobExplainer(holeEl ? holeEl.value : "BLIND", diaEl ? diaEl.value : "M12");
    }
    return this.explainer;
  },

  /* Build SAP Short Text (max 40 chars) from current values */
  buildShortText: function (values) {
    const clean = function (v) {
      return String(v || "").trim().replace(/\s+/g, " ").toUpperCase();
    };

    const type = clean(values.type);
    if (type === "STAR KNOB") {
      const skDia = clean(values.diameter);
      const holeType = clean(values.holeType);
      return ["STAR KNOB", "NUT", skDia, holeType, "THD"].filter(Boolean).join(" ");
    }

    const material = clean(values.material);
    const diameter = clean(values.diameter);
    const pitch = clean(values.pitch);
    const grade = clean(values.grade);
    const machine = clean(values.machine);

    const hasAnyField = Boolean(
      material || type || diameter || pitch || grade || machine
    );
    if (!hasAnyField) {
      return "";
    }

    const size = [diameter, pitch].filter(Boolean).join("X");
    const forMachine = machine
      ? (/^FOR(?:\s|$)/.test(machine) ? machine : ("FOR " + machine))
      : "";

    return [material, type, "NUT", size, grade, forMachine]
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

    const typeCode = upper(values.type);
    if (typeCode === "STAR KNOB") {
      const skDia = upper(values.diameter);
      const holeCode = upper(values.holeType);
      if (!skDia && !holeCode) return "";
      const diaText = skDia || "?";
      if (holeCode === "BLIND") {
        return [
          "Star-shaped hand knob nut with " + diaText + " internal metric thread and blind threaded hole (non-through type).",
          "Thread size: " + diaText,
          "Hole type: Blind threaded hole."
        ].join("\n");
      }
      if (holeCode === "THROUGH") {
        return [
          "Star-shaped hand knob nut with " + diaText + " internal metric thread and through threaded hole.",
          "Thread size: " + diaText,
          "Hole type: Through threaded hole."
        ].join("\n");
      }
      return [
        "Star-shaped hand knob nut with " + diaText + " internal metric thread.",
        "Thread size: " + diaText
      ].join("\n");
    }

    const matCode = upper(values.material);
    const diaCode = upper(values.diameter);
    const pitchVal = clean(values.pitch);
    const gradeCode = upper(values.grade);
    const machineVal = clean(values.machine);

    const matText = mod.meanings.material[matCode] || "";
    const typeText = mod.meanings.type[typeCode] || "";
    const leadPhrase = [matText, typeText].filter(Boolean).join(" ");

    const parts = [];
    if (leadPhrase) {
      parts.push(leadPhrase);
    }

    if (diaCode) {
      if (diaCode.charAt(0) === "M") {
        parts.push("metric");
        parts.push("diameter " + diaCode.slice(1) + " mm");
      } else {
        parts.push("diameter " + diaCode + " mm");
      }
    }

    if (pitchVal) {
      parts.push("pitch " + pitchVal + " mm");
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

  /* Find which Required fields are still empty */
  getMissingRequired: function (values) {
    const missing = [];
    const typeVal = String(values.type || "").trim().toUpperCase();
    if (!typeVal) missing.push("Type");
    if (typeVal === "STAR KNOB") {
      if (!String(values.diameter || "").trim()) missing.push("Thread size");
      if (!String(values.holeType || "").trim()) missing.push("Hole type");
      return missing;
    }
    if (!String(values.diameter || "").trim()) missing.push("Diameter");
    if (!String(values.grade || "").trim()) missing.push("Grade");
    return missing;
  },

  /* Build clean side-view + head-view SVG drawing with 3D shading & size scaling */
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
    const hexPoints = function (hx, hy, rad) {
      const pts = [];
      for (let k = 0; k < 6; k++) {
        const ang = (k * 60) * Math.PI / 180;
        pts.push(f2(hx + rad * Math.cos(ang)) + "," + f2(hy + rad * Math.sin(ang)));
      }
      return pts.join(" ");
    };

    const type = upper(values.type);
    if (type === "STAR KNOB") {
      const skDia = upper(values.diameter);
      const holeType = upper(values.holeType);
      const isThrough = holeType === "THROUGH";
      const isBlind = holeType === "BLIND" || !isThrough;

      const dMatch = skDia.match(/^M(\d+(?:\.\d+)?)$/);
      const dParsed = dMatch ? parseFloat(dMatch[1]) : NaN;
      const dNum = (!isNaN(dParsed) && dParsed > 0) ? dParsed : 12;

      mod._svgUid = (mod._svgUid || 0) + 1;
      const skUid = "sk-g" + mod._svgUid + "-" + Math.random().toString(36).slice(2, 6);

      const skTopText = clean(shortNameText);
      const skTopLines = skTopText ? wrapLines(skTopText, 38) : ["STAR KNOB NUT"];
      const skTopIsPlaceholder = !skTopText;
      const skTopShift = Math.max(0, skTopLines.length - 1) * 15;
      const skTopSvg = skTopLines.map(function (line, i) {
        const y = 22 + i * 15;
        return (
          '<text x="190" y="' + y + '" text-anchor="middle" font-size="12.5" font-weight="700" fill="' + (skTopIsPlaceholder ? "#64748B" : "#10302A") + '">' +
            esc(line) +
          '</text>'
        );
      }).join("");

      const skDefs =
        "<defs>" +
          '<radialGradient id="' + skUid + '-knob" cx="38%" cy="32%" r="68%">' +
            '<stop offset="0%" stop-color="#4B5563" />' +
            '<stop offset="38%" stop-color="#1F2937" />' +
            '<stop offset="85%" stop-color="#0F172A" />' +
            '<stop offset="100%" stop-color="#020617" />' +
          "</radialGradient>" +
          '<radialGradient id="' + skUid + '-hub" cx="38%" cy="30%" r="65%">' +
            '<stop offset="0%" stop-color="#6B7280" />' +
            '<stop offset="48%" stop-color="#1F2937" />' +
            '<stop offset="100%" stop-color="#0B0F14" />' +
          "</radialGradient>" +
          '<linearGradient id="' + skUid + '-metal" x1="0%" y1="0%" x2="100%" y2="0%">' +
            '<stop offset="0%" stop-color="#94A3B8" />' +
            '<stop offset="30%" stop-color="#F1F5F9" />' +
            '<stop offset="65%" stop-color="#CBD5E1" />' +
            '<stop offset="100%" stop-color="#64748B" />' +
          "</linearGradient>" +
          '<pattern id="' + skUid + '-hatch" width="6" height="6" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">' +
            '<rect width="6" height="6" fill="#1F2937" />' +
            '<line x1="0" y1="0" x2="0" y2="6" stroke="#64748B" stroke-width="1.2" />' +
          "</pattern>" +
        "</defs>";

      /* Proportions matching 3D */
      const fCx = 104;
      const viewCy = 136 + skTopShift;
      const knobRpx = 58;
      const ampPx = knobRpx * 0.145;
      const meanRpx = knobRpx - ampPx;
      const hubRpx = knobRpx * 0.45;
      const sizeRatio = Math.max(0.75, Math.min(1.22, 0.72 + (dNum / 16) * 0.48));
      const insertRpx = Math.min(hubRpx - 5, Math.max(12, 16 * sizeRatio));
      const boreRpx = Math.max(7, insertRpx * 0.68);
      const minorRpx = Math.max(5.5, boreRpx - 2);

      /* Smooth 6-point rounded star contour */
      const pts = [];
      const nSeg = 72;
      for (let i = 0; i < nSeg; i++) {
        const ang = (2 * Math.PI * i) / nSeg;
        const rad = meanRpx + ampPx * Math.cos(6 * ang);
        pts.push(f2(fCx + rad * Math.cos(ang)) + "," + f2(viewCy + rad * Math.sin(ang)));
      }
      const starPoly = "M " + pts.join(" L ") + " Z";

      const frontViewSvg =
        '<text x="' + fCx + '" y="' + (62 + skTopShift) + '" text-anchor="middle" font-size="10.5" font-weight="700" fill="#475569">FRONT VIEW</text>' +
        '<path data-part="nut-all star-knob" d="' + starPoly + '" fill="url(#' + skUid + '-knob)" stroke="#020617" stroke-width="1.6" stroke-linejoin="round" />' +
        '<circle data-part="nut-all star-knob" cx="' + fCx + '" cy="' + viewCy + '" r="' + f2(hubRpx) + '" fill="url(#' + skUid + '-hub)" stroke="#475569" stroke-width="1.3" />' +
        '<circle data-part="nut-all thread" cx="' + fCx + '" cy="' + viewCy + '" r="' + f2(insertRpx) + '" fill="url(#' + skUid + '-metal)" stroke="#334155" stroke-width="1.2" />' +
        '<circle data-part="nut-all thread diameter ' + (isThrough ? "hole-type" : "") + '" cx="' + fCx + '" cy="' + viewCy + '" r="' + f2(boreRpx) + '" fill="' + (isThrough ? "#FFFFFF" : "#1E293B") + '" stroke="#334155" stroke-width="1.1" />' +
        '<circle data-part="nut-all thread diameter" cx="' + fCx + '" cy="' + viewCy + '" r="' + f2(minorRpx) + '" fill="none" stroke="' + (isThrough ? "#475569" : "#94A3B8") + '" stroke-width="1" stroke-dasharray="2.5 2" />' +
        '<text x="' + fCx + '" y="' + (viewCy + knobRpx + 20) + '" text-anchor="middle" font-size="10.5" font-weight="600" fill="#475569">6-point black star · raised hub</text>';

      /* Side section view on right */
      const sCx = 276;
      const starW = 104;
      const hubW = 54;
      const starHpx = 28;
      const hubHpx = 20;
      const totHpx = starHpx + hubHpx;
      const sTop = viewCy - totHpx / 2 + 4;
      const sHubBot = sTop + hubHpx;
      const sBot = sTop + totHpx;
      const insW = Math.min(hubW - 10, Math.max(24, 30 * sizeRatio));
      const boreW = Math.max(14, insW * 0.66);
      const bottomWallPx = 11;
      const cavBot = isThrough ? sBot : (sBot - bottomWallPx);
      const insL = sCx - insW / 2;
      const insR = sCx + insW / 2;
      const boreL = sCx - boreW / 2;
      const boreR = sCx + boreW / 2;
      const ch = 4;

      /* Outer cross-section silhouette (left and right walls hatched) */
      const leftWallPath =
        "M " + f2(sCx - hubW / 2 + ch) + " " + f2(sTop) +
        " H " + f2(insL) +
        " V " + f2(cavBot) +
        (isThrough
          ? (" H " + f2(sCx - starW / 2) + " V " + f2(sHubBot) + " H " + f2(sCx - hubW / 2) + " V " + f2(sTop + ch) + " Z")
          : (" H " + f2(sCx) + " V " + f2(sBot) + " H " + f2(sCx - starW / 2) + " V " + f2(sHubBot) + " H " + f2(sCx - hubW / 2) + " V " + f2(sTop + ch) + " Z"));

      const rightWallPath =
        "M " + f2(sCx + hubW / 2 - ch) + " " + f2(sTop) +
        " H " + f2(insR) +
        " V " + f2(cavBot) +
        (isThrough
          ? (" H " + f2(sCx + starW / 2) + " V " + f2(sHubBot) + " H " + f2(sCx + hubW / 2) + " V " + f2(sTop + ch) + " Z")
          : (" H " + f2(sCx) + " V " + f2(sBot) + " H " + f2(sCx + starW / 2) + " V " + f2(sHubBot) + " H " + f2(sCx + hubW / 2) + " V " + f2(sTop + ch) + " Z"));

      /* Metal insert walls */
      const insWallH = cavBot - sTop;
      const insWallW = (insW - boreW) / 2;
      const insSvg =
        '<rect data-part="nut-all thread" x="' + f2(insL) + '" y="' + f2(sTop) + '" width="' + f2(insWallW) + '" height="' + f2(insWallH) + '" fill="url(#' + skUid + '-metal)" stroke="#334155" stroke-width="1" />' +
        '<rect data-part="nut-all thread" x="' + f2(boreR) + '" y="' + f2(sTop) + '" width="' + f2(insWallW) + '" height="' + f2(insWallH) + '" fill="url(#' + skUid + '-metal)" stroke="#334155" stroke-width="1" />';

      /* Internal thread ticks inside the bore */
      const thTicks = [];
      const tickStep = Math.max(4, Math.min(6, insWallH / 7));
      for (let ty = sTop + 4; ty <= cavBot - 3; ty += tickStep) {
        thTicks.push(
          '<line data-part="nut-all thread" x1="' + f2(boreL) + '" y1="' + f2(ty) + '" x2="' + f2(boreL + 2.4) + '" y2="' + f2(ty + 1.4) + '" stroke="#334155" stroke-width="1" />' +
          '<line data-part="nut-all thread" x1="' + f2(boreR) + '" y1="' + f2(ty) + '" x2="' + f2(boreR - 2.4) + '" y2="' + f2(ty + 1.4) + '" stroke="#334155" stroke-width="1" />'
        );
      }

      /* Bore cavity & hole type indicator */
      const boreFillSvg =
        '<rect data-part="nut-all hole-type" x="' + f2(boreL) + '" y="' + f2(sTop) + '" width="' + f2(boreW) + '" height="' + f2(cavBot - sTop) + '" fill="#FFFFFF" stroke="none" />';

      const centerAxisSvg =
        '<line x1="' + sCx + '" y1="' + f2(sTop - 10) + '" x2="' + sCx + '" y2="' + f2(sBot + 10) + '" stroke="#94A3B8" stroke-width="0.9" stroke-dasharray="4 3" />';

      const closedBottomHighlight = isBlind
        ? ('<rect data-part="nut-all hole-type" x="' + f2(insL) + '" y="' + f2(cavBot) + '" width="' + f2(insW) + '" height="' + f2(bottomWallPx) + '" fill="url(#' + skUid + '-hatch)" stroke="#020617" stroke-width="1.2" />' +
           '<line data-part="hole-type" x1="' + f2(insL - 4) + '" y1="' + f2(sBot) + '" x2="' + f2(insR + 4) + '" y2="' + f2(sBot) + '" stroke="#B91C1C" stroke-width="2" />')
        : ('<line data-part="hole-type" x1="' + f2(boreL) + '" y1="' + f2(sTop) + '" x2="' + f2(boreL) + '" y2="' + f2(sBot) + '" stroke="#0D9488" stroke-width="1.4" stroke-dasharray="3 2" />' +
           '<line data-part="hole-type" x1="' + f2(boreR) + '" y1="' + f2(sTop) + '" x2="' + f2(boreR) + '" y2="' + f2(sBot) + '" stroke="#0D9488" stroke-width="1.4" stroke-dasharray="3 2" />');

      /* Thread diameter dimension above section */
      const dimY = sTop - 18;
      const diaLabel = skDia || "M?";
      const diaDimSvg =
        '<line data-part="diameter" x1="' + f2(boreL) + '" y1="' + f2(dimY - 2) + '" x2="' + f2(boreL) + '" y2="' + f2(sTop - 2) + '" stroke="#94A3B8" stroke-width="0.9" stroke-dasharray="2 2" />' +
        '<line data-part="diameter" x1="' + f2(boreR) + '" y1="' + f2(dimY - 2) + '" x2="' + f2(boreR) + '" y2="' + f2(sTop - 2) + '" stroke="#94A3B8" stroke-width="0.9" stroke-dasharray="2 2" />' +
        '<line data-part="diameter" x1="' + f2(boreL + 2) + '" y1="' + f2(dimY) + '" x2="' + f2(boreR - 2) + '" y2="' + f2(dimY) + '" stroke="#10302A" stroke-width="1.2" />' +
        '<polygon data-part="diameter" points="' + f2(boreL) + "," + f2(dimY) + " " + f2(boreL + 5) + "," + f2(dimY - 2.6) + " " + f2(boreL + 5) + "," + f2(dimY + 2.6) + '" fill="#10302A" />' +
        '<polygon data-part="diameter" points="' + f2(boreR) + "," + f2(dimY) + " " + f2(boreR - 5) + "," + f2(dimY - 2.6) + " " + f2(boreR - 5) + "," + f2(dimY + 2.6) + '" fill="#10302A" />' +
        '<text data-part="diameter" x="' + sCx + '" y="' + f2(dimY - 6) + '" text-anchor="middle" font-size="11.5" font-weight="700" fill="' + (skDia ? "#10302A" : "#64748B") + '">' + esc(diaLabel) + '</text>';

      const holeBadgeColor = isBlind ? "#B91C1C" : "#0F766E";
      const holeBadgeText = holeType
        ? (isBlind ? "BLIND (closed back face)" : "THROUGH (open both ends)")
        : "Hole type: ?";

      const sectionSvg =
        '<text x="' + sCx + '" y="' + (62 + skTopShift) + '" text-anchor="middle" font-size="10.5" font-weight="700" fill="#475569">SIDE SECTION</text>' +
        centerAxisSvg +
        boreFillSvg +
        '<path data-part="nut-all star-knob" d="' + leftWallPath + '" fill="url(#' + skUid + '-hatch)" stroke="#020617" stroke-width="1.3" stroke-linejoin="round" />' +
        '<path data-part="nut-all star-knob" d="' + rightWallPath + '" fill="url(#' + skUid + '-hatch)" stroke="#020617" stroke-width="1.3" stroke-linejoin="round" />' +
        closedBottomHighlight +
        insSvg +
        thTicks.join("") +
        diaDimSvg +
        '<text data-part="hole-type" x="' + sCx + '" y="' + (sBot + 24) + '" text-anchor="middle" font-size="10.5" font-weight="700" fill="' + (holeType ? holeBadgeColor : "#64748B") + '">' + esc(holeBadgeText) + '</text>';

      const noteY = viewCy + knobRpx + 42;
      const skHeight = Math.round(noteY + 14);
      const dividerX = 190;

      return (
        '<svg viewBox="0 0 380 ' + skHeight + '" shape-rendering="geometricPrecision" role="img" aria-label="Star knob nut technical drawing">' +
          skDefs +
          '<rect x="0" y="0" width="380" height="' + skHeight + '" fill="#FFFFFF" />' +
          skTopSvg +
          '<line x1="' + dividerX + '" y1="' + (52 + skTopShift) + '" x2="' + dividerX + '" y2="' + (skHeight - 26) + '" stroke="#E2E8F0" stroke-width="1" stroke-dasharray="3 3" />' +
          '<g class="bolt-shape-animate">' +
            frontViewSvg +
            sectionSvg +
          '</g>' +
          '<text x="190" y="' + f2(noteY) + '" text-anchor="middle" font-size="10" font-weight="600" fill="#476B62">Black knob · 6 star points · metal threaded insert (' + esc(diaLabel) + ')</text>' +
        '</svg>'
      );
    }

    const material = upper(values.material);
    const diameter = upper(values.diameter);
    const pitch = clean(values.pitch);
    const grade = upper(values.grade);
    const machine = clean(values.machine);

    /* Palette (c1 light, c2 mid, c3 dark, cs outline) */
    const defaultPal = { c1: "#F1F5F9", c2: "#D5DCE3", c3: "#94A3B8", cs: "#64748B" };
    const pal = (material && mod.materialColors && mod.materialColors[material])
      ? mod.materialColors[material]
      : defaultPal;
    const c1 = pal.c1;
    const c2 = pal.c2;
    const c3 = pal.c3;
    const cs = pal.cs;

    /* Unique gradient ID prefix per drawing */
    mod._svgUid = (mod._svgUid || 0) + 1;
    const uid = "nut-g" + mod._svgUid + "-" + Math.random().toString(36).slice(2, 6);
    const gHeadL = uid + "-hl";
    const gHeadC = uid + "-hc";
    const gHeadR = uid + "-hr";
    const gHeadV = uid + "-hv";
    const gNylon = uid + "-nylon";

    const defsSvg =
      "<defs>" +
        '<linearGradient id="' + gHeadL + '" x1="0%" y1="0%" x2="100%" y2="0%">' +
          '<stop offset="0%" stop-color="' + c2 + '" />' +
          '<stop offset="55%" stop-color="' + c1 + '" />' +
          '<stop offset="100%" stop-color="' + c2 + '" />' +
        "</linearGradient>" +
        '<linearGradient id="' + gHeadC + '" x1="0%" y1="0%" x2="100%" y2="0%">' +
          '<stop offset="0%" stop-color="' + c1 + '" />' +
          '<stop offset="55%" stop-color="' + c2 + '" />' +
          '<stop offset="100%" stop-color="' + c3 + '" />' +
        "</linearGradient>" +
        '<linearGradient id="' + gHeadR + '" x1="0%" y1="0%" x2="100%" y2="0%">' +
          '<stop offset="0%" stop-color="' + c2 + '" />' +
          '<stop offset="100%" stop-color="' + c3 + '" />' +
        "</linearGradient>" +
        '<linearGradient id="' + gHeadV + '" x1="0%" y1="0%" x2="100%" y2="100%">' +
          '<stop offset="0%" stop-color="' + c1 + '" />' +
          '<stop offset="55%" stop-color="' + c2 + '" />' +
          '<stop offset="100%" stop-color="' + c3 + '" />' +
        "</linearGradient>" +
        '<linearGradient id="' + gNylon + '" x1="0%" y1="0%" x2="0%" y2="100%">' +
          '<stop offset="0%" stop-color="#3B82F6" />' +
          '<stop offset="35%" stop-color="#1E3A8A" />' +
          '<stop offset="100%" stop-color="#172554" />' +
        "</linearGradient>" +
      "</defs>";

    /* Top short-name lines */
    const topText = clean(shortNameText);
    const topLines = topText ? wrapLines(topText, 36) : ["NEW NUT"];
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

    /* Size scaling calculations */
    const dMatch = diameter.match(/^M(\d+(?:\.\d+)?)$/);
    const dParsed = dMatch ? parseFloat(dMatch[1]) : NaN;
    const dNum = (!isNaN(dParsed) && dParsed > 0) ? dParsed : 16;

    const W = 1.73 * dNum;
    let hFactor = 0.8;
    if (type === "THIN" || type === "JAM") hFactor = 0.5;
    else if (type === "SELF LOCKING") hFactor = 0.9;
    else if (type === "NYLOC") hFactor = 1.2;
    else if (type === "COUPLING") hFactor = 3.0;
    else if (type === "SLOTTED") hFactor = 1.15;
    else if (type === "CASTLE") hFactor = 1.25;
    else if (type === "FLANGE") hFactor = 1.0;
    else if (type === "CAP") hFactor = 1.45;
    else if (type === "WING") hFactor = 1.15;
    else if (type === "SQUARE") hFactor = 0.8;
    else if (type === "HEAVY HEX") hFactor = 1.05;
    else if (type === "NYLOC JAM") hFactor = 0.85;
    else if (type === "K-LOCK") hFactor = 1.0;
    else if (type === "SERRATED FLANGE") hFactor = 1.0;
    else if (type === "MACHINE") hFactor = 0.52;
    else if (type === "KNURLED") hFactor = 0.85;
    else if (type === "TEE") hFactor = 1.05;
    else if (type === "BARREL" || type === "CROSS BARREL") hFactor = 0.85;
    else if (type === "CAGE") hFactor = 1.0;
    else if (type === "G") hFactor = 1.15;
    else if (type === "J") hFactor = 1.25;
    else if (type === "U") hFactor = 1.15;
    else if (type === "T-SLOT") hFactor = 0.78;
    else if (type === "THREADED INSERT") hFactor = 1.45;
    else if (type === "LEVELLING") hFactor = 1.08;
    else if (type === "SPLIT") hFactor = 0.85;

    const hNum = hFactor * dNum;
    const sc = Math.min(6, 120 / hNum, 110 / W);

    const nutW = W * sc;
    const totalH = hNum * sc;
    const boreW = dNum * sc;

    const PITCH_TABLE = {
      4: 0.7, 5: 0.8, 6: 1, 7: 1, 8: 1.25, 10: 1.5, 12: 1.75, 14: 2,
      16: 2, 18: 2.5, 20: 2.5, 22: 2.5, 24: 3, 27: 3, 30: 3.5, 36: 4, 42: 4.5
    };
    const stdPitch = PITCH_TABLE[Math.round(dNum)] || Math.max(0.7, dNum * 0.125);
    const threadStep = Math.max(stdPitch * sc, 4);

    /* Geometry anchored around cx = 166 */
    const cx = 166;
    const xL = cx - nutW / 2;
    const xR = cx + nutW / 2;
    const fW = nutW / 4;
    const xF1 = xL + fW;
    const xF2 = xR - fW;
    const xBoreL = cx - boreW / 2;
    const xBoreR = cx + boreW / 2;
    const yOffset = topShift;

    const drawHexBody = function (yTop, yBot) {
      const bodyH = Math.max(8, yBot - yTop);
      const hRound = Math.max(1.8, Math.min(4.5, bodyH * 0.14));

      const leftFace =
        "M " + f2(xL) + " " + f2(yBot - hRound) +
        " V " + f2(yTop + hRound) +
        " Q " + f2(xL) + " " + f2(yTop) + " " + f2(xF1) + " " + f2(yTop) +
        " V " + f2(yBot) +
        " Q " + f2(xL) + " " + f2(yBot) + " " + f2(xL) + " " + f2(yBot - hRound) + " Z";

      const centerFace =
        "M " + f2(xF1) + " " + f2(yBot) +
        " V " + f2(yTop) +
        " Q " + cx + " " + f2(yTop - hRound * 0.65) + " " + f2(xF2) + " " + f2(yTop) +
        " V " + f2(yBot) +
        " Q " + cx + " " + f2(yBot + hRound * 0.65) + " " + f2(xF1) + " " + f2(yBot) + " Z";

      const rightFace =
        "M " + f2(xF2) + " " + f2(yBot) +
        " V " + f2(yTop) +
        " Q " + f2(xR) + " " + f2(yTop) + " " + f2(xR) + " " + f2(yTop + hRound) +
        " V " + f2(yBot - hRound) +
        " Q " + f2(xR) + " " + f2(yBot) + " " + f2(xF2) + " " + f2(yBot) + " Z";

      /* Bore curved thread lines */
      const bx1 = f2(xBoreL + 1);
      const bx2 = f2(xBoreR - 1);
      const dip = Math.max(1.2, Math.min(2.6, boreW * 0.06));
      const slope = Math.max(0.7, Math.min(1.8, threadStep * 0.25));
      const threadCurves = [];
      for (let ty = yTop + 3.5; ty <= yBot - 3.5; ty += threadStep) {
        const ya = f2(ty);
        const yb = f2(ty + slope);
        const yCtrl = f2((ya + yb) * 0.5 + dip);
        threadCurves.push(
          '<path data-part="nut-all" d="M ' + bx1 + " " + ya + " Q " + cx + " " + yCtrl + " " + bx2 + " " + yb + '" fill="none" stroke="' + c3 + '" stroke-width="1.35" stroke-linecap="round" opacity="0.72" />' +
          '<path data-part="nut-all" d="M ' + bx1 + " " + f2(ya + 0.9) + " Q " + cx + " " + f2(yCtrl + 0.9) + " " + bx2 + " " + f2(yb + 0.9) + '" fill="none" stroke="#FFFFFF" stroke-width="0.75" stroke-linecap="round" opacity="0.4" />'
        );
      }

      return (
        '<path data-part="nut-all" d="' + leftFace + '" fill="url(#' + gHeadL + ')" stroke="' + cs + '" stroke-width="1.1" stroke-linejoin="round" />' +
        '<path data-part="nut-all" d="' + centerFace + '" fill="url(#' + gHeadC + ')" stroke="' + cs + '" stroke-width="1.1" stroke-linejoin="round" />' +
        '<path data-part="nut-all" d="' + rightFace + '" fill="url(#' + gHeadR + ')" stroke="' + cs + '" stroke-width="1.1" stroke-linejoin="round" />' +
        '<line data-part="nut-all" x1="' + f2(xBoreL) + '" y1="' + f2(yTop + 1) + '" x2="' + f2(xBoreL) + '" y2="' + f2(yBot - 1) + '" stroke="' + c3 + '" stroke-width="1.3" stroke-dasharray="3 2.5" />' +
        '<line data-part="nut-all" x1="' + f2(xBoreR) + '" y1="' + f2(yTop + 1) + '" x2="' + f2(xBoreR) + '" y2="' + f2(yBot - 1) + '" stroke="' + c3 + '" stroke-width="1.3" stroke-dasharray="3 2.5" />' +
        threadCurves.join("")
      );
    };

    const dimTopY = (type === "COUPLING" ? 74 : 90) + yOffset;
    const nutTopY = dimTopY;
    const nutBotY = dimTopY + totalH;

    let shapeSvg = "";
    let typeTargetX = xR;
    let typeTargetY = nutTopY + totalH * 0.25;
    let matTargetY = nutTopY + totalH * 0.5;
    let gradeTargetY = nutTopY + totalH * 0.78;

    const drawHexBodyAtWidth = function (yTop, yBot, wPx) {
      const bL = cx - wPx / 2;
      const bR = cx + wPx / 2;
      const bFW = wPx / 4;
      const bF1 = bL + bFW;
      const bF2 = bR - bFW;
      const bodyH = Math.max(8, yBot - yTop);
      const hRound = Math.max(1.8, Math.min(4.5, bodyH * 0.14));

      const leftFace =
        "M " + f2(bL) + " " + f2(yBot - hRound) +
        " V " + f2(yTop + hRound) +
        " Q " + f2(bL) + " " + f2(yTop) + " " + f2(bF1) + " " + f2(yTop) +
        " V " + f2(yBot) +
        " Q " + f2(bL) + " " + f2(yBot) + " " + f2(bL) + " " + f2(yBot - hRound) + " Z";

      const centerFace =
        "M " + f2(bF1) + " " + f2(yBot) +
        " V " + f2(yTop) +
        " Q " + cx + " " + f2(yTop - hRound * 0.65) + " " + f2(bF2) + " " + f2(yTop) +
        " V " + f2(yBot) +
        " Q " + cx + " " + f2(yBot + hRound * 0.65) + " " + f2(bF1) + " " + f2(yBot) + " Z";

      const rightFace =
        "M " + f2(bF2) + " " + f2(yBot) +
        " V " + f2(yTop) +
        " Q " + f2(bR) + " " + f2(yTop) + " " + f2(bR) + " " + f2(yTop + hRound) +
        " V " + f2(yBot - hRound) +
        " Q " + f2(bR) + " " + f2(yBot) + " " + f2(bF2) + " " + f2(yBot) + " Z";

      const bx1 = f2(xBoreL + 1);
      const bx2 = f2(xBoreR - 1);
      const dip = Math.max(1.2, Math.min(2.6, boreW * 0.06));
      const slope = Math.max(0.7, Math.min(1.8, threadStep * 0.25));
      const threadCurves = [];
      for (let ty = yTop + 3.5; ty <= yBot - 3.5; ty += threadStep) {
        const ya = f2(ty);
        const yb = f2(ty + slope);
        const yCtrl = f2((ya + yb) * 0.5 + dip);
        threadCurves.push(
          '<path data-part="nut-all" d="M ' + bx1 + " " + ya + " Q " + cx + " " + yCtrl + " " + bx2 + " " + yb + '" fill="none" stroke="' + c3 + '" stroke-width="1.35" stroke-linecap="round" opacity="0.72" />' +
          '<path data-part="nut-all" d="M ' + bx1 + " " + f2(ya + 0.9) + " Q " + cx + " " + f2(yCtrl + 0.9) + " " + bx2 + " " + f2(yb + 0.9) + '" fill="none" stroke="#FFFFFF" stroke-width="0.75" stroke-linecap="round" opacity="0.4" />'
        );
      }

      return (
        '<path data-part="nut-all" d="' + leftFace + '" fill="url(#' + gHeadL + ')" stroke="' + cs + '" stroke-width="1.1" stroke-linejoin="round" />' +
        '<path data-part="nut-all" d="' + centerFace + '" fill="url(#' + gHeadC + ')" stroke="' + cs + '" stroke-width="1.1" stroke-linejoin="round" />' +
        '<path data-part="nut-all" d="' + rightFace + '" fill="url(#' + gHeadR + ')" stroke="' + cs + '" stroke-width="1.1" stroke-linejoin="round" />' +
        '<line data-part="nut-all" x1="' + f2(xBoreL) + '" y1="' + f2(yTop + 1) + '" x2="' + f2(xBoreL) + '" y2="' + f2(yBot - 1) + '" stroke="' + c3 + '" stroke-width="1.3" stroke-dasharray="3 2.5" />' +
        '<line data-part="nut-all" x1="' + f2(xBoreR) + '" y1="' + f2(yTop + 1) + '" x2="' + f2(xBoreR) + '" y2="' + f2(yBot - 1) + '" stroke="' + c3 + '" stroke-width="1.3" stroke-dasharray="3 2.5" />' +
        threadCurves.join("")
      );
    };

    const drawOpenSlots = function (yTop, slotH, slotW, xs) {
      const sR = Math.min(slotW / 2, slotH * 0.4);
      return xs.map(function (sx) {
        const sl = f2(sx - slotW / 2);
        const sr = f2(sx + slotW / 2);
        const syTop = f2(yTop - 1.4);
        const syBot = f2(yTop + slotH);
        const d =
          "M " + sl + " " + syTop +
          " V " + f2(syBot - sR) +
          " Q " + sl + " " + syBot + " " + f2(sx) + " " + syBot +
          " Q " + sr + " " + syBot + " " + sr + " " + f2(syBot - sR) +
          " V " + syTop + " Z";
        const edgeD =
          "M " + sl + " " + f2(yTop) +
          " V " + f2(syBot - sR) +
          " Q " + sl + " " + syBot + " " + f2(sx) + " " + syBot +
          " Q " + sr + " " + syBot + " " + sr + " " + f2(syBot - sR) +
          " V " + f2(yTop);
        return (
          '<path data-part="nut-all type" d="' + d + '" fill="#FFFFFF" stroke="none" />' +
          '<path data-part="nut-all type" d="' + edgeD + '" fill="none" stroke="' + cs + '" stroke-width="1.1" stroke-linejoin="round" />'
        );
      }).join("");
    };

    let sideRightEdge = xR;
    let diaBoreL = xBoreL;
    let diaBoreR = xBoreR;
    let diaLineEndY = nutTopY;
    if (type === "NYLOC") {
      const hexH = 0.8 * dNum * sc;
      const ringH = 0.4 * dNum * sc;
      const yRingTop = dimTopY;
      const yHexTop = dimTopY + ringH;
      const yHexBot = nutBotY;

      const nylonW = nutW * 0.72;
      const nL = cx - nylonW / 2;
      const nR = cx + nylonW / 2;
      const collarTopY = yRingTop + ringH * 0.48;
      const collarWTop = nutW * 0.80;
      const collarWBot = nutW * 0.92;

      typeTargetX = nR;
      typeTargetY = yRingTop + ringH * 0.45;
      matTargetY = yHexTop + hexH * 0.45;
      gradeTargetY = yHexTop + hexH * 0.78;

      shapeSvg =
        '<rect data-part="nut-all type" x="' + f2(nL) + '" y="' + f2(yRingTop) + '" width="' + f2(nylonW) + '" height="' + f2(ringH + 2) + '" rx="' + f2(Math.min(10, ringH * 0.52)) + '" fill="url(#' + gNylon + ')" stroke="#0F172A" stroke-width="1.2" />' +
        '<line data-part="nut-all type" x1="' + f2(nL + nylonW * 0.14) + '" y1="' + f2(yRingTop + Math.max(2.5, ringH * 0.24)) + '" x2="' + f2(nR - nylonW * 0.14) + '" y2="' + f2(yRingTop + Math.max(2.5, ringH * 0.24)) + '" stroke="#93C5FD" stroke-width="1.3" stroke-linecap="round" opacity="0.75" />' +
        '<line data-part="nut-all type" x1="' + f2(xBoreL) + '" y1="' + f2(yRingTop + 1) + '" x2="' + f2(xBoreL) + '" y2="' + f2(yHexTop) + '" stroke="#93C5FD" stroke-width="1.15" stroke-dasharray="2.5 2" />' +
        '<line data-part="nut-all type" x1="' + f2(xBoreR) + '" y1="' + f2(yRingTop + 1) + '" x2="' + f2(xBoreR) + '" y2="' + f2(yHexTop) + '" stroke="#93C5FD" stroke-width="1.15" stroke-dasharray="2.5 2" />' +
        '<path data-part="nut-all type" d="M ' + f2(cx - collarWBot / 2) + " " + f2(yHexTop) + " L " + f2(cx - collarWTop / 2) + " " + f2(collarTopY) + " H " + f2(cx + collarWTop / 2) + " L " + f2(cx + collarWBot / 2) + " " + f2(yHexTop) + ' Z" fill="url(#' + gHeadC + ')" stroke="' + cs + '" stroke-width="1.1" stroke-linejoin="round" />' +
        drawHexBody(yHexTop, yHexBot);
    } else if (type === "SELF LOCKING") {
      const coneH = totalH * 0.26;
      const yHexTop = dimTopY + coneH;
      const yHexBot = nutBotY;
      const coneWTop = nutW * 0.72;
      const coneWBot = nutW * 0.90;

      typeTargetX = cx + (coneWTop + coneWBot) * 0.25;
      typeTargetY = dimTopY + coneH * 0.5;
      matTargetY = yHexTop + (yHexBot - yHexTop) * 0.45;
      gradeTargetY = yHexTop + (yHexBot - yHexTop) * 0.78;

      const slotD = Math.max(4, coneH * 0.58);
      shapeSvg =
        '<path data-part="nut-all type" d="M ' + f2(cx - coneWBot / 2) + " " + f2(yHexTop) + " L " + f2(cx - coneWTop / 2) + " " + f2(dimTopY) + " H " + f2(cx + coneWTop / 2) + " L " + f2(cx + coneWBot / 2) + " " + f2(yHexTop) + ' Z" fill="url(#' + gHeadC + ')" stroke="' + cs + '" stroke-width="1.1" stroke-linejoin="round" />' +
        '<path data-part="nut-all type" d="M ' + f2(cx - coneWTop * 0.26) + " " + f2(dimTopY) + " v " + f2(slotD) + " M " + cx + " " + f2(dimTopY) + " v " + f2(slotD) + " M " + f2(cx + coneWTop * 0.26) + " " + f2(dimTopY) + " v " + f2(slotD) + '" stroke="' + cs + '" stroke-width="1.3" stroke-linecap="round" />' +
        '<line data-part="nut-all" x1="' + f2(xBoreL) + '" y1="' + f2(dimTopY + 1) + '" x2="' + f2(xBoreL) + '" y2="' + f2(yHexTop) + '" stroke="' + c3 + '" stroke-width="1.2" stroke-dasharray="2.5 2" />' +
        '<line data-part="nut-all" x1="' + f2(xBoreR) + '" y1="' + f2(dimTopY + 1) + '" x2="' + f2(xBoreR) + '" y2="' + f2(yHexTop) + '" stroke="' + c3 + '" stroke-width="1.2" stroke-dasharray="2.5 2" />' +
        drawHexBody(yHexTop, yHexBot);
    } else if (type === "SLOTTED") {
      const slotH = Math.max(7, Math.min(totalH * 0.34, 24));
      const slotW = Math.max(5.5, nutW * 0.12);
      typeTargetX = xR;
      typeTargetY = dimTopY + slotH * 0.5;
      matTargetY = dimTopY + totalH * 0.58;
      gradeTargetY = dimTopY + totalH * 0.82;
      shapeSvg =
        drawHexBodyAtWidth(dimTopY, nutBotY, nutW) +
        drawOpenSlots(dimTopY, slotH, slotW, [cx - nutW * 0.29, cx, cx + nutW * 0.29]);
    } else if (type === "CASTLE") {
      const crownH = Math.max(10, totalH * 0.36);
      const yHexTop = dimTopY + crownH;
      const hexH = nutBotY - yHexTop;
      const crownW = nutW * 0.76;
      const cL = cx - crownW / 2;
      const cR = cx + crownW / 2;
      const crownRound = Math.max(2, Math.min(4.5, crownH * 0.22));
      const slotH = Math.max(6, crownH * 0.62);
      const slotW = Math.max(4.5, crownW * 0.14);

      typeTargetX = cR;
      typeTargetY = dimTopY + crownH * 0.45;
      matTargetY = yHexTop + hexH * 0.45;
      gradeTargetY = yHexTop + hexH * 0.78;

      shapeSvg =
        '<path data-part="nut-all type" d="M ' + f2(cL) + " " + f2(yHexTop + 1) + " V " + f2(dimTopY + crownRound) + " Q " + f2(cL) + " " + f2(dimTopY) + " " + f2(cL + crownRound) + " " + f2(dimTopY) + " H " + f2(cR - crownRound) + " Q " + f2(cR) + " " + f2(dimTopY) + " " + f2(cR) + " " + f2(dimTopY + crownRound) + " V " + f2(yHexTop + 1) + ' Z" fill="url(#' + gHeadC + ')" stroke="' + cs + '" stroke-width="1.1" stroke-linejoin="round" />' +
        '<line data-part="nut-all" x1="' + f2(xBoreL) + '" y1="' + f2(dimTopY + 1) + '" x2="' + f2(xBoreL) + '" y2="' + f2(yHexTop) + '" stroke="' + c3 + '" stroke-width="1.2" stroke-dasharray="2.5 2" />' +
        '<line data-part="nut-all" x1="' + f2(xBoreR) + '" y1="' + f2(dimTopY + 1) + '" x2="' + f2(xBoreR) + '" y2="' + f2(yHexTop) + '" stroke="' + c3 + '" stroke-width="1.2" stroke-dasharray="2.5 2" />' +
        drawOpenSlots(dimTopY, slotH, slotW, [cx - crownW * 0.28, cx, cx + crownW * 0.28]) +
        drawHexBodyAtWidth(yHexTop, nutBotY, nutW);
    } else if (type === "FLANGE") {
      const flangeH = Math.max(7, Math.min(16, totalH * 0.24));
      const yFlangeTop = nutBotY - flangeH;
      const hexH = yFlangeTop - dimTopY;
      const hexW = Math.max(boreW + 10, nutW * 0.80);
      const flangeW = Math.min(120, Math.max(hexW + 20, nutW * 1.09));
      const flL = cx - flangeW / 2;
      const flR = cx + flangeW / 2;
      const flRCorner = Math.min(3.2, flangeH * 0.35);

      sideRightEdge = cx + hexW / 2;
      typeTargetX = flR;
      typeTargetY = yFlangeTop + flangeH * 0.5;
      matTargetY = dimTopY + hexH * 0.38;
      gradeTargetY = dimTopY + hexH * 0.74;

      const serrations = [];
      for (let s = -3; s <= 3; s++) {
        const sx = f2(cx + s * (flangeW * 0.125));
        serrations.push('<line data-part="nut-all type" x1="' + sx + '" y1="' + f2(nutBotY - Math.min(3, flangeH * 0.32)) + '" x2="' + sx + '" y2="' + f2(nutBotY) + '" stroke="' + cs + '" stroke-width="0.9" opacity="0.55" />');
      }

      shapeSvg =
        '<path data-part="nut-all type" d="M ' + f2(flL) + " " + f2(nutBotY - 1) + " V " + f2(yFlangeTop + flRCorner) + " Q " + f2(flL) + " " + f2(yFlangeTop) + " " + f2(flL + flRCorner * 2) + " " + f2(yFlangeTop) + " H " + f2(flR - flRCorner * 2) + " Q " + f2(flR) + " " + f2(yFlangeTop) + " " + f2(flR) + " " + f2(yFlangeTop + flRCorner) + " V " + f2(nutBotY - 1) + ' Q ' + f2(flR) + ' ' + f2(nutBotY) + ' ' + f2(flR - flRCorner) + ' ' + f2(nutBotY) + ' H ' + f2(flL + flRCorner) + ' Q ' + f2(flL) + ' ' + f2(nutBotY) + ' ' + f2(flL) + ' ' + f2(nutBotY - 1) + ' Z" fill="url(#' + gHeadC + ')" stroke="' + cs + '" stroke-width="1.15" stroke-linejoin="round" />' +
        '<line data-part="nut-all" x1="' + f2(xBoreL) + '" y1="' + f2(yFlangeTop) + '" x2="' + f2(xBoreL) + '" y2="' + f2(nutBotY - 1) + '" stroke="' + c3 + '" stroke-width="1.2" stroke-dasharray="2.5 2" />' +
        '<line data-part="nut-all" x1="' + f2(xBoreR) + '" y1="' + f2(yFlangeTop) + '" x2="' + f2(xBoreR) + '" y2="' + f2(nutBotY - 1) + '" stroke="' + c3 + '" stroke-width="1.2" stroke-dasharray="2.5 2" />' +
        serrations.join("") +
        drawHexBodyAtWidth(dimTopY, yFlangeTop, hexW);
    } else if (type === "CAP") {
      const domeH = Math.max(14, totalH * 0.48);
      const yDomeBot = dimTopY + domeH;
      const hexH = nutBotY - yDomeBot;
      const domeW = Math.max(boreW + 10, nutW * 0.86);
      const dL = cx - domeW / 2;
      const dR = cx + domeW / 2;
      const dRx = domeW / 2;
      const dRy = domeH;
      const collarH = Math.max(2.5, Math.min(5, totalH * 0.06));
      const collarW = domeW * 1.04;
      const cavityTopY = dimTopY + Math.max(5, domeH * 0.24);

      typeTargetX = cx + dRx * 0.86;
      typeTargetY = dimTopY + domeH * 0.42;
      matTargetY = yDomeBot + hexH * 0.44;
      gradeTargetY = yDomeBot + hexH * 0.78;

      shapeSvg =
        '<path data-part="nut-all type" d="M ' + f2(dL) + " " + f2(yDomeBot) + " A " + f2(dRx) + " " + f2(dRy) + " 0 0 1 " + f2(dR) + " " + f2(yDomeBot) + ' Z" fill="url(#' + gHeadV + ')" stroke="' + cs + '" stroke-width="1.15" stroke-linejoin="round" />' +
        '<path data-part="nut-all type" d="M ' + f2(dL + dRx * 0.28) + " " + f2(yDomeBot - dRy * 0.35) + " A " + f2(dRx * 0.74) + " " + f2(dRy * 0.76) + " 0 0 1 " + f2(cx - dRx * 0.12) + " " + f2(dimTopY + dRy * 0.18) + '" fill="none" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" opacity="0.6" />' +
        '<path data-part="nut-all" d="M ' + f2(xBoreL) + " " + f2(yDomeBot) + " V " + f2(cavityTopY + 5) + " Q " + cx + " " + f2(cavityTopY - 2) + " " + f2(xBoreR) + " " + f2(cavityTopY + 5) + " V " + f2(yDomeBot) + '" fill="none" stroke="' + c3 + '" stroke-width="1.15" stroke-dasharray="2.5 2" />' +
        '<rect data-part="nut-all type" x="' + f2(cx - collarW / 2) + '" y="' + f2(yDomeBot - collarH) + '" width="' + f2(collarW) + '" height="' + f2(collarH + 0.8) + '" rx="1.2" fill="url(#' + gHeadC + ')" stroke="' + cs + '" stroke-width="1" />' +
        drawHexBodyAtWidth(yDomeBot, nutBotY, nutW);
    } else if (type === "WING") {
      const bodyWBot = Math.max(30, Math.min(44, nutW * 0.42));
      const bodyWTop = Math.max(20, bodyWBot * 0.68);
      const bodyH = Math.max(18, totalH * 0.44);
      const yBodyTop = nutBotY - bodyH;
      const yBodyBot = nutBotY;
      const bTopL = cx - bodyWTop / 2;
      const bTopR = cx + bodyWTop / 2;
      const bBotL = cx - bodyWBot / 2;
      const bBotR = cx + bodyWBot / 2;
      const bodyCh = Math.max(1.8, Math.min(3.2, bodyH * 0.11));

      const wingReach = Math.min(54, Math.max(bodyWBot / 2 + 28, nutW * 0.50));
      const earR = Math.max(9.5, Math.min(13.5, totalH * 0.22));
      const earCxOff = wingReach - earR;
      const wTopY = dimTopY - 4;
      const earCy = wTopY + earR;
      const joinTopX = (bodyWTop + bodyWBot) * 0.24 - 1.5;
      const joinBotX = bodyWBot * 0.46 - 2;
      const wJoinTopY = yBodyBot - bodyH * 0.42;
      const wJoinBotY = yBodyBot - bodyH * 0.08;

      const buildWingPath = function (sign) {
        const pts = [];
        // Lower edge sweeping from lower body side out and sharply up to bottom of rounded ear
        const b0x = cx + sign * joinBotX, b0y = wJoinBotY;
        const b1x = cx + sign * (earCxOff * 0.86), b1y = yBodyBot - bodyH * 0.16;
        const b2a = (48 * Math.PI) / 180;
        const b2x = cx + sign * (earCxOff + earR * Math.cos(b2a));
        const b2y = earCy + earR * Math.sin(b2a);
        for (let i = 0; i <= 6; i++) {
          const t = i / 6;
          const u = 1 - t;
          pts.push([u * u * b0x + 2 * u * t * b1x + t * t * b2x, u * u * b0y + 2 * u * t * b1y + t * t * b2y]);
        }
        // Rounded outer ear arc rising to wTopY
        for (let i = 1; i <= 10; i++) {
          const ang = ((48 - (168 * i) / 10) * Math.PI) / 180;
          pts.push([cx + sign * (earCxOff + earR * Math.cos(ang)), earCy + earR * Math.sin(ang)]);
        }
        // Upper-inner edge angled sharply outward & upward from lower side of body (clear V gap)
        const u0a = (-120 * Math.PI) / 180;
        const u0x = cx + sign * (earCxOff + earR * Math.cos(u0a));
        const u0y = earCy + earR * Math.sin(u0a);
        const u1x = cx + sign * (earCxOff * 0.72), u1y = yBodyTop - bodyH * 0.06;
        const u2x = cx + sign * joinTopX, u2y = wJoinTopY;
        for (let i = 1; i <= 6; i++) {
          const t = i / 6;
          const u = 1 - t;
          pts.push([u * u * u0x + 2 * u * t * u1x + t * t * u2x, u * u * u0y + 2 * u * t * u1y + t * t * u2y]);
        }
        return pts;
      };

      const toPath = function (pts) {
        return "M " + pts.map(function (p) { return f2(p[0]) + " " + f2(p[1]); }).join(" L ") + " Z";
      };

      const leftWingPts = buildWingPath(-1);
      const rightWingPts = buildWingPath(1);
      const leftWing = toPath(leftWingPts);
      const rightWing = toPath(rightWingPts);

      const wBoreW = Math.min(boreW, bodyWTop - 7);
      const wxBoreL = cx - wBoreW / 2;
      const wxBoreR = cx + wBoreW / 2;
      diaBoreL = wxBoreL;
      diaBoreR = wxBoreR;
      diaLineEndY = yBodyTop;
      const bx1 = f2(wxBoreL + 1);
      const bx2 = f2(wxBoreR - 1);
      const dip = Math.max(0.9, Math.min(1.9, wBoreW * 0.06));
      const slope = Math.max(0.6, Math.min(1.3, threadStep * 0.22));
      const threadCurves = [];
      for (let ty = yBodyTop + 3.5; ty <= yBodyBot - 3.5; ty += threadStep) {
        const ya = f2(ty);
        const yb = f2(ty + slope);
        const yCtrl = f2((ya + yb) * 0.5 + dip);
        threadCurves.push(
          '<path data-part="nut-all" d="M ' + bx1 + " " + ya + " Q " + cx + " " + yCtrl + " " + bx2 + " " + yb + '" fill="none" stroke="' + c3 + '" stroke-width="1.15" stroke-linecap="round" opacity="0.72" />' +
          '<path data-part="nut-all" d="M ' + bx1 + " " + f2(ya + 0.8) + " Q " + cx + " " + f2(yCtrl + 0.8) + " " + bx2 + " " + f2(yb + 0.8) + '" fill="none" stroke="#FFFFFF" stroke-width="0.6" stroke-linecap="round" opacity="0.4" />'
        );
      }

      const bodyPath =
        "M " + f2(bTopL + bodyCh) + " " + f2(yBodyTop) +
        " H " + f2(bTopR - bodyCh) +
        " L " + f2(bTopR) + " " + f2(yBodyTop + bodyCh) +
        " L " + f2(bBotR) + " " + f2(yBodyBot - bodyCh) +
        " L " + f2(bBotR - bodyCh * 0.6) + " " + f2(yBodyBot) +
        " H " + f2(bBotL + bodyCh * 0.6) +
        " L " + f2(bBotL) + " " + f2(yBodyBot - bodyCh) +
        " L " + f2(bTopL) + " " + f2(yBodyTop + bodyCh) + " Z";

      // Anchor pointers directly on the right wing outer arc & lower swept edge so no dot floats in space
      typeTargetX = rightWingPts[10][0];
      typeTargetY = rightWingPts[10][1];
      sideRightEdge = rightWingPts[6][0];
      matTargetY = rightWingPts[7][1];
      gradeTargetY = rightWingPts[6][1];

      shapeSvg =
        '<path data-part="nut-all type" d="' + leftWing + '" fill="url(#' + gHeadL + ')" stroke="' + cs + '" stroke-width="1.15" stroke-linejoin="round" />' +
        '<path data-part="nut-all type" d="' + rightWing + '" fill="url(#' + gHeadR + ')" stroke="' + cs + '" stroke-width="1.15" stroke-linejoin="round" />' +
        '<path data-part="nut-all type" d="' + bodyPath + '" fill="url(#' + gHeadC + ')" stroke="' + cs + '" stroke-width="1.15" stroke-linejoin="round" />' +
        '<line data-part="nut-all" x1="' + f2(wxBoreL) + '" y1="' + f2(yBodyTop + 1) + '" x2="' + f2(wxBoreL) + '" y2="' + f2(yBodyBot - 1) + '" stroke="' + c3 + '" stroke-width="1.2" stroke-dasharray="3 2.5" />' +
        '<line data-part="nut-all" x1="' + f2(wxBoreR) + '" y1="' + f2(yBodyTop + 1) + '" x2="' + f2(wxBoreR) + '" y2="' + f2(yBodyBot - 1) + '" stroke="' + c3 + '" stroke-width="1.2" stroke-dasharray="3 2.5" />' +
        threadCurves.join("");
    } else if (type === "SQUARE") {
      const sqW = Math.min(110, Math.max(boreW + 10, nutW * 0.87));
      const sL = cx - sqW / 2;
      const sR = cx + sqW / 2;
      const bev = Math.max(1.8, Math.min(3.5, totalH * 0.08));
      const bx1 = f2(xBoreL + 1);
      const bx2 = f2(xBoreR - 1);
      const dip = Math.max(1.2, Math.min(2.6, boreW * 0.06));
      const slope = Math.max(0.7, Math.min(1.8, threadStep * 0.25));
      const threadCurves = [];
      for (let ty = dimTopY + 3.5; ty <= nutBotY - 3.5; ty += threadStep) {
        const ya = f2(ty);
        const yb = f2(ty + slope);
        const yCtrl = f2((ya + yb) * 0.5 + dip);
        threadCurves.push(
          '<path data-part="nut-all" d="M ' + bx1 + " " + ya + " Q " + cx + " " + yCtrl + " " + bx2 + " " + yb + '" fill="none" stroke="' + c3 + '" stroke-width="1.35" stroke-linecap="round" opacity="0.72" />' +
          '<path data-part="nut-all" d="M ' + bx1 + " " + f2(ya + 0.9) + " Q " + cx + " " + f2(yCtrl + 0.9) + " " + bx2 + " " + f2(yb + 0.9) + '" fill="none" stroke="#FFFFFF" stroke-width="0.75" stroke-linecap="round" opacity="0.4" />'
        );
      }

      sideRightEdge = sR;
      typeTargetX = sR;
      typeTargetY = dimTopY + totalH * 0.26;
      matTargetY = dimTopY + totalH * 0.54;
      gradeTargetY = dimTopY + totalH * 0.80;

      shapeSvg =
        '<path data-part="nut-all type" d="M ' + f2(sL + bev) + " " + f2(dimTopY) + " H " + f2(sR - bev) + " L " + f2(sR) + " " + f2(dimTopY + bev) + " V " + f2(nutBotY - bev) + " L " + f2(sR - bev) + " " + f2(nutBotY) + " H " + f2(sL + bev) + " L " + f2(sL) + " " + f2(nutBotY - bev) + " V " + f2(dimTopY + bev) + ' Z" fill="url(#' + gHeadC + ')" stroke="' + cs + '" stroke-width="1.15" stroke-linejoin="round" />' +
        '<line data-part="nut-all" x1="' + f2(sL + 4) + '" y1="' + f2(dimTopY + 3) + '" x2="' + f2(sL + 4) + '" y2="' + f2(nutBotY - 3) + '" stroke="#FFFFFF" stroke-width="1.2" opacity="0.45" stroke-linecap="round" />' +
        '<line data-part="nut-all" x1="' + f2(xBoreL) + '" y1="' + f2(dimTopY + 1) + '" x2="' + f2(xBoreL) + '" y2="' + f2(nutBotY - 1) + '" stroke="' + c3 + '" stroke-width="1.3" stroke-dasharray="3 2.5" />' +
        '<line data-part="nut-all" x1="' + f2(xBoreR) + '" y1="' + f2(dimTopY + 1) + '" x2="' + f2(xBoreR) + '" y2="' + f2(nutBotY - 1) + '" stroke="' + c3 + '" stroke-width="1.3" stroke-dasharray="3 2.5" />' +
        threadCurves.join("");
    } else if (type === "HEAVY HEX") {
      const heavyW = Math.min(120, Math.max(nutW + 10, nutW * 1.12));
      sideRightEdge = cx + heavyW / 2;
      typeTargetX = sideRightEdge;
      typeTargetY = dimTopY + totalH * 0.24;
      matTargetY = dimTopY + totalH * 0.52;
      gradeTargetY = dimTopY + totalH * 0.80;
      shapeSvg = drawHexBodyAtWidth(dimTopY, nutBotY, heavyW);
    } else if (type === "NYLOC JAM") {
      const ringH = Math.max(7, totalH * 0.40);
      const yRingTop = dimTopY;
      const yHexTop = dimTopY + ringH;
      const hexH = nutBotY - yHexTop;

      const nylonW = nutW * 0.72;
      const nL = cx - nylonW / 2;
      const nR = cx + nylonW / 2;
      const collarTopY = yRingTop + ringH * 0.48;
      const collarWTop = nutW * 0.80;
      const collarWBot = nutW * 0.92;

      typeTargetX = nR;
      typeTargetY = yRingTop + ringH * 0.45;
      matTargetY = yHexTop + hexH * 0.45;
      gradeTargetY = yHexTop + hexH * 0.78;

      shapeSvg =
        '<rect data-part="nut-all type" x="' + f2(nL) + '" y="' + f2(yRingTop) + '" width="' + f2(nylonW) + '" height="' + f2(ringH + 1.6) + '" rx="' + f2(Math.min(8, ringH * 0.5)) + '" fill="url(#' + gNylon + ')" stroke="#0F172A" stroke-width="1.2" />' +
        '<line data-part="nut-all type" x1="' + f2(nL + nylonW * 0.14) + '" y1="' + f2(yRingTop + Math.max(2, ringH * 0.24)) + '" x2="' + f2(nR - nylonW * 0.14) + '" y2="' + f2(yRingTop + Math.max(2, ringH * 0.24)) + '" stroke="#93C5FD" stroke-width="1.2" stroke-linecap="round" opacity="0.75" />' +
        '<line data-part="nut-all type" x1="' + f2(xBoreL) + '" y1="' + f2(yRingTop + 1) + '" x2="' + f2(xBoreL) + '" y2="' + f2(yHexTop) + '" stroke="#93C5FD" stroke-width="1.15" stroke-dasharray="2.5 2" />' +
        '<line data-part="nut-all type" x1="' + f2(xBoreR) + '" y1="' + f2(yRingTop + 1) + '" x2="' + f2(xBoreR) + '" y2="' + f2(yHexTop) + '" stroke="#93C5FD" stroke-width="1.15" stroke-dasharray="2.5 2" />' +
        '<path data-part="nut-all type" d="M ' + f2(cx - collarWBot / 2) + " " + f2(yHexTop) + " L " + f2(cx - collarWTop / 2) + " " + f2(collarTopY) + " H " + f2(cx + collarWTop / 2) + " L " + f2(cx + collarWBot / 2) + " " + f2(yHexTop) + ' Z" fill="url(#' + gHeadC + ')" stroke="' + cs + '" stroke-width="1.1" stroke-linejoin="round" />' +
        drawHexBodyAtWidth(yHexTop, nutBotY, nutW);
    } else if (type === "K-LOCK") {
      const washH = Math.max(6, Math.min(11, totalH * 0.17));
      const gap = 1.8;
      const yWashTop = nutBotY - washH;
      const yHexBot = yWashTop - gap;
      const hexH = yHexBot - dimTopY;
      const hexW = Math.max(boreW + 10, nutW * 0.86);
      const washW = Math.min(120, Math.max(hexW + 18, nutW * 1.10));
      const wL = cx - washW / 2;
      const wR = cx + washW / 2;

      sideRightEdge = cx + hexW / 2;
      typeTargetX = wR;
      typeTargetY = yWashTop + washH * 0.5;
      matTargetY = dimTopY + hexH * 0.42;
      gradeTargetY = dimTopY + hexH * 0.78;

      const teeth = [];
      const nTeeth = 9;
      for (let t = 0; t < nTeeth; t++) {
        const tx = wL + 4 + (t / (nTeeth - 1)) * (washW - 8);
        const tw = Math.max(2.6, washW * 0.04);
        teeth.push(
          '<polygon data-part="nut-all type" points="' + f2(tx - tw) + "," + f2(yWashTop + 0.5) + " " + f2(tx) + "," + f2(yWashTop - 2.4) + " " + f2(tx + tw) + "," + f2(yWashTop + 0.5) + '" fill="url(#' + gHeadC + ')" stroke="' + cs + '" stroke-width="0.9" stroke-linejoin="round" />'
        );
      }

      shapeSvg =
        teeth.join("") +
        '<rect data-part="nut-all type" x="' + f2(wL) + '" y="' + f2(yWashTop) + '" width="' + f2(washW) + '" height="' + f2(washH) + '" rx="1.6" fill="url(#' + gHeadC + ')" stroke="' + cs + '" stroke-width="1.15" />' +
        '<line data-part="nut-all" x1="' + f2(xBoreL) + '" y1="' + f2(yWashTop + 0.5) + '" x2="' + f2(xBoreL) + '" y2="' + f2(nutBotY - 0.5) + '" stroke="' + c3 + '" stroke-width="1.2" stroke-dasharray="2.5 2" />' +
        '<line data-part="nut-all" x1="' + f2(xBoreR) + '" y1="' + f2(yWashTop + 0.5) + '" x2="' + f2(xBoreR) + '" y2="' + f2(nutBotY - 0.5) + '" stroke="' + c3 + '" stroke-width="1.2" stroke-dasharray="2.5 2" />' +
        drawHexBodyAtWidth(dimTopY, yHexBot, hexW);
    } else if (type === "SERRATED FLANGE") {
      const toothH = Math.max(2.6, Math.min(4.2, totalH * 0.065));
      const flangeH = Math.max(7, Math.min(15, totalH * 0.22));
      const yFlangeBot = nutBotY - toothH;
      const yFlangeTop = yFlangeBot - flangeH;
      const hexH = yFlangeTop - dimTopY;
      const hexW = Math.max(boreW + 10, nutW * 0.80);
      const flangeW = Math.min(120, Math.max(hexW + 20, nutW * 1.09));
      const flL = cx - flangeW / 2;
      const flR = cx + flangeW / 2;
      const flRCorner = Math.min(3.2, flangeH * 0.35);

      sideRightEdge = cx + hexW / 2;
      typeTargetX = flR;
      typeTargetY = yFlangeTop + flangeH * 0.55;
      matTargetY = dimTopY + hexH * 0.38;
      gradeTargetY = dimTopY + hexH * 0.74;

      const serrationPts = [f2(flL + 2) + "," + f2(yFlangeBot)];
      const nTeeth = 10;
      const stepX = (flangeW - 4) / nTeeth;
      for (let t = 0; t < nTeeth; t++) {
        const x1 = flL + 2 + t * stepX;
        const xMid = x1 + stepX * 0.5;
        const x2 = x1 + stepX;
        serrationPts.push(f2(xMid) + "," + f2(nutBotY));
        serrationPts.push(f2(x2) + "," + f2(yFlangeBot));
      }

      shapeSvg =
        '<polygon data-part="nut-all type" points="' + serrationPts.join(" ") + '" fill="url(#' + gHeadC + ')" stroke="' + cs + '" stroke-width="1" stroke-linejoin="round" />' +
        '<path data-part="nut-all type" d="M ' + f2(flL) + " " + f2(yFlangeBot) + " V " + f2(yFlangeTop + flRCorner) + " Q " + f2(flL) + " " + f2(yFlangeTop) + " " + f2(flL + flRCorner * 2) + " " + f2(yFlangeTop) + " H " + f2(flR - flRCorner * 2) + " Q " + f2(flR) + " " + f2(yFlangeTop) + " " + f2(flR) + " " + f2(yFlangeTop + flRCorner) + " V " + f2(yFlangeBot) + ' Z" fill="url(#' + gHeadC + ')" stroke="' + cs + '" stroke-width="1.15" stroke-linejoin="round" />' +
        '<line data-part="nut-all" x1="' + f2(xBoreL) + '" y1="' + f2(yFlangeTop) + '" x2="' + f2(xBoreL) + '" y2="' + f2(yFlangeBot) + '" stroke="' + c3 + '" stroke-width="1.2" stroke-dasharray="2.5 2" />' +
        '<line data-part="nut-all" x1="' + f2(xBoreR) + '" y1="' + f2(yFlangeTop) + '" x2="' + f2(xBoreR) + '" y2="' + f2(yFlangeBot) + '" stroke="' + c3 + '" stroke-width="1.2" stroke-dasharray="2.5 2" />' +
        drawHexBodyAtWidth(dimTopY, yFlangeTop, hexW);
    } else if (type === "MACHINE") {
      const machW = Math.max(boreW + 8, nutW * 0.78);
      sideRightEdge = cx + machW / 2;
      typeTargetX = sideRightEdge;
      typeTargetY = dimTopY + totalH * 0.25;
      matTargetY = dimTopY + totalH * 0.54;
      gradeTargetY = dimTopY + totalH * 0.82;
      shapeSvg = drawHexBodyAtWidth(dimTopY, nutBotY, machW);
    } else if (type === "KNURLED") {
      const knW = Math.min(114, Math.max(boreW + 12, nutW * 0.90));
      const kL = cx - knW / 2;
      const kR = cx + knW / 2;
      const bev = Math.max(2, Math.min(4, totalH * 0.10));

      const knurlLines = [];
      const nLines = Math.max(10, Math.round(knW / 5.5));
      for (let i = 1; i < nLines; i++) {
        const kx = kL + (i / nLines) * knW;
        const distFromMid = Math.abs(kx - cx) / (knW / 2);
        const op = distFromMid > 0.75 ? "0.75" : "0.48";
        knurlLines.push(
          '<line data-part="nut-all type" x1="' + f2(kx) + '" y1="' + f2(dimTopY + bev) + '" x2="' + f2(kx) + '" y2="' + f2(nutBotY - bev) + '" stroke="' + cs + '" stroke-width="0.9" opacity="' + op + '" />'
        );
      }

      const bx1 = f2(xBoreL + 1);
      const bx2 = f2(xBoreR - 1);
      const dip = Math.max(1.2, Math.min(2.6, boreW * 0.06));
      const slope = Math.max(0.7, Math.min(1.8, threadStep * 0.25));
      const threadCurves = [];
      for (let ty = dimTopY + 3.5; ty <= nutBotY - 3.5; ty += threadStep) {
        const ya = f2(ty);
        const yb = f2(ty + slope);
        const yCtrl = f2((ya + yb) * 0.5 + dip);
        threadCurves.push(
          '<path data-part="nut-all" d="M ' + bx1 + " " + ya + " Q " + cx + " " + yCtrl + " " + bx2 + " " + yb + '" fill="none" stroke="' + c3 + '" stroke-width="1.3" stroke-linecap="round" opacity="0.65" />' +
          '<path data-part="nut-all" d="M ' + bx1 + " " + f2(ya + 0.9) + " Q " + cx + " " + f2(yCtrl + 0.9) + " " + bx2 + " " + f2(yb + 0.9) + '" fill="none" stroke="#FFFFFF" stroke-width="0.7" stroke-linecap="round" opacity="0.4" />'
        );
      }

      sideRightEdge = kR;
      typeTargetX = kR;
      typeTargetY = dimTopY + totalH * 0.28;
      matTargetY = dimTopY + totalH * 0.56;
      gradeTargetY = dimTopY + totalH * 0.80;

      shapeSvg =
        '<path data-part="nut-all type" d="M ' + f2(kL + bev) + " " + f2(dimTopY) + " H " + f2(kR - bev) + " L " + f2(kR) + " " + f2(dimTopY + bev) + " V " + f2(nutBotY - bev) + " L " + f2(kR - bev) + " " + f2(nutBotY) + " H " + f2(kL + bev) + " L " + f2(kL) + " " + f2(nutBotY - bev) + " V " + f2(dimTopY + bev) + ' Z" fill="url(#' + gHeadC + ')" stroke="' + cs + '" stroke-width="1.15" stroke-linejoin="round" />' +
        knurlLines.join("") +
        '<line data-part="nut-all" x1="' + f2(kL + bev) + '" y1="' + f2(dimTopY + bev) + '" x2="' + f2(kR - bev) + '" y2="' + f2(dimTopY + bev) + '" stroke="' + cs + '" stroke-width="0.85" opacity="0.6" />' +
        '<line data-part="nut-all" x1="' + f2(kL + bev) + '" y1="' + f2(nutBotY - bev) + '" x2="' + f2(kR - bev) + '" y2="' + f2(nutBotY - bev) + '" stroke="' + cs + '" stroke-width="0.85" opacity="0.6" />' +
        '<line data-part="nut-all" x1="' + f2(xBoreL) + '" y1="' + f2(dimTopY + 1) + '" x2="' + f2(xBoreL) + '" y2="' + f2(nutBotY - 1) + '" stroke="' + c3 + '" stroke-width="1.3" stroke-dasharray="3 2.5" />' +
        '<line data-part="nut-all" x1="' + f2(xBoreR) + '" y1="' + f2(dimTopY + 1) + '" x2="' + f2(xBoreR) + '" y2="' + f2(nutBotY - 1) + '" stroke="' + c3 + '" stroke-width="1.3" stroke-dasharray="3 2.5" />' +
        threadCurves.join("");
    } else if (type === "TEE") {
      const flangeH = Math.max(4.5, Math.min(8, totalH * 0.12));
      const yFlangeTop = nutBotY - flangeH;
      const flangeW = Math.min(118, Math.max(boreW + 30, nutW * 1.08));
      const flL = cx - flangeW / 2;
      const flR = cx + flangeW / 2;
      const barrelW = Math.max(boreW + 10, Math.min(flangeW * 0.56, nutW * 0.58));
      const bL = cx - barrelW / 2;
      const bR = cx + barrelW / 2;
      const barrelH = yFlangeTop - dimTopY;
      const bev = Math.max(1.6, Math.min(3, barrelH * 0.08));
      const prongH = Math.max(9, Math.min(20, totalH * 0.30));
      const prongW = Math.max(5.5, Math.min(10, flangeW * 0.09));

      const bx1 = f2(xBoreL + 1);
      const bx2 = f2(xBoreR - 1);
      const dip = Math.max(1.1, Math.min(2.4, boreW * 0.06));
      const slope = Math.max(0.7, Math.min(1.6, threadStep * 0.24));
      const threadCurves = [];
      for (let ty = dimTopY + 3.5; ty <= nutBotY - 3; ty += threadStep) {
        const ya = f2(ty);
        const yb = f2(ty + slope);
        const yCtrl = f2((ya + yb) * 0.5 + dip);
        threadCurves.push(
          '<path data-part="nut-all" d="M ' + bx1 + " " + ya + " Q " + cx + " " + yCtrl + " " + bx2 + " " + yb + '" fill="none" stroke="' + c3 + '" stroke-width="1.25" stroke-linecap="round" opacity="0.7" />' +
          '<path data-part="nut-all" d="M ' + bx1 + " " + f2(ya + 0.85) + " Q " + cx + " " + f2(yCtrl + 0.85) + " " + bx2 + " " + f2(yb + 0.85) + '" fill="none" stroke="#FFFFFF" stroke-width="0.65" stroke-linecap="round" opacity="0.4" />'
        );
      }

      const prongL = '<polygon data-part="nut-all type" points="' + f2(flL + 2) + "," + f2(yFlangeTop) + " " + f2(flL + prongW * 0.32) + "," + f2(yFlangeTop - prongH) + " " + f2(flL + prongW + 2) + "," + f2(yFlangeTop) + '" fill="url(#' + gHeadL + ')" stroke="' + cs + '" stroke-width="1.1" stroke-linejoin="round" />';
      const prongR = '<polygon data-part="nut-all type" points="' + f2(flR - 2) + "," + f2(yFlangeTop) + " " + f2(flR - prongW * 0.32) + "," + f2(yFlangeTop - prongH) + " " + f2(flR - prongW - 2) + "," + f2(yFlangeTop) + '" fill="url(#' + gHeadR + ')" stroke="' + cs + '" stroke-width="1.1" stroke-linejoin="round" />';
      const prongMid = '<polygon data-part="nut-all type" points="' + f2(cx - prongW * 0.45) + "," + f2(yFlangeTop) + " " + cx + "," + f2(yFlangeTop - prongH * 0.72) + " " + f2(cx + prongW * 0.45) + "," + f2(yFlangeTop) + '" fill="url(#' + gHeadC + ')" stroke="' + cs + '" stroke-width="0.95" stroke-linejoin="round" opacity="0.85" />';

      sideRightEdge = bR;
      typeTargetX = flR;
      typeTargetY = yFlangeTop + flangeH * 0.5;
      matTargetY = dimTopY + barrelH * 0.42;
      gradeTargetY = dimTopY + barrelH * 0.78;

      shapeSvg =
        prongL +
        prongR +
        '<path data-part="nut-all type" d="M ' + f2(bL + bev) + " " + f2(dimTopY) + " H " + f2(bR - bev) + " L " + f2(bR) + " " + f2(dimTopY + bev) + " V " + f2(yFlangeTop) + " H " + f2(bL) + " V " + f2(dimTopY + bev) + ' Z" fill="url(#' + gHeadC + ')" stroke="' + cs + '" stroke-width="1.15" stroke-linejoin="round" />' +
        '<rect data-part="nut-all type" x="' + f2(flL) + '" y="' + f2(yFlangeTop) + '" width="' + f2(flangeW) + '" height="' + f2(flangeH) + '" rx="1.8" fill="url(#' + gHeadC + ')" stroke="' + cs + '" stroke-width="1.15" />' +
        prongMid +
        '<line data-part="nut-all" x1="' + f2(xBoreL) + '" y1="' + f2(dimTopY + 1) + '" x2="' + f2(xBoreL) + '" y2="' + f2(nutBotY - 1) + '" stroke="' + c3 + '" stroke-width="1.25" stroke-dasharray="3 2.5" />' +
        '<line data-part="nut-all" x1="' + f2(xBoreR) + '" y1="' + f2(dimTopY + 1) + '" x2="' + f2(xBoreR) + '" y2="' + f2(nutBotY - 1) + '" stroke="' + c3 + '" stroke-width="1.25" stroke-dasharray="3 2.5" />' +
        threadCurves.join("");
    } else if (type === "BARREL" || type === "CROSS BARREL") {
      const barW = Math.min(118, Math.max(boreW + 30, nutW * 1.08));
      const bL = cx - barW / 2;
      const bR = cx + barW / 2;
      const barH = Math.max(26, totalH);
      const bev = Math.max(2, Math.min(4, barH * 0.12));
      const yMid = dimTopY + barH / 2;
      const slotW = Math.max(4.5, Math.min(8, barH * 0.16));
      const slotD = Math.max(6, Math.min(10, barW * 0.085));

      const bx1 = f2(xBoreL + 1);
      const bx2 = f2(xBoreR - 1);
      const dip = Math.max(1.1, Math.min(2.4, boreW * 0.06));
      const slope = Math.max(0.7, Math.min(1.6, threadStep * 0.24));
      const threadCurves = [];
      for (let ty = dimTopY + 3.5; ty <= dimTopY + barH - 3.5; ty += threadStep) {
        const ya = f2(ty);
        const yb = f2(ty + slope);
        const yCtrl = f2((ya + yb) * 0.5 + dip);
        threadCurves.push(
          '<path data-part="nut-all" d="M ' + bx1 + " " + ya + " Q " + cx + " " + yCtrl + " " + bx2 + " " + yb + '" fill="none" stroke="' + c3 + '" stroke-width="1.3" stroke-linecap="round" opacity="0.7" />' +
          '<path data-part="nut-all" d="M ' + bx1 + " " + f2(ya + 0.85) + " Q " + cx + " " + f2(yCtrl + 0.85) + " " + bx2 + " " + f2(yb + 0.85) + '" fill="none" stroke="#FFFFFF" stroke-width="0.7" stroke-linecap="round" opacity="0.4" />'
        );
      }

      const endSlotSvg = type === "CROSS BARREL"
        ? (
          '<rect data-part="nut-all type" x="' + f2(bR - slotD) + '" y="' + f2(yMid - slotW / 2) + '" width="' + f2(slotD + 0.6) + '" height="' + f2(slotW) + '" fill="#FFFFFF" stroke="' + cs + '" stroke-width="1" />' +
          '<line data-part="nut-all type" x1="' + f2(bR - 3) + '" y1="' + f2(dimTopY + bev + 3) + '" x2="' + f2(bR - 3) + '" y2="' + f2(dimTopY + barH - bev - 3) + '" stroke="' + cs + '" stroke-width="1.2" opacity="0.75" />'
        )
        : (
          '<rect data-part="nut-all type" x="' + f2(bR - slotD) + '" y="' + f2(yMid - slotW / 2) + '" width="' + f2(slotD + 0.6) + '" height="' + f2(slotW) + '" fill="#FFFFFF" stroke="' + cs + '" stroke-width="1" />'
        );

      sideRightEdge = bR;
      typeTargetX = bR - 2;
      typeTargetY = yMid - slotW * 0.4;
      matTargetY = dimTopY + barH * 0.56;
      gradeTargetY = dimTopY + barH * 0.82;

      shapeSvg =
        '<path data-part="nut-all type" d="M ' + f2(bL + bev) + " " + f2(dimTopY) + " H " + f2(bR - bev) + " L " + f2(bR) + " " + f2(dimTopY + bev) + " V " + f2(dimTopY + barH - bev) + " L " + f2(bR - bev) + " " + f2(dimTopY + barH) + " H " + f2(bL + bev) + " L " + f2(bL) + " " + f2(dimTopY + barH - bev) + " V " + f2(dimTopY + bev) + ' Z" fill="url(#' + gHeadC + ')" stroke="' + cs + '" stroke-width="1.15" stroke-linejoin="round" />' +
        '<line data-part="nut-all" x1="' + f2(bL + 4) + '" y1="' + f2(dimTopY + 5) + '" x2="' + f2(bR - 6) + '" y2="' + f2(dimTopY + 5) + '" stroke="#FFFFFF" stroke-width="1.5" opacity="0.55" stroke-linecap="round" />' +
        '<line data-part="nut-all" x1="' + f2(bL + 4) + '" y1="' + f2(dimTopY + barH - 5) + '" x2="' + f2(bR - 6) + '" y2="' + f2(dimTopY + barH - 5) + '" stroke="' + cs + '" stroke-width="1" opacity="0.35" stroke-linecap="round" />' +
        '<line data-part="nut-all" x1="' + f2(xBoreL) + '" y1="' + f2(dimTopY + 1) + '" x2="' + f2(xBoreL) + '" y2="' + f2(dimTopY + barH - 1) + '" stroke="' + c3 + '" stroke-width="1.3" stroke-dasharray="3 2.5" />' +
        '<line data-part="nut-all" x1="' + f2(xBoreR) + '" y1="' + f2(dimTopY + 1) + '" x2="' + f2(xBoreR) + '" y2="' + f2(dimTopY + barH - 1) + '" stroke="' + c3 + '" stroke-width="1.3" stroke-dasharray="3 2.5" />' +
        threadCurves.join("") +
        endSlotSvg;
    } else if (type === "CAGE") {
      const cageW = Math.min(110, Math.max(boreW + 24, nutW * 0.90));
      const clipOut = 7;
      const cL = cx - cageW / 2;
      const cR = cx + cageW / 2;
      const t = Math.max(3, Math.min(4.8, totalH * 0.08));
      const innerW = Math.max(boreW + 10, cageW - t * 2 - 12);
      const innerL = cx - innerW / 2;
      const innerR = cx + innerW / 2;
      const yNutTop = dimTopY + t + 3;
      const yNutBot = nutBotY - t - 4;
      const clipTopY = yNutBot - 5;

      const bx1 = f2(xBoreL + 1);
      const bx2 = f2(xBoreR - 1);
      const dip = Math.max(1.1, Math.min(2.3, boreW * 0.06));
      const slope = Math.max(0.7, Math.min(1.6, threadStep * 0.24));
      const threadCurves = [];
      for (let ty = yNutTop + 3.5; ty <= yNutBot - 3; ty += threadStep) {
        const ya = f2(ty);
        const yb = f2(ty + slope);
        const yCtrl = f2((ya + yb) * 0.5 + dip);
        threadCurves.push(
          '<path data-part="nut-all" d="M ' + bx1 + " " + ya + " Q " + cx + " " + yCtrl + " " + bx2 + " " + yb + '" fill="none" stroke="' + c3 + '" stroke-width="1.25" stroke-linecap="round" opacity="0.7" />' +
          '<path data-part="nut-all" d="M ' + bx1 + " " + f2(ya + 0.85) + " Q " + cx + " " + f2(yCtrl + 0.85) + " " + bx2 + " " + f2(yb + 0.85) + '" fill="none" stroke="#FFFFFF" stroke-width="0.65" stroke-linecap="round" opacity="0.4" />'
        );
      }

      const cageBracket =
        "M " + f2(cL - clipOut) + " " + f2(nutBotY - 1) +
        " L " + f2(cL) + " " + f2(clipTopY) +
        " V " + f2(dimTopY + 5) +
        " Q " + f2(cL) + " " + f2(dimTopY) + " " + f2(cL + 5) + " " + f2(dimTopY) +
        " H " + f2(cR - 5) +
        " Q " + f2(cR) + " " + f2(dimTopY) + " " + f2(cR) + " " + f2(dimTopY + 5) +
        " V " + f2(clipTopY) +
        " L " + f2(cR + clipOut) + " " + f2(nutBotY - 1) +
        " L " + f2(cR + clipOut - t) + " " + f2(nutBotY) +
        " L " + f2(cR - t) + " " + f2(clipTopY + 1) +
        " V " + f2(dimTopY + t + 1) +
        " H " + f2(cL + t) +
        " V " + f2(clipTopY + 1) +
        " L " + f2(cL - clipOut + t) + " " + f2(nutBotY) + " Z";

      sideRightEdge = cR;
      typeTargetX = cR + clipOut - 1;
      typeTargetY = nutBotY - 6;
      matTargetY = dimTopY + totalH * 0.44;
      gradeTargetY = dimTopY + totalH * 0.72;

      shapeSvg =
        '<rect data-part="nut-all" x="' + f2(innerL) + '" y="' + f2(yNutTop) + '" width="' + f2(innerW) + '" height="' + f2(yNutBot - yNutTop) + '" rx="1.8" fill="url(#' + gHeadC + ')" stroke="' + cs + '" stroke-width="1.15" />' +
        '<line data-part="nut-all" x1="' + f2(xBoreL) + '" y1="' + f2(yNutTop + 1) + '" x2="' + f2(xBoreL) + '" y2="' + f2(yNutBot - 1) + '" stroke="' + c3 + '" stroke-width="1.25" stroke-dasharray="3 2.5" />' +
        '<line data-part="nut-all" x1="' + f2(xBoreR) + '" y1="' + f2(yNutTop + 1) + '" x2="' + f2(xBoreR) + '" y2="' + f2(yNutBot - 1) + '" stroke="' + c3 + '" stroke-width="1.25" stroke-dasharray="3 2.5" />' +
        threadCurves.join("") +
        '<path data-part="nut-all type" d="' + cageBracket + '" fill="url(#' + gHeadL + ')" stroke="' + cs + '" stroke-width="1.15" stroke-linejoin="round" />' +
        '<rect data-part="nut-all type" x="' + f2(cL + t) + '" y="' + f2(yNutBot) + '" width="' + f2(cageW - t * 2) + '" height="' + f2(t) + '" rx="1" fill="url(#' + gHeadR + ')" stroke="' + cs + '" stroke-width="1" />';
    } else if (type === "G") {
      const clipW = Math.min(112, Math.max(boreW + 30, nutW * 0.96));
      const clipL = cx - clipW / 2;
      const clipR = cx + clipW / 2;
      const t = Math.max(4.5, Math.min(6.5, totalH * 0.10));
      const bendR = Math.max(10, Math.min(16, totalH * 0.24));
      const yTop = dimTopY;
      const yBot = nutBotY;
      const yLipBot = yTop + t;
      const yLowTop = yBot - t;
      const midHookY = (yTop + yBot) * 0.54;
      const hookL = clipR - Math.max(18, clipW * 0.24);

      const gOuter =
        "M " + f2(clipR - 6) + " " + f2(yTop) +
        " H " + f2(clipL + bendR) +
        " Q " + f2(clipL) + " " + f2(yTop) + " " + f2(clipL) + " " + f2(yTop + bendR) +
        " V " + f2(yBot - bendR) +
        " Q " + f2(clipL) + " " + f2(yBot) + " " + f2(clipL + bendR) + " " + f2(yBot) +
        " H " + f2(clipR - bendR * 0.7) +
        " Q " + f2(clipR) + " " + f2(yBot) + " " + f2(clipR) + " " + f2(yBot - bendR * 0.7) +
        " V " + f2(midHookY) +
        " H " + f2(hookL) +
        " V " + f2(midHookY + t) +
        " H " + f2(clipR - t) +
        " V " + f2(yLowTop - 3) +
        " Q " + f2(clipR - t) + " " + f2(yLowTop) + " " + f2(clipR - t - 3) + " " + f2(yLowTop) +
        " H " + f2(clipL + bendR) +
        " Q " + f2(clipL + t) + " " + f2(yLowTop) + " " + f2(clipL + t) + " " + f2(yBot - bendR) +
        " V " + f2(yTop + bendR) +
        " Q " + f2(clipL + t) + " " + f2(yLipBot) + " " + f2(clipL + bendR) + " " + f2(yLipBot) +
        " H " + f2(clipR - 6) + " Z";

      const bossH = Math.max(5.5, Math.min(9, totalH * 0.13));
      const bossW = Math.min(clipW * 0.56, Math.max(boreW + 10, nutW * 0.52));
      const bx1 = f2(xBoreL + 1);
      const bx2 = f2(xBoreR - 1);
      const threadCurves = [];
      for (let ty = yLipBot - bossH + 2.2; ty <= yLipBot - 1; ty += Math.max(2.6, threadStep * 0.65)) {
        threadCurves.push(
          '<line data-part="nut-all" x1="' + bx1 + '" y1="' + f2(ty) + '" x2="' + bx2 + '" y2="' + f2(ty + 0.8) + '" stroke="' + c3 + '" stroke-width="1.1" opacity="0.7" />'
        );
      }

      sideRightEdge = clipR;
      typeTargetX = clipR;
      typeTargetY = midHookY + t * 0.5;
      matTargetY = yTop + totalH * 0.34;
      gradeTargetY = yBot - t * 0.5;

      shapeSvg =
        '<path data-part="nut-all type" d="' + gOuter + '" fill="url(#' + gHeadC + ')" stroke="' + cs + '" stroke-width="1.15" stroke-linejoin="round" />' +
        '<rect data-part="nut-all type" x="' + f2(cx - bossW / 2) + '" y="' + f2(yLipBot - bossH) + '" width="' + f2(bossW) + '" height="' + f2(bossH) + '" rx="1.4" fill="url(#' + gHeadL + ')" stroke="' + cs + '" stroke-width="1.1" />' +
        '<line data-part="nut-all" x1="' + f2(xBoreL) + '" y1="' + f2(yTop) + '" x2="' + f2(xBoreL) + '" y2="' + f2(yLipBot) + '" stroke="' + c3 + '" stroke-width="1.2" stroke-dasharray="2.5 2" />' +
        '<line data-part="nut-all" x1="' + f2(xBoreR) + '" y1="' + f2(yTop) + '" x2="' + f2(xBoreR) + '" y2="' + f2(yLipBot) + '" stroke="' + c3 + '" stroke-width="1.2" stroke-dasharray="2.5 2" />' +
        '<line data-part="nut-all" x1="' + f2(xBoreL) + '" y1="' + f2(yLowTop) + '" x2="' + f2(xBoreL) + '" y2="' + f2(yBot) + '" stroke="' + c3 + '" stroke-width="1.2" stroke-dasharray="2.5 2" />' +
        '<line data-part="nut-all" x1="' + f2(xBoreR) + '" y1="' + f2(yLowTop) + '" x2="' + f2(xBoreR) + '" y2="' + f2(yBot) + '" stroke="' + c3 + '" stroke-width="1.2" stroke-dasharray="2.5 2" />' +
        threadCurves.join("");
    } else if (type === "J") {
      const clipW = Math.min(112, Math.max(boreW + 30, nutW * 0.96));
      const clipL = cx - clipW / 2;
      const clipR = cx + clipW / 2;
      const shortR = cx + Math.max(boreW * 0.72, clipW * 0.22);
      const t = Math.max(4.5, Math.min(6.5, totalH * 0.095));
      const nutBoxH = Math.max(11, Math.min(22, totalH * 0.32));
      const nutBoxW = Math.max(boreW + 10, Math.min(clipW * 0.56, nutW * 0.56));
      const yLongTop = dimTopY + nutBoxH;
      const yLongBot = yLongTop + t;
      const yBot = nutBotY;
      const yShortTop = yBot - t;
      const bendR = Math.max(10, Math.min(16, (yBot - yLongTop) * 0.45));

      const jPath =
        "M " + f2(clipR) + " " + f2(yLongTop) +
        " H " + f2(clipL + bendR) +
        " Q " + f2(clipL) + " " + f2(yLongTop) + " " + f2(clipL) + " " + f2(yLongTop + bendR) +
        " V " + f2(yBot - bendR) +
        " Q " + f2(clipL) + " " + f2(yBot) + " " + f2(clipL + bendR) + " " + f2(yBot) +
        " H " + f2(shortR) +
        " V " + f2(yShortTop) +
        " H " + f2(clipL + bendR) +
        " Q " + f2(clipL + t) + " " + f2(yShortTop) + " " + f2(clipL + t) + " " + f2(yBot - bendR) +
        " V " + f2(yLongTop + bendR) +
        " Q " + f2(clipL + t) + " " + f2(yLongBot) + " " + f2(clipL + bendR) + " " + f2(yLongBot) +
        " H " + f2(clipR) + " Z";

      const bx1 = f2(xBoreL + 1);
      const bx2 = f2(xBoreR - 1);
      const dip = Math.max(1.0, Math.min(2.2, boreW * 0.05));
      const slope = Math.max(0.6, Math.min(1.4, threadStep * 0.22));
      const threadCurves = [];
      for (let ty = dimTopY + 3; ty <= yLongBot - 2.5; ty += Math.max(3.4, threadStep * 0.8)) {
        const ya = f2(ty);
        const yb = f2(ty + slope);
        const yCtrl = f2((ya + yb) * 0.5 + dip);
        threadCurves.push(
          '<path data-part="nut-all" d="M ' + bx1 + " " + ya + " Q " + cx + " " + yCtrl + " " + bx2 + " " + yb + '" fill="none" stroke="' + c3 + '" stroke-width="1.2" stroke-linecap="round" opacity="0.7" />'
        );
      }

      sideRightEdge = clipR;
      typeTargetX = clipR;
      typeTargetY = yLongTop + t * 0.5;
      matTargetY = dimTopY + nutBoxH * 0.52;
      gradeTargetY = yBot - t * 0.5;

      shapeSvg =
        '<path data-part="nut-all type" d="' + jPath + '" fill="url(#' + gHeadC + ')" stroke="' + cs + '" stroke-width="1.15" stroke-linejoin="round" />' +
        '<rect data-part="nut-all type" x="' + f2(cx - nutBoxW / 2) + '" y="' + f2(dimTopY) + '" width="' + f2(nutBoxW) + '" height="' + f2(nutBoxH + 1) + '" rx="2" fill="url(#' + gHeadL + ')" stroke="' + cs + '" stroke-width="1.15" />' +
        '<line data-part="nut-all" x1="' + f2(xBoreL) + '" y1="' + f2(dimTopY + 1) + '" x2="' + f2(xBoreL) + '" y2="' + f2(yLongBot) + '" stroke="' + c3 + '" stroke-width="1.2" stroke-dasharray="2.5 2" />' +
        '<line data-part="nut-all" x1="' + f2(xBoreR) + '" y1="' + f2(dimTopY + 1) + '" x2="' + f2(xBoreR) + '" y2="' + f2(yLongBot) + '" stroke="' + c3 + '" stroke-width="1.2" stroke-dasharray="2.5 2" />' +
        '<line data-part="nut-all" x1="' + f2(xBoreL) + '" y1="' + f2(yShortTop) + '" x2="' + f2(xBoreL) + '" y2="' + f2(yBot) + '" stroke="' + c3 + '" stroke-width="1.2" stroke-dasharray="2.5 2" />' +
        '<line data-part="nut-all" x1="' + f2(xBoreR) + '" y1="' + f2(yShortTop) + '" x2="' + f2(xBoreR) + '" y2="' + f2(yBot) + '" stroke="' + c3 + '" stroke-width="1.2" stroke-dasharray="2.5 2" />' +
        threadCurves.join("");
    } else if (type === "U") {
      const clipW = Math.min(112, Math.max(boreW + 30, nutW * 0.96));
      const clipL = cx - clipW / 2;
      const clipR = cx + clipW / 2;
      const t = Math.max(4.5, Math.min(6.5, totalH * 0.095));
      const barrelH = Math.max(10, Math.min(20, totalH * 0.30));
      const barrelW = Math.max(boreW + 10, Math.min(clipW * 0.54, nutW * 0.54));
      const yTopLeg = dimTopY + barrelH;
      const yTopLegBot = yTopLeg + t;
      const yBot = nutBotY;
      const yBotLegTop = yBot - t;
      const bendR = Math.max(10, Math.min(16, (yBot - yTopLeg) * 0.45));
      const flare = 3;

      const uPath =
        "M " + f2(clipR) + " " + f2(yTopLeg - flare) +
        " L " + f2(clipR - 6) + " " + f2(yTopLeg) +
        " H " + f2(clipL + bendR) +
        " Q " + f2(clipL) + " " + f2(yTopLeg) + " " + f2(clipL) + " " + f2(yTopLeg + bendR) +
        " V " + f2(yBot - bendR) +
        " Q " + f2(clipL) + " " + f2(yBot) + " " + f2(clipL + bendR) + " " + f2(yBot) +
        " H " + f2(clipR - 6) +
        " L " + f2(clipR) + " " + f2(yBot + flare * 0.6) +
        " L " + f2(clipR - 2.5) + " " + f2(yBotLegTop + 1.5) +
        " L " + f2(clipR - 6) + " " + f2(yBotLegTop) +
        " H " + f2(clipL + bendR) +
        " Q " + f2(clipL + t) + " " + f2(yBotLegTop) + " " + f2(clipL + t) + " " + f2(yBot - bendR) +
        " V " + f2(yTopLeg + bendR) +
        " Q " + f2(clipL + t) + " " + f2(yTopLegBot) + " " + f2(clipL + bendR) + " " + f2(yTopLegBot) +
        " H " + f2(clipR - 6) +
        " L " + f2(clipR - 2.5) + " " + f2(yTopLegBot - flare) + " Z";

      const bx1 = f2(xBoreL + 1);
      const bx2 = f2(xBoreR - 1);
      const dip = Math.max(1.0, Math.min(2.2, boreW * 0.05));
      const slope = Math.max(0.6, Math.min(1.4, threadStep * 0.22));
      const threadCurves = [];
      for (let ty = dimTopY + 3; ty <= yTopLegBot - 2.5; ty += Math.max(3.2, threadStep * 0.78)) {
        const ya = f2(ty);
        const yb = f2(ty + slope);
        const yCtrl = f2((ya + yb) * 0.5 + dip);
        threadCurves.push(
          '<path data-part="nut-all" d="M ' + bx1 + " " + ya + " Q " + cx + " " + yCtrl + " " + bx2 + " " + yb + '" fill="none" stroke="' + c3 + '" stroke-width="1.2" stroke-linecap="round" opacity="0.7" />'
        );
      }

      sideRightEdge = clipR - 2;
      typeTargetX = clipR - 2;
      typeTargetY = yTopLeg + t * 0.5;
      matTargetY = dimTopY + barrelH * 0.5;
      gradeTargetY = yBot - t * 0.5;

      shapeSvg =
        '<path data-part="nut-all type" d="' + uPath + '" fill="url(#' + gHeadC + ')" stroke="' + cs + '" stroke-width="1.15" stroke-linejoin="round" />' +
        '<rect data-part="nut-all type" x="' + f2(cx - barrelW / 2) + '" y="' + f2(dimTopY) + '" width="' + f2(barrelW) + '" height="' + f2(barrelH + 1) + '" rx="2.5" fill="url(#' + gHeadL + ')" stroke="' + cs + '" stroke-width="1.15" />' +
        '<line data-part="nut-all" x1="' + f2(xBoreL) + '" y1="' + f2(dimTopY + 1) + '" x2="' + f2(xBoreL) + '" y2="' + f2(yTopLegBot) + '" stroke="' + c3 + '" stroke-width="1.2" stroke-dasharray="2.5 2" />' +
        '<line data-part="nut-all" x1="' + f2(xBoreR) + '" y1="' + f2(dimTopY + 1) + '" x2="' + f2(xBoreR) + '" y2="' + f2(yTopLegBot) + '" stroke="' + c3 + '" stroke-width="1.2" stroke-dasharray="2.5 2" />' +
        '<line data-part="nut-all" x1="' + f2(xBoreL) + '" y1="' + f2(yBotLegTop) + '" x2="' + f2(xBoreL) + '" y2="' + f2(yBot) + '" stroke="' + c3 + '" stroke-width="1.2" stroke-dasharray="2.5 2" />' +
        '<line data-part="nut-all" x1="' + f2(xBoreR) + '" y1="' + f2(yBotLegTop) + '" x2="' + f2(xBoreR) + '" y2="' + f2(yBot) + '" stroke="' + c3 + '" stroke-width="1.2" stroke-dasharray="2.5 2" />' +
        threadCurves.join("");
    } else if (type === "T-SLOT") {
      const baseW = Math.min(118, Math.max(boreW + 34, nutW * 1.08));
      const bL = cx - baseW / 2;
      const bR = cx + baseW / 2;
      const neckW = Math.max(boreW + 10, Math.min(baseW * 0.56, nutW * 0.58));
      const nL = cx - neckW / 2;
      const nR = cx + neckW / 2;
      const baseH = Math.max(12, totalH * 0.44);
      const yStep = nutBotY - baseH;
      const bev = Math.max(1.8, Math.min(3.5, baseH * 0.2));

      const tPath =
        "M " + f2(nL + bev) + " " + f2(dimTopY) +
        " H " + f2(nR - bev) +
        " L " + f2(nR) + " " + f2(dimTopY + bev) +
        " V " + f2(yStep) +
        " H " + f2(bR - bev) +
        " L " + f2(bR) + " " + f2(yStep + bev) +
        " V " + f2(nutBotY - bev) +
        " L " + f2(bR - bev) + " " + f2(nutBotY) +
        " H " + f2(bL + bev) +
        " L " + f2(bL) + " " + f2(nutBotY - bev) +
        " V " + f2(yStep + bev) +
        " L " + f2(bL + bev) + " " + f2(yStep) +
        " H " + f2(nL) +
        " V " + f2(dimTopY + bev) + " Z";

      const bx1 = f2(xBoreL + 1);
      const bx2 = f2(xBoreR - 1);
      const dip = Math.max(1.1, Math.min(2.4, boreW * 0.06));
      const slope = Math.max(0.7, Math.min(1.6, threadStep * 0.24));
      const threadCurves = [];
      for (let ty = dimTopY + 3.5; ty <= nutBotY - 3; ty += threadStep) {
        const ya = f2(ty);
        const yb = f2(ty + slope);
        const yCtrl = f2((ya + yb) * 0.5 + dip);
        threadCurves.push(
          '<path data-part="nut-all" d="M ' + bx1 + " " + ya + " Q " + cx + " " + yCtrl + " " + bx2 + " " + yb + '" fill="none" stroke="' + c3 + '" stroke-width="1.3" stroke-linecap="round" opacity="0.7" />' +
          '<path data-part="nut-all" d="M ' + bx1 + " " + f2(ya + 0.85) + " Q " + cx + " " + f2(yCtrl + 0.85) + " " + bx2 + " " + f2(yb + 0.85) + '" fill="none" stroke="#FFFFFF" stroke-width="0.7" stroke-linecap="round" opacity="0.4" />'
        );
      }

      sideRightEdge = bR;
      typeTargetX = nR;
      typeTargetY = (dimTopY + yStep) * 0.5;
      matTargetY = yStep + baseH * 0.45;
      gradeTargetY = yStep + baseH * 0.82;

      shapeSvg =
        '<path data-part="nut-all type" d="' + tPath + '" fill="url(#' + gHeadC + ')" stroke="' + cs + '" stroke-width="1.15" stroke-linejoin="round" />' +
        '<line data-part="nut-all" x1="' + f2(bL + 4) + '" y1="' + f2(yStep + 3) + '" x2="' + f2(bR - 4) + '" y2="' + f2(yStep + 3) + '" stroke="#FFFFFF" stroke-width="1.2" opacity="0.45" stroke-linecap="round" />' +
        '<line data-part="nut-all" x1="' + f2(xBoreL) + '" y1="' + f2(dimTopY + 1) + '" x2="' + f2(xBoreL) + '" y2="' + f2(nutBotY - 1) + '" stroke="' + c3 + '" stroke-width="1.3" stroke-dasharray="3 2.5" />' +
        '<line data-part="nut-all" x1="' + f2(xBoreR) + '" y1="' + f2(dimTopY + 1) + '" x2="' + f2(xBoreR) + '" y2="' + f2(nutBotY - 1) + '" stroke="' + c3 + '" stroke-width="1.3" stroke-dasharray="3 2.5" />' +
        threadCurves.join("");
    } else if (type === "THREADED INSERT") {
      const bodyW = Math.max(boreW + 14, Math.min(100, nutW * 0.78));
      const bL = cx - bodyW / 2;
      const bR = cx + bodyW / 2;
      const collarH = Math.max(5.5, Math.min(11, totalH * 0.14));
      const collarW = Math.min(114, bodyW + 12);
      const cL = cx - collarW / 2;
      const yBodyTop = dimTopY + collarH;
      const ridgeCount = 6;
      const ridgeSpan = nutBotY - yBodyTop - 5;
      const ridgeStep = ridgeSpan / ridgeCount;
      const toothOut = Math.min(6, Math.max(3.5, bodyW * 0.085));

      const leftPts = [];
      const rightPts = [];
      for (let i = 0; i < ridgeCount; i++) {
        const ryTop = yBodyTop + 2 + i * ridgeStep;
        const ryMid = ryTop + ridgeStep * 0.5;
        const ryBot = ryTop + ridgeStep;
        leftPts.push(f2(bL) + "," + f2(ryTop) + " " + f2(bL - toothOut) + "," + f2(ryMid) + " " + f2(bL) + "," + f2(ryBot));
        rightPts.push(f2(bR) + "," + f2(ryTop) + " " + f2(bR + toothOut) + "," + f2(ryMid) + " " + f2(bR) + "," + f2(ryBot));
      }

      const outerLines = [];
      for (let i = 0; i < ridgeCount; i++) {
        const ry = yBodyTop + 2 + i * ridgeStep + ridgeStep * 0.5;
        outerLines.push(
          '<line data-part="nut-all type" x1="' + f2(bL - toothOut) + '" y1="' + f2(ry) + '" x2="' + f2(xBoreL - 1.5) + '" y2="' + f2(ry + 1.2) + '" stroke="' + cs + '" stroke-width="0.9" opacity="0.5" />' +
          '<line data-part="nut-all type" x1="' + f2(xBoreR + 1.5) + '" y1="' + f2(ry - 1.2) + '" x2="' + f2(bR + toothOut) + '" y2="' + f2(ry) + '" stroke="' + cs + '" stroke-width="0.9" opacity="0.5" />'
        );
      }

      const bx1 = f2(xBoreL + 1);
      const bx2 = f2(xBoreR - 1);
      const dip = Math.max(1.1, Math.min(2.3, boreW * 0.055));
      const slope = Math.max(0.7, Math.min(1.5, threadStep * 0.24));
      const threadCurves = [];
      for (let ty = yBodyTop + 3; ty <= nutBotY - 3; ty += threadStep) {
        const ya = f2(ty);
        const yb = f2(ty + slope);
        const yCtrl = f2((ya + yb) * 0.5 + dip);
        threadCurves.push(
          '<path data-part="nut-all" d="M ' + bx1 + " " + ya + " Q " + cx + " " + yCtrl + " " + bx2 + " " + yb + '" fill="none" stroke="' + c3 + '" stroke-width="1.2" stroke-linecap="round" opacity="0.7" />'
        );
      }

      const sockW = Math.min(bodyW - 8, boreW * 1.24);
      const sockH = Math.max(8, collarH * 1.45);
      const insertPath =
        "M " + f2(bL) + " " + f2(yBodyTop) +
        " V " + f2(nutBotY - 2) +
        " H " + f2(bR) +
        " V " + f2(yBodyTop) + " Z";

      sideRightEdge = bR + toothOut;
      typeTargetX = bR + toothOut;
      typeTargetY = yBodyTop + ridgeSpan * 0.35;
      matTargetY = yBodyTop + ridgeSpan * 0.62;
      gradeTargetY = nutBotY - 8;

      shapeSvg =
        '<polygon data-part="nut-all type" points="' + f2(bL) + "," + f2(yBodyTop) + " " + leftPts.join(" ") + " " + f2(bL) + "," + f2(nutBotY - 2) + '" fill="url(#' + gHeadL + ')" stroke="' + cs + '" stroke-width="1" stroke-linejoin="round" />' +
        '<polygon data-part="nut-all type" points="' + f2(bR) + "," + f2(yBodyTop) + " " + rightPts.join(" ") + " " + f2(bR) + "," + f2(nutBotY - 2) + '" fill="url(#' + gHeadR + ')" stroke="' + cs + '" stroke-width="1" stroke-linejoin="round" />' +
        '<path data-part="nut-all type" d="' + insertPath + '" fill="url(#' + gHeadC + ')" stroke="' + cs + '" stroke-width="1.15" stroke-linejoin="round" />' +
        outerLines.join("") +
        '<rect data-part="nut-all type" x="' + f2(cL) + '" y="' + f2(dimTopY) + '" width="' + f2(collarW) + '" height="' + f2(collarH + 1) + '" rx="2" fill="url(#' + gHeadL + ')" stroke="' + cs + '" stroke-width="1.15" />' +
        '<rect data-part="nut-all type" x="' + f2(cx - sockW / 2) + '" y="' + f2(dimTopY) + '" width="' + f2(sockW) + '" height="' + f2(sockH) + '" fill="none" stroke="' + cs + '" stroke-width="1" stroke-dasharray="2.5 2" />' +
        '<line data-part="nut-all" x1="' + f2(xBoreL) + '" y1="' + f2(dimTopY + 1) + '" x2="' + f2(xBoreL) + '" y2="' + f2(nutBotY - 2) + '" stroke="' + c3 + '" stroke-width="1.25" stroke-dasharray="3 2.5" />' +
        '<line data-part="nut-all" x1="' + f2(xBoreR) + '" y1="' + f2(dimTopY + 1) + '" x2="' + f2(xBoreR) + '" y2="' + f2(nutBotY - 2) + '" stroke="' + c3 + '" stroke-width="1.25" stroke-dasharray="3 2.5" />' +
        threadCurves.join("");
    } else if (type === "LEVELLING") {
      const seatH = Math.max(9, totalH * 0.28);
      const ySeatTop = nutBotY - seatH;
      const hexH = ySeatTop - dimTopY;
      const seatW = Math.min(116, Math.max(boreW + 14, nutW * 0.94));
      const sL = cx - seatW / 2;
      const sR = cx + seatW / 2;
      const seatBotW = Math.max(boreW + 6, seatW * 0.62);
      const sbL = cx - seatBotW / 2;
      const sbR = cx + seatBotW / 2;

      const seatPath =
        "M " + f2(sL) + " " + f2(ySeatTop) +
        " H " + f2(sR) +
        " Q " + f2(sR) + " " + f2(nutBotY) + " " + f2(sbR) + " " + f2(nutBotY) +
        " H " + f2(sbL) +
        " Q " + f2(sL) + " " + f2(nutBotY) + " " + f2(sL) + " " + f2(ySeatTop) + " Z";

      const bx1 = f2(xBoreL + 1);
      const bx2 = f2(xBoreR - 1);
      const dip = Math.max(1.1, Math.min(2.2, boreW * 0.055));
      const slope = Math.max(0.6, Math.min(1.4, threadStep * 0.22));
      const seatThreads = [];
      for (let ty = ySeatTop + 3.5; ty <= nutBotY - 2.5; ty += threadStep) {
        const ya = f2(ty);
        const yb = f2(ty + slope);
        const yCtrl = f2((ya + yb) * 0.5 + dip);
        seatThreads.push(
          '<path data-part="nut-all" d="M ' + bx1 + " " + ya + " Q " + cx + " " + yCtrl + " " + bx2 + " " + yb + '" fill="none" stroke="' + c3 + '" stroke-width="1.2" stroke-linecap="round" opacity="0.68" />'
        );
      }

      sideRightEdge = xR;
      typeTargetX = sR - 2;
      typeTargetY = ySeatTop + seatH * 0.55;
      matTargetY = dimTopY + hexH * 0.42;
      gradeTargetY = dimTopY + hexH * 0.78;

      shapeSvg =
        '<path data-part="nut-all type" d="' + seatPath + '" fill="url(#' + gHeadC + ')" stroke="' + cs + '" stroke-width="1.15" stroke-linejoin="round" />' +
        '<path data-part="nut-all type" d="M ' + f2(sL + 6) + " " + f2(ySeatTop + seatH * 0.45) + " Q " + cx + " " + f2(nutBotY - 1.5) + " " + f2(sR - 6) + " " + f2(ySeatTop + seatH * 0.45) + '" fill="none" stroke="#FFFFFF" stroke-width="1.1" opacity="0.5" stroke-linecap="round" />' +
        '<line data-part="nut-all" x1="' + f2(xBoreL) + '" y1="' + f2(ySeatTop) + '" x2="' + f2(xBoreL) + '" y2="' + f2(nutBotY - 1) + '" stroke="' + c3 + '" stroke-width="1.25" stroke-dasharray="2.5 2" />' +
        '<line data-part="nut-all" x1="' + f2(xBoreR) + '" y1="' + f2(ySeatTop) + '" x2="' + f2(xBoreR) + '" y2="' + f2(nutBotY - 1) + '" stroke="' + c3 + '" stroke-width="1.25" stroke-dasharray="2.5 2" />' +
        seatThreads.join("") +
        drawHexBodyAtWidth(dimTopY, ySeatTop, nutW);
    } else if (type === "SPLIT") {
      const gapW = 4.6;
      const gL = cx - gapW / 2;
      const gR = cx + gapW / 2;
      const scY = dimTopY + totalH * 0.50;
      const scHeadH = Math.max(8, Math.min(12, totalH * 0.24));
      const scShaftH = scHeadH * 0.52;
      const headW = 6.5;
      const shortReach = Math.max(9, Math.min(14, nutW * 0.14));

      sideRightEdge = xR;
      typeTargetX = xR + headW;
      typeTargetY = scY;
      matTargetY = dimTopY + totalH * 0.24;
      gradeTargetY = dimTopY + totalH * 0.78;

      const sideScrewsSvg =
        '<rect data-part="nut-all type" x="' + f2(xL - headW) + '" y="' + f2(scY - scHeadH / 2) + '" width="' + f2(headW) + '" height="' + f2(scHeadH) + '" rx="1.4" fill="url(#' + gHeadL + ')" stroke="' + cs + '" stroke-width="1.05" />' +
        '<line data-part="nut-all type" x1="' + f2(xL - headW) + '" y1="' + f2(scY) + '" x2="' + f2(xL - headW + 3) + '" y2="' + f2(scY) + '" stroke="' + cs + '" stroke-width="1.1" />' +
        '<rect data-part="nut-all type" x="' + f2(xL) + '" y="' + f2(scY - scShaftH / 2) + '" width="' + f2(shortReach) + '" height="' + f2(scShaftH) + '" fill="none" stroke="' + c3 + '" stroke-width="1" stroke-dasharray="2.5 2" />' +
        '<rect data-part="nut-all type" x="' + f2(xR) + '" y="' + f2(scY - scHeadH / 2) + '" width="' + f2(headW) + '" height="' + f2(scHeadH) + '" rx="1.4" fill="url(#' + gHeadR + ')" stroke="' + cs + '" stroke-width="1.05" />' +
        '<line data-part="nut-all type" x1="' + f2(xR + headW - 3) + '" y1="' + f2(scY) + '" x2="' + f2(xR + headW) + '" y2="' + f2(scY) + '" stroke="' + cs + '" stroke-width="1.1" />' +
        '<rect data-part="nut-all type" x="' + f2(xR - shortReach) + '" y="' + f2(scY - scShaftH / 2) + '" width="' + f2(shortReach) + '" height="' + f2(scShaftH) + '" fill="none" stroke="' + c3 + '" stroke-width="1" stroke-dasharray="2.5 2" />';

      shapeSvg =
        drawHexBodyAtWidth(dimTopY, nutBotY, nutW) +
        '<rect data-part="nut-all type" x="' + f2(gL) + '" y="' + f2(dimTopY - 1.5) + '" width="' + f2(gapW) + '" height="' + f2(totalH + 3) + '" fill="#FFFFFF" stroke="none" />' +
        '<line data-part="nut-all type" x1="' + f2(gL) + '" y1="' + f2(dimTopY) + '" x2="' + f2(gL) + '" y2="' + f2(nutBotY) + '" stroke="' + cs + '" stroke-width="1.2" />' +
        '<line data-part="nut-all type" x1="' + f2(gR) + '" y1="' + f2(dimTopY) + '" x2="' + f2(gR) + '" y2="' + f2(nutBotY) + '" stroke="' + cs + '" stroke-width="1.2" />' +
        '<rect data-part="nut-all type" x="' + f2(gL) + '" y="' + f2(scY - scShaftH / 2) + '" width="' + f2(gapW) + '" height="' + f2(scShaftH) + '" fill="url(#' + gHeadC + ')" stroke="' + cs + '" stroke-width="0.95" />' +
        sideScrewsSvg;
    } else {
      /* HEX, THIN, JAM, COUPLING, or No Type chosen yet */
      shapeSvg = drawHexBody(dimTopY, nutBotY);
    }

    /* Head view (top view on the right, radius = W * sc / 2 clamped 14..30) */
    const hx = 304;
    const hvRadius = Math.max(14, Math.min(30, nutW / 2));
    const holeR = Math.max(4, Math.min(0.5 * boreW, hvRadius * 0.44));
    const hy = Math.round(188 + hvRadius + yOffset);
    let hvOuterTop = hvRadius;
    let hvOuterBot = hvRadius;
    if (type === "FLANGE" || type === "SERRATED FLANGE" || type === "K-LOCK" || type === "TEE") {
      const flR = Math.min(36, hvRadius * 1.24);
      hvOuterTop = flR;
      hvOuterBot = flR;
    } else if (type === "HEAVY HEX") {
      const hR = Math.min(34, hvRadius * 1.14);
      hvOuterTop = hR;
      hvOuterBot = hR;
    } else if (type === "KNURLED" || type === "CAGE" || type === "THREADED INSERT") {
      const kR = Math.min(32, hvRadius * 1.08);
      hvOuterTop = kR;
      hvOuterBot = kR;
    } else if (type === "G" || type === "J" || type === "U" || type === "T-SLOT") {
      const pH = Math.min(22, hvRadius * 0.78);
      hvOuterTop = pH;
      hvOuterBot = pH;
    } else if (type === "LEVELLING") {
      const lR = Math.min(32, hvRadius * 1.04);
      hvOuterTop = lR;
      hvOuterBot = lR;
    }
    const hvLabelY = hy - hvOuterTop - 12;

    const drawRadialSlots = function (outerR, innerR, slotW) {
      const slots = [];
      for (let k = 0; k < 6; k++) {
        const ang = 30 + k * 60;
        slots.push(
          '<rect data-part="nut-all type" x="' + f2(hx + innerR - 0.5) + '" y="' + f2(hy - slotW / 2) + '" width="' + f2(outerR - innerR + 1.4) + '" height="' + f2(slotW) + '" fill="#FFFFFF" stroke="' + cs + '" stroke-width="0.95" transform="rotate(' + ang + " " + hx + " " + hy + ')" />'
        );
      }
      return slots.join("");
    };

    let headShapeSvg = "";
    let showGradeOnHead = true;
    if (type === "NYLOC") {
      const nylonOuterR = Math.min(hvRadius * 0.70, Math.max(holeR + 3.5, holeR * 1.4));
      const threadRingR = (holeR + nylonOuterR) * 0.5;
      headShapeSvg =
        '<polygon data-part="type" points="' + hexPoints(hx, hy, hvRadius) + '" fill="url(#' + gHeadV + ')" stroke="' + cs + '" stroke-width="1.15" stroke-linejoin="round" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(hvRadius * 0.78) + '" fill="none" stroke="' + cs + '" stroke-width="0.9" opacity="0.55" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(nylonOuterR) + '" fill="url(#' + gNylon + ')" stroke="#0F172A" stroke-width="1.2" />' +
        '<path data-part="type" d="M ' + f2(hx - nylonOuterR * 0.6) + " " + f2(hy - nylonOuterR * 0.5) + " A " + f2(nylonOuterR * 0.75) + " " + f2(nylonOuterR * 0.75) + " 0 0 1 " + f2(hx + nylonOuterR * 0.35) + " " + f2(hy - nylonOuterR * 0.68) + '" fill="none" stroke="#93C5FD" stroke-width="1.2" stroke-linecap="round" opacity="0.8" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(threadRingR) + '" fill="none" stroke="' + c3 + '" stroke-width="0.9" stroke-dasharray="2.5 2" opacity="0.85" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(holeR) + '" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.2" />';
    } else if (type === "SLOTTED") {
      const threadRingR = Math.min(hvRadius * 0.72, holeR + Math.max(2.4, holeR * 0.24));
      const slotW = Math.max(3.2, hvRadius * 0.16);
      headShapeSvg =
        '<polygon data-part="type" points="' + hexPoints(hx, hy, hvRadius) + '" fill="url(#' + gHeadV + ')" stroke="' + cs + '" stroke-width="1.15" stroke-linejoin="round" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(hvRadius * 0.78) + '" fill="none" stroke="' + cs + '" stroke-width="0.9" opacity="0.5" />' +
        drawRadialSlots(hvRadius * 0.90, holeR, slotW) +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(threadRingR) + '" fill="none" stroke="' + c3 + '" stroke-width="1.1" stroke-dasharray="3 2" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(holeR) + '" fill="#FFFFFF" stroke="' + cs + '" stroke-width="1.3" />';
    } else if (type === "CASTLE") {
      const crownR = hvRadius * 0.76;
      const threadRingR = Math.min(crownR * 0.78, holeR + Math.max(2.2, holeR * 0.22));
      const slotW = Math.max(2.8, crownR * 0.19);
      headShapeSvg =
        '<polygon data-part="type" points="' + hexPoints(hx, hy, hvRadius) + '" fill="url(#' + gHeadV + ')" stroke="' + cs + '" stroke-width="1.15" stroke-linejoin="round" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(crownR) + '" fill="url(#' + gHeadV + ')" stroke="' + cs + '" stroke-width="1.15" />' +
        drawRadialSlots(crownR, holeR, slotW) +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(threadRingR) + '" fill="none" stroke="' + c3 + '" stroke-width="1" stroke-dasharray="3 2" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(holeR) + '" fill="#FFFFFF" stroke="' + cs + '" stroke-width="1.3" />';
    } else if (type === "FLANGE") {
      const flangeR = Math.min(36, hvRadius * 1.24);
      const hexR = hvRadius * 0.84;
      const threadRingR = Math.min(hexR * 0.72, holeR + Math.max(2.2, holeR * 0.24));
      headShapeSvg =
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(flangeR) + '" fill="url(#' + gHeadV + ')" stroke="' + cs + '" stroke-width="1.2" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(flangeR * 0.90) + '" fill="none" stroke="' + cs + '" stroke-width="0.7" opacity="0.4" />' +
        '<polygon data-part="type" points="' + hexPoints(hx, hy, hexR) + '" fill="url(#' + gHeadV + ')" stroke="' + cs + '" stroke-width="1.1" stroke-linejoin="round" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(hexR * 0.78) + '" fill="none" stroke="' + cs + '" stroke-width="0.85" opacity="0.5" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(threadRingR) + '" fill="none" stroke="' + c3 + '" stroke-width="1" stroke-dasharray="3 2" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(holeR) + '" fill="#FFFFFF" stroke="' + cs + '" stroke-width="1.3" />';
    } else if (type === "CAP") {
      const domeR = hvRadius * 0.78;
      headShapeSvg =
        '<polygon data-part="type" points="' + hexPoints(hx, hy, hvRadius) + '" fill="url(#' + gHeadV + ')" stroke="' + cs + '" stroke-width="1.15" stroke-linejoin="round" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(domeR) + '" fill="url(#' + gHeadV + ')" stroke="' + cs + '" stroke-width="1.15" />' +
        '<path data-part="type" d="M ' + f2(hx - domeR * 0.58) + " " + f2(hy - domeR * 0.35) + " A " + f2(domeR * 0.68) + " " + f2(domeR * 0.68) + " 0 0 1 " + f2(hx + domeR * 0.15) + " " + f2(hy - domeR * 0.66) + '" fill="none" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round" opacity="0.6" />';
    } else if (type === "WING") {
      const wingEndR = Math.min(40, hvRadius * 1.38);
      const bodyR = Math.max(holeR + 3.5, hvRadius * 0.56);
      const wingThick = Math.max(4.5, bodyR * 0.42);
      const threadRingR = Math.min(bodyR * 0.80, holeR + Math.max(1.8, holeR * 0.22));
      headShapeSvg =
        '<rect data-part="type" x="' + f2(hx - wingEndR) + '" y="' + f2(hy - wingThick) + '" width="' + f2(wingEndR * 2) + '" height="' + f2(wingThick * 2) + '" rx="' + f2(wingThick) + '" fill="url(#' + gHeadV + ')" stroke="' + cs + '" stroke-width="1.15" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(bodyR) + '" fill="url(#' + gHeadV + ')" stroke="' + cs + '" stroke-width="1.15" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(threadRingR) + '" fill="none" stroke="' + c3 + '" stroke-width="1" stroke-dasharray="3 2" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(holeR) + '" fill="#FFFFFF" stroke="' + cs + '" stroke-width="1.3" />';
    } else if (type === "SQUARE") {
      const sqHalf = hvRadius * 0.78;
      const threadRingR = Math.min(sqHalf * 0.78, holeR + Math.max(2.4, holeR * 0.24));
      headShapeSvg =
        '<rect data-part="type" x="' + f2(hx - sqHalf) + '" y="' + f2(hy - sqHalf) + '" width="' + f2(sqHalf * 2) + '" height="' + f2(sqHalf * 2) + '" rx="2.2" fill="url(#' + gHeadV + ')" stroke="' + cs + '" stroke-width="1.15" stroke-linejoin="round" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(sqHalf * 0.84) + '" fill="none" stroke="' + cs + '" stroke-width="0.9" opacity="0.5" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(threadRingR) + '" fill="none" stroke="' + c3 + '" stroke-width="1.1" stroke-dasharray="3 2" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(holeR) + '" fill="#FFFFFF" stroke="' + cs + '" stroke-width="1.3" />';
    } else if (type === "HEAVY HEX") {
      const heavyR = Math.min(34, hvRadius * 1.14);
      const threadRingR = Math.min(heavyR * 0.72, holeR + Math.max(2.4, holeR * 0.24));
      headShapeSvg =
        '<polygon data-part="type" points="' + hexPoints(hx, hy, heavyR) + '" fill="url(#' + gHeadV + ')" stroke="' + cs + '" stroke-width="1.2" stroke-linejoin="round" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(heavyR * 0.80) + '" fill="none" stroke="' + cs + '" stroke-width="0.95" opacity="0.55" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(threadRingR) + '" fill="none" stroke="' + c3 + '" stroke-width="1.1" stroke-dasharray="3 2" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(holeR) + '" fill="#FFFFFF" stroke="' + cs + '" stroke-width="1.3" />';
    } else if (type === "NYLOC JAM") {
      const nylonOuterR = Math.min(hvRadius * 0.70, Math.max(holeR + 3.2, holeR * 1.38));
      const threadRingR = (holeR + nylonOuterR) * 0.5;
      headShapeSvg =
        '<polygon data-part="type" points="' + hexPoints(hx, hy, hvRadius) + '" fill="url(#' + gHeadV + ')" stroke="' + cs + '" stroke-width="1.15" stroke-linejoin="round" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(hvRadius * 0.78) + '" fill="none" stroke="' + cs + '" stroke-width="0.9" opacity="0.55" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(nylonOuterR) + '" fill="url(#' + gNylon + ')" stroke="#0F172A" stroke-width="1.2" />' +
        '<path data-part="type" d="M ' + f2(hx - nylonOuterR * 0.6) + " " + f2(hy - nylonOuterR * 0.5) + " A " + f2(nylonOuterR * 0.75) + " " + f2(nylonOuterR * 0.75) + " 0 0 1 " + f2(hx + nylonOuterR * 0.35) + " " + f2(hy - nylonOuterR * 0.68) + '" fill="none" stroke="#93C5FD" stroke-width="1.2" stroke-linecap="round" opacity="0.8" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(threadRingR) + '" fill="none" stroke="' + c3 + '" stroke-width="0.9" stroke-dasharray="2.5 2" opacity="0.85" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(holeR) + '" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.2" />';
    } else if (type === "K-LOCK") {
      const outerR = Math.min(36, hvRadius * 1.24);
      const innerToothR = outerR * 0.88;
      const hexR = hvRadius * 0.84;
      const threadRingR = Math.min(hexR * 0.72, holeR + Math.max(2.2, holeR * 0.24));
      const starPts = [];
      const nTeeth = 12;
      for (let k = 0; k < nTeeth * 2; k++) {
        const ang = (k * 180 / nTeeth) * Math.PI / 180;
        const rad = k % 2 === 0 ? outerR : innerToothR;
        starPts.push(f2(hx + rad * Math.cos(ang)) + "," + f2(hy + rad * Math.sin(ang)));
      }
      headShapeSvg =
        '<polygon data-part="type" points="' + starPts.join(" ") + '" fill="url(#' + gHeadV + ')" stroke="' + cs + '" stroke-width="1" stroke-linejoin="round" />' +
        '<polygon data-part="type" points="' + hexPoints(hx, hy, hexR) + '" fill="url(#' + gHeadV + ')" stroke="' + cs + '" stroke-width="1.1" stroke-linejoin="round" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(hexR * 0.78) + '" fill="none" stroke="' + cs + '" stroke-width="0.85" opacity="0.5" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(threadRingR) + '" fill="none" stroke="' + c3 + '" stroke-width="1" stroke-dasharray="3 2" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(holeR) + '" fill="#FFFFFF" stroke="' + cs + '" stroke-width="1.3" />';
    } else if (type === "SERRATED FLANGE") {
      const flangeR = Math.min(36, hvRadius * 1.24);
      const hexR = hvRadius * 0.84;
      const threadRingR = Math.min(hexR * 0.72, holeR + Math.max(2.2, holeR * 0.24));
      const ticks = [];
      for (let k = 0; k < 16; k++) {
        const ang = (k * 360 / 16) * Math.PI / 180;
        ticks.push(
          '<line data-part="type" x1="' + f2(hx + flangeR * 0.80 * Math.cos(ang)) + '" y1="' + f2(hy + flangeR * 0.80 * Math.sin(ang)) + '" x2="' + f2(hx + flangeR * 0.99 * Math.cos(ang)) + '" y2="' + f2(hy + flangeR * 0.99 * Math.sin(ang)) + '" stroke="' + cs + '" stroke-width="0.9" opacity="0.7" />'
        );
      }
      headShapeSvg =
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(flangeR) + '" fill="url(#' + gHeadV + ')" stroke="' + cs + '" stroke-width="1.2" />' +
        ticks.join("") +
        '<polygon data-part="type" points="' + hexPoints(hx, hy, hexR) + '" fill="url(#' + gHeadV + ')" stroke="' + cs + '" stroke-width="1.1" stroke-linejoin="round" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(hexR * 0.78) + '" fill="none" stroke="' + cs + '" stroke-width="0.85" opacity="0.5" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(threadRingR) + '" fill="none" stroke="' + c3 + '" stroke-width="1" stroke-dasharray="3 2" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(holeR) + '" fill="#FFFFFF" stroke="' + cs + '" stroke-width="1.3" />';
    } else if (type === "MACHINE") {
      const machR = Math.max(12, hvRadius * 0.78);
      const mHoleR = Math.max(3.5, Math.min(holeR, machR * 0.46));
      const threadRingR = Math.min(machR * 0.74, mHoleR + Math.max(2, mHoleR * 0.24));
      headShapeSvg =
        '<polygon data-part="type" points="' + hexPoints(hx, hy, machR) + '" fill="url(#' + gHeadV + ')" stroke="' + cs + '" stroke-width="1.1" stroke-linejoin="round" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(machR * 0.78) + '" fill="none" stroke="' + cs + '" stroke-width="0.85" opacity="0.5" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(threadRingR) + '" fill="none" stroke="' + c3 + '" stroke-width="1" stroke-dasharray="3 2" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(mHoleR) + '" fill="#FFFFFF" stroke="' + cs + '" stroke-width="1.2" />';
    } else if (type === "KNURLED") {
      const knurlR = Math.min(32, hvRadius * 1.02);
      const innerR = knurlR * 0.85;
      const threadRingR = Math.min(innerR * 0.76, holeR + Math.max(2.2, holeR * 0.24));
      const ticks = [];
      for (let k = 0; k < 24; k++) {
        const ang = (k * 360 / 24) * Math.PI / 180;
        ticks.push(
          '<line data-part="type" x1="' + f2(hx + knurlR * 0.90 * Math.cos(ang)) + '" y1="' + f2(hy + knurlR * 0.90 * Math.sin(ang)) + '" x2="' + f2(hx + knurlR * Math.cos(ang)) + '" y2="' + f2(hy + knurlR * Math.sin(ang)) + '" stroke="' + cs + '" stroke-width="0.9" opacity="0.78" />'
        );
      }
      headShapeSvg =
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(knurlR) + '" fill="url(#' + gHeadV + ')" stroke="' + cs + '" stroke-width="1.15" />' +
        ticks.join("") +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(innerR) + '" fill="none" stroke="' + cs + '" stroke-width="0.9" opacity="0.5" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(threadRingR) + '" fill="none" stroke="' + c3 + '" stroke-width="1.05" stroke-dasharray="3 2" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(holeR) + '" fill="#FFFFFF" stroke="' + cs + '" stroke-width="1.3" />';
    } else if (type === "TEE") {
      const flangeR = Math.min(36, hvRadius * 1.24);
      const barrelR = Math.max(holeR + 3.5, hvRadius * 0.56);
      const threadRingR = Math.min(barrelR * 0.78, holeR + Math.max(2, holeR * 0.22));
      const prongs = [];
      for (let k = 0; k < 4; k++) {
        const ang = 45 + k * 90;
        prongs.push(
          '<polygon data-part="type" points="' + f2(hx + flangeR - 6) + "," + f2(hy - 4) + " " + f2(hx + flangeR + 1.5) + "," + hy + " " + f2(hx + flangeR - 6) + "," + f2(hy + 4) + '" fill="url(#' + gHeadV + ')" stroke="' + cs + '" stroke-width="0.95" transform="rotate(' + ang + " " + hx + " " + hy + ')" />'
        );
      }
      headShapeSvg =
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(flangeR) + '" fill="url(#' + gHeadV + ')" stroke="' + cs + '" stroke-width="1.2" />' +
        prongs.join("") +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(barrelR) + '" fill="url(#' + gHeadV + ')" stroke="' + cs + '" stroke-width="1.1" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(threadRingR) + '" fill="none" stroke="' + c3 + '" stroke-width="1.05" stroke-dasharray="3 2" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(holeR) + '" fill="#FFFFFF" stroke="' + cs + '" stroke-width="1.3" />';
    } else if (type === "BARREL") {
      showGradeOnHead = false;
      const barR = Math.min(28, hvRadius * 0.94);
      const slotH = Math.max(4, barR * 0.22);
      headShapeSvg =
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(barR) + '" fill="url(#' + gHeadV + ')" stroke="' + cs + '" stroke-width="1.2" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(barR * 0.84) + '" fill="none" stroke="' + cs + '" stroke-width="0.85" opacity="0.45" />' +
        '<rect data-part="type" x="' + f2(hx - barR + 1.5) + '" y="' + f2(hy - slotH / 2) + '" width="' + f2((barR - 1.5) * 2) + '" height="' + f2(slotH) + '" rx="0.8" fill="#FFFFFF" stroke="' + cs + '" stroke-width="1" />';
    } else if (type === "CROSS BARREL") {
      showGradeOnHead = false;
      const barR = Math.min(28, hvRadius * 0.94);
      const slotLen = barR * 1.48;
      const slotW = Math.max(4, barR * 0.22);
      headShapeSvg =
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(barR) + '" fill="url(#' + gHeadV + ')" stroke="' + cs + '" stroke-width="1.2" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(barR * 0.84) + '" fill="none" stroke="' + cs + '" stroke-width="0.85" opacity="0.45" />' +
        '<rect data-part="type" x="' + f2(hx - slotLen / 2) + '" y="' + f2(hy - slotW / 2) + '" width="' + f2(slotLen) + '" height="' + f2(slotW) + '" rx="0.8" fill="#FFFFFF" stroke="' + cs + '" stroke-width="0.9" />' +
        '<rect data-part="type" x="' + f2(hx - slotW / 2) + '" y="' + f2(hy - slotLen / 2) + '" width="' + f2(slotW) + '" height="' + f2(slotLen) + '" rx="0.8" fill="#FFFFFF" stroke="' + cs + '" stroke-width="0.9" />' +
        '<rect data-part="type" x="' + f2(hx - slotW / 2 + 0.5) + '" y="' + f2(hy - slotW / 2 + 0.5) + '" width="' + f2(slotW - 1) + '" height="' + f2(slotW - 1) + '" fill="#FFFFFF" stroke="none" />';
    } else if (type === "CAGE") {
      const cageHalf = Math.min(30, hvRadius * 1.02);
      const nutHalf = cageHalf * 0.70;
      const clipW = 6;
      const clipH = cageHalf * 0.74;
      const threadRingR = Math.min(nutHalf * 0.78, holeR + Math.max(2, holeR * 0.22));
      headShapeSvg =
        '<rect data-part="type" x="' + f2(hx - cageHalf - clipW) + '" y="' + f2(hy - clipH / 2) + '" width="' + f2(clipW + 2) + '" height="' + f2(clipH) + '" rx="1.2" fill="url(#' + gHeadL + ')" stroke="' + cs + '" stroke-width="1" />' +
        '<rect data-part="type" x="' + f2(hx + cageHalf - 2) + '" y="' + f2(hy - clipH / 2) + '" width="' + f2(clipW + 2) + '" height="' + f2(clipH) + '" rx="1.2" fill="url(#' + gHeadR + ')" stroke="' + cs + '" stroke-width="1" />' +
        '<rect data-part="type" x="' + f2(hx - cageHalf) + '" y="' + f2(hy - cageHalf) + '" width="' + f2(cageHalf * 2) + '" height="' + f2(cageHalf * 2) + '" rx="3" fill="url(#' + gHeadV + ')" stroke="' + cs + '" stroke-width="1.2" />' +
        '<rect data-part="type" x="' + f2(hx - nutHalf) + '" y="' + f2(hy - nutHalf) + '" width="' + f2(nutHalf * 2) + '" height="' + f2(nutHalf * 2) + '" rx="1.6" fill="url(#' + gHeadC + ')" stroke="' + cs + '" stroke-width="1.1" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(threadRingR) + '" fill="none" stroke="' + c3 + '" stroke-width="1.05" stroke-dasharray="3 2" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(holeR) + '" fill="#FFFFFF" stroke="' + cs + '" stroke-width="1.3" />';
    } else if (type === "G" || type === "J") {
      const pW = Math.min(64, hvRadius * 2.15);
      const pH = Math.min(44, hvRadius * 1.48);
      const pL = hx - pW / 2;
      const pR = hx + pW / 2;
      const pT = hy - pH / 2;
      const pB = hy + pH / 2;
      const bossR = Math.max(holeR + 3.5, Math.min(pH * 0.36, hvRadius * 0.56));
      const threadRingR = Math.min(bossR * 0.78, holeR + Math.max(1.8, holeR * 0.22));
      headShapeSvg =
        '<rect data-part="type" x="' + f2(pL) + '" y="' + f2(pT) + '" width="' + f2(pW) + '" height="' + f2(pH) + '" rx="4" fill="url(#' + gHeadV + ')" stroke="' + cs + '" stroke-width="1.2" />' +
        '<line data-part="type" x1="' + f2(pL + 7) + '" y1="' + f2(pT + 2) + '" x2="' + f2(pL + 7) + '" y2="' + f2(pB - 2) + '" stroke="' + cs + '" stroke-width="1" opacity="0.55" />' +
        (type === "G"
          ? '<line data-part="type" x1="' + f2(pR - 7) + '" y1="' + f2(pT + 2) + '" x2="' + f2(pR - 7) + '" y2="' + f2(pB - 2) + '" stroke="' + cs + '" stroke-width="1" opacity="0.55" />'
          : '') +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(bossR) + '" fill="url(#' + gHeadC + ')" stroke="' + cs + '" stroke-width="1.1" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(threadRingR) + '" fill="none" stroke="' + c3 + '" stroke-width="1" stroke-dasharray="3 2" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(holeR) + '" fill="#FFFFFF" stroke="' + cs + '" stroke-width="1.3" />';
    } else if (type === "U") {
      const pW = Math.min(64, hvRadius * 2.15);
      const pH = Math.min(44, hvRadius * 1.48);
      const pL = hx - pW / 2;
      const pT = hy - pH / 2;
      const pB = hy + pH / 2;
      const bossR = Math.max(holeR + 3.5, Math.min(pH * 0.36, hvRadius * 0.56));
      const threadRingR = Math.min(bossR * 0.78, holeR + Math.max(1.8, holeR * 0.22));
      headShapeSvg =
        '<rect data-part="type" x="' + f2(pL) + '" y="' + f2(pT) + '" width="' + f2(pW) + '" height="' + f2(pH) + '" rx="4" fill="url(#' + gHeadV + ')" stroke="' + cs + '" stroke-width="1.2" />' +
        '<line data-part="type" x1="' + f2(pL + 7) + '" y1="' + f2(pT + 2) + '" x2="' + f2(pL + 7) + '" y2="' + f2(pB - 2) + '" stroke="' + cs + '" stroke-width="1.1" opacity="0.6" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(bossR) + '" fill="url(#' + gHeadC + ')" stroke="' + cs + '" stroke-width="1.15" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(threadRingR) + '" fill="none" stroke="' + c3 + '" stroke-width="1" stroke-dasharray="3 2" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(holeR) + '" fill="#FFFFFF" stroke="' + cs + '" stroke-width="1.3" />';
    } else if (type === "T-SLOT") {
      const pW = Math.min(66, hvRadius * 2.2);
      const pH = Math.min(38, hvRadius * 1.32);
      const neckH = pH * 0.58;
      const neckW = pW * 0.58;
      const threadRingR = Math.min(neckH * 0.42, holeR + Math.max(1.8, holeR * 0.22));
      headShapeSvg =
        '<rect data-part="type" x="' + f2(hx - pW / 2) + '" y="' + f2(hy - pH / 2) + '" width="' + f2(pW) + '" height="' + f2(pH) + '" rx="3" fill="url(#' + gHeadV + ')" stroke="' + cs + '" stroke-width="1.2" />' +
        '<rect data-part="type" x="' + f2(hx - neckW / 2) + '" y="' + f2(hy - neckH / 2) + '" width="' + f2(neckW) + '" height="' + f2(neckH) + '" rx="2" fill="url(#' + gHeadC + ')" stroke="' + cs + '" stroke-width="1.1" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(threadRingR) + '" fill="none" stroke="' + c3 + '" stroke-width="1" stroke-dasharray="3 2" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(holeR) + '" fill="#FFFFFF" stroke="' + cs + '" stroke-width="1.3" />';
    } else if (type === "THREADED INSERT") {
      const insR = Math.min(32, hvRadius * 1.06);
      const sockR = Math.max(holeR + 3, insR * 0.60);
      const threadRingR = Math.min(sockR * 0.78, holeR + Math.max(1.8, holeR * 0.22));
      headShapeSvg =
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(insR) + '" fill="url(#' + gHeadV + ')" stroke="' + cs + '" stroke-width="1.2" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(insR * 0.84) + '" fill="none" stroke="' + cs + '" stroke-width="1" stroke-dasharray="3.5 2.5" opacity="0.7" />' +
        '<polygon data-part="type" points="' + hexPoints(hx, hy, sockR) + '" fill="url(#' + gHeadC + ')" stroke="' + cs + '" stroke-width="1.1" stroke-linejoin="round" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(threadRingR) + '" fill="none" stroke="' + c3 + '" stroke-width="1" stroke-dasharray="3 2" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(holeR) + '" fill="#FFFFFF" stroke="' + cs + '" stroke-width="1.3" />';
    } else if (type === "LEVELLING") {
      const seatR = Math.min(32, hvRadius * 1.04);
      const hexR = hvRadius * 0.86;
      const threadRingR = Math.min(hexR * 0.72, holeR + Math.max(2.2, holeR * 0.24));
      headShapeSvg =
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(seatR) + '" fill="url(#' + gHeadV + ')" stroke="' + cs + '" stroke-width="1.15" />' +
        '<polygon data-part="type" points="' + hexPoints(hx, hy, hexR) + '" fill="url(#' + gHeadC + ')" stroke="' + cs + '" stroke-width="1.15" stroke-linejoin="round" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(hexR * 0.78) + '" fill="none" stroke="' + cs + '" stroke-width="0.9" opacity="0.5" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(threadRingR) + '" fill="none" stroke="' + c3 + '" stroke-width="1.05" stroke-dasharray="3 2" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(holeR) + '" fill="#FFFFFF" stroke="' + cs + '" stroke-width="1.3" />';
    } else if (type === "SPLIT") {
      const gapW = 3.2;
      const threadRingR = Math.min(hvRadius * 0.72, holeR + Math.max(2.4, holeR * 0.24));
      const scOffY = hvRadius * 0.56;
      headShapeSvg =
        '<polygon data-part="type" points="' + hexPoints(hx, hy, hvRadius) + '" fill="url(#' + gHeadV + ')" stroke="' + cs + '" stroke-width="1.15" stroke-linejoin="round" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(hvRadius * 0.78) + '" fill="none" stroke="' + cs + '" stroke-width="0.9" opacity="0.5" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(threadRingR) + '" fill="none" stroke="' + c3 + '" stroke-width="1.05" stroke-dasharray="3 2" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(holeR) + '" fill="#FFFFFF" stroke="' + cs + '" stroke-width="1.3" />' +
        '<rect data-part="type" x="' + f2(hx - gapW / 2) + '" y="' + f2(hy - hvRadius - 1) + '" width="' + f2(gapW) + '" height="' + f2(hvRadius * 2 + 2) + '" fill="#FFFFFF" stroke="none" />' +
        '<line data-part="type" x1="' + f2(hx - gapW / 2) + '" y1="' + f2(hy - hvRadius * 0.86) + '" x2="' + f2(hx - gapW / 2) + '" y2="' + f2(hy + hvRadius * 0.86) + '" stroke="' + cs + '" stroke-width="1.05" />' +
        '<line data-part="type" x1="' + f2(hx + gapW / 2) + '" y1="' + f2(hy - hvRadius * 0.86) + '" x2="' + f2(hx + gapW / 2) + '" y2="' + f2(hy + hvRadius * 0.86) + '" stroke="' + cs + '" stroke-width="1.05" />' +
        '<rect data-part="type" x="' + f2(hx - hvRadius * 0.68) + '" y="' + f2(hy - scOffY - 2) + '" width="' + f2(hvRadius * 1.36) + '" height="4" rx="1" fill="url(#' + gHeadC + ')" stroke="' + cs + '" stroke-width="0.9" />' +
        '<rect data-part="type" x="' + f2(hx - hvRadius * 0.68) + '" y="' + f2(hy + scOffY - 2) + '" width="' + f2(hvRadius * 1.36) + '" height="4" rx="1" fill="url(#' + gHeadC + ')" stroke="' + cs + '" stroke-width="0.9" />';
    } else {
      const threadRingR = Math.min(hvRadius * 0.72, holeR + Math.max(2.4, holeR * 0.24));
      headShapeSvg =
        '<polygon data-part="type" points="' + hexPoints(hx, hy, hvRadius) + '" fill="url(#' + gHeadV + ')" stroke="' + cs + '" stroke-width="1.15" stroke-linejoin="round" />' +
        '<circle data-part="grade" cx="' + hx + '" cy="' + hy + '" r="' + f2(hvRadius * 0.78) + '" fill="none" stroke="' + cs + '" stroke-width="0.9" opacity="0.55" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(threadRingR) + '" fill="none" stroke="' + c3 + '" stroke-width="1.1" stroke-dasharray="3 2" />' +
        '<circle data-part="type" cx="' + hx + '" cy="' + hy + '" r="' + f2(holeR) + '" fill="#FFFFFF" stroke="' + cs + '" stroke-width="1.3" />';
    }

    const gradeTextClean = grade ? (grade.charAt(0) === "G" ? grade.slice(1) : grade) : "";
    let headGradeSvg = "";
    if (gradeTextClean && showGradeOnHead) {
      const maxFs = gradeTextClean.length > 4 ? Math.min(9.5, holeR * 0.68) : Math.min(10.5, holeR * 0.86);
      const gFs = Math.max(6.8, maxFs);
      const gColor = (type === "CAP" && material === "HT") ? "#F8FAFC" : cs;
      headGradeSvg =
        '<text data-part="grade" x="' + hx + '" y="' + f2(hy + gFs * 0.35) + '" text-anchor="middle" font-size="' + f2(gFs) + '" font-weight="800" fill="' + gColor + '">' +
          esc(gradeTextClean) +
        "</text>";
    }

    const headViewSvg =
      '<g class="head-view-animate">' +
        '<text x="' + hx + '" y="' + f2(hvLabelY) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#476B62">Head view</text>' +
        headShapeSvg +
        headGradeSvg +
      "</g>";

    /* Dimension & Pointer Labels (non-overlapping fixed columns) */
    const reqColor = "#10302A";
    const optColor = "#0F3B33";
    const missingColor = "#64748B";

    /* Left side: Diameter across internal bore above nut */
    const xLeftText = 98;
    const yDiaBar = dimTopY - 22;
    const diaLabel = diameter ? ("Diameter: " + diameter) : "Diameter: ?";
    const diaColor = diameter ? reqColor : missingColor;
    const diaSvg =
      '<line data-part="diameter" x1="' + f2(diaBoreL) + '" y1="' + f2(yDiaBar - 4) + '" x2="' + f2(diaBoreL) + '" y2="' + f2(diaLineEndY) + '" stroke="#94A3B8" stroke-width="1" stroke-dasharray="2.5 2.5" />' +
      '<line data-part="diameter" x1="' + f2(diaBoreR) + '" y1="' + f2(yDiaBar - 4) + '" x2="' + f2(diaBoreR) + '" y2="' + f2(diaLineEndY) + '" stroke="#94A3B8" stroke-width="1" stroke-dasharray="2.5 2.5" />' +
      '<line data-part="diameter" x1="' + (xLeftText + 4) + '" y1="' + f2(yDiaBar) + '" x2="' + f2(diaBoreR) + '" y2="' + f2(yDiaBar) + '" stroke="' + diaColor + '" stroke-width="1.15" />' +
      '<polygon data-part="diameter" points="' + f2(diaBoreL) + "," + f2(yDiaBar) + " " + f2(diaBoreL - 5) + "," + f2(yDiaBar - 3) + " " + f2(diaBoreL - 5) + "," + f2(yDiaBar + 3) + '" fill="' + diaColor + '" />' +
      '<polygon data-part="diameter" points="' + f2(diaBoreR) + "," + f2(yDiaBar) + " " + f2(diaBoreR + 5) + "," + f2(yDiaBar - 3) + " " + f2(diaBoreR + 5) + "," + f2(yDiaBar + 3) + '" fill="' + diaColor + '" />' +
      '<text data-part="diameter" x="' + xLeftText + '" y="' + f2(yDiaBar + 4) + '" text-anchor="end" font-size="11.5" font-weight="700" fill="' + diaColor + '">' + esc(diaLabel) + "</text>";

    /* Left side: Pitch (only if filled) */
    let pitchSvg = "";
    if (pitch) {
      const yPitchTarget = (nutTopY + nutBotY) * 0.55;
      const yPitchLabel = Math.max(yDiaBar + 22, yPitchTarget + 16);
      pitchSvg =
        '<polyline data-part="pitch" points="' + (xLeftText + 4) + "," + f2(yPitchLabel) + " " + (xLeftText + 10) + "," + f2(yPitchLabel) + " " + f2(xBoreL) + "," + f2(yPitchTarget) + '" fill="none" stroke="' + optColor + '" stroke-width="1.05" />' +
        '<circle data-part="pitch" cx="' + f2(xBoreL) + '" cy="' + f2(yPitchTarget) + '" r="2" fill="' + optColor + '" />' +
        '<text data-part="pitch" x="' + xLeftText + '" y="' + f2(yPitchLabel + 4) + '" text-anchor="end" font-size="11.5" font-weight="700" fill="' + optColor + '">Pitch: ' + esc(pitch) + "</text>";
    }

    /* Fixed right-side label column (x = 236) */
    const xLabelCol = 236;
    const rightPointer = function (yLabel, yTarget, xTarget, labelText, color, partName) {
      const fontSize = labelText.length > 15 ? "11" : "11.5";
      const dp = partName ? ' data-part="' + partName + '"' : "";
      return (
        '<polyline' + dp + ' points="' + f2(xTarget) + "," + f2(yTarget) + " " + (xLabelCol - 10) + "," + f2(yLabel) + " " + (xLabelCol - 4) + "," + f2(yLabel) + '" fill="none" stroke="' + color + '" stroke-width="1" />' +
        '<circle' + dp + ' cx="' + f2(xTarget) + '" cy="' + f2(yTarget) + '" r="2" fill="' + color + '" />' +
        '<text' + dp + ' x="' + xLabelCol + '" y="' + f2(yLabel + 4) + '" text-anchor="start" font-size="' + fontSize + '" font-weight="700" fill="' + color + '">' + esc(labelText) + "</text>"
      );
    };

    const typeLabel = type ? ("Type: " + type) : "Type: ?";
    const typeSvg = rightPointer(74 + yOffset, typeTargetY, typeTargetX, typeLabel, type ? reqColor : missingColor, "type");

    let materialSvg = "";
    if (material) {
      const yMat = 102 + yOffset;
      const matText = "Material: " + material;
      const matFs = matText.length > 14 ? "11" : "11.5";
      materialSvg =
        '<polyline data-part="material" points="' + f2(sideRightEdge) + "," + f2(matTargetY) + " " + (xLabelCol - 10) + "," + yMat + " " + (xLabelCol - 4) + "," + yMat + '" fill="none" stroke="' + optColor + '" stroke-width="1" />' +
        '<circle data-part="material" cx="' + f2(sideRightEdge) + '" cy="' + f2(matTargetY) + '" r="2" fill="' + optColor + '" />' +
        '<circle data-part="material" cx="' + (xLabelCol + 4) + '" cy="' + yMat + '" r="5" fill="' + c2 + '" stroke="' + cs + '" stroke-width="1" />' +
        '<text data-part="material" x="' + (xLabelCol + 13) + '" y="' + (yMat + 4) + '" text-anchor="start" font-size="' + matFs + '" font-weight="700" fill="' + optColor + '">' + esc(matText) + "</text>";
    }

    const gradeLabel = grade ? ("Grade: " + grade) : "Grade: ?";
    const gradeSvg = rightPointer(130 + yOffset, gradeTargetY, sideRightEdge, gradeLabel, grade ? reqColor : missingColor, "grade");

    /* Scale bar at bottom (10, 20, 50, 100 or 200 mm -> 30..100 px) */
    const scaleCandidates = [10, 20, 50, 100, 200];
    let scaleMm = 20;
    let bestDist = Infinity;
    let foundInRange = false;
    scaleCandidates.forEach(function (cand) {
      const px = cand * sc;
      if (px >= 30 && px <= 100) {
        foundInRange = true;
        const dist = Math.abs(px - 55);
        if (dist < bestDist) {
          bestDist = dist;
          scaleMm = cand;
        }
      }
    });
    if (!foundInRange) {
      scaleMm = (10 * sc > 100) ? 10 : 200;
    }
    const scalePx = Math.max(12, Math.min(140, scaleMm * sc));
    const yScale = Math.max(nutBotY + 24, hy + hvOuterBot + 24);
    const xScale1 = f2(cx - scalePx / 2);
    const xScale2 = f2(cx + scalePx / 2);
    const scaleBarSvg =
      '<g class="nut-scale-bar">' +
        '<line x1="' + xScale1 + '" y1="' + f2(yScale) + '" x2="' + xScale2 + '" y2="' + f2(yScale) + '" stroke="#476B62" stroke-width="1.4" />' +
        '<line x1="' + xScale1 + '" y1="' + f2(yScale - 4) + '" x2="' + xScale1 + '" y2="' + f2(yScale + 4) + '" stroke="#476B62" stroke-width="1.4" />' +
        '<line x1="' + xScale2 + '" y1="' + f2(yScale - 4) + '" x2="' + xScale2 + '" y2="' + f2(yScale + 4) + '" stroke="#476B62" stroke-width="1.4" />' +
        '<text x="' + cx + '" y="' + f2(yScale + 14) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#476B62">' + scaleMm + " mm</text>" +
      "</g>";

    /* Bottom: For machine (only if filled, wraps cleanly below scale bar) */
    let machineSvg = "";
    let machineHeight = 0;
    if (machine) {
      const machineLines = wrapLines("For machine: " + machine, 40);
      machineHeight = machineLines.length * 16 + 8;
      machineSvg = machineLines.map(function (line, i) {
        const y = yScale + 34 + i * 16;
        return (
          '<text x="190" y="' + f2(y) + '" text-anchor="middle" font-size="12" font-weight="700" fill="#0F3B33">' +
            esc(line) +
          "</text>"
        );
      }).join("");
    }

    const totalHeight = Math.round(yScale + 26 + machineHeight);

    return (
      '<svg viewBox="0 0 380 ' + totalHeight + '" shape-rendering="geometricPrecision" role="img" aria-label="Nut technical drawing">' +
        defsSvg +
        '<rect x="0" y="0" width="380" height="' + totalHeight + '" fill="#FFFFFF" />' +
        topSvg +
        '<g class="bolt-shape-animate">' +
          shapeSvg +
        "</g>" +
        headViewSvg +
        diaSvg +
        pitchSvg +
        typeSvg +
        materialSvg +
        gradeSvg +
        scaleBarSvg +
        machineSvg +
      "</svg>"
    );
  },

  /* Draw the Nut screen */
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
        '<button type="button" class="back-btn" id="nut-back-btn" aria-label="Back to Rules">' +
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
            '<button type="button" class="btn-secondary" id="nut-rebuild-btn">Rebuild</button>' +
            '<button type="button" class="btn-primary" id="nut-copy-btn">Copy</button>' +
          '</div>' +
        '</div>' +

        '<textarea id="nut-name-box" class="name-textarea" rows="2" aria-label="SAP Short Text" autocapitalize="characters" spellcheck="false" placeholder="PICK FIELDS BELOW TO BUILD NAME..."></textarea>' +

        '<div class="name-meta-row">' +
          '<span id="nut-char-counter" class="char-counter">0 / 40</span>' +
          '<p id="nut-missing-note" class="missing-note"></p>' +
        '</div>' +
      '</section>' +

      '<section class="card name-card card-stagger" style="--card-index: 2;">' +
        '<div class="name-card-top">' +
          '<h2 class="name-card-title">Long text</h2>' +
          '<div class="name-actions">' +
            '<button type="button" class="btn-secondary" id="nut-long-rebuild-btn">Rebuild</button>' +
            '<button type="button" class="btn-primary" id="nut-long-copy-btn">Copy</button>' +
          '</div>' +
        '</div>' +

        '<textarea id="nut-long-box" class="name-textarea long-textarea" rows="3" aria-label="Long text" placeholder="Pick fields below to build long text..."></textarea>' +
      '</section>' +

      '<section class="card name-card card-stagger" style="--card-index: 3;">' +
        '<div class="name-card-top">' +
          '<h2 class="name-card-title">Drawing &amp; 3D View</h2>' +
        '</div>' +
        '<div style="display: flex; gap: 1rem; flex-wrap: wrap;">' +
          '<div style="flex: 1; min-width: 260px;">' +
            '<div style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.35rem;">2D Drawing</div>' +
            '<div id="nut-drawing-frame" class="drawing-frame"></div>' +
          '</div>' +
          '<div style="flex: 1; min-width: 260px; display: flex; flex-direction: column;">' +
            '<div style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.35rem;">3D Interactive View (Rotate &amp; Zoom)</div>' +
            '<div style="position: relative; flex: 1; min-height: 240px; background: #0b1311; border-radius: 8px; overflow: hidden; border: 1px solid var(--card-border);">' +
              '<div id="nut-3d-canvas-container" style="width: 100%; height: 100%; min-height: 240px;"></div>' +
              '<div id="nut-3d-error" style="position: absolute; inset: 0; padding: 1rem; color: #f87171; font-size: 0.85rem; background: rgba(15,23,42,0.95); display: none; z-index: 10; overflow: auto;"></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>' +

      '<section class="card add-export-card card-stagger" style="--card-index: 4;">' +
        '<button type="button" class="btn-primary add-export-btn" id="nut-add-export-btn">Add to export list</button>' +
        '<p id="nut-export-feedback" class="add-export-feedback is-hidden" role="status" aria-live="polite"></p>' +
      '</section>' +

      '<section class="card card-stagger" style="--card-index: 5;">' +
        '<div class="fields-grid">' +
          '<div class="field-group" data-nut-normal="1">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="nut-material">Material</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<select id="nut-material" class="field-control">' +
              makeOptionsHtml(mod.lists.material, "Select material") +
            '</select>' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="nut-type">Type</label>' +
              '<span class="field-tag is-required">Required</span>' +
            '</div>' +
            '<select id="nut-type" class="field-control">' +
              makeOptionsHtml(mod.lists.type, "Select type") +
            '</select>' +
          '</div>' +

          '<div class="field-group" data-nut-normal="1">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="nut-diameter">Diameter</label>' +
              '<span class="field-tag is-required">Required</span>' +
            '</div>' +
            '<select id="nut-diameter" class="field-control">' +
              makeOptionsHtml(mod.lists.diameter, "Select diameter") +
            '</select>' +
          '</div>' +

          '<div class="field-group" data-nut-normal="1">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="nut-pitch">Pitch</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<input id="nut-pitch" type="text" inputmode="decimal" class="field-control" placeholder="e.g. 4" />' +
          '</div>' +

          '<div class="field-group" data-nut-normal="1">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="nut-grade">Grade</label>' +
              '<span class="field-tag is-required">Required</span>' +
            '</div>' +
            '<select id="nut-grade" class="field-control">' +
              makeOptionsHtml(mod.lists.grade, "Select grade") +
            '</select>' +
          '</div>' +

          '<div class="field-group" data-nut-normal="1">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="nut-machine">For machine</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<input id="nut-machine" type="text" class="field-control" placeholder="e.g. ROLLING MILL" />' +
          '</div>' +

          /* STAR KNOB SPECIFIC FIELDS */
          '<div class="field-group" data-nut-starknob="1" style="display: none;">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="nut-sk-diameter">Thread size</label>' +
              '<span class="field-tag is-required">Required</span>' +
            '</div>' +
            '<select id="nut-sk-diameter" class="field-control">' +
              makeOptionsHtml(mod.lists.starKnobDiameter, "Select thread size") +
            '</select>' +
          '</div>' +

          '<div class="field-group" data-nut-starknob="1" style="display: none;">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="nut-hole-type">Hole type</label>' +
              '<span class="field-tag is-required">Required</span>' +
            '</div>' +
            '<select id="nut-hole-type" class="field-control">' +
              makeOptionsHtml(mod.lists.holeType, "Select hole type") +
            '</select>' +
          '</div>' +
        '</div>' +
      '</section>';

    const backBtn = document.getElementById("nut-back-btn");
    const nameBox = document.getElementById("nut-name-box");
    const charCounter = document.getElementById("nut-char-counter");
    const missingNote = document.getElementById("nut-missing-note");
    const rebuildBtn = document.getElementById("nut-rebuild-btn");
    const copyBtn = document.getElementById("nut-copy-btn");
    const longBox = document.getElementById("nut-long-box");
    const longRebuildBtn = document.getElementById("nut-long-rebuild-btn");
    const longCopyBtn = document.getElementById("nut-long-copy-btn");
    const drawingFrame = document.getElementById("nut-drawing-frame");
    const addExportBtn = document.getElementById("nut-add-export-btn");
    const exportFeedback = document.getElementById("nut-export-feedback");

    const inputs = {
      material: document.getElementById("nut-material"),
      type: document.getElementById("nut-type"),
      diameter: document.getElementById("nut-diameter"),
      pitch: document.getElementById("nut-pitch"),
      grade: document.getElementById("nut-grade"),
      machine: document.getElementById("nut-machine"),
      skDiameter: document.getElementById("nut-sk-diameter"),
      holeType: document.getElementById("nut-hole-type")
    };

    const normalGroups = Array.from(container.querySelectorAll('[data-nut-normal="1"]'));
    const starKnobGroups = Array.from(container.querySelectorAll('[data-nut-starknob="1"]'));

    function syncConditionalControls() {
      const isStarKnob = String(inputs.type.value || "").trim().toUpperCase() === "STAR KNOB";
      normalGroups.forEach(function (el) { el.style.display = isStarKnob ? "none" : ""; });
      starKnobGroups.forEach(function (el) { el.style.display = isStarKnob ? "" : "none"; });
    }

    function readFieldValues() {
      if (String(inputs.type.value || "").trim().toUpperCase() === "STAR KNOB") {
        return {
          type: "STAR KNOB",
          diameter: inputs.skDiameter.value,
          holeType: inputs.holeType.value
        };
      }
      return {
        material: inputs.material.value,
        type: inputs.type.value,
        diameter: inputs.diameter.value,
        pitch: inputs.pitch.value,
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
      const canvasContainer = document.getElementById("nut-3d-canvas-container");
      const errorEl = document.getElementById("nut-3d-error");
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

      const isStarKnob = String(values.type || "").trim().toUpperCase() === "STAR KNOB";
      const exportFields = isStarKnob
        ? {
            type: "STAR KNOB",
            diameter: String(values.diameter || "").trim(),
            holeType: String(values.holeType || "").trim()
          }
        : {
            material: String(values.material || "").trim(),
            type: String(values.type || "").trim(),
            diameter: String(values.diameter || "").trim(),
            pitch: String(values.pitch || "").trim(),
            grade: String(values.grade || "").trim(),
            machine: String(values.machine || "").trim()
          };

      const newCount = QSExport.add({
        moduleId: mod.id,
        moduleName: mod.name,
        shortName: shortName,
        longText: longText,
        fields: exportFields,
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
