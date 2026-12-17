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
