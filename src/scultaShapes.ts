export function parseNum(str: string): number | null {
  if (!str) return null;
  const m = String(str).match(/\d+(?:\.\d+)?/);
  return m ? parseFloat(m[0]) : null;
}

export function fitDistance(radius: number, vFovDeg: number, aspect: number): number {
  const safeRadius = Math.max(0.001, radius);
  const safeAspect = aspect > 0 ? aspect : 1.5;
  const vHalf = (vFovDeg / 2) * (Math.PI / 180);
  const hHalf = Math.atan(Math.tan(vHalf) * safeAspect);
  const half = Math.min(vHalf, hHalf);
  return (safeRadius / Math.sin(half)) * 1.12;
}

export const WRENCH: Record<number, number> = { 6: 10, 8: 13, 10: 16, 12: 18, 14: 21, 16: 24, 18: 27, 20: 30, 22: 34, 24: 36, 27: 41, 30: 46 };
export const PITCH: Record<number, number> = { 6: 1, 8: 1.25, 10: 1.5, 12: 1.75, 14: 2, 16: 2, 18: 2.5, 20: 2.5, 22: 2.5, 24: 3, 27: 3, 30: 3.5 };

const ALLEN_DK: Record<number, number> = { 6: 10, 8: 13, 10: 16, 12: 18, 14: 21, 16: 24, 18: 27, 20: 30, 22: 33, 24: 36, 27: 40, 30: 45 };
const ALLEN_S: Record<number, number> = { 6: 5, 8: 6, 10: 8, 12: 10, 14: 12, 16: 14, 18: 14, 20: 17, 22: 17, 24: 19, 27: 19, 30: 22 };

export function translateBearing(values: any, dims: any) {
  const num = String(values.bearingNumber || "").toUpperCase().replace(/[\s-]+/g, "");
  if (!num) return { error: "size missing: bearing number" };
  const d = parseNum(dims?.bore), D = parseNum(dims?.od), B = parseNum(dims?.width);
  if (d === null || D === null || B === null) return { error: "size missing: bore, OD or width (not in table)" };

  let type = String(values.drawingType || "Auto");
  if (type === "Auto") {
    type = /^(HMK|RNA|NKI|HK|NK|NA|BK)\d/.test(num) ? "Needle" : /^N[A-Z]*\d/.test(num) ? "Cylindrical"
      : /^2[0-4]\d{3}/.test(num) ? "Spherical" : /^3[0-3]\d{3}/.test(num) ? "Tapered" : /^5[1-4]\d{3}/.test(num) ? "Thrust" : "Ball";
  }
  type = type.split(" ")[0];
  const t = (D - d) / 2, pm = (D + d) / 4, h = B / 2, c = Math.min(t, B) * 0.08;
  const re = type === "Needle" ? Math.min(t * 0.24, B * 0.2) : Math.min(t * 0.27, B * (type === "Spherical" ? 0.2 : 0.38));
  const n = Math.max(6, Math.floor((2 * Math.PI * pm) / (re * 2.3)));
  const ring = (z: number) => `at=[(${pm}*cos(2*pi*i/${n}), ${pm}*sin(2*pi*i/${n}), ${z}) for i in range(${n})]`;
  const steel = `mat("steel", color=(0.74,0.76,0.80), metallic=0.9, roughness=0.28)`;
  const roll = `mat("roller", color=(0.55,0.58,0.63), metallic=0.9, roughness=0.22)`;

  let code = `units("mm")\n`;
  if (type === "Thrust") {
    code += `low = pipe(${D / 2}, ${d / 2}, ${B * 0.32}, segs=96, at=(0,0,${-B * 0.34})) | ${steel}
top = pipe(${D / 2}, ${d / 2}, ${B * 0.32}, segs=96, at=(0,0,${B * 0.34})) | ${steel}
balls = sphere(${Math.min(t * 0.3, B * 0.22)}, segs=24, ${ring(0)}) | ${roll}`;
    return { code };
  }
  const Ro = D / 2 - t * 0.27, Ri = d / 2 + t * 0.27;
  const profile = (a: number, b: number) => `revolve([(${a},${-h}), (${b - c},${-h}), (${b},${-h + c}), (${b},${h - c}), (${b - c},${h}), (${a},${h}), (${a},${-h})], segs=96)`;
  code += `outer = ${profile(Ro, D / 2)} | ${steel}
inner = revolve([(${d / 2},${-h + c}), (${d / 2 + c},${-h}), (${Ri},${-h}), (${Ri},${h}), (${d / 2 + c},${h}), (${d / 2},${h - c}), (${d / 2},${-h + c})], segs=96) | ${steel}
`;
  if (type === "Spherical") {
    const l = B * 0.17;
    const barrel = `_b = revolve([(0,${-l}), (${re * 0.7},${-l}), (${re},0), (${re * 0.7},${l}), (0,${l})], segs=20)`;
    code += `${barrel}
r1 = _b | move(${pm},0,${-B * 0.22}) | radial(${n}, r=0) | ${roll}
r2 = _b | move(${pm},0,${B * 0.22}) | radial(${n}, r=0) | ${roll}`;
  } else if (type === "Cylindrical" || type === "Needle") {
    code += `rollers = cyl(${re}, ${B * 0.64}, segs=20, ${ring(0)}) | ${roll}`;
  } else if (type === "Tapered") {
    code += `rollers = cone(${re}, ${re * 0.65}, ${B * 0.66}, ${ring(0)}) | ${roll}`;
  } else {
    code += `balls = sphere(${re}, segs=24, ${ring(0)}) | ${roll}`;
  }

  const sfx = [values.suffix1, values.suffix2, values.suffix3, values.suffix1Other, values.suffix2Other, values.suffix3Other].join(" ").toUpperCase();
  const seal = /RS/.test(sfx), two = /2Z|ZZ|2RS/.test(sfx), one = two || seal || /(^| )Z( |$)/.test(sfx);
  const cover = seal ? `mat("rubber", color=(0.08,0.08,0.09), roughness=0.8)` : `mat("shield", color=(0.66,0.69,0.73), metallic=0.9, roughness=0.4)`;
  if (one) code += `\ns1 = pipe(${Ro + 0.2}, ${Ri - 0.2}, ${B * 0.04}, segs=96, at=(0,0,${h - B * 0.07})) | ${cover}`;
  if (two) code += `\ns2 = pipe(${Ro + 0.2}, ${Ri - 0.2}, ${B * 0.04}, segs=96, at=(0,0,${-h + B * 0.07})) | ${cover}`;
  return { code };
}

export function steelMaterial(materialCode?: string): string {
  const code = String(materialCode || "").trim().toUpperCase();
  if (code === "SS") {
    return `mat("steel", color=(0.86,0.88,0.90), metallic=0.95, roughness=0.22)`;
  }
  if (code === "GI") {
    return `mat("steel", color=(0.56,0.64,0.69), metallic=0.70, roughness=0.48)`;
  }
  if (code === "HT") {
    return `mat("steel", color=(0.24,0.26,0.29), metallic=0.90, roughness=0.35)`;
  }
  if (code === "COPPER") {
    return `mat("steel", color=(0.76,0.47,0.30), metallic=0.95, roughness=0.30)`;
  }
  return `mat("steel", color=(0.62,0.64,0.67), metallic=0.85, roughness=0.40)`;
}

export function gradeLabel(grade: string): string {
  const g = String(grade || "").trim().toUpperCase();
  if (!g) return "";
  return g.startsWith("G") ? g.slice(1) : g;
}

// ANCHOR: waiting for the real shape

type BoltThreadMode = "full" | "half" | "qtr";

function translateAllenBolt(d: number, L: number, P: number, threadMode: BoltThreadMode, mat: string) {
  const dk = ALLEN_DK[d] || d * 1.5;
  const rk = dk / 2;
  const sHex = ALLEN_S[d] || d * 0.8;
  const sockR = sHex / Math.sqrt(3);
  const sockDepth = 0.5 * d;
  const ch = 0.06 * d;
  const threadLen = threadMode === "qtr" ? L * 0.25 : threadMode === "half" ? L / 2 : L * 0.9;
  const turns = Math.min(120, Math.max(2, Math.floor(threadLen / P)));
  const T = turns * P;
  const coreR = Math.max(0.2, d / 2 - 0.55 * P);
  const plainH = Math.max(0.2, L - T + 0.2);
  const plainZ0 = T <= L ? (T - 0.1) : (L - plainH + 0.1);
  const code = `units("mm")
_head_raw = revolve([(0,${L}), (${rk},${L}), (${rk},${L + d - ch}), (${rk - ch},${L + d}), (0,${L + d})], segs=72)
_socket = cyl(${sockR}, ${sockDepth + 0.2}, segs=6, z0=${L + d - sockDepth})
_head = _head_raw | cut(_socket)
_plain = cyl(${d / 2}, ${plainH}, segs=64, z0=${plainZ0})
_thread = thread(${coreR}, ${d / 2}, ${P}, ${turns}) | align_z0(0)
bolt = _head | add(_plain) | add(_thread) | ${mat}`;
  return { code };
}

function translateStudBolt(d: number, L: number, P: number, threadMode: BoltThreadMode, mat: string) {
  const r = d / 2;
  const c = Math.min(0.5 * P, r * 0.45, L * 0.2);
  const avail = Math.max(2 * P, L - 2 * c);
  const targetLen = threadMode === "qtr" ? Math.max(2 * P, L * 0.25 - c) : threadMode === "half" ? Math.max(2 * P, L / 2 - c) : avail;
  const turns = Math.min(120, Math.max(2, Math.floor(Math.min(avail, targetLen) / P)));
  const T = turns * P;
  const threadZ0 = c;
  const threadZ1 = threadZ0 + T;
  const coreR = Math.max(0.2, r - 0.55 * P);
  const botTop = Math.min(L - c, c + 0.15);
  const topZ0 = Math.max(c, Math.min(L - c - 0.1, threadZ1 - 0.15));
  const code = `units("mm")
_bot = revolve([(0,0), (${r - c},0), (${r},${c}), (${r},${botTop}), (0,${botTop})], segs=64)
_thread = thread(${coreR}, ${r}, ${P}, ${turns}) | align_z0(${threadZ0})
_top = revolve([(0,${topZ0}), (${r},${topZ0}), (${r},${L - c}), (${r - c},${L}), (0,${L})], segs=64)
bolt = _bot | add(_thread) | add(_top) | ${mat}`;
  return { code };
}

function translateWedgeAnchor(d: number, L: number, P: number, threadMode: BoltThreadMode, mat: string) {
  const r = d / 2;
  const coreR = Math.max(0.2, r - 0.55 * P);
  const coneH = Math.min(0.35 * d, L * 0.25);
  const clipZ0 = coneH;
  const clipLen = Math.min(1.6 * d, Math.max(0.6, L - clipZ0 - 0.4));
  const clipTop = clipZ0 + clipLen;
  const clipRo = 0.5 * d + 0.12 * d;
  const slitW = 0.1 * d;

  const washThk = Math.min(0.15 * d, Math.max(0.4, L * 0.1));
  const nutH = Math.min(0.8 * d, Math.max(0.8, L * 0.35));
  const stickOut = Math.min(0.15 * d, Math.max(0, L - nutH - washThk - clipTop));
  const nutZ0 = Math.max(washThk, L - stickOut - nutH);
  const washZ0 = Math.max(0.05, nutZ0 - washThk);

  const availThread = Math.max(2 * P, L - clipTop);
  const targetThread = threadMode === "qtr" ? Math.max(2 * P, availThread * 0.25) : threadMode === "half" ? Math.max(2 * P, availThread / 2) : availThread;
  const turns = Math.min(120, Math.max(2, Math.floor(targetThread / P)));
  const T = turns * P;
  const threadZ0 = Math.max(coneH + 0.05, L - T);
  const plainTop = Math.max(coneH + 0.2, threadZ0 + 0.15);
  const plainH = Math.max(0.2, plainTop - coneH);

  const s = WRENCH[d] || d * 1.5;
  const R = s / Math.sqrt(3);
  const washRo = 1.1 * d;

  const code = `units("mm")
_cone = cone(${0.38 * d}, ${r}, ${coneH + 0.05}, segs=64, z0=0)
_plain = cyl(${r}, ${plainH}, segs=64, z0=${coneH})
_thread = thread(${coreR}, ${r}, ${P}, ${turns}) | align_z0(${threadZ0})
anchor = _cone | add(_plain) | add(_thread) | ${mat}
_slit = box(${clipRo + 0.4}, ${slitW}, ${clipLen + 0.4}, at=(${(clipRo + r) / 2}, 0, ${clipZ0 + clipLen / 2}))
clip = pipe(${clipRo}, ${r}, ${clipLen}, segs=64, z0=${clipZ0}) | cut(_slit) | ${mat}
washer = pipe(${washRo}, ${r}, ${washThk}, segs=64, z0=${washZ0}) | ${mat}
_nut_round = revolve([(0,${nutZ0}), (${s * 0.48},${nutZ0}), (${R + 0.05},${nutZ0 + nutH * 0.14}), (${R + 0.05},${nutZ0 + nutH * 0.86}), (${s * 0.48},${nutZ0 + nutH}), (0,${nutZ0 + nutH})], segs=72)
_nut_hex = cyl(${R}, ${nutH}, segs=6, z0=${nutZ0}) | intersect(_nut_round)
_nut_bore = cyl(${r}, ${nutH + 0.4}, segs=64, z0=${nutZ0 - 0.2})
nut = _nut_hex | cut(_nut_bore) | ${mat}`;
  return { code };
}

export function translateBolt(values: any) {
  const rawType = String(values?.type || "HEX").trim().toUpperCase();
  if (rawType === "ANCHOR") {
    return { error: "3D for ANCHOR is coming soon" };
  }
  if (rawType !== "HEX" && rawType !== "ALLEN" && rawType !== "STUD" && rawType !== "WEDGE ANCHOR") {
    return { error: "3D for " + rawType + " bolts is unsupported" };
  }

  const d = parseNum(values?.diameter), L = parseNum(values?.length);
  if (d === null) return { error: "size missing: diameter" };
  if (L === null) return { error: "size missing: length" };

  const P = parseNum(values?.pitch) || PITCH[d] || d * 0.13;
  const thdStr = String(values?.thread || "").toUpperCase();
  const threadMode: BoltThreadMode = thdStr.includes("QTR") ? "qtr" : thdStr.includes("HALF") ? "half" : "full";
  const mat = steelMaterial(values?.material);

  if (rawType === "ALLEN") {
    return translateAllenBolt(d, L, P, threadMode, mat);
  }
  if (rawType === "STUD") {
    return translateStudBolt(d, L, P, threadMode, mat);
  }
  if (rawType === "WEDGE ANCHOR") {
    return translateWedgeAnchor(d, L, P, threadMode, mat);
  }

  const s = WRENCH[d] || d * 1.5, k = d * 0.65;
  const threadLen = threadMode === "qtr" ? L * 0.25 : threadMode === "half" ? L / 2 : L * 0.9;
  const turns = Math.min(120, Math.max(2, Math.floor(threadLen / P)));
  const T = turns * P;
  const code = `units("mm")
_round = revolve([(0,${L}), (${s * 0.48},${L}), (${s / Math.sqrt(3) + 0.05},${L + k * 0.18}), (${s / Math.sqrt(3) + 0.05},${L + k * 0.82}), (${s * 0.48},${L + k}), (0,${L + k})], segs=72)
_head = cyl(${s / Math.sqrt(3)}, ${k}, segs=6, z0=${L}) | intersect(_round)
_face = cyl(${s * 0.47}, 0.5, segs=72, z0=${L - 0.4})
_plain = cyl(${d / 2}, ${L - T + 0.2}, segs=64, z0=${T - 0.1})
_thread = thread(${d / 2 - 0.55 * P}, ${d / 2}, ${P}, ${turns}) | align_z0(0)
bolt = _head | add(_face) | add(_plain) | add(_thread) | ${mat}`;
  return { code };
}

export function translateNut(values: any) {
  const d = parseNum(values.diameter);
  if (d === null) return { error: "size missing: diameter" };
  const type = String(values.type || "HEX");
  const s = WRENCH[d] || d * 1.5, P = PITCH[d] || d * 0.13, R = s / Math.sqrt(3);
  const k = type === "COUPLING" ? d * 3 : type === "THIN" || type === "JAM" ? d * 0.5 : d * 0.8;
  const mat = steelMaterial(values?.material);
  let code = `units("mm")
_round = revolve([(0,0), (${s * 0.48},0), (${R + 0.05},${k * 0.14}), (${R + 0.05},${k * 0.86}), (${s * 0.48},${k}), (0,${k})], segs=72)
_body = cyl(${R}, ${k}, segs=6, z0=0) | intersect(_round)
_thread = thread(${d / 2 - 0.55 * P}, ${d / 2}, ${P}, ${Math.ceil(k / P) + 2}) | align_z0(${-P})
nut = _body | cut(_thread) | ${mat}`;
  if (type === "NYLOC") code += `\ninsert = pipe(${s * 0.42}, ${d / 2}, ${d * 0.2}, segs=72, at=(0,0,${k + d * 0.1})) | mat("nylon", color=(0.10,0.35,0.85), roughness=0.6)`;
  return { code };
}

/* ---------- Pipes & Fittings 3D Helpers ---------- */

const PIPE_INCH_OD_MM: Record<string, number> = {
  "1/8": 10.3,
  "1/4": 13.7,
  "3/8": 17.1,
  "1/2": 21.3,
  "3/4": 26.7,
  "1": 33.4,
  "1.1/4": 42.2,
  "1.1/2": 48.3,
  "2": 60.3,
  "2.1/2": 73.0,
  "3": 88.9,
  "4": 114.3,
  "5": 141.3,
  "6": 168.3,
  "8": 219.1,
  "10": 273.1,
  "12": 323.9,
  "14": 355.6,
  "16": 406.4,
  "18": 457.2,
  "20": 508.0,
  "24": 609.6
};

const PIPE_INCH_ORDER = [
  "1/8", "1/4", "3/8", "1/2", "3/4", "1", "1.1/4", "1.1/2",
  "2", "2.1/2", "3", "4", "5", "6", "8", "10", "12", "14", "16", "18", "20", "24"
];

function cleanStr(v: any): string {
  return String(v || "").trim().replace(/\s+/g, " ");
}

function resolveChoiceRaw(choice: any, otherVal: any): string {
  if (choice === "__OTHER__") return cleanStr(otherVal);
  return cleanStr(choice);
}

function normalizeFittingMaterialCode(choice: any, otherVal?: any): string {
  const raw = resolveChoiceRaw(choice, otherVal).toUpperCase();
  if (!raw) return "";
  if (raw === "STEEL" || raw === "MILD STEEL") return "MS";
  if (raw === "GALVANIZED" || raw === "GALVANISED" || raw === "GALVANIZED IRON") return "GI";
  if (raw === "CARBON STEEL") return "CS";
  if (raw === "STAINLESS STEEL") return "SS";
  if (raw === "CAST IRON") return "CI";
  return raw;
}

export function fittingMaterial(choice: any, otherVal?: any): string {
  const code = normalizeFittingMaterialCode(choice, otherVal);
  if (code === "CS") {
    return `mat("steel", color=(0.38,0.42,0.47), metallic=0.88, roughness=0.38)`;
  }
  if (code === "CI") {
    return `mat("iron", color=(0.28,0.31,0.35), metallic=0.65, roughness=0.60)`;
  }
  if (code === "PVC") {
    return `mat("pvc", color=(0.68,0.74,0.80), metallic=0.05, roughness=0.42)`;
  }
  if (code === "BRASS") {
    return `mat("brass", color=(0.82,0.65,0.28), metallic=0.92, roughness=0.25)`;
  }
  return steelMaterial(code);
}

function normalizeInchKey(choice: any, otherVal?: any): string {
  const raw = resolveChoiceRaw(choice, otherVal).replace(/"/g, "").trim().toUpperCase();
  return raw;
}

function parseInchNumeric(sizeStr: string): number {
  if (!sizeStr) return NaN;
  const s = String(sizeStr).replace(/"/g, "").trim();
  const mixed = s.match(/^(\d+)[.\s-]+(\d+)\/(\d+)$/);
  if (mixed) return Number(mixed[1]) + Number(mixed[2]) / Number(mixed[3]);
  const frac = s.match(/^(\d+)\/(\d+)$/);
  if (frac) return Number(frac[1]) / Number(frac[2]);
  const num = parseFloat(s);
  return isNaN(num) ? NaN : num;
}

function inchToOdMm(inchKey: string): number {
  if (PIPE_INCH_OD_MM[inchKey]) return PIPE_INCH_OD_MM[inchKey];
  const val = parseInchNumeric(inchKey);
  if (!isNaN(val) && val > 0) {
    return Math.max(10.3, val * 25.4 + 6);
  }
  return 60.3;
}

function stepDownInchSize(inchKey: string): string {
  const idx = PIPE_INCH_ORDER.indexOf(inchKey);
  if (idx > 0) return PIPE_INCH_ORDER[idx - 1];
  const val = parseInchNumeric(inchKey);
  if (!isNaN(val) && val > 0.2) return String(Number((val * 0.7).toFixed(2)));
  return "1/4";
}

function normalizeScheduleKey(choice: any, otherVal?: any): string {
  const raw = resolveChoiceRaw(choice, otherVal).toUpperCase();
  if (!raw) return "";
  if (/^SCH/.test(raw) || /#/.test(raw) || /CLASS|LB/.test(raw)) return raw;
  return "SCH" + raw;
}

function scheduleWallMm(odMm: number, schKey: string): number {
  const s = String(schKey || "SCH40").toUpperCase();
  let factor = 0.068;
  if (s.includes("10S") || s.includes("SCH10") || s === "10") factor = 0.045;
  else if (s.includes("20") || s === "SCH20") factor = 0.052;
  else if (s.includes("30") || s === "SCH30") factor = 0.060;
  else if (s.includes("40") || s.includes("STD") || s.includes("150#")) factor = 0.070;
  else if (s.includes("60") || s.includes("300#")) factor = 0.088;
  else if (s.includes("80") || s.includes("XS") || s.includes("600#") || s.includes("2000#")) factor = 0.112;
  else if (s.includes("120") || s.includes("3000#")) factor = 0.145;
  else if (s.includes("160") || s.includes("XXS") || s.includes("6000#")) factor = 0.180;
  return Math.max(1.8, Math.min(odMm * 0.34, Math.max(odMm * factor, 2.2)));
}

function calcPipeRadii(odMm: number, wallMm: number) {
  const rOut = odMm / 2;
  const wall = Math.max(1.5, Math.min(wallMm, rOut * 0.68));
  const rIn = Math.max(0.8, rOut - wall);
  return { od: odMm, rOut, rIn, wall };
}

function f(n: number): string {
  return Number(n.toFixed(3)).toString();
}

function isThreadedEnd(endCode: string, threadVal?: string): boolean {
  const e = cleanStr(endCode).toUpperCase();
  if (e === "THD" || e === "BSPP" || e === "BSPT" || e === "NPT") return true;
  if (!e && cleanStr(threadVal).toUpperCase() === "BSPP") return true;
  return false;
}

function isWeldEnd(endCode: string): boolean {
  return cleanStr(endCode).toUpperCase() === "W";
}

function buildFemaleEndModifiers(
  tag: string,
  rOut: number,
  rIn: number,
  wall: number,
  endCode: string,
  threadVal: string,
  mouthPos: [number, number, number],
  rotArgs: [number, number, number],
  segs = 32
): { defs: string[]; adds: string[]; cuts: string[] } {
  const defs: string[] = [];
  const adds: string[] = [];
  const cuts: string[] = [];
  const rotMove = `rot(${f(rotArgs[0])},${f(rotArgs[1])},${f(rotArgs[2])}) | move(${f(mouthPos[0])},${f(mouthPos[1])},${f(mouthPos[2])})`;

  if (isThreadedEnd(endCode, threadVal)) {
    const collarR = rOut + Math.max(2.0, wall * 0.55);
    const collarLen = Math.min(26, Math.max(8, rOut * 0.48));
    const shoulder = Math.min(4, collarLen * 0.25);
    defs.push(
      `_col_${tag} = revolve([(0,0), (${f(collarR)},0), (${f(collarR)},${f(-collarLen + shoulder)}), (${f(rOut)},${f(-collarLen)}), (0,${f(-collarLen)})], segs=${segs}) | ${rotMove}`
    );
    adds.push(`_col_${tag}`);

    const tDepth = Math.max(0.65, Math.min(1.8, wall * 0.42, rOut * 0.05));
    const pitch = Math.max(1.2, Math.min(2.8, tDepth * 1.55));
    const tMaxLen = collarLen * 0.82;
    const turns = Math.max(3, Math.min(7, Math.floor(tMaxLen / pitch)));
    const actualLen = turns * pitch;
    const rMinor = Math.max(0.4, rIn - 0.15);
    const rMajor = rIn + tDepth;
    defs.push(
      `_thd_${tag} = thread(${f(rMinor)}, ${f(rMajor)}, ${f(pitch)}, ${turns}, segs=${Math.min(24, segs)}) | align_z0(${f(-actualLen - 0.4)}) | ${rotMove}`
    );
    cuts.push(`_thd_${tag}`);
  } else if (isWeldEnd(endCode)) {
    const bLen = Math.max(1.5, Math.min(7, wall * 0.85));
    const bDrop = Math.max(1.0, Math.min(wall * 0.58, rOut - rIn - 0.6));
    if (bDrop > 0.4) {
      defs.push(
        `_bev_${tag} = revolve([(${f(rOut - bDrop)},0.25), (${f(rOut + 0.6)},0.25), (${f(rOut + 0.6)},${f(-bLen)}), (${f(rOut)},${f(-bLen)})], segs=${segs}) | ${rotMove}`
      );
      cuts.push(`_bev_${tag}`);
    }
  }
  return { defs, adds, cuts };
}

export function translatePipe(values: any): { code?: string; error?: string } {
  const matCode = normalizeFittingMaterialCode(values?.material, values?.materialOther);
  if (!matCode) return { error: "size missing: material" };

  const shape = cleanStr(values?.shape) || "Round";
  const mat = fittingMaterial(values?.material, values?.materialOther);

  if (shape === "Square") {
    const w = parseNum(values?.sqWidth);
    const h = parseNum(values?.sqHeight);
    const t = parseNum(values?.sqThk);
    if (w === null || w <= 0 || h === null || h <= 0 || t === null || t <= 0) {
      return { error: "size missing: square pipe dimensions" };
    }
    const maxWall = Math.min(w, h) * 0.44;
    const tSafe = Math.max(0.5, Math.min(t, maxWall));
    const iw = Math.max(1, w - 2 * tSafe);
    const ih = Math.max(1, h - 2 * tSafe);
    const L = Math.max(40, Math.max(w, h) * 2.6);
    const hw = w / 2, hh = h / 2;
    const hiw = iw / 2, hih = ih / 2;

    const code = `units("mm")
pipe_part = extrude2d([(${f(-hw)},${f(-hh)}), (${f(hw)},${f(-hh)}), (${f(hw)},${f(hh)}), (${f(-hw)},${f(hh)})], z0=${f(-L / 2)}, z1=${f(L / 2)}, holes=[[(${f(-hiw)},${f(-hih)}), (${f(-hiw)},${f(hih)}), (${f(hiw)},${f(hih)}), (${f(hiw)},${f(-hih)})]]) | rot(0,90,0) | ${mat}`;
    return { code };
  }

  const pipeType = resolveChoiceRaw(values?.pipeType, values?.pipeTypeOther).toUpperCase();
  if (!pipeType) return { error: "size missing: pipe type" };

  const sizeSystem = cleanStr(values?.sizeSystem) || "Inch";
  let odMm = 0;
  let thkMm = 0;

  if (sizeSystem === "mm") {
    const od = parseNum(values?.mmOd);
    const thk = parseNum(values?.mmThk);
    if (od === null || od <= 0 || thk === null || thk <= 0) {
      return { error: "size missing: diameter or thickness" };
    }
    odMm = od;
    thkMm = thk;
  } else {
    const inchKey = normalizeInchKey(values?.inchSize, values?.inchSizeOther);
    const schKey = normalizeScheduleKey(values?.schedule, values?.scheduleOther);
    if (!inchKey || !schKey) {
      return { error: "size missing: size or schedule" };
    }
    odMm = inchToOdMm(inchKey);
    thkMm = scheduleWallMm(odMm, schKey);
  }

  const { rOut, rIn } = calcPipeRadii(odMm, thkMm);
  const L = Math.max(50, odMm * 3.0);
  const code = `units("mm")
pipe_part = pipe(${f(rOut)}, ${f(rIn)}, ${f(L)}, segs=64, axis=x) | ${mat}`;
  return { code };
}

export function translateElbow(values: any): { code?: string; error?: string } {
  const matCode = normalizeFittingMaterialCode(values?.material, values?.materialOther);
  if (!matCode) return { error: "size missing: material" };

  const rawAngle = resolveChoiceRaw(values?.angle, values?.angleOther).replace(/°|degree|degrees|deg|d$/gi, "").trim();
  const angParsed = parseNum(rawAngle);
  if (angParsed === null || angParsed <= 0) return { error: "size missing: angle" };
  const angDeg = Math.max(10, Math.min(180, angParsed));
  const angRad = (angDeg * Math.PI) / 180;

  const s1Raw = normalizeInchKey(values?.size1, values?.size1Other);
  const s2Raw = normalizeInchKey(values?.size2, values?.size2Other);
  const effS1 = s1Raw || s2Raw || "2";
  const effS2 = s2Raw || effS1;

  const e1 = cleanStr(values?.end1).toUpperCase();
  const e2 = cleanStr(values?.end2).toUpperCase() || e1;
  const sch = normalizeScheduleKey(values?.schedule, values?.scheduleOther) || "SCH40";

  const od1 = inchToOdMm(effS1);
  const od2 = inchToOdMm(effS2);
  const p1 = calcPipeRadii(od1, scheduleWallMm(od1, sch));
  const p2 = calcPipeRadii(od2, scheduleWallMm(od2, sch));
  const mat = fittingMaterial(values?.material, values?.materialOther);

  const maxR = Math.max(p1.rOut, p2.rOut);
  const R = Math.max(maxR * 2.5, 42);
  const ext1 = Math.max(p1.rOut * 0.45, 10);
  const ext2 = Math.max(p2.rOut * 0.45, 10);

  const lines: string[] = [`units("mm")`];
  const adds: string[] = [];
  const cuts: string[] = [];

  const equalEnds = Math.abs(p1.rOut - p2.rOut) < 0.05 && Math.abs(p1.rIn - p2.rIn) < 0.05;
  const m2x = R - R * Math.cos(angRad) + ext2 * Math.sin(angRad);
  const m2z = R * Math.sin(angRad) + ext2 * Math.cos(angRad);

  if (equalEnds) {
    const arcSteps = Math.max(12, Math.round((angDeg / 90) * 16));
    const arcPts: string[] = [];
    for (let k = 0; k <= arcSteps; k++) {
      const th = (angRad * k) / arcSteps;
      arcPts.push(`(${f(R - R * Math.cos(th))}, 0, ${f(R * Math.sin(th))})`);
    }
    const iExt1 = ext1 + 3;
    const iExt2 = ext2 + 3;
    const im2x = R - R * Math.cos(angRad) + iExt2 * Math.sin(angRad);
    const im2z = R * Math.sin(angRad) + iExt2 * Math.cos(angRad);

    lines.push(`def _ring(r, n=40) = [(r*cos(2*pi*i/n), r*sin(2*pi*i/n)) for i in range(n)]`);
    lines.push(`_arc_o = [(0,0,${f(-ext1)}), ${arcPts.join(", ")}, (${f(m2x)}, 0, ${f(m2z)})]`);
    lines.push(`_arc_i = [(0,0,${f(-iExt1)}), ${arcPts.join(", ")}, (${f(im2x)}, 0, ${f(im2z)})]`);
    lines.push(`_body = sweep(_ring(${f(p1.rOut)}), _arc_o)`);
    lines.push(`_bore = sweep(_ring(${f(p1.rIn)}), _arc_i)`);
    cuts.push("_bore");
  } else {
    const segs = 28;
    const N = 8;
    lines.push(`_o_s = cyl(${f(p1.rOut)}, ${f(ext1 + 1)}, segs=${segs}, z0=${f(-ext1)})`);
    lines.push(`_i_s = cyl(${f(p1.rIn)}, ${f(ext1 + 4)}, segs=${segs}, z0=${f(-ext1 - 2)})`);
    cuts.push("_i_s");

    for (let k = 0; k < N; k++) {
      const t0 = k / N;
      const t1 = (k + 1) / N;
      const th0 = angRad * t0;
      const th1 = angRad * t1;
      const x0 = R - R * Math.cos(th0), z0 = R * Math.sin(th0);
      const x1 = R - R * Math.cos(th1), z1 = R * Math.sin(th1);
      const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
      const segLen = Math.hypot(x1 - x0, z1 - z0) + 0.5;
      const midDeg = ((th0 + th1) / 2) * (180 / Math.PI);
      const raO = p1.rOut + (p2.rOut - p1.rOut) * t0;
      const rbO = p1.rOut + (p2.rOut - p1.rOut) * t1;
      const raI = p1.rIn + (p2.rIn - p1.rIn) * t0;
      const rbI = p1.rIn + (p2.rIn - p1.rIn) * t1;

      lines.push(`_ok${k} = cone(${f(raO)}, ${f(rbO)}, ${f(segLen)}, segs=${segs}, at=(0,0,${f(-segLen / 2)})) | rot(0,${f(midDeg)},0) | move(${f(mx)},0,${f(mz)})`);
      lines.push(`_sp${k} = sphere(${f(rbO)}, segs=18, at=(${f(x1)},0,${f(z1)}))`);
      lines.push(`_ik${k} = cone(${f(raI)}, ${f(rbI)}, ${f(segLen + 0.8)}, segs=${segs}, at=(0,0,${f(-(segLen + 0.8) / 2)})) | rot(0,${f(midDeg)},0) | move(${f(mx)},0,${f(mz)})`);
      lines.push(`_si${k} = sphere(${f(rbI)}, segs=18, at=(${f(x1)},0,${f(z1)}))`);
      adds.push(`_ok${k}`, `_sp${k}`);
      cuts.push(`_ik${k}`, `_si${k}`);
    }

    const ex = R - R * Math.cos(angRad), ez = R * Math.sin(angRad);
    lines.push(`_o_e = cyl(${f(p2.rOut)}, ${f(ext2 + 1)}, segs=${segs}, z0=-1) | rot(0,${f(angDeg)},0) | move(${f(ex)},0,${f(ez)})`);
    lines.push(`_i_e = cyl(${f(p2.rIn)}, ${f(ext2 + 4)}, segs=${segs}, z0=-1) | rot(0,${f(angDeg)},0) | move(${f(ex)},0,${f(ez)})`);
    adds.push("_o_e");
    cuts.push("_i_e");
  }

  const mod1 = buildFemaleEndModifiers("e1", p1.rOut, p1.rIn, p1.wall, e1, "", [0, 0, -ext1], [0, 180, 0], equalEnds ? 36 : 28);
  const mod2 = buildFemaleEndModifiers("e2", p2.rOut, p2.rIn, p2.wall, e2, "", [m2x, 0, m2z], [0, angDeg, 0], equalEnds ? 36 : 28);

  lines.push(...mod1.defs, ...mod2.defs);

  let expr = equalEnds ? "_body" : "_o_s";
  for (const a of adds) expr += ` | add(${a})`;
  for (const a of mod1.adds) expr += ` | add(${a})`;
  for (const a of mod2.adds) expr += ` | add(${a})`;
  for (const c of cuts) expr += ` | cut(${c})`;
  for (const c of mod1.cuts) expr += ` | cut(${c})`;
  for (const c of mod2.cuts) expr += ` | cut(${c})`;

  lines.push(`elbow = ${expr} | ${mat}`);
  return { code: lines.join("\n") };
}

export function translateTee(values: any): { code?: string; error?: string } {
  const matCode = normalizeFittingMaterialCode(values?.material, values?.materialOther);
  if (!matCode) return { error: "size missing: material" };

  const special = resolveChoiceRaw(values?.special, values?.specialOther).toUpperCase();
  const s1Raw = normalizeInchKey(values?.size1, values?.size1Other);
  const s2Raw = normalizeInchKey(values?.size2, values?.size2Other);
  const s3Raw = normalizeInchKey(values?.size3, values?.size3Other);

  const effS1 = s1Raw || "2";
  const effS2 = s2Raw || effS1;
  const effS3 = s3Raw || effS1;

  const e1 = cleanStr(values?.end1).toUpperCase();
  const e2 = cleanStr(values?.end2).toUpperCase() || e1;
  const e3 = cleanStr(values?.end3).toUpperCase() || e1;
  const threadStr = resolveChoiceRaw(values?.thread, values?.threadOther).toUpperCase();
  const sch = normalizeScheduleKey(values?.schedule, values?.scheduleOther) || "SCH40";

  const od1 = inchToOdMm(effS1);
  const od2 = inchToOdMm(effS2);
  const od3 = inchToOdMm(effS3);

  const p1 = calcPipeRadii(od1, scheduleWallMm(od1, sch));
  const p2 = calcPipeRadii(od2, scheduleWallMm(od2, sch));
  const p3 = calcPipeRadii(od3, scheduleWallMm(od3, sch));
  const mat = fittingMaterial(values?.material, values?.materialOther);

  const maxR = Math.max(p1.rOut, p2.rOut, p3.rOut);
  const segs = 40;
  const lines: string[] = [`units("mm")`];
  const adds: string[] = [];
  const cuts: string[] = [];

  if (special === "CRN") {
    const armLen = Math.max(maxR * 2.4, 48);
    lines.push(`_c = sphere(${f(maxR * 1.04)}, segs=28, at=(0,0,0))`);
    lines.push(`_o1 = cyl(${f(p1.rOut)}, ${f(armLen)}, segs=${segs}, z0=0) | rot(0,90,0)`);
    lines.push(`_o2 = cyl(${f(p2.rOut)}, ${f(armLen)}, segs=${segs}, z0=0) | rot(-90,0,0)`);
    lines.push(`_o3 = cyl(${f(p3.rOut)}, ${f(armLen)}, segs=${segs}, z0=0)`);

    const minInnerR = Math.min(p1.rIn, p2.rIn, p3.rIn);
    lines.push(`_ci = sphere(${f(minInnerR)}, segs=24, at=(0,0,0))`);
    lines.push(`_i1 = cyl(${f(p1.rIn)}, ${f(armLen + 4)}, segs=${segs}, z0=-1) | rot(0,90,0)`);
    lines.push(`_i2 = cyl(${f(p2.rIn)}, ${f(armLen + 4)}, segs=${segs}, z0=-1) | rot(-90,0,0)`);
    lines.push(`_i3 = cyl(${f(p3.rIn)}, ${f(armLen + 4)}, segs=${segs}, z0=-1)`);

    adds.push("_o1", "_o2", "_o3");
    cuts.push("_ci", "_i1", "_i2", "_i3");

    const m1 = buildFemaleEndModifiers("t1", p1.rOut, p1.rIn, p1.wall, e1, threadStr, [armLen, 0, 0], [0, 90, 0], 32);
    const m2 = buildFemaleEndModifiers("t2", p2.rOut, p2.rIn, p2.wall, e2, threadStr, [0, armLen, 0], [-90, 0, 0], 32);
    const m3 = buildFemaleEndModifiers("t3", p3.rOut, p3.rIn, p3.wall, e3, threadStr, [0, 0, armLen], [0, 0, 0], 32);
    lines.push(...m1.defs, ...m2.defs, ...m3.defs);
    adds.push(...m1.adds, ...m2.adds, ...m3.adds);
    cuts.push(...m1.cuts, ...m2.cuts, ...m3.cuts);

    let expr = "_c";
    for (const a of adds) expr += ` | add(${a})`;
    for (const c of cuts) expr += ` | cut(${c})`;
    lines.push(`tee = ${expr} | ${mat}`);
    return { code: lines.join("\n") };
  }

  const branchTiltDeg = special === "LAT" ? 45 : special === "VAR" ? 30 : 0;
  const branchRad = (branchTiltDeg * Math.PI) / 180;
  const halfRun = Math.max(maxR * 2.6, p3.rOut * 2.2 + 18, 52) + (special === "LAT" ? p3.rOut * 0.65 : 0);
  const branchLen = Math.max(maxR * 2.6, 52) + (special === "LAT" ? maxR * 0.6 : 0);

  // Run left (-X)
  lines.push(`_o1 = cyl(${f(p1.rOut)}, ${f(halfRun)}, segs=${segs}, z0=0) | rot(0,-90,0)`);
  lines.push(`_i1 = cyl(${f(p1.rIn)}, ${f(halfRun + 4)}, segs=${segs}, z0=-2) | rot(0,-90,0)`);

  // Run right (+X): match p2 smoothly if unequal to p1
  if (Math.abs(p1.rOut - p2.rOut) < 0.05 && Math.abs(p1.rIn - p2.rIn) < 0.05) {
    lines.push(`_o2 = cyl(${f(p2.rOut)}, ${f(halfRun + 2)}, segs=${segs}, z0=-2) | rot(0,90,0)`);
    lines.push(`_i2 = cyl(${f(p2.rIn)}, ${f(halfRun + 4)}, segs=${segs}, z0=-2) | rot(0,90,0)`);
  } else {
    const transStart = Math.max(p3.rOut * 0.75, 10);
    const transEnd = Math.min(halfRun - 10, transStart + Math.max(Math.abs(p1.rOut - p2.rOut) * 1.6, 16));
    lines.push(
      `_o2 = revolve([(0,-2), (${f(p1.rOut)},-2), (${f(p1.rOut)},${f(transStart)}), (${f(p2.rOut)},${f(transEnd)}), (${f(p2.rOut)},${f(halfRun)}), (0,${f(halfRun)})], segs=${segs}) | rot(0,90,0)`
    );
    lines.push(
      `_i2 = revolve([(0,-2), (${f(p1.rIn)},-2), (${f(p1.rIn)},${f(transStart)}), (${f(p2.rIn)},${f(transEnd)}), (${f(p2.rIn)},${f(halfRun + 3)}), (0,${f(halfRun + 3)})], segs=${segs}) | rot(0,90,0)`
    );
  }

  // Branch (+Z rotated toward +X by branchTiltDeg)
  lines.push(`_o3 = cyl(${f(p3.rOut)}, ${f(branchLen)}, segs=${segs}, z0=0) | rot(0,${f(branchTiltDeg)},0)`);
  lines.push(`_i3 = cyl(${f(p3.rIn)}, ${f(branchLen + 4)}, segs=${segs}, z0=-2) | rot(0,${f(branchTiltDeg)},0)`);
  adds.push("_o2", "_o3");
  cuts.push("_i1", "_i2", "_i3");

  if (special === "SWP") {
    const Rswp = Math.max(p3.rOut * 1.4, 24);
    const rSwpStr = f(Rswp);
    lines.push(`def _swp_r(r, n=28) = [(r*cos(2*pi*i/n), r*sin(2*pi*i/n)) for i in range(n)]`);
    lines.push(`_swp_o = sweep(_swp_r(${f(p3.rOut * 0.96)}), [(${rSwpStr} - ${rSwpStr}*cos(0.5*pi*k/16), 0, ${rSwpStr} - ${rSwpStr}*sin(0.5*pi*k/16)) for k in range(17)])`);
    lines.push(`_swp_i = sweep(_swp_r(${f(p3.rIn * 0.96)}), [(${rSwpStr} - ${rSwpStr}*cos(0.5*pi*k/16), 0, ${rSwpStr} - ${rSwpStr}*sin(0.5*pi*k/16)) for k in range(17)])`);
    adds.push("_swp_o");
    cuts.push("_swp_i");
  }

  const m1 = buildFemaleEndModifiers("t1", p1.rOut, p1.rIn, p1.wall, e1, threadStr, [-halfRun, 0, 0], [0, -90, 0], 32);
  const m2 = buildFemaleEndModifiers("t2", p2.rOut, p2.rIn, p2.wall, e2, threadStr, [halfRun, 0, 0], [0, 90, 0], 32);
  const m3 = buildFemaleEndModifiers(
    "t3",
    p3.rOut,
    p3.rIn,
    p3.wall,
    e3,
    threadStr,
    [branchLen * Math.sin(branchRad), 0, branchLen * Math.cos(branchRad)],
    [0, branchTiltDeg, 0],
    32
  );

  lines.push(...m1.defs, ...m2.defs, ...m3.defs);
  adds.push(...m1.adds, ...m2.adds, ...m3.adds);
  cuts.push(...m1.cuts, ...m2.cuts, ...m3.cuts);

  let expr = "_o1";
  for (const a of adds) expr += ` | add(${a})`;
  for (const c of cuts) expr += ` | cut(${c})`;
  lines.push(`tee = ${expr} | ${mat}`);
  return { code: lines.join("\n") };
}

export function translateReducer(values: any): { code?: string; error?: string } {
  const matCode = normalizeFittingMaterialCode(values?.material, values?.materialOther);
  if (!matCode) return { error: "size missing: material" };

  const reducerType = cleanStr(values?.reducerType).toUpperCase();
  const isEcc = reducerType === "ECC";

  const s1Raw = normalizeInchKey(values?.size1, values?.size1Other);
  const s2Raw = normalizeInchKey(values?.size2, values?.size2Other);
  const e1Raw = cleanStr(values?.end1).toUpperCase();
  const e2Raw = cleanStr(values?.end2).toUpperCase();
  const threadStr = resolveChoiceRaw(values?.thread, values?.threadOther).toUpperCase();
  const sch = normalizeScheduleKey(values?.schedule, values?.scheduleOther) || "SCH40";

  let big = { end: e1Raw, size: s1Raw };
  let small = { end: e2Raw, size: s2Raw };

  if (!big.size && !small.size) {
    big.size = "3";
    small.size = "2";
  } else if (big.size && !small.size) {
    small.size = stepDownInchSize(big.size);
  } else if (!big.size && small.size) {
    big.size = small.size;
    small.size = stepDownInchSize(big.size);
  } else {
    const v1 = parseInchNumeric(big.size);
    const v2 = parseInchNumeric(small.size);
    if (!isNaN(v1) && !isNaN(v2) && v2 > v1) {
      const tmp = big;
      big = small;
      small = tmp;
    }
  }

  const odBig = inchToOdMm(big.size);
  const odSmall = inchToOdMm(small.size);
  const pBig = calcPipeRadii(odBig, scheduleWallMm(odBig, sch));
  const pSmall = calcPipeRadii(odSmall, scheduleWallMm(odSmall, sch));
  const mat = fittingMaterial(values?.material, values?.materialOther);

  const stub = Math.max(pBig.rOut * 0.48, 16);
  const taperLen = Math.max(Math.abs(pBig.rOut - pSmall.rOut) * 2.5, pBig.rOut * 1.15, 32);
  const halfLen = stub + taperLen / 2;
  const xTaper0 = -taperLen / 2;
  const xTaper1 = taperLen / 2;
  const segs = 48;

  const lines: string[] = [`units("mm")`];
  const adds: string[] = [];
  const cuts: string[] = [];
  let smallZOff = 0;

  if (!isEcc) {
    lines.push(
      `_body = revolve([(${f(pBig.rIn)},${f(-halfLen)}), (${f(pBig.rOut)},${f(-halfLen)}), (${f(pBig.rOut)},${f(xTaper0)}), (${f(pSmall.rOut)},${f(xTaper1)}), (${f(pSmall.rOut)},${f(halfLen)}), (${f(pSmall.rIn)},${f(halfLen)}), (${f(pSmall.rIn)},${f(xTaper1)}), (${f(pBig.rIn)},${f(xTaper0)})], segs=${segs}) | rot(0,90,0)`
    );
  } else {
    smallZOff = -(pBig.rOut - pSmall.rOut);
    // loft expects Z-ordered cross sections; in Sculta rot(0,90,0) maps +Z -> +X and -X -> +Z, so offsetting Y in 2D profile or X before rot:
    // rot(0,90,0): (x, y, z) -> (z, y, -x), so to shift -Z downward after rot(0,90,0), shift +X in pre-rotated loft!
    const xShift = -smallZOff;
    lines.push(`def _c(r, dx=0, n=48) = [(r*cos(2*pi*i/n) + dx, r*sin(2*pi*i/n)) for i in range(n)]`);
    lines.push(`_o1 = cyl(${f(pBig.rOut)}, ${f(stub + 1)}, segs=${segs}, z0=${f(-halfLen)}) | rot(0,90,0)`);
    lines.push(`_o2 = loft([(${f(xTaper0)}, _c(${f(pBig.rOut)}, 0)), (${f(xTaper1)}, _c(${f(pSmall.rOut)}, ${f(xShift)}))], segs=${segs}) | rot(0,90,0)`);
    lines.push(`_o3 = cyl(${f(pSmall.rOut)}, ${f(stub + 1)}, segs=${segs}, z0=${f(xTaper1 - 1)}) | rot(0,90,0) | move(0,0,${f(smallZOff)})`);
    lines.push(`_i1 = cyl(${f(pBig.rIn)}, ${f(stub + 4)}, segs=${segs}, z0=${f(-halfLen - 2)}) | rot(0,90,0)`);
    lines.push(`_i2 = loft([(${f(xTaper0 - 1)}, _c(${f(pBig.rIn)}, 0)), (${f(xTaper1 + 1)}, _c(${f(pSmall.rIn)}, ${f(xShift)}))], segs=${segs}) | rot(0,90,0)`);
    lines.push(`_i3 = cyl(${f(pSmall.rIn)}, ${f(stub + 4)}, segs=${segs}, z0=${f(xTaper1 - 1)}) | rot(0,90,0) | move(0,0,${f(smallZOff)})`);
    adds.push("_o2", "_o3");
    cuts.push("_i1", "_i2", "_i3");
  }

  const m1 = buildFemaleEndModifiers("r1", pBig.rOut, pBig.rIn, pBig.wall, big.end, threadStr, [-halfLen, 0, 0], [0, -90, 0], 36);
  const m2 = buildFemaleEndModifiers("r2", pSmall.rOut, pSmall.rIn, pSmall.wall, small.end, threadStr, [halfLen, 0, smallZOff], [0, 90, 0], 36);
  lines.push(...m1.defs, ...m2.defs);
  adds.push(...m1.adds, ...m2.adds);
  cuts.push(...m1.cuts, ...m2.cuts);

  let expr = isEcc ? "_o1" : "_body";
  for (const a of adds) expr += ` | add(${a})`;
  for (const c of cuts) expr += ` | cut(${c})`;
  lines.push(`reducer = ${expr} | ${mat}`);
  return { code: lines.join("\n") };
}

export function translateNipple(values: any): { code?: string; error?: string } {
  const matCode = normalizeFittingMaterialCode(values?.material, values?.materialOther);
  if (!matCode) return { error: "size missing: material" };

  let nippleType = resolveChoiceRaw(values?.type, values?.typeOther).toUpperCase();
  if (nippleType === "NONE" || nippleType === "PLAIN") nippleType = "";
  const isHex = nippleType === "HEX";
  const isBarrelOrExt = nippleType === "BARREL" || nippleType === "EXTENSION";

  const s1Raw = normalizeInchKey(values?.size1, values?.size1Other);
  const s2Raw = normalizeInchKey(values?.size2, values?.size2Other);
  const e1Raw = isHex ? "THD" : cleanStr(values?.end1).toUpperCase();
  const e2Raw = isHex ? "THD" : cleanStr(values?.end2).toUpperCase();
  let threadStr = resolveChoiceRaw(values?.thread, values?.threadOther).toUpperCase();
  if (threadStr.includes("CONICAL")) threadStr = "BSPT";
  const classSch = normalizeScheduleKey(values?.classOrSch, values?.classOrSchOther) || "SCH40";

  let left = { end: e1Raw, size: s1Raw };
  let right = { end: e2Raw, size: s2Raw };

  if (!left.size && !right.size) {
    left.size = "2";
    right.size = nippleType === "REDUCING" ? "1" : "2";
  } else if (left.size && !right.size) {
    right.size = nippleType === "REDUCING" ? stepDownInchSize(left.size) : left.size;
  } else if (!left.size && right.size) {
    left.size = right.size;
    right.size = nippleType === "REDUCING" ? stepDownInchSize(left.size) : left.size;
  } else {
    const v1 = parseInchNumeric(left.size);
    const v2 = parseInchNumeric(right.size);
    if (!isNaN(v1) && !isNaN(v2) && v2 > v1) {
      const tmp = left;
      left = right;
      right = tmp;
    }
  }

  const odLeft = inchToOdMm(left.size);
  const odRight = inchToOdMm(right.size);
  const pLeft = calcPipeRadii(odLeft, scheduleWallMm(odLeft, classSch));
  const pRight = calcPipeRadii(odRight, scheduleWallMm(odRight, classSch));
  const mat = fittingMaterial(values?.material, values?.materialOther);

  const isReducing = nippleType === "REDUCING" || Math.abs(pLeft.rOut - pRight.rOut) > 0.2;
  const parsedLen = isBarrelOrExt ? parseNum(values?.length) : null;
  let totalLen = parsedLen !== null && parsedLen > 0
    ? Math.max(40, Math.min(800, parsedLen))
    : isBarrelOrExt
      ? Math.max(120, Math.max(odLeft, odRight) * 2.4)
      : isReducing
        ? Math.max(70, Math.max(odLeft, odRight) * 1.6)
        : Math.max(55, Math.max(odLeft, odRight) * 1.45);

  const halfL = totalLen / 2;
  const leftThreaded = isHex || isThreadedEnd(left.end, threadStr);
  const rightThreaded = isHex || isThreadedEnd(right.end, threadStr);
  const leftBevel = !isHex && isWeldEnd(left.end);
  const rightBevel = !isHex && isWeldEnd(right.end);

  const makeMaleSpecs = (p: { rOut: number; rIn: number; wall: number }, threaded: boolean) => {
    const tDepth = Math.max(0.65, Math.min(2.0, p.wall * 0.42, p.rOut * 0.055));
    const pitch = Math.max(1.2, Math.min(3.0, tDepth * 1.45));
    const targetLen = Math.min(totalLen * 0.34, Math.max(10, p.rOut * 0.55));
    const turns = threaded ? Math.max(3, Math.min(16, Math.floor(targetLen / pitch))) : 0;
    const thdLen = turns * pitch;
    const rMinor = Math.max(p.rIn + 0.5, p.rOut - tDepth);
    return { tDepth, pitch, turns, thdLen, rMinor };
  };

  const tL = makeMaleSpecs(pLeft, leftThreaded);
  const tR = makeMaleSpecs(pRight, rightThreaded);
  const minPipeLen = (leftThreaded ? tL.thdLen : 0) + (rightThreaded ? tR.thdLen : 0) + (isHex ? Math.max(12, totalLen * 0.25) : 12);
  if (totalLen < minPipeLen) {
    totalLen = minPipeLen;
  }
  const hL = totalLen / 2;
  const segs = 48;

  const lines: string[] = [`units("mm")`];
  const adds: string[] = [];
  const cuts: string[] = [];

  if (!isReducing) {
    const rO = pLeft.rOut;
    const rI = pLeft.rIn;
    const xLPlain = leftThreaded ? -hL + tL.thdLen : -hL;
    const xRPlain = rightThreaded ? hL - tR.thdLen : hL;
    const rLeftEnd = leftThreaded ? tL.rMinor : rO;
    const rRightEnd = rightThreaded ? tR.rMinor : rO;

    const pts: string[] = [];
    if (leftThreaded) {
      pts.push(`(${f(rLeftEnd)},${f(-hL)})`, `(${f(rLeftEnd)},${f(xLPlain + 0.2)})`, `(${f(rO)},${f(xLPlain)})`);
    } else if (leftBevel) {
      const bLen = Math.max(1.5, Math.min(6, pLeft.wall * 0.8));
      const bRad = Math.max(rI + 0.5, rO - pLeft.wall * 0.55);
      pts.push(`(${f(bRad)},${f(-hL)})`, `(${f(rO)},${f(-hL + bLen)})`);
    } else {
      pts.push(`(${f(rO)},${f(-hL)})`);
    }

    if (rightThreaded) {
      pts.push(`(${f(rO)},${f(xRPlain)})`, `(${f(rRightEnd)},${f(xRPlain - 0.2)})`, `(${f(rRightEnd)},${f(hL)})`);
    } else if (rightBevel) {
      const bLen = Math.max(1.5, Math.min(6, pRight.wall * 0.8));
      const bRad = Math.max(rI + 0.5, rO - pRight.wall * 0.55);
      pts.push(`(${f(rO)},${f(hL - bLen)})`, `(${f(bRad)},${f(hL)})`);
    } else {
      pts.push(`(${f(rO)},${f(hL)})`);
    }
    pts.push(`(${f(rI)},${f(hL)})`, `(${f(rI)},${f(-hL)})`);

    lines.push(`_core = revolve([${pts.join(", ")}], segs=${segs}) | rot(0,90,0)`);
    if (isHex) {
      const hexW = Math.max(10, Math.min(28, totalLen * 0.24));
      const acrossFlats = rO * 2 + Math.max(6, rO * 0.42);
      const Rhex = acrossFlats / Math.sqrt(3);
      lines.push(
        `_h_round = revolve([(0,${f(-hexW / 2)}), (${f(acrossFlats * 0.48)},${f(-hexW / 2)}), (${f(Rhex + 0.1)},${f(-hexW * 0.36)}), (${f(Rhex + 0.1)},${f(hexW * 0.36)}), (${f(acrossFlats * 0.48)},${f(hexW / 2)}), (0,${f(hexW / 2)})], segs=48)`
      );
      lines.push(`_hex = cyl(${f(Rhex)}, ${f(hexW)}, segs=6, at=(0,0,0)) | intersect(_h_round) | rot(0,90,0)`);
      adds.push("_hex");
    }
    lines.push(`_bore = cyl(${f(rI)}, ${f(totalLen + 4)}, segs=${segs}, axis=x, at=(0,0,0))`);
    cuts.push("_bore");
  } else {
    const segLenL = Math.max(tL.thdLen + 6, totalLen * 0.36);
    const segLenR = Math.max(tR.thdLen + 6, totalLen * 0.36);
    const xT0 = -hL + segLenL;
    const xT1 = hL - segLenR;
    const xLPlain = leftThreaded ? -hL + tL.thdLen : -hL;
    const xRPlain = rightThreaded ? hL - tR.thdLen : hL;

    const rLeftEnd = leftThreaded ? tL.rMinor : pLeft.rOut;
    const rRightEnd = rightThreaded ? tR.rMinor : pRight.rOut;
    const pts: string[] = [];

    if (leftThreaded) {
      pts.push(`(${f(rLeftEnd)},${f(-hL)})`, `(${f(rLeftEnd)},${f(xLPlain + 0.2)})`, `(${f(pLeft.rOut)},${f(xLPlain)})`);
    } else if (leftBevel) {
      const bLen = Math.max(1.5, Math.min(6, pLeft.wall * 0.8));
      const bRad = Math.max(pLeft.rIn + 0.5, pLeft.rOut - pLeft.wall * 0.55);
      pts.push(`(${f(bRad)},${f(-hL)})`, `(${f(pLeft.rOut)},${f(-hL + bLen)})`);
    } else {
      pts.push(`(${f(pLeft.rOut)},${f(-hL)})`);
    }

    pts.push(`(${f(pLeft.rOut)},${f(xT0)})`, `(${f(pRight.rOut)},${f(xT1)})`);

    if (rightThreaded) {
      pts.push(`(${f(pRight.rOut)},${f(xRPlain)})`, `(${f(rRightEnd)},${f(xRPlain - 0.2)})`, `(${f(rRightEnd)},${f(hL)})`);
    } else if (rightBevel) {
      const bLen = Math.max(1.5, Math.min(6, pRight.wall * 0.8));
      const bRad = Math.max(pRight.rIn + 0.5, pRight.rOut - pRight.wall * 0.55);
      pts.push(`(${f(pRight.rOut)},${f(hL - bLen)})`, `(${f(bRad)},${f(hL)})`);
    } else {
      pts.push(`(${f(pRight.rOut)},${f(hL)})`);
    }

    pts.push(`(${f(pRight.rIn)},${f(hL)})`, `(${f(pRight.rIn)},${f(xT1)})`, `(${f(pLeft.rIn)},${f(xT0)})`, `(${f(pLeft.rIn)},${f(-hL)})`);
    lines.push(`_core = revolve([${pts.join(", ")}], segs=${segs}) | rot(0,90,0)`);
    lines.push(`_bore_l = cyl(${f(pLeft.rIn)}, ${f(segLenL + 2)}, segs=${segs}, z0=${f(-hL - 2)}) | rot(0,90,0)`);
    lines.push(`_bore_r = cyl(${f(pRight.rIn)}, ${f(segLenR + 2)}, segs=${segs}, z0=${f(xT1)}) | rot(0,90,0)`);
    cuts.push("_bore_l", "_bore_r");
  }

  if (leftThreaded) {
    lines.push(
      `_tl = thread(${f(tL.rMinor)}, ${f(pLeft.rOut)}, ${f(tL.pitch)}, ${tL.turns}, segs=24) | align_z0(0) | rot(0,90,0) | move(${f(-hL)},0,0)`
    );
    adds.push("_tl");
  }
  if (rightThreaded) {
    lines.push(
      `_tr = thread(${f(tR.rMinor)}, ${f(pRight.rOut)}, ${f(tR.pitch)}, ${tR.turns}, segs=24) | align_z0(0) | rot(0,-90,0) | move(${f(hL)},0,0)`
    );
    adds.push("_tr");
  }

  let expr = "_core";
  for (const a of adds) expr += ` | add(${a})`;
  for (const c of cuts) expr += ` | cut(${c})`;
  lines.push(`nipple = ${expr} | ${mat}`);
  return { code: lines.join("\n") };
}
