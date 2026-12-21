/* ===== 3D ENGINE (draws a 3D model as small coloured surfaces in SVG) ===== */
var D3={};
(function(){
var PI=Math.PI,BIN=1.4;
function nrm(v){var l=Math.sqrt(v[0]*v[0]+v[1]*v[1]+v[2]*v[2])||1;return [v[0]/l,v[1]/l,v[2]/l];}
function crs(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
function sub(a,b){return [a[0]-b[0],a[1]-b[1],a[2]-b[2]];}
function sstep(a,b,x){var t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);}
var A=nrm([0.80,-0.30,0.52]);
var EX=nrm(crs(A,[0,1,0])),EY=crs(A,EX);
var LV=nrm([-0.55,-0.65,-0.55]),FV=nrm([0.6,0.55,-0.45]);
var PAL={
 steel:[[0,[38,46,56]],[0.38,[112,124,138]],[0.72,[198,208,219]],[1,[246,249,252]]],
 steelL:[[0,[52,60,70]],[0.38,[132,144,158]],[0.72,[214,222,231]],[1,[255,255,255]]],
 carb:[[0,[16,20,26]],[0.4,[58,68,80]],[0.8,[126,139,153]],[1,[205,214,224]]],
 gold:[[0,[104,76,18]],[0.6,[200,160,60]],[1,[250,222,130]]]
};
function col(p,b){var st=PAL[p],i=0;while(i<st.length-2&&b>st[i+1][0])i++;var a=st[i],c=st[i+1],t=Math.max(0,Math.min(1,(b-a[0])/(c[0]-a[0])));
 var r=Math.round(a[1][0]+(c[1][0]-a[1][0])*t),g=Math.round(a[1][1]+(c[1][1]-a[1][1])*t),bl=Math.round(a[1][2]+(c[1][2]-a[1][2])*t);
 return '#'+((1<<24)+(r<<16)+(g<<8)+bl).toString(16).slice(1);}
// surface grid. fn(theta,u)->[x,y,z] model coords. us: array of u values. sign: +1 keep (theta x u) orientation, -1 flip
function grid(Q,nT,us,fn,pal,sign,dim){
 var P=[];for(var i=0;i<=nT;i++){P.push([]);for(var j=0;j<us.length;j++)P[i].push(fn(2*PI*i/nT,us[j]));}
 for(var i=0;i<nT;i++)for(var j=0;j<us.length-1;j++){
  var p00=P[i][j],p10=P[i+1][j],p11=P[i+1][j+1],p01=P[i][j+1];
  var n=crs(sub(p11,p00),sub(p01,p10));
  Q.push({p:[p00,p10,p11,p01],n:[n[0]*sign,n[1]*sign,n[2]*sign],pal:pal,dim:dim||1});}
}
D3.sstep=sstep;D3.grid=grid;D3.PI=PI;
// render quads from a given end. L = model length. nearTip: tip (z=0) near the viewer, else shank end (z=L)
D3.render=function(Q,L,nearTip,N,k,Dc){
 Dc=Dc||210;
 function T(p){var z=nearTip?p[2]:L-p[2];return [p[0]*EX[0]+p[1]*EY[0]+z*A[0],p[0]*EX[1]+p[1]*EY[1]+z*A[1],p[0]*EX[2]+p[1]*EY[2]+z*A[2]];}
 function TV(n){var z=nearTip?n[2]:-n[2];return [n[0]*EX[0]+n[1]*EY[0]+z*A[0],n[0]*EX[1]+n[1]*EY[1]+z*A[1],n[0]*EX[2]+n[1]*EY[2]+z*A[2]];}
 var bb=[1e9,1e9,-1e9,-1e9],used={},out=[],minx=1e9,maxx=-1e9,miny=1e9,maxy=-1e9;
 for(var q=0;q<Q.length;q++){
  var Qd=Q[q],pc=Qd.p.map(T),c=[0,0,0];pc.forEach(function(v){c[0]+=v[0]/4;c[1]+=v[1]/4;c[2]+=v[2]/4;});
  var n=nrm(TV(Qd.n)),tc=nrm([-c[0],-c[1],-Dc-c[2]]),cv=dot(n,tc);
  if(cv<=0.02)continue;
  var diff=Math.max(0,dot(n,LV)),H=nrm([LV[0]+tc[0],LV[1]+tc[1],LV[2]+tc[2]]),spec=Math.pow(Math.max(0,dot(n,H)),26);
  var hemi=0.5-0.5*n[1];var fill=Math.max(0,dot(n,FV));var spec2=Math.pow(Math.max(0,dot(n,H)),90);var b=Math.min(1,(0.1+0.5*diff+0.2*hemi+0.14*fill+0.38*spec+0.5*spec2+0.04*(1-cv))*Qd.dim);
  var sp=pc.map(function(v){var s=Dc/(Dc+v[2]);var x=N[0]+k*v[0]*s,y=N[1]+k*v[1]*s;minx=Math.min(minx,x);maxx=Math.max(maxx,x);miny=Math.min(miny,y);maxy=Math.max(maxy,y);return [Math.round(x*10),Math.round(y*10)];});
  var d='M'+sp[0][0]+' '+sp[0][1]+'l'+(sp[1][0]-sp[0][0])+' '+(sp[1][1]-sp[0][1])+' '+(sp[2][0]-sp[1][0])+' '+(sp[2][1]-sp[1][1])+' '+(sp[3][0]-sp[2][0])+' '+(sp[3][1]-sp[2][1])+'z';
  var f=col(Qd.pal,b),edge=cv<0.2;
  var lv=Math.round(Math.max(0,Math.min(1,b))*23),cn='dq'+Qd.pal.charAt(0)+(Qd.pal=='steelL'?'L':'')+lv;used[cn]=[Qd.pal,lv/23];
  out.push({z:c[2],c:cn+(edge?' dqE':''),d:d});}
 out.forEach(function(o){o.bin=Math.round(o.z/BIN);});out.sort(function(a,b){return b.bin-a.bin||(a.c<b.c?-1:a.c>b.c?1:0);});
 var mg=[];out.forEach(function(o){var l=mg[mg.length-1];if(l&&l.c===o.c)l.d+=o.d;else mg.push({c:o.c,d:o.d});});
 var css='';for(var cn in used){var hx=col(used[cn][0],used[cn][1]);css+='.'+cn+'{fill:'+hx+';stroke:'+hx+'}';}css+='.dqE{stroke:#4B5563}';
 return {svg:'<style>'+css+'</style><g transform="scale(.1)" stroke-width="4" stroke-linejoin="round">'+mg.map(function(o){return '<path class="'+o.c+'" d="'+o.d+'"/>';}).join('')+'</g>',bbox:[minx,miny,maxx,maxy],n:out.length,bbox:[minx,miny,maxx,maxy]};
};
D3.nrm=nrm;
})();

/* ===== 3D MODELS of the four drill bit types (type 0 METAL, 1 CONCRETE, 2 COUNTER CENTER, 3 ANNULAR CUTTER) ===== */
var PI=Math.PI,sstep=D3.sstep,grid=D3.grid;
function rng(a,b,st){var o=[];for(var v=a;v<b-1e-6;v+=st)o.push(v);o.push(b);return o;}
function surf(Q,nT,zs,rf,pal,roll,sign,bf){var n0=Q.length;grid(Q,nT,zs,function(t,z){var r=rf(t,z);return [r*Math.cos(t+roll),r*Math.sin(t+roll),z];},pal,sign||1);if(bf)for(var i=n0;i<Q.length;i++){var q=Q[i],cx=0,cy=0,cz=0;q.p.forEach(function(v){cx+=v[0]/4;cy+=v[1]/4;cz+=v[2]/4;});var r=Math.sqrt(cx*cx+cy*cy),nom=bf(cz)||1;q.dim=0.5+0.5*Math.min(1,r/nom);}}
function disk(Q,nT,z,r0,r1,pal,sign,roll){grid(Q,nT,[0,0.5,1],function(t,u){var r=r0+(r1-r0)*u;return [r*Math.cos(t),r*Math.sin(t),z];},pal,sign,0.9);}
function ringZ(Q,nT,z,r0,r1,pal,sign){grid(Q,nT,[0,1],function(t,u){var r=r0+(r1-r0)*u;return [r*Math.cos(t+0.5),r*Math.sin(t+0.5),z];},pal,sign,0.85);}
function build(type,det){det=det||1;   /* det=1 is the LIGHT level the user chose. Do not raise it. */
 var Q=[],nT=Math.round(30*det),L;
 if(type==0){ // METAL twist drill
  L=172;var TW=2*PI/52;
  var base=function(z){return z<10.2?17*z/10.2:(z>168?17-1.8*(z-168)/4:17);};
  var rf=function(t,z){var ph=t-TW*z,s=Math.cos(2*ph),f=Math.pow(Math.max(0,(s-0.2)/0.8),0.9),fade=1-sstep(90,104,z);return base(z)*(1-0.5*f*fade);};
  surf(Q,nT,[0,1.5,3,4.5,6,7.5,9,10.2].concat(rng(12,104,2.4/det)),rf,'steel',0.5,1,base);
  surf(Q,nT,[104,130,160,166,168,170,172],rf,'steelL',0.5);
  disk(Q,nT,172,0,15.2,'steelL',-1);
 }
 if(type==1){ // CONCRETE SDS+
  L=168;var TW=2*PI/90;
  surf(Q,nT,[0,2.5,5,7.5,10,19,28],function(t,z){return z<10?1+17*z/10:18;},'carb',0.5);
  surf(Q,nT,[28,29.2],function(){return 18.3;},'gold',0.5);
  surf(Q,nT,rng(29.2,99,2.4/det),function(t,z){var ph=t-TW*z,s=Math.cos(2*ph),f=Math.pow(Math.max(0,(s+0.1)/1.1),0.8),fd=sstep(29,36,z)*(1-sstep(90,99,z));return 17*(1-0.44*f*fd);},'steel',0.5,1,function(){return 17;});
  surf(Q,nT,[99,105],function(){return 18;},'steel',0.5);
  ringZ(Q,nT,99,16.8,18,'steel',1);ringZ(Q,nT,105,13.8,18,'steel',-1);ringZ(Q,nT,29.2,16.8,18.3,'carb',-1);
  var slot=function(t,z){var d=0;
   var dp=function(t0,w,dep,z0,z1,rz){var dt=Math.abs(Math.atan2(Math.sin(t-t0),Math.cos(t-t0)));var g=Math.pow(Math.max(0,1-dt/w),0.5);var zz=sstep(z0,z0+rz,z)*(1-sstep(z1-rz,z1,z));return dep*g*zz;};
   d+=dp(PI/2,0.26,2.6,134,170,3)+dp(3*PI/2,0.26,2.6,134,170,3);
   d+=dp(0,0.2,2.2,118,146,3.5)+dp(PI,0.2,2.2,118,146,3.5);
   return 14-d-(z>164?1.6*(z-164)/4:0);};
  surf(Q,nT*1,rng(105,168,2/det),slot,'steelL',0.5);
  disk(Q,nT,168,0,12.4,'steelL',-1);
 }
 if(type==2){ // COUNTER CENTER
  L=150;var TW=2*PI/16;
  var base=function(z){return z<3?5*z/3:(z<34?5:(z<49.6?5+9*(z-34)/15.6:14));};
  var rf=function(t,z){var ph=t-TW*z,s=Math.cos(2*ph),f=Math.pow(Math.max(0,(s-0.1)/0.9),0.9),fd=z<34?1:(1-sstep(34,49,z))*0.6;if(z>=49.6)fd=0;return base(z)*(1-0.42*f*fd)-(z>146?1.6*(z-146)/4:0);};
  surf(Q,nT,[0,1.5,3].concat(rng(4.6,34,1.6/det)).concat(rng(36.6,49.6,2.6/det)),rf,'steel',0.4,1,base);
  surf(Q,nT,[49.6,70,100,130,146,148,150],rf,'steelL',0.4);
  disk(Q,nT,150,0,12.4,'steelL',-1);
 }
 if(type==3){ // ANNULAR CUTTER
  L=174;nT=Math.round(30*det);var TW=2*PI/130;
  var zend=function(t){var m=Math.floor(t*6/(2*PI)),f=t*6/(2*PI)-m;return 4.6*f*(m%2?0.72:1);};
  var rf=function(t,z){var ph=t-TW*z,s=Math.cos(3*ph),f=Math.pow(Math.max(0,s),0.8),fd=1-sstep(98,110,z);return 20-3.4*f*fd;};
  var us=rng(0,1,1/(34*det));
  grid(Q,nT,us,function(t,u){var z=zend(t)+u*(110-zend(t));var r=rf(t,z);var rr=Math.sqrt(r*r);return [r*Math.cos(t+0.3),r*Math.sin(t+0.3),z];},'steel',1);
  Q.slice(Q.length-nT*(us.length-1)).forEach(function(q){var cx=0,cy=0;q.p.forEach(function(v){cx+=v[0]/4;cy+=v[1]/4;});q.dim=0.5+0.5*Math.min(1,Math.sqrt(cx*cx+cy*cy)/20);});
  // end ring (teeth face)
  grid(Q,nT,[0,0.5,1],function(t,u){var r=15+5*u;var z=zend(t);return [r*Math.cos(t+0.3),r*Math.sin(t+0.3),z];},'steel',1);
  // inner wall (hollow)
  grid(Q,nT,rng(0,1,1/6),function(t,u){var z=zend(t)+u*(36-zend(t));return [15*Math.cos(t+0.3),15*Math.sin(t+0.3),z];},'steel',-1);
  Q.slice(Q.length-nT*6).forEach(function(q){q.dim=0.5;});
  grid(Q,nT,[0,0.5,1],function(t,u){var r=15*u;return [r*Math.cos(t+0.3),r*Math.sin(t+0.3),36];},'steel',1);
  Q.slice(Q.length-nT*2).forEach(function(q){q.dim=0.35;});
  // shoulder + weldon shank
  var sh=function(t,z){var r=z<114?20-6*(z-110)/4:14;
   if(z>=124&&z<=162){var dt=Math.atan2(Math.sin(t-1.2),Math.cos(t-1.2));var lim=Math.acos(11.2/14);if(Math.abs(dt)<lim){var rz=sstep(124,128,z)*(1-sstep(158,162,z));var rr=11.2/Math.cos(dt);r=Math.min(r,14-(14-Math.min(14,rr))*rz);}}
   return r-(z>170?1.6*(z-170)/4:0);};
  surf(Q,nT,[110,114].concat(rng(116,170,2/det)).concat([172,174]),sh,'steelL',0.3);
  disk(Q,nT,174,0,12.4,'steelL',-1);
 }
 return {Q:Q,L:L};
}

/* ===== USE: build once per type and keep it; draw both views from it ===== */
var QS_DRILL3D_CACHE={};
function qsDrill3D(typeIdx,nearTip,N,k){
  var key=typeIdx;if(!QS_DRILL3D_CACHE[key]){QS_DRILL3D_CACHE[key]=build(typeIdx,1);qsDrill3D.buildCount=(qsDrill3D.buildCount||0)+1;}
  var m=QS_DRILL3D_CACHE[key];return D3.render(m.Q,m.L,nearTip,N,k);   // returns {svg, bbox:[minx,miny,maxx,maxy], n}
}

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

    const material = upper(values && values.material);
    const type = upper(values && values.type);
    const diameter = clean(values && values.diameter);
    const length = clean(values && values.length);
    const shank = upper(values && values.shank);

    const dNum = diameter ? Number(diameter) : NaN;
    const hasDia = !isNaN(dNum) && isFinite(dNum) && dNum > 0;
    const lNum = length ? Number(length) : NaN;
    const hasLen = !isNaN(lNum) && isFinite(lNum) && lNum > 0;

    mod._svgUid = (mod._svgUid || 0) + 1;
    const uid = "db" + mod._svgUid;
    function gid(name) {
      return uid + "_" + name;
    }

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

    const shankEnd = [100, 112, 138, 88];
    const tipEnd = [332, 347, 209, 307];
    const shadowCy = [74, 77, 77, 79];

    const clamp = function (v, lo, hi) {
      return Math.max(lo, Math.min(hi, v));
    };
    const ft = hasDia ? clamp(0.85 + dNum / 80, 0.85, 1.25) : 1;
    const span = tipEnd[typeIdx] - shankEnd[typeIdx];
    const fmax = Math.min(1.25, (360 - shankEnd[typeIdx]) / span);
    const fl = hasLen ? clamp(0.8 + lNum / 500, 0.8, fmax) : 1;
    const newTipEnd = shankEnd[typeIdx] + span * fl;

    const OL = "#4B5563", DK = "#3B4551";
    const STOPS = {
      steel: [[0, "#8E9AA8"], [22, "#F1F5F9"], [58, "#B4BFCB"], [100, "#5F6B79"]],
      steelL: [[0, "#A9B4C0"], [22, "#FFFFFF"], [55, "#D5DCE3"], [100, "#7D8896"]],
      carb: [[0, "#39424D"], [22, "#8794A2"], [55, "#4A5563"], [100, "#161B22"]]
    };

    function G(id, st, h) {
      var o = '<linearGradient id="' + gid(id) + '" x1="0%" y1="0%" x2="' + (h ? 100 : 0) + '%" y2="' + (h ? 0 : 100) + '%">';
      st.forEach(function (s) {
        o += '<stop offset="' + s[0] + '%" stop-color="' + s[1] + '"' + (s[2] != null ? ' stop-opacity="' + s[2] + '"' : "") + "/>";
      });
      return o + "</linearGradient>";
    }

    function R(id, st, cx, cy) {
      var o = '<radialGradient id="' + gid(id) + '" cx="' + (cx || 35) + '%" cy="' + (cy || 30) + '%" r="80%">';
      st.forEach(function (s) {
        o += '<stop offset="' + s[0] + '%" stop-color="' + s[1] + '"/>';
      });
      return o + "</radialGradient>";
    }

    var BASE = "<defs>" +
      G("steel", STOPS.steel) +
      G("steelL", STOPS.steelL) +
      G("carb", STOPS.carb) +
      G("groove", [[0, "#252E38"], [40, "#55616F"], [100, "#A3AEBA"]]) +
      G("shade", [[0, "#000000", 0.3], [20, "#FFFFFF", 0.5], [48, "#FFFFFF", 0], [88, "#000000", 0.45], [100, "#FFFFFF", 0.25]]) +
      G("flat", [[0, "#8A96A4"], [28, "#F8FAFC"], [100, "#AEB9C5"]]) +
      G("aoL", [[0, "#000000", 0.38], [100, "#000000", 0]], 1) +
      G("aoR", [[0, "#000000", 0], [100, "#000000", 0.38]], 1) +
      G("gold", [[0, "#8A6A1F"], [40, "#F2D27A"], [100, "#9A7421"]]) +
      R("rsteel", [[0, "#F8FAFC"], [55, "#B4BFCB"], [100, "#6B7785"]]) +
      R("rsteelL", [[0, "#FFFFFF"], [55, "#D5DCE3"], [100, "#8793A0"]]) +
      R("rcarb", [[0, "#8794A2"], [55, "#4A5563"], [100, "#1C222A"]]) +
      R("cavity", [[0, "#0B0F14"], [60, "#252E38"], [100, "#4B5563"]], 60, 70) +
    "</defs>";

    function t(x, y, s, a, sz) {
      return '<text x="' + x + '" y="' + y + '" text-anchor="' + (a || "start") + '" style="font-size:' + (sz || 11) + 'px;fill:#64748B">' + esc(s) + "</text>";
    }

    function th(x, y, s, a, sz) {
      return '<text x="' + x + '" y="' + y + '" text-anchor="' + (a || "start") + '" style="font-size:' + (sz || 12) + 'px;font-weight:700;fill:#10302A">' + esc(s) + "</text>";
    }

    function eng(x, y, s, sz, maxW) {
      if (!s) return "";
      var isLong = s.length > 8;
      var fsz = isLong ? 6 : sz;
      var ls = isLong ? 0.35 : 0.7;
      var estW = s.length * (fsz * 0.72 + ls);
      var fitAttr = (maxW && estW > maxW) ? (' textLength="' + maxW + '" lengthAdjust="spacingAndGlyphs"') : "";
      var st = "font-size:" + fsz + "px;font-weight:700;letter-spacing:" + ls + "px;";
      return (
        '<text x="' + (x + 0.5) + '" y="' + (y + 0.7) + '"' + fitAttr + ' style="' + st + 'fill:#fff;opacity:.8">' + esc(s) + "</text>" +
        '<text x="' + x + '" y="' + y + '"' + fitAttr + ' style="' + st + 'fill:#3B4551;opacity:.9">' + esc(s) + "</text>"
      );
    }

    function cyl(x, y, w, h, g, rx) {
      return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (rx || 0) + '" fill="url(#' + gid(g) + ')" stroke="' + OL + '" stroke-width="1.3"/>';
    }

    function shade(x, y, w, h) {
      return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="url(#' + gid("shade") + ')"/>';
    }

    function hl(x1, x2, y, o) {
      return '<line x1="' + x1 + '" y1="' + y + '" x2="' + x2 + '" y2="' + y + '" stroke="#fff" stroke-width="1.3" stroke-linecap="round" opacity="' + (o || 0.7) + '"/>';
    }

    function grind(x1, x2, y0, y1, n) {
      var o = "";
      for (var k = 1; k < n; k++) {
        var y = y0 + (y1 - y0) * k / n;
        o += '<line x1="' + x1 + '" y1="' + y.toFixed(1) + '" x2="' + x2 + '" y2="' + y.toFixed(1) + '" stroke="' + (k % 2 ? "#fff" : "#1E2733") + '" stroke-width="0.45" opacity="' + (k % 2 ? 0.22 : 0.12) + '"/>';
      }
      return o;
    }

    function ao(x, y, w, h, left) {
      return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="url(#' + gid(left ? "aoL" : "aoR") + ')"/>';
    }

    function ring(x, y0, y1) {
      return '<line x1="' + x + '" y1="' + y0 + '" x2="' + x + '" y2="' + y1 + '" stroke="' + OL + '" stroke-width="1" opacity="0.7"/><line x1="' + (x + 1.4) + '" y1="' + y0 + '" x2="' + (x + 1.4) + '" y2="' + y1 + '" stroke="#fff" stroke-width="0.8" opacity="0.65"/>';
    }

    function chamf(x, y0, y1) {
      return '<line x1="' + x + '" y1="' + (y0 + 1.5) + '" x2="' + x + '" y2="' + (y1 - 1.5) + '" stroke="' + OL + '" stroke-width="0.9" opacity="0.65"/><line x1="' + (x + 1.3) + '" y1="' + (y0 + 1.5) + '" x2="' + (x + 1.3) + '" y2="' + (y1 - 1.5) + '" stroke="#fff" stroke-width="0.8" opacity="0.7"/>';
    }

    function slot(x, y, w, h, r) {
      return (
        '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="url(#' + gid("groove") + ')" stroke="' + OL + '" stroke-width="1"/>' +
        '<rect x="' + (x + 1) + '" y="' + (y + 0.8) + '" width="' + (w - 2) + '" height="1.4" rx="0.7" fill="#000" opacity="0.35"/>' +
        '<line x1="' + (x + r) + '" y1="' + (y + h + 0.8) + '" x2="' + (x + w - r) + '" y2="' + (y + h + 0.8) + '" stroke="#fff" stroke-width="0.9" opacity="0.75"/>'
      );
    }

    function flute(x, w, sk, y0, y1) {
      var d = "M" + x + "," + y1 + " C" + (x + sk * 0.35) + "," + y1 + " " + (x + sk * 0.65) + "," + y0 + " " + (x + sk) + "," + y0 + " L" + (x + sk + w) + "," + y0 + " C" + (x + sk * 0.65 + w) + "," + y0 + " " + (x + sk * 0.35 + w) + "," + y1 + " " + (x + w) + "," + y1 + " Z";
      var lead = "M" + x + "," + y1 + " C" + (x + sk * 0.35) + "," + y1 + " " + (x + sk * 0.65) + "," + y0 + " " + (x + sk) + "," + y0;
      var trail = "M" + (x + w) + "," + y1 + " C" + (x + sk * 0.35 + w) + "," + y1 + " " + (x + sk * 0.65 + w) + "," + y0 + " " + (x + sk + w) + "," + y0;
      var inner = "M" + (x + w * 0.62) + "," + y1 + " C" + (x + sk * 0.35 + w * 0.62) + "," + y1 + " " + (x + sk * 0.65 + w * 0.62) + "," + y0 + " " + (x + sk + w * 0.62) + "," + y0;
      return (
        '<path d="' + d + '" fill="url(#' + gid("groove") + ')"/>' +
        '<path d="' + lead + '" fill="none" stroke="#fff" stroke-width="1.3" opacity="0.85"/>' +
        '<path d="' + trail + '" fill="none" stroke="#1B232C" stroke-width="1" opacity="0.85"/>' +
        '<path d="' + inner + '" fill="none" stroke="#DCE4EC" stroke-width="0.8" opacity="0.4"/>'
      );
    }

    function flutes(x0, x1, y0, y1, step, w, sk, back) {
      var o = "";
      for (var x = x0; x < x1; x += step) {
        if (back) {
          var bx = x + step / 2;
          o += '<path d="M' + bx + "," + y1 + " C" + (bx + sk * 0.35) + "," + y1 + " " + (bx + sk * 0.65) + "," + y0 + " " + (bx + sk) + "," + y0 + '" fill="none" stroke="#3B4551" stroke-width="' + (w * 0.35) + '" opacity="0.28"/>';
        }
        o += flute(x, w, sk, y0, y1);
      }
      return o;
    }

    const diaText = hasDia ? ("Ø" + diameter) : "";
    const shankEng = [material, diaText].filter(Boolean).join(" ");

    /* side(i): i = 0 METAL, 1 CONCRETE, 2 COUNTER CENTER, 3 ANNULAR CUTTER. Centre line y=70. */
    function side(i) {
      var shankSvg = "";
      var cutSvg = '<clipPath id="' + gid("cl") + '">';
      if (i == 0) cutSvg += '<rect x="100" y="53" width="220" height="34"/>';
      if (i == 1) cutSvg += '<rect x="112" y="53" width="188" height="34"/>';
      if (i == 2) cutSvg += '<rect x="161" y="62" width="40" height="16"/>';
      if (i == 3) cutSvg += '<rect x="88" y="48" width="204" height="44"/>';
      cutSvg += "</clipPath>";

      if (i == 0) {
        var engX0 = shankEng.length > 8 ? 28 : 36;
        shankSvg += cyl(20, 53, 76, 34, "steelL", 4) + grind(22, 94, 53, 87, 9) + shade(20, 53, 76, 34) + hl(28, 92, 60) + chamf(25, 53, 87) + ring(86, 55, 85) + eng(engX0, 74, shankEng, 7.5, 56);
        shankSvg += '<polygon points="96,53 100,55 100,85 96,87" fill="url(#' + gid("steel") + ')" stroke="' + OL + '" stroke-width="1.1"/>' + ao(96, 53, 4, 34, 0);
        cutSvg += cyl(100, 53, 220, 34, "steel", 0) + grind(100, 320, 53, 87, 10) + '<g clip-path="url(#' + gid("cl") + ')">' + flutes(80, 330, 53, 87, 26, 11, 24, 1) + "</g>" + ao(100, 53, 12, 34, 1) + shade(100, 53, 220, 34) + hl(104, 316, 59);
        cutSvg += '<polygon points="320,53 332,70 320,87" fill="url(#' + gid("steel") + ')" stroke="' + OL + '" stroke-width="1.3" stroke-linejoin="round"/><polygon points="320,53 332,70 322,62" fill="#000" opacity="0.2"/><polygon points="320,87 332,70 322,78" fill="#fff" opacity="0.28"/><line x1="332" y1="70" x2="322" y2="56" stroke="#1B232C" stroke-width="0.9"/><line x1="332" y1="70" x2="322" y2="84" stroke="#1B232C" stroke-width="0.9"/>';
      }
      if (i == 1) {
        shankSvg += cyl(20, 56, 85, 28, "steelL", 4) + grind(22, 103, 56, 84, 7) + slot(32, 56.5, 34, 6, 2) + slot(32, 77.5, 34, 6, 2) + slot(72, 66, 30, 8, 4) + shade(20, 56, 85, 28) + hl(68, 100, 60) + chamf(25, 56, 84) + (shank === "SDS+" ? eng(36, 73.2, "SDS+", 6.5, 34) : "");
        shankSvg += cyl(105, 51, 7, 38, "steel", 1.5) + shade(105, 51, 7, 38) + ring(109, 52, 88);
        cutSvg += cyl(112, 53, 188, 34, "steel", 0) + grind(112, 300, 53, 87, 10) + '<g clip-path="url(#' + gid("cl") + ')">' + flutes(86, 300, 53, 87, 46, 24, 26, 1) + "</g>" + ao(112, 53, 14, 34, 1) + ao(286, 53, 14, 34, 0) + shade(112, 53, 188, 34) + hl(116, 296, 59) + eng(120, 73, diaText, 6.5, 165);
        cutSvg += cyl(300, 50, 32, 40, "carb", 2) + '<rect x="300" y="50" width="2.6" height="40" fill="url(#' + gid("gold") + ')"/><polygon points="302.6,50 332,50 329,53 305,53" fill="#B9C5D1" opacity="0.55"/><polygon points="302.6,90 332,90 329,87 305,87" fill="#000" opacity="0.4"/>' + shade(300, 50, 32, 40) + hl(306, 328, 56.5);
        cutSvg += '<polygon points="332,50 347,70 332,90" fill="url(#' + gid("carb") + ')" stroke="' + OL + '" stroke-width="1.3" stroke-linejoin="round"/><polygon points="332,50 347,70 332,70" fill="#fff" opacity="0.3"/><polygon points="332,70 347,70 332,90" fill="#000" opacity="0.35"/><line x1="332" y1="70" x2="347" y2="70" stroke="#fff" stroke-width="0.9" opacity="0.6"/><line x1="332" y1="50" x2="347" y2="70" stroke="#E2E8F0" stroke-width="0.9" opacity="0.8"/>';
      }
      if (i == 2) {
        var engX2 = shankEng.length > 8 ? 29 : 34;
        shankSvg += cyl(20, 50, 118, 40, "steelL", 4) + grind(22, 136, 50, 90, 11) + shade(20, 50, 118, 40) + hl(28, 134, 56.5) + chamf(25, 50, 90) + ring(124, 52, 88) + eng(engX2, 74, shankEng, 8, 92);
        cutSvg += '<polygon points="138,50 161,62 161,78 138,90" fill="url(#' + gid("steel") + ')" stroke="' + OL + '" stroke-width="1.3" stroke-linejoin="round"/>';
        cutSvg += '<clipPath id="' + gid("cone") + '"><polygon points="138,50 161,62 161,78 138,90"/></clipPath><g clip-path="url(#' + gid("cone") + ')">';
        for (var k = 0; k < 5; k++) {
          var cx = 142 + k * 4.6;
          cutSvg += '<line x1="' + cx + '" y1="45" x2="' + cx + '" y2="95" stroke="' + OL + '" stroke-width="0.6" opacity="0.45"/><line x1="' + (cx + 1.2) + '" y1="45" x2="' + (cx + 1.2) + '" y2="95" stroke="#fff" stroke-width="0.5" opacity="0.5"/>';
        }
        cutSvg += '<path d="M138,90 C146,88 152,76 161,72 L161,78 Z" fill="#1B232C" opacity="0.55"/><path d="M138,50 C146,52 152,64 161,68 L161,62 Z" fill="#1B232C" opacity="0.4"/></g>';
        cutSvg += '<polygon points="138,50 161,62 161,70 138,70" fill="#fff" opacity="0.25"/><polygon points="138,70 161,70 161,78 138,90" fill="#000" opacity="0.2"/>' + ao(138, 50, 8, 40, 1);
        cutSvg += cyl(161, 62, 40, 16, "steel", 0) + '<g clip-path="url(#' + gid("cl") + ')">' + flutes(148, 205, 62, 78, 13, 5, 9, 0) + "</g>" + shade(161, 62, 40, 16) + hl(163, 199, 65.5);
        cutSvg += '<polygon points="201,62 209,70 201,78" fill="url(#' + gid("steel") + ')" stroke="' + OL + '" stroke-width="1.2" stroke-linejoin="round"/><line x1="209" y1="70" x2="203" y2="64" stroke="#1B232C" stroke-width="0.8"/><line x1="209" y1="70" x2="203" y2="76" stroke="#1B232C" stroke-width="0.8"/>';
      }
      if (i == 3) {
        shankSvg += cyl(20, 56, 68, 28, "steelL", 4) + grind(22, 86, 56, 84, 7) + shade(20, 56, 68, 28) + chamf(25, 56, 84) + hl(28, 84, 60.5, 0.5);
        shankSvg += '<rect x="34" y="60.5" width="46" height="19" rx="3" fill="url(#' + gid("flat") + ')" stroke="' + OL + '" stroke-width="1.1"/><rect x="34" y="60.5" width="46" height="3" rx="1.5" fill="#000" opacity="0.25"/><line x1="36" y1="78" x2="78" y2="78" stroke="#fff" stroke-width="1" opacity="0.7"/><line x1="36" y1="66" x2="78" y2="66" stroke="#fff" stroke-width="0.6" opacity="0.5"/>' + ao(34, 60.5, 5, 19, 1) + ao(75, 60.5, 5, 19, 0);
        cutSvg += cyl(88, 48, 204, 44, "steel", 0) + grind(88, 292, 48, 92, 12) + '<g clip-path="url(#' + gid("cl") + ')">' + flutes(104, 296, 48, 92, 40, 17, 26, 1) + "</g>" + ao(88, 48, 10, 44, 1) + shade(88, 48, 204, 44) + hl(92, 288, 54.5) + eng(94, 73, material, 6.5, 186) + eng(94, 82, diaText, 6.5, 186);
        cutSvg += '<line x1="88" y1="48" x2="88" y2="92" stroke="' + OL + '" stroke-width="1.6"/>' + ring(100, 49, 91);
        /* cutting rim: flat end ring, then a saw-tooth edge (tooth tips at x=307 and x=304, alternating) */
        cutSvg += '<rect x="288" y="48" width="8" height="44" fill="url(#' + gid("steel") + ')"/><rect x="288" y="48" width="8" height="44" fill="url(#' + gid("shade") + ')"/><line x1="288" y1="48" x2="288" y2="92" stroke="' + OL + '" stroke-width="0.8" opacity="0.7"/>';
        var d = "M296,48", ys = [48, 59, 70, 81], tx = [307, 304, 307, 304];
        for (var j = 0; j < 4; j++) {
          var y0 = ys[j];
          d += " L" + tx[j] + "," + y0 + " L" + tx[j] + "," + (y0 + 3.5) + " L298," + (y0 + 8) + " L298," + (y0 + 11);
        }
        d += " L296,92 Z";
        cutSvg += '<path d="' + d + '" fill="url(#' + gid("steel") + ')" stroke="' + OL + '" stroke-width="1.1" stroke-linejoin="round"/><path d="' + d + '" fill="url(#' + gid("shade") + ')"/>';
        for (var j = 0; j < 4; j++) {
          var y0 = ys[j];
          cutSvg += '<line x1="' + tx[j] + '" y1="' + (y0 + 0.6) + '" x2="' + tx[j] + '" y2="' + (y0 + 3) + '" stroke="#fff" stroke-width="1.5" opacity="0.95"/><line x1="' + tx[j] + '" y1="' + y0 + '" x2="296" y2="' + y0 + '" stroke="#fff" stroke-width="0.9" opacity="0.8"/><polygon points="298,' + (y0 + 8) + " " + tx[j] + "," + (y0 + 3.5) + " " + tx[j] + "," + (y0 + 11) + " 298," + (y0 + 11) + '" fill="#0F141A" opacity="0.5"/>';
        }
      }

      var sx = shankEnd[i];
      var combined = shankSvg + '<g transform="translate(' + sx + ',0) scale(' + fl.toFixed(4) + ',1) translate(' + (-sx) + ',0)">' + cutSvg + "</g>";
      return '<g transform="translate(0,70) scale(1,' + ft.toFixed(4) + ') translate(0,-70)">' + combined + "</g>";
    }

    function shankFeat(i) {
      var o = i == 3
        ? '<path d="M-14.28,-14 A20,20 0 1 0 14.28,-14 Z" fill="url(#' + gid("rsteelL") + ')" stroke="' + OL + '"/>'
        : '<circle r="20" fill="url(#' + gid("rsteelL") + ')" stroke="' + OL + '"/><circle r="14" fill="none" stroke="' + OL + '" stroke-width="0.6" opacity="0.5"/>';
      if (i == 1) {
        o += '<rect x="-5" y="-20" width="10" height="5.5" fill="' + DK + '"/><rect x="-5" y="14.5" width="10" height="5.5" fill="' + DK + '"/><rect x="-17" y="-3" width="6" height="6" rx="3" fill="' + DK + '"/><rect x="11" y="-3" width="6" height="6" rx="3" fill="' + DK + '"/>';
      }
      return o;
    }

    function tipFeat(i) {
      var o = '<circle r="20" fill="url(#' + gid("rsteel") + ')" stroke="' + OL + '"/>';
      if (i == 0) {
        o += '<circle cx="-10" cy="0" r="6" fill="' + DK + '"/><circle cx="10" cy="0" r="6" fill="' + DK + '"/><circle r="3" fill="#1C222A"/>';
      }
      if (i == 1) {
        o += '<rect x="-20" y="-5" width="40" height="10" fill="url(#' + gid("rcarb") + ')" stroke="#161B22" stroke-width="0.6"/><circle cx="0" cy="-13" r="4" fill="' + DK + '"/><circle cx="0" cy="13" r="4" fill="' + DK + '"/>';
      }
      if (i == 2) {
        o += '<circle r="12" fill="none" stroke="' + OL + '" stroke-width="0.7" opacity="0.6"/><circle r="8" fill="url(#' + gid("rcarb") + ')" stroke="' + OL + '"/><circle r="2" fill="#1C222A"/>';
      }
      if (i == 3) {
        o = '<circle r="20" fill="url(#' + gid("rsteel") + ')" stroke="' + OL + '"/><circle r="17.5" fill="none" stroke="#1B232C" stroke-width="4" stroke-dasharray="4.6 4.4" opacity="0.55"/><circle r="19.2" fill="none" stroke="#fff" stroke-width="1.2" stroke-dasharray="4.6 4.4" opacity="0.8"/><circle r="15" fill="url(#' + gid("cavity") + ')" stroke="' + OL + '" stroke-width="1"/><path d="M-10,11 A13.5,13.5 0 0 0 11,10" fill="none" stroke="#B4BFCB" stroke-width="1.6" opacity="0.8"/><circle r="3" fill="#05080B"/>';
      }
      return o;
    }

    function brk(x1, x2, label, y) {
      return '<path d="M' + x1 + "," + y + " v5 H" + x2 + ' v-5" fill="none" stroke="#94A3B8"/><text x="' + ((x1 + x2) / 2) + '" y="' + (y + 17) + '" text-anchor="middle" style="font-size:11px;font-weight:700;fill:#10302A">' + esc(label) + "</text>";
    }

    function brackets(i, y, endX) {
      return brk(20, shankEnd[i] - 2, "Shank", y) + brk(shankEnd[i] + 2, endX, "Cutting part → tip", y);
    }

    const lenVal = hasLen ? length : "?";
    const lenLabel = (type === "ANNULAR CUTTER") ? ("Length: " + lenVal + " (depth of cut)") : ("Length: " + lenVal);
    const diaVal = hasDia ? diameter : "?";
    const diaLabel = "Dia: " + diaVal;
    const shankName = shank === "SDS+" ? "SDS+ shank" : (shank === "WELDON" ? "Weldon shank" : "Plain shank");
    const totalHeight = 320 + topShift;
    const leftIso = qsDrill3D(typeIdx, true, [22, 282], 1.0);
    const rightIso = qsDrill3D(typeIdx, false, [212, 282], 1.0);
    const tipX = Number(newTipEnd.toFixed(1));
    const lenMidX = Number(((20 + newTipEnd) / 2).toFixed(1));

    const svgContent =
      '<svg viewBox="0 0 380 ' + totalHeight + '" shape-rendering="geometricPrecision" role="img" aria-label="Drill bit drawing">' +
        BASE +
        '<rect x="0" y="0" width="380" height="' + totalHeight + '" fill="#FFFFFF" />' +
        topSvg +
        '<g transform="translate(0, ' + topShift + ')">' +
          '<ellipse cx="186" cy="' + shadowCy[typeIdx] + '" rx="152" ry="3" fill="#000" opacity="0.14"/>' +
          '<g class="drill-shape-animate" transform="translate(0, -16)">' +
            side(typeIdx) +
          "</g>" +
          brackets(typeIdx, 84, tipX) +
          '<line x1="20" y1="110" x2="' + tipX + '" y2="110" stroke="#10302A" stroke-width="1.2"/>' +
          '<line x1="20" y1="106" x2="20" y2="114" stroke="#10302A" stroke-width="1.2"/>' +
          '<line x1="' + tipX + '" y1="106" x2="' + tipX + '" y2="114" stroke="#10302A" stroke-width="1.2"/>' +
          '<text x="' + lenMidX + '" y="125" text-anchor="middle" style="font-size:11px;font-weight:700;fill:#10302A">' + esc(lenLabel) + "</text>" +
          th(95, 138, "Bottom view", "middle") +
          th(285, 138, "Top view", "middle") +
          '<g transform="translate(95,166)">' + shankFeat(typeIdx) + "</g>" +
          '<g transform="translate(285,166)">' + tipFeat(typeIdx) + "</g>" +
          t(95, 200, "Shank end · " + shankName, "middle") +
          t(285, 200, "Tip end", "middle") +
          '<line x1="316" y1="146" x2="316" y2="186" stroke="#10302A" stroke-width="1.2"/>' +
          '<line x1="312" y1="146" x2="320" y2="146" stroke="#10302A" stroke-width="1.2"/>' +
          '<line x1="312" y1="186" x2="320" y2="186" stroke="#10302A" stroke-width="1.2"/>' +
          '<text x="324" y="170" style="font-size:11px;font-weight:700;fill:#10302A">' + esc(diaLabel) + "</text>" +
          th(95, 222, "Isometric top view", "middle") +
          th(285, 222, "Isometric bottom view", "middle") +
          leftIso.svg +
          rightIso.svg +
          t(10, 313, "Tip (near)") +
          t(200, 313, "Shank (near)") +
          t((leftIso.bbox[2] + 4).toFixed(1), (leftIso.bbox[1] + 12).toFixed(1), "Shank (far)") +
          t((rightIso.bbox[2] + 4).toFixed(1), (rightIso.bbox[1] + 12).toFixed(1), "Tip (far)") +
        "</g>" +
      "</svg>";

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
          '<h2 class="name-card-title">Drawing &amp; 3D View</h2>' +
        '</div>' +
        '<div style="display: flex; gap: 1rem; flex-wrap: wrap;">' +
          '<div style="flex: 1; min-width: 260px;">' +
            '<div style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.35rem;">2D Drawing</div>' +
            '<div id="drillbit-drawing-frame" class="drawing-frame"></div>' +
          '</div>' +
          '<div style="flex: 1; min-width: 260px; display: flex; flex-direction: column;">' +
            '<div style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.35rem;">3D Interactive View (Rotate &amp; Zoom)</div>' +
            '<div style="position: relative; flex: 1; min-height: 240px; background: #0b1311; border-radius: 8px; overflow: hidden; border: 1px solid var(--card-border);">' +
              '<div id="drillbit-3d-canvas-container" style="width: 100%; height: 100%; min-height: 240px;"></div>' +
              '<div id="drillbit-3d-error" style="position: absolute; inset: 0; padding: 1rem; color: #f87171; font-size: 0.85rem; background: rgba(15,23,42,0.95); display: none; z-index: 10; overflow: auto;"></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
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
      const canvasContainer = document.getElementById("drillbit-3d-canvas-container");
      const errorEl = document.getElementById("drillbit-3d-error");
      if (canvasContainer && typeof window.renderSculta3D === "function") {
        window.renderSculta3D(mod.id, readFieldValues(), canvasContainer, errorEl);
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
