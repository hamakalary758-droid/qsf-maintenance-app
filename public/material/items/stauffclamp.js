/* ----- STAUFF CLAMP MODULE ----- */
window.QS_MODULES.push({
  id: "stauffclamp",
  name: "Stauff clamp",
  searchWords: [
    "STAUFF CLAMP",
    "STAUFF",
    "PIPE CLAMP",
    "TUBE CLAMP",
    "HYDRAULIC CLAMP"
  ],
  notAScrewWords: [
    "U CLAMP",
    "U-CLAMP",
    "HOSE CLAMP",
    "T-BOLT",
    "WIRE ROPE",
    "ROPE CLAMP",
    "CABLE CLAMP",
    "GROUNDING CLAMP"
  ],
  tileBg: "#D4F6E8",
  tileColor: "#0D3A2F",
  iconSvg:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<rect x="5" y="7" width="14" height="10" rx="2"></rect>' +
      '<path d="M3 10h2"></path>' +
      '<path d="M3 14h2"></path>' +
      '<path d="M19 10h2"></path>' +
      '<path d="M19 14h2"></path>' +
      '<circle cx="12" cy="12" r="3"></circle>' +
    '</svg>',

  /* SAP export defaults for Stauff clamp */
  exportDefaults: {
    materialType: "ERSA",
    baseUnit: "EA",
    materialGroup: "Mechanical"
  },

  /* Easy-to-edit Stauff clamp dropdown lists */
  lists: {
    holes: [
      { code: "SINGLE", label: "SINGLE (single hole)" },
      { code: "DOUBLE", label: "DOUBLE (twin holes)" }
    ],
    od: [
      "6", "6.4", "8", "9.5", "10", "12", "12.7", "13.5", "14", "15", "16", "17.2",
      "18", "19", "20", "21.3", "22", "25", "25.4", "26.9", "28", "28.6", "30",
      "32", "33.7", "35", "38", "40", "41.3", "42", "44.5", "48.3", "50.8", "54",
      "57.2", "60.3", "63.5", "70", "73", "76.1", "88.9", "102"
    ],
    series: [
      { code: "", label: "Standard (default)" },
      { code: "STANDARD", label: "Standard" },
      { code: "HEAVY", label: "Heavy" }
    ],
    material: [
      { code: "", label: "PP (green, default)" },
      { code: "PP", label: "PP (green)" },
      { code: "PA", label: "PA (polyamide)" },
      { code: "AL", label: "AL (aluminium)" }
    ],
    plate: [
      { code: "", label: "Single weld plate (default)" },
      { code: "SINGLE", label: "Single weld plate" },
      { code: "ELONG", label: "Elongated weld plate" }
    ],
    bolt: [
      { code: "", label: "Hex bolts (default)" },
      { code: "HEX", label: "Hex bolts" },
      { code: "SOCKET", label: "Socket cap screws" }
    ],
    thread: [
      { code: "", label: "Metric (default)" },
      { code: "METRIC", label: "Metric" },
      { code: "UNC", label: "UNC" }
    ]
  },

  /* Easy-to-edit material colors for the drawing */
  materialColors: {
    "PP": { fill: "#10B981", shade: "#059669", stroke: "#065F46", detail: "#34D399", dot: "#A7F3D0", shine: true },
    "PA": { fill: "#374151", shade: "#1F2937", stroke: "#111827", detail: "#4B5563", dot: "#9CA3AF", shine: false },
    "AL": { fill: "#E5E7EB", shade: "#D1D5DB", stroke: "#4B5563", detail: "#9CA3AF", dot: "#F3F4F6", shine: true }
  },

  /* Easy-to-edit plain-word meanings for Long text */
  meanings: {
    material: {
      "PP": "polypropylene (PP) green",
      "PA": "polyamide (PA) black",
      "AL": "aluminium (AL)"
    },
    series: {
      "STANDARD": "Standard Series (DIN 3015 Part 1)",
      "HEAVY": "Heavy Series (DIN 3015 Part 2)"
    },
    plate: {
      "SINGLE": "single weld plate",
      "ELONG": "elongated weld plate"
    },
    bolt: {
      "HEX": "hex bolts",
      "SOCKET": "socket cap screws"
    },
    thread: {
      "METRIC": "metric thread",
      "UNC": "UNC thread"
    }
  },

  /* Build SAP Short Text (max 40 chars, never auto-cut, UPPERCASE) */
  buildShortText: function (values) {
    const clean = function (v) {
      return String(v || "").trim().replace(/\s+/g, " ");
    };
    const upper = function (v) {
      return clean(v).toUpperCase();
    };
    const resolveChoiceUpper = function (choice, otherVal) {
      return choice === "__OTHER__" ? upper(otherVal) : upper(choice);
    };
    const formatOd = function (choice, otherVal) {
      const raw = choice === "__OTHER__" ? clean(otherVal) : clean(choice);
      if (!raw) return "";
      let u = raw.replace(/OD/gi, "").replace(/MM/gi, "").trim();
      return u;
    };

    const holes = resolveChoiceUpper(values.holes, values.holesOther);
    const od = formatOd(values.od, values.odOther);
    const series = resolveChoiceUpper(values.series, values.seriesOther);
    const material = resolveChoiceUpper(values.material, values.materialOther);

    const hasAnyField = Boolean(
      holes || od || series || material || values.plate || values.bolt || values.thread || values.odOther || values.materialOther || values.holesOther
    );
    if (!hasAnyField) {
      return "";
    }

    const holesPart = holes || "?";
    const odPart = od ? (od + "MM") : "?MM";
    const heavyPart = series === "HEAVY" ? "HEAVY" : "";
    const matPart = (material && material !== "PP") ? material : "";

    return [
      "STAUFF CLAMP",
      holesPart + " HOLE",
      odPart,
      heavyPart,
      matPart
    ].filter(Boolean).join(" ");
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
    const resolveChoiceClean = function (choice, otherVal) {
      return choice === "__OTHER__" ? clean(otherVal) : clean(choice);
    };

    const holes = resolveChoiceClean(values.holes, values.holesOther).toUpperCase();
    const odRaw = resolveChoiceClean(values.od, values.odOther);
    const series = resolveChoiceClean(values.series, values.seriesOther).toUpperCase();
    const material = resolveChoiceClean(values.material, values.materialOther).toUpperCase() || "PP";
    const plate = resolveChoiceClean(values.plate, values.plateOther).toUpperCase();
    const bolt = resolveChoiceClean(values.bolt, values.boltOther).toUpperCase();
    const thread = resolveChoiceClean(values.thread, values.threadOther).toUpperCase();

    const hasAnyField = Boolean(
      holes || odRaw || series || values.material || values.plate || values.bolt || values.thread || values.odOther || values.materialOther || values.holesOther
    );
    if (!hasAnyField) {
      return "";
    }

    const holeWord = holes === "DOUBLE" ? "double hole" : "single hole";
    
    let seriesWord = "";
    if (holes === "DOUBLE") {
      seriesWord = series === "HEAVY" ? "Heavy Twin Series" : "Twin Series (DIN 3015 Part 3)";
    } else {
      seriesWord = series === "HEAVY" ? "Heavy Series (DIN 3015 Part 2)" : "Standard Series (DIN 3015 Part 1)";
    }

    const bodyWord = mod.meanings.material[material] || (material.toLowerCase() + " body");
    const plateWord = plate === "ELONG" ? "elongated weld plate" : "single weld plate";
    const boltWord = bolt === "SOCKET" ? "socket cap screws" : "hex bolts";
    const threadWord = thread === "UNC" ? "UNC thread" : "metric thread";

    let pipeWord = "";
    if (odRaw) {
      if (odRaw.includes("/")) {
        const formattedSlash = odRaw.replace(/\s*mm/gi, "").replace("/", " mm and ");
        if (holes === "DOUBLE") {
          pipeWord = "for two pipes, OD " + formattedSlash + " mm";
        } else {
          pipeWord = "for pipe, OD " + formattedSlash + " mm";
        }
      } else {
        const cleanOd = odRaw.replace(/OD/gi, "").replace(/\s*mm/gi, "").trim();
        if (holes === "DOUBLE") {
          pipeWord = "for two pipes, each OD " + cleanOd + " mm";
        } else {
          pipeWord = "for pipe OD " + cleanOd + " mm";
        }
      }
    }

    const parts = [
      "Stauff pipe clamp",
      holeWord,
      seriesWord,
      bodyWord + " body in two halves",
      "with " + plateWord,
      "cover plate and 2 " + boltWord + " (" + threadWord + ")",
      "galvanized steel"
    ];

    if (pipeWord) {
      parts.push(pipeWord);
    }

    return parts.join(", ") + ".";
  },

  /* Find which Required fields are still empty */
  getMissingRequired: function (values) {
    const clean = function (v) {
      return String(v || "").trim();
    };
    const resolveChoice = function (choice, otherVal) {
      if (choice === "__OTHER__") return clean(otherVal);
      return clean(choice);
    };

    const missing = [];
    if (!resolveChoice(values.holes, values.holesOther)) {
      missing.push("Hole count");
    }
    if (!resolveChoice(values.od, values.odOther)) {
      missing.push("Pipe OD");
    }
    return missing;
  },

  /* Build technical drawing SVG for Stauff clamp (detailed v3 reference) */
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

    function wrap(t, n) {
      var w = t.split(" "), l = [], c = "";
      w.forEach(function (x) {
        if (!c) c = x;
        else if ((c + " " + x).length <= n) c += " " + x;
        else { l.push(c); c = x; }
      });
      if (c) l.push(c);
      return l;
    }
    function R(x, y, w, h, f, s, rx, sw) {
      return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (rx || 0) + '" fill="' + f + '" stroke="' + (s || "none") + '" stroke-width="' + (sw || 1.1) + '"/>';
    }
    function Ln(a, b, c, d, s, w, x) {
      return '<line x1="' + a + '" y1="' + b + '" x2="' + c + '" y2="' + d + '" stroke="' + s + '" stroke-width="' + (w || 1) + '"' + (x || "") + '/>';
    }
    function lit(x, y, w, h) {
      return '<rect x="' + (x + 1) + '" y="' + (y + 1) + '" width="' + (w - 2) + '" height="' + (h * 0.26) + '" fill="#fff" opacity=".22"/><rect x="' + (x + 1) + '" y="' + (y + h * 0.76) + '" width="' + (w - 2) + '" height="' + (h * 0.24 - 1) + '" fill="#000" opacity=".13"/>';
    }
    function bolt(x, y, sock) {
      var s = R(x - 10.5, y - 2.5, 21, 2.5, "#D6DCE3", "#64748B", 0.5, 0.8);
      if (sock) return s + R(x - 7, y - 14, 14, 11.5, "#9AA3AE", "#64748B", 2.5, 1.1) + '<rect x="' + (x - 6) + '" y="' + (y - 13) + '" width="12" height="2.6" fill="#fff" opacity=".4"/>';
      return s + R(x - 8.5, y - 13, 17, 10.5, "#AEB6C0", "#64748B", 1.5, 1.1) + Ln(x - 3, y - 13, x - 3, y - 2.5, "#64748B", .8) + Ln(x + 3, y - 13, x + 3, y - 2.5, "#64748B", .8) + '<rect x="' + (x - 8) + '" y="' + (y - 12.5) + '" width="16" height="2.6" fill="#fff" opacity=".4"/>';
    }
    function surf(x0, x1, y) {
      var s = Ln(x0, y, x1, y, "#475569", 1.6);
      for (var x = x0 + 6; x < x1; x += 7) s += Ln(x, y, x - 5, y + 6, "#475569", .9);
      return s;
    }
    function fillet(L, Rr, y) {
      return '<polygon points="' + L + ',' + (y - 5) + ' ' + (L - 6) + ',' + y + ' ' + L + ',' + y + '" fill="#475569"/><polygon points="' + Rr + ',' + (y - 5) + ' ' + (Rr + 6) + ',' + y + ' ' + Rr + ',' + y + '" fill="#475569"/>';
    }
    function balloon(x, y, n, tx, ty) {
      return Ln(x - 9, y, tx, ty, "#10302A", .9) + '<circle cx="' + x + '" cy="' + y + '" r="9" fill="#fff" stroke="#10302A" stroke-width="1.2"/><text x="' + x + '" y="' + (y + 4) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#10302A">' + n + '</text>';
    }
    function cap(y, t) {
      return '<text x="20" y="' + y + '" font-size="11.5" fill="#64748B">' + t + '</text>';
    }
    function ra(o) {
      var n = parseFloat(o);
      if (isNaN(n)) n = 25;
      return Math.min(30, 12 + n * .18);
    }

    const holes = upper(values.holes) === "DOUBLE" ? "DOUBLE" : "SINGLE";
    const dbl = holes === "DOUBLE";
    const odRaw = clean(values.od === "__OTHER__" ? values.odOther : values.od);
    
    let parts = odRaw ? odRaw.split("/") : ["25"];
    let o1 = parts[0] || "25";
    let o2 = (dbl && parts[1]) ? parts[1] : o1;

    const heavy = upper(values.series || "") === "HEAVY";
    const elong = upper(values.plate || "") === "ELONG";
    const sock = upper(values.bolt || "") === "SOCKET";
    const thread = upper(values.thread || "") === "UNC" ? "UNC" : "Metric";

    const materialRaw = values.material === "__OTHER__" ? values.materialOther : (values.material || "PP");
    const materialUpper = upper(materialRaw || "PP");
    const mat = materialUpper === "PA" ? "PA" : (materialUpper === "AL" || (values.material === "__OTHER__" && materialUpper) ? "AL" : "PP");

    const r1 = ra(o1);
    const r2 = dbl ? ra(o2) : r1;
    const pal = {
      PP: ["#2E9E5B", "#1F7A44", "#165C34"],
      PA: ["#2B2F36", "#454B55", "#111318"],
      AL: ["#C9D1DA", "#94A3B8", "#64748B"]
    }[mat];

    const T = heavy ? 12 : 9;
    const bh = heavy ? 112 : 96;
    const ex = heavy ? 16 : 0;
    const pe = elong ? 40 : 12;
    const w = dbl ? 2 * (r1 + r2) + 92 + ex : 2 * r1 + 76 + ex;
    const cx = 190;
    const bx = cx - w / 2;
    let s = "";

    const topText = clean(shortNameText) || mod.buildShortText(values);
    const lines = wrap(topText, 36);
    const shift = (lines.length > 0 ? (lines.length - 1) * 15 : 0);
    lines.forEach(function (l, i) {
      s += '<text x="190" y="' + (22 + i * 15) + '" text-anchor="middle" font-size="13" font-weight="700" fill="#10302A">' + esc(l) + '</text>';
    });

    const c1 = 54 + shift;
    s += cap(c1, "Front view, looking along the pipe");
    const pw = heavy ? 100 : 118;
    const px = 360 - pw;
    const seriesTagText = heavy ? "HEAVY SERIES" : "STANDARD SERIES";
    s += R(px, c1 - 13, pw, 19, heavy ? "#FAEEDA" : "#EFEFEF", heavy ? "#BA7517" : "#B3B3B3", 4, 1) +
      '<text x="' + (px + pw / 2) + '" y="' + (c1 + 1) + '" text-anchor="middle" font-size="11" font-weight="700" fill="' + (heavy ? "#633806" : "#444444") + '">' + seriesTagText + '</text>';

    const yc = c1 + 36;
    const yb = yc + T;
    const yw = yb + bh;
    const hy = yb + bh / 2;
    const ys0 = yw + T;

    s += '<ellipse cx="190" cy="' + (ys0 + 10) + '" rx="' + (w / 2 + pe + 6) + '" ry="4" fill="#0F172A" opacity=".1"/>';
    s += surf(bx - pe - 26, bx + w + pe + 26, ys0) + fillet(bx - pe, bx + w + pe, ys0);

    const b1 = bx + 18;
    const b2 = bx + w - 18;
    s += Ln(b1, yc + T, b1, yw, "#0F172A", 1, ' stroke-dasharray="3 2" opacity=".35"') +
         Ln(b2, yc + T, b2, yw, "#0F172A", 1, ' stroke-dasharray="3 2" opacity=".35"');
    s += bolt(b1, yc, sock) + bolt(b2, yc, sock);
    s += R(bx - 6, yc, w + 12, T, "#D6DCE3", "#64748B", 2) + lit(bx - 6, yc, w + 12, T);
    s += R(bx, yb, w, bh, pal[0], pal[2], 4, 1.2) + lit(bx, yb, w, bh);
    s += Ln(bx, hy, bx + w, hy, pal[1], 1.6);

    [6, 10].forEach(function (d) {
      s += Ln(bx + d, yb + 8, bx + d, yw - 8, pal[2], 1, ' opacity=".35"') +
           Ln(bx + w - d, yb + 8, bx + w - d, yw - 8, pal[2], 1, ' opacity=".35"');
    });

    s += R(bx - pe, yw, w + 2 * pe, T, "#B7BFC9", "#64748B", 2) + lit(bx - pe, yw, w + 2 * pe, T);
    if (elong) {
      [bx - pe + 14, bx + w + pe - 14].forEach(function (x) {
        s += '<circle cx="' + x + '" cy="' + (yw + T / 2) + '" r="3" fill="#FFFFFF" stroke="#64748B" stroke-width="1"/>';
      });
    }

    const span = 2 * r1 + 2 * r2 + 16;
    const hc = dbl ? [[cx - span / 2 + r1, r1], [cx + span / 2 - r2, r2]] : [[cx, r1]];
    hc.forEach(function (h) {
      const x = h[0];
      const r = h[1];
      s += '<circle cx="' + x + '" cy="' + hy + '" r="' + (r + 3) + '" fill="' + pal[1] + '" opacity=".55"/>';
      for (var a = 0; a < 16; a++) {
        var t = a * Math.PI / 8;
        s += Ln(x + Math.cos(t) * (r + .5), hy + Math.sin(t) * (r + .5), x + Math.cos(t) * (r + 3.2), hy + Math.sin(t) * (r + 3.2), pal[2], 1, ' opacity=".6"');
      }
      s += '<circle cx="' + x + '" cy="' + hy + '" r="' + r + '" fill="#AEB6C0" stroke="#5B636E" stroke-width="1.2"/>';
      s += '<circle cx="' + x + '" cy="' + hy + '" r="' + Math.max(r - 3.2, 1) + '" fill="#2B3440" stroke="#1F2937" stroke-width=".8"/>';
      s += '<circle cx="' + (x - 1.2) + '" cy="' + (hy - 1.2) + '" r="' + Math.max(r - 6.5, .8) + '" fill="#6B7280" opacity=".55"/>';
    });

    const ly = ys0 + 26;
    let extra = 0;
    const labelOd1 = odRaw ? ("OD" + o1 + "MM") : "OD?MM";
    const labelOd2 = odRaw ? ("OD" + o2 + "MM") : "OD?MM";

    if (dbl && o1 === o2) {
      s += '<text x="' + cx + '" y="' + ly + '" text-anchor="middle" font-size="11.5" font-weight="700" fill="#10302A">2 x ' + labelOd1 + '</text>';
    } else {
      s += '<text x="' + hc[0][0] + '" y="' + ly + '" text-anchor="middle" font-size="11.5" font-weight="700" fill="#10302A">' + labelOd1 + '</text>';
      if (dbl) {
        var st2 = Math.abs(hc[1][0] - hc[0][0]) < 68;
        if (st2) extra = 14;
        s += '<text x="' + hc[1][0] + '" y="' + (ly + (st2 ? 14 : 0)) + '" text-anchor="middle" font-size="11.5" font-weight="700" fill="#10302A">' + labelOd2 + '</text>';
      }
    }

    const bxr = bx + w;
    s += balloon(bxr + 32, yc + T / 2 - 12, 1, bxr + 3, yc + T / 2);
    s += balloon(bxr + 32, hy - 22, 2, bxr - 6, hy - 22);
    const pend = bx + w + pe;
    s += balloon(Math.min(pend + 24, 364), yw + T / 2 + 14, 3, pend - 4, yw + T / 2);

    const c2 = ys0 + 52 + extra;
    s += cap(c2, "Side view");
    if (dbl) {
      s += '<text x="360" y="' + c2 + '" text-anchor="end" font-size="11" fill="#64748B">second pipe is behind the first</text>';
    }

    const ys = c2 + 38;
    const ybs = ys + T;
    const yws = ybs + bh;
    const hys = ybs + bh / 2;
    const sw = heavy ? 70 : 60;
    const ys1 = yws + T;
    const p1 = cx - sw / 2 - 52;
    const p2 = cx + sw / 2 + 52;

    s += '<ellipse cx="190" cy="' + (ys1 + 10) + '" rx="' + (sw / 2 + 34) + '" ry="4" fill="#0F172A" opacity=".1"/>';
    s += surf(cx - sw / 2 - 40, cx + sw / 2 + 40, ys1) + fillet(cx - sw / 2 - 10, cx + sw / 2 + 10, ys1);
    s += R(p1, hys - r1, p2 - p1, 2 * r1, "#B9C0C9", "#5B636E", 0, 1.2) +
         '<rect x="' + (p1 + 1) + '" y="' + (hys - r1 + 2) + '" width="' + (p2 - p1 - 2) + '" height="' + Math.max(r1 * .45, 2) + '" fill="#fff" opacity=".5"/>' +
         '<rect x="' + (p1 + 1) + '" y="' + (hys + r1 * .55) + '" width="' + (p2 - p1 - 2) + '" height="' + Math.max(r1 * .45 - 1, 1) + '" fill="#000" opacity=".12"/>';
    s += '<ellipse cx="' + p1 + '" cy="' + hys + '" rx="3" ry="' + r1 + '" fill="#AEB6C0" stroke="#5B636E" stroke-width="1.1"/>' +
         '<ellipse cx="' + p2 + '" cy="' + hys + '" rx="3" ry="' + r1 + '" fill="#CBD2DA" stroke="#5B636E" stroke-width="1.1"/>';
    s += R(cx - sw / 2, ybs, sw, bh, pal[0], pal[2], 3, 1.2) + lit(cx - sw / 2, ybs, sw, bh);
    s += Ln(cx - sw / 2, hys, cx + sw / 2, hys, pal[1], 1.6);
    s += Ln(cx - sw / 2 + 4, ybs + 7, cx + sw / 2 - 4, ybs + 7, pal[2], 1, ' opacity=".35"') +
         Ln(cx - sw / 2 + 4, yws - 7, cx + sw / 2 - 4, yws - 7, pal[2], 1, ' opacity=".35"');
    s += Ln(cx, ys + T, cx, yws, "#0F172A", 1, ' stroke-dasharray="3 2" opacity=".35"');
    s += bolt(cx, ys, sock);
    s += R(cx - sw / 2 - 5, ys, sw + 10, T, "#D6DCE3", "#64748B", 2) + lit(cx - sw / 2 - 5, ys, sw + 10, T);
    s += R(cx - sw / 2 - 10, yws, sw + 20, T, "#B7BFC9", "#64748B", 2) + lit(cx - sw / 2 - 10, yws, sw + 20, T);

    const dx = p2 + 16;
    const dy1 = hys - r1;
    const dy2 = hys + r1;
    s += Ln(dx, dy1, dx, dy2, "#10302A", 1) +
         '<polygon points="' + dx + ',' + dy1 + ' ' + (dx - 3) + ',' + (dy1 + 6) + ' ' + (dx + 3) + ',' + (dy1 + 6) + '" fill="#10302A"/>' +
         '<polygon points="' + dx + ',' + dy2 + ' ' + (dx - 3) + ',' + (dy2 - 6) + ' ' + (dx + 3) + ',' + (dy2 - 6) + '" fill="#10302A"/>';
    s += Ln(p2 + 3, dy1, dx + 4, dy1, "#10302A", .8, ' opacity=".6"') +
         Ln(p2 + 3, dy2, dx + 4, dy2, "#10302A", .8, ' opacity=".6"');
    s += '<text x="' + (dx + 9) + '" y="' + (hys + 4) + '" font-size="11.5" font-weight="700" fill="#10302A">' + labelOd1 + '</text>';

    const boltsText = sock ? "socket cap screws" : "hex bolts";
    const bodyS = mod.meanings.material[mat] || (mat.toLowerCase() + " body");
    const seriesWord = heavy ? "Heavy" : "Standard";
    const plateWord = elong ? "Elongated" : "Single";

    const LParts = [
      "Cover plate and 2 " + boltsText + ", " + thread,
      "Body: " + bodyS + ", " + seriesWord + " series",
      plateWord + " weld plate, galvanized steel"
    ];

    const y0 = ys1 + 28;
    s += R(14, y0, 352, 88, "#F8FAFC", "#CBD5E1", 8, 1) +
         '<text x="28" y="' + (y0 + 20) + '" font-size="11.5" font-weight="700" fill="#0D3A2F">PARTS LIST</text>' +
         Ln(28, y0 + 26, 352, y0 + 26, "#CBD5E1", 1);
    
    LParts.forEach(function (t, i) {
      const yy = y0 + 44 + i * 19;
      s += '<circle cx="35" cy="' + (yy - 4) + '" r="7.5" fill="#fff" stroke="#10302A" stroke-width="1"/>' +
           '<text x="35" y="' + (yy - .5) + '" text-anchor="middle" font-size="10.5" font-weight="700" fill="#10302A">' + (i + 1) + '</text>' +
           '<text x="50" y="' + yy + '" font-size="11.5" font-weight="700" fill="#1E293B">' + esc(t) + '</text>';
    });

    const H = y0 + 88 + 14;
    return '<svg viewBox="0 0 380 ' + H + '" width="100%" role="img" aria-label="Stauff clamp front and side view" style="display:block"><rect width="380" height="' + H + '" fill="#FFFFFF"/>' + s + '</svg>';
  },

  /* Draw the Stauff clamp screen */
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
        '<button type="button" class="back-btn" id="stauffclamp-back-btn" aria-label="Back to Rules">' +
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
            '<button type="button" class="btn-secondary" id="stauffclamp-rebuild-btn">Rebuild</button>' +
            '<button type="button" class="btn-primary" id="stauffclamp-copy-btn">Copy</button>' +
          '</div>' +
        '</div>' +

        '<textarea id="stauffclamp-name-box" class="name-textarea" rows="2" aria-label="SAP Short Text" autocapitalize="characters" spellcheck="false" placeholder="PICK FIELDS BELOW TO BUILD NAME..."></textarea>' +

        '<div class="name-meta-row">' +
          '<span id="stauffclamp-char-counter" class="char-counter">0 / 40</span>' +
          '<p id="stauffclamp-missing-note" class="missing-note"></p>' +
        '</div>' +
      '</section>' +

      '<section class="card name-card card-stagger" style="--card-index: 2;">' +
        '<div class="name-card-top">' +
          '<h2 class="name-card-title">Long text</h2>' +
          '<div class="name-actions">' +
            '<button type="button" class="btn-secondary" id="stauffclamp-long-rebuild-btn">Rebuild</button>' +
            '<button type="button" class="btn-primary" id="stauffclamp-long-copy-btn">Copy</button>' +
          '</div>' +
        '</div>' +

        '<textarea id="stauffclamp-long-box" class="name-textarea long-textarea" rows="3" aria-label="Long text" placeholder="Pick fields below to build long text..."></textarea>' +
      '</section>' +

      '<section class="card name-card card-stagger" style="--card-index: 3;">' +
        '<div class="name-card-top">' +
          '<h2 class="name-card-title">Drawing &amp; 3D View</h2>' +
        '</div>' +
        '<div style="display: flex; gap: 1rem; flex-wrap: wrap;">' +
          '<div style="flex: 1; min-width: 260px;">' +
            '<div style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.35rem;">2D Drawing</div>' +
            '<div id="stauffclamp-drawing-frame" class="drawing-frame"></div>' +
          '</div>' +
          '<div style="flex: 1; min-width: 260px; display: flex; flex-direction: column;">' +
            '<div style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.35rem;">3D Interactive View (Rotate &amp; Zoom)</div>' +
            '<div style="position: relative; flex: 1; min-height: 240px; background: #0b1311; border-radius: 8px; overflow: hidden; border: 1px solid var(--card-border);">' +
              '<div id="stauffclamp-3d-canvas-container" style="width: 100%; height: 100%; min-height: 240px;"></div>' +
              '<div id="stauffclamp-3d-error" style="position: absolute; inset: 0; padding: 1rem; color: #f87171; font-size: 0.85rem; background: rgba(15,23,42,0.95); display: none; z-index: 10; overflow: auto;"></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>' +

      '<section class="card add-export-card card-stagger" style="--card-index: 4;">' +
        '<button type="button" class="btn-primary add-export-btn" id="stauffclamp-add-export-btn">Add to export list</button>' +
        '<p id="stauffclamp-export-feedback" class="add-export-feedback is-hidden" role="status" aria-live="polite"></p>' +
      '</section>' +

      '<section class="card card-stagger" style="--card-index: 5;">' +
        '<div class="fields-grid">' +
          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="stauffclamp-holes">Hole count</label>' +
              '<span class="field-tag is-required">Required</span>' +
            '</div>' +
            '<select id="stauffclamp-holes" class="field-control">' +
              makeOptionsHtml(mod.lists.holes, "Select hole count", false) +
            '</select>' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="stauffclamp-od">Pipe OD (mm)</label>' +
              '<span class="field-tag is-required">Required</span>' +
            '</div>' +
            '<select id="stauffclamp-od" class="field-control">' +
              makeOptionsHtml(mod.lists.od, "Select OD", true) +
            '</select>' +
            '<input id="stauffclamp-od-other" type="text" class="field-control" style="display: none;" placeholder="Type OD, e.g. 25/20" />' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="stauffclamp-series">Series</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<select id="stauffclamp-series" class="field-control">' +
              makeOptionsHtml(mod.lists.series, "Standard Series (default)", false) +
            '</select>' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="stauffclamp-material">Body material</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<select id="stauffclamp-material" class="field-control">' +
              makeOptionsHtml(mod.lists.material, "PP (green, default)", true) +
            '</select>' +
            '<input id="stauffclamp-material-other" type="text" class="field-control" style="display: none;" placeholder="Type material" />' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="stauffclamp-plate">Weld plate</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<select id="stauffclamp-plate" class="field-control">' +
              makeOptionsHtml(mod.lists.plate, "Single weld plate (default)", false) +
            '</select>' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="stauffclamp-bolt">Bolts</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<select id="stauffclamp-bolt" class="field-control">' +
              makeOptionsHtml(mod.lists.bolt, "Hex bolts (default)", false) +
            '</select>' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="stauffclamp-thread">Thread</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<select id="stauffclamp-thread" class="field-control">' +
              makeOptionsHtml(mod.lists.thread, "Metric (default)", false) +
            '</select>' +
          '</div>' +
        '</div>' +
      '</section>';

    const backBtn = document.getElementById("stauffclamp-back-btn");
    const nameBox = document.getElementById("stauffclamp-name-box");
    const charCounter = document.getElementById("stauffclamp-char-counter");
    const missingNote = document.getElementById("stauffclamp-missing-note");
    const rebuildBtn = document.getElementById("stauffclamp-rebuild-btn");
    const copyBtn = document.getElementById("stauffclamp-copy-btn");
    const longBox = document.getElementById("stauffclamp-long-box");
    const longRebuildBtn = document.getElementById("stauffclamp-long-rebuild-btn");
    const longCopyBtn = document.getElementById("stauffclamp-long-copy-btn");
    const drawingFrame = document.getElementById("stauffclamp-drawing-frame");
    const addExportBtn = document.getElementById("stauffclamp-add-export-btn");
    const exportFeedback = document.getElementById("stauffclamp-export-feedback");

    const inputs = {
      holes: document.getElementById("stauffclamp-holes"),
      od: document.getElementById("stauffclamp-od"),
      odOther: document.getElementById("stauffclamp-od-other"),
      series: document.getElementById("stauffclamp-series"),
      material: document.getElementById("stauffclamp-material"),
      materialOther: document.getElementById("stauffclamp-material-other"),
      plate: document.getElementById("stauffclamp-plate"),
      bolt: document.getElementById("stauffclamp-bolt"),
      thread: document.getElementById("stauffclamp-thread")
    };

    function syncConditionalControls() {
      inputs.odOther.style.display = inputs.od.value === "__OTHER__" ? "" : "none";
      inputs.materialOther.style.display = inputs.material.value === "__OTHER__" ? "" : "none";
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
      const canvasContainer = document.getElementById("stauffclamp-3d-canvas-container");
      const errorEl = document.getElementById("stauffclamp-3d-error");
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
