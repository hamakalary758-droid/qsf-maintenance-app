/* ----- DRILL BIT MODULE ----- */
window.QS_MODULES.push({
  id: "drillbit",
  name: "Drill bit",
  searchWords: ["drill", "drill bit", "drillbit", "hss", "carbide", "annular"],
  tileBg: "#E2ECE8",
  tileColor: "#0D3A2F",
  iconSvg:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M12 2v20"></path>' +
      '<path d="M7 6l10 4"></path>' +
      '<path d="M7 12l10 4"></path>' +
      '<path d="M7 18l10 4"></path>' +
    '</svg>',

  /* SAP export defaults for Drill bit */
  exportDefaults: {
    materialType: "ERSA",
    baseUnit: "EA",
    materialGroup: "Mechanical"
  },

  /* TEMPORARY - NOT APPROVED */
  lists: {
    material: ["HSS", "HSS-CO", "CARBIDE", "CARBIDE TIPPED"],
    type: ["METAL", "CONCRETE", "COUNTER CENTER", "ANNULAR CUTTER"],
    diameter: ["3", "5", "5.5", "6", "8", "10", "12", "14", "16", "18", "20", "20.5", "22", "24", "28", "32", "35"],
    length: ["30", "50", "150", "210", "300"],
    shank: ["SDS+", "WELDON"]
  },

  /* TEMPORARY - NOT APPROVED */
  materialColors: {
    "HSS": { c1: "#E8EDF2", c2: "#B0C4DE", c3: "#4682B4", cs: "#2C5282" },
    "HSS-CO": { c1: "#FDF8E2", c2: "#EEDC82", c3: "#DAA520", cs: "#B8860B" },
    "CARBIDE": { c1: "#4A5568", c2: "#2D3748", c3: "#1A202C", cs: "#0D1117" },
    "CARBIDE TIPPED": { c1: "#E8EDF2", c2: "#B0C4DE", c3: "#2D3748", cs: "#1A202C" }
  },

  /* TEMPORARY - NOT APPROVED */
  meanings: {
    material: {
      "HSS": "high speed steel",
      "HSS-CO": "high speed steel with cobalt",
      "CARBIDE": "carbide",
      "CARBIDE TIPPED": "carbide tipped"
    },
    type: {
      "METAL": "Metal drill bit",
      "CONCRETE": "Concrete drill bit",
      "COUNTER CENTER": "Counter center drill bit",
      "ANNULAR CUTTER": "Annular cutter drill bit"
    },
    shank: {
      "SDS+": "SDS Plus",
      "WELDON": "Weldon"
    }
  },

  /* Build SAP Short Text (max 40 chars, UPPERCASE, no commas, one space) */
  buildShortText: function (values) {
    const clean = function (v) {
      return String(v || "").trim().replace(/\s+/g, " ").toUpperCase();
    };

    const material = clean(values.material);
    const type = clean(values.type);
    const diameter = clean(values.diameter);
    const length = clean(values.length);
    const shank = clean(values.shank);

    const matPart = material || "?";
    const typePart = type || "?";
    const sizePart = (diameter || "?") + "X" + (length || "?");
    const shankPart = shank ? (" " + shank) : "";

    const fullText = [matPart, typePart, "DRILL BIT", sizePart + shankPart].filter(Boolean).join(" ");
    const cleaned = fullText.replace(/\s+/g, " ").trim();
    if (cleaned.length > 40) {
      return "OVER 40 - DECIDE";
    }
    return cleaned;
  },

  /* Build plain-word Long Text */
  buildLongText: function (values) {
    const mod = this;
    const clean = function (v) {
      return String(v || "").trim().replace(/\s+/g, " ");
    };
    const upper = function (v) {
      return clean(v).toUpperCase();
    };

    const matCode = upper(values.material);
    const typeCode = upper(values.type);
    const diaVal = clean(values.diameter);
    const lenVal = clean(values.length);
    const shankCode = upper(values.shank);

    const hasAny = Boolean(matCode || typeCode || diaVal || lenVal || shankCode);
    if (!hasAny) {
      return "";
    }

    const typePhrase = (mod.meanings && mod.meanings.type && mod.meanings.type[typeCode])
      ? mod.meanings.type[typeCode]
      : "Drill bit";

    const parts = [];
    parts.push(typePhrase);

    const matMeaning = (mod.meanings && mod.meanings.material && mod.meanings.material[matCode])
      ? mod.meanings.material[matCode]
      : "";
    if (matMeaning) {
      parts.push("material " + matMeaning);
    }

    if (diaVal) {
      parts.push("diameter " + diaVal + " mm");
    }

    if (lenVal) {
      const isAnnular = typeCode === "ANNULAR CUTTER";
      const lenWord = isAnnular ? "depth of cut" : "length";
      parts.push(lenWord + " " + lenVal + " mm");
    }

    const shankMeaning = (mod.meanings && mod.meanings.shank && mod.meanings.shank[shankCode])
      ? mod.meanings.shank[shankCode]
      : "";
    if (shankMeaning) {
      parts.push("shank " + shankMeaning);
    }

    if (parts.length === 0) return "";
    return parts.join(", ") + ".";
  },

  /* Find which Required fields are still empty */
  getMissingRequired: function (values) {
    const missing = [];
    if (!String(values.type || "").trim()) missing.push("Type");
    if (!String(values.diameter || "").trim()) missing.push("Diameter");
    if (!String(values.length || "").trim()) missing.push("Length");
    return missing;
  },

  /* Build high-quality shaded 5-view technical drawing */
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
    const f2 = function (n) {
      return Number(n.toFixed(2));
    };

    const material = upper(values.material);
    const type = upper(values.type);
    const diameter = upper(values.diameter);
    const length = clean(values.length);
    const shank = upper(values.shank);

    mod._svgUid = (mod._svgUid || 0) + 1;
    const uid = "d" + mod._svgUid + "_" + Math.random().toString(36).slice(2, 6);

    const topText = clean(shortNameText);
    const topLines = topText ? wrapLines(topText, 36) : ["? ? DRILL BIT ?X?"];
    const topIsPlaceholder = !topText || topText === "? ? DRILL BIT ?X?";
    const topShift = Math.max(0, topLines.length - 1) * 15;

    const topSvg = topLines.map(function (line, i) {
      const y = 20 + i * 15;
      const color = topIsPlaceholder ? "#64748B" : "#10302A";
      return (
        '<text x="190" y="' + y + '" text-anchor="middle" font-size="13" font-weight="700" fill="' + color + '">' +
          esc(line) +
        "</text>"
      );
    }).join("");

    const typeMap = { "METAL": 0, "CONCRETE": 1, "COUNTER CENTER": 2, "ANNULAR CUTTER": 3 };
    const typeIdx = typeMap[type] !== undefined ? typeMap[type] : 0;

    const shankEnd = [100, 111, 140, 88];
    const tipEnd = [332, 347, 208, 311];
    const defaultShankNames = ['Plain shank', 'SDS+ shank', 'Plain shank', 'Weldon shank'];
    const shankNamesByVal = { "SDS+": "SDS+ shank", "WELDON": "Weldon shank" };
    const actualShankName = (shank && shankNamesByVal[shank]) ? shankNamesByVal[shank] : defaultShankNames[typeIdx];

    const diaVal = diameter || "?";
    const lenVal = length || "?";
    const lenLabel = (type === "ANNULAR CUTTER") ? ("Length: " + lenVal + " (depth of cut)") : ("Length: " + lenVal);
    const diaLabel = "Dia: " + diaVal;

    const isCarbideMat = (material === "CARBIDE");
    const cutGrad = isCarbideMat ? "carb_" + uid : "steel_" + uid;

    const OL = '#4B5563', DK = '#3B4551', M_col = '#8E9BA8', L_col = '#B9C3CD', C_col = '#3D4651';
    const STOPS = {
      steel: [[0,'#8E9AA8'],[22,'#F1F5F9'],[58,'#B4BFCB'],[100,'#5F6B79']],
      steelL: [[0,'#A9B4C0'],[22,'#FFFFFF'],[55,'#D5DCE3'],[100,'#7D8896']],
      carb: [[0,'#39424D'],[22,'#8794A2'],[55,'#4A5563'],[100,'#161B22']]
    };

    function G(id, st, h) {
      var o = '<linearGradient id="'+id+'" x1="0%" y1="0%" x2="'+(h?100:0)+'%" y2="'+(h?0:100)+'%">';
      st.forEach(function(s){ o+='<stop offset="'+s[0]+'%" stop-color="'+s[1]+'"'+(s[2]!=null?' stop-opacity="'+s[2]+'"':'')+'/>'; });
      return o+'</linearGradient>';
    }
    function R_grad(id, st) {
      var o = '<radialGradient id="'+id+'" cx="35%" cy="30%" r="80%">';
      st.forEach(function(s){ o+='<stop offset="'+s[0]+'%" stop-color="'+s[1]+'"/>'; });
      return o+'</radialGradient>';
    }

    var defsSvg = '<style>.nz_' + uid + ' *{vector-effect:non-scaling-stroke}</style><defs>' +
      G('steel_' + uid, STOPS.steel) +
      G('steelL_' + uid, STOPS.steelL) +
      G('carb_' + uid, STOPS.carb) +
      G('groove_' + uid, [[0,'#2F3944'],[45,'#5B6775'],[100,'#9AA6B3']]) +
      G('shade_' + uid, [[0,'#000000',0.28],[22,'#FFFFFF',0.45],[50,'#FFFFFF',0],[100,'#000000',0.5]]) +
      G('flat_' + uid, [[0,'#9AA6B3'],[30,'#F8FAFC'],[100,'#B4BFCB']]) +
      R_grad('rsteel_' + uid, [[0,'#F8FAFC'],[55,'#B4BFCB'],[100,'#6B7785']]) +
      R_grad('rsteelL_' + uid, [[0,'#FFFFFF'],[55,'#D5DCE3'],[100,'#8793A0']]) +
      R_grad('rcarb_' + uid, [[0,'#8794A2'],[55,'#4A5563'],[100,'#1C222A']]) +
    '</defs>';

    let DYN = '';

    function t(x,y,s,a,sz){return '<text x="'+x+'" y="'+y+'" text-anchor="'+(a||'start')+'" style="font-size:'+(sz||11)+'px;fill:#64748B">'+s+'</text>';}
    function th(x,y,s,a,sz){return '<text x="'+x+'" y="'+y+'" text-anchor="'+(a||'start')+'" style="font-size:'+(sz||12)+'px;font-weight:700;fill:#10302A">'+s+'</text>';}
    function band(x,w,sk,y0,y1,fill){
      var d='M'+x+','+y1+' C'+(x+sk*0.35)+','+y1+' '+(x+sk*0.65)+','+y0+' '+(x+sk)+','+y0+' L'+(x+sk+w)+','+y0+' C'+(x+sk*0.65+w)+','+y0+' '+(x+sk*0.35+w)+','+y1+' '+(x+w)+','+y1+' Z';
      var e='M'+x+','+y1+' C'+(x+sk*0.35)+','+y1+' '+(x+sk*0.65)+','+y0+' '+(x+sk)+','+y0;
      return '<path d="'+d+'" fill="'+fill+'"/><path d="'+e+'" fill="none" stroke="#FFFFFF" stroke-width="1.1" opacity="0.75"/>';
    }
    function bands(x0,x1,y0,y1,step,w,sk){var o='';for(var x=x0;x<x1;x+=step){o+=band(x,w,sk,y0,y1,'url(#groove_'+uid+')');}return o;}
    function cyl(x,y,w,h,g,rx){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+(rx||0)+'" fill="url(#'+g+'_'+uid+')" stroke="'+OL+'" stroke-width="1.3"/>';}
    function shade_fn(x,y,w,h){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="url(#shade_'+uid+')"/>';}
    function hl(x1,x2,y){return '<line x1="'+x1+'" y1="'+y+'" x2="'+x2+'" y2="'+y+'" stroke="#fff" stroke-width="1.3" stroke-linecap="round" opacity="0.65"/>';}
    function ring(x,y0,y1){return '<line x1="'+x+'" y1="'+y0+'" x2="'+x+'" y2="'+y1+'" stroke="'+OL+'" stroke-width="1" opacity="0.7"/><line x1="'+(x+1.4)+'" y1="'+y0+'" x2="'+(x+1.4)+'" y2="'+y1+'" stroke="#fff" stroke-width="0.8" opacity="0.6"/>';}
    function slot(x,y,w,h,r){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="url(#groove_'+uid+')" stroke="'+OL+'" stroke-width="1"/><line x1="'+(x+r)+'" y1="'+(y+h+0.8)+'" x2="'+(x+w-r)+'" y2="'+(y+h+0.8)+'" stroke="#fff" stroke-width="0.9" opacity="0.7"/>';}

    function side(i) {
      var o='<clipPath id="cl_'+uid+'">';
      if(i==0)o+='<rect x="100" y="53" width="220" height="34"/>';
      if(i==1)o+='<rect x="111" y="53" width="189" height="34"/>';
      if(i==2)o+='<rect x="161" y="62" width="40" height="16"/>';
      if(i==3)o+='<rect x="88" y="48" width="208" height="44"/>';
      o+='</clipPath>';

      var effectiveShank = shank;
      if (!effectiveShank) {
        if (i === 1) effectiveShank = "SDS+";
        if (i === 3) effectiveShank = "WELDON";
      }

      if(i==0){
        o+=cyl(20,53,80,34,'steelL',4)+shade_fn(20,53,80,34)+hl(26,96,60)+ring(30,55,85)+ring(92,53,87);
        if (effectiveShank === "SDS+") {
          o+=slot(30,56.5,34,6,2)+slot(30,77.5,34,6,2);
        } else if (effectiveShank === "WELDON") {
          o+='<rect x="34" y="60.5" width="40" height="19" rx="3" fill="url(#flat_'+uid+')" stroke="'+OL+'" stroke-width="1.1"/><line x1="36" y1="63" x2="72" y2="63" stroke="#fff" stroke-width="1.2" opacity="0.8"/>';
        }
        o+=cyl(100,53,220,34, isCarbideMat ? 'carb' : 'steel',0)+'<g clip-path="url(#cl_'+uid+')">'+bands(78,330,53,87,26,11,24)+'</g>'+shade_fn(100,53,220,34)+hl(104,316,59.5);
        o+='<polygon points="320,53 332,70 320,87" fill="url(#'+cutGrad+')" stroke="'+OL+'" stroke-width="1.3" stroke-linejoin="round"/><polygon points="320,53 332,70 320,70" fill="#fff" opacity="0.3"/><polygon points="320,70 332,70 320,87" fill="#000" opacity="0.22"/>';
        o+=t(110,42,'Spiral flutes')+t(352,42,'118° tip','end');
      }
      if(i==1){
        o+=cyl(20,56,85,28,'steelL',4)+slot(30,56.5,34,6,2)+slot(30,77.5,34,6,2)+slot(70,66,30,8,4)+shade_fn(20,56,85,28)+hl(66,100,60);
        o+=cyl(105,52,6,36,'steel',1)+shade_fn(105,52,6,36);
        o+=cyl(111,53,189,34,'steel',0)+'<g clip-path="url(#cl_'+uid+')">'+bands(88,300,53,87,46,24,26)+'</g>'+shade_fn(111,53,189,34)+hl(115,296,59.5);
        o+=cyl(300,50,32,40,'carb',2)+'<line x1="300.5" y1="51" x2="300.5" y2="89" stroke="#C99A3C" stroke-width="1.6"/>'+shade_fn(300,50,32,40)+hl(304,328,57);
        o+='<polygon points="332,50 347,70 332,90" fill="url(#carb_'+uid+')" stroke="'+OL+'" stroke-width="1.3" stroke-linejoin="round"/><polygon points="332,50 347,70 332,70" fill="#fff" opacity="0.28"/><polygon points="332,70 347,70 332,90" fill="#000" opacity="0.3"/>';
        o+=t(24,42,'SDS+ slots')+t(130,42,'Wide flute')+t(352,42,'Carbide head','end');
      }
      if(i==2){
        o+=cyl(20,50,120,40,'steelL',4)+shade_fn(20,50,120,40)+hl(26,134,57)+ring(34,52,88)+ring(46,52,88);
        if (effectiveShank === "SDS+") {
          o+=slot(30,54,34,6,2)+slot(30,80,34,6,2);
        } else if (effectiveShank === "WELDON") {
          o+='<rect x="34" y="61" width="40" height="18" rx="3" fill="url(#flat_'+uid+')" stroke="'+OL+'" stroke-width="1.1"/>';
        }
        o+='<polygon points="140,50 161,62 161,78 140,90" fill="url(#steel_'+uid+')" stroke="'+OL+'" stroke-width="1.3" stroke-linejoin="round"/><polygon points="140,50 161,62 161,70 140,70" fill="#fff" opacity="0.3"/><polygon points="140,70 161,70 161,78 140,90" fill="#000" opacity="0.22"/>';
        o+=cyl(161,62,40,16, isCarbideMat ? 'carb' : 'steel',0)+'<g clip-path="url(#cl_'+uid+')">'+bands(148,205,62,78,12,5,9)+'</g>'+shade_fn(161,62,40,16)+hl(163,199,65.5);
        o+='<polygon points="201,62 208,70 201,78" fill="url(#'+cutGrad+')" stroke="'+OL+'" stroke-width="1.2" stroke-linejoin="round"/>';
        o+=t(100,42,'60° countersink')+t(215,42,'Pilot');
      }
      if(i==3){
        o+=cyl(20,56,68,28,'steelL',4)+shade_fn(20,56,68,28);
        o+='<rect x="32" y="60.5" width="44" height="19" rx="3" fill="url(#flat_'+uid+')" stroke="'+OL+'" stroke-width="1.1"/><line x1="34" y1="63" x2="74" y2="63" stroke="#fff" stroke-width="1.2" opacity="0.8"/>';
        o+=cyl(88,48,208,44, isCarbideMat ? 'carb' : 'steel',0)+'<g clip-path="url(#cl_'+uid+')">'+bands(60,296,48,92,40,17,26)+'</g>'+shade_fn(88,48,208,44)+hl(92,292,55);
        o+='<line x1="88" y1="48" x2="88" y2="92" stroke="'+OL+'" stroke-width="1.5"/>';
        for(var k=0;k<4;k++){var ty=48+k*11;o+='<polygon points="296,'+ty+' 311,'+(ty+2)+' 311,'+(ty+9)+' 296,'+(ty+10)+'" fill="url(#'+cutGrad+')" stroke="'+OL+'" stroke-width="1.1" stroke-linejoin="round"/>';}
        o+=t(22,42,'Weldon flat')+t(130,42,'Cutting flutes')+t(342,42,'Teeth','end');
      }
      return o;
    }

    function brk(x1, x2, label, y) {
      return '<path d="M'+x1+','+y+' v5 H'+x2+' v-6" fill="none" stroke="#94A3B8"/><text x="'+((x1+x2)/2)+'" y="'+(y+17)+'" text-anchor="middle" style="font-size:11px;font-weight:700;fill:#10302A">'+label+'</text>';
    }
    function brackets(i, y) {
      return brk(20, shankEnd[i] - 2, 'Shank', y) + brk(shankEnd[i] + 2, tipEnd[i], 'Cutting part → tip', y);
    }

    function shankFeat(i) {
      var effectiveShank = shank;
      if (!effectiveShank) {
        if (i === 1) effectiveShank = "SDS+";
        if (i === 3) effectiveShank = "WELDON";
      }
      var o = (effectiveShank === "WELDON") ? '<path d="M-14.28,-14 A20,20 0 1 0 14.28,-14 Z" fill="url(#rsteelL_'+uid+')" stroke="'+OL+'"/>' : '<circle r="20" fill="url(#rsteelL_'+uid+')" stroke="'+OL+'"/><circle r="14" fill="none" stroke="'+OL+'" stroke-width="0.6" opacity="0.5"/>';
      if (effectiveShank === "SDS+") {
        o += '<rect x="-5" y="-20" width="10" height="5.5" fill="'+DK+'"/><rect x="-5" y="14.5" width="10" height="5.5" fill="'+DK+'"/><rect x="-17" y="-3" width="6" height="6" rx="3" fill="'+DK+'"/><rect x="11" y="-3" width="6" height="6" rx="3" fill="'+DK+'"/>';
      }
      return o;
    }

    function tipFeat(i) {
      var o = '<circle r="20" fill="url(#rsteel_'+uid+')" stroke="'+OL+'"/>';
      if (i == 0) {
        o += '<circle cx="-10" cy="0" r="6" fill="'+DK+'"/><circle cx="10" cy="0" r="6" fill="'+DK+'"/><circle r="3" fill="#1C222A"/>';
      } else if (i == 1) {
        o += '<rect x="-20" y="-5" width="40" height="10" fill="url(#rcarb_'+uid+')" stroke="#161B22" stroke-width="0.6"/><circle cx="0" cy="-13" r="4" fill="'+DK+'"/><circle cx="0" cy="13" r="4" fill="'+DK+'"/>';
      } else if (i == 2) {
        o += '<circle r="12" fill="none" stroke="'+OL+'" stroke-width="0.7" opacity="0.6"/><circle r="8" fill="url(#rcarb_'+uid+')" stroke="'+OL+'"/><circle r="2" fill="#1C222A"/>';
      } else if (i == 3) {
        o += '<circle r="19" fill="none" stroke="#F1F5F9" stroke-width="3" stroke-dasharray="5 5.2"/><circle r="20" fill="none" stroke="'+OL+'" stroke-width="1.2" stroke-dasharray="5 5.2"/><circle r="12" fill="'+DK+'" stroke="'+OL+'"/><circle r="4" fill="url(#rsteel_'+uid+')" stroke="'+OL+'" stroke-width="0.8"/>';
      }
      return o;
    }

    var SEGS = [
      [{l:12,rt:1,rs:17,f:M_col},{l:90,rt:17,rs:17,f:M_col,k:'flute'},{l:70,rt:17,rs:17,f:L_col}],
      [{l:10,rt:2,rs:18,f:C_col},{l:18,rt:18,rs:18,f:C_col},{l:70,rt:17,rs:17,f:M_col,k:'wide'},{l:6,rt:18,rs:18,f:M_col},{l:62,rt:14,rs:14,f:L_col,k:'sds'}],
      [{l:4,rt:0.5,rs:5,f:M_col},{l:30,rt:5,rs:5,f:M_col,k:'thin'},{l:16,rt:5,rs:14,f:M_col},{l:100,rt:14,rs:14,f:L_col}],
      [{l:8,rt:20,rs:20,f:M_col,k:'teeth'},{l:110,rt:20,rs:20,f:M_col,k:'wide'},{l:55,rt:14,rs:14,f:L_col,k:'weldon'}]
    ];
    var KIND = { '#8E9BA8': isCarbideMat ? 'carb' : 'steel', '#B9C3CD': 'steelL', '#3D4651': 'carb' };

    var U = [0.866, -0.5], PP = [0.5, 0.866];
    function Pt(N, a, off) {
      return [N[0] + a * U[0] + off * PP[0], N[1] + a * U[1] + off * PP[1]];
    }
    function ps(q) {
      return q[0].toFixed(1) + ',' + q[1].toFixed(1);
    }
    function ln(q1, q2, w, c, cap, op) {
      return '<line x1="'+q1[0].toFixed(1)+'" y1="'+q1[1].toFixed(1)+'" x2="'+q2[0].toFixed(1)+'" y2="'+q2[1].toFixed(1)+'" stroke="'+c+'" stroke-width="'+w.toFixed(2)+'" stroke-linecap="'+(cap||'butt')+'"'+(op?' opacity="'+op+'"':'')+'/>';
    }

    function iso(i, nearTip, N, k) {
      var segs = SEGS[i].map(function (s) {
        return nearTip ? {l:s.l, rn:s.rt, rf:s.rs, f:s.f, k:s.k} : {l:s.l, rn:s.rs, rf:s.rt, f:s.f, k:s.k};
      });
      if (!nearTip) segs.reverse();
      var a = 0;
      segs.forEach(function (s) { s.a0 = a; a += s.l; s.a1 = a; });
      var total = a, o = '';
      for (var j = segs.length - 1; j >= 0; j--) {
        var s = segs[j], c0 = Pt(N, s.a0, 0), rr = Math.max(s.rn, s.rf), g = 'gi_' + uid + '_' + j + '_' + (nearTip?'t':'b'), p1 = Pt(N, (s.a0 + s.a1) / 2, -rr), p2 = Pt(N, (s.a0 + s.a1) / 2, rr);
        var kindKey = KIND[s.f] || 'steel';
        var st = STOPS[kindKey];
        var gd = '<linearGradient id="'+g+'" gradientUnits="userSpaceOnUse" x1="'+p1[0].toFixed(1)+'" y1="'+p1[1].toFixed(1)+'" x2="'+p2[0].toFixed(1)+'" y2="'+p2[1].toFixed(1)+'">';
        st.forEach(function(q){ gd += '<stop offset="'+q[0]+'%" stop-color="'+q[1]+'"/>'; });
        DYN += gd + '</linearGradient>';

        o += '<polygon points="'+ps(Pt(N,s.a0,s.rn))+' '+ps(Pt(N,s.a1,s.rf))+' '+ps(Pt(N,s.a1,-s.rf))+' '+ps(Pt(N,s.a0,-s.rn))+'" fill="url(#'+g+')" stroke="'+OL+'" stroke-width="1.1" stroke-linejoin="round"/>';
        var kk = s.k;
        if (kk == 'flute' || kk == 'wide' || kk == 'thin') {
          var sk = kk == 'thin' ? 9 : (kk == 'wide' ? 30 : 22), sp = kk == 'thin' ? 8 : (kk == 'wide' ? 34 : 16), w = (kk == 'thin' ? 2 : (kk == 'wide' ? 7 : 4.5)) * k;
          for (var x = s.a0 + 4; x + sk <= s.a1 - 2; x += sp) {
            var r = s.rn + (s.rf - s.rn) * ((x - s.a0) / s.l), r2 = s.rn + (s.rf - s.rn) * ((x + sk - s.a0) / s.l);
            o += ln(Pt(N, x, r * 0.92), Pt(N, x + sk, -r2 * 0.92), w, DK) + ln(Pt(N, x - 1.5, r * 0.92), Pt(N, x + sk - 1.5, -r2 * 0.92), 1, '#fff', 'butt', 0.6);
          }
        }
        if (kk == 'sds') {
          var se = nearTip ? s.a1 : s.a0, d = nearTip ? -1 : 1;
          o += ln(Pt(N, se + d * 4, -s.rn * 0.55), Pt(N, se + d * 34, -s.rn * 0.55), 4 * k, DK, 'round') + ln(Pt(N, se + d * 8, s.rn * 0.25), Pt(N, se + d * 34, s.rn * 0.25), 4 * k, DK, 'round');
        }
        if (kk == 'weldon') {
          var se2 = nearTip ? s.a1 : s.a0, d2 = nearTip ? -1 : 1;
          o += ln(Pt(N, se2 + d2 * 10, -s.rn * 0.45), Pt(N, se2 + d2 * 44, -s.rn * 0.45), 9 * k, OL) + ln(Pt(N, se2 + d2 * 10, -s.rn * 0.45), Pt(N, se2 + d2 * 44, -s.rn * 0.45), 7.5 * k, '#EEF2F6');
        }
        if (j == 0 && s.rn >= 3) {
          var sc = s.rn / 20;
          o += '<g transform="translate('+c0[0].toFixed(1)+','+c0[1].toFixed(1)+') rotate(60) scale('+sc.toFixed(3)+','+(sc*0.42).toFixed(3)+')">'+(nearTip ? tipFeat(i) : shankFeat(i))+'</g>';
        } else if (s.rn >= 3) {
          var rGradKey = (s.f === L_col ? 'rsteelL_' : (s.f === C_col ? 'rcarb_' : 'rsteel_')) + uid;
          o += '<ellipse cx="'+c0[0].toFixed(1)+'" cy="'+c0[1].toFixed(1)+'" rx="'+s.rn+'" ry="'+(s.rn*0.42).toFixed(1)+'" transform="rotate(60 '+c0[0].toFixed(1)+' '+c0[1].toFixed(1)+')" fill="url(#'+rGradKey+')" stroke="'+OL+'" stroke-width="1.1"/>';
        }
      }
      var far = Pt(N, total, 0);
      var nl = nearTip ? 'Tip (near)' : 'Shank (near)', fl = nearTip ? 'Shank (far)' : 'Tip (far)';
      o += '<text x="0" y="38" style="font-size:11px;fill:#64748B">'+nl+'</text>';
      o += '<text x="'+(far[0] + 18)+'" y="'+(far[1] + 4)+'" style="font-size:11px;fill:#64748B">'+fl+'</text>';
      return o;
    }

    const O = topShift;
    const totalHeight = Math.min(335, 318 + O);

    const svgContent =
      '<svg viewBox="0 0 380 ' + totalHeight + '" shape-rendering="geometricPrecision" role="img" aria-label="Drill bit drawing">' +
        defsSvg +
        '<defs>' + DYN + '</defs>' +
        '<rect x="0" y="0" width="380" height="' + totalHeight + '" fill="#FFFFFF" />' +
        topSvg +

        // Whole view (side view)
        '<g transform="translate(0, ' + (16 + O) + ')">' +
          th(20, 16, 'Whole view') +
          '<ellipse cx="186" cy="100" rx="150" ry="5" fill="#000" opacity="0.12"/>' +
          '<g class="drill-shape-animate" transform="translate(0, -16)">' +
            side(typeIdx) +
          '</g>' +
          brackets(typeIdx, 80) +
          '<line x1="' + shankEnd[typeIdx] + '" y1="108" x2="' + tipEnd[typeIdx] + '" y2="108" stroke="#10302A" stroke-width="1" />' +
          '<polygon points="' + shankEnd[typeIdx] + ',108 ' + (shankEnd[typeIdx]+5) + ',105 ' + (shankEnd[typeIdx]+5) + ',111" fill="#10302A" />' +
          '<polygon points="' + tipEnd[typeIdx] + ',108 ' + (tipEnd[typeIdx]-5) + ',105 ' + (tipEnd[typeIdx]-5) + ',111" fill="#10302A" />' +
          '<text x="' + ((shankEnd[typeIdx] + tipEnd[typeIdx]) / 2) + '" y="122" text-anchor="middle" style="font-size:11px;font-weight:700;fill:#10302A">' + esc(lenLabel) + '</text>' +
        '</g>' +

        // Row of 2: Bottom view & Top view
        '<g transform="translate(0, ' + (138 + O) + ')">' +
          th(20, 16, 'Bottom view') +
          th(210, 16, 'Top view') +
          '<g transform="translate(95, 48)">' +
            shankFeat(typeIdx) +
            '<text x="0" y="32" text-anchor="middle" style="font-size:11px;fill:#64748B">Shank end · ' + esc(actualShankName) + '</text>' +
          '</g>' +
          '<g transform="translate(285, 48)">' +
            tipFeat(typeIdx) +
            '<text x="0" y="32" text-anchor="middle" style="font-size:11px;fill:#64748B">Tip end</text>' +
            '<line x1="-28" y1="-20" x2="-28" y2="20" stroke="#10302A" stroke-width="1" />' +
            '<polygon points="-28,-20 -31,-15 -25,-15" fill="#10302A" />' +
            '<polygon points="-28,20 -31,15 -25,15" fill="#10302A" />' +
            '<text x="-34" y="4" text-anchor="end" style="font-size:11px;font-weight:700;fill:#10302A">' + esc(diaLabel) + '</text>' +
          '</g>' +
        '</g>' +

        // Row of 2: Isometric top view & Isometric bottom view
        '<g transform="translate(0, ' + (222 + O) + ')">' +
          th(20, 16, 'Isometric top view') +
          th(212, 16, 'Isometric bottom view') +
          '<g class="nz_' + uid + '" transform="translate(20, 70) scale(0.6)">' +
            iso(typeIdx, true, [0, 0], 0.6) +
          '</g>' +
          '<g class="nz_' + uid + '" transform="translate(212, 70) scale(0.6)">' +
            iso(typeIdx, false, [0, 0], 0.6) +
          '</g>' +
        '</g>' +

      '</svg>';

    return svgContent;
  },

  /* Draw the Drill bit screen */
  renderScreen: function (container, goBack) {
    const mod = this;

    function makeOptionsHtml(items, placeholderText) {
      const opts = ['<option value="">' + placeholderText + '</option>'];
      items.forEach(function (item) {
        opts.push('<option value="' + item + '">' + item + '</option>');
      });
      return opts.join("");
    }

    container.innerHTML =
      '<div class="item-header card-stagger" style="--card-index: 0;">' +
        '<button type="button" class="back-btn" id="drillbit-back-btn" aria-label="Back to Rules">' +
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
            '<button type="button" class="btn-secondary" id="drillbit-rebuild-btn">Rebuild</button>' +
            '<button type="button" class="btn-primary" id="drillbit-copy-btn">Copy</button>' +
          '</div>' +
        '</div>' +

        '<textarea id="drillbit-name-box" class="name-textarea" rows="2" aria-label="SAP Short Text" autocapitalize="characters" spellcheck="false" placeholder="PICK FIELDS BELOW TO BUILD NAME..."></textarea>' +

        '<div class="name-meta-row">' +
          '<span id="drillbit-char-counter" class="char-counter">0 / 40</span>' +
          '<p id="drillbit-missing-note" class="missing-note"></p>' +
        '</div>' +
        '<div id="drillbit-full-preview" class="missing-note" style="margin-top: 6px; color: var(--text-muted); display: none;"></div>' +
      '</section>' +

      '<section class="card name-card card-stagger" style="--card-index: 2;">' +
        '<div class="name-card-top">' +
          '<h2 class="name-card-title">Long text</h2>' +
          '<div class="name-actions">' +
            '<button type="button" class="btn-secondary" id="drillbit-long-rebuild-btn">Rebuild</button>' +
            '<button type="button" class="btn-primary" id="drillbit-long-copy-btn">Copy</button>' +
          '</div>' +
        '</div>' +

        '<textarea id="drillbit-long-box" class="name-textarea long-textarea" rows="3" aria-label="Long text" placeholder="Pick fields below to build long text..."></textarea>' +
      '</section>' +

      '<section class="card name-card card-stagger" style="--card-index: 3;">' +
        '<div class="name-card-top">' +
          '<h2 class="name-card-title">Drawing</h2>' +
        '</div>' +
        '<div id="drillbit-drawing-frame" class="drawing-frame"></div>' +
      '</section>' +

      '<section class="card add-export-card card-stagger" style="--card-index: 4;">' +
        '<button type="button" class="btn-primary add-export-btn" id="drillbit-add-export-btn">Add to export list</button>' +
        '<p id="drillbit-export-feedback" class="add-export-feedback is-hidden" role="status" aria-live="polite"></p>' +
      '</section>' +

      '<section class="card card-stagger" style="--card-index: 5;">' +
        '<div class="fields-grid">' +
          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="drillbit-material">Material</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<select id="drillbit-material" class="field-control">' +
              makeOptionsHtml(mod.lists.material, "Select material") +
            '</select>' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="drillbit-type">Type</label>' +
              '<span class="field-tag is-required">Required</span>' +
            '</div>' +
            '<select id="drillbit-type" class="field-control">' +
              makeOptionsHtml(mod.lists.type, "Select type") +
            '</select>' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="drillbit-diameter">Diameter in mm</label>' +
              '<span class="field-tag is-required">Required</span>' +
            '</div>' +
            '<select id="drillbit-diameter" class="field-control">' +
              makeOptionsHtml(mod.lists.diameter, "Select diameter") +
            '</select>' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="drillbit-length">Length in mm</label>' +
              '<span class="field-tag is-required">Required</span>' +
            '</div>' +
            '<select id="drillbit-length" class="field-control">' +
              makeOptionsHtml(mod.lists.length, "Select length") +
            '</select>' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="drillbit-shank">Shank</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<select id="drillbit-shank" class="field-control">' +
              makeOptionsHtml(mod.lists.shank, "Select shank") +
            '</select>' +
          '</div>' +
        '</div>' +
      '</section>';

    const backBtn = document.getElementById("drillbit-back-btn");
    const nameBox = document.getElementById("drillbit-name-box");
    const charCounter = document.getElementById("drillbit-char-counter");
    const missingNote = document.getElementById("drillbit-missing-note");
    const fullPreview = document.getElementById("drillbit-full-preview");
    const longBox = document.getElementById("drillbit-long-box");
    const longRebuildBtn = document.getElementById("drillbit-long-rebuild-btn");
    const longCopyBtn = document.getElementById("drillbit-long-copy-btn");
    const drawingFrame = document.getElementById("drillbit-drawing-frame");
    const rebuildBtn = document.getElementById("drillbit-rebuild-btn");
    const copyBtn = document.getElementById("drillbit-copy-btn");
    const addExportBtn = document.getElementById("drillbit-add-export-btn");
    const exportFeedback = document.getElementById("drillbit-export-feedback");

    const inputs = {
      material: document.getElementById("drillbit-material"),
      type: document.getElementById("drillbit-type"),
      diameter: document.getElementById("drillbit-diameter"),
      length: document.getElementById("drillbit-length"),
      shank: document.getElementById("drillbit-shank")
    };

    function readFieldValues() {
      return {
        material: inputs.material.value,
        type: inputs.type.value,
        diameter: inputs.diameter.value,
        length: inputs.length.value,
        shank: inputs.shank.value
      };
    }

    function clearExportFeedback() {
      if (exportFeedback) {
        exportFeedback.textContent = "";
        exportFeedback.className = "add-export-feedback is-hidden";
      }
    }

    function updateDrawing(builtText) {
      if (drawingFrame) {
        drawingFrame.innerHTML = mod.buildDrawingSvg(readFieldValues(), builtText);
      }
    }

    function updateStatusDisplay(builtText) {
      const len = builtText.length;
      const isOver = len > 40;
      const isNear = len >= 36 && !isOver;

      nameBox.classList.toggle("is-over", isOver);
      charCounter.classList.toggle("is-near", isNear);
      charCounter.classList.toggle("is-over", isOver);
      charCounter.textContent = isOver ? ("Too long: " + len + " / 40") : (len + " / 40");

      if (isOver) {
        nameBox.value = "OVER 40 - DECIDE";
        fullPreview.textContent = "Full text (" + len + " chars): " + builtText;
        fullPreview.style.display = "block";
      } else {
        nameBox.value = builtText;
        fullPreview.textContent = "";
        fullPreview.style.display = "none";
      }

      const missing = mod.getMissingRequired(readFieldValues());
      if (missing.length > 0) {
        missingNote.textContent = "Missing required: " + missing.join(", ");
        missingNote.classList.remove("is-hidden");
      } else {
        missingNote.textContent = "";
        missingNote.classList.add("is-hidden");
      }

      updateDrawing(builtText);
    }

    function rebuildShortFromFields() {
      const built = mod.buildShortText(readFieldValues());
      updateStatusDisplay(built);
      clearExportFeedback();
    }

    function rebuildLongFromFields() {
      if (longBox) {
        longBox.value = mod.buildLongText(readFieldValues());
      }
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
    });

    rebuildBtn.addEventListener("click", rebuildShortFromFields);

    copyBtn.addEventListener("click", function () {
      copyTextarea(nameBox, copyBtn);
    });

    if (longRebuildBtn) {
      longRebuildBtn.addEventListener("click", rebuildLongFromFields);
    }

    if (longCopyBtn) {
      longCopyBtn.addEventListener("click", function () {
        copyTextarea(longBox, longCopyBtn);
      });
    }

    if (addExportBtn) {
      addExportBtn.addEventListener("click", function () {
        const built = mod.buildShortText(readFieldValues());
        const shortName = (built.length > 40) ? "OVER 40 - DECIDE" : built;
        const longText = longBox ? longBox.value : "";
        const missing = mod.getMissingRequired(readFieldValues());
        const reasons = [];

        if (missing.length > 0) {
          reasons.push("Missing required: " + missing.join(", "));
        }
        if (!shortName || shortName === "? ? DRILL BIT ?X?") {
          reasons.push("Short name is empty or incomplete");
        }

        if (reasons.length > 0) {
          if (exportFeedback) {
            exportFeedback.textContent = "Cannot add: " + reasons.join(". ") + ".";
            exportFeedback.className = "add-export-feedback is-error";
          }
          return;
        }

        const newCount = QSExport.add({
          moduleId: mod.id,
          moduleName: mod.name,
          shortName: shortName,
          longText: longText,
          fields: readFieldValues(),
          sapDefaults: {
            materialType: mod.exportDefaults.materialType,
            baseUnit: mod.exportDefaults.baseUnit,
            materialGroup: mod.exportDefaults.materialGroup
          }
        });

        if (exportFeedback) {
          exportFeedback.textContent = "Added. " + newCount + (newCount === 1 ? " item" : " items") + " in the list";
          exportFeedback.className = "add-export-feedback is-success";
        }
      });
    }

    if (backBtn) {
      backBtn.addEventListener("click", goBack);
    }

    rebuildAllFromFields();
  }
});
