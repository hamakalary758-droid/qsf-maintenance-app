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

function sleeveMaterial(materialCode?: string): string {
  return steelMaterial(materialCode)
    .replace(`mat("steel"`, `mat("sleeve"`)
    .replace(/\)$/, `, opacity=0.38)`);
}

function translateFoundationBolt(
  d: number,
  L: number,
  P: number,
  threadMode: BoltThreadMode,
  mat: string,
  shapeRaw: any,
  withNut: boolean,
  materialCode?: string
) {
  const shape = String(shapeRaw || "").trim().toUpperCase();
  if (!shape) {
    return { error: "shape missing: please select a shape (J, L, STRAIGHT, or SLEEVE)" };
  }
  if (shape !== "J" && shape !== "L" && shape !== "STRAIGHT" && shape !== "SLEEVE") {
    return { error: "shape unsupported: " + shape };
  }

  const r = d / 2;
  const coreR = Math.max(0.2, r - 0.55 * P);
  const ch = Math.min(0.5 * P, r * 0.45, L * 0.05);

  const isPlateShape = shape === "STRAIGHT" || shape === "SLEEVE";
  const plateH = isPlateShape ? Math.min(0.5 * d, Math.max(2, d * 0.5)) : 0;
  const plateW = isPlateShape ? Math.max(d * 3.5, d + 20) : 0;

  // Centerline bend radius strictly larger than rod diameter d for smooth miter-free sweeps
  const bendR = shape === "J"
    ? 1.6 * d
    : shape === "L"
      ? 1.5 * d
      : 0;
  const rodStartZ = isPlateShape ? plateH : (r + bendR);

  // Reject lengths too short to fit the bend/plate plus a usable top shaft/thread
  const minRodLen = Math.max(1.5 * d, 3 * P + ch);
  const minLen = rodStartZ + minRodLen;
  if (L < minLen) {
    return {
      error: "length too short for " + shape + " foundation bolt M" + d + " (minimum " + Math.ceil(minLen) + " mm)"
    };
  }

  const nutH = Math.min(0.8 * d, Math.max(1.2, (L - rodStartZ) * 0.35));
  const washThk = Math.min(0.15 * d, Math.max(0.5, (L - rodStartZ) * 0.08));
  const stickOut = Math.min(0.5 * d, Math.max(0.8, (L - rodStartZ) * 0.1));
  const nutZ0 = Math.max(rodStartZ + washThk + 0.2, L - stickOut - nutH);
  const washZ0 = Math.max(rodStartZ + 0.1, nutZ0 - washThk);

  const availRod = Math.max(2 * P, L - ch - rodStartZ);
  let targetThreadLen = Math.min(availRod, Math.max(3.5 * d, Math.min(60 * P, L * 0.22)));
  if (threadMode === "qtr") {
    targetThreadLen = Math.min(availRod, Math.max(2 * P, L * 0.22));
  } else if (threadMode === "half") {
    targetThreadLen = Math.min(availRod, Math.max(2 * P, L * 0.45));
  }
  if (withNut) {
    const minForNut = (L - ch) - (washZ0 - Math.max(0.5 * d, P * 2));
    targetThreadLen = Math.min(availRod, Math.max(targetThreadLen, minForNut));
  }

  const maxTurns = Math.min(60, Math.max(2, Math.floor(availRod / P)));
  const turns = Math.min(maxTurns, Math.max(2, Math.floor(targetThreadLen / P)));
  const T = turns * P;
  const threadZ1 = L - ch;
  const threadZ0 = Math.max(rodStartZ + 0.1, threadZ1 - T);
  const plainTop = Math.min(L - ch, threadZ0 + Math.min(0.25, P * 0.2));
  const topCapZ0 = Math.max(threadZ0, threadZ1 - Math.min(0.2, P * 0.2));

  // Deduplicate any consecutive near-identical points before formatting for sweep()
  const formatPath = (rawPts: [number, number, number][]): string => {
    const clean: [number, number, number][] = [];
    for (const p of rawPts) {
      if (clean.length === 0) {
        clean.push(p);
      } else {
        const prev = clean[clean.length - 1];
        const dist = Math.hypot(p[0] - prev[0], p[1] - prev[1], p[2] - prev[2]);
        if (dist > 1e-3) {
          clean.push(p);
        }
      }
    }
    return clean.map(([x, y, z]) => `(${f(x)},${f(y)},${f(z)})`).join(", ");
  };

  const lines: string[] = [`units("mm")`];
  const mergeParts: string[] = [];
  let needSeparatePlain = isPlateShape;

  if (shape === "J") {
    const bendCenterZ = rodStartZ;
    const nArc = 20;
    const rawPts: [number, number, number][] = [];
    const straightRise = plainTop - bendCenterZ;
    const includeVertical = straightRise >= 0.75 * d;

    if (includeVertical) {
      // Single long vertical segment meeting the arc tangentially (no extra transition point)
      rawPts.push([0, 0, plainTop]);
      for (let i = 0; i <= nArc; i++) {
        const a = Math.PI + (Math.PI * i) / nArc;
        rawPts.push([bendR + bendR * Math.cos(a), 0, bendCenterZ + bendR * Math.sin(a)]);
      }
    } else {
      needSeparatePlain = true;
      for (let i = 0; i <= nArc; i++) {
        const a = Math.PI + (Math.PI * i) / nArc;
        rawPts.push([bendR + bendR * Math.cos(a), 0, bendCenterZ + bendR * Math.sin(a)]);
      }
    }

    const hookStraight = Math.min(threadZ0 - bendCenterZ - 0.5, Math.max(1.2 * d, bendR * 0.9));
    if (hookStraight >= 0.8 * d) {
      rawPts.push([2 * bendR, 0, bendCenterZ + hookStraight]);
    }

    lines.push(`def _f_ring(r, n=28) = [(r*cos(2*pi*i/n), r*sin(2*pi*i/n)) for i in range(n)]`);
    lines.push(`_hook = sweep(_f_ring(${f(r)}), [${formatPath(rawPts)}])`);
    mergeParts.push(`_hook`);
  } else if (shape === "L") {
    const bendCenterZ = rodStartZ;
    const nArc = 12;
    const rawPts: [number, number, number][] = [];
    const straightRise = plainTop - bendCenterZ;
    const includeVertical = straightRise >= 0.75 * d;

    if (includeVertical) {
      // Single long vertical segment meeting the 90-degree arc tangentially (no extra transition point)
      rawPts.push([0, 0, plainTop]);
      for (let i = 0; i <= nArc; i++) {
        const a = Math.PI + (0.5 * Math.PI * i) / nArc;
        rawPts.push([bendR + bendR * Math.cos(a), 0, bendCenterZ + bendR * Math.sin(a)]);
      }
    } else {
      needSeparatePlain = true;
      for (let i = 0; i <= nArc; i++) {
        const a = Math.PI + (0.5 * Math.PI * i) / nArc;
        rawPts.push([bendR + bendR * Math.cos(a), 0, bendCenterZ + bendR * Math.sin(a)]);
      }
    }

    const legLen = Math.max(d, Math.min(Math.max(3.0 * d, L * 0.14), L * 0.35));
    rawPts.push([bendR + legLen, 0, r]);

    lines.push(`def _f_ring(r, n=28) = [(r*cos(2*pi*i/n), r*sin(2*pi*i/n)) for i in range(n)]`);
    lines.push(`_bend = sweep(_f_ring(${f(r)}), [${formatPath(rawPts)}])`);
    mergeParts.push(`_bend`);
  } else {
    lines.push(`_plate = box(${f(plateW)}, ${f(plateW)}, ${f(plateH)}, at=(0,0,${f(plateH / 2)}))`);
    mergeParts.push(`_plate`);
  }

  if (needSeparatePlain) {
    const plainZ0 = isPlateShape ? Math.max(0.1, plateH * 0.5) : rodStartZ;
    const plainH = Math.max(0.25, plainTop - plainZ0);
    lines.push(`_plain = cyl(${f(r)}, ${f(plainH)}, segs=48, z0=${f(plainZ0)})`);
    mergeParts.push(`_plain`);
  }

  lines.push(`_thread = thread(${f(coreR)}, ${f(r)}, ${f(P)}, ${turns}, segs=36) | align_z0(${f(threadZ0)})`);
  lines.push(`_top = revolve([(0,${f(topCapZ0)}), (${f(r)},${f(topCapZ0)}), (${f(r)},${f(L - ch)}), (${f(r - ch)},${f(L)}), (0,${f(L)})], segs=48)`);
  mergeParts.push(`_thread`, `_top`);

  const boltExpr = mergeParts.reduce((acc, part) => `${acc} | add(${part})`);
  lines.push(`bolt = ${boltExpr} | ${mat}`);

  if (shape === "SLEEVE") {
    const sleeveRi = r * 1.45;
    const sleeveRo = r * 1.85;
    const sleeveZ0 = plateH;
    const maxSleeveTop = withNut
      ? Math.min(threadZ0 - Math.max(d * 0.4, L * 0.02), washZ0 - Math.max(d * 0.6, L * 0.04))
      : Math.min(threadZ0 - Math.max(d * 0.4, L * 0.02), L * 0.72);
    const sleeveH = Math.max(2, Math.min(L * 0.55, maxSleeveTop - sleeveZ0));
    lines.push(`sleeve = pipe(${f(sleeveRo)}, ${f(sleeveRi)}, ${f(sleeveH)}, segs=48, z0=${f(sleeveZ0)}) | ${sleeveMaterial(materialCode)}`);
  }

  if (withNut) {
    const s = WRENCH[d] || d * 1.5;
    const nutR = s / Math.sqrt(3);
    const washRo = 1.1 * d;
    lines.push(`washer = pipe(${f(washRo)}, ${f(r)}, ${f(washThk)}, segs=64, z0=${f(washZ0)}) | ${mat}`);
    lines.push(`_nut_round = revolve([(0,${f(nutZ0)}), (${f(s * 0.48)},${f(nutZ0)}), (${f(nutR + 0.05)},${f(nutZ0 + nutH * 0.14)}), (${f(nutR + 0.05)},${f(nutZ0 + nutH * 0.86)}), (${f(s * 0.48)},${f(nutZ0 + nutH)}), (0,${f(nutZ0 + nutH)})], segs=72)`);
    lines.push(`_nut_hex = cyl(${f(nutR)}, ${f(nutH)}, segs=6, z0=${f(nutZ0)}) | intersect(_nut_round)`);
    lines.push(`_nut_bore = cyl(${f(r)}, ${f(nutH + 0.4)}, segs=64, z0=${f(nutZ0 - 0.2)})`);
    lines.push(`nut = _nut_hex | cut(_nut_bore) | ${mat}`);
  }

  return { code: lines.join("\n") };
}

export function translateBolt(values: any) {
  const rawType = String(values?.type || "HEX").trim().toUpperCase();
  if (rawType === "ANCHOR") {
    return { error: "3D for ANCHOR is coming soon" };
  }
  if (rawType !== "HEX" && rawType !== "ALLEN" && rawType !== "STUD" && rawType !== "WEDGE ANCHOR" && rawType !== "FOUNDATION") {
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
  if (rawType === "FOUNDATION") {
    const withNut = String(values?.withNut || "").trim().toUpperCase() === "YES" || values?.withNut === true;
    return translateFoundationBolt(d, L, P, threadMode, mat, values?.shape, withNut, values?.material);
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
  const typeKey = type.trim().toUpperCase();
  const s = WRENCH[d] || d * 1.5, P = PITCH[d] || d * 0.13, R = s / Math.sqrt(3);
  const k = type === "COUPLING" ? d * 3 : type === "THIN" || type === "JAM" ? d * 0.5 : d * 0.8;
  const mat = steelMaterial(values?.material);
  const rCore = d / 2 - 0.55 * P;
  const rOut = d / 2;

  if (typeKey === "STAR KNOB") {
    const holeType = String(values?.holeType || "").trim().toUpperCase();
    if (holeType !== "BLIND" && holeType !== "THROUGH") {
      return { error: "size missing: hole type" };
    }
    const isBlind = holeType === "BLIND";

    // Classic 6-point rounded star knob dimensions (mm)
    const knobR = Math.max(16, d * 2.1 + 4);
    const lobeAmp = knobR * 0.145;
    const rMean = knobR - lobeAmp;
    const starH = Math.max(8, d * 0.95 + 2);
    const hubR = Math.max(rOut + Math.max(4.5, d * 0.55), knobR * 0.44);
    const hubH = Math.max(5, d * 0.55 + 1.5);
    const totalH = starH + hubH;
    const hubCh = Math.min(1.6, hubH * 0.25, (hubR - rOut) * 0.35);

    // Metal threaded insert sized cleanly around metric thread
    const insertOd = Math.min(hubR - Math.max(1.8, d * 0.18), rOut + Math.max(2.0, d * 0.24));
    const bottomWall = Math.max(3.0, d * 0.35);
    const zInsertBot = isBlind ? bottomWall : -0.05;
    const zInsertTop = totalH + 0.05;
    const insertH = zInsertTop - zInsertBot;
    const zClearBot = isBlind ? bottomWall : -1.0;
    const clearH = totalH - zClearBot + 1.0;

    // Internal metric thread cutter
    const zThdStart = isBlind ? (bottomWall + P * 0.35) : -P;
    const thdSpan = totalH - zThdStart + P;
    const turns = Math.max(3, Math.ceil(thdSpan / P) + 1);

    // Smooth 6-point scalloped star contour (evenly spaced, zero duplicates, no sweep)
    const nPts = 72;
    const starPts: string[] = [];
    for (let i = 0; i < nPts; i++) {
      const ang = (2 * Math.PI * i) / nPts;
      const rad = rMean + lobeAmp * Math.cos(6 * ang);
      starPts.push(`(${f(rad * Math.cos(ang))},${f(rad * Math.sin(ang))})`);
    }

    const blackMat = `mat("knob_black", color=(0.10,0.11,0.12), metallic=0.06, roughness=0.58)`;
    const metalMat = `mat("insert_metal", color=(0.78,0.81,0.84), metallic=0.92, roughness=0.26)`;

    const code = `units("mm")
_star = extrude2d([${starPts.join(", ")}], z0=0, z1=${f(starH)})
_hub = revolve([(0,${f(starH - 0.1)}), (${f(hubR)},${f(starH - 0.1)}), (${f(hubR)},${f(totalH - hubCh)}), (${f(hubR - hubCh)},${f(totalH)}), (0,${f(totalH)})], segs=64)
_pocket = cyl(${f(insertOd)}, ${f(clearH)}, segs=48, z0=${f(zClearBot)})
knob = _star | add(_hub) | cut(_pocket) | ${blackMat}
_ins_body = cyl(${f(insertOd - 0.02)}, ${f(insertH)}, segs=48, z0=${f(zInsertBot)})
_thread = thread(${f(rCore)}, ${f(rOut)}, ${f(P)}, ${turns}, segs=32) | align_z0(${f(zThdStart)})
insert = _ins_body | cut(_thread) | ${metalMat}`;
    return { code };
  }

  if (typeKey === "SLOTTED") {
    const h = d * 1.15;
    const slotH = d * 0.34;
    const slotW = Math.max(0.8, s * 0.16);
    const slotLen = R * 2.4;
    const slotZ = h - slotH / 2 + 0.1;
    const turns = Math.ceil(h / P) + 2;
    const code = `units("mm")
_round = revolve([(0,0), (${f(s * 0.48)},0), (${f(R + 0.05)},${f(h * 0.11)}), (${f(R + 0.05)},${f(h * 0.89)}), (${f(s * 0.48)},${f(h)}), (0,${f(h)})], segs=72)
_body = cyl(${f(R)}, ${f(h)}, segs=6, z0=0) | intersect(_round)
_slot0 = box(${f(slotLen)}, ${f(slotW)}, ${f(slotH + 0.2)}, at=(0,0,${f(slotZ)})) | rot(0,0,30)
_slot1 = box(${f(slotLen)}, ${f(slotW)}, ${f(slotH + 0.2)}, at=(0,0,${f(slotZ)})) | rot(0,0,90)
_slot2 = box(${f(slotLen)}, ${f(slotW)}, ${f(slotH + 0.2)}, at=(0,0,${f(slotZ)})) | rot(0,0,150)
_thread = thread(${f(rCore)}, ${f(rOut)}, ${f(P)}, ${turns}) | align_z0(${f(-P)})
nut = _body | cut(_slot0) | cut(_slot1) | cut(_slot2) | cut(_thread) | ${mat}`;
    return { code };
  }

  if (typeKey === "CASTLE") {
    const totalH = d * 1.25;
    const hexH = d * 0.8;
    const crownH = totalH - hexH;
    const crownR = s * 0.44;
    const ch = Math.max(0.25, crownH * 0.14);
    const slotH = crownH * 0.65;
    const slotW = Math.max(0.7, crownR * 0.28);
    const slotLen = crownR * 2.5;
    const slotZ = totalH - slotH / 2 + 0.1;
    const turns = Math.ceil(totalH / P) + 2;
    const code = `units("mm")
_round = revolve([(0,0), (${f(s * 0.48)},0), (${f(R + 0.05)},${f(hexH * 0.14)}), (${f(R + 0.05)},${f(hexH * 0.86)}), (${f(s * 0.48)},${f(hexH)}), (0,${f(hexH)})], segs=72)
_hex = cyl(${f(R)}, ${f(hexH)}, segs=6, z0=0) | intersect(_round)
_crown = revolve([(0,${f(hexH - 0.1)}), (${f(crownR)},${f(hexH - 0.1)}), (${f(crownR)},${f(totalH - ch)}), (${f(crownR - ch)},${f(totalH)}), (0,${f(totalH)})], segs=72)
_slot0 = box(${f(slotLen)}, ${f(slotW)}, ${f(slotH + 0.2)}, at=(0,0,${f(slotZ)})) | rot(0,0,30)
_slot1 = box(${f(slotLen)}, ${f(slotW)}, ${f(slotH + 0.2)}, at=(0,0,${f(slotZ)})) | rot(0,0,90)
_slot2 = box(${f(slotLen)}, ${f(slotW)}, ${f(slotH + 0.2)}, at=(0,0,${f(slotZ)})) | rot(0,0,150)
_thread = thread(${f(rCore)}, ${f(rOut)}, ${f(P)}, ${turns}) | align_z0(${f(-P)})
nut = _hex | add(_crown) | cut(_slot0) | cut(_slot1) | cut(_slot2) | cut(_thread) | ${mat}`;
    return { code };
  }

  if (typeKey === "FLANGE") {
    const totalH = d * 1.0;
    const flangeH = d * 0.24;
    const fCh = Math.max(0.2, flangeH * 0.16);
    const hexS = s * 0.88;
    const hexR = R * 0.88;
    const flangeR = R * 1.24;
    const hexH = totalH - flangeH;
    const turns = Math.ceil(totalH / P) + 2;
    const code = `units("mm")
_flange = revolve([(0,0), (${f(flangeR - fCh)},0), (${f(flangeR)},${f(fCh)}), (${f(flangeR)},${f(flangeH * 0.52)}), (${f(hexS * 0.49)},${f(flangeH)}), (0,${f(flangeH)})], segs=72)
_round = revolve([(0,${f(flangeH - 0.1)}), (${f(hexR + 0.05)},${f(flangeH - 0.1)}), (${f(hexR + 0.05)},${f(totalH - hexH * 0.16)}), (${f(hexS * 0.48)},${f(totalH)}), (0,${f(totalH)})], segs=72)
_hex = cyl(${f(hexR)}, ${f(hexH + 0.1)}, segs=6, z0=${f(flangeH - 0.1)}) | intersect(_round)
_thread = thread(${f(rCore)}, ${f(rOut)}, ${f(P)}, ${turns}) | align_z0(${f(-P)})
nut = _flange | add(_hex) | cut(_thread) | ${mat}`;
    return { code };
  }

  if (typeKey === "CAP") {
    const totalH = d * 1.45;
    const domeH = totalH * 0.48;
    const hexH = totalH - domeH;
    const domeR = Math.max(rOut + 0.8, s * 0.47);
    const collarH = Math.max(0.35, totalH * 0.045);
    const collarR = Math.min(s * 0.5, domeR * 1.04);
    const domePts: string[] = [
      `(0,${f(hexH - collarH)})`,
      `(${f(collarR)},${f(hexH - collarH)})`,
      `(${f(collarR)},${f(hexH)})`,
      `(${f(domeR)},${f(hexH)})`
    ];
    const segs = 14;
    for (let i = 1; i <= segs; i++) {
      const ang = (i / segs) * (Math.PI / 2);
      const pr = i === segs ? 0 : domeR * Math.cos(ang);
      const pz = hexH + domeH * Math.sin(ang);
      domePts.push(`(${f(pr)},${f(pz)})`);
    }
    const holeDepth = hexH + domeH * 0.42;
    const turns = Math.max(2, Math.floor((holeDepth + P) / P));
    const code = `units("mm")
_round = revolve([(0,0), (${f(s * 0.48)},0), (${f(R + 0.05)},${f(hexH * 0.14)}), (${f(R + 0.05)},${f(hexH * 0.86)}), (${f(s * 0.48)},${f(hexH)}), (0,${f(hexH)})], segs=72)
_hex = cyl(${f(R)}, ${f(hexH)}, segs=6, z0=0) | intersect(_round)
_dome = revolve([${domePts.join(", ")}], segs=72)
_thread = thread(${f(rCore)}, ${f(rOut)}, ${f(P)}, ${turns}) | align_z0(${f(-P)})
nut = _hex | add(_dome) | cut(_thread) | ${mat}`;
    return { code };
  }

  if (typeKey === "WING") {
    const totalH = d * 1.35;
    const bodyH = totalH * 0.48;
    const bodyRBase = Math.max(rOut + 1.35, s * 0.46);
    const bodyRTop = Math.max(rOut + 1.0, s * 0.36);
    const ch = Math.max(0.22, bodyH * 0.08);
    const wingThick = Math.max(1.6, d * 0.24);
    const wingReach = Math.max(bodyRBase * 2.0, s * 1.1);
    const earR = Math.max(1.8, totalH * 0.25);
    const earCx = wingReach - earR;
    const earCz = totalH - earR;
    const joinX = Math.max(rOut + 0.35, bodyRTop * 0.72);
    const wingRightPts: [number, number][] = [];
    // Lower edge sweeping smoothly from lower body out and up to bottom of rounded ear
    const b0x = joinX, b0z = bodyH * 0.14;
    const b1x = earCx * 0.72, b1z = bodyH * 0.16;
    const b2x = earCx + earR * Math.cos((-55 * Math.PI) / 180);
    const b2z = earCz + earR * Math.sin((-55 * Math.PI) / 180);
    for (let i = 0; i <= 6; i++) {
      const t = i / 6;
      const u = 1 - t;
      wingRightPts.push([u * u * b0x + 2 * u * t * b1x + t * t * b2x, u * u * b0z + 2 * u * t * b1z + t * t * b2z]);
    }
    // Rounded outer ear arc rising up to z = totalH and reaching x = wingReach
    for (let i = 1; i <= 10; i++) {
      const ang = ((-55 + (175 * i) / 10) * Math.PI) / 180;
      wingRightPts.push([earCx + earR * Math.cos(ang), earCz + earR * Math.sin(ang)]);
    }
    // Upper inner edge sweeping smoothly down and inward to join the upper body
    const u0x = earCx + earR * Math.cos((120 * Math.PI) / 180);
    const u0z = earCz + earR * Math.sin((120 * Math.PI) / 180);
    const u1x = bodyRTop * 1.12, u1z = bodyH * 1.06;
    const u2x = joinX, u2z = bodyH * 0.84;
    for (let i = 1; i <= 6; i++) {
      const t = i / 6;
      const u = 1 - t;
      wingRightPts.push([u * u * u0x + 2 * u * t * u1x + t * t * u2x, u * u * u0z + 2 * u * t * u1z + t * t * u2z]);
    }
    const rPoly = wingRightPts.map(([px, pz]) => `(${f(px)},${f(pz)})`).join(", ");
    const lPoly = [...wingRightPts].reverse().map(([px, pz]) => `(${f(-px)},${f(pz)})`).join(", ");
    const turns = Math.ceil(bodyH / P) + 2;
    const code = `units("mm")
_body = revolve([(0,0), (${f(bodyRBase)},0), (${f(bodyRBase)},${f(bodyH * 0.16)}), (${f(bodyRTop)},${f(bodyH - ch)}), (${f(bodyRTop - ch)},${f(bodyH)}), (0,${f(bodyH)})], segs=64)
_wing_r = extrude2d([${rPoly}], z0=${f(-wingThick * 0.5)}, z1=${f(wingThick * 0.5)}) | rot(90,0,0)
_wing_l = extrude2d([${lPoly}], z0=${f(-wingThick * 0.5)}, z1=${f(wingThick * 0.5)}) | rot(90,0,0)
_thread = thread(${f(rCore)}, ${f(rOut)}, ${f(P)}, ${turns}) | align_z0(${f(-P)})
nut = _body | add(_wing_r) | add(_wing_l) | cut(_thread) | ${mat}`;
    return { code };
  }

  if (typeKey === "SQUARE") {
    const h = d * 0.8;
    const sqW = s;
    const diagR = (sqW / 2) * Math.SQRT2;
    const turns = Math.ceil(h / P) + 2;
    const code = `units("mm")
_round = revolve([(0,0), (${f(sqW * 0.49)},0), (${f(diagR + 0.05)},${f(h * 0.14)}), (${f(diagR + 0.05)},${f(h * 0.86)}), (${f(sqW * 0.49)},${f(h)}), (0,${f(h)})], segs=72)
_body = box(${f(sqW)}, ${f(sqW)}, ${f(h)}, at=(0,0,${f(h / 2)})) | intersect(_round)
_thread = thread(${f(rCore)}, ${f(rOut)}, ${f(P)}, ${turns}) | align_z0(${f(-P)})
nut = _body | cut(_thread) | ${mat}`;
    return { code };
  }

  if (typeKey === "HEAVY HEX") {
    const h = d * 1.05;
    const hS = s * 1.16;
    const hR = hS / Math.sqrt(3);
    const turns = Math.ceil(h / P) + 2;
    const code = `units("mm")
_round = revolve([(0,0), (${f(hS * 0.48)},0), (${f(hR + 0.05)},${f(h * 0.12)}), (${f(hR + 0.05)},${f(h * 0.88)}), (${f(hS * 0.48)},${f(h)}), (0,${f(h)})], segs=72)
_body = cyl(${f(hR)}, ${f(h)}, segs=6, z0=0) | intersect(_round)
_thread = thread(${f(rCore)}, ${f(rOut)}, ${f(P)}, ${turns}) | align_z0(${f(-P)})
nut = _body | cut(_thread) | ${mat}`;
    return { code };
  }

  if (typeKey === "NYLOC JAM") {
    const hexH = d * 0.5;
    const turns = Math.ceil(hexH / P) + 2;
    const code = `units("mm")
_round = revolve([(0,0), (${f(s * 0.48)},0), (${f(R + 0.05)},${f(hexH * 0.16)}), (${f(R + 0.05)},${f(hexH * 0.84)}), (${f(s * 0.48)},${f(hexH)}), (0,${f(hexH)})], segs=72)
_body = cyl(${f(R)}, ${f(hexH)}, segs=6, z0=0) | intersect(_round)
_collar = pipe(${f(s * 0.46)}, ${f(rOut)}, ${f(d * 0.12)}, segs=72, at=(0,0,${f(hexH + d * 0.06)}))
_thread = thread(${f(rCore)}, ${f(rOut)}, ${f(P)}, ${turns}) | align_z0(${f(-P)})
nut = _body | add(_collar) | cut(_thread) | ${mat}
insert = pipe(${f(s * 0.42)}, ${f(rOut)}, ${f(d * 0.2)}, segs=72, at=(0,0,${f(hexH + d * 0.1)})) | mat("nylon", color=(0.10,0.35,0.85), roughness=0.6)`;
    return { code };
  }

  if (typeKey === "K-LOCK") {
    const totalH = d * 1.0;
    const washH = Math.max(0.7, d * 0.14);
    const gap = Math.max(0.15, d * 0.03);
    const hexZ0 = washH + gap;
    const hexH = totalH - hexZ0;
    const hexS = s * 0.88;
    const hexR = R * 0.88;
    const washRo = R * 1.12;
    const toothLen = R * 0.18;
    const toothW = Math.max(0.6, R * 0.22);
    const toothH = washH + gap * 0.5;
    const toothZ = Math.max(washH * 0.5, (toothW * 0.5) * Math.sin((18 * Math.PI) / 180) + (toothH * 0.5) * Math.cos((18 * Math.PI) / 180));
    const turns = Math.ceil(totalH / P) + 2;
    const code = `units("mm")
_wring = pipe(${f(washRo)}, ${f(rOut + 0.12)}, ${f(washH)}, segs=72, at=(0,0,${f(washH / 2)}))
_teeth = box(${f(toothLen)}, ${f(toothW)}, ${f(toothH)}) | rot(18,0,0) | move(${f(washRo + toothLen * 0.25)},0,${f(toothZ)}) | radial(12, r=0)
_round = revolve([(0,${f(hexZ0)}), (${f(hexS * 0.48)},${f(hexZ0)}), (${f(hexR + 0.05)},${f(hexZ0 + hexH * 0.15)}), (${f(hexR + 0.05)},${f(totalH - hexH * 0.15)}), (${f(hexS * 0.48)},${f(totalH)}), (0,${f(totalH)})], segs=72)
_hex = cyl(${f(hexR)}, ${f(hexH)}, segs=6, z0=${f(hexZ0)}) | intersect(_round)
_thread = thread(${f(rCore)}, ${f(rOut)}, ${f(P)}, ${turns}) | align_z0(${f(-P)})
washer = _wring | add(_teeth) | ${mat}
nut = _hex | cut(_thread) | ${mat}`;
    return { code };
  }

  if (typeKey === "SERRATED FLANGE") {
    const totalH = d * 1.0;
    const flangeH = d * 0.24;
    const toothH = Math.max(0.35, d * 0.055);
    const hexS = s * 0.88;
    const hexR = R * 0.88;
    const flangeR = R * 1.24;
    const hexH = totalH - flangeH;
    const ribLen = Math.max(1, flangeR - rOut - 0.5);
    const ribMidR = rOut + 0.35 + ribLen * 0.5;
    const ribW = Math.max(0.45, flangeR * 0.09);
    const turns = Math.ceil(totalH / P) + 2;
    const code = `units("mm")
_flange = revolve([(0,${f(toothH)}), (${f(flangeR)},${f(toothH)}), (${f(flangeR)},${f(toothH + (flangeH - toothH) * 0.45)}), (${f(hexS * 0.49)},${f(flangeH)}), (0,${f(flangeH)})], segs=72)
_teeth = box(${f(ribLen)}, ${f(ribW)}, ${f(toothH + 0.2)}, at=(${f(ribMidR)},0,${f((toothH + 0.2) / 2)})) | radial(16, r=0)
_round = revolve([(0,${f(flangeH - 0.1)}), (${f(hexR + 0.05)},${f(flangeH - 0.1)}), (${f(hexR + 0.05)},${f(totalH - hexH * 0.16)}), (${f(hexS * 0.48)},${f(totalH)}), (0,${f(totalH)})], segs=72)
_hex = cyl(${f(hexR)}, ${f(hexH + 0.1)}, segs=6, z0=${f(flangeH - 0.1)}) | intersect(_round)
_thread = thread(${f(rCore)}, ${f(rOut)}, ${f(P)}, ${turns}) | align_z0(${f(-P)})
nut = _flange | add(_teeth) | add(_hex) | cut(_thread) | ${mat}`;
    return { code };
  }

  if (typeKey === "MACHINE") {
    const h = d * 0.52;
    const mS = Math.max(d * 1.25, s * 0.82);
    const mR = mS / Math.sqrt(3);
    const turns = Math.ceil(h / P) + 2;
    const code = `units("mm")
_round = revolve([(0,0), (${f(mS * 0.48)},0), (${f(mR + 0.05)},${f(h * 0.16)}), (${f(mR + 0.05)},${f(h * 0.84)}), (${f(mS * 0.48)},${f(h)}), (0,${f(h)})], segs=72)
_body = cyl(${f(mR)}, ${f(h)}, segs=6, z0=0) | intersect(_round)
_thread = thread(${f(rCore)}, ${f(rOut)}, ${f(P)}, ${turns}) | align_z0(${f(-P)})
nut = _body | cut(_thread) | ${mat}`;
    return { code };
  }

  if (typeKey === "KNURLED") {
    const h = d * 0.85;
    const knR = Math.max(rOut + 1.4, s * 0.49);
    const ch = Math.max(0.3, h * 0.09);
    const grooveSize = Math.max(0.45, knR * 0.11);
    const grooveH = Math.max(1, h - ch * 1.6);
    const turns = Math.ceil(h / P) + 2;
    const code = `units("mm")
_body = revolve([(0,0), (${f(knR - ch)},0), (${f(knR)},${f(ch)}), (${f(knR)},${f(h - ch)}), (${f(knR - ch)},${f(h)}), (0,${f(h)})], segs=72)
_grooves = box(${f(grooveSize)}, ${f(grooveSize)}, ${f(grooveH)}) | rot(0,0,45) | move(${f(knR)},0,${f(h / 2)}) | radial(20, r=0)
_thread = thread(${f(rCore)}, ${f(rOut)}, ${f(P)}, ${turns}) | align_z0(${f(-P)})
nut = _body | cut(_grooves) | cut(_thread) | ${mat}`;
    return { code };
  }

  if (typeKey === "TEE") {
    const totalH = d * 1.05;
    const flangeH = Math.max(0.9, d * 0.14);
    const flangeR = R * 1.24;
    const barrelR = Math.max(rOut + 0.9, R * 0.58);
    const barrelH = totalH - flangeH;
    const ch = Math.max(0.25, barrelH * 0.08);
    const fCh = Math.max(0.15, flangeH * 0.18);
    const prongH = Math.max(1.8, totalH * 0.34);
    const prongW = Math.max(1.0, flangeR * 0.24);
    const prongT = Math.max(0.6, flangeH * 0.72);
    const turns = Math.ceil(totalH / P) + 2;
    const code = `units("mm")
_flange = revolve([(0,0), (${f(flangeR - fCh)},0), (${f(flangeR)},${f(fCh)}), (${f(flangeR)},${f(flangeH - fCh)}), (${f(flangeR - fCh)},${f(flangeH)}), (0,${f(flangeH)})], segs=72)
_barrel = revolve([(0,${f(flangeH - 0.1)}), (${f(barrelR)},${f(flangeH - 0.1)}), (${f(barrelR)},${f(totalH - ch)}), (${f(barrelR - ch)},${f(totalH)}), (0,${f(totalH)})], segs=72)
_prong = extrude2d([(${f(-prongW * 0.5)},${f(flangeH * 0.5)}), (${f(prongW * 0.5)},${f(flangeH * 0.5)}), (0,${f(flangeH + prongH)})], z0=${f(-prongT * 0.5)}, z1=${f(prongT * 0.5)}) | rot(90,0,0) | rot(0,0,90) | move(${f(flangeR - prongT * 0.55)},0,0) | rot(0,0,45) | radial(4, r=0)
_thread = thread(${f(rCore)}, ${f(rOut)}, ${f(P)}, ${turns}) | align_z0(${f(-P)})
nut = _flange | add(_barrel) | add(_prong) | cut(_thread) | ${mat}`;
    return { code };
  }

  if (typeKey === "BARREL" || typeKey === "CROSS BARREL") {
    const barR = Math.max(rOut * 1.38, s * 0.46);
    const barLen = Math.max(d * 2.1, s * 1.35);
    const halfLen = barLen * 0.5;
    const ch = Math.max(0.4, barR * 0.14);
    const slotW = Math.max(0.8, barR * 0.22);
    const slotD = Math.max(0.9, barLen * 0.12);
    const turns = Math.ceil((barR * 2) / P) + 2;
    const crossCut = typeKey === "CROSS BARREL"
      ? `\n_slot_v = box(${f(slotD + 0.4)}, ${f(slotW)}, ${f(barR * 1.6)}) | move(${f(halfLen - slotD * 0.5 + 0.2)},0,${f(barR)})`
      : "";
    const crossOp = typeKey === "CROSS BARREL" ? " | cut(_slot_v)" : "";
    const code = `units("mm")
_bar = revolve([(0,${f(-halfLen)}), (${f(barR - ch)},${f(-halfLen)}), (${f(barR)},${f(-halfLen + ch)}), (${f(barR)},${f(halfLen - ch)}), (${f(barR - ch)},${f(halfLen)}), (0,${f(halfLen)})], segs=72) | rot(0,90,0) | move(0,0,${f(barR)})
_slot_h = box(${f(slotD + 0.4)}, ${f(barR * 2.4)}, ${f(slotW)}) | move(${f(halfLen - slotD * 0.5 + 0.2)},0,${f(barR)})${crossCut}
_thread = thread(${f(rCore)}, ${f(rOut)}, ${f(P)}, ${turns}) | align_z0(${f(-P)})
nut = _bar | cut(_slot_h)${crossOp} | cut(_thread) | ${mat}`;
    return { code };
  }

  if (typeKey === "CAGE") {
    const cageW = s * 1.08;
    const halfC = cageW * 0.5;
    const t = Math.max(0.55, d * 0.08);
    const nutH = d * 0.72;
    const clearance = Math.max(0.35, d * 0.06);
    const nutW = Math.max(d * 1.25, cageW - t * 2 - clearance * 2);
    const nutZ0 = t + clearance;
    const totalH = nutZ0 + nutH + clearance + t;
    const clipOut = Math.max(1.0, cageW * 0.14);
    const clipW = Math.max(1.2, cageW * 0.65);
    const clipTopZ = t + nutH * 0.35;
    const holeR = rOut + Math.max(0.3, d * 0.05);
    const diagR = (nutW * 0.5) * Math.SQRT2;
    const turns = Math.ceil(nutH / P) + 2;
    const hoodPts = [
      `(${f(-halfC)},${f(t)})`,
      `(${f(-halfC)},${f(totalH - t)})`,
      `(${f(-halfC + t)},${f(totalH)})`,
      `(${f(halfC - t)},${f(totalH)})`,
      `(${f(halfC)},${f(totalH - t)})`,
      `(${f(halfC)},${f(t)})`,
      `(${f(halfC - t)},${f(t)})`,
      `(${f(halfC - t)},${f(totalH - t)})`,
      `(${f(-halfC + t)},${f(totalH - t)})`,
      `(${f(-halfC + t)},${f(t)})`,
    ];
    const clipRPts = [
      `(${f(halfC - t)},${f(clipTopZ)})`,
      `(${f(halfC)},${f(clipTopZ)})`,
      `(${f(halfC + clipOut)},${f(t * 0.15)})`,
      `(${f(halfC + clipOut - t)},0)`,
      `(${f(halfC - t)},${f(clipTopZ - t)})`,
    ];
    const clipLPts = [
      `(${f(-halfC + t)},${f(clipTopZ)})`,
      `(${f(-halfC)},${f(clipTopZ)})`,
      `(${f(-halfC - clipOut)},${f(t * 0.15)})`,
      `(${f(-halfC - clipOut + t)},0)`,
      `(${f(-halfC + t)},${f(clipTopZ - t)})`,
    ];
    const code = `units("mm")
_hood = extrude2d([${hoodPts.join(", ")}], z0=${f(-halfC)}, z1=${f(halfC)}) | rot(90,0,0)
_base = box(${f(cageW - t * 0.4)}, ${f(cageW)}, ${f(t)}) | move(0,0,${f(t * 0.5)})
_clip_r = extrude2d([${clipRPts.join(", ")}], z0=${f(-clipW * 0.5)}, z1=${f(clipW * 0.5)}) | rot(90,0,0)
_clip_l = extrude2d([${clipLPts.join(", ")}], z0=${f(-clipW * 0.5)}, z1=${f(clipW * 0.5)}) | rot(90,0,0)
_cage_hole = cyl(${f(holeR)}, ${f(totalH + 1)}, segs=48, z0=-0.5)
_nut_round = revolve([(0,${f(nutZ0)}), (${f(nutW * 0.48)},${f(nutZ0)}), (${f(diagR + 0.05)},${f(nutZ0 + nutH * 0.14)}), (${f(diagR + 0.05)},${f(nutZ0 + nutH * 0.86)}), (${f(nutW * 0.48)},${f(nutZ0 + nutH)}), (0,${f(nutZ0 + nutH)})], segs=72)
_nut_sq = box(${f(nutW)}, ${f(nutW)}, ${f(nutH)}) | move(0,0,${f(nutZ0 + nutH * 0.5)}) | intersect(_nut_round)
_thread = thread(${f(rCore)}, ${f(rOut)}, ${f(P)}, ${turns}) | align_z0(${f(nutZ0 - P)})
cage = _hood | add(_base) | add(_clip_r) | add(_clip_l) | cut(_cage_hole) | ${mat}
nut = _nut_sq | cut(_thread) | ${mat}`;
    return { code };
  }

  const arc2d = (cx: number, cz: number, rad: number, a0Deg: number, a1Deg: number, steps = 8) => {
    const pts: string[] = [];
    for (let i = 0; i <= steps; i++) {
      const a = ((a0Deg + ((a1Deg - a0Deg) * i) / steps) * Math.PI) / 180;
      pts.push(`(${f(cx + rad * Math.cos(a))},${f(cz + rad * Math.sin(a))})`);
    }
    return pts;
  };

  if (typeKey === "G") {
    const clipLen = Math.max(d * 2.2, s * 1.45);
    const clipL = -clipLen * 0.5;
    const clipR = clipLen * 0.5;
    const clipW = Math.max(d * 1.5, s * 1.15);
    const t = Math.max(0.6, d * 0.1);
    const totalH = d * 1.15;
    const bendR = Math.max(t * 1.5, Math.min(totalH * 0.28, clipLen * 0.2));
    const innerR = Math.max(t * 0.5, bendR - t);
    const midHookZ = totalH * 0.46;
    const hookLen = Math.max(d * 0.4, clipLen * 0.24);
    const hookL = clipR - hookLen;
    const brR = bendR * 0.7;
    const brInnerR = Math.max(t * 0.4, brR - t);
    const gPts = [
      `(${f(clipR - t * 1.2)},${f(totalH)})`,
      ...arc2d(clipL + bendR, totalH - bendR, bendR, 90, 180, 6),
      ...arc2d(clipL + bendR, bendR, bendR, 180, 270, 6),
      ...arc2d(clipR - brR, brR, brR, 270, 360, 6),
      `(${f(clipR)},${f(midHookZ + t)})`,
      `(${f(hookL)},${f(midHookZ + t)})`,
      `(${f(hookL)},${f(midHookZ)})`,
      `(${f(clipR - t)},${f(midHookZ)})`,
      ...arc2d(clipR - brR, brR, brInnerR, 360, 270, 6),
      ...arc2d(clipL + bendR, bendR, innerR, 270, 180, 6),
      ...arc2d(clipL + bendR, totalH - bendR, innerR, 180, 90, 6),
      `(${f(clipR - t * 1.2)},${f(totalH - t)})`,
    ];
    const bossH = Math.max(0.9, d * 0.16);
    const bossR = Math.max(rOut + 0.8, s * 0.44);
    const bossZ0 = totalH - t - bossH;
    const clearR = rOut + Math.max(0.25, d * 0.04);
    const turns = Math.ceil((t + bossH) / P) + 2;
    const code = `units("mm")
_clip = extrude2d([${gPts.join(", ")}], z0=${f(-clipW * 0.5)}, z1=${f(clipW * 0.5)}) | rot(90,0,0)
_boss = cyl(${f(bossR)}, ${f(bossH + 0.15)}, segs=48, z0=${f(bossZ0)})
_clear = cyl(${f(clearR)}, ${f(t * 2.4)}, segs=48, z0=-0.5)
_thread = thread(${f(rCore)}, ${f(rOut)}, ${f(P)}, ${turns}) | align_z0(${f(bossZ0 - P)})
nut = _clip | add(_boss) | cut(_clear) | cut(_thread) | ${mat}`;
    return { code };
  }

  if (typeKey === "J") {
    const clipLen = Math.max(d * 2.2, s * 1.45);
    const clipL = -clipLen * 0.5;
    const clipR = clipLen * 0.5;
    const clipW = Math.max(d * 1.5, s * 1.15);
    const t = Math.max(0.6, d * 0.1);
    const totalH = d * 1.25;
    const nutH = Math.max(d * 0.42, totalH * 0.36);
    const nutW = Math.max(d * 1.2, clipW * 0.76);
    const zLongTop = totalH - nutH;
    const zLongBot = zLongTop - t;
    const shortR = Math.max(rOut + Math.max(1.2, d * 0.25), clipLen * 0.2);
    const bendR = Math.max(t * 1.5, Math.min(zLongTop * 0.42, clipLen * 0.2));
    const innerR = Math.max(t * 0.5, bendR - t);
    const jPts = [
      `(${f(clipR)},${f(zLongTop)})`,
      ...arc2d(clipL + bendR, zLongTop - bendR, bendR, 90, 180, 6),
      ...arc2d(clipL + bendR, bendR, bendR, 180, 270, 6),
      `(${f(shortR)},0)`,
      `(${f(shortR)},${f(t)})`,
      ...arc2d(clipL + bendR, bendR, innerR, 270, 180, 6),
      ...arc2d(clipL + bendR, zLongTop - bendR, innerR, 180, 90, 6),
      `(${f(clipR)},${f(zLongBot)})`,
    ];
    const clearR = rOut + Math.max(0.25, d * 0.04);
    const turns = Math.ceil((nutH + t) / P) + 2;
    const code = `units("mm")
_clip = extrude2d([${jPts.join(", ")}], z0=${f(-clipW * 0.5)}, z1=${f(clipW * 0.5)}) | rot(90,0,0)
_nut_block = box(${f(nutW)}, ${f(nutW)}, ${f(nutH + 0.15)}) | move(0,0,${f(zLongTop - 0.15 + (nutH + 0.15) * 0.5)})
_clear = cyl(${f(clearR)}, ${f(t * 2.4)}, segs=48, z0=-0.5)
_thread = thread(${f(rCore)}, ${f(rOut)}, ${f(P)}, ${turns}) | align_z0(${f(zLongBot - P)})
nut = _clip | add(_nut_block) | cut(_clear) | cut(_thread) | ${mat}`;
    return { code };
  }

  if (typeKey === "U") {
    const clipLen = Math.max(d * 2.2, s * 1.45);
    const clipL = -clipLen * 0.5;
    const clipR = clipLen * 0.5;
    const clipW = Math.max(d * 1.5, s * 1.15);
    const t = Math.max(0.6, d * 0.1);
    const totalH = d * 1.15;
    const barrelH = Math.max(d * 0.34, totalH * 0.30);
    const barrelR = Math.max(rOut + 0.85, s * 0.44);
    const barrelCh = Math.max(0.2, barrelH * 0.14);
    const zTopLegTop = totalH - barrelH;
    const zTopLegBot = zTopLegTop - t;
    const bendR = Math.max(t * 1.5, Math.min(zTopLegTop * 0.42, clipLen * 0.2));
    const innerR = Math.max(t * 0.5, bendR - t);
    const flare = Math.max(0.35, t * 0.55);
    const zShift = flare * 0.5;
    const lipRun = Math.max(t * 1.4, clipLen * 0.1);
    const uPts = [
      `(${f(clipR)},${f(zTopLegTop + flare + zShift)})`,
      `(${f(clipR - lipRun)},${f(zTopLegTop + zShift)})`,
      ...arc2d(clipL + bendR, zTopLegTop - bendR + zShift, bendR, 90, 180, 6),
      ...arc2d(clipL + bendR, bendR + zShift, bendR, 180, 270, 6),
      `(${f(clipR - lipRun)},${f(zShift)})`,
      `(${f(clipR)},0)`,
      `(${f(clipR - lipRun * 0.35)},${f(t - flare * 0.35 + zShift)})`,
      `(${f(clipR - lipRun)},${f(t + zShift)})`,
      ...arc2d(clipL + bendR, bendR + zShift, innerR, 270, 180, 6),
      ...arc2d(clipL + bendR, zTopLegTop - bendR + zShift, innerR, 180, 90, 6),
      `(${f(clipR - lipRun)},${f(zTopLegBot + zShift)})`,
      `(${f(clipR - lipRun * 0.35)},${f(zTopLegBot + flare + zShift)})`,
    ];
    const clearR = rOut + Math.max(0.25, d * 0.04);
    const turns = Math.ceil((barrelH + t) / P) + 2;
    const code = `units("mm")
_clip = extrude2d([${uPts.join(", ")}], z0=${f(-clipW * 0.5)}, z1=${f(clipW * 0.5)}) | rot(90,0,0)
_barrel = revolve([(0,${f(zTopLegTop + zShift - 0.15)}), (${f(barrelR)},${f(zTopLegTop + zShift - 0.15)}), (${f(barrelR)},${f(totalH + zShift - barrelCh)}), (${f(barrelR - barrelCh)},${f(totalH + zShift)}), (0,${f(totalH + zShift)})], segs=64)
_clear = cyl(${f(clearR)}, ${f(t * 2.4 + zShift)}, segs=48, z0=-0.5)
_thread = thread(${f(rCore)}, ${f(rOut)}, ${f(P)}, ${turns}) | align_z0(${f(zTopLegBot + zShift - P)})
nut = _clip | add(_barrel) | cut(_clear) | cut(_thread) | ${mat}`;
    return { code };
  }

  if (typeKey === "T-SLOT") {
    const totalH = d * 0.78;
    const baseH = Math.max(d * 0.34, totalH * 0.44);
    const neckH = totalH - baseH;
    const baseLen = Math.max(d * 2.1, s * 1.4);
    const baseW = Math.max(d * 1.5, s * 1.15);
    const neckLen = Math.max(rOut * 2 + d * 0.24, baseLen * 0.58);
    const neckW = Math.max(rOut * 2 + d * 0.24, baseW * 0.58);
    const bev = Math.max(0.25, baseH * 0.18);
    const turns = Math.ceil(totalH / P) + 2;
    const basePts = [
      `(${f(-baseLen * 0.5 + bev)},0)`,
      `(${f(baseLen * 0.5 - bev)},0)`,
      `(${f(baseLen * 0.5)},${f(bev)})`,
      `(${f(baseLen * 0.5)},${f(baseH - bev)})`,
      `(${f(baseLen * 0.5 - bev)},${f(baseH)})`,
      `(${f(-baseLen * 0.5 + bev)},${f(baseH)})`,
      `(${f(-baseLen * 0.5)},${f(baseH - bev)})`,
      `(${f(-baseLen * 0.5)},${f(bev)})`,
    ];
    const neckPts = [
      `(${f(-neckLen * 0.5)},${f(baseH - 0.1)})`,
      `(${f(neckLen * 0.5)},${f(baseH - 0.1)})`,
      `(${f(neckLen * 0.5)},${f(totalH - bev)})`,
      `(${f(neckLen * 0.5 - bev)},${f(totalH)})`,
      `(${f(-neckLen * 0.5 + bev)},${f(totalH)})`,
      `(${f(-neckLen * 0.5)},${f(totalH - bev)})`,
    ];
    const code = `units("mm")
_base = extrude2d([${basePts.join(", ")}], z0=${f(-baseW * 0.5)}, z1=${f(baseW * 0.5)}) | rot(90,0,0)
_neck = extrude2d([${neckPts.join(", ")}], z0=${f(-neckW * 0.5)}, z1=${f(neckW * 0.5)}) | rot(90,0,0)
_thread = thread(${f(rCore)}, ${f(rOut)}, ${f(P)}, ${turns}) | align_z0(${f(-P)})
nut = _base | add(_neck) | cut(_thread) | ${mat}`;
    return { code };
  }

  if (typeKey === "THREADED INSERT") {
    const totalH = d * 1.45;
    const collarH = Math.max(d * 0.16, totalH * 0.14);
    const bodyH = totalH - collarH;
    const outerCoreR = Math.max(rOut + d * 0.22, s * 0.42);
    const outerCrestR = outerCoreR + Math.max(0.55, d * 0.085);
    const collarR = outerCrestR + Math.max(0.45, d * 0.05);
    const cCh = Math.max(0.2, collarH * 0.18);
    const outerP = Math.max(P * 1.85, bodyH / 6.2);
    const outerTurns = Math.max(3, Math.floor((bodyH - outerP * 0.4) / outerP));
    const sockR = Math.min(outerCoreR * 0.90, rOut * 1.24);
    const sockH = Math.max(collarH * 1.15, totalH * 0.16);
    const turns = Math.ceil(totalH / P) + 2;
    const code = `units("mm")
_core = cyl(${f(outerCoreR)}, ${f(bodyH + 0.1)}, segs=64, z0=0)
_ext_thd = thread(${f(outerCoreR - 0.2)}, ${f(outerCrestR)}, ${f(outerP)}, ${outerTurns}) | align_z0(${f(outerP * 0.15)})
_collar = revolve([(0,${f(bodyH - 0.1)}), (${f(collarR)},${f(bodyH - 0.1)}), (${f(collarR)},${f(totalH - cCh)}), (${f(collarR - cCh)},${f(totalH)}), (0,${f(totalH)})], segs=64)
_sock = cyl(${f(sockR)}, ${f(sockH + 0.25)}, segs=6, z0=${f(totalH - sockH)})
_thread = thread(${f(rCore)}, ${f(rOut)}, ${f(P)}, ${turns}) | align_z0(${f(-P)})
nut = _core | add(_ext_thd) | add(_collar) | cut(_sock) | cut(_thread) | ${mat}`;
    return { code };
  }

  if (typeKey === "LEVELLING") {
    const totalH = d * 1.08;
    const seatH = Math.max(d * 0.26, totalH * 0.28);
    const hexH = totalH - seatH;
    const seatTopR = Math.max(rOut + 0.9, s * 0.49);
    const seatBotR = Math.max(rOut + 0.5, seatTopR * 0.64);
    const seatPts: string[] = [`(0,0)`];
    for (let i = 0; i <= 8; i++) {
      const a = (-Math.PI * 0.5) * (1 - i / 8);
      const pr = seatBotR + (seatTopR - seatBotR) * Math.cos(a);
      const pz = seatH + seatH * Math.sin(a);
      seatPts.push(`(${f(pr)},${f(pz)})`);
    }
    seatPts.push(`(0,${f(seatH)})`);
    const turns = Math.ceil(totalH / P) + 2;
    const code = `units("mm")
_seat = revolve([${seatPts.join(", ")}], segs=72)
_round = revolve([(0,${f(seatH - 0.1)}), (${f(R + 0.05)},${f(seatH - 0.1)}), (${f(R + 0.05)},${f(totalH - hexH * 0.15)}), (${f(s * 0.48)},${f(totalH)}), (0,${f(totalH)})], segs=72)
_hex = cyl(${f(R)}, ${f(hexH + 0.1)}, segs=6, z0=${f(seatH - 0.1)}) | intersect(_round)
_thread = thread(${f(rCore)}, ${f(rOut)}, ${f(P)}, ${turns}) | align_z0(${f(-P)})
nut = _seat | add(_hex) | cut(_thread) | ${mat}`;
    return { code };
  }

  if (typeKey === "SPLIT") {
    const h = d * 0.85;
    const gap = Math.max(0.5, d * 0.08);
    const halfGap = gap * 0.5;
    const scR = Math.max(0.45, h * 0.11);
    const scHeadR = scR * 1.55;
    const scHeadLen = Math.max(0.7, scR * 1.35);
    const scOffY = Math.max(rOut + scHeadR * 0.85, s * 0.34);
    const clampedY = Math.min(scOffY, s * 0.41);
    const xFlank = R * (1 - clampedY / s);
    const scMidZ = h * 0.5;
    const shankLen = Math.max(2, xFlank * 2 + 0.2);
    const turns = Math.ceil(h / P) + 2;
    const code = `units("mm")
_round = revolve([(0,0), (${f(s * 0.48)},0), (${f(R + 0.05)},${f(h * 0.14)}), (${f(R + 0.05)},${f(h * 0.86)}), (${f(s * 0.48)},${f(h)}), (0,${f(h)})], segs=72)
_body = cyl(${f(R)}, ${f(h)}, segs=6, z0=0) | intersect(_round)
_thread = thread(${f(rCore)}, ${f(rOut)}, ${f(P)}, ${turns}) | align_z0(${f(-P)})
_split_nut = _body | cut(_thread)
_mask_l = box(${f(R * 1.2)}, ${f(s * 1.2)}, ${f(h + 2)}) | move(${f(-halfGap - R * 0.6)},0,${f(h * 0.5)})
_mask_r = box(${f(R * 1.2)}, ${f(s * 1.2)}, ${f(h + 2)}) | move(${f(halfGap + R * 0.6)},0,${f(h * 0.5)})
_sc_f = cyl(${f(scR)}, ${f(shankLen)}, segs=24) | rot(0,90,0) | move(0,${f(clampedY)},${f(scMidZ)})
_sh_f = cyl(${f(scHeadR)}, ${f(scHeadLen)}, segs=24) | rot(0,90,0) | move(${f(-xFlank - scHeadLen * 0.5)},${f(clampedY)},${f(scMidZ)})
_sc_b = cyl(${f(scR)}, ${f(shankLen)}, segs=24) | rot(0,90,0) | move(0,${f(-clampedY)},${f(scMidZ)})
_sh_b = cyl(${f(scHeadR)}, ${f(scHeadLen)}, segs=24) | rot(0,90,0) | move(${f(-xFlank - scHeadLen * 0.5)},${f(-clampedY)},${f(scMidZ)})
half_l = _split_nut | intersect(_mask_l) | ${mat}
half_r = _split_nut | intersect(_mask_r) | ${mat}
screw_f = _sc_f | add(_sh_f) | ${mat}
screw_b = _sc_b | add(_sh_b) | ${mat}`;
    return { code };
  }

  if (typeKey === "SELF LOCKING") {
    const totalH = d * 0.95;
    const coneH = totalH * 0.30;
    const hexH = totalH - coneH;
    const coneRTop = Math.max(rOut + d * 0.08, s * 0.39);
    const coneRBot = Math.max(coneRTop + d * 0.08, s * 0.47);
    const slotH = coneH * 0.62;
    const slotW = Math.max(0.4, d * 0.065);
    const slotLen = coneRBot * 2.4;
    const slotZ = totalH - slotH * 0.5 + 0.1;
    const turns = Math.ceil(totalH / P) + 2;
    const code = `units("mm")
_round = revolve([(0,0), (${f(s * 0.48)},0), (${f(R + 0.05)},${f(hexH * 0.16)}), (${f(R + 0.05)},${f(hexH * 0.84)}), (${f(s * 0.48)},${f(hexH)}), (0,${f(hexH)})], segs=72)
_hex = cyl(${f(R)}, ${f(hexH)}, segs=6, z0=0) | intersect(_round)
_collar = revolve([(0,${f(hexH - 0.1)}), (${f(coneRBot)},${f(hexH - 0.1)}), (${f(coneRTop)},${f(totalH)}), (0,${f(totalH)})], segs=72)
_slot0 = box(${f(slotLen)}, ${f(slotW)}, ${f(slotH + 0.2)}) | move(0,0,${f(slotZ)}) | rot(0,0,30)
_slot1 = box(${f(slotLen)}, ${f(slotW)}, ${f(slotH + 0.2)}) | move(0,0,${f(slotZ)}) | rot(0,0,90)
_slot2 = box(${f(slotLen)}, ${f(slotW)}, ${f(slotH + 0.2)}) | move(0,0,${f(slotZ)}) | rot(0,0,150)
_thread = thread(${f(rCore)}, ${f(rOut)}, ${f(P)}, ${turns}) | align_z0(${f(-P)})
nut = _hex | add(_collar) | cut(_slot0) | cut(_slot1) | cut(_slot2) | cut(_thread) | ${mat}`;
    return { code };
  }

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

export function femThreadMaterial(choice: any, otherVal?: any): string {
  const code = normalizeFittingMaterialCode(choice, otherVal);
  if (code === "BRASS") {
    return `mat("fem_thread", color=(0.98,0.89,0.58), metallic=0.45, roughness=0.28)`;
  }
  if (code === "SS" || code === "GI" || code === "PVC") {
    return `mat("fem_thread", color=(0.96,0.98,1.0), metallic=0.22, roughness=0.24)`;
  }
  return `mat("fem_thread", color=(0.90,0.93,0.96), metallic=0.28, roughness=0.26)`;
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
  if (e === "M" || e === "F" || e === "T" || e === "THD" || e === "BSPP" || e === "BSPT" || e === "NPT" || e === "G" || e === "R" || e === "RC" || e === "RP" || e === "RXRC") return true;
  const tv = cleanStr(threadVal).toUpperCase();
  if (!e && (tv === "BSPP" || tv === "BSPT" || tv === "NPT" || tv === "G" || tv === "R" || tv === "RC" || tv === "RP" || tv === "RXRC")) return true;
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
  segs = 32,
  maxThreadLen?: number,
  femMat?: string
): { defs: string[]; preCuts: string[]; adds: string[]; cuts: string[]; lights: string[] } {
  const defs: string[] = [];
  const preCuts: string[] = [];
  const adds: string[] = [];
  const cuts: string[] = [];
  const lights: string[] = [];
  const rotMove = `rot(${f(rotArgs[0])},${f(rotArgs[1])},${f(rotArgs[2])}) | move(${f(mouthPos[0])},${f(mouthPos[1])},${f(mouthPos[2])})`;

  if (isThreadedEnd(endCode, threadVal)) {
    const eUp = cleanStr(endCode).toUpperCase();
    if (eUp === "M") {
      // Bold external male threads starting right at the pipe end.
      // _mcut_* goes in preCuts so it machines the sleeve BEFORE _mthd_* is added!
      const rawDepth = Math.max(1.25, Math.min(2.8, Math.max(wall * 0.68, rOut * 0.088)));
      const rMinor = Math.max(rIn + 0.45, rOut - rawDepth);
      const tDepth = Math.max(0.65, rOut - rMinor);
      const pitch = Math.max(1.8, Math.min(4.2, tDepth * 1.65));
      const baseMaxLen = Math.min(30, Math.max(14, rOut * 0.68));
      const tMaxLen = maxThreadLen ? Math.min(baseMaxLen, maxThreadLen) : baseMaxLen;
      const turns = Math.max(4, Math.min(10, Math.floor(tMaxLen / pitch)));
      const actualLen = turns * pitch;
      defs.push(
        `_mcut_${tag} = revolve([(${f(rMinor)},0.35), (${f(rOut + 0.6)},0.35), (${f(rOut + 0.6)},${f(-actualLen)}), (${f(rMinor)},${f(-actualLen)})], segs=${segs}) | ${rotMove}`
      );
      preCuts.push(`_mcut_${tag}`);
      defs.push(
        `_mthd_${tag} = thread(${f(rMinor)}, ${f(rOut + 0.1)}, ${f(pitch)}, ${turns}, segs=${Math.min(28, segs)}) | align_z0(${f(-actualLen)}) | ${rotMove}`
      );
      adds.push(`_mthd_${tag}`);
    } else {
      // Hollow female collar with bold internal threads starting right at the opening
      const collarR = rOut + Math.max(3.2, wall * 0.85, rOut * 0.12);
      const baseCollarLen = Math.min(30, Math.max(12, rOut * 0.62));
      const collarLen = maxThreadLen ? Math.max(10, Math.min(baseCollarLen, maxThreadLen)) : baseCollarLen;
      const shoulder = Math.min(4.5, collarLen * 0.22);
      const rimCh = Math.min(1.0, (collarR - rOut) * 0.3);
      defs.push(
        `_col_${tag} = revolve([(${f(rIn)},0), (${f(collarR - rimCh)},0), (${f(collarR)},${f(-rimCh)}), (${f(collarR)},${f(-collarLen + shoulder)}), (${f(rOut)},${f(-collarLen)}), (${f(rIn)},${f(-collarLen)})], segs=${segs}) | ${rotMove}`
      );
      adds.push(`_col_${tag}`);

      const maxSafeDepth = Math.max(0.8, collarR - rIn - 1.2);
      const tDepth = Math.max(1.0, Math.min(2.6, Math.max(wall * 0.6, rOut * 0.075), maxSafeDepth));
      const pitch = Math.max(1.8, Math.min(4.0, tDepth * 1.65));
      const tMaxLen = collarLen * 0.88;
      const turns = Math.max(4, Math.min(8, Math.floor(tMaxLen / pitch)));
      const actualLen = turns * pitch;
      const rMinor = Math.max(0.4, rIn - 0.25);
      const rMajor = rIn + tDepth;
      defs.push(
        `_thd_${tag} = thread(${f(rMinor)}, ${f(rMajor)}, ${f(pitch)}, ${turns}, segs=${Math.min(28, segs)}) | align_z0(${f(-actualLen + 0.35)}) | ${rotMove}`
      );
      cuts.push(`_thd_${tag}`);
      if (femMat) {
        const lMajor = Math.min(rMajor, rIn + tDepth * 0.72);
        const lTurns = Math.max(3, turns - 1);
        const lLen = lTurns * pitch;
        const lSegs = Math.min(28, segs);
        const lMinor = Math.max(0.4, rIn - 0.08);
        const lBoreCut = rIn + 0.06;
        lights.push(
          `fthd_${tag} = thread(${f(lMinor)}, ${f(lMajor)}, ${f(pitch)}, ${lTurns}, segs=${lSegs}) | align_z0(0) | cut(cyl(${f(lBoreCut)}, ${f(lLen + 4)}, segs=${lSegs}, z0=-2)) | align_z0(${f(-actualLen + 0.35 + pitch * 0.5)}) | ${rotMove} | ${femMat}`
        );
      }
    }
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
  return { defs, preCuts, adds, cuts, lights };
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
  const ext1 = Math.max(p1.rOut * 0.68, 18);
  const ext2 = Math.max(p2.rOut * 0.68, 18);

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

  const threadStr = resolveChoiceRaw(values?.thread, values?.threadOther);
  const femMat = femThreadMaterial(values?.material, values?.materialOther);
  const mod1 = buildFemaleEndModifiers("e1", p1.rOut, p1.rIn, p1.wall, e1, threadStr, [0, 0, -ext1], [0, 180, 0], equalEnds ? 36 : 28, ext1 * 0.9, femMat);
  const mod2 = buildFemaleEndModifiers("e2", p2.rOut, p2.rIn, p2.wall, e2, threadStr, [m2x, 0, m2z], [0, angDeg, 0], equalEnds ? 36 : 28, ext2 * 0.9, femMat);

  lines.push(...mod1.defs, ...mod2.defs);

  let expr = equalEnds ? "_body" : "_o_s";
  for (const a of adds) expr += ` | add(${a})`;
  for (const pc of mod1.preCuts) expr += ` | cut(${pc})`;
  for (const pc of mod2.preCuts) expr += ` | cut(${pc})`;
  for (const a of mod1.adds) expr += ` | add(${a})`;
  for (const a of mod2.adds) expr += ` | add(${a})`;
  for (const c of cuts) expr += ` | cut(${c})`;
  for (const c of mod1.cuts) expr += ` | cut(${c})`;
  for (const c of mod2.cuts) expr += ` | cut(${c})`;

  lines.push(`elbow = ${expr} | ${mat}`);
  lines.push(...mod1.lights, ...mod2.lights);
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
  const femMat = femThreadMaterial(values?.material, values?.materialOther);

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

    const m1 = buildFemaleEndModifiers("t1", p1.rOut, p1.rIn, p1.wall, e1, threadStr, [armLen, 0, 0], [0, 90, 0], 32, undefined, femMat);
    const m2 = buildFemaleEndModifiers("t2", p2.rOut, p2.rIn, p2.wall, e2, threadStr, [0, armLen, 0], [-90, 0, 0], 32, undefined, femMat);
    const m3 = buildFemaleEndModifiers("t3", p3.rOut, p3.rIn, p3.wall, e3, threadStr, [0, 0, armLen], [0, 0, 0], 32, undefined, femMat);
    lines.push(...m1.defs, ...m2.defs, ...m3.defs);
    const preCuts = [...m1.preCuts, ...m2.preCuts, ...m3.preCuts];
    const modAdds = [...m1.adds, ...m2.adds, ...m3.adds];
    cuts.push(...m1.cuts, ...m2.cuts, ...m3.cuts);

    let expr = "_c";
    for (const a of adds) expr += ` | add(${a})`;
    for (const pc of preCuts) expr += ` | cut(${pc})`;
    for (const a of modAdds) expr += ` | add(${a})`;
    for (const c of cuts) expr += ` | cut(${c})`;
    lines.push(`tee = ${expr} | ${mat}`);
    lines.push(...m1.lights, ...m2.lights, ...m3.lights);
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

  const m1 = buildFemaleEndModifiers("t1", p1.rOut, p1.rIn, p1.wall, e1, threadStr, [-halfRun, 0, 0], [0, -90, 0], 32, undefined, femMat);
  const m2 = buildFemaleEndModifiers("t2", p2.rOut, p2.rIn, p2.wall, e2, threadStr, [halfRun, 0, 0], [0, 90, 0], 32, undefined, femMat);
  const m3 = buildFemaleEndModifiers(
    "t3",
    p3.rOut,
    p3.rIn,
    p3.wall,
    e3,
    threadStr,
    [branchLen * Math.sin(branchRad), 0, branchLen * Math.cos(branchRad)],
    [0, branchTiltDeg, 0],
    32,
    undefined,
    femMat
  );

  lines.push(...m1.defs, ...m2.defs, ...m3.defs);
  const preCuts = [...m1.preCuts, ...m2.preCuts, ...m3.preCuts];
  const modAdds = [...m1.adds, ...m2.adds, ...m3.adds];
  cuts.push(...m1.cuts, ...m2.cuts, ...m3.cuts);

  let expr = "_o1";
  for (const a of adds) expr += ` | add(${a})`;
  for (const pc of preCuts) expr += ` | cut(${pc})`;
  for (const a of modAdds) expr += ` | add(${a})`;
  for (const c of cuts) expr += ` | cut(${c})`;
  lines.push(`tee = ${expr} | ${mat}`);
  lines.push(...m1.lights, ...m2.lights, ...m3.lights);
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

  const stub = Math.max(pBig.rOut * 0.62, 24);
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
    // Explicit open bore cut so added hollow female collars never leave an internal wall
    lines.push(
      `_bore_r = revolve([(0,${f(-halfLen - 2)}), (${f(pBig.rIn)},${f(-halfLen - 2)}), (${f(pBig.rIn)},${f(xTaper0)}), (${f(pSmall.rIn)},${f(xTaper1)}), (${f(pSmall.rIn)},${f(halfLen + 2)}), (0,${f(halfLen + 2)})], segs=${segs}) | rot(0,90,0)`
    );
    cuts.push("_bore_r");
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

  const femMat = femThreadMaterial(values?.material, values?.materialOther);
  const m1 = buildFemaleEndModifiers("r1", pBig.rOut, pBig.rIn, pBig.wall, big.end, threadStr, [-halfLen, 0, 0], [0, -90, 0], 36, stub * 0.9, femMat);
  const m2 = buildFemaleEndModifiers("r2", pSmall.rOut, pSmall.rIn, pSmall.wall, small.end, threadStr, [halfLen, 0, smallZOff], [0, 90, 0], 36, stub * 0.9, femMat);
  lines.push(...m1.defs, ...m2.defs);
  const preCuts = [...m1.preCuts, ...m2.preCuts];
  const modAdds = [...m1.adds, ...m2.adds];
  cuts.push(...m1.cuts, ...m2.cuts);

  let expr = isEcc ? "_o1" : "_body";
  for (const a of adds) expr += ` | add(${a})`;
  for (const pc of preCuts) expr += ` | cut(${pc})`;
  for (const a of modAdds) expr += ` | add(${a})`;
  for (const c of cuts) expr += ` | cut(${c})`;
  lines.push(`reducer = ${expr} | ${mat}`);
  lines.push(...m1.lights, ...m2.lights);
  return { code: lines.join("\n") };
}

export function translateNipple(values: any): { code?: string; error?: string } {
  const matCode = normalizeFittingMaterialCode(values?.material, values?.materialOther);
  if (!matCode) return { error: "size missing: material" };

  const kind = cleanStr(values?.kind).toUpperCase();
  if (kind === "SOCKET" || kind === "PIPE SOCKET") {
    let socketType = resolveChoiceRaw(values?.type, values?.typeOther).toUpperCase();
    if (socketType === "NONE" || socketType === "PLAIN") socketType = "";

    const s1Raw = normalizeInchKey(values?.size1, values?.size1Other);
    const s2Raw = normalizeInchKey(values?.size2, values?.size2Other);
    const e1Raw = cleanStr(values?.end1).toUpperCase();
    const e2Raw = cleanStr(values?.end2).toUpperCase();
    let threadStr = resolveChoiceRaw(values?.thread, values?.threadOther).toUpperCase();
    if (threadStr === "BSPP") threadStr = "G";
    else if (threadStr === "BSPT" || threadStr.includes("CONICAL") || threadStr === "R" || threadStr === "RC" || threadStr.replace(/\s+/g, "") === "RXRC") threadStr = "RC";
    const classSch = normalizeScheduleKey(values?.classOrSch, values?.classOrSchOther) || "SCH40";

    let left = { end: e1Raw, size: s1Raw };
    let right = { end: e2Raw, size: s2Raw };

    if (!left.size && !right.size) {
      left.size = "2";
      right.size = socketType === "REDUCING" ? "1" : "2";
    } else if (left.size && !right.size) {
      right.size = socketType === "REDUCING" ? stepDownInchSize(left.size) : left.size;
    } else if (!left.size && right.size) {
      left.size = right.size;
      right.size = socketType === "REDUCING" ? stepDownInchSize(left.size) : left.size;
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

    const isReducing = socketType === "REDUCING" || Math.abs(pLeft.rOut - pRight.rOut) > 0.2;
    const leftWeld = isWeldEnd(left.end);
    const rightWeld = isWeldEnd(right.end);
    const leftThreaded = !leftWeld && isThreadedEnd(left.end, threadStr);
    const rightThreaded = !rightWeld && isThreadedEnd(right.end, threadStr);

    const makeSocketEnd = (p: { rOut: number; rIn: number; wall: number }, threaded: boolean, weld: boolean) => {
      const rBore = Math.max(2.0, p.rIn);
      const tDepth = Math.max(1.0, Math.min(2.6, Math.max(p.wall * 0.6, p.rOut * 0.075)));
      const pitch = Math.max(1.8, Math.min(4.0, tDepth * 1.65));
      const rThdIn = Math.max(1.6, rBore - 0.25);
      const rThdMajor = rBore + tDepth;
      const rWeldPocket = Math.max(rBore + 1.2, p.rOut);
      const maxInner = threaded ? rThdMajor : (weld ? rWeldPocket : rBore);
      const extraWall = Math.max(4.0, p.wall * 1.4, p.rOut * 0.22);
      const rOut = Math.max(p.rOut + extraWall, maxInner + Math.max(2.8, p.wall * 0.9));
      const targetPocket = Math.max(12, Math.min(32, p.rOut * 0.78));
      const turns = threaded ? Math.max(4, Math.min(10, Math.floor(targetPocket / pitch))) : 0;
      const thdLen = turns * pitch;
      const pocketLen = threaded ? thdLen + 1.2 : (weld ? targetPocket : 0);
      return {
        rOut,
        rBore,
        rThdIn,
        rThdMajor,
        rWeldPocket,
        tDepth,
        pitch,
        turns,
        thdLen,
        pocketLen,
        threaded,
        weld
      };
    };

    const eL = makeSocketEnd(pLeft, leftThreaded, leftWeld);
    const eR = makeSocketEnd(pRight, rightThreaded, rightWeld);

    const baseLen = isReducing
      ? Math.max(46, Math.min(220, Math.max(odLeft, odRight) * 1.35))
      : Math.max(38, Math.min(200, odLeft * 1.18));
    const minLen = eL.pocketLen + eR.pocketLen + (isReducing ? 16 : 8);
    const totalLen = Math.max(baseLen, minLen);
    const hL = totalLen / 2;
    const chL = Math.max(0.8, Math.min(2.6, (eL.rOut - (eL.weld ? eL.rWeldPocket : eL.rBore)) * 0.28));
    const chR = Math.max(0.8, Math.min(2.6, (eR.rOut - (eR.weld ? eR.rWeldPocket : eR.rBore)) * 0.28));
    const segs = 48;

    const lines: string[] = [`units("mm")`];
    const cuts: string[] = [];

    if (!isReducing) {
      const rSo = Math.max(eL.rOut, eR.rOut);
      const ch = Math.min(chL, chR);
      const rBore = Math.min(eL.rBore, eR.rBore);
      lines.push(
        `_core = revolve([(0,${f(-hL)}), (${f(rSo - ch)},${f(-hL)}), (${f(rSo)},${f(-hL + ch)}), (${f(rSo)},${f(hL - ch)}), (${f(rSo - ch)},${f(hL)}), (0,${f(hL)})], segs=${segs}) | rot(0,90,0)`
      );
      lines.push(`_bore = cyl(${f(rBore)}, ${f(totalLen + 4)}, segs=${segs}, axis=x, at=(0,0,0))`);
      cuts.push("_bore");
    } else {
      const segLenL = Math.max(eL.pocketLen + 4, totalLen * 0.36);
      const segLenR = Math.max(eR.pocketLen + 4, totalLen * 0.36);
      const xT0 = -hL + segLenL;
      const xT1 = hL - segLenR;
      const taperLen = Math.max(1, xT1 - xT0);

      lines.push(
        `_core = revolve([(0,${f(-hL)}), (${f(eL.rOut - chL)},${f(-hL)}), (${f(eL.rOut)},${f(-hL + chL)}), (${f(eL.rOut)},${f(xT0)}), (${f(eR.rOut)},${f(xT1)}), (${f(eR.rOut)},${f(hL - chR)}), (${f(eR.rOut - chR)},${f(hL)}), (0,${f(hL)})], segs=${segs}) | rot(0,90,0)`
      );
      lines.push(`_bore_l = cyl(${f(eL.rBore)}, ${f(segLenL + 3)}, segs=${segs}, z0=${f(-hL - 2)}) | rot(0,90,0)`);
      lines.push(`_bore_m = cone(${f(eL.rBore)}, ${f(eR.rBore)}, ${f(taperLen + 2)}, segs=${segs}, z0=${f(xT0 - 1)}) | rot(0,90,0)`);
      lines.push(`_bore_r = cyl(${f(eR.rBore)}, ${f(segLenR + 3)}, segs=${segs}, z0=${f(xT1 - 1)}) | rot(0,90,0)`);
      cuts.push("_bore_l", "_bore_m", "_bore_r");
    }

    const femMat = femThreadMaterial(values?.material, values?.materialOther);
    const sockLights: string[] = [];
    if (eL.weld) {
      lines.push(`_wl = cyl(${f(eL.rWeldPocket)}, ${f(eL.pocketLen + 1.5)}, segs=${segs}, z0=-1.5) | rot(0,90,0) | move(${f(-hL)},0,0)`);
      cuts.push("_wl");
    } else if (eL.threaded) {
      const rCutL = Math.max(0.5, eL.rThdIn);
      lines.push(
        `_tl = thread(${f(rCutL)}, ${f(eL.rThdMajor)}, ${f(eL.pitch)}, ${eL.turns}, segs=28) | align_z0(0) | rot(0,90,0) | move(${f(-hL - 0.35)},0,0)`
      );
      cuts.push("_tl");
      const lMajor = Math.min(eL.rThdMajor, eL.rBore + eL.tDepth * 0.72);
      const lTurnsL = Math.max(3, eL.turns - 1);
      const lLenL = lTurnsL * eL.pitch;
      const lMinorL = Math.max(0.4, eL.rBore - 0.08);
      sockLights.push(
        `fthd_l = thread(${f(lMinorL)}, ${f(lMajor)}, ${f(eL.pitch)}, ${lTurnsL}, segs=28) | align_z0(0) | cut(cyl(${f(eL.rBore + 0.06)}, ${f(lLenL + 4)}, segs=28, z0=-2)) | align_z0(${f(eL.pitch * 0.5)}) | rot(0,90,0) | move(${f(-hL - 0.35)},0,0) | ${femMat}`
      );
    }

    if (eR.weld) {
      lines.push(`_wr = cyl(${f(eR.rWeldPocket)}, ${f(eR.pocketLen + 1.5)}, segs=${segs}, z0=-1.5) | rot(0,-90,0) | move(${f(hL)},0,0)`);
      cuts.push("_wr");
    } else if (eR.threaded) {
      const rCutR = Math.max(0.5, eR.rThdIn);
      lines.push(
        `_tr = thread(${f(rCutR)}, ${f(eR.rThdMajor)}, ${f(eR.pitch)}, ${eR.turns}, segs=28) | align_z0(0) | rot(0,-90,0) | move(${f(hL + 0.35)},0,0)`
      );
      cuts.push("_tr");
      const rMajor = Math.min(eR.rThdMajor, eR.rBore + eR.tDepth * 0.72);
      const lTurnsR = Math.max(3, eR.turns - 1);
      const lLenR = lTurnsR * eR.pitch;
      const lMinorR = Math.max(0.4, eR.rBore - 0.08);
      sockLights.push(
        `fthd_r = thread(${f(lMinorR)}, ${f(rMajor)}, ${f(eR.pitch)}, ${lTurnsR}, segs=28) | align_z0(0) | cut(cyl(${f(eR.rBore + 0.06)}, ${f(lLenR + 4)}, segs=28, z0=-2)) | align_z0(${f(eR.pitch * 0.5)}) | rot(0,-90,0) | move(${f(hL + 0.35)},0,0) | ${femMat}`
      );
    }

    let expr = "_core";
    for (const c of cuts) expr += ` | cut(${c})`;
    lines.push(`socket = ${expr} | ${mat}`);
    lines.push(...sockLights);
    return { code: lines.join("\n") };
  }

  let nippleType = resolveChoiceRaw(values?.type, values?.typeOther).toUpperCase();
  if (nippleType === "NONE" || nippleType === "PLAIN") nippleType = "";
  const isHex = nippleType === "HEX";
  const isExtension = nippleType === "EXTENSION";
  const isBarrelOrExt = nippleType === "BARREL" || isExtension;

  const s1Raw = normalizeInchKey(values?.size1, values?.size1Other);
  const s2Raw = normalizeInchKey(values?.size2, values?.size2Other);
  const e1Raw = isHex ? "THD" : cleanStr(values?.end1).toUpperCase();
  const e2Raw = isHex ? "THD" : cleanStr(values?.end2).toUpperCase();
  let threadStr = resolveChoiceRaw(values?.thread, values?.threadOther).toUpperCase();
  if (threadStr === "BSPP") threadStr = "G";
  else if (threadStr === "BSPT" || threadStr.includes("CONICAL") || threadStr === "R" || threadStr === "RC" || threadStr.replace(/\s+/g, "") === "RXRC") {
    if (isExtension) {
      const hasM = e1Raw === "M" || e2Raw === "M";
      const hasF = e1Raw === "F" || e2Raw === "F";
      if (hasM && hasF) threadStr = "RXRC";
      else if (hasF) threadStr = "RC";
      else if (hasM) threadStr = "R";
      else if (threadStr === "BSPT" || threadStr.includes("CONICAL")) threadStr = "R";
    } else {
      threadStr = "R";
    }
  }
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
  const leftFemale = isExtension && left.end === "F";
  const rightFemale = isExtension && right.end === "F";
  const leftBevel = !isHex && isWeldEnd(left.end);
  const rightBevel = !isHex && isWeldEnd(right.end);
  const leftThreaded = !leftFemale && !leftBevel && (isHex || isThreadedEnd(left.end, threadStr));
  const rightThreaded = !rightFemale && !rightBevel && (isHex || isThreadedEnd(right.end, threadStr));

  const makeMaleSpecs = (p: { rOut: number; rIn: number; wall: number }, threaded: boolean) => {
    const rawDepth = Math.max(1.15, Math.min(2.8, Math.max(p.wall * 0.65, p.rOut * 0.085)));
    const rMinor = Math.max(p.rIn + 0.45, p.rOut - rawDepth);
    const tDepth = Math.max(0.6, p.rOut - rMinor);
    const pitch = Math.max(1.8, Math.min(4.2, tDepth * 1.65));
    const targetLen = Math.min(totalLen * 0.36, Math.max(14, p.rOut * 0.7));
    const turns = threaded ? Math.max(4, Math.min(12, Math.floor(targetLen / pitch))) : 0;
    const thdLen = turns * pitch;
    return { tDepth, pitch, turns, thdLen, rMinor };
  };

  const tL = makeMaleSpecs(pLeft, leftThreaded);
  const tR = makeMaleSpecs(pRight, rightThreaded);
  const minBaseHexW = isHex ? Math.max(10, Math.min(28, totalLen * 0.24)) : 0;
  const minPipeLen = isHex
    ? Math.max(
        (leftThreaded ? tL.thdLen : 0) + (rightThreaded ? tR.thdLen : 0) + minBaseHexW + 6,
        (Math.max(leftThreaded ? tL.thdLen : 0, rightThreaded ? tR.thdLen : 0) + minBaseHexW / 2 + 3) * 2
      )
    : (leftThreaded ? tL.thdLen : 0) + (rightThreaded ? tR.thdLen : 0) + 12;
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
    const hexW = isHex ? Math.max(10, Math.min(28, totalLen * 0.24)) : 0;
    const segLenL = isHex
      ? hL - hexW * 0.25
      : Math.max(tL.thdLen + 6, totalLen * 0.36);
    const segLenR = isHex
      ? hL - hexW * 0.25
      : Math.max(tR.thdLen + 6, totalLen * 0.36);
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
    if (isHex) {
      const rMax = Math.max(pLeft.rOut, pRight.rOut);
      const acrossFlats = rMax * 2 + Math.max(6, rMax * 0.42);
      const Rhex = acrossFlats / Math.sqrt(3);
      lines.push(
        `_h_round = revolve([(0,${f(-hexW / 2)}), (${f(acrossFlats * 0.48)},${f(-hexW / 2)}), (${f(Rhex + 0.1)},${f(-hexW * 0.36)}), (${f(Rhex + 0.1)},${f(hexW * 0.36)}), (${f(acrossFlats * 0.48)},${f(hexW / 2)}), (0,${f(hexW / 2)})], segs=48)`
      );
      lines.push(`_hex = cyl(${f(Rhex)}, ${f(hexW)}, segs=6, at=(0,0,0)) | intersect(_h_round) | rot(0,90,0)`);
      adds.push("_hex");
    }
    const taperLen = Math.max(0.5, xT1 - xT0);
    lines.push(`_bore_l = cyl(${f(pLeft.rIn)}, ${f(segLenL + 3)}, segs=${segs}, z0=${f(-hL - 2)}) | rot(0,90,0)`);
    lines.push(`_bore_m = cone(${f(pLeft.rIn)}, ${f(pRight.rIn)}, ${f(taperLen + 2)}, segs=${segs}, z0=${f(xT0 - 1)}) | rot(0,90,0)`);
    lines.push(`_bore_r = cyl(${f(pRight.rIn)}, ${f(segLenR + 3)}, segs=${segs}, z0=${f(xT1 - 1)}) | rot(0,90,0)`);
    cuts.push("_bore_l", "_bore_m", "_bore_r");
  }

  const femMatNip = femThreadMaterial(values?.material, values?.materialOther);
  const nipLights: string[] = [];
  if (leftThreaded) {
    lines.push(
      `_tl = thread(${f(tL.rMinor)}, ${f(pLeft.rOut)}, ${f(tL.pitch)}, ${tL.turns}, segs=24) | align_z0(0) | rot(0,90,0) | move(${f(-hL)},0,0)`
    );
    adds.push("_tl");
  } else if (leftFemale) {
    const ml = buildFemaleEndModifiers("nf_l", pLeft.rOut, pLeft.rIn, pLeft.wall, "F", threadStr, [-hL, 0, 0], [0, -90, 0], 32, undefined, femMatNip);
    lines.push(...ml.defs);
    adds.push(...ml.adds);
    cuts.push(...ml.cuts);
    nipLights.push(...ml.lights);
  }
  if (rightThreaded) {
    lines.push(
      `_tr = thread(${f(tR.rMinor)}, ${f(pRight.rOut)}, ${f(tR.pitch)}, ${tR.turns}, segs=24) | align_z0(0) | rot(0,-90,0) | move(${f(hL)},0,0)`
    );
    adds.push("_tr");
  } else if (rightFemale) {
    const mr = buildFemaleEndModifiers("nf_r", pRight.rOut, pRight.rIn, pRight.wall, "F", threadStr, [hL, 0, 0], [0, 90, 0], 32, undefined, femMatNip);
    lines.push(...mr.defs);
    adds.push(...mr.adds);
    cuts.push(...mr.cuts);
    nipLights.push(...mr.lights);
  }

  let expr = "_core";
  for (const a of adds) expr += ` | add(${a})`;
  for (const c of cuts) expr += ` | cut(${c})`;
  lines.push(`nipple = ${expr} | ${mat}`);
  lines.push(...nipLights);
  return { code: lines.join("\n") };
}

export function translateUnion(values: any, extraArgs?: any) {
  const rawType = resolveChoiceRaw(values?.unionType, values?.unionTypeOther).toUpperCase();
  let unionType = "NORMAL";
  if (rawType === "FERRULE") {
    unionType = "FERRULE";
  } else if (rawType === "FERRULE W 3PC" || rawType === "WELD 3PC" || rawType === "3PC" || rawType === "W 3PC") {
    unionType = "FERRULE W 3PC";
  } else if (rawType === "FERRULE W 5PC" || rawType === "WELD 5PC" || rawType === "5PC" || rawType === "W 5PC") {
    unionType = "FERRULE W 5PC";
  }

  const sizeUnitRaw = cleanStr(values?.sizeUnit).toUpperCase();
  const isMm = sizeUnitRaw === "MM";
  const exploded = Boolean(extraArgs?.exploded || values?.exploded);

  const parseSideOd = (val: any, otherVal: any): number | null => {
    const raw = resolveChoiceRaw(val, otherVal);
    if (!raw) return null;
    if (isMm) {
      const n = parseNum(raw.replace(/\s*mm$/i, ""));
      if (n === null || n <= 0) return null;
      return Math.max(4, Math.min(400, n));
    }
    const key = normalizeInchKey(val, otherVal);
    if (!key) return null;
    return inchToOdMm(key);
  };

  let od1 = parseSideOd(values?.size1, values?.size1Other);
  let od2 = parseSideOd(values?.size2, values?.size2Other);

  if (od1 === null && od2 === null) {
    const fallbackOd = isMm ? (unionType === "FERRULE" ? 12 : 25) : inchToOdMm("1");
    od1 = fallbackOd;
    od2 = fallbackOd;
  } else if (od1 !== null && od2 === null) {
    od2 = od1;
  } else if (od1 === null && od2 !== null) {
    od1 = od2;
  }

  // Bigger end on left (-X), smaller end on right (+X)
  const odLeft = Math.max(od1!, od2!);
  const odRight = Math.min(od1!, od2!);

  const isNormal = unionType === "NORMAL";
  const schKey = isNormal ? (normalizeScheduleKey(values?.schedule, values?.scheduleOther) || "SCH40") : "SCH40";

  const makeRadii = (od: number) => {
    if (unionType === "FERRULE") {
      const rOut = od / 2;
      const wall = Math.max(1.0, Math.min(rOut * 0.36, Math.max(1.2, od * 0.11)));
      const rIn = Math.max(0.6, rOut - wall);
      return { od, rOut, rIn, wall };
    }
    return calcPipeRadii(od, scheduleWallMm(od, schKey));
  };

  const pLeft = makeRadii(odLeft);
  const pRight = makeRadii(odRight);
  const maxR = Math.max(pLeft.rOut, pRight.rOut);
  const mat = fittingMaterial(values?.material, values?.materialOther);
  const matCode = normalizeFittingMaterialCode(values?.material, values?.materialOther);
  const ferruleMat = matCode === "BRASS"
    ? `mat("ferrule", color=(0.90,0.78,0.46), metallic=0.90, roughness=0.28)`
    : `mat("ferrule", color=(0.48,0.53,0.59), metallic=0.92, roughness=0.24)`;

  const gap = exploded ? Math.max(10, maxR * 0.9) : 0;
  const segs = 48;
  const lines: string[] = [`units("mm")`];

  const hexNutLines = (
    name: string,
    centerX: number,
    width: number,
    rOutMax: number,
    rBore: number,
    matExpr: string
  ) => {
    const acrossFlats = rOutMax * 2 + Math.max(5.5, rOutMax * 0.42);
    const Rhex = acrossFlats / Math.sqrt(3);
    const hw = width / 2;
    const ch = Math.max(0.9, Math.min(width * 0.14, (Rhex - acrossFlats * 0.46)));
    lines.push(
      `_${name}_rnd = revolve([(0,${f(-hw)}), (${f(acrossFlats * 0.48)},${f(-hw)}), (${f(Rhex + 0.1)},${f(-hw + ch)}), (${f(Rhex + 0.1)},${f(hw - ch)}), (${f(acrossFlats * 0.48)},${f(hw)}), (0,${f(hw)})], segs=48)`
    );
    lines.push(
      `_${name}_hex = cyl(${f(Rhex)}, ${f(width)}, segs=6, at=(0,0,0)) | intersect(_${name}_rnd) | rot(0,90,0)`
    );
    lines.push(
      `_${name}_bore = cyl(${f(rBore)}, ${f(width + 2)}, segs=${segs}, axis=x, at=(0,0,0))`
    );
    lines.push(
      `${name} = _${name}_hex | cut(_${name}_bore) | move(${f(centerX)},0,0) | ${matExpr}`
    );
  };

  const makeWeldOrThreadEnd = (
    name: string,
    p: { rOut: number; rIn: number; wall: number },
    endLen: number,
    shoulderLen: number,
    shoulderR: number,
    centerX: number,
    side: "left" | "right",
    mode: "thread" | "weld"
  ) => {
    const dir = side === "left" ? 1 : -1;
    const half = endLen / 2;
    // Build in Z centered at 0: outer mouth at -half (left) or +half (right)
    // After rot(0,90,0), +Z maps to +X
    const zMouth = side === "left" ? -half : half;
    const zInner = -zMouth;
    const zSh = zInner - dir * shoulderLen;

    const rBore = p.rIn;
    const rO = p.rOut;
    const pts: string[] = [];

    if (mode === "weld") {
      const bLen = Math.max(1.4, Math.min(5, p.wall * 0.78));
      const bRad = Math.max(rBore + 0.4, rO - p.wall * 0.55);
      const zBev = zMouth + dir * bLen;
      pts.push(
        `(0,${f(zMouth)})`,
        `(${f(bRad)},${f(zMouth)})`,
        `(${f(rO)},${f(zBev)})`,
        `(${f(rO)},${f(zSh)})`,
        `(${f(shoulderR)},${f(zSh)})`,
        `(${f(shoulderR)},${f(zInner)})`,
        `(0,${f(zInner)})`
      );
      lines.push(`_${name}_body = revolve([${pts.join(", ")}], segs=${segs}) | rot(0,90,0)`);
      lines.push(`_${name}_bore = cyl(${f(rBore)}, ${f(endLen + 4)}, segs=${segs}, axis=x, at=(0,0,0))`);
      lines.push(`${name} = _${name}_body | cut(_${name}_bore) | move(${f(centerX)},0,0) | ${mat}`);
    } else {
      const tDepth = Math.max(0.6, Math.min(1.8, p.wall * 0.40, rO * 0.055));
      const pitch = Math.max(1.15, Math.min(2.8, tDepth * 1.45));
      const targetThd = Math.min((endLen - shoulderLen) * 0.72, Math.max(8, rO * 0.65));
      const turns = Math.max(3, Math.min(12, Math.floor(targetThd / pitch)));
      const thdLen = turns * pitch;
      const rMinor = Math.max(rBore + 0.45, rO - tDepth);
      const zThdEnd = zMouth + dir * thdLen;

      pts.push(
        `(0,${f(zMouth)})`,
        `(${f(rMinor)},${f(zMouth)})`,
        `(${f(rMinor)},${f(zThdEnd + dir * 0.15)})`,
        `(${f(rO)},${f(zThdEnd)})`,
        `(${f(rO)},${f(zSh)})`,
        `(${f(shoulderR)},${f(zSh)})`,
        `(${f(shoulderR)},${f(zInner)})`,
        `(0,${f(zInner)})`
      );
      lines.push(`_${name}_body = revolve([${pts.join(", ")}], segs=${segs}) | rot(0,90,0)`);
      lines.push(`_${name}_bore = cyl(${f(rBore)}, ${f(endLen + 4)}, segs=${segs}, axis=x, at=(0,0,0))`);
      if (side === "left") {
        lines.push(`_${name}_thd = thread(${f(rMinor)}, ${f(rO)}, ${f(pitch)}, ${turns}, segs=24) | align_z0(0) | rot(0,90,0) | move(${f(-half)},0,0)`);
      } else {
        lines.push(`_${name}_thd = thread(${f(rMinor)}, ${f(rO)}, ${f(pitch)}, ${turns}, segs=24) | align_z0(0) | rot(0,-90,0) | move(${f(half)},0,0)`);
      }
      lines.push(`${name} = _${name}_body | add(_${name}_thd) | cut(_${name}_bore) | move(${f(centerX)},0,0) | ${mat}`);
    }
  };

  if (unionType === "FERRULE") {
    // Ferrule: middle body + 2 ferrule rings + 2 nuts + 2 tubes (7 separate parts)
    const midW = Math.max(16, maxR * 1.45);
    const nutW = Math.max(11, maxR * 0.92);
    const ringW = Math.max(4.5, maxR * 0.36);
    const tubeLen = Math.max(20, maxR * 2.1);

    const midHole = Math.max(pLeft.rIn, pRight.rIn) * 0.95;
    hexNutLines("body", 0, midW, maxR + 1.5, midHole, mat);

    const ringBaseGap = exploded ? gap * 0.65 : 1.0;
    const nutBaseGap = exploded ? gap * 0.75 : 1.0;
    const tubeBaseGap = exploded ? gap * 0.85 : 0.0;

    // Left ferrule ring (tapered cone facing into body, real open bore)
    const xRingL = -(midW / 2 + ringBaseGap + ringW / 2);
    const rlO1 = pLeft.rOut + Math.max(2.0, pLeft.rOut * 0.28);
    const rlO2 = pLeft.rOut + Math.max(0.8, pLeft.rOut * 0.12);
    lines.push(
      `_fl = revolve([(0,${f(-ringW / 2)}), (${f(rlO1)},${f(-ringW / 2)}), (${f(rlO2)},${f(ringW / 2)}), (0,${f(ringW / 2)})], segs=${segs}) | rot(0,90,0)`
    );
    lines.push(`_fl_bore = cyl(${f(pLeft.rOut + 0.1)}, ${f(ringW + 2)}, segs=${segs}, axis=x, at=(0,0,0))`);
    lines.push(`ferrule_left = _fl | cut(_fl_bore) | move(${f(xRingL)},0,0) | ${ferruleMat}`);

    // Right ferrule ring (mirrored tapered cone facing into body, real open bore)
    const xRingR = midW / 2 + ringBaseGap + ringW / 2;
    const rrO1 = pRight.rOut + Math.max(0.8, pRight.rOut * 0.12);
    const rrO2 = pRight.rOut + Math.max(2.0, pRight.rOut * 0.28);
    lines.push(
      `_fr = revolve([(0,${f(-ringW / 2)}), (${f(rrO1)},${f(-ringW / 2)}), (${f(rrO2)},${f(ringW / 2)}), (0,${f(ringW / 2)})], segs=${segs}) | rot(0,90,0)`
    );
    lines.push(`_fr_bore = cyl(${f(pRight.rOut + 0.1)}, ${f(ringW + 2)}, segs=${segs}, axis=x, at=(0,0,0))`);
    lines.push(`ferrule_right = _fr | cut(_fr_bore) | move(${f(xRingR)},0,0) | ${ferruleMat}`);

    // Left & right compression nuts
    const xNutL = -(midW / 2 + ringBaseGap + ringW + nutBaseGap + nutW / 2);
    const xNutR = midW / 2 + ringBaseGap + ringW + nutBaseGap + nutW / 2;
    hexNutLines("nut_left", xNutL, nutW, pLeft.rOut + 2.2, pLeft.rOut + 0.15, mat);
    hexNutLines("nut_right", xNutR, nutW, pRight.rOut + 2.2, pRight.rOut + 0.15, mat);

    // Left & right tubes
    const xTubeL = xNutL - nutW / 2 - tubeBaseGap - tubeLen / 2;
    const xTubeR = xNutR + nutW / 2 + tubeBaseGap + tubeLen / 2;
    lines.push(
      `tube_left = pipe(${f(pLeft.rOut)}, ${f(pLeft.rIn)}, ${f(tubeLen)}, segs=${segs}, at=(0,0,0)) | rot(0,90,0) | move(${f(xTubeL)},0,0) | ${mat}`
    );
    lines.push(
      `tube_right = pipe(${f(pRight.rOut)}, ${f(pRight.rIn)}, ${f(tubeLen)}, segs=${segs}, at=(0,0,0)) | rot(0,90,0) | move(${f(xTubeR)},0,0) | ${mat}`
    );
  } else if (unionType === "FERRULE W 5PC") {
    // 5PC: 2 weld end pieces + 2 nuts + 1 removable middle body
    const midW = Math.max(18, maxR * 1.4);
    const nutW = Math.max(12, maxR * 0.85);
    const endLen = Math.max(22, maxR * 1.7);
    const shLen = Math.max(5.5, maxR * 0.35);

    const midHole = Math.max(pLeft.rIn, pRight.rIn);
    const midR = maxR + Math.max(2.5, maxR * 0.16);
    const ch = Math.max(1.0, Math.min(3.5, midW * 0.09));
    lines.push(
      `_mid_body = revolve([(0,${f(-midW / 2)}), (${f(midR - ch)},${f(-midW / 2)}), (${f(midR)},${f(-midW / 2 + ch)}), (${f(midR)},${f(midW / 2 - ch)}), (${f(midR - ch)},${f(midW / 2)}), (0,${f(midW / 2)})], segs=${segs}) | rot(0,90,0)`
    );
    lines.push(`_mid_bore = cyl(${f(midHole)}, ${f(midW + 2)}, segs=${segs}, axis=x, at=(0,0,0))`);
    lines.push(`body = _mid_body | cut(_mid_bore) | move(0,0,0) | ${mat}`);

    const nutGap = exploded ? gap * 0.72 : 1.0;
    const endGap = exploded ? gap * 0.88 : 1.2;

    const xNutL = -(midW / 2 + nutGap + nutW / 2);
    const xNutR = midW / 2 + nutGap + nutW / 2;
    hexNutLines("nut_left", xNutL, nutW, pLeft.rOut + 2.5, pLeft.rOut + 0.3, mat);
    hexNutLines("nut_right", xNutR, nutW, pRight.rOut + 2.5, pRight.rOut + 0.3, mat);

    const xEndL = xNutL - nutW / 2 - endGap - endLen / 2;
    const xEndR = xNutR + nutW / 2 + endGap + endLen / 2;
    makeWeldOrThreadEnd("end_left", pLeft, endLen, shLen, pLeft.rOut + Math.max(3, pLeft.rOut * 0.24), xEndL, "left", "weld");
    makeWeldOrThreadEnd("end_right", pRight, endLen, shLen, pRight.rOut + Math.max(3, pRight.rOut * 0.24), xEndR, "right", "weld");
  } else if (unionType === "FERRULE W 3PC") {
    // FERRULE W 3PC: 2 weld end pieces + 1 central hex nut (3 parts) — unchanged
    const nutW = Math.max(16, maxR * 1.18);
    const endLen = Math.max(24, maxR * 1.85);
    const shLen = Math.max(5.5, maxR * 0.36);

    const nutHole = Math.max(pLeft.rOut, pRight.rOut) * 0.98 + 0.4;
    hexNutLines("nut", 0, nutW, maxR + 2.6, nutHole, mat);

    const endGap = exploded ? gap : 0.8;
    const xEndL = -(nutW / 2 + endGap + endLen / 2);
    const xEndR = nutW / 2 + endGap + endLen / 2;

    makeWeldOrThreadEnd(
      "end_left",
      pLeft,
      endLen,
      shLen,
      pLeft.rOut + Math.max(3.5, pLeft.rOut * 0.26),
      xEndL,
      "left",
      "weld"
    );
    makeWeldOrThreadEnd(
      "end_right",
      pRight,
      endLen,
      shLen,
      pRight.rOut + Math.max(3.5, pRight.rOut * 0.26),
      xEndR,
      "right",
      "weld"
    );
  } else {
    // NORMAL (threaded) 3-part octagonal pipe union matching reference dimensions
    const UNION_NORMAL_DIMS_IN: Array<{ inch: number; B: number; L: number }> = [
      { inch: 0.125, B: 1.375, L: 1.625 },
      { inch: 0.25,  B: 1.375, L: 1.625 },
      { inch: 0.375, B: 1.625, L: 1.750 },
      { inch: 0.5,   B: 1.813, L: 2.000 },
      { inch: 0.75,  B: 2.250, L: 2.313 },
      { inch: 1.0,   B: 2.563, L: 2.500 },
      { inch: 1.25,  B: 3.063, L: 2.813 },
      { inch: 2.0,   B: 4.063, L: 3.438 }
    ];

    const lookupNormalDimsMm = (odMm: number): { B: number; L: number } => {
      // Convert OD back to closest nominal inch size for table lookup/interpolation
      let nomIn = NaN;
      const entries = Object.keys(PIPE_INCH_OD_MM);
      let bestDiff = Infinity;
      for (const k of entries) {
        const diff = Math.abs(PIPE_INCH_OD_MM[k] - odMm);
        if (diff < bestDiff) {
          bestDiff = diff;
          nomIn = parseInchNumeric(k);
        }
      }
      if (isNaN(nomIn) || bestDiff > 8) {
        nomIn = Math.max(0.125, (odMm - 6) / 25.4);
      }

      const tbl = UNION_NORMAL_DIMS_IN;
      if (nomIn <= tbl[0].inch) {
        return { B: tbl[0].B * 25.4, L: tbl[0].L * 25.4 };
      }
      for (let i = 0; i < tbl.length - 1; i++) {
        const a = tbl[i];
        const b = tbl[i + 1];
        if (Math.abs(nomIn - a.inch) < 0.01) return { B: a.B * 25.4, L: a.L * 25.4 };
        if (Math.abs(nomIn - b.inch) < 0.01) return { B: b.B * 25.4, L: b.L * 25.4 };
        if (nomIn > a.inch && nomIn < b.inch) {
          const t = (nomIn - a.inch) / (b.inch - a.inch);
          return {
            B: (a.B + (b.B - a.B) * t) * 25.4,
            L: (a.L + (b.L - a.L) * t) * 25.4
          };
        }
      }
      const last = tbl[tbl.length - 1];
      const scale = nomIn / last.inch;
      return {
        B: last.B * (0.35 + 0.65 * scale) * 25.4,
        L: last.L * (0.55 + 0.45 * scale) * 25.4
      };
    };

    const dMain = lookupNormalDimsMm(odLeft);
    const dEndA = lookupNormalDimsMm(odLeft);
    const dEndB = lookupNormalDimsMm(odRight);

    const cosOct = Math.cos(Math.PI / 8); // ~0.92388
    const B = dMain.B;                    // Nut width across flats (bigger end)
    const L = dMain.L;                    // Total assembled length
    const RoctNut = (B / 2) / cosOct;

    // Octagon end body across-flats proportional to each end's own size, strictly smaller than nut
    const afA = Math.min(B * 0.78, Math.max(pLeft.rOut * 2 + 5.5, dEndA.B * 0.70));
    const afB = Math.min(B * 0.78, Math.max(pRight.rOut * 2 + 5.5, dEndB.B * 0.70));
    const RoctA = (afA / 2) / cosOct;
    const RoctB = (afB / 2) / cosOct;

    // Axial lengths matching compact total length L when together
    const nutW = L * 0.38;
    const bodyLenA = (L - nutW) / 2;
    const bodyLenB = (L - nutW) / 2;
    const collarLen = Math.max(2.2, Math.min(nutW * 0.24, L * 0.085));
    const seatLen = Math.max(1.8, Math.min(nutW * 0.18, L * 0.068));
    const spigotLen = Math.max(5.0, Math.min(nutW * 0.50, nutW - (collarLen + seatLen) - 1.0));

    // Internal bore radii & female thread dimensions (open bore at both ends)
    const boreA = Math.max(1.8, Math.min(pLeft.rIn, afA * 0.39));
    const boreB = Math.max(1.8, Math.min(pRight.rIn, afB * 0.39));
    const makeFemThd = (rBore: number, af: number, lenAvail: number) => {
      const wall = Math.max(1.5, af / 2 - rBore);
      const depth = Math.max(0.95, Math.min(2.4, wall * 0.42, rBore * 0.22));
      const pitch = Math.max(1.6, Math.min(3.6, depth * 1.65));
      const tLen = Math.max(pitch * 3.5, lenAvail * 0.8);
      const turns = Math.max(3, Math.min(8, Math.floor(tLen / pitch)));
      const rMinor = Math.max(0.5, rBore - 0.25);
      const rMajor = Math.min(af / 2 - 1.1, rBore + depth);
      return { pitch, turns, actualLen: turns * pitch, rMinor, rMajor };
    };
    const fThdA = makeFemThd(boreA, afA, bodyLenA);
    const fThdB = makeFemThd(boreB, afB, bodyLenB);

    // Joint-side collar/seat (End A) & male thread (End B) — strictly inside the nut bore
    const nutLipR = Math.min(B / 2 - 3.0, Math.max(RoctA * 0.86, boreA + 3.0));
    const collarR = Math.min(B / 2 - 1.8, Math.max(afA / 2 + 1.8, nutLipR + 1.4));
    const seatR = Math.min(collarR - 0.6, Math.max(boreA + 2.2, afA * 0.44));

    const maleMajorR = Math.min(B / 2 - 2.2, Math.max(collarR - 0.5, afB / 2 + 1.6, boreB + 2.8));
    const maleDepth = Math.max(0.65, Math.min(1.75, (maleMajorR - boreB) * 0.28));
    const malePitch = Math.max(1.3, Math.min(2.8, maleDepth * 1.5));
    const maleTurns = Math.max(3, Math.min(9, Math.floor((spigotLen * 0.84) / malePitch)));
    const maleThdLen = maleTurns * malePitch;
    const maleMinorR = Math.max(boreB + 1.1, maleMajorR - maleDepth);

    // Apart spacing guarantees collar/seat & male thread are fully visible outside the nut
    const sepA = exploded ? Math.max(16, B * 0.34) : 0;
    const sepB = exploded ? Math.max(16, B * 0.34) : 0;

    // 1. NUT (large 8-sided nut centered at x=0, wider than both ends)
    const nutHw = nutW / 2;
    const nutCh = Math.max(1.1, Math.min(nutW * 0.14, (RoctNut - B / 2) * 1.15));
    const nutThreadInnerR = maleMajorR + 0.15;
    const nutLipLen = Math.max(3.8, nutW * 0.24);
    lines.push(
      `_un_nut_rnd = revolve([(0,${f(-nutHw)}), (${f(B * 0.48)},${f(-nutHw)}), (${f(RoctNut + 0.2)},${f(-nutHw + nutCh)}), (${f(RoctNut + 0.2)},${f(nutHw - nutCh)}), (${f(B * 0.48)},${f(nutHw)}), (0,${f(nutHw)})], segs=48)`
    );
    lines.push(
      `_un_nut_oct = cyl(${f(RoctNut)}, ${f(nutW)}, segs=8, at=(0,0,0)) | intersect(_un_nut_rnd) | rot(0,90,0)`
    );
    // Stepped internal bore: narrower retaining lip on End A (-X), wide bore on End B (+X)
    const nutBorePts = [
      `(0,${f(-nutHw - 0.5)})`,
      `(${f(nutLipR)},${f(-nutHw - 0.5)})`,
      `(${f(nutLipR)},${f(-nutHw + nutLipLen)})`,
      `(${f(nutThreadInnerR)},${f(-nutHw + nutLipLen)})`,
      `(${f(nutThreadInnerR)},${f(nutHw + 0.5)})`,
      `(0,${f(nutHw + 0.5)})`
    ];
    lines.push(
      `_un_nut_bore = revolve([${nutBorePts.join(", ")}], segs=${segs}) | rot(0,90,0)`
    );
    lines.push(`nut = _un_nut_oct | cut(_un_nut_bore) | ${mat}`);

    // 2. END A (left): short 8-sided body, female inside thread, collar + rounded seat face
    // Local frame: z=0 at nut-facing shoulder of body, body extends to -bodyLenA, collar/seat extend to +(collarLen+seatLen)
    const aCh = Math.max(0.8, Math.min(bodyLenA * 0.12, (RoctA - afA / 2) * 1.1));
    lines.push(
      `_un_a_rnd = revolve([(0,${f(-bodyLenA)}), (${f(afA * 0.47)},${f(-bodyLenA)}), (${f(RoctA + 0.2)},${f(-bodyLenA + aCh)}), (${f(RoctA + 0.2)},${f(-aCh)}), (${f(afA * 0.47)},0), (0,0)], segs=48)`
    );
    lines.push(
      `_un_a_oct = cyl(${f(RoctA)}, ${f(bodyLenA)}, segs=8, z0=${f(-bodyLenA)}) | intersect(_un_a_rnd) | rot(0,90,0)`
    );
    // Collar + rounded spherical/arc seat face profile (5-point smooth convex curve)
    const seatSteps = 5;
    const seatPts: string[] = [
      `(${f(boreA)},0)`,
      `(${f(collarR)},0)`,
      `(${f(collarR)},${f(collarLen)})`,
      `(${f(seatR)},${f(collarLen)})`
    ];
    for (let i = 1; i <= seatSteps; i++) {
      const ang = (i / seatSteps) * (Math.PI / 2);
      const rPt = boreA + (seatR - boreA) * Math.cos(ang);
      const zPt = collarLen + seatLen * Math.sin(ang);
      seatPts.push(`(${f(rPt)},${f(zPt)})`);
    }
    seatPts.push(`(${f(boreA)},${f(collarLen)})`);
    lines.push(
      `_un_a_seat = revolve([${seatPts.join(", ")}], segs=${segs}) | rot(0,90,0)`
    );
    lines.push(
      `_un_a_bore = cyl(${f(boreA)}, ${f(bodyLenA + collarLen + seatLen + 3)}, segs=${segs}, z0=${f(-bodyLenA - 1.5)}) | rot(0,90,0)`
    );
    lines.push(
      `_un_a_thd = thread(${f(fThdA.rMinor)}, ${f(fThdA.rMajor)}, ${f(fThdA.pitch)}, ${fThdA.turns}, segs=28) | align_z0(${f(-bodyLenA - 0.35)}) | rot(0,90,0)`
    );
    // Together: body's right shoulder sits at x = -nutHw - 0.2 so collar & seat sit hidden inside the nut
    // Apart: shift left so rounded seat clears nut left face by sepA
    const xEndAShift = exploded
      ? (-nutHw - sepA - (collarLen + seatLen))
      : (-nutHw - 0.2);
    const femMatUn = femThreadMaterial(values?.material, values?.materialOther);
    const lMajorA = Math.min(fThdA.rMajor, boreA + (fThdA.rMajor - boreA) * 0.72);
    const lTurnsA = Math.max(2, fThdA.turns - 1);
    const lLenA = lTurnsA * fThdA.pitch;
    const lMinorA = Math.max(0.4, boreA - 0.08);
    lines.push(
      `end_a = _un_a_oct | add(_un_a_seat) | cut(_un_a_bore) | cut(_un_a_thd) | move(${f(xEndAShift)},0,0) | ${mat}`
    );
    lines.push(
      `fthd_a = thread(${f(lMinorA)}, ${f(lMajorA)}, ${f(fThdA.pitch)}, ${lTurnsA}, segs=28) | align_z0(0) | cut(cyl(${f(boreA + 0.06)}, ${f(lLenA + 4)}, segs=28, z0=-2)) | align_z0(${f(-bodyLenA - 0.35 + fThdA.pitch * 0.5)}) | rot(0,90,0) | move(${f(xEndAShift)},0,0) | ${femMatUn}`
    );

    // 3. END B (right): short 8-sided body, female inside thread, male thread on joint side
    // Local frame: z=0 at nut-facing shoulder of body, body extends to +bodyLenB, male spigot extends to -spigotLen
    const bCh = Math.max(0.8, Math.min(bodyLenB * 0.12, (RoctB - afB / 2) * 1.1));
    lines.push(
      `_un_b_rnd = revolve([(0,0), (${f(afB * 0.47)},0), (${f(RoctB + 0.2)},${f(bCh)}), (${f(RoctB + 0.2)},${f(bodyLenB - bCh)}), (${f(afB * 0.47)},${f(bodyLenB)}), (0,${f(bodyLenB)})], segs=48)`
    );
    lines.push(
      `_un_b_oct = cyl(${f(RoctB)}, ${f(bodyLenB)}, segs=8, z0=0) | intersect(_un_b_rnd) | rot(0,90,0)`
    );
    // Male spigot core (revolve with chamfered leading edge) + helical thread on joint side (-X)
    const leadCh = Math.max(0.8, maleDepth * 0.9);
    const spigPts = [
      `(${f(boreB)},${f(-spigotLen)})`,
      `(${f(maleMinorR - leadCh * 0.35)},${f(-spigotLen)})`,
      `(${f(maleMinorR)},${f(-spigotLen + leadCh)})`,
      `(${f(maleMinorR)},0.3)`,
      `(${f(boreB)},0.3)`
    ];
    lines.push(
      `_un_b_spig = revolve([${spigPts.join(", ")}], segs=${segs}) | rot(0,90,0)`
    );
    lines.push(
      `_un_b_mthd = thread(${f(maleMinorR)}, ${f(maleMajorR)}, ${f(malePitch)}, ${maleTurns}, segs=24) | align_z0(${f(-spigotLen + leadCh * 0.5)}) | rot(0,90,0)`
    );
    lines.push(
      `_un_b_bore = cyl(${f(boreB)}, ${f(bodyLenB + spigotLen + 3)}, segs=${segs}, z0=${f(-spigotLen - 1.5)}) | rot(0,90,0)`
    );
    lines.push(
      `_un_b_fthd = thread(${f(fThdB.rMinor)}, ${f(fThdB.rMajor)}, ${f(fThdB.pitch)}, ${f(fThdB.turns)}, segs=28) | align_z0(${f(bodyLenB - fThdB.actualLen + 0.35)}) | rot(0,90,0)`
    );
    // Together: body's left shoulder sits at x = +nutHw + 0.2 so male joint thread sits hidden inside the nut
    // Apart: shift right so male thread tip clears nut right face by sepB
    const xEndBShift = exploded
      ? (nutHw + sepB + spigotLen)
      : (nutHw + 0.2);
    const lMajorB = Math.min(fThdB.rMajor, boreB + (fThdB.rMajor - boreB) * 0.72);
    const lTurnsB = Math.max(2, fThdB.turns - 1);
    const lLenB = lTurnsB * fThdB.pitch;
    const lMinorB = Math.max(0.4, boreB - 0.08);
    lines.push(
      `end_b = _un_b_oct | add(_un_b_spig) | add(_un_b_mthd) | cut(_un_b_bore) | cut(_un_b_fthd) | move(${f(xEndBShift)},0,0) | ${mat}`
    );
    lines.push(
      `fthd_b = thread(${f(lMinorB)}, ${f(lMajorB)}, ${f(fThdB.pitch)}, ${lTurnsB}, segs=28) | align_z0(0) | cut(cyl(${f(boreB + 0.06)}, ${f(lLenB + 4)}, segs=28, z0=-2)) | align_z0(${f(bodyLenB - fThdB.actualLen + 0.35 + fThdB.pitch * 0.5)}) | rot(0,90,0) | move(${f(xEndBShift)},0,0) | ${femMatUn}`
    );
  }

  return { code: lines.join("\n") };
}

function resolveClampFinishMat(values: any): string {
  const fin = resolveChoiceRaw(values?.finish, values?.finishOther).toUpperCase();
  if (fin === "HDG") {
    return `mat("hdg", color=(0.74,0.78,0.82), metallic=0.72, roughness=0.42)`;
  }
  if (fin === "ZP") {
    return `mat("zp", color=(0.86,0.90,0.95), metallic=0.92, roughness=0.22)`;
  }
  return fittingMaterial(values?.material, values?.materialOther);
}

export function translateUBolt(values: any): { code?: string; error?: string } {
  const kind = cleanStr(values?.kind).toUpperCase();
  if (!kind) return { error: "size missing: kind" };
  if (kind === "EARTH CLAMP") {
    return translateEarthClamp(values);
  }
  const matCode = normalizeFittingMaterialCode(values?.material, values?.materialOther);
  if (!matCode) return { error: "size missing: material" };

  const mat = resolveClampFinishMat(values);

  if (kind === "U-CLAMP") {
    const clampType = resolveChoiceRaw(values?.clampType, values?.clampTypeOther).toUpperCase();
    if (!clampType) return { error: "size missing: type" };
    const unit = cleanStr(values?.clampSizeUnit) === "mm" ? "mm" : "Inch";
    const sizeRaw = unit === "mm"
      ? resolveChoiceRaw(values?.clampMmSize, values?.clampMmSizeOther)
      : resolveChoiceRaw(values?.clampInchSize, values?.clampInchSizeOther);
    if (!sizeRaw) return { error: "size missing: pipe size" };

    let odMm = 50;
    if (unit === "mm" || /mm$/i.test(sizeRaw)) {
      odMm = Math.max(12, Math.min(500, parseNum(sizeRaw) || 50));
    } else {
      odMm = inchToOdMm(normalizeInchKey(sizeRaw));
    }

    const isLined = clampType === "LINED";
    const isFlat = clampType === "FLAT";
    const isSq = clampType === "SQ";
    const isHanger = clampType === "HANGER";

    const rubberThk = isLined ? Math.max(2.4, Math.min(6, odMm * 0.06)) : 0;
    const rPipe = odMm / 2;
    const rIn = rPipe + rubberThk + 0.3;
    const thk = isFlat ? Math.max(3.2, Math.min(10, odMm * 0.095)) : Math.max(2.4, Math.min(8, odMm * 0.075));
    const rOut = rIn + thk;
    const strapW = isFlat ? Math.max(20, Math.min(60, odMm * 0.56)) : Math.max(14, Math.min(44, odMm * 0.40));
    const earLen = Math.max(14, thk * 2.2 + odMm * 0.28);
    const yC = Math.max(thk + 2, rIn * 0.68);

    const holeRaw = resolveChoiceRaw(values?.clampThreadOrHole, values?.clampThreadOrHoleOther);
    const parsedHole = parseNum(holeRaw);
    const holeR = Math.max(2.5, Math.min(strapW * 0.32, (parsedHole || Math.max(7, strapW * 0.38)) / 2));

    const pts: string[] = [];
    if (isSq) {
      pts.push(
        `(${f(-rOut - earLen)},0)`,
        `(${f(-rOut - earLen)},${f(thk)})`,
        `(${f(-rOut)},${f(thk)})`,
        `(${f(-rOut)},${f(yC + rOut)})`,
        `(${f(rOut)},${f(yC + rOut)})`,
        `(${f(rOut)},${f(thk)})`,
        `(${f(rOut + earLen)},${f(thk)})`,
        `(${f(rOut + earLen)},0)`,
        `(${f(rIn)},0)`,
        `(${f(rIn)},${f(yC + rIn)})`,
        `(${f(-rIn)},${f(yC + rIn)})`,
        `(${f(-rIn)},0)`
      );
    } else {
      const nArc = 24;
      pts.push(
        `(${f(-rOut - earLen)},0)`,
        `(${f(-rOut - earLen)},${f(thk)})`,
        `(${f(-rOut)},${f(thk)})`
      );
      for (let i = 0; i <= nArc; i++) {
        const ang = Math.PI - (i * Math.PI) / nArc;
        pts.push(`(${f(rOut * Math.cos(ang))},${f(yC + rOut * Math.sin(ang))})`);
      }
      pts.push(
        `(${f(rOut)},${f(thk)})`,
        `(${f(rOut + earLen)},${f(thk)})`,
        `(${f(rOut + earLen)},0)`,
        `(${f(rIn)},0)`
      );
      for (let i = 0; i <= nArc; i++) {
        const ang = (i * Math.PI) / nArc;
        pts.push(`(${f(rIn * Math.cos(ang))},${f(yC + rIn * Math.sin(ang))})`);
      }
      pts.push(`(${f(-rIn)},0)`);
    }

    const lines: string[] = [`units("mm")`];
    lines.push(`_raw = extrude2d([${pts.join(", ")}], z0=${f(-strapW / 2)}, z1=${f(strapW / 2)}) | rot(90,0,0)`);
    const earCenterX = rOut + earLen / 2;
    lines.push(`_hl = cyl(${f(holeR)}, ${f(thk * 3)}, segs=24, at=(${f(-earCenterX)},0,${f(thk / 2)}))`);
    lines.push(`_hr = cyl(${f(holeR)}, ${f(thk * 3)}, segs=24, at=(${f(earCenterX)},0,${f(thk / 2)}))`);
    let expr = `_raw | cut(_hl) | cut(_hr)`;

    if (isHanger) {
      const lugW = Math.max(16, Math.min(rOut * 0.9, odMm * 0.38));
      const lugH = Math.max(14, Math.min(28, odMm * 0.34));
      const lugD = Math.max(6, strapW * 0.72);
      const crownZ = yC + rOut;
      const lugHoleR = Math.max(2.5, Math.min(lugW * 0.25, lugH * 0.26));
      lines.push(`_lug_box = box(${f(lugW)}, ${f(lugD)}, ${f(lugH + 2)}, at=(0,0,${f(crownZ + lugH / 2 - 1)}))`);
      lines.push(`_lug_hole = cyl(${f(lugHoleR)}, ${f(lugD + 4)}, segs=24, axis=y, at=(0,0,${f(crownZ + lugH * 0.55)}))`);
      lines.push(`_lug = _lug_box | cut(_lug_hole)`);
      expr += ` | add(_lug)`;
    } else if (isFlat) {
      const ribPts: string[] = [];
      const nRib = 20;
      const rRib = rOut + Math.max(1.2, thk * 0.45);
      for (let i = 0; i <= nRib; i++) {
        const ang = Math.PI - (i * Math.PI) / nRib;
        ribPts.push(`(${f(rRib * Math.cos(ang))},${f(yC + rRib * Math.sin(ang))})`);
      }
      for (let i = nRib; i >= 0; i--) {
        const ang = Math.PI - (i * Math.PI) / nRib;
        ribPts.push(`(${f((rOut - 0.3) * Math.cos(ang))},${f(yC + (rOut - 0.3) * Math.sin(ang))})`);
      }
      const ribW = Math.max(3, strapW * 0.24);
      lines.push(`_rib = extrude2d([${ribPts.join(", ")}], z0=${f(-ribW / 2)}, z1=${f(ribW / 2)}) | rot(90,0,0)`);
      expr += ` | add(_rib)`;
    }

    lines.push(`clamp = ${expr} | ${mat}`);

    if (isLined) {
      const linPts: string[] = [];
      const nLin = 24;
      const rLinIn = rPipe;
      const rLinOut = rIn + 0.15;
      linPts.push(`(${f(-rLinOut)},${f(yC * 0.35)})`);
      for (let i = 0; i <= nLin; i++) {
        const ang = Math.PI - (i * Math.PI) / nLin;
        linPts.push(`(${f(rLinOut * Math.cos(ang))},${f(yC + rLinOut * Math.sin(ang))})`);
      }
      linPts.push(`(${f(rLinOut)},${f(yC * 0.35)})`, `(${f(rLinIn)},${f(yC * 0.35)})`);
      for (let i = 0; i <= nLin; i++) {
        const ang = (i * Math.PI) / nLin;
        linPts.push(`(${f(rLinIn * Math.cos(ang))},${f(yC + rLinIn * Math.sin(ang))})`);
      }
      linPts.push(`(${f(-rLinIn)},${f(yC * 0.35)})`);
      const linW = strapW + 2.4;
      lines.push(`liner = extrude2d([${linPts.join(", ")}], z0=${f(-linW / 2)}, z1=${f(linW / 2)}) | rot(90,0,0) | mat("rubber", color=(0.13,0.14,0.16), metallic=0.04, roughness=0.86)`);
    }

    return { code: lines.join("\n") };
  }

  /* U-BOLT */
  const boltType = resolveChoiceRaw(values?.boltType, values?.boltTypeOther).toUpperCase();
  if (!boltType) return { error: "size missing: type" };
  const pipeRaw = resolveChoiceRaw(values?.boltPipeSize, values?.boltPipeSizeOther);
  if (!pipeRaw) return { error: "size missing: pipe size" };
  const legLen = parseNum(values?.legLength);
  if (legLen === null || legLen <= 0) return { error: "size missing: leg length" };
  const threadSizeRaw = resolveChoiceRaw(values?.threadSize, values?.threadSizeOther);
  if (!threadSizeRaw) return { error: "size missing: thread size" };
  const threadTypeRaw = resolveChoiceRaw(values?.threadType, values?.threadTypeOther);
  if (!threadTypeRaw) return { error: "size missing: thread type" };
  const reqThdLen = parseNum(values?.threadLength);
  if (reqThdLen === null || reqThdLen <= 0) return { error: "size missing: thread length" };

  const pipeOd = inchToOdMm(normalizeInchKey(pipeRaw));
  const d = Math.max(4, Math.min(36, parseNum(threadSizeRaw) || 10));
  const r = d / 2;
  const rIn = pipeOd / 2 + 1.2;
  const rMid = rIn + r;
  const isSq = boltType === "SQ";
  const isHanger = boltType === "HANGER";

  const minCrown = rMid + r + d * 2.5;
  const effLegLen = Math.max(minCrown, Math.min(800, legLen));
  const legStraight = Math.max(d * 2.4, effLegLen - (rMid + r));

  const P = PITCH[d] || Math.max(0.8, Math.min(3.0, d * 0.145));
  const thdMax = Math.max(2 * P, legStraight - 2.0);
  const thdTarget = Math.min(thdMax, Math.max(2 * P, reqThdLen));
  const turns = Math.min(90, Math.max(2, Math.floor(thdTarget / P)));
  const T = turns * P;
  const coreR = Math.max(0.4, r - 0.52 * P);
  const sweepStartZ = Math.max(0.5, T - 0.15);

  const pathPts: string[] = [];
  if (isSq) {
    const zTop = legStraight + rMid;
    const cornerR = Math.max(r * 1.15, Math.min(rMid * 0.38, r * 1.6));
    const zElbow = zTop - cornerR;
    pathPts.push(`(${f(-rMid)},0,${f(sweepStartZ)})`);
    if (zElbow > sweepStartZ + 0.5) {
      pathPts.push(`(${f(-rMid)},0,${f(zElbow)})`);
    }
    const nC = 7;
    for (let i = 1; i <= nC; i++) {
      const a = Math.PI - (i * Math.PI) / (2 * nC);
      pathPts.push(`(${f(-rMid + cornerR + cornerR * Math.cos(a))},0,${f(zElbow + cornerR * Math.sin(a))})`);
    }
    for (let i = 0; i <= nC; i++) {
      const a = Math.PI / 2 - (i * Math.PI) / (2 * nC);
      pathPts.push(`(${f(rMid - cornerR + cornerR * Math.cos(a))},0,${f(zElbow + cornerR * Math.sin(a))})`);
    }
    pathPts.push(`(${f(rMid)},0,${f(sweepStartZ)})`);
  } else {
    pathPts.push(`(${f(-rMid)},0,${f(sweepStartZ)})`);
    const nBend = 22;
    for (let i = 0; i <= nBend; i++) {
      const a = Math.PI - (i * Math.PI) / nBend;
      pathPts.push(`(${f(rMid * Math.cos(a))},0,${f(legStraight + rMid * Math.sin(a))})`);
    }
    pathPts.push(`(${f(rMid)},0,${f(sweepStartZ)})`);
  }

  const lines: string[] = [`units("mm")`];
  lines.push(`def _ring(r, n=28) = [(r*cos(2*pi*i/n), r*sin(2*pi*i/n)) for i in range(n)]`);
  lines.push(`_u_body = sweep(_ring(${f(r)}), [${pathPts.join(", ")}])`);
  lines.push(`_thd_base = thread(${f(coreR)}, ${f(r)}, ${f(P)}, ${turns}, segs=24) | align_z0(0)`);
  lines.push(`_thd_l = _thd_base | move(${f(-rMid)},0,0)`);
  lines.push(`_thd_r = _thd_base | move(${f(rMid)},0,0)`);
  lines.push(`ubolt = _u_body | add(_thd_l) | add(_thd_r) | ${mat}`);

  if (isHanger) {
    const barW = rMid * 2 + d * 4.8;
    const barD = Math.max(d * 1.9, 14);
    const barH = Math.max(d * 0.75, 5);
    const barZ = Math.max(T + d * 0.9, legStraight * 0.48);
    const holeOutX = rMid + d * 1.75;
    lines.push(`_bar_raw = box(${f(barW)}, ${f(barD)}, ${f(barH)}, at=(0,0,${f(barZ)}))`);
    lines.push(`_bar_hl = cyl(${f(r + 0.3)}, ${f(barH + 2)}, segs=24, at=(${f(-rMid)},0,${f(barZ)}))`);
    lines.push(`_bar_hr = cyl(${f(r + 0.3)}, ${f(barH + 2)}, segs=24, at=(${f(rMid)},0,${f(barZ)}))`);
    lines.push(`_bar_eh1 = cyl(${f(Math.max(2.5, r * 0.7))}, ${f(barH + 2)}, segs=20, at=(${f(-holeOutX)},0,${f(barZ)}))`);
    lines.push(`_bar_eh2 = cyl(${f(Math.max(2.5, r * 0.7))}, ${f(barH + 2)}, segs=20, at=(${f(holeOutX)},0,${f(barZ)}))`);
    lines.push(`hanger_bar = _bar_raw | cut(_bar_hl) | cut(_bar_hr) | cut(_bar_eh1) | cut(_bar_eh2) | ${mat}`);

    const s = WRENCH[d] || d * 1.5;
    const nutR = s / Math.sqrt(3);
    const nutH = d * 0.8;
    const nutZ0 = Math.max(0.5, barZ - barH / 2 - nutH);
    lines.push(`_nut_round = revolve([(0,${f(nutZ0)}), (${f(s * 0.48)},${f(nutZ0)}), (${f(nutR + 0.05)},${f(nutZ0 + nutH * 0.14)}), (${f(nutR + 0.05)},${f(nutZ0 + nutH * 0.86)}), (${f(s * 0.48)},${f(nutZ0 + nutH)}), (0,${f(nutZ0 + nutH)})], segs=48)`);
    lines.push(`_nut_hex = cyl(${f(nutR)}, ${f(nutH)}, segs=6, z0=${f(nutZ0)}) | intersect(_nut_round)`);
    lines.push(`_nut_bore = cyl(${f(r)}, ${f(nutH + 0.6)}, segs=24, z0=${f(nutZ0 - 0.3)})`);
    lines.push(`_nut_single = _nut_hex | cut(_nut_bore)`);
    lines.push(`nut_l = _nut_single | move(${f(-rMid)},0,0) | ${mat}`);
    lines.push(`nut_r = _nut_single | move(${f(rMid)},0,0) | ${mat}`);
  }

  return { code: lines.join("\n") };
}

const SCREW_PITCH: Record<number, number> = {
  3: 0.5,
  4: 0.7,
  5: 0.8,
  6: 1,
  8: 1.25,
  10: 1.5,
  12: 1.75
};

export function translateScrew(values: any): { code?: string; error?: string } {
  const rawType = cleanStr(values?.type).toUpperCase();
  if (!rawType) return { error: "size missing: type" };
  const d = parseNum(values?.diameter);
  if (d === null || d <= 0) return { error: "size missing: diameter" };
  const rawL = parseNum(values?.length);
  if (rawL === null || rawL <= 0) return { error: "size missing: length" };

  const L = Math.max(d * 1.4, Math.min(400, rawL));
  const rawPitch = parseNum(values?.pitch);
  let P = rawPitch !== null && rawPitch > 0 ? rawPitch : (SCREW_PITCH[d] || Math.max(0.5, d * 0.15));
  if (rawType === "ST") {
    P = rawPitch !== null && rawPitch > 0 ? rawPitch : Math.max(0.8, P * 1.4);
  }
  P = Math.min(P, d * 0.42);

  const thdStr = cleanStr(values?.thread).toUpperCase();
  const threadMode: BoltThreadMode = thdStr.includes("QTR") ? "qtr" : thdStr.includes("HALF") ? "half" : "full";
  const mat = steelMaterial(values?.material);
  const r = d / 2;
  const ch = Math.min(0.45 * P, r * 0.35, L * 0.1);
  const coreR = Math.max(0.25, r - 0.52 * P);

  const calcTurns = (avail: number) => {
    const target = threadMode === "qtr" ? Math.max(2 * P, avail * 0.25) : threadMode === "half" ? Math.max(2 * P, avail * 0.5) : avail;
    const turns = Math.min(120, Math.max(2, Math.floor(Math.min(avail, target) / P)));
    return { turns, T: turns * P };
  };

  if (rawType === "ALLEN") {
    const dk = ALLEN_DK[d] || d * 1.65;
    const rk = dk / 2;
    const headH = d;
    const sHex = ALLEN_S[d] || d * 0.78;
    const sockR = sHex / Math.sqrt(3);
    const sockDepth = headH * 0.55;
    const kh = 0.08 * d;
    const avail = Math.max(2 * P, L - ch - 0.2);
    const { turns, T } = calcTurns(avail);
    const plainZ0 = Math.max(ch, T - 0.15);
    const plainH = Math.max(0.3, L - plainZ0 + 0.2);

    const code = `units("mm")
_head_raw = revolve([(0,${f(L)}), (${f(rk)},${f(L)}), (${f(rk)},${f(L + headH - kh)}), (${f(rk - kh)},${f(L + headH)}), (0,${f(L + headH)})], segs=64)
_sock = cyl(${f(sockR)}, ${f(sockDepth + 0.3)}, segs=6, z0=${f(L + headH - sockDepth)})
_head = _head_raw | cut(_sock)
_bot = revolve([(0,0), (${f(r - ch)},0), (${f(r)},${f(ch)}), (${f(r)},${f(ch + 0.2)}), (0,${f(ch + 0.2)})], segs=48)
_plain = cyl(${f(r)}, ${f(plainH)}, segs=48, z0=${f(plainZ0)})
_thd = thread(${f(coreR)}, ${f(r)}, ${f(P)}, ${turns}, segs=24) | align_z0(${f(ch)})
screw = _head | add(_bot) | add(_plain) | add(_thd) | ${mat}`;
    return { code };
  }

  if (rawType === "GRUB" || rawType === "SET") {
    const avail = Math.max(2 * P, L - 2 * ch);
    const { turns, T } = calcTurns(avail);
    const topZ0 = Math.max(ch, Math.min(L - ch - 0.2, ch + T - 0.15));
    const lines = [
      `units("mm")`,
      `_bot = revolve([(0,0), (${f(r - ch)},0), (${f(r)},${f(ch)}), (${f(r)},${f(ch + 0.2)}), (0,${f(ch + 0.2)})], segs=48)`,
      `_thd = thread(${f(coreR)}, ${f(r)}, ${f(P)}, ${turns}, segs=24) | align_z0(${f(ch)})`,
      `_top = revolve([(0,${f(topZ0)}), (${f(r)},${f(topZ0)}), (${f(r)},${f(L - ch)}), (${f(r - ch)},${f(L)}), (0,${f(L)})], segs=48)`
    ];
    if (rawType === "GRUB") {
      const sHex = ALLEN_S[d] || d * 0.65;
      const sockR = Math.min(coreR * 0.88, sHex / Math.sqrt(3));
      const sockD = Math.min(L * 0.35, Math.max(1.5, d * 0.45));
      lines.push(`_drv = cyl(${f(sockR)}, ${f(sockD + 0.3)}, segs=6, z0=${f(L - sockD)})`);
    } else {
      const slotW = Math.max(0.7, d * 0.2);
      const slotD = Math.min(L * 0.28, Math.max(1.2, d * 0.32));
      lines.push(`_drv = box(${f(d * 1.3)}, ${f(slotW)}, ${f(slotD + 0.3)}, at=(0,0,${f(L - slotD / 2 + 0.15)}))`);
    }
    lines.push(`screw = _bot | add(_thd) | add(_top) | cut(_drv) | ${mat}`);
    return { code: lines.join("\n") };
  }

  if (rawType === "CSK") {
    const cskH = Math.min(L * 0.4, d * 0.6);
    const rk = Math.max(r * 1.55, d * 0.98);
    const shankTop = L - cskH;
    const avail = Math.max(2 * P, shankTop - ch);
    const { turns, T } = calcTurns(avail);
    const plainZ0 = Math.max(ch, T - 0.15);
    const plainH = Math.max(0.3, shankTop - plainZ0 + 0.2);
    const slotW = Math.max(0.8, d * 0.2);
    const slotD = Math.max(1.0, cskH * 0.48);

    const code = `units("mm")
_head_raw = revolve([(0,${f(shankTop)}), (${f(r)},${f(shankTop)}), (${f(rk)},${f(L)}), (0,${f(L)})], segs=64)
_slot = box(${f(rk * 2.2)}, ${f(slotW)}, ${f(slotD + 0.3)}, at=(0,0,${f(L - slotD / 2 + 0.15)}))
_head = _head_raw | cut(_slot)
_bot = revolve([(0,0), (${f(r - ch)},0), (${f(r)},${f(ch)}), (${f(r)},${f(ch + 0.2)}), (0,${f(ch + 0.2)})], segs=48)
_plain = cyl(${f(r)}, ${f(plainH)}, segs=48, z0=${f(plainZ0)})
_thd = thread(${f(coreR)}, ${f(r)}, ${f(P)}, ${turns}, segs=24) | align_z0(${f(ch)})
screw = _head | add(_bot) | add(_plain) | add(_thd) | ${mat}`;
    return { code };
  }

  if (rawType === "SD" || rawType === "ST" || rawType === "SP") {
    const tipH = Math.min(L * 0.34, Math.max(3, d * 1.05));
    const avail = Math.max(2 * P, L - tipH - 0.3);
    const { turns, T } = calcTurns(avail);
    const thdZ0 = tipH;
    const plainZ0 = Math.max(tipH, tipH + T - 0.15);
    const plainH = Math.max(0.3, L - plainZ0 + 0.2);

    const lines = [`units("mm")`];
    if (rawType === "SD") {
      const s = WRENCH[d] || d * 1.5;
      const hexR = s / Math.sqrt(3);
      const headH = d * 0.72;
      const washH = Math.max(0.9, d * 0.18);
      const washR = s * 0.62;
      const hexZ0 = L + washH;
      const hexTop = hexZ0 + headH - washH;
      lines.push(
        `_flange = revolve([(0,${f(L)}), (${f(washR)},${f(L)}), (${f(washR)},${f(hexZ0 - 0.15)}), (${f(washR - 0.25)},${f(hexZ0)}), (0,${f(hexZ0)})], segs=64)`,
        `_round = revolve([(0,${f(hexZ0 - 0.1)}), (${f(s * 0.48)},${f(hexZ0 - 0.1)}), (${f(hexR + 0.05)},${f(hexZ0 + (headH - washH) * 0.18)}), (${f(hexR + 0.05)},${f(hexTop - (headH - washH) * 0.18)}), (${f(s * 0.48)},${f(hexTop)}), (0,${f(hexTop)})], segs=64)`,
        `_hex = cyl(${f(hexR)}, ${f(headH - washH + 0.1)}, segs=6, z0=${f(hexZ0 - 0.1)}) | intersect(_round)`,
        `_head = _flange | add(_hex)`
      );
    } else {
      const rk = d * 0.96;
      const headH = d * 0.66;
      const rc = Math.min(rk * 0.45, headH * 0.65);
      const slotW = Math.max(0.8, d * 0.2);
      const slotD = Math.max(1.0, headH * 0.42);
      lines.push(
        `_head_raw = revolve([(0,${f(L)}), (${f(rk)},${f(L)}), (${f(rk)},${f(L + headH - rc)}), (${f(rk - rc * 0.5)},${f(L + headH - rc * 0.3)}), (${f(rk - rc)},${f(L + headH)}), (0,${f(L + headH)})], segs=64)`,
        `_slot = box(${f(rk * 2.2)}, ${f(slotW)}, ${f(slotD + 0.3)}, at=(0,0,${f(L + headH - slotD / 2 + 0.15)}))`,
        `_head = _head_raw | cut(_slot)`
      );
    }

    if (rawType === "SD") {
      lines.push(
        `_tip_raw = cone(${f(Math.max(0.25, r * 0.16))}, ${f(r)}, ${f(tipH + 0.2)}, segs=36, z0=0)`,
        `_flute1 = box(${f(r * 0.9)}, ${f(r * 0.65)}, ${f(tipH * 0.85)}, at=(${f(r * 0.55)}, ${f(r * 0.35)}, ${f(tipH * 0.42)})) | rot(0,18,0)`,
        `_flute2 = box(${f(r * 0.9)}, ${f(r * 0.65)}, ${f(tipH * 0.85)}, at=(${f(-r * 0.55)}, ${f(-r * 0.35)}, ${f(tipH * 0.42)})) | rot(0,-18,0)`,
        `_tip = _tip_raw | cut(_flute1) | cut(_flute2)`
      );
    } else {
      lines.push(`_tip = cone(${f(Math.max(0.2, r * 0.12))}, ${f(r)}, ${f(tipH + 0.2)}, segs=36, z0=0)`);
    }

    lines.push(
      `_plain = cyl(${f(r)}, ${f(plainH)}, segs=48, z0=${f(plainZ0)})`,
      `_thd = thread(${f(coreR)}, ${f(r)}, ${f(P)}, ${turns}, segs=24) | align_z0(${f(thdZ0)})`,
      `screw = _head | add(_tip) | add(_plain) | add(_thd) | ${mat}`
    );
    return { code: lines.join("\n") };
  }

  if (rawType === "LOCKING") {
    const s = WRENCH[d] || d * 1.5;
    const hexR = s / Math.sqrt(3);
    const headH = d * 0.72;
    const collarH = Math.max(1.0, d * 0.22);
    const collarR = s * 0.64;
    const hexZ0 = L + collarH;
    const hexTop = L + headH;
    const avail = Math.max(2 * P, L - ch - 0.2);
    const { turns, T } = calcTurns(avail);
    const plainZ0 = Math.max(ch, T - 0.15);
    const plainH = Math.max(0.3, L - plainZ0 + 0.2);

    const code = `units("mm")
_collar_raw = revolve([(0,${f(L)}), (${f(collarR)},${f(L)}), (${f(collarR)},${f(hexZ0 - 0.1)}), (${f(collarR - 0.25)},${f(hexZ0)}), (0,${f(hexZ0)})], segs=64)
_serr = box(${f(collarR * 0.36)}, ${f(Math.max(0.7, d * 0.12))}, ${f(collarH * 0.55)}, at=(${f(collarR * 0.85)},0,${f(L + collarH * 0.15)})) | radial(12, r=0)
_collar = _collar_raw | cut(_serr)
_round = revolve([(0,${f(hexZ0 - 0.1)}), (${f(s * 0.48)},${f(hexZ0 - 0.1)}), (${f(hexR + 0.05)},${f(hexZ0 + (headH - collarH) * 0.18)}), (${f(hexR + 0.05)},${f(hexTop - (headH - collarH) * 0.18)}), (${f(s * 0.48)},${f(hexTop)}), (0,${f(hexTop)})], segs=64)
_hex = cyl(${f(hexR)}, ${f(headH - collarH + 0.1)}, segs=6, z0=${f(hexZ0 - 0.1)}) | intersect(_round)
_bot = revolve([(0,0), (${f(r - ch)},0), (${f(r)},${f(ch)}), (${f(r)},${f(ch + 0.2)}), (0,${f(ch + 0.2)})], segs=48)
_plain = cyl(${f(r)}, ${f(plainH)}, segs=48, z0=${f(plainZ0)})
_thd = thread(${f(coreR)}, ${f(r)}, ${f(P)}, ${turns}, segs=24) | align_z0(${f(ch)})
screw = _collar | add(_hex) | add(_bot) | add(_plain) | add(_thd) | ${mat}`;
    return { code };
  }

  /* PAN, PH, or custom round-head screw */
  const isPh = rawType === "PH";
  const rk = d * 0.98;
  const headH = isPh ? d * 0.68 : d * 0.65;
  const avail = Math.max(2 * P, L - ch - 0.2);
  const { turns, T } = calcTurns(avail);
  const plainZ0 = Math.max(ch, T - 0.15);
  const plainH = Math.max(0.3, L - plainZ0 + 0.2);
  const slotW = Math.max(0.8, d * 0.2);
  const slotD = Math.max(1.0, headH * 0.45);
  const headProfPts = isPh
    ? `[(0,${f(L)}), (${f(rk)},${f(L)}), (${f(rk * 0.94)},${f(L + headH * 0.38)}), (${f(rk * 0.72)},${f(L + headH * 0.78)}), (${f(rk * 0.38)},${f(L + headH * 0.96)}), (0,${f(L + headH)})]`
    : `[(0,${f(L)}), (${f(rk)},${f(L)}), (${f(rk)},${f(L + headH * 0.62)}), (${f(rk * 0.86)},${f(L + headH * 0.90)}), (${f(rk * 0.65)},${f(L + headH)}), (0,${f(L + headH)})]`;

  const lines = [
    `units("mm")`,
    `_head_raw = revolve(${headProfPts}, segs=64)`
  ];
  if (isPh) {
    const crossLen = rk * 1.15;
    lines.push(
      `_s1 = box(${f(crossLen)}, ${f(slotW)}, ${f(slotD + 0.3)}, at=(0,0,${f(L + headH - slotD / 2 + 0.15)}))`,
      `_s2 = box(${f(slotW)}, ${f(crossLen)}, ${f(slotD + 0.3)}, at=(0,0,${f(L + headH - slotD / 2 + 0.15)}))`,
      `_head = _head_raw | cut(_s1) | cut(_s2)`
    );
  } else {
    lines.push(
      `_slot = box(${f(rk * 2.2)}, ${f(slotW)}, ${f(slotD + 0.3)}, at=(0,0,${f(L + headH - slotD / 2 + 0.15)}))`,
      `_head = _head_raw | cut(_slot)`
    );
  }
  lines.push(
    `_bot = revolve([(0,0), (${f(r - ch)},0), (${f(r)},${f(ch)}), (${f(r)},${f(ch + 0.2)}), (0,${f(ch + 0.2)})], segs=48)`,
    `_plain = cyl(${f(r)}, ${f(plainH)}, segs=48, z0=${f(plainZ0)})`,
    `_thd = thread(${f(coreR)}, ${f(r)}, ${f(P)}, ${turns}, segs=24) | align_z0(${f(ch)})`,
    `screw = _head | add(_bot) | add(_plain) | add(_thd) | ${mat}`
  );
  return { code: lines.join("\n") };
}

const WASHER_STD_DIMS: Record<number, [number, number, number]> = {
  6: [6.4, 12, 1.6],
  8: [8.4, 16, 1.6],
  10: [10.5, 20, 2.0],
  12: [13.0, 24, 2.5],
  14: [15.0, 28, 2.5],
  16: [17.0, 30, 3.0],
  18: [19.0, 34, 3.0],
  20: [21.0, 37, 3.0],
  22: [23.0, 39, 3.0],
  24: [25.0, 44, 4.0],
  27: [28.0, 50, 4.0],
  30: [31.0, 56, 4.0],
  33: [34.0, 60, 5.0],
  36: [37.0, 66, 5.0]
};

function washerMaterial(materialCode?: string): string {
  const code = cleanStr(materialCode).toUpperCase();
  if (code === "BRASS") return `mat("brass", color=(0.85,0.68,0.28), metallic=0.92, roughness=0.25)`;
  if (code === "ALUMINUM") return `mat("aluminum", color=(0.84,0.87,0.91), metallic=0.90, roughness=0.25)`;
  if (code === "RUBBER") return `mat("rubber", color=(0.14,0.15,0.18), metallic=0.04, roughness=0.88)`;
  if (code === "FIBER") return `mat("fiber", color=(0.74,0.22,0.18), metallic=0.05, roughness=0.72)`;
  if (code === "NYLON") return `mat("nylon", color=(0.92,0.93,0.90), metallic=0.02, roughness=0.45)`;
  if (code === "PLASTIC") return `mat("plastic", color=(0.54,0.79,0.94), metallic=0.02, roughness=0.35)`;
  return steelMaterial(code);
}

export function translateWasher(values: any): { code?: string; error?: string } {
  const matCode = cleanStr(values?.material).toUpperCase();
  if (!matCode) return { error: "size missing: material" };
  const type = cleanStr(values?.type).toUpperCase();
  if (!type) return { error: "size missing: type" };

  const size = cleanStr(values?.size).toUpperCase();
  const idStr = cleanStr(values?.id);
  const odStr = cleanStr(values?.od);
  const thkStr = cleanStr(values?.thk);
  const hasSome = Boolean(idStr || odStr || thkStr);
  const hasAll = Boolean(idStr && odStr && thkStr);

  if (hasSome && !hasAll) return { error: "size missing: id, od or thk" };
  if (!size && !hasAll) return { error: "size missing: bolt size or id, od, thk" };

  let dIn = 13;
  let dOut = 24;
  let T = 2.5;

  if (hasAll) {
    const idN = parseNum(idStr);
    const odN = parseNum(odStr);
    const thkN = parseNum(thkStr);
    if (idN === null || idN <= 0 || odN === null || odN <= 0 || thkN === null || thkN <= 0) {
      return { error: "size missing: valid positive dimensions" };
    }
    dIn = idN;
    dOut = Math.max(dIn + 2.0, odN);
    T = Math.max(0.4, thkN);
  } else {
    const bNum = parseNum(size) || 12;
    const std = WASHER_STD_DIMS[bNum];
    if (std) {
      dIn = std[0];
      dOut = type === "FENDER" ? std[0] * 3 : std[1];
      T = type === "FENDER" ? Math.max(1.2, std[2] * 0.75) : std[2];
    } else {
      dIn = bNum * 1.08;
      dOut = type === "FENDER" ? dIn * 3 : bNum * 2.0;
      T = Math.max(1.0, bNum * 0.2);
    }
  }

  const rIn = dIn / 2;
  const rOut = dOut / 2;
  const rMid = (rIn + rOut) / 2;
  const radW = Math.max(0.8, rOut - rIn);
  const mat = washerMaterial(matCode);
  const lines: string[] = [`units("mm")`];

  if (type === "SQUARE" || type === "RECTANGULAR") {
    const wx = type === "RECTANGULAR" ? dOut * 1.45 : dOut;
    const wy = dOut;
    lines.push(
      `_blk = box(${f(wx)}, ${f(wy)}, ${f(T)})`,
      `_bore = cyl(${f(rIn)}, ${f(T + 2)}, segs=48)`,
      `washer = _blk | cut(_bore) | ${mat}`
    );
    return { code: lines.join("\n") };
  }

  if (type === "SPRING" || type === "LOCK") {
    const isOverlapLock = type === "LOCK";
    const startDeg = isOverlapLock ? -10 : 10;
    const endDeg = isOverlapLock ? 372 : 350;
    const nSteps = 44;
    const pitchLift = isOverlapLock ? T * 1.75 : T * 1.45;
    const rSweep = rMid;
    const path: string[] = [];
    for (let i = 0; i <= nSteps; i++) {
      const t = i / nSteps;
      const a = ((startDeg + (endDeg - startDeg) * t) * Math.PI) / 180;
      const z = (t - 0.5) * pitchLift;
      path.push(`(${f(rSweep * Math.cos(a))},${f(rSweep * Math.sin(a))},${f(z)})`);
    }
    const wCoil = isOverlapLock ? Math.max(0.8, radW * 0.85) : radW;
    const hw = wCoil / 2;
    const ht = T / 2;
    lines.push(`washer = sweep([(${f(-hw)},${f(-ht)}), (${f(hw)},${f(-ht)}), (${f(hw)},${f(ht)}), (${f(-hw)},${f(ht)})], [${path.join(", ")}]) | ${mat}`);
    return { code: lines.join("\n") };
  }

  if (type === "EXTERNAL TOOTH") {
    const teeth = 14;
    const tipR = rOut;
    const rootR = rIn + radW * 0.55;
    const outerPts: string[] = [];
    for (let i = 0; i < teeth * 2; i++) {
      const a = (i * Math.PI) / teeth;
      const r = i % 2 === 0 ? tipR : rootR;
      outerPts.push(`(${f(r * Math.cos(a))},${f(r * Math.sin(a))})`);
    }
    const holePts: string[] = [];
    const nH = 36;
    for (let i = 0; i < nH; i++) {
      const a = -(i * 2 * Math.PI) / nH;
      holePts.push(`(${f(rIn * Math.cos(a))},${f(rIn * Math.sin(a))})`);
    }
    lines.push(`washer = extrude2d([${outerPts.join(", ")}], z0=${f(-T / 2)}, z1=${f(T / 2)}, holes=[[${holePts.join(", ")}]]) | ${mat}`);
    return { code: lines.join("\n") };
  }

  if (type === "INTERNAL TOOTH") {
    const teeth = 14;
    const tipR = rIn;
    const rootR = Math.min(rOut - 0.8, rIn + radW * 0.42);
    const outerPts: string[] = [];
    const nO = 48;
    for (let i = 0; i < nO; i++) {
      const a = (i * 2 * Math.PI) / nO;
      outerPts.push(`(${f(rOut * Math.cos(a))},${f(rOut * Math.sin(a))})`);
    }
    const holePts: string[] = [];
    for (let i = 0; i < teeth * 2; i++) {
      const a = -(i * Math.PI) / teeth;
      const r = i % 2 === 0 ? tipR : rootR;
      holePts.push(`(${f(r * Math.cos(a))},${f(r * Math.sin(a))})`);
    }
    lines.push(`washer = extrude2d([${outerPts.join(", ")}], z0=${f(-T / 2)}, z1=${f(T / 2)}, holes=[[${holePts.join(", ")}]]) | ${mat}`);
    return { code: lines.join("\n") };
  }

  if (type === "WAVE") {
    const amp = Math.max(0.8, Math.min(3.5, T * 0.65));
    const nPts = 48;
    const pts: string[] = [];
    for (let i = 0; i < nPts; i++) {
      const a = (i * 2 * Math.PI) / nPts;
      const z = amp * Math.cos(2 * a);
      pts.push(`(${f(rMid * Math.cos(a))},${f(rMid * Math.sin(a))},${f(z)})`);
    }
    const hw = radW / 2;
    const ht = T / 2;
    lines.push(`washer = sweep([(${f(-hw)},${f(-ht)}), (${f(hw)},${f(-ht)}), (${f(hw)},${f(ht)}), (${f(-hw)},${f(ht)})], [${pts.join(", ")}], closed=true) | ${mat}`);
    return { code: lines.join("\n") };
  }

  if (type === "COUNTERSUNK") {
    const cupD = Math.max(T * 1.4, radW * 0.45);
    const rCupMid = rIn + radW * 0.72;
    const cupT = Math.max(0.45, Math.min(T, cupD * 0.45));
    lines.push(
      `washer = revolve([(${f(rIn)},${f(-cupD * 0.55)}), (${f(rCupMid)},${f(cupD * 0.45)}), (${f(rOut)},${f(cupD * 0.45)}), (${f(rOut)},${f(cupD * 0.45 - cupT)}), (${f(rCupMid + 0.2)},${f(cupD * 0.45 - cupT)}), (${f(rIn + cupT * 0.5)},${f(-cupD * 0.55 - cupT * 0.4)}), (${f(rIn)},${f(-cupD * 0.55 - cupT * 0.4)})], segs=64) | ${mat}`
    );
    return { code: lines.join("\n") };
  }

  if (type === "CONICAL" || type === "DISC SPRING") {
    const topR = type === "CONICAL" ? rIn + radW * 0.28 : rIn;
    const dishH = type === "CONICAL" ? Math.max(T * 1.4, radW * 0.38) : Math.max(T * 0.8, radW * 0.26);
    const pts: string[] = [];
    if (type === "CONICAL" && topR > rIn + 0.3) {
      pts.push(
        `(${f(rIn)},${f(dishH * 0.5)})`,
        `(${f(topR)},${f(dishH * 0.5)})`,
        `(${f(rOut)},${f(-dishH * 0.5)})`,
        `(${f(rOut)},${f(-dishH * 0.5 - T * 0.65)})`,
        `(${f(topR - T * 0.3)},${f(dishH * 0.5 - T)})`,
        `(${f(rIn)},${f(dishH * 0.5 - T)})`
      );
    } else {
      pts.push(
        `(${f(rIn)},${f(dishH * 0.5 + T * 0.4)})`,
        `(${f(rOut)},${f(-dishH * 0.5 + T * 0.4)})`,
        `(${f(rOut)},${f(-dishH * 0.5 - T * 0.4)})`,
        `(${f(rIn)},${f(dishH * 0.5 - T * 0.4)})`
      );
    }
    lines.push(`washer = revolve([${pts.join(", ")}], segs=64) | ${mat}`);
    return { code: lines.join("\n") };
  }

  if (type === "SEALING") {
    const rRubOut = rIn + radW * 0.44;
    const rubThk = T * 1.12;
    lines.push(
      `metal_ring = pipe(${f(rOut)}, ${f(rRubOut - 0.05)}, ${f(T)}, segs=64) | ${mat}`,
      `rubber_ring = pipe(${f(rRubOut + 0.05)}, ${f(rIn)}, ${f(rubThk)}, segs=64) | mat("rubber", color=(0.12,0.13,0.15), metallic=0.04, roughness=0.88)`
    );
    return { code: lines.join("\n") };
  }

  if (type === "SHOULDER") {
    const rBoss = rIn + radW * 0.42;
    const bossH = Math.max(T * 1.2, 2.5);
    lines.push(
      `washer = revolve([(${f(rIn)},${f(-bossH)}), (${f(rBoss)},${f(-bossH)}), (${f(rBoss)},0), (${f(rOut)},0), (${f(rOut)},${f(T)}), (${f(rIn)},${f(T)})], segs=64) | ${mat}`
    );
    return { code: lines.join("\n") };
  }

  if (type === "THRUST") {
    const rollerR = Math.max(0.5, Math.min(T * 0.48, radW * 0.22));
    const rollerL = Math.max(1.2, radW * 0.62);
    const nRoll = Math.max(10, Math.min(28, Math.floor((2 * Math.PI * rMid) / (rollerR * 3.2))));
    lines.push(
      `cage = pipe(${f(rOut)}, ${f(rIn)}, ${f(T * 0.65)}, segs=64) | ${mat}`,
      `rollers = cyl(${f(rollerR)}, ${f(rollerL)}, segs=14, axis=x) | move(${f(rMid)},0,0) | radial(${nRoll}, r=0) | mat("roller", color=(0.50,0.53,0.58), metallic=0.92, roughness=0.20)`
    );
    return { code: lines.join("\n") };
  }

  if (type === "SPHERICAL") {
    const domeH = Math.max(T * 0.85, radW * 0.28);
    const zBot = -T * 0.5;
    const zTop = T * 0.5;
    const pts = [`(${f(rIn)},${f(zBot)})`, `(${f(rOut)},${f(zBot)})`, `(${f(rOut)},${f(zTop)})`];
    const nCurve = 10;
    for (let i = 1; i <= nCurve; i++) {
      const s = i / nCurve;
      const rr = rOut - radW * s;
      const zz = zTop + domeH * Math.sin((s * Math.PI) / 2);
      pts.push(`(${f(rr)},${f(zz)})`);
    }
    lines.push(`washer = revolve([${pts.join(", ")}], segs=64) | ${mat}`);
    return { code: lines.join("\n") };
  }

  if (type === "OFFSET") {
    const bendH = Math.max(1.4, T * 0.9);
    const shift = Math.min(radW * 0.36, 4.0);
    lines.push(
      `_d1 = cyl(${f(rOut)}, ${f(T)}, segs=48, z0=0) | intersect(box(${f(rOut * 1.2)}, ${f(dOut + 2)}, ${f(T + 2)}, at=(${f(-rOut * 0.4)},0,${f(T / 2)})))`,
      `_d2 = cyl(${f(rOut)}, ${f(T)}, segs=48, z0=${f(bendH)}) | intersect(box(${f(rOut * 1.2)}, ${f(dOut + 2)}, ${f(T + 2)}, at=(${f(rOut * 0.4)},0,${f(bendH + T / 2)})))`,
      `_bridge = box(${f(Math.max(3, rOut * 0.45))}, ${f(dOut * 0.88)}, ${f(bendH + T)}, at=(0,0,${f((bendH + T) / 2)})) | intersect(cyl(${f(rOut)}, ${f(bendH + T + 4)}, segs=48, z0=-2))`,
      `_bore = cyl(${f(rIn)}, ${f(bendH + T + 6)}, segs=48, at=(${f(shift)},0,${f((bendH + T) / 2)}))`,
      `washer = _d1 | add(_d2) | add(_bridge) | cut(_bore) | ${mat}`
    );
    return { code: lines.join("\n") };
  }

  if (type === "TAB" || type === "TAP LOCK") {
    const tabW = Math.max(3, rOut * 0.36);
    const tabH = Math.max(3, rOut * 0.34);
    lines.push(`_ring = pipe(${f(rOut)}, ${f(rIn)}, ${f(T)}, segs=64)`);
    lines.push(`_t1 = box(${f(tabW)}, ${f(tabH + radW * 0.4)}, ${f(T)}, at=(0,${f(rOut + tabH * 0.35)},0))`);
    if (type === "TAP LOCK") {
      lines.push(`_t2 = box(${f(tabW)}, ${f(tabH + radW * 0.4)}, ${f(T)}, at=(0,${f(-(rOut + tabH * 0.35))},0))`);
      lines.push(`washer = _ring | add(_t1) | add(_t2) | ${mat}`);
    } else {
      lines.push(`washer = _ring | add(_t1) | ${mat}`);
    }
    return { code: lines.join("\n") };
  }

  if (type === "KEYED") {
    const keyW = Math.max(1.5, Math.min(rIn * 0.52, rIn * 0.38));
    const keyDepth = Math.max(1.2, rIn * 0.35);
    lines.push(
      `_ring = pipe(${f(rOut)}, ${f(rIn)}, ${f(T)}, segs=64)`,
      `_key = box(${f(keyDepth + radW * 0.4)}, ${f(keyW)}, ${f(T)}, at=(${f(rIn - keyDepth * 0.45)},0,0))`,
      `washer = _ring | add(_key) | ${mat}`
    );
    return { code: lines.join("\n") };
  }

  if (type === "RETAINING") {
    const rRetIn = rIn + radW * 0.16;
    const outerPts: string[] = [];
    const nSteps = 36;
    for (let i = 0; i < nSteps; i++) {
      const deg = (i * 360) / nSteps;
      const m = deg % 120;
      const r = m < 18 || m > 102 ? Math.max(rRetIn + 1.0, rOut * 0.85) : rOut;
      const a = (deg * Math.PI) / 180;
      outerPts.push(`(${f(r * Math.cos(a))},${f(r * Math.sin(a))})`);
    }
    const holePts: string[] = [];
    for (let i = 0; i < 36; i++) {
      const a = -(i * 2 * Math.PI) / 36;
      holePts.push(`(${f(rRetIn * Math.cos(a))},${f(rRetIn * Math.sin(a))})`);
    }
    const lugW = Math.max(1.4, rIn * 0.35);
    const lugD = Math.max(1.2, radW * 0.32);
    lines.push(
      `_clip = extrude2d([${outerPts.join(", ")}], z0=${f(-T / 2)}, z1=${f(T / 2)}, holes=[[${holePts.join(", ")}]])`,
      `_lugs = box(${f(lugD + 1.0)}, ${f(lugW)}, ${f(T)}, at=(${f(rRetIn - lugD * 0.4)},0,0)) | radial(3, r=0)`,
      `washer = _clip | add(_lugs) | ${mat}`
    );
    return { code: lines.join("\n") };
  }

  if (type === "SLOTTED") {
    const slotDepth = Math.max(1.4, radW * 0.42);
    const slotW = Math.max(1.2, rOut * 0.16);
    lines.push(
      `_ring = pipe(${f(rOut)}, ${f(rIn)}, ${f(T)}, segs=64)`,
      `_notch = box(${f(slotDepth * 2 + 2)}, ${f(slotW)}, ${f(T + 2)}, at=(${f(rOut)},0,0)) | radial(4, r=0)`,
      `washer = _ring | cut(_notch) | ${mat}`
    );
    return { code: lines.join("\n") };
  }

  if (type === "C-WASHER") {
    const slotHalf = Math.min(rIn * 0.88, rOut * 0.45);
    lines.push(
      `_ring = pipe(${f(rOut)}, ${f(rIn)}, ${f(T)}, segs=64)`,
      `_gap = box(${f(rOut + 4)}, ${f(slotHalf * 2)}, ${f(T + 2)}, at=(${f(rOut * 0.65)},0,0))`,
      `washer = _ring | cut(_gap) | ${mat}`
    );
    return { code: lines.join("\n") };
  }

  if (type === "FINGER SPRING") {
    const ringR = rIn + radW * 0.42;
    const fLift = Math.max(1.2, T * 1.15);
    const fLen = Math.max(2.0, rOut - ringR + 1.5);
    const fW = Math.max(2.0, rOut * 0.28);
    const hfw = fW / 2;
    const hft = T * 0.425;
    lines.push(
      `_ring = pipe(${f(ringR)}, ${f(rIn)}, ${f(T)}, segs=64)`,
      `_finger = sweep([(${f(-hfw)},${f(-hft)}), (${f(hfw)},${f(-hft)}), (${f(hfw)},${f(hft)}), (${f(-hfw)},${f(hft)})], [(${f(ringR - 0.5)},0,0), (${f(ringR + fLen * 0.45)},0,${f(fLift * 0.45)}), (${f(ringR + fLen)},0,${f(fLift)})]) | radial(3, r=0)`,
      `washer = _ring | add(_finger) | ${mat}`
    );
    return { code: lines.join("\n") };
  }

  /* PLAIN, FENDER, or fallback */
  const chW = Math.min(T * 0.2, radW * 0.12);
  lines.push(
    `washer = revolve([(${f(rIn)},${f(-T / 2)}), (${f(rOut - chW)},${f(-T / 2)}), (${f(rOut)},${f(-T / 2 + chW)}), (${f(rOut)},${f(T / 2 - chW)}), (${f(rOut - chW)},${f(T / 2)}), (${f(rIn)},${f(T / 2)})], segs=64) | ${mat}`
  );
  return { code: lines.join("\n") };
}

function keyMaterial(values: any): string {
  const matRaw = values?.material === undefined ? "C45" : resolveChoiceRaw(values?.material, values?.materialOther);
  const code = cleanStr(matRaw).toUpperCase();
  if (code === "SS304" || code === "SS316" || code === "SS") {
    return `mat("steel", color=(0.86,0.88,0.90), metallic=0.95, roughness=0.22)`;
  }
  if (code === "AS" || code === "42CRMO4") {
    return `mat("steel", color=(0.38,0.42,0.47), metallic=0.90, roughness=0.30)`;
  }
  if (code === "CS" || code === "C45") {
    return `mat("steel", color=(0.52,0.56,0.61), metallic=0.88, roughness=0.30)`;
  }
  return steelMaterial(code || "MS");
}

function buildKeyPrismCode(L: number, W: number, H: number, endMode: string): string {
  if (endMode === "SQ" || W * 1.1 >= L) {
    return `box(${f(L)}, ${f(W)}, ${f(H)})`;
  }
  const r = W / 2;
  const xL = -L / 2 + r;
  const xR = L / 2 - r;
  const pts: string[] = [];
  const nArc = 14;
  if (endMode === "1RND") {
    pts.push(`(${f(L / 2)},${f(-r)})`, `(${f(L / 2)},${f(r)})`, `(${f(xL)},${f(r)})`);
    for (let i = 0; i <= nArc; i++) {
      const a = Math.PI / 2 + (i * Math.PI) / nArc;
      pts.push(`(${f(xL + r * Math.cos(a))},${f(r * Math.sin(a))})`);
    }
    pts.push(`(${f(L / 2)},${f(-r)})`);
  } else {
    for (let i = 0; i <= nArc; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / nArc;
      pts.push(`(${f(xR + r * Math.cos(a))},${f(r * Math.sin(a))})`);
    }
    for (let i = 0; i <= nArc; i++) {
      const a = Math.PI / 2 + (i * Math.PI) / nArc;
      pts.push(`(${f(xL + r * Math.cos(a))},${f(r * Math.sin(a))})`);
    }
  }
  return `extrude2d([${pts.join(", ")}], z0=${f(-H / 2)}, z1=${f(H / 2)})`;
}

export function translateShaftKey(values: any): { code?: string; error?: string } {
  const matRaw = values?.material === undefined ? "C45" : resolveChoiceRaw(values?.material, values?.materialOther);
  if (!cleanStr(matRaw)) return { error: "size missing: material" };

  const type = cleanStr(values?.type).toUpperCase();
  if (!type) return { error: "size missing: key type" };

  const twoDimTypes = ["WOODRUFF", "DISC", "DOWEL", "KENNEDY"];
  const needsThree = !twoDimTypes.includes(type);

  const s1 = parseNum(values?.s1);
  const s2 = parseNum(values?.s2);
  const s3 = parseNum(values?.s3);

  if (s1 === null || s1 <= 0 || s2 === null || s2 <= 0) {
    return { error: "size missing: key dimensions" };
  }
  if (type === "SPLINE" && !Number.isInteger(s1)) {
    return { error: "size missing: integer teeth count" };
  }
  if (needsThree && (s3 === null || s3 <= 0)) {
    return { error: "size missing: key length or diameter" };
  }

  const mat = keyMaterial(values);
  const std = cleanStr(values?.standard).toUpperCase();
  const rawEnd = cleanStr(values?.end).toUpperCase();
  const endMode = std === "DIN6885A" ? "RND" : std === "DIN6885B" ? "SQ" : (rawEnd || "RND");

  const lines: string[] = [`units("mm")`];

  if (type === "FEATHER" || type === "PARALLEL" || type === "SUNK" || type === "SLIDE") {
    const W = s1;
    const H = s2;
    const L = s3!;
    const prism = buildKeyPrismCode(L, W, H, endMode);
    lines.push(`_base = ${prism}`);
    if (type === "SUNK") {
      const holeR = Math.max(0.8, Math.min(W * 0.28, L * 0.08));
      const holeX = Math.max(holeR * 1.5, L * 0.24);
      lines.push(
        `_h1 = cyl(${f(holeR)}, ${f(H * 0.7)}, segs=20, z0=${f(H * 0.1)}, at=(${f(-holeX)},0,0))`,
        `_h2 = cyl(${f(holeR)}, ${f(H * 0.7)}, segs=20, z0=${f(H * 0.1)}, at=(${f(holeX)},0,0))`,
        `shaftkey = _base | cut(_h1) | cut(_h2) | ${mat}`
      );
    } else if (type === "SLIDE") {
      const lugL = Math.max(2, Math.min(W * 1.4, L * 0.22));
      const lugH = Math.max(1.5, H * 0.55);
      lines.push(
        `_lug = box(${f(lugL)}, ${f(W)}, ${f(lugH + 0.4)}, at=(${f(L * 0.28)},0,${f(H / 2 + lugH / 2 - 0.2)}))`,
        `shaftkey = _base | add(_lug) | ${mat}`
      );
    } else {
      lines.push(`shaftkey = _base | ${mat}`);
    }
    return { code: lines.join("\n") };
  }

  if (type === "SQUARE") {
    lines.push(`shaftkey = box(${f(s3!)}, ${f(s1)}, ${f(s2)}) | ${mat}`);
    return { code: lines.join("\n") };
  }

  if (type === "GIB HEAD") {
    const W = s1;
    const H = s2;
    const L = s3!;
    const thinH = Math.max(H * 0.72, H - L * 0.05);
    const gibLen = Math.max(H * 0.65, L * 0.16);
    const gibH = H * 1.55;
    const bodyPts = [
      `(${f(-L / 2)},${f(-H / 2)})`,
      `(${f(L / 2)},${f(-H / 2)})`,
      `(${f(L / 2)},${f(-H / 2 + thinH)})`,
      `(${f(-L / 2)},${f(H / 2)})`
    ];
    const gibPts = [
      `(${f(-L / 2 - gibLen)},${f(-H / 2)})`,
      `(${f(-L / 2 + 0.5)},${f(-H / 2)})`,
      `(${f(-L / 2 + 0.5)},${f(-H / 2 + H)})`,
      `(${f(-L / 2 - gibLen * 0.45)},${f(-H / 2 + gibH)})`,
      `(${f(-L / 2 - gibLen)},${f(-H / 2 + gibH)})`
    ];
    lines.push(
      `_body = extrude2d([${bodyPts.join(", ")}], z0=${f(-W / 2)}, z1=${f(W / 2)}) | rot(-90,0,0)`,
      `_gib = extrude2d([${gibPts.join(", ")}], z0=${f(-W / 2)}, z1=${f(W / 2)}) | rot(-90,0,0)`,
      `shaftkey = _body | add(_gib) | ${mat}`
    );
    return { code: lines.join("\n") };
  }

  if (type === "TAPERED") {
    const W = s1;
    const H = s2;
    const L = s3!;
    const thinH = Math.max(H * 0.65, H - L * 0.08);
    const pts = [
      `(${f(-L / 2)},${f(-H / 2)})`,
      `(${f(L / 2)},${f(-H / 2)})`,
      `(${f(L / 2)},${f(-H / 2 + thinH)})`,
      `(${f(-L / 2)},${f(H / 2)})`
    ];
    lines.push(`shaftkey = extrude2d([${pts.join(", ")}], z0=${f(-W / 2)}, z1=${f(W / 2)}) | rot(-90,0,0) | ${mat}`);
    return { code: lines.join("\n") };
  }

  if (type === "STEP") {
    const W = s1;
    const H = s2;
    const L = s3!;
    const stepH = H * 0.52;
    const pts = [
      `(${f(-L / 2)},0)`,
      `(${f(0)},0)`,
      `(${f(0)},${f(-H / 2)})`,
      `(${f(L / 2)},${f(-H / 2)})`,
      `(${f(L / 2)},${f(stepH)})`,
      `(${f(-L / 2)},${f(stepH)})`
    ];
    lines.push(`shaftkey = extrude2d([${pts.join(", ")}], z0=${f(-W / 2)}, z1=${f(W / 2)}) | rot(-90,0,0) | ${mat}`);
    return { code: lines.join("\n") };
  }

  if (type === "L") {
    const W = s1;
    const H = s2;
    const L = s3!;
    const legT = Math.max(1.5, Math.min(H * 0.45, L * 0.25));
    const pts = [
      `(${f(-L / 2)},${f(-H / 2)})`,
      `(${f(L / 2)},${f(-H / 2)})`,
      `(${f(L / 2)},${f(-H / 2 + legT)})`,
      `(${f(-L / 2 + legT)},${f(-H / 2 + legT)})`,
      `(${f(-L / 2 + legT)},${f(H * 0.8)})`,
      `(${f(-L / 2)},${f(H * 0.8)})`
    ];
    lines.push(`shaftkey = extrude2d([${pts.join(", ")}], z0=${f(-W / 2)}, z1=${f(W / 2)}) | rot(-90,0,0) | ${mat}`);
    return { code: lines.join("\n") };
  }

  if (type === "WOODRUFF") {
    const W = s1;
    const r = s2 / 2;
    const pts: string[] = [];
    const nArc = 24;
    for (let i = 0; i <= nArc; i++) {
      const a = (i * Math.PI) / nArc;
      pts.push(`(${f(r * Math.cos(a))},${f(r * Math.sin(a))})`);
    }
    lines.push(`shaftkey = extrude2d([${pts.join(", ")}], z0=${f(-W / 2)}, z1=${f(W / 2)}) | rot(90,0,0) | ${mat}`);
    return { code: lines.join("\n") };
  }

  if (type === "DISC") {
    const r = s1 / 2;
    const thk = s2;
    const stemW = Math.max(2, r * 0.65);
    const stemH = Math.max(2, r * 0.65);
    const pts: string[] = [];
    const nArc = 24;
    for (let i = 0; i <= nArc; i++) {
      const a = (i * Math.PI) / nArc;
      pts.push(`(${f(r * Math.cos(a))},${f(r * Math.sin(a))})`);
    }
    pts.push(
      `(${f(-stemW / 2)},0)`,
      `(${f(-stemW / 2)},${f(-stemH)})`,
      `(${f(stemW / 2)},${f(-stemH)})`,
      `(${f(stemW / 2)},0)`
    );
    lines.push(`shaftkey = extrude2d([${pts.join(", ")}], z0=${f(-thk / 2)}, z1=${f(thk / 2)}) | rot(90,0,0) | ${mat}`);
    return { code: lines.join("\n") };
  }

  if (type === "DOWEL") {
    const r = s1 / 2;
    const L = s2;
    const c = Math.min(r * 0.25, L * 0.12);
    lines.push(
      `shaftkey = revolve([(0,${f(-L / 2)}), (${f(r - c)},${f(-L / 2)}), (${f(r)},${f(-L / 2 + c)}), (${f(r)},${f(L / 2 - c)}), (${f(r - c)},${f(L / 2)}), (0,${f(L / 2)})], segs=48) | rot(0,90,0) | ${mat}`
    );
    return { code: lines.join("\n") };
  }

  if (type === "TANGENTIAL") {
    const T = s1;
    const W = s2;
    const L = s3!;
    const thinT = Math.max(T * 0.6, T * 0.72);
    const p1 = [
      `(${f(-L / 2)},${f(0.15)})`,
      `(${f(L / 2)},${f(0.15)})`,
      `(${f(L / 2)},${f(0.15 + thinT)})`,
      `(${f(-L / 2)},${f(0.15 + T)})`
    ];
    const p2 = [
      `(${f(-L / 2)},${f(-0.15 - thinT)})`,
      `(${f(L / 2)},${f(-0.15 - T)})`,
      `(${f(L / 2)},${f(-0.15)})`,
      `(${f(-L / 2)},${f(-0.15)})`
    ];
    lines.push(
      `wedge_a = extrude2d([${p1.join(", ")}], z0=${f(-W / 2)}, z1=${f(W / 2)}) | rot(-90,0,0) | ${mat}`,
      `wedge_b = extrude2d([${p2.join(", ")}], z0=${f(-W / 2)}, z1=${f(W / 2)}) | rot(-90,0,0) | ${mat}`
    );
    return { code: lines.join("\n") };
  }

  if (type === "KENNEDY") {
    const S = s1;
    const L = s2;
    const sep = Math.max(S * 1.6, L * 0.35);
    lines.push(
      `key_a = box(${f(L)}, ${f(S)}, ${f(S)}, at=(0,${f(-sep / 2)},0)) | ${mat}`,
      `key_b = box(${f(L)}, ${f(S)}, ${f(S)}, at=(0,${f(sep / 2)},0)) | ${mat}`
    );
    return { code: lines.join("\n") };
  }

  if (type === "SADDLE") {
    const W = Math.min(s1, s3! * 0.92);
    const L = s2;
    const rShaft = Math.max(W * 0.6, s3! / 2);
    const hKey = Math.max(2, W * 0.45);
    const pts: string[] = [];
    const halfAng = Math.asin(Math.min(0.95, W / (2 * rShaft)));
    const topY = rShaft + hKey;
    const nArc = 16;
    pts.push(`(${f(-W / 2)},${f(topY)})`, `(${f(W / 2)},${f(topY)})`);
    for (let i = 0; i <= nArc; i++) {
      const a = Math.PI / 2 - halfAng + (i * 2 * halfAng) / nArc;
      pts.push(`(${f(rShaft * Math.cos(a))},${f(rShaft * Math.sin(a))})`);
    }
    lines.push(
      `shaftkey = extrude2d([${pts.join(", ")}], z0=${f(-L / 2)}, z1=${f(L / 2)}) | move(0,${f(-rShaft)},0) | rot(0,90,0) | ${mat}`
    );
    return { code: lines.join("\n") };
  }

  /* SPLINE */
  const teeth = Math.max(3, Math.min(24, Math.round(s1)));
  const od = s2;
  const L = s3!;
  const rOut = od / 2;
  const rRoot = Math.max(1.0, rOut * 0.78);
  const toothW = Math.max(0.8, Math.min((2 * Math.PI * rRoot) / (teeth * 2.1), rOut * 0.25));
  const toothH = rOut - rRoot;
  lines.push(
    `_core = cyl(${f(rRoot)}, ${f(L)}, segs=48)`,
    `_tooth = box(${f(toothH + 0.6)}, ${f(toothW)}, ${f(L)}, at=(${f(rRoot + toothH / 2 - 0.3)},0,0)) | radial(${teeth}, r=0)`,
    `shaftkey = _core | add(_tooth) | rot(0,90,0) | ${mat}`
  );
  return { code: lines.join("\n") };
}

export function translateStauffClamp(values: any): { code?: string; error?: string } {
  const holes = resolveChoiceRaw(values?.holes, values?.holesOther).toUpperCase();
  if (!holes) return { error: "size missing: hole count" };
  const odRaw = resolveChoiceRaw(values?.od, values?.odOther).replace(/OD/gi, "").replace(/MM/gi, "").trim();
  if (!odRaw) return { error: "size missing: pipe OD" };

  const dbl = holes === "DOUBLE";
  const parts = odRaw.split("/").map((p) => parseNum(p)).filter((n): n is number => n !== null && n > 0);
  if (parts.length === 0) return { error: "size missing: pipe OD" };
  const o1 = Math.max(6, Math.min(180, parts[0]));
  const o2 = dbl && parts[1] ? Math.max(6, Math.min(180, parts[1])) : o1;

  const heavy = cleanStr(values?.series).toUpperCase() === "HEAVY";
  const elong = cleanStr(values?.plate).toUpperCase() === "ELONG";
  const socket = cleanStr(values?.bolt).toUpperCase() === "SOCKET";
  const matChoice = resolveChoiceRaw(values?.material, values?.materialOther).toUpperCase() || "PP";

  let bodyMat = `mat("pp", color=(0.14,0.58,0.32), metallic=0.05, roughness=0.52)`;
  if (matChoice === "PA") {
    bodyMat = `mat("pa", color=(0.18,0.19,0.22), metallic=0.05, roughness=0.55)`;
  } else if (matChoice === "AL" || (values?.material === "__OTHER__" && matChoice !== "PP")) {
    bodyMat = `mat("al", color=(0.80,0.83,0.87), metallic=0.88, roughness=0.28)`;
  }
  const steel = `mat("steel", color=(0.74,0.77,0.81), metallic=0.88, roughness=0.30)`;

  const maxO = Math.max(o1, o2);
  const plateT = heavy ? Math.max(4, maxO * 0.16) : Math.max(3, maxO * 0.12);
  const bodyH = heavy ? Math.max(maxO * 1.6, 36) : Math.max(maxO * 1.4, 28);
  const bodyD = heavy ? Math.max(maxO * 1.25, 30) : Math.max(maxO * 1.05, 24);
  const boltM = Math.max(6, Math.min(14, maxO * 0.28));
  const boltInset = Math.max(7, boltM * 1.25);

  let bodyW = o1 + boltInset * 2 + boltM * 2 + 6;
  let x1 = 0;
  let x2 = 0;
  if (dbl) {
    const centerGap = Math.max(8, maxO * 0.35);
    const totalPipeSpan = o1 + o2 + centerGap;
    bodyW = totalPipeSpan + boltInset * 2 + boltM * 2 + 8;
    x1 = -totalPipeSpan / 2 + o1 / 2;
    x2 = totalPipeSpan / 2 - o2 / 2;
  }

  const plateW = elong ? bodyW + Math.max(24, maxO * 0.9) : bodyW + 6;
  const zMid = plateT + bodyH / 2;
  const topZ = plateT + bodyH + plateT;
  const bX = bodyW / 2 - boltInset;
  const headR = boltM * 0.72;
  const headH = boltM * 0.65;
  const washH = Math.max(1.2, boltM * 0.16);
  const earHoleR = Math.max(3, boltM * 0.42);

  const lines: string[] = [`units("mm")`];

  /* Weld plate */
  lines.push(`_wp_raw = box(${f(plateW)}, ${f(bodyD + 4)}, ${f(plateT)}, at=(0,0,${f(plateT / 2)}))`);
  if (elong) {
    const earX = bodyW / 2 + (plateW - bodyW) / 4;
    lines.push(
      `_wph1 = cyl(${f(earHoleR)}, ${f(plateT + 3)}, segs=24, at=(${f(-earX)},0,${f(plateT / 2)}))`,
      `_wph2 = cyl(${f(earHoleR)}, ${f(plateT + 3)}, segs=24, at=(${f(earX)},0,${f(plateT / 2)}))`,
      `weld_plate = _wp_raw | cut(_wph1) | cut(_wph2) | ${steel}`
    );
  } else {
    lines.push(`weld_plate = _wp_raw | ${steel}`);
  }

  /* Clamp body (top + bottom halves separated by small horizontal gap) */
  lines.push(`_blk = box(${f(bodyW)}, ${f(bodyD)}, ${f(bodyH)}, at=(0,0,${f(zMid)}))`);
  lines.push(`_gap = box(${f(bodyW + 2)}, ${f(bodyD + 2)}, 1.0, at=(0,0,${f(zMid)}))`);
  lines.push(`_b1 = cyl(${f(o1 / 2)}, ${f(bodyD + 6)}, segs=40, axis=y, at=(${f(x1)},0,${f(zMid)}))`);
  let bodyExpr = `_blk | cut(_gap) | cut(_b1)`;
  if (dbl) {
    lines.push(`_b2 = cyl(${f(o2 / 2)}, ${f(bodyD + 6)}, segs=40, axis=y, at=(${f(x2)},0,${f(zMid)}))`);
    bodyExpr += ` | cut(_b2)`;
  }
  lines.push(`clamp_body = ${bodyExpr} | ${bodyMat}`);

  /* Cover plate */
  lines.push(`cover_plate = box(${f(bodyW + 4)}, ${f(bodyD + 2)}, ${f(plateT)}, at=(0,0,${f(plateT + bodyH + plateT / 2)})) | ${steel}`);

  /* Bolts */
  lines.push(`_w_l = cyl(${f(headR * 1.18)}, ${f(washH)}, segs=24, z0=${f(topZ)}, at=(${f(-bX)},0,0))`);
  lines.push(`_w_r = cyl(${f(headR * 1.18)}, ${f(washH)}, segs=24, z0=${f(topZ)}, at=(${f(bX)},0,0))`);
  const boltZ0 = topZ + washH - 0.1;
  if (socket) {
    const capR = headR * 0.86;
    const capH = headH * 1.12;
    const sockR = capR * 0.56;
    const sockD = capH * 0.52;
    lines.push(
      `_cap_raw = cyl(${f(capR)}, ${f(capH)}, segs=28, z0=${f(boltZ0)})`,
      `_cap_sock = cyl(${f(sockR)}, ${f(sockD + 0.3)}, segs=6, z0=${f(boltZ0 + capH - sockD)})`,
      `_cap_one = _cap_raw | cut(_cap_sock)`,
      `_b_l = _cap_one | move(${f(-bX)},0,0)`,
      `_b_r = _cap_one | move(${f(bX)},0,0)`,
      `bolts = _w_l | add(_w_r) | add(_b_l) | add(_b_r) | ${steel}`
    );
  } else {
    lines.push(
      `_b_l = cyl(${f(headR)}, ${f(headH)}, segs=6, z0=${f(boltZ0)}, at=(${f(-bX)},0,0))`,
      `_b_r = cyl(${f(headR)}, ${f(headH)}, segs=6, z0=${f(boltZ0)}, at=(${f(bX)},0,0))`,
      `bolts = _w_l | add(_w_r) | add(_b_l) | add(_b_r) | ${steel}`
    );
  }

  return { code: lines.join("\n") };
}

/* ---------- Hose Joint 3D ---------- */

function hoseJointMaterial(choice: any, otherVal?: any): string {
  const raw = resolveChoiceRaw(choice, otherVal).toUpperCase();
  if (raw === "BRONZE") {
    return `mat("bronze", color=(0.72,0.52,0.28), metallic=0.90, roughness=0.30)`;
  }
  if (raw === "AL" || raw === "ALUMINIUM" || raw === "ALUMINUM") {
    return `mat("aluminium", color=(0.80,0.83,0.86), metallic=0.90, roughness=0.28)`;
  }
  if (raw === "NYLON" || raw === "PA") {
    return `mat("nylon", color=(0.86,0.84,0.78), metallic=0.04, roughness=0.50)`;
  }
  if (raw === "PP" || raw === "POLYPROPYLENE") {
    return `mat("pp", color=(0.20,0.24,0.28), metallic=0.04, roughness=0.55)`;
  }
  if (raw === "BLACK" || raw === "OXIDE" || raw === "HT") {
    return `mat("steel", color=(0.24,0.26,0.29), metallic=0.90, roughness=0.35)`;
  }
  return fittingMaterial(choice, otherVal);
}

function parseHoseJointEndSizeMm(unitVal: any, inchChoice: any, inchOther: any, mmVal: any): number | null {
  const unit = cleanStr(unitVal).toLowerCase() === "mm" ? "mm" : "inch";
  if (unit === "mm") {
    const rawMm = cleanStr(mmVal).replace(/mm$/i, "").trim();
    const num = parseFloat(rawMm);
    if (!rawMm || isNaN(num) || num <= 0) return null;
    return num;
  }
  const inchKey = normalizeInchKey(inchChoice, inchOther);
  if (!inchKey) return null;
  if (PIPE_INCH_OD_MM[inchKey]) return PIPE_INCH_OD_MM[inchKey];
  const val = parseInchNumeric(inchKey);
  if (isNaN(val) || val <= 0) return null;
  return Math.max(8, val * 25.4 + 6);
}

function buildHoseJointEnd(
  tag: string,
  letter: string,
  odMm: number,
  threadType: string,
  pos: [number, number, number],
  rotArgs: [number, number, number]
): { defs: string[]; adds: string[]; cuts: string[]; outerR: number; innerR: number } {
  const defs: string[] = [];
  const adds: string[] = [];
  const cuts: string[] = [];

  const rOut = Math.max(3.5, odMm / 2);
  const wall = Math.max(1.2, Math.min(rOut * 0.34, odMm * 0.14, 5.2));
  const rIn = Math.max(1.2, rOut - wall);
  const segs = 36;
  const xform = `rot(${f(rotArgs[0])},${f(rotArgs[1])},${f(rotArgs[2])}) | move(${f(pos[0])},${f(pos[1])},${f(pos[2])})`;
  const tUpper = threadType.toUpperCase();
  const isTaperedThread = /\b(BSPT|NPT|R|RC|RXRC)\b/.test(tUpper);

  if (letter === "B") {
    /* Barbed spigot with 3 crisp sawtooth barb rings + chamfered nose */
    const shankR = Math.max(rIn + 1.0, rOut * 0.90);
    const barbR = Math.max(shankR + 1.0, rOut * 1.16);
    const L = Math.max(odMm * 1.45, 22);
    const nose = Math.min(2.4, L * 0.10);
    const b1z0 = L * 0.20, b1z1 = L * 0.40;
    const b2z0 = L * 0.47, b2z1 = L * 0.67;
    const b3z0 = L * 0.74, b3z1 = L * 0.92;
    const prof = [
      `(0,-1.5)`,
      `(${f(shankR)},-1.5)`,
      `(${f(shankR)},${f(b1z0)})`,
      `(${f(barbR)},${f(b1z0)})`,
      `(${f(shankR)},${f(b1z1)})`,
      `(${f(shankR)},${f(b2z0)})`,
      `(${f(barbR)},${f(b2z0)})`,
      `(${f(shankR)},${f(b2z1)})`,
      `(${f(shankR)},${f(b3z0)})`,
      `(${f(barbR)},${f(b3z0)})`,
      `(${f(shankR)},${f(b3z1)})`,
      `(${f(shankR)},${f(L - nose)})`,
      `(${f(Math.max(rIn + 0.4, shankR * 0.86))},${f(L)})`,
      `(0,${f(L)})`
    ].join(", ");
    defs.push(`_${tag}_sol = revolve([${prof}], segs=${segs}) | ${xform}`);
    defs.push(`_${tag}_bore = cyl(${f(rIn)}, ${f(L + 4)}, segs=${segs}, z0=-2) | ${xform}`);
    adds.push(`_${tag}_sol`);
    cuts.push(`_${tag}_bore`);
    return { defs, adds, cuts, outerR: shankR, innerR: rIn };
  }

  if (letter === "M") {
    /* Male thread spigot with lead shoulder, real helical threads, and chamfered nose */
    const neckLen = Math.max(2.5, Math.min(5.5, odMm * 0.16));
    const thdLen = Math.max(odMm * 0.85, 13);
    const pitch = Math.max(1.2, Math.min(2.6, odMm * (isTaperedThread ? 0.082 : 0.074)));
    const turns = Math.max(4, Math.min(10, Math.floor(thdLen / pitch)));
    const actualThd = turns * pitch;
    const tDepth = Math.max(0.55, Math.min(1.5, wall * 0.45, pitch * 0.46));
    const rCore = Math.max(rIn + 0.7, rOut - tDepth);
    const rMaj = rCore + tDepth;
    const noseLen = Math.max(1.0, Math.min(2.2, pitch * 0.8));
    const totalL = neckLen + actualThd + noseLen;
    const taperDrop = isTaperedThread ? Math.min(0.6, tDepth * 0.4) : 0;

    defs.push(`_${tag}_neck = cyl(${f(rCore * 1.03)}, ${f(neckLen + 2)}, segs=${segs}, z0=-1.5) | ${xform}`);
    if (isTaperedThread) {
      defs.push(`_${tag}_band = cyl(${f(rMaj * 1.04)}, ${f(Math.max(1.5, neckLen * 0.48))}, segs=${segs}, z0=0) | ${xform}`);
      adds.push(`_${tag}_band`);
    }
    defs.push(`_${tag}_thd = thread(${f(rCore)}, ${f(rMaj)}, ${f(pitch)}, ${turns}, segs=24) | align_z0(${f(neckLen)}) | ${xform}`);
    defs.push(`_${tag}_nose = cone(${f(rCore - taperDrop * 0.2)}, ${f(Math.max(rIn + 0.35, rCore * 0.86))}, ${f(noseLen + 0.4)}, segs=${segs}, z0=${f(neckLen + actualThd - 0.3)}) | ${xform}`);
    defs.push(`_${tag}_bore = cyl(${f(rIn)}, ${f(totalL + 4)}, segs=${segs}, z0=-2) | ${xform}`);
    adds.push(`_${tag}_neck`, `_${tag}_thd`, `_${tag}_nose`);
    cuts.push(`_${tag}_bore`);
    return { defs, adds, cuts, outerR: rMaj, innerR: rIn };
  }

  if (letter === "F") {
    /* Female thread: chamfered hex socket collar + recessed internal thread */
    const sHex = Math.max(odMm * 1.38, rOut * 2 + 7);
    const Rhex = sHex / Math.sqrt(3);
    const colLen = Math.max(odMm * 0.85, 16);
    const ch = Math.max(0.8, Math.min(2.6, colLen * 0.12));
    const tDepth = Math.max(0.5, Math.min(1.4, wall * 0.44, rOut * 0.08));
    const pitch = Math.max(1.2, Math.min(2.5, tDepth * 1.55));
    const tMax = colLen * 0.68;
    const turns = Math.max(3, Math.min(7, Math.floor(tMax / pitch)));
    const actualT = turns * pitch;
    const rBoreFemale = Math.max(rIn + 0.6, rOut - Math.max(0.8, wall * 0.3));

    defs.push(
      `_${tag}_rnd = revolve([(0,-1.5), (${f(sHex * 0.48)},-1.5), (${f(Rhex + 0.1)},${f(ch)}), (${f(Rhex + 0.1)},${f(colLen - ch)}), (${f(sHex * 0.48)},${f(colLen)}), (0,${f(colLen)})], segs=48)`
    );
    defs.push(`_${tag}_sol = cyl(${f(Rhex)}, ${f(colLen + 1.5)}, segs=6, z0=-1.5) | intersect(_${tag}_rnd) | ${xform}`);
    defs.push(`_${tag}_bore1 = cyl(${f(rIn)}, ${f(colLen + 4)}, segs=${segs}, z0=-2) | ${xform}`);
    defs.push(`_${tag}_bore2 = cyl(${f(rBoreFemale)}, ${f(colLen * 0.78 + 1)}, segs=${segs}, z0=${f(colLen * 0.22)}) | ${xform}`);
    defs.push(`_${tag}_ithd = thread(${f(Math.max(0.5, rBoreFemale - 0.15))}, ${f(rBoreFemale + tDepth)}, ${f(pitch)}, ${turns}, segs=24) | align_z0(${f(colLen - actualT - 0.6)}) | ${xform}`);
    adds.push(`_${tag}_sol`);
    cuts.push(`_${tag}_bore1`, `_${tag}_bore2`, `_${tag}_ithd`);
    return { defs, adds, cuts, outerR: sHex * 0.5, innerR: rIn };
  }

  if (letter === "S") {
    /* Swivel: inner stem + distinct free-turning chamfered hex nut + flare tip */
    const stemR = Math.max(rIn + 1.1, rOut * 0.92);
    const stemLen = Math.max(odMm * 0.34, 6.5);
    const sHex = Math.max(odMm * 1.48, stemR * 2 + 8.5);
    const Rhex = sHex / Math.sqrt(3);
    const nutLen = Math.max(odMm * 0.68, 12.5);
    const ch = Math.max(0.8, Math.min(2.4, nutLen * 0.15));
    const nutZ0 = stemLen + 0.6;
    const nutZ1 = nutZ0 + nutLen;
    const tipLen = Math.max(odMm * 0.22, 4.0);
    const totalL = nutZ1 + tipLen;

    defs.push(`_${tag}_stem = cyl(${f(stemR)}, ${f(stemLen + 2.2)}, segs=${segs}, z0=-1.5) | ${xform}`);
    defs.push(`_${tag}_neck = cyl(${f(Math.max(rIn + 0.7, stemR * 0.88))}, ${f(1.8)}, segs=${segs}, z0=${f(stemLen - 0.4)}) | ${xform}`);
    defs.push(
      `_${tag}_nrnd = revolve([(0,${f(nutZ0)}), (${f(sHex * 0.48)},${f(nutZ0)}), (${f(Rhex + 0.1)},${f(nutZ0 + ch)}), (${f(Rhex + 0.1)},${f(nutZ1 - ch)}), (${f(sHex * 0.48)},${f(nutZ1)}), (0,${f(nutZ1)})], segs=48)`
    );
    defs.push(`_${tag}_nut = cyl(${f(Rhex)}, ${f(nutLen)}, segs=6, z0=${f(nutZ0)}) | intersect(_${tag}_nrnd) | ${xform}`);
    defs.push(`_${tag}_tip = cone(${f(stemR * 0.92)}, ${f(Math.max(rIn + 0.4, stemR * 0.74))}, ${f(tipLen + 0.8)}, segs=${segs}, z0=${f(nutZ1 - 0.6)}) | ${xform}`);
    defs.push(`_${tag}_bore = cyl(${f(rIn)}, ${f(totalL + 4)}, segs=${segs}, z0=-2) | ${xform}`);
    adds.push(`_${tag}_stem`, `_${tag}_neck`, `_${tag}_nut`, `_${tag}_tip`);
    cuts.push(`_${tag}_bore`);
    return { defs, adds, cuts, outerR: stemR, innerR: rIn };
  }

  /* letter === "C" — Compression: tube stub + visible double-taper ferrule ring + hex compression nut */
  const tubeR = Math.max(rIn + 1.0, rOut * 0.92);
  const tubeLen = Math.max(odMm * 1.48, 25);
  const ferZ0 = Math.max(3.5, tubeLen * 0.14);
  const ferLen = Math.max(4.0, tubeLen * 0.18);
  const ferR = Math.max(tubeR + 1.4, rOut * 1.24);
  const nutZ0 = ferZ0 + ferLen + 1.1;
  const nutLen = Math.max(odMm * 0.65, 11.5);
  const nutZ1 = nutZ0 + nutLen;
  const sHex = Math.max(odMm * 1.48, tubeR * 2 + 8.5);
  const Rhex = sHex / Math.sqrt(3);
  const ch = Math.max(0.8, Math.min(2.3, nutLen * 0.16));

  defs.push(`_${tag}_tube = cyl(${f(tubeR)}, ${f(tubeLen + 1.5)}, segs=${segs}, z0=-1.5) | ${xform}`);
  defs.push(
    `_${tag}_fer = revolve([(0,${f(ferZ0)}), (${f(tubeR + 0.2)},${f(ferZ0)}), (${f(ferR)},${f(ferZ0 + ferLen * 0.5)}), (${f(tubeR + 0.2)},${f(ferZ0 + ferLen)}), (0,${f(ferZ0 + ferLen)})], segs=${segs}) | ${xform}`
  );
  defs.push(
    `_${tag}_nrnd = revolve([(0,${f(nutZ0)}), (${f(sHex * 0.48)},${f(nutZ0)}), (${f(Rhex + 0.1)},${f(nutZ0 + ch)}), (${f(Rhex + 0.1)},${f(nutZ1 - ch)}), (${f(sHex * 0.48)},${f(nutZ1)}), (0,${f(nutZ1)})], segs=48)`
  );
  defs.push(`_${tag}_nut = cyl(${f(Rhex)}, ${f(nutLen)}, segs=6, z0=${f(nutZ0)}) | intersect(_${tag}_nrnd) | ${xform}`);
  defs.push(`_${tag}_bore = cyl(${f(rIn)}, ${f(tubeLen + 4)}, segs=${segs}, z0=-2) | ${xform}`);
  adds.push(`_${tag}_tube`, `_${tag}_fer`, `_${tag}_nut`);
  cuts.push(`_${tag}_bore`);
  return { defs, adds, cuts, outerR: tubeR, innerR: rIn };
}

export function translateHoseJoint(values: any): { code?: string; error?: string } {
  const matRaw = resolveChoiceRaw(values?.material, values?.materialOther);
  const shape = cleanStr(values?.shape) || "Straight";
  const threadType = resolveChoiceRaw(values?.threadType, values?.threadTypeOther);

  const e1L = cleanStr(values?.end1Letter).toUpperCase();
  const e2L = cleanStr(values?.end2Letter).toUpperCase();
  const e3L = cleanStr(values?.end3Letter).toUpperCase();

  const od1 = parseHoseJointEndSizeMm(values?.end1Unit, values?.end1SizeInch, values?.end1SizeOther, values?.end1SizeMm);
  const od2 = parseHoseJointEndSizeMm(values?.end2Unit, values?.end2SizeInch, values?.end2SizeOther, values?.end2SizeMm);
  const od3 = parseHoseJointEndSizeMm(values?.end3Unit, values?.end3SizeInch, values?.end3SizeOther, values?.end3SizeMm);

  const validLetter = (l: string) => l === "B" || l === "M" || l === "F" || l === "S" || l === "C";
  const missing: string[] = [];
  if (!matRaw) missing.push("Material");
  if (!shape) missing.push("Shape");
  if (!validLetter(e1L)) missing.push("End 1 type");
  if (od1 === null) missing.push("End 1 size");
  if (!validLetter(e2L)) missing.push("End 2 type");
  if (od2 === null) missing.push("End 2 size");
  if (shape === "Tee") {
    if (!validLetter(e3L)) missing.push("End 3 type");
    if (od3 === null) missing.push("End 3 size");
  }

  if (missing.length > 0) {
    return { error: "Choose " + missing.join(", ") + " to see 3D" };
  }

  const mat = hoseJointMaterial(values?.material, values?.materialOther);
  const lines: string[] = [`units("mm")`];
  const adds: string[] = [];
  const cuts: string[] = [];

  const r1 = Math.max(3.5, od1! / 2);
  const r2 = Math.max(3.5, od2! / 2);

  if (shape === "Elbow 90") {
    const rBody = Math.max(r1, r2) * 1.12;
    const arm = Math.max(rBody * 1.9, 18);
    const arcSteps = 16;
    const arcPts: string[] = [];
    for (let k = 0; k <= arcSteps; k++) {
      const th = (Math.PI * 0.5 * k) / arcSteps;
      const x = -arm + arm * Math.sin(th);
      const z = -arm + arm * Math.cos(th);
      arcPts.push(`(${f(x)},0,${f(z)})`);
    }
    const end1 = buildHoseJointEnd("e1", e1L, od1!, threadType, [-arm, 0, 0], [0, -90, 0]);
    const end2 = buildHoseJointEnd("e2", e2L, od2!, threadType, [0, 0, -arm], [180, 0, 0]);
    const rInArc = Math.min(end1.innerR, end2.innerR);

    lines.push(`def _hj_ring(r, n=32) = [(r*cos(2*pi*i/n), r*sin(2*pi*i/n)) for i in range(n)]`);
    lines.push(`_arc = [${arcPts.join(", ")}]`);
    lines.push(`_body = sweep(_hj_ring(${f(rBody)}), _arc)`);
    lines.push(`_col1 = cyl(${f(rBody * 1.14)}, ${f(Math.max(4, rBody * 0.45))}, segs=32, z0=${f(-Math.max(4, rBody * 0.45) + 0.5)}) | rot(0,-90,0) | move(${f(-arm)},0,0)`);
    lines.push(`_col2 = cyl(${f(rBody * 1.14)}, ${f(Math.max(4, rBody * 0.45))}, segs=32, z0=${f(-Math.max(4, rBody * 0.45) + 0.5)}) | rot(180,0,0) | move(0,0,${f(-arm)})`);
    lines.push(`_body_bore = sweep(_hj_ring(${f(rInArc)}), [(-${f(arm + 1.5)},0,0), ${arcPts.join(", ")}, (0,0,-${f(arm + 1.5)})])`);
    lines.push(...end1.defs, ...end2.defs);

    adds.push("_col1", "_col2", ...end1.adds, ...end2.adds);
    cuts.push("_body_bore", ...end1.cuts, ...end2.cuts);

    let expr = "_body";
    for (const a of adds) expr += ` | add(${a})`;
    for (const c of cuts) expr += ` | cut(${c})`;
    lines.push(`hose_joint = ${expr} | ${mat}`);
    return { code: lines.join("\n") };
  }

  if (shape === "Tee") {
    const r3 = Math.max(3.5, od3! / 2);
    const rRun = Math.max(r1, r2) * 1.12;
    const rBr = r3 * 1.12;
    const rBoss = Math.max(rRun, rBr) * 1.15;
    const halfRun = Math.max(rBoss * 1.45, rBr * 1.45, 16);
    const branchArm = Math.max(rBoss * 1.45, rRun * 1.45, 16);

    const end1 = buildHoseJointEnd("e1", e1L, od1!, threadType, [-halfRun, 0, 0], [0, -90, 0]);
    const end2 = buildHoseJointEnd("e2", e2L, od2!, threadType, [halfRun, 0, 0], [0, 90, 0]);
    const end3 = buildHoseJointEnd("e3", e3L, od3!, threadType, [0, 0, -branchArm], [180, 0, 0]);

    lines.push(`_run = cyl(${f(rRun)}, ${f(halfRun * 2)}, segs=36, z0=${f(-halfRun)}) | rot(0,90,0)`);
    lines.push(`_br = cyl(${f(rBr)}, ${f(branchArm)}, segs=36, z0=0) | rot(180,0,0)`);
    lines.push(`_hub = sphere(${f(rBoss)}, segs=28, at=(0,0,0))`);
    lines.push(`_b_run1 = cyl(${f(end1.innerR)}, ${f(halfRun + 3)}, segs=32, z0=-1) | rot(0,-90,0)`);
    lines.push(`_b_run2 = cyl(${f(end2.innerR)}, ${f(halfRun + 3)}, segs=32, z0=-1) | rot(0,90,0)`);
    lines.push(`_b_br = cyl(${f(end3.innerR)}, ${f(branchArm + 3)}, segs=32, z0=-1) | rot(180,0,0)`);
    lines.push(...end1.defs, ...end2.defs, ...end3.defs);

    adds.push("_br", "_hub", ...end1.adds, ...end2.adds, ...end3.adds);
    cuts.push("_b_run1", "_b_run2", "_b_br", ...end1.cuts, ...end2.cuts, ...end3.cuts);

    let expr = "_run";
    for (const a of adds) expr += ` | add(${a})`;
    for (const c of cuts) expr += ` | cut(${c})`;
    lines.push(`hose_joint = ${expr} | ${mat}`);
    return { code: lines.join("\n") };
  }

  /* Straight: center chamfered hex body + End 1 (-X) + End 2 (+X) */
  const maxR = Math.max(r1, r2);
  const sBody = Math.max(maxR * 2.55, maxR * 2 + 8.5);
  const Rhex = sBody / Math.sqrt(3);
  const bodyL = Math.max(maxR * 1.12, 13.5);
  const halfB = bodyL / 2;
  const ch = Math.max(0.8, Math.min(2.6, bodyL * 0.16));

  const end1 = buildHoseJointEnd("e1", e1L, od1!, threadType, [-halfB, 0, 0], [0, -90, 0]);
  const end2 = buildHoseJointEnd("e2", e2L, od2!, threadType, [halfB, 0, 0], [0, 90, 0]);

  lines.push(
    `_body_rnd = revolve([(0,${f(-halfB)}), (${f(sBody * 0.48)},${f(-halfB)}), (${f(Rhex + 0.1)},${f(-halfB + ch)}), (${f(Rhex + 0.1)},${f(halfB - ch)}), (${f(sBody * 0.48)},${f(halfB)}), (0,${f(halfB)})], segs=48)`
  );
  lines.push(`_body = cyl(${f(Rhex)}, ${f(bodyL)}, segs=6, z0=${f(-halfB)}) | intersect(_body_rnd) | rot(0,90,0)`);
  lines.push(`_b1 = cyl(${f(end1.innerR)}, ${f(halfB + 2)}, segs=32, z0=-1) | rot(0,-90,0)`);
  lines.push(`_b2 = cyl(${f(end2.innerR)}, ${f(halfB + 2)}, segs=32, z0=-1) | rot(0,90,0)`);
  lines.push(...end1.defs, ...end2.defs);

  adds.push(...end1.adds, ...end2.adds);
  cuts.push("_b1", "_b2", ...end1.cuts, ...end2.cuts);

  let expr = "_body";
  for (const a of adds) expr += ` | add(${a})`;
  for (const c of cuts) expr += ` | cut(${c})`;
  lines.push(`hose_joint = ${expr} | ${mat}`);
  return { code: lines.join("\n") };
}

/* ---------- Drill Bit 3D ---------- */

function drillBitMaterial(choice: any): string {
  const code = cleanStr(choice).toUpperCase();
  if (code === "HSS-CO") {
    return `mat("hssco", color=(0.82,0.68,0.34), metallic=0.92, roughness=0.24)`;
  }
  if (code === "CARBIDE") {
    return `mat("carbide", color=(0.24,0.27,0.31), metallic=0.92, roughness=0.28)`;
  }
  if (code === "HSS") {
    return `mat("hss", color=(0.76,0.81,0.86), metallic=0.92, roughness=0.24)`;
  }
  if (code === "CARBIDE TIPPED") {
    return `mat("hss", color=(0.78,0.82,0.87), metallic=0.92, roughness=0.25)`;
  }
  return `mat("steel", color=(0.73,0.76,0.80), metallic=0.90, roughness=0.28)`;
}

function buildDrillShankCuts(
  shankCode: string,
  shankR: number,
  shankLen: number,
  lines: string[],
  cuts: string[],
  adds: string[] = []
): void {
  const s = cleanStr(shankCode).toUpperCase();

  const cutHexShank = (hexEnd: number, prefix: string): { hexR: number; hexCornerR: number } => {
    const hexR = shankR * 0.81; // flat-to-center (across flats = 1.62 * shankR)
    const hexCornerR = hexR / Math.cos(Math.PI / 6); // ~0.935 * shankR (< shankR)
    const len = Math.max(2, hexEnd + 1.0);
    lines.push(`_${prefix}_outer = cyl(${f(shankR + 1.5)}, ${f(len)}, segs=36, z0=-1)`);
    lines.push(`_${prefix}_core = cyl(${f(hexCornerR)}, ${f(len + 2)}, segs=6, z0=-2)`);
    lines.push(`_${prefix}_sleeve = _${prefix}_outer | cut(_${prefix}_core)`);
    cuts.push(`_${prefix}_sleeve`);
    return { hexR, hexCornerR };
  };

  const cutAnnularGroove = (name: string, zCenter: number, grooveW: number, innerR: number): void => {
    const z0 = zCenter - grooveW / 2;
    const outerR = shankR + 1.5;
    lines.push(`_${name}_o = cyl(${f(outerR)}, ${f(grooveW)}, segs=36, z0=${f(z0)})`);
    lines.push(`_${name}_i = cyl(${f(innerR)}, ${f(grooveW + 2)}, segs=36, z0=${f(z0 - 1)})`);
    lines.push(`_${name} = _${name}_o | cut(_${name}_i)`);
    cuts.push(`_${name}`);
  };

  if (s === "SDS+") {
    /* 2 opposite open rear drive grooves + 2 opposite closed locking-ball slots (90° apart) */
    const openR = Math.max(0.55, shankR * 0.24);
    const openOff = shankR * 0.94;
    const openStart = -1;
    const openEnd = shankLen * 0.62;
    const openLen = Math.max(2, openEnd - openStart);
    lines.push(`_sds_o1 = cyl(${f(openR)}, ${f(openLen)}, segs=18, z0=${f(openStart)}, at=(${f(openOff)},0,0))`);
    lines.push(`_sds_o2 = cyl(${f(openR)}, ${f(openLen)}, segs=18, z0=${f(openStart)}, at=(${f(-openOff)},0,0))`);
    lines.push(`_sds_oe1 = sphere(${f(openR)}, segs=16, at=(${f(openOff)},0,${f(openEnd)}))`);
    lines.push(`_sds_oe2 = sphere(${f(openR)}, segs=16, at=(${f(-openOff)},0,${f(openEnd)}))`);

    const lockR = Math.max(0.5, shankR * 0.22);
    const lockOff = shankR * 0.95;
    const lockZ0 = shankLen * 0.26;
    const lockZ1 = shankLen * 0.80;
    const lockLen = Math.max(2, lockZ1 - lockZ0);
    lines.push(`_sds_l1 = cyl(${f(lockR)}, ${f(lockLen)}, segs=18, z0=${f(lockZ0)}, at=(0,${f(lockOff)},0))`);
    lines.push(`_sds_l2 = cyl(${f(lockR)}, ${f(lockLen)}, segs=18, z0=${f(lockZ0)}, at=(0,${f(-lockOff)},0))`);
    lines.push(`_sds_la1 = sphere(${f(lockR)}, segs=16, at=(0,${f(lockOff)},${f(lockZ0)}))`);
    lines.push(`_sds_lb1 = sphere(${f(lockR)}, segs=16, at=(0,${f(lockOff)},${f(lockZ1)}))`);
    lines.push(`_sds_la2 = sphere(${f(lockR)}, segs=16, at=(0,${f(-lockOff)},${f(lockZ0)}))`);
    lines.push(`_sds_lb2 = sphere(${f(lockR)}, segs=16, at=(0,${f(-lockOff)},${f(lockZ1)}))`);

    cuts.push("_sds_o1", "_sds_o2", "_sds_oe1", "_sds_oe2", "_sds_l1", "_sds_l2", "_sds_la1", "_sds_lb1", "_sds_la2", "_sds_lb2");
  } else if (s === "WELDON") {
    /* Two machined Weldon clamping flats at 90° */
    const flatZ0 = Math.max(shankLen * 0.16, 1.5);
    const flatZ1 = Math.max(flatZ0 + 2, shankLen * 0.84);
    const flatLen = flatZ1 - flatZ0;
    const flatDepth = shankR * 0.22;
    const cutDepth = shankR * 1.2;
    const cutW = shankR * 2.4;
    const cz = (flatZ0 + flatZ1) / 2;
    const off = shankR - flatDepth + cutDepth / 2;
    lines.push(`_w_f1 = box(${f(cutDepth)}, ${f(cutW)}, ${f(flatLen)}, at=(${f(off)},0,${f(cz)}))`);
    lines.push(`_w_f2 = box(${f(cutW)}, ${f(cutDepth)}, ${f(flatLen)}, at=(0,${f(off)},${f(cz)}))`);
    cuts.push("_w_f1", "_w_f2");
  } else if (s === "STRAIGHT") {
    /* Plain round shank — no cuts */
  } else if (s === "REDUCED") {
    /* Thinner round rear end after a clean shoulder */
    const rEnd = Math.max(0.7, shankR * 0.72);
    const shoulderZ = Math.max(3, shankLen * 0.72);
    lines.push(`_red_o = cyl(${f(shankR + 1.5)}, ${f(shoulderZ + 1)}, segs=40, z0=-1)`);
    lines.push(`_red_i = cyl(${f(rEnd)}, ${f(shoulderZ + 3)}, segs=40, z0=-2)`);
    lines.push(`_red_cut = _red_o | cut(_red_i)`);
    cuts.push("_red_cut");
  } else if (s === "1/2 REDUCED") {
    /* Half-diameter round rear end after a clean shoulder */
    const rEnd = Math.max(0.6, shankR * 0.50);
    const shoulderZ = Math.max(3, shankLen * 0.72);
    lines.push(`_hred_o = cyl(${f(shankR + 1.5)}, ${f(shoulderZ + 1)}, segs=40, z0=-1)`);
    lines.push(`_hred_i = cyl(${f(rEnd)}, ${f(shoulderZ + 3)}, segs=40, z0=-2)`);
    lines.push(`_hred_cut = _hred_o | cut(_hred_i)`);
    cuts.push("_hred_cut");
  } else if (s === "TRI-FLATS") {
    /* 3 evenly spaced flat clamping faces at 120° */
    const flatZ0 = Math.max(shankLen * 0.14, 1.2);
    const flatZ1 = Math.max(flatZ0 + 2, shankLen * 0.86);
    const flatLen = flatZ1 - flatZ0;
    const flatDist = shankR * 0.76;
    const cutDepth = shankR * 1.2;
    const cutW = shankR * 2.4;
    const cz = (flatZ0 + flatZ1) / 2;
    const off = flatDist + cutDepth / 2;
    for (let i = 0; i < 3; i++) {
      const deg = i * 120;
      const rad = (deg * Math.PI) / 180;
      const cx = off * Math.cos(rad);
      const cy = off * Math.sin(rad);
      lines.push(`_tf_${i} = box(${f(cutDepth)}, ${f(cutW)}, ${f(flatLen)}) | rot(0,0,${f(deg)}) | move(${f(cx)},${f(cy)},${f(cz)})`);
      cuts.push(`_tf_${i}`);
    }
  } else if (s === "HEX DIN3126.C") {
    /* Hex shank with 2 small ball-retaining dimples on opposite flats */
    const hexEnd = shankLen * 0.86;
    const { hexR } = cutHexShank(hexEnd, "hc");
    const dimpR = Math.max(0.45, shankR * 0.24);
    const dimpZ = shankLen * 0.42;
    const dimpOff = hexR + dimpR * 0.48;
    lines.push(`_hc_d1 = sphere(${f(dimpR)}, segs=16, at=(0,${f(dimpOff)},${f(dimpZ)}))`);
    lines.push(`_hc_d2 = sphere(${f(dimpR)}, segs=16, at=(0,${f(-dimpOff)},${f(dimpZ)}))`);
    cuts.push("_hc_d1", "_hc_d2");
  } else if (s === "HEX DIN3126.E") {
    /* Hex shank with one annular retaining groove */
    const hexEnd = shankLen * 0.86;
    const { hexR } = cutHexShank(hexEnd, "he");
    const grooveW = Math.max(1.6, shankLen * 0.13);
    const grooveZ = shankLen * 0.36;
    cutAnnularGroove("he_grv", grooveZ, grooveW, hexR * 0.78);
  } else if (s === "DOUBLE R HEX") {
    /* Hex shank with two annular retaining grooves */
    const hexEnd = shankLen * 0.86;
    const { hexR } = cutHexShank(hexEnd, "drh");
    const grooveW = Math.max(1.4, shankLen * 0.11);
    cutAnnularGroove("drh_g1", shankLen * 0.28, grooveW, hexR * 0.78);
    cutAnnularGroove("drh_g2", shankLen * 0.60, grooveW, hexR * 0.78);
  } else if (s === "THREADED HEX") {
    /* Hex shank followed by a rear threaded stud */
    const hexEnd = shankLen * 0.86;
    const { hexR } = cutHexShank(hexEnd, "thx");
    const studMajorR = Math.max(0.65, hexR * 0.62);
    const studDepth = Math.max(0.18, Math.min(0.65, studMajorR * 0.20));
    const studMinorR = Math.max(0.4, studMajorR - studDepth);
    const studPitch = Math.max(0.55, Math.min(2.0, studDepth * 2.2));
    const studLen = Math.max(4, shankLen * 0.42);
    const turns = Math.max(3, Math.min(10, Math.floor((studLen * 0.82) / studPitch)));
    const ch = Math.min(studMinorR * 0.25, 0.7);
    lines.push(
      `_thx_core = revolve([(0,${f(-studLen)}), (${f(studMinorR - ch)},${f(-studLen)}), (${f(studMinorR)},${f(-studLen + ch)}), (${f(studMinorR)},0.4), (0,0.4)], segs=28)`
    );
    lines.push(
      `_thx_thd = thread(${f(studMinorR)}, ${f(studMajorR)}, ${f(studPitch)}, ${turns}, segs=20) | align_z0(${f(-studLen + ch * 0.5)})`
    );
    lines.push(`_thx_stud = _thx_core | add(_thx_thd)`);
    adds.push("_thx_stud");
  } else if (s === "MORSE TAPER") {
    /* Tapered rear shank with a flat driving tang at the end */
    const rTip = Math.max(0.65, shankR * 0.60);
    const taperEnd = Math.max(4, shankLen * 0.90);
    const slope = (shankR - rTip) / taperEnd;
    const rBot = Math.max(0.3, rTip - slope * 0.5);
    const rTop = shankR + slope * 0.5;
    lines.push(`_mt_o = cyl(${f(shankR + 1.5)}, ${f(taperEnd + 0.6)}, segs=40, z0=-0.3)`);
    lines.push(`_mt_i = cone(${f(rBot)}, ${f(rTop)}, ${f(taperEnd + 1.0)}, segs=40, z0=-0.5)`);
    lines.push(`_mt_taper = _mt_o | cut(_mt_i)`);
    const tangLen = Math.max(2.5, shankLen * 0.24);
    const tangHalfThick = Math.max(0.4, rTip * 0.36);
    const cutDepth = shankR * 1.6;
    const cutW = shankR * 2.6;
    const off = tangHalfThick + cutDepth / 2;
    const cz = tangLen / 2 - 0.5;
    lines.push(`_mt_t1 = box(${f(cutDepth)}, ${f(cutW)}, ${f(tangLen + 1.0)}, at=(${f(off)},0,${f(cz)}))`);
    lines.push(`_mt_t2 = box(${f(cutDepth)}, ${f(cutW)}, ${f(tangLen + 1.0)}, at=(${f(-off)},0,${f(cz)}))`);
    cuts.push("_mt_taper", "_mt_t1", "_mt_t2");
  }
}

export function translateDrillBit(values: any): { code?: string; error?: string } {
  const typeRaw = cleanStr(values?.type).toUpperCase();
  const matRaw = cleanStr(values?.material).toUpperCase();
  const shankRaw = cleanStr(values?.shank).toUpperCase();
  const d = parseNum(values?.diameter);
  const L = parseNum(values?.length);

  const validTypes = [
    "METAL",
    "CONCRETE",
    "COUNTER CENTER",
    "ANNULAR CUTTER",
    "MULTI-MATERIAL",
    "TILE",
    "WOOD",
    "AUGER",
    "SPADE",
    "FORSTNER",
    "MORTICE",
    "COUNTERSINK",
    "COUNTERBORE",
    "STEP",
    "HOLE SAW",
    "CORE",
    "STRAIGHT-FLUTED",
  ];
  const missing: string[] = [];
  if (!typeRaw || validTypes.indexOf(typeRaw) === -1) missing.push("Type");
  if (d === null || d <= 0) missing.push("Diameter");
  if (L === null || L <= 0) missing.push("Length");

  if (missing.length > 0) {
    return { error: "Choose " + missing.join(", ") + " to see 3D" };
  }

  const dia = d!;
  const realLen = L!;
  const len = Math.max(6 * dia, Math.min(20 * dia, realLen));
  const r = dia / 2;
  const bodyMat = drillBitMaterial(matRaw);
  const carbideMat = `mat("carbide", color=(0.20,0.23,0.27), metallic=0.92, roughness=0.28)`;
  const brazeMat = `mat("braze", color=(0.86,0.68,0.26), metallic=0.94, roughness=0.28)`;
  const isCarbideTipped = matRaw === "CARBIDE TIPPED";

  const lines: string[] = [`units("mm")`];
  lines.push(`def _db_ring(r, n=12) = [(r*cos(2*pi*i/n), r*sin(2*pi*i/n)) for i in range(n)]`);

  const addHelixFlutes = (
    prefix: string,
    fluteCount: number,
    z0: number,
    z1: number,
    pathR: number,
    cutterR: number,
    turns: number,
    steps: number,
    cuts: string[]
  ) => {
    const span = Math.max(2, z1 - z0);
    for (let j = 0; j < fluteCount; j++) {
      const phi = (2 * Math.PI * j) / fluteCount;
      const pts: string[] = [];
      for (let k = 0; k <= steps; k++) {
        const t = k / steps;
        const ang = phi + 2 * Math.PI * turns * t;
        const z = z0 + span * t;
        pts.push(`(${f(pathR * Math.cos(ang))},${f(pathR * Math.sin(ang))},${f(z)})`);
      }
      lines.push(`_${prefix}_${j} = sweep(_db_ring(${f(cutterR)}, 10), [${pts.join(", ")}])`);
      cuts.push(`_${prefix}_${j}`);
    }
  };

  if (typeRaw === "CONCRETE") {
    /* Concrete / masonry drill bit: shank + collar + spiral fluted shaft + braze ring + wider carbide tip */
    const bodyR = r * 0.90;
    const tipR = r * 1.07;
    const shankR = Math.max(bodyR * 0.92, r * 0.84);
    const shankLen = Math.max(6, Math.min(len * 0.36, Math.max(dia * 1.1, len * 0.24)));
    const collarLen = Math.max(1.8, Math.min(6.0, dia * 0.22, len * 0.08));
    const headBaseLen = Math.max(3.5, Math.min(len * 0.16, dia * 0.55, 12));
    const coneH = Math.max(2.0, Math.min(len * 0.12, dia * 0.30, 7.5));
    const zCol0 = shankLen;
    const zCol1 = zCol0 + collarLen;
    const zHead0 = Math.max(zCol1 + 4, len - headBaseLen - coneH);
    const zHead1 = zHead0 + headBaseLen;
    const ch = Math.min(shankR * 0.20, shankLen * 0.08, 1.5);

    const bodyCuts: string[] = [];
    const bodyAdds: string[] = [];
    lines.push(
      `_shank = revolve([(0,0), (${f(shankR - ch)},0), (${f(shankR)},${f(ch)}), (${f(shankR)},${f(zCol0 + 0.5)}), (0,${f(zCol0 + 0.5)})], segs=36)`
    );
    lines.push(`_collar = cyl(${f(r * 1.02)}, ${f(collarLen + 0.8)}, segs=36, z0=${f(zCol0 - 0.3)})`);
    lines.push(`_shaft = cyl(${f(bodyR)}, ${f(Math.max(2, zHead0 - zCol1 + 1.0))}, segs=36, z0=${f(zCol1 - 0.4)})`);
    buildDrillShankCuts(shankRaw, shankR, shankLen, lines, bodyCuts, bodyAdds);

    const fluteLen = Math.max(4, zHead0 - zCol1);
    const turns = Math.max(0.85, Math.min(4.2, fluteLen / Math.max(dia * 2.4, 10)));
    const steps = Math.max(18, Math.min(44, Math.round(turns * 14)));
    addHelixFlutes("cfl", 2, zCol1 + Math.min(1.5, fluteLen * 0.08), zHead0 + 0.5, bodyR * 1.02, Math.min(bodyR * 0.44, fluteLen * 0.35), turns, steps, bodyCuts);

    let bExpr = "_shank | add(_collar) | add(_shaft)";
    for (const c of bodyCuts) bExpr += ` | cut(${c})`;
    for (const a of bodyAdds) bExpr += ` | add(${a})`;
    lines.push(`body = ${bExpr} | rot(0,90,0) | ${bodyMat}`);
    lines.push(`braze = cyl(${f(tipR * 1.01)}, ${f(Math.max(0.8, Math.min(2.2, dia * 0.12)))}, segs=36, z0=${f(zHead0 - 0.4)}) | rot(0,90,0) | ${brazeMat}`);

    /* Wider tungsten carbide head with chisel cutting insert */
    const bladeThick = Math.max(0.9, tipR * 0.28);
    const bladeLen = headBaseLen * 0.92;
    lines.push(`_head_c = cyl(${f(tipR)}, ${f(bladeLen)}, segs=36, z0=${f(zHead0 + 0.3)})`);
    lines.push(`_head_p = cone(${f(tipR)}, ${f(Math.max(0.3, r * 0.08))}, ${f(coneH)}, segs=36, z0=${f(zHead0 + 0.3 + bladeLen - 0.2)})`);
    lines.push(
      `_blade = extrude2d([(${f(-tipR * 1.08)},${f(-bladeThick / 2)}), (${f(tipR * 1.08)},${f(-bladeThick / 2)}), (${f(tipR * 1.08)},${f(bladeThick / 2)}), (${f(-tipR * 1.08)},${f(bladeThick / 2)})], z0=${f(zHead0 + headBaseLen * 0.25)}, z1=${f(zHead1 + coneH * 0.38)})`
    );
    lines.push(`_blade_trim = cone(${f(tipR * 1.15)}, ${f(Math.max(0.25, r * 0.06))}, ${f(coneH + bladeLen * 0.78)}, segs=24, z0=${f(zHead0 + headBaseLen * 0.22)})`);
    lines.push(`_tip_blade = _blade | intersect(_blade_trim)`);
    lines.push(`carbide_tip = _head_c | add(_head_p) | add(_tip_blade) | rot(0,90,0) | ${carbideMat}`);
    return { code: lines.join("\n") };
  }

  if (typeRaw === "COUNTER CENTER") {
    /* Short stiff body + 60° countersink cone + small pilot spiral drill with pointed tip */
    const bodyR = r;
    const pilotR = Math.max(0.75, r * 0.34);
    const pilotTipH = Math.min(pilotR * 0.62, len * 0.10);
    const pilotLen = Math.max(3.5, Math.min(len * 0.28, dia * 1.15));
    const coneH = Math.max(2.5, Math.min(len * 0.28, Math.max(bodyR * 0.90, (bodyR - pilotR) * 1.35)));
    const shankLen = Math.max(len * 0.34, len - coneH - pilotLen - pilotTipH);
    const zCone0 = shankLen;
    const zPilot0 = zCone0 + coneH;
    const zPilot1 = zPilot0 + pilotLen;
    const zTip = zPilot1 + pilotTipH;
    const ch = Math.min(bodyR * 0.20, shankLen * 0.08, 1.4);

    const cuts: string[] = [];
    const adds: string[] = [];
    lines.push(
      `_cc_prof = revolve([(0,0), (${f(bodyR - ch)},0), (${f(bodyR)},${f(ch)}), (${f(bodyR)},${f(zCone0)}), (${f(pilotR)},${f(zPilot0)}), (${f(pilotR)},${f(zPilot1)}), (${f(Math.max(0.08, pilotR * 0.08))},${f(zTip)}), (0,${f(zTip)})], segs=40)`
    );
    buildDrillShankCuts(shankRaw, bodyR, shankLen, lines, cuts, adds);

    const fluteLen = Math.max(2.5, zPilot1 - (zCone0 + coneH * 0.20));
    const turns = Math.max(1.0, Math.min(2.6, fluteLen / Math.max(pilotR * 3.6, 5)));
    addHelixFlutes("ccfl", 2, zCone0 + coneH * 0.22, zPilot1 + pilotTipH * 0.3, pilotR * 1.12, Math.min(pilotR * 0.50, fluteLen * 0.35), turns, 24, cuts);

    let expr = "_cc_prof";
    for (const c of cuts) expr += ` | cut(${c})`;
    for (const a of adds) expr += ` | add(${a})`;
    lines.push(`drill_bit = ${expr} | rot(0,90,0) | ${bodyMat}`);
    return { code: lines.join("\n") };
  }

  if (typeRaw === "ANNULAR CUTTER") {
    /* Hollow core cutter: length = depth of cut; rear shank (Weldon default/optional) + shoulder + hollow fluted tube + end teeth */
    const cutterR = r;
    const rIn = Math.max(0.8, cutterR * 0.72);
    const shankR = Math.max(0.85, Math.min(cutterR * 0.80, cutterR - 0.35));
    const cutLen = len;
    const shoulderLen = Math.max(2.5, Math.min(6.0, cutterR * 0.35));
    const shankLen = Math.max(dia * 1.1, Math.min(36, Math.max(18, cutLen * 0.58)));
    const zSh0 = 0;
    const zSh1 = shankLen;
    const zCol1 = zSh1 + shoulderLen;
    const zRim = zCol1 + cutLen;
    const ch = Math.min(shankR * 0.22, shankLen * 0.08, 1.4);

    const cuts: string[] = [];
    const adds: string[] = [];
    lines.push(
      `_ac_shank = revolve([(0,${f(zSh0)}), (${f(shankR - ch)},${f(zSh0)}), (${f(shankR)},${f(zSh0 + ch)}), (${f(shankR)},${f(zSh1)}), (${f(cutterR)},${f(zCol1)}), (${f(cutterR)},${f(zRim)}), (0,${f(zRim)})], segs=44)`
    );
    /* Deep hollow bore from the cutting face */
    const boreDepth = cutLen * 0.90;
    lines.push(`_ac_bore = cyl(${f(rIn)}, ${f(boreDepth + 1.5)}, segs=40, z0=${f(zRim - boreDepth)})`);
    cuts.push("_ac_bore");

    buildDrillShankCuts(shankRaw, shankR, shankLen, lines, cuts, adds);

    /* External helical chip flutes along the cutter barrel */
    const turns = Math.max(0.45, Math.min(1.6, cutLen / Math.max(dia * 2.8, 22)));
    const steps = Math.max(16, Math.min(32, Math.round(turns * 20)));
    addHelixFlutes("acfl", 3, zCol1 + 1.0, zRim + 0.5, cutterR * 1.06, Math.max(0.7, (cutterR - rIn) * 0.72), turns, steps, cuts);

    /* Sawtooth cutting teeth notches carved into the front hollow rim */
    const toothCount = Math.max(6, Math.min(10, Math.round(dia / 3.5)));
    const toothDepth = Math.max(1.8, Math.min(5.0, cutLen * 0.14, cutterR * 0.30));
    const notchW = (2 * Math.PI * cutterR) / (toothCount * 2.2);
    for (let j = 0; j < toothCount; j++) {
      const angDeg = (360 * j) / toothCount;
      const rad = (angDeg * Math.PI) / 180;
      const midR = (cutterR + rIn) * 0.5;
      const nx = midR * Math.cos(rad);
      const ny = midR * Math.sin(rad);
      const thick = (cutterR - rIn) + 3.0;
      lines.push(
        `_t${j} = box(${f(thick)}, ${f(notchW)}, ${f(toothDepth * 1.8)}) | rot(24,0,0) | rot(0,0,${f(angDeg)}) | move(${f(nx)},${f(ny)},${f(zRim + toothDepth * 0.12)})`
      );
      cuts.push(`_t${j}`);
    }

    let expr = "_ac_shank";
    for (const c of cuts) expr += ` | cut(${c})`;
    for (const a of adds) expr += ` | add(${a})`;
    lines.push(`annular_cutter = ${expr} | rot(0,90,0) | ${bodyMat}`);
    return { code: lines.join("\n") };
  }

  if (typeRaw === "MULTI-MATERIAL") {
    /* Multi-material bit: round shank + spiral fluted body + braze ring + carbide chisel tip */
    const tipR = r * 1.03;
    const tipBaseLen = Math.max(2.2, Math.min(len * 0.10, dia * 0.34, 8.5));
    const tipConeH = Math.max(2.0, Math.min(len * 0.10, dia * 0.32, 7.5));
    const tipTotal = tipBaseLen + tipConeH;
    const shankLen = Math.min(len * 0.36, Math.max(len * 0.24, Math.min(dia * 1.15, len * 0.36)));
    const zFlute0 = shankLen;
    const zHead0 = Math.max(zFlute0 + 4, len - tipTotal);
    const zHead1 = zHead0 + tipBaseLen;
    const zTip = zHead1 + tipConeH;
    const ch = Math.min(r * 0.20, shankLen * 0.08, 1.2);

    const cuts: string[] = [];
    const adds: string[] = [];
    lines.push(
      `_mm_body = revolve([(0,0), (${f(r - ch)},0), (${f(r)},${f(ch)}), (${f(r)},${f(zHead0 + 0.4)}), (0,${f(zHead0 + 0.4)})], segs=40)`
    );
    buildDrillShankCuts(shankRaw, r, shankLen, lines, cuts, adds);

    const fluteLen = Math.max(4, zHead0 - zFlute0);
    const turns = Math.max(0.85, Math.min(4.6, fluteLen / Math.max(dia * 2.25, 8.5)));
    const steps = Math.max(18, Math.min(46, Math.round(turns * 14)));
    addHelixFlutes("mmfl", 2, zFlute0, zHead0 + 0.5, r * 1.03, Math.min(r * 0.44, fluteLen * 0.35), turns, steps, cuts);

    let bExpr = "_mm_body";
    for (const c of cuts) bExpr += ` | cut(${c})`;
    for (const a of adds) bExpr += ` | add(${a})`;
    lines.push(`body = ${bExpr} | rot(0,90,0) | ${bodyMat}`);
    lines.push(`braze = cyl(${f(tipR * 1.005)}, ${f(Math.max(0.7, Math.min(2.0, dia * 0.10)))}, segs=36, z0=${f(zHead0 - 0.3)}) | rot(0,90,0) | ${brazeMat}`);

    /* Ground carbide chisel blade insert extending to a crisp edge at the tip */
    const bladeThick = Math.max(0.65, r * 0.28);
    const bladeW = tipR * 1.04;
    lines.push(`_mm_hb = cyl(${f(r * 0.99)}, ${f(tipBaseLen * 0.92)}, segs=36, z0=${f(zHead0 + 0.25)})`);
    lines.push(`_mm_hc = cone(${f(r * 0.99)}, ${f(Math.max(0.18, r * 0.06))}, ${f(tipConeH * 0.96)}, segs=36, z0=${f(zHead0 + 0.25 + tipBaseLen * 0.90 - 0.15)})`);
    lines.push(
      `_mm_blade = extrude2d([(${f(-bladeW)},${f(-bladeThick / 2)}), (${f(bladeW)},${f(-bladeThick / 2)}), (${f(bladeW)},${f(bladeThick / 2)}), (${f(-bladeW)},${f(bladeThick / 2)})], z0=${f(zHead0 + 0.25)}, z1=${f(zTip)})`
    );
    lines.push(`_mm_trim = cone(${f(bladeW * 1.08)}, ${f(Math.max(0.14, r * 0.04))}, ${f(tipTotal * 1.04)}, segs=24, z0=${f(zHead0 + 0.2)})`);
    lines.push(`_mm_chisel = _mm_blade | intersect(_mm_trim)`);
    lines.push(`carbide_tip = _mm_hb | add(_mm_hc) | add(_mm_chisel) | rot(0,90,0) | ${carbideMat}`);
    return { code: lines.join("\n") };
  }

  if (typeRaw === "TILE") {
    /* Tile / glass drill bit: plain straight unfluted body + braze collar + wide spear-shaped carbide tip */
    const shankLen = Math.min(len * 0.36, Math.max(len * 0.24, Math.min(dia * 1.15, len * 0.36)));
    const spearLen = Math.max(dia * 0.95, Math.min(len * 0.28, dia * 1.65));
    const spearSeat = Math.max(0.8, Math.min(dia * 0.22, spearLen * 0.18));
    const spearHalfW = r * 1.24;
    const spearThick = Math.max(0.65, Math.min(r * 0.32, 3.2));
    const zHead0 = Math.max(shankLen + 4, len - spearLen);
    const zShoulder = zHead0 + (len - zHead0) * 0.28;
    const zTip = len;
    const ch = Math.min(r * 0.20, shankLen * 0.08, 1.2);

    const cuts: string[] = [];
    const adds: string[] = [];
    lines.push(
      `_tl_body = revolve([(0,0), (${f(r - ch)},0), (${f(r)},${f(ch)}), (${f(r)},${f(zHead0)}), (0,${f(zHead0)})], segs=40)`
    );
    /* Slot at front face where the carbide spear blade seats */
    lines.push(`_tl_slot = box(${f(r * 2.4)}, ${f(spearThick * 0.96)}, ${f(spearSeat + 0.8)}, at=(0,0,${f(zHead0 - spearSeat * 0.5 + 0.3)}))`);
    cuts.push("_tl_slot");
    buildDrillShankCuts(shankRaw, r, shankLen, lines, cuts, adds);

    let bExpr = "_tl_body";
    for (const c of cuts) bExpr += ` | cut(${c})`;
    for (const a of adds) bExpr += ` | add(${a})`;
    lines.push(`body = ${bExpr} | rot(0,90,0) | ${bodyMat}`);
    lines.push(`braze = cyl(${f(r * 1.02)}, ${f(Math.max(0.7, Math.min(2.0, dia * 0.10)))}, segs=36, z0=${f(zHead0 - 0.55)}) | rot(0,90,0) | ${brazeMat}`);

    /* Wide spear-shaped diamond carbide blade with slim central ridge */
    const zSeat = zHead0 - spearSeat;
    const baseHW = r * 0.78;
    lines.push(
      `_tl_spear_xy = extrude2d([(${f(-baseHW)},${f(zSeat)}), (${f(baseHW)},${f(zSeat)}), (${f(spearHalfW)},${f(zShoulder)}), (0,${f(zTip)}), (${f(-spearHalfW)},${f(zShoulder)})], z0=${f(-spearThick / 2)}, z1=${f(spearThick / 2)})`
    );
    lines.push(`_tl_spear_core = _tl_spear_xy | rot(90,0,0)`);
    /* Beveled diamond ridge gives spear face crisp light-catching facets */
    const ridgeThick = spearThick * 1.28;
    lines.push(
      `_tl_ridge_xy = extrude2d([(${f(-baseHW * 0.45)},${f(zSeat)}), (${f(baseHW * 0.45)},${f(zSeat)}), (${f(spearHalfW * 0.42)},${f(zShoulder)}), (0,${f(zTip)}), (${f(-spearHalfW * 0.42)},${f(zShoulder)})], z0=${f(-ridgeThick / 2)}, z1=${f(ridgeThick / 2)})`
    );
    lines.push(`_tl_ridge = _tl_ridge_xy | rot(90,0,0)`);
    lines.push(`carbide_tip = _tl_spear_core | add(_tl_ridge) | rot(0,90,0) | ${carbideMat}`);
    return { code: lines.join("\n") };
  }

  if (typeRaw === "WOOD") {
    /* Wood brad point drill bit: round shank + spiral flutes + flat face with sharp center point and 2 side spurs */
    const shankLen = Math.min(len * 0.36, Math.max(len * 0.24, Math.min(dia * 1.15, len * 0.36)));
    const pointLen = Math.max(1.8, Math.min(len * 0.14, dia * 0.52, 10));
    const spurH = Math.max(1.0, pointLen * 0.58);
    const zFlute0 = shankLen;
    const zFace = Math.max(zFlute0 + 4, len - pointLen);
    const zTip = len;
    const ch = Math.min(r * 0.20, shankLen * 0.08, 1.2);

    const cuts: string[] = [];
    const adds: string[] = [];
    lines.push(
      `_wd_body = revolve([(0,0), (${f(r - ch)},0), (${f(r)},${f(ch)}), (${f(r)},${f(zFace)}), (0,${f(zFace)})], segs=40)`
    );
    buildDrillShankCuts(shankRaw, r, shankLen, lines, cuts, adds);

    const fluteLen = Math.max(4, zFace - zFlute0);
    const turns = Math.max(0.85, Math.min(4.6, fluteLen / Math.max(dia * 2.25, 8.5)));
    const steps = Math.max(18, Math.min(46, Math.round(turns * 14)));
    addHelixFlutes("wdfl", 2, zFlute0, zFace + 0.15, r * 1.04, Math.min(r * 0.44, fluteLen * 0.35), turns, steps, cuts);

    /* Center brad point (small sharp cone sticking furthest forward) */
    const bradBaseR = Math.max(0.42, r * 0.22);
    lines.push(
      `_wd_brad = revolve([(0,${f(zFace - 0.4)}), (${f(bradBaseR * 1.15)},${f(zFace - 0.4)}), (${f(bradBaseR)},${f(zFace + pointLen * 0.22)}), (${f(Math.max(0.05, r * 0.03))},${f(zTip)}), (0,${f(zTip)})], segs=24)`
    );
    adds.push("_wd_brad");

    /* Two sharp outer side spurs flush with the cylindrical circumference */
    const spurThick = Math.max(0.42, r * 0.28);
    const spurInnerR = r * 0.72;
    const spurW = Math.max(0.55, r * 0.34);
    lines.push(`_wd_rim = cyl(${f(r * 1.005)}, ${f(spurH + 0.6)}, segs=40, z0=${f(zFace - 0.35)}) | cut(cyl(${f(spurInnerR)}, ${f(spurH + 1.0)}, segs=36, z0=${f(zFace - 0.55)}))`);
    lines.push(
      `_wd_sp_a = extrude2d([(${f(-spurW / 2)},${f(zFace - 0.35)}), (${f(spurW / 2)},${f(zFace - 0.35)}), (0,${f(zFace + spurH)})], z0=${f(-r * 1.1)}, z1=${f(r * 1.1)}) | rot(90,0,0)`
    );
    lines.push(
      `_wd_sp_b = extrude2d([(${f(-spurThick / 2)},${f(-r * 1.1)}), (${f(spurThick / 2)},${f(-r * 1.1)}), (${f(spurThick / 2)},${f(r * 1.1)}), (${f(-spurThick / 2)},${f(r * 1.1)})], z0=${f(zFace - 0.35)}, z1=${f(zFace + spurH + 0.2)})`
    );
    lines.push(`_wd_spurs = _wd_rim | intersect(_wd_sp_a) | intersect(_wd_sp_b)`);
    adds.push("_wd_spurs");

    let expr = "_wd_body";
    for (const c of cuts) expr += ` | cut(${c})`;
    for (const a of adds) expr += ` | add(${a})`;
    lines.push(`drill_bit = ${expr} | rot(0,90,0) | ${bodyMat}`);
    return { code: lines.join("\n") };
  }

  if (typeRaw === "AUGER") {
    /* Auger drill bit: shank + thin inner core + wide single spiral flight + tapered threaded screw tip */
    const coreR = Math.max(0.55, r * 0.34);
    const shankR = Math.max(coreR * 1.15, Math.min(r * 0.56, r - 0.25));
    const shankLen = Math.min(len * 0.24, Math.max(len * 0.14, Math.min(dia * 1.35, len * 0.24)));
    const screwLen = Math.max(3.8, Math.min(len * 0.16, dia * 0.90, 18));
    const zFlute0 = shankLen;
    const zHead0 = Math.max(zFlute0 + 6, len - screwLen);
    const fluteLen = Math.max(6, zHead0 - zFlute0);
    const ch = Math.min(shankR * 0.20, shankLen * 0.08, 1.2);

    const cuts: string[] = [];
    const adds: string[] = [];
    lines.push(
      `_au_shank = revolve([(0,0), (${f(shankR - ch)},0), (${f(shankR)},${f(ch)}), (${f(shankR)},${f(zFlute0)}), (${f(coreR)},${f(zFlute0 + Math.min(2.0, fluteLen * 0.06))}), (${f(coreR)},${f(zHead0)}), (0,${f(zHead0)})], segs=36)`
    );
    buildDrillShankCuts(shankRaw, shankR, shankLen, lines, cuts, adds);

    /* Wide spiral auger flight around the thin core: solid outer cylinder minus one wide deep helical channel */
    lines.push(`_au_outer = cyl(${f(r)}, ${f(fluteLen)}, segs=40, z0=${f(zFlute0)})`);
    const turns = Math.max(2.0, Math.min(6.0, fluteLen / Math.max(dia * 1.35, 9)));
    const steps = Math.max(28, Math.min(72, Math.round(turns * 16)));
    const pitch = fluteLen / turns;
    const cutR = Math.max(coreR * 0.95, Math.min(pitch * 0.36, (r - coreR) * 0.86));
    const pathR = coreR + cutR * 0.92;
    const pts: string[] = [];
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      const ang = 2 * Math.PI * turns * t;
      const z = zFlute0 + fluteLen * t;
      pts.push(`(${f(pathR * Math.cos(ang))},${f(pathR * Math.sin(ang))},${f(z)})`);
    }
    lines.push(`_au_ch = sweep(_db_ring(${f(cutR)}, 12), [${pts.join(", ")}])`);
    lines.push(`_au_flight = _au_outer | cut(_au_ch)`);
    adds.push("_au_flight");

    /* Threaded conical screw tip (lead screw) pulling the auger into wood */
    const sBaseR = Math.max(0.42, r * 0.30);
    const sTipR = Math.max(0.06, sBaseR * 0.14);
    const sPitch = Math.max(0.6, Math.min(screwLen / 4.2, sBaseR * 0.95));
    const sTurns = Math.max(3, Math.min(7, Math.floor((screwLen * 0.92) / sPitch)));
    lines.push(`_au_scone = cone(${f(sBaseR)}, ${f(sTipR)}, ${f(screwLen)}, segs=24, z0=${f(zHead0 - 0.3)})`);
    lines.push(
      `_au_sthd_raw = thread(${f(Math.max(0.18, sBaseR * 0.56))}, ${f(sBaseR * 1.18)}, ${f(sPitch)}, ${sTurns}, segs=20) | align_z0(${f(zHead0 - 0.1)})`
    );
    lines.push(`_au_smask = cone(${f(sBaseR * 1.18)}, ${f(sTipR * 1.2)}, ${f(screwLen)}, segs=24, z0=${f(zHead0 - 0.2)})`);
    lines.push(`_au_screw = _au_scone | add(_au_sthd_raw | intersect(_au_smask))`);
    adds.push("_au_screw");

    let expr = "_au_shank";
    for (const c of cuts) expr += ` | cut(${c})`;
    for (const a of adds) expr += ` | add(${a})`;
    lines.push(`drill_bit = ${expr} | rot(0,90,0) | ${bodyMat}`);
    return { code: lines.join("\n") };
  }

  if (typeRaw === "SPADE") {
    /* Spade / paddle drill bit: hex end + thin shaft + flat blade with centre spike and 2 side spurs */
    const shaftR = Math.max(1.2, Math.min(r * 0.28, 4.2));
    const hexLen = Math.min(len * 0.22, Math.max(len * 0.14, Math.min(dia * 1.1, 24)));
    const bladeLen = Math.max(dia * 1.15, Math.min(len * 0.30, dia * 1.85));
    const zBlade0 = Math.max(hexLen + 4, len - bladeLen);
    const bladeThick = Math.max(0.85, Math.min(r * 0.22, 3.2));
    const spikeLen = Math.max(2.2, Math.min(bladeLen * 0.34, dia * 0.60));
    const spurH = Math.max(1.0, spikeLen * 0.42);
    const zShoulder = zBlade0 + (len - spikeLen - zBlade0) * 0.34;
    const zFace = len - spikeLen;
    const zTip = len;
    const hexAF = Math.max(shaftR * 1.95, Math.min(r * 0.62, 7.6));
    const hexR = hexAF / Math.sqrt(3) * 2 / 2; // circumradius = AF / sqrt(3)

    const cuts: string[] = [];
    const adds: string[] = [];
    if (!shankRaw) {
      /* Default authentic hex power-bit end with retention groove */
      const hPts: string[] = [];
      for (let k = 0; k < 6; k++) {
        const ang = (Math.PI / 3) * k;
        hPts.push(`(${f(hexR * Math.cos(ang))},${f(hexR * Math.sin(ang))})`);
      }
      lines.push(`_sp_hex = extrude2d([${hPts.join(", ")}], z0=0, z1=${f(hexLen + 0.6)})`);
      const grZ = Math.max(2.2, hexLen * 0.38);
      const grW = Math.max(1.2, Math.min(3.0, hexLen * 0.18));
      lines.push(`_sp_hgr_o = cyl(${f(hexR + 1.4)}, ${f(grW)}, segs=36, z0=${f(grZ)})`);
      lines.push(`_sp_hgr_i = cyl(${f(hexAF * 0.41)}, ${f(grW + 0.8)}, segs=36, z0=${f(grZ - 0.4)})`);
      lines.push(`_sp_hgr = _sp_hgr_o | cut(_sp_hgr_i)`);
      lines.push(`_sp_shaft = cyl(${f(shaftR)}, ${f(Math.max(2, zBlade0 - hexLen + 2.5))}, segs=32, z0=${f(hexLen - 0.4)})`);
      lines.push(`_sp_base = _sp_hex | add(_sp_shaft)`);
      cuts.push("_sp_hgr");
    } else {
      const ch = Math.min(shaftR * 0.20, hexLen * 0.08, 1.0);
      lines.push(
        `_sp_base = revolve([(0,0), (${f(shaftR - ch)},0), (${f(shaftR)},${f(ch)}), (${f(shaftR)},${f(zBlade0 + 2.0)}), (0,${f(zBlade0 + 2.0)})], segs=32)`
      );
      buildDrillShankCuts(shankRaw, shaftR, hexLen, lines, cuts, adds);
    }

    /* Flat spade blade with flared shoulders, 2 outer cutting spurs, and long sharp centre spike */
    const spX = r * 0.96;
    const spIn = r * 0.72;
    const spBaseW = r * 0.24;
    const spikeHW = Math.max(0.55, r * 0.18);
    const bladePts = [
      `(${f(-shaftR * 0.95)},${f(zBlade0)})`,
      `(${f(shaftR * 0.95)},${f(zBlade0)})`,
      `(${f(r)},${f(zShoulder)})`,
      `(${f(r)},${f(zFace)})`,
      `(${f(spX)},${f(zFace + spurH)})`,
      `(${f(spIn)},${f(zFace)})`,
      `(${f(spikeHW)},${f(zFace)})`,
      `(0,${f(zTip)})`,
      `(${f(-spikeHW)},${f(zFace)})`,
      `(${f(-spIn)},${f(zFace)})`,
      `(${f(-spX)},${f(zFace + spurH)})`,
      `(${f(-r)},${f(zFace)})`,
      `(${f(-r)},${f(zShoulder)})`,
    ];
    lines.push(
      `_sp_blade = extrude2d([${bladePts.join(", ")}], z0=${f(-bladeThick / 2)}, z1=${f(bladeThick / 2)}) | rot(90,0,0)`
    );
    /* Subtle raised central spine bridging the shaft into the blade */
    const ribPts = [
      `(${f(-shaftR * 0.65)},${f(zBlade0 - 0.5)})`,
      `(${f(shaftR * 0.65)},${f(zBlade0 - 0.5)})`,
      `(${f(shaftR * 0.55)},${f(zFace - 0.6)})`,
      `(0,${f(zTip - 0.3)})`,
      `(${f(-shaftR * 0.55)},${f(zFace - 0.6)})`,
    ];
    lines.push(
      `_sp_rib = extrude2d([${ribPts.join(", ")}], z0=${f(-bladeThick * 0.85)}, z1=${f(bladeThick * 0.85)}) | rot(90,0,0)`
    );
    adds.push("_sp_blade", "_sp_rib");

    /* Prevent unused warning on unused variable */
    void spBaseW;

    let expr = "_sp_base";
    for (const c of cuts) expr += ` | cut(${c})`;
    for (const a of adds) expr += ` | add(${a})`;
    lines.push(`drill_bit = ${expr} | rot(0,90,0) | ${bodyMat}`);
    return { code: lines.join("\n") };
  }

  if (typeRaw === "FORSTNER") {
    /* Forstner drill bit: plain shaft + wide round hollow rim + flat bottom + sharp centre point */
    const shaftR = Math.max(1.4, Math.min(r * 0.36, 6.2));
    const headLen = Math.max(dia * 0.42, Math.min(len * 0.30, dia * 0.72, 22));
    const ptH = Math.max(2.4, Math.min(headLen * 0.42, dia * 0.28, 9.0));
    const zHead0 = Math.max(8, len - headLen - ptH * 0.55);
    const zHead1 = zHead0 + headLen;
    const zTip = len;
    const shankLen = Math.min(zHead0 * 0.55, Math.max(8, zHead0 * 0.42));
    const rIn = r * 0.84;
    const cupDepth = headLen * 0.44;
    const zBottom = zHead1 - cupDepth;
    const ch = Math.min(shaftR * 0.20, shankLen * 0.08, 1.0);
    const shoulderH = Math.max(1.6, Math.min(5.0, (r - shaftR) * 0.45));

    const cuts: string[] = [];
    const adds: string[] = [];
    lines.push(
      `_fs_body = revolve([(0,0), (${f(shaftR - ch)},0), (${f(shaftR)},${f(ch)}), (${f(shaftR)},${f(zHead0 - shoulderH)}), (${f(r)},${f(zHead0)}), (${f(r)},${f(zHead1)}), (0,${f(zHead1)})], segs=44)`
    );
    buildDrillShankCuts(shankRaw, shaftR, shankLen, lines, cuts, adds);

    /* Hollow cylindrical recess leaving a crisp round outer rim and flat bottom */
    lines.push(`_fs_cup = cyl(${f(rIn)}, ${f(cupDepth + 1.0)}, segs=40, z0=${f(zBottom)})`);
    cuts.push("_fs_cup");

    /* Two opposite radial flat-bottom cutting lips resting cleanly inside the round rim */
    const lipThick = Math.max(0.55, r * 0.14);
    const lipH = Math.max(0.9, cupDepth * 0.52);
    lines.push(
      `_fs_lip1 = box(${f(rIn * 1.94)}, ${f(lipThick)}, ${f(lipH)}, at=(0,0,${f(zBottom + lipH * 0.5 - 0.1)}))`
    );
    adds.push("_fs_lip1");

    /* Sharp centre point in the middle of the flat bottom */
    const ptBaseR = Math.max(0.45, r * 0.17);
    lines.push(
      `_fs_pt = revolve([(0,${f(zBottom - 0.4)}), (${f(ptBaseR)},${f(zBottom - 0.4)}), (${f(ptBaseR)},${f(zBottom + cupDepth * 0.42)}), (${f(Math.max(0.06, r * 0.03))},${f(zTip)}), (0,${f(zTip)})], segs=24)`
    );
    adds.push("_fs_pt");

    let expr = "_fs_body";
    for (const c of cuts) expr += ` | cut(${c})`;
    for (const a of adds) expr += ` | add(${a})`;
    lines.push(`drill_bit = ${expr} | rot(0,90,0) | ${bodyMat}`);
    return { code: lines.join("\n") };
  }

  if (typeRaw === "MORTICE") {
    /* Mortice bit: round shaft + square hollow chisel with side window slots & sharp corner teeth + inner spiral auger */
    const sqW = dia;
    const wall = Math.max(0.85, r * 0.22);
    const inW = Math.max(1.2, sqW - 2 * wall);
    const shankR = Math.max(1.6, Math.min(r * 0.48, 7.5));
    const tipPeek = Math.max(1.5, Math.min(len * 0.08, dia * 0.30, 8.0));
    const chiselLen = Math.max(8, Math.min(len * 0.56, Math.max(dia * 2.4, len * 0.46)));
    const zChisel0 = Math.max(8, len - chiselLen - tipPeek);
    const zChisel1 = zChisel0 + chiselLen;
    const zTip = len;
    const shankLen = Math.max(6, zChisel0);
    const ch = Math.min(shankR * 0.20, shankLen * 0.08, 1.0);

    const cuts: string[] = [];
    const adds: string[] = [];
    /* Round rear shaft + short shoulder into the square chisel */
    lines.push(
      `_mo_shank = revolve([(0,0), (${f(shankR - ch)},0), (${f(shankR)},${f(ch)}), (${f(shankR)},${f(zChisel0 - 1.5)}), (${f(r * 0.92)},${f(zChisel0 + 1.2)}), (0,${f(zChisel0 + 1.2)})], segs=36)`
    );
    buildDrillShankCuts(shankRaw, shankR, shankLen * 0.72, lines, cuts, adds);

    /* Square hollow chisel body with chip-clearance side slots and scalloped sharp corner teeth */
    lines.push(`_mo_outer = box(${f(sqW)}, ${f(sqW)}, ${f(chiselLen)}, at=(0,0,${f(zChisel0 + chiselLen / 2)}))`);
    lines.push(`_mo_bore = box(${f(inW)}, ${f(inW)}, ${f(chiselLen + 2.0)}, at=(0,0,${f(zChisel0 + chiselLen / 2 + 1.0)}))`);
    const slotLen = Math.max(3.5, chiselLen * 0.48);
    const slotW = Math.max(0.9, inW * 0.56);
    const slotZ = zChisel0 + chiselLen * 0.42;
    lines.push(`_mo_slot = box(${f(sqW + 2.0)}, ${f(slotW)}, ${f(slotLen)}, at=(0,0,${f(slotZ)}))`);
    /* Scalloped cuts on each flat face at the front edge leave 4 sharp corner teeth standing proud */
    const toothDrop = Math.max(1.2, Math.min(chiselLen * 0.14, r * 0.44));
    const scallopR = Math.max(1.0, inW * 0.62);
    const scZ = zChisel1 + scallopR * 0.62 - toothDrop;
    lines.push(`_mo_sc1 = cyl(${f(scallopR)}, ${f(sqW + 2.0)}, segs=24) | rot(0,90,0) | move(${f(-(sqW + 2.0) / 2)},0,${f(scZ)})`);
    lines.push(`_mo_sc2 = cyl(${f(scallopR)}, ${f(sqW + 2.0)}, segs=24) | rot(90,0,0) | move(0,${f((sqW + 2.0) / 2)},${f(scZ)})`);
    lines.push(`_mo_chisel = _mo_outer | cut(_mo_bore) | cut(_mo_slot) | cut(_mo_sc1) | cut(_mo_sc2)`);
    adds.push("_mo_chisel");

    /* Spiral auger bit running up the inside of the square hollow chisel and peeking past the teeth */
    const augR = Math.max(0.65, inW * 0.44);
    const augCoreR = Math.max(0.32, augR * 0.38);
    const augZ0 = zChisel0 + 1.0;
    const augHeadZ = zChisel1 - Math.max(0.8, tipPeek * 0.35);
    const augFluteLen = Math.max(4, augHeadZ - augZ0);
    lines.push(`_mo_aug_cyl = cyl(${f(augR)}, ${f(augFluteLen)}, segs=28, z0=${f(augZ0)})`);
    const augTurns = Math.max(2.0, Math.min(5.0, augFluteLen / Math.max(augR * 2.8, 6)));
    const augSteps = Math.max(20, Math.min(56, Math.round(augTurns * 14)));
    const augCutR = Math.min((augR - augCoreR) * 0.90, augFluteLen / (augTurns * 2.8));
    const augPathR = augCoreR + augCutR * 0.90;
    const aPts: string[] = [];
    for (let k = 0; k <= augSteps; k++) {
      const t = k / augSteps;
      const ang = 2 * Math.PI * augTurns * t;
      const z = augZ0 + augFluteLen * t;
      aPts.push(`(${f(augPathR * Math.cos(ang))},${f(augPathR * Math.sin(ang))},${f(z)})`);
    }
    lines.push(`_mo_aug_fl = sweep(_db_ring(${f(augCutR)}, 10), [${aPts.join(", ")}])`);
    lines.push(`_mo_aug_tip = cone(${f(augR * 0.92)}, ${f(Math.max(0.06, augR * 0.08))}, ${f(zTip - augHeadZ + 0.3)}, segs=24, z0=${f(augHeadZ - 0.3)})`);
    lines.push(`_mo_auger = (_mo_aug_cyl | cut(_mo_aug_fl)) | add(_mo_aug_tip)`);
    adds.push("_mo_auger");

    let expr = "_mo_shank";
    for (const c of cuts) expr += ` | cut(${c})`;
    for (const a of adds) expr += ` | add(${a})`;
    lines.push(`drill_bit = ${expr} | rot(0,90,0) | ${bodyMat}`);
    return { code: lines.join("\n") };
  }

  if (typeRaw === "COUNTERSINK") {
    /* Countersink bit: straight round shank + wide 90° multi-flute cone head */
    const shankR = Math.max(1.4, Math.min(r * 0.38, 6.2));
    const coneH = Math.max(dia * 0.50, Math.min(len * 0.34, Math.max(r * 1.15, (r - shankR) * 1.35)));
    const rimH = Math.max(0.8, Math.min(3.5, coneH * 0.16));
    const zCone0 = Math.max(8, len - coneH - rimH);
    const zCone1 = zCone0 + coneH;
    const zTip = len;
    const shankLen = Math.max(6, zCone0);
    const ch = Math.min(shankR * 0.20, shankLen * 0.08, 1.0);

    const cuts: string[] = [];
    const adds: string[] = [];
    lines.push(
      `_cs_body = revolve([(0,0), (${f(shankR - ch)},0), (${f(shankR)},${f(ch)}), (${f(shankR)},${f(zCone0)}), (${f(r)},${f(zCone1)}), (${f(r)},${f(zTip)}), (${f(Math.max(0.3, shankR * 0.25))},${f(zTip)}), (0,${f(zTip)})], segs=44)`
    );
    buildDrillShankCuts(shankRaw, shankR, shankLen * 0.72, lines, cuts, adds);

    /* 5 crisp radial cutting flutes carved into the wide cone head */
    const fluteCount = 5;
    const slopeDeg = (Math.atan2(r - shankR, coneH) * 180) / Math.PI;
    const flLen = Math.sqrt(coneH * coneH + (r - shankR) * (r - shankR)) + rimH + 2.0;
    const flW = Math.max(0.7, (2 * Math.PI * r) / (fluteCount * 3.4));
    const flDepth = Math.max(0.6, (r - shankR) * 0.36);
    const midR = (r + shankR) * 0.55;
    const midZ = zCone0 + coneH * 0.56;
    for (let j = 0; j < fluteCount; j++) {
      const angDeg = (360 * j) / fluteCount;
      const rad = (angDeg * Math.PI) / 180;
      const mx = midR * Math.cos(rad);
      const my = midR * Math.sin(rad);
      lines.push(
        `_cs_fl${j} = box(${f(flDepth * 2.0)}, ${f(flW)}, ${f(flLen)}) | rot(0,${f(slopeDeg)},0) | rot(0,0,${f(angDeg)}) | move(${f(mx)},${f(my)},${f(midZ)})`
      );
      cuts.push(`_cs_fl${j}`);
    }

    let expr = "_cs_body";
    for (const c of cuts) expr += ` | cut(${c})`;
    for (const a of adds) expr += ` | add(${a})`;
    lines.push(`drill_bit = ${expr} | rot(0,90,0) | ${bodyMat}`);
    return { code: lines.join("\n") };
  }

  if (typeRaw === "COUNTERBORE") {
    /* Counterbore bit: straight round shank + flat-faced cylinder cutter head + small pilot pin in front */
    const shankR = Math.max(1.4, Math.min(r * 0.50, 8.2));
    const pilotR = Math.max(0.65, r * 0.30);
    const pilotLen = Math.max(2.6, Math.min(len * 0.24, dia * 0.65, 16));
    const headLen = Math.max(dia * 0.52, Math.min(len * 0.36, dia * 0.96, 26));
    const zFace = len - pilotLen;
    const zHead0 = Math.max(8, zFace - headLen);
    const shankLen = Math.max(6, zHead0);
    const ch = Math.min(shankR * 0.20, shankLen * 0.08, 1.0);
    const pch = Math.min(pilotR * 0.25, pilotLen * 0.20, 0.8);

    const cuts: string[] = [];
    const adds: string[] = [];
    lines.push(
      `_cb_body = revolve([(0,0), (${f(shankR - ch)},0), (${f(shankR)},${f(ch)}), (${f(shankR)},${f(zHead0)}), (${f(r)},${f(zHead0)}), (${f(r)},${f(zFace)}), (${f(pilotR)},${f(zFace)}), (${f(pilotR)},${f(len - pch)}), (${f(pilotR - pch)},${f(len)}), (0,${f(len)})], segs=44)`
    );
    buildDrillShankCuts(shankRaw, shankR, shankLen * 0.72, lines, cuts, adds);

    /* 4 straight side cutting flutes along the cylindrical counterbore head */
    const flCount = 4;
    const flW = Math.max(0.9, (2 * Math.PI * r) / (flCount * 3.1));
    const flDepth = Math.max(0.7, (r - pilotR) * 0.52);
    for (let j = 0; j < flCount; j++) {
      const angDeg = (360 * j) / flCount;
      const rad = (angDeg * Math.PI) / 180;
      const mx = r * Math.cos(rad);
      const my = r * Math.sin(rad);
      lines.push(
        `_cb_fl${j} = box(${f(flDepth * 2.0)}, ${f(flW)}, ${f(headLen + 0.6)}) | rot(0,0,${f(angDeg)}) | move(${f(mx)},${f(my)},${f(zHead0 + headLen / 2 + 0.3)})`
      );
      cuts.push(`_cb_fl${j}`);
    }

    let expr = "_cb_body";
    for (const c of cuts) expr += ` | cut(${c})`;
    for (const a of adds) expr += ` | add(${a})`;
    lines.push(`drill_bit = ${expr} | rot(0,90,0) | ${bodyMat}`);
    return { code: lines.join("\n") };
  }

  if (typeRaw === "STEP") {
    /* Step drill bit: straight shank + 6-step tapered cone with 2 straight cutting flutes */
    const shankR = Math.max(1.4, Math.min(r * 0.42, 6.2));
    const minR = Math.max(0.75, r * 0.24);
    const tipH = Math.max(1.0, Math.min(len * 0.10, minR * 1.4, 4.0));
    const coneLen = Math.max(dia * 1.15, Math.min(len * 0.62, dia * 2.4));
    const zCone1 = Math.max(10, len - tipH);
    const zCone0 = Math.max(6, zCone1 - coneLen);
    const shankLen = zCone0;
    const ch = Math.min(shankR * 0.20, shankLen * 0.08, 1.0);
    const numSteps = 6;
    const stepLen = (zCone1 - zCone0) / numSteps;
    const bevel = Math.min(stepLen * 0.22, Math.max(0.35, ((r - minR) / numSteps) * 0.65));

    const prof: string[] = [
      `(0,0)`,
      `(${f(shankR - ch)},0)`,
      `(${f(shankR)},${f(ch)})`,
      `(${f(shankR)},${f(zCone0)})`,
    ];
    for (let s = 0; s < numSteps; s++) {
      const sr = r - ((r - minR) * s) / (numSteps - 1);
      const zs0 = zCone0 + s * stepLen;
      const zs1 = zs0 + stepLen;
      if (s === 0) {
        prof.push(`(${f(sr)},${f(zs0)})`);
      } else {
        prof.push(`(${f(sr)},${f(zs0 + bevel)})`);
      }
      if (s < numSteps - 1) {
        prof.push(`(${f(sr)},${f(zs1)})`);
      } else {
        prof.push(`(${f(sr)},${f(zCone1)})`);
      }
    }
    prof.push(`(${f(Math.max(0.08, minR * 0.10))},${f(len)})`, `(0,${f(len)})`);

    const cuts: string[] = [];
    const adds: string[] = [];
    lines.push(`_st_body = revolve([${prof.join(", ")}], segs=44)`);
    buildDrillShankCuts(shankRaw, shankR, shankLen * 0.78, lines, cuts, adds);

    /* Two opposite straight chip flutes running down the stepped cone */
    const flDz = zCone1 - zCone0;
    const flDr = r - minR;
    const slopeDeg = (Math.atan2(flDr, flDz) * 180) / Math.PI;
    const flLen = Math.sqrt(flDz * flDz + flDr * flDr) + tipH + 1.2;
    const flW = Math.max(0.65, r * 0.34);
    const flDepth = Math.max(0.55, (r - minR) * 0.36);
    const midR = (r + minR) * 0.50;
    const midZ = zCone0 + flDz * 0.50;
    for (let j = 0; j < 2; j++) {
      const angDeg = 45 + j * 180;
      const rad = (angDeg * Math.PI) / 180;
      const mx = midR * Math.cos(rad);
      const my = midR * Math.sin(rad);
      lines.push(
        `_st_fl${j} = box(${f(flDepth * 2.0)}, ${f(flW)}, ${f(flLen)}) | rot(0,${f(-slopeDeg)},0) | rot(0,0,${f(angDeg)}) | move(${f(mx)},${f(my)},${f(midZ)})`
      );
      cuts.push(`_st_fl${j}`);
    }

    let expr = "_st_body";
    for (const c of cuts) expr += ` | cut(${c})`;
    for (const a of adds) expr += ` | add(${a})`;
    lines.push(`drill_bit = ${expr} | rot(0,90,0) | ${bodyMat}`);
    return { code: lines.join("\n") };
  }

  if (typeRaw === "HOLE SAW") {
    /* Hole saw: hollow cup with saw teeth on rim + centre pilot drill + arbor at the back */
    const wall = Math.max(0.32, r * 0.16);
    const rIn = Math.max(0.55, r - wall);
    const pilotR = Math.max(0.42, Math.min(r * 0.22, 3.8));
    const arborShaftR = Math.max(1.2, Math.min(r * 0.30, 5.2));
    const arborFlangeR = Math.max(arborShaftR * 1.45, Math.min(r * 0.56, rIn * 0.86));
    const arborShaftLen = Math.max(6, Math.min(len * 0.24, dia * 1.05));
    const flangeH = Math.max(1.6, Math.min(len * 0.08, dia * 0.22, 6.0));
    const pilotPeek = Math.max(2.6, Math.min(len * 0.20, dia * 0.52, 16));
    const zCup0 = arborShaftLen + flangeH;
    const zRim = Math.max(zCup0 + 5, len - pilotPeek);
    const cupLen = Math.max(4, zRim - zCup0);
    const backThick = Math.max(1.2, Math.min(cupLen * 0.18, 5.0));
    const zTip = len;
    const ch = Math.min(arborShaftR * 0.20, arborShaftLen * 0.10, 1.0);

    const arborMat = `mat("arbor", color=(0.56,0.60,0.66), metallic=0.88, roughness=0.34)`;
    const pilotMat = `mat("pilot", color=(0.24,0.28,0.34), metallic=0.90, roughness=0.28)`;

    /* Arbor at the back: shaft + flange collar + 2 drive pins */
    const aCuts: string[] = [];
    const aAdds: string[] = [];
    lines.push(
      `_hs_arbor_base = revolve([(0,0), (${f(arborShaftR - ch)},0), (${f(arborShaftR)},${f(ch)}), (${f(arborShaftR)},${f(arborShaftLen)}), (${f(arborFlangeR)},${f(arborShaftLen)}), (${f(arborFlangeR)},${f(zCup0 + 0.5)}), (0,${f(zCup0 + 0.5)})], segs=32)`
    );
    buildDrillShankCuts(shankRaw, arborShaftR, arborShaftLen * 0.82, lines, aCuts, aAdds);
    if (arborFlangeR * 0.72 > pilotR * 1.4) {
      const pinR = Math.max(0.4, Math.min(1.8, arborFlangeR * 0.16));
      const pinX = arborFlangeR * 0.68;
      lines.push(`_hs_pin0 = cyl(${f(pinR)}, ${f(backThick + 0.8)}, segs=12, z0=${f(zCup0 - 0.3)}) | move(${f(pinX)},0,0)`);
      lines.push(`_hs_pin1 = cyl(${f(pinR)}, ${f(backThick + 0.8)}, segs=12, z0=${f(zCup0 - 0.3)}) | move(${f(-pinX)},0,0)`);
      aAdds.push("_hs_pin0", "_hs_pin1");
    }
    let aExpr = "_hs_arbor_base";
    for (const c of aCuts) aExpr += ` | cut(${c})`;
    for (const a of aAdds) aExpr += ` | add(${a})`;
    lines.push(`arbor = ${aExpr} | rot(0,90,0) | ${arborMat}`);

    /* Hollow cup with closed back plate, chip slots, and saw teeth on the front rim */
    lines.push(`_hs_outer = cyl(${f(r)}, ${f(cupLen)}, segs=44, z0=${f(zCup0)})`);
    lines.push(`_hs_bore = cyl(${f(rIn)}, ${f(cupLen - backThick + 1.0)}, segs=40, z0=${f(zCup0 + backThick)})`);
    const slotW = Math.max(0.9, Math.min(cupLen * 0.24, r * 0.36));
    const slotH = Math.max(1.2, Math.min(cupLen * 0.28, r * 0.42));
    const slotZ = zCup0 + backThick + (cupLen - backThick) * 0.44;
    lines.push(`_hs_slot = box(${f(r * 2.4)}, ${f(slotW)}, ${f(slotH)}) | rot(26,0,0) | rot(0,0,90) | move(0,0,${f(slotZ)})`);

    const toothCount = Math.max(8, Math.min(12, Math.round(dia / 2.6)));
    const toothDepth = Math.max(0.9, Math.min(cupLen * 0.16, r * 0.24, 4.2));
    const notchW = (2 * Math.PI * r) / (toothCount * 2.1);
    const cupCuts: string[] = ["_hs_bore", "_hs_slot"];
    for (let j = 0; j < toothCount; j++) {
      const angDeg = (360 * j) / toothCount;
      const rad = (angDeg * Math.PI) / 180;
      const midR = (r + rIn) * 0.5;
      const nx = midR * Math.cos(rad);
      const ny = midR * Math.sin(rad);
      lines.push(
        `_hs_t${j} = box(${f(wall + 2.0)}, ${f(notchW)}, ${f(toothDepth * 1.9)}) | rot(22,0,0) | rot(0,0,${f(angDeg)}) | move(${f(nx)},${f(ny)},${f(zRim + toothDepth * 0.16)})`
      );
      cupCuts.push(`_hs_t${j}`);
    }
    let cExpr = "_hs_outer";
    for (const c of cupCuts) cExpr += ` | cut(${c})`;
    lines.push(`body = ${cExpr} | rot(0,90,0) | ${bodyMat}`);

    /* Centre pilot drill projecting forward past the saw teeth */
    const pTipH = Math.max(0.8, Math.min(pilotPeek * 0.35, pilotR * 1.4));
    const pBodyEnd = Math.max(zCup0 + backThick + 2, zTip - pTipH);
    const pCuts: string[] = [];
    lines.push(
      `_hs_pilot = revolve([(0,${f(zCup0 + 0.2)}), (${f(pilotR)},${f(zCup0 + 0.2)}), (${f(pilotR)},${f(pBodyEnd)}), (${f(Math.max(0.06, pilotR * 0.10))},${f(zTip)}), (0,${f(zTip)})], segs=24)`
    );
    const pFluteLen = Math.max(3, pBodyEnd - (zCup0 + backThick));
    const pTurns = Math.max(1.0, Math.min(3.0, pFluteLen / Math.max(pilotR * 4.5, 4)));
    addHelixFlutes("hsfl", 2, zCup0 + backThick, pBodyEnd + pTipH * 0.25, pilotR * 1.06, Math.max(0.22, pilotR * 0.42), pTurns, 16, pCuts);
    let pExpr = "_hs_pilot";
    for (const c of pCuts) pExpr += ` | cut(${c})`;
    lines.push(`pilot_drill = ${pExpr} | rot(0,90,0) | ${pilotMat}`);
    return { code: lines.join("\n") };
  }

  if (typeRaw === "CORE") {
    /* Core drill bit: straight shank + smooth toothless hollow cup + diamond grit dot band at rim */
    const wall = Math.max(0.32, r * 0.15);
    const rIn = Math.max(0.55, r - wall);
    const shankR = Math.max(1.4, Math.min(r * 0.36, 5.8));
    const shankLen = Math.max(6, Math.min(len * 0.32, Math.max(dia * 0.95, len * 0.22)));
    const shoulderH = Math.max(1.8, Math.min(8.0, (r - shankR) * 0.55));
    const zCup0 = shankLen + shoulderH;
    const zRim = len;
    const cupLen = Math.max(6, zRim - zCup0);
    const backThick = Math.max(1.2, Math.min(cupLen * 0.16, 4.8));
    const bandLen = Math.max(1.6, Math.min(cupLen * 0.22, dia * 0.28, 7.5));
    const zBand0 = zRim - bandLen;
    const ch = Math.min(shankR * 0.20, shankLen * 0.08, 1.0);

    const gritMat = `mat("diamond", color=(0.50,0.54,0.58), metallic=0.58, roughness=0.72)`;

    const cuts: string[] = [];
    const adds: string[] = [];
    lines.push(
      `_cr_body = revolve([(0,0), (${f(shankR - ch)},0), (${f(shankR)},${f(ch)}), (${f(shankR)},${f(shankLen)}), (${f(r)},${f(zCup0)}), (${f(r)},${f(zRim)}), (0,${f(zRim)})], segs=44)`
    );
    lines.push(`_cr_bore = cyl(${f(rIn)}, ${f(cupLen - backThick + 1.0)}, segs=40, z0=${f(zCup0 + backThick)})`);
    cuts.push("_cr_bore");
    buildDrillShankCuts(shankRaw, shankR, shankLen * 0.80, lines, cuts, adds);

    let bExpr = "_cr_body";
    for (const c of cuts) bExpr += ` | cut(${c})`;
    for (const a of adds) bExpr += ` | add(${a})`;
    lines.push(`body = ${bExpr} | rot(0,90,0) | ${bodyMat}`);

    /* Smooth toothless frosted diamond-grit rim band + staggered diamond grit dots */
    const bandWallOut = r + Math.max(0.18, r * 0.032);
    lines.push(`_cr_band_o = cyl(${f(bandWallOut)}, ${f(bandLen)}, segs=44, z0=${f(zBand0)})`);
    lines.push(`_cr_band_i = cyl(${f(rIn + 0.05)}, ${f(bandLen + 0.8)}, segs=40, z0=${f(zBand0 - 0.4)})`);
    const dotSize = Math.max(0.32, Math.min(1.15, bandLen * 0.26, (2 * Math.PI * r) / 36));
    const dotCount = 12;
    const dotNames: string[] = [];
    for (let ringIdx = 0; ringIdx < 2; ringIdx++) {
      const zDot = zBand0 + bandLen * (ringIdx === 0 ? 0.34 : 0.70);
      const angOffset = ringIdx === 0 ? 0 : 180 / dotCount;
      for (let j = 0; j < dotCount; j++) {
        const angDeg = angOffset + (360 * j) / dotCount;
        const rad = (angDeg * Math.PI) / 180;
        const dx = bandWallOut * Math.cos(rad);
        const dy = bandWallOut * Math.sin(rad);
        const nm = `_cr_d${ringIdx}_${j}`;
        lines.push(
          `${nm} = box(${f(dotSize)}, ${f(dotSize)}, ${f(dotSize)}) | rot(45,0,0) | rot(0,0,${f(angDeg)}) | move(${f(dx)},${f(dy)},${f(zDot)})`
        );
        dotNames.push(nm);
      }
    }
    let gExpr = "_cr_band_o | cut(_cr_band_i)";
    for (const dn of dotNames) gExpr += ` | add(${dn})`;
    lines.push(`diamond_band = ${gExpr} | rot(0,90,0) | ${gritMat}`);
    return { code: lines.join("\n") };
  }

  if (typeRaw === "STRAIGHT-FLUTED") {
    /* Straight-fluted drill bit: same body/shank/tip proportions as METAL, but straight flutes with no twist */
    const shankLen = Math.min(len * 0.38, Math.max(len * 0.24, Math.min(dia * 1.15, len * 0.38)));
    const tipH = Math.max(1.0, Math.min(len * 0.20, dia * 0.32));
    const fluteStart = shankLen;
    const fluteEnd = Math.max(fluteStart + 4, len - tipH);
    const fluteLen = Math.max(4, fluteEnd - fluteStart);
    const ch = Math.min(r * 0.20, shankLen * 0.08, 1.2);

    const cuts: string[] = [];
    const adds: string[] = [];
    lines.push(
      `_sf_body = revolve([(0,0), (${f(r - ch)},0), (${f(r)},${f(ch)}), (${f(r)},${f(fluteEnd)}), (${f(Math.max(0.12, r * 0.06))},${f(len)}), (0,${f(len)})], segs=40)`
    );
    buildDrillShankCuts(shankRaw, r, shankLen, lines, cuts, adds);

    const fluteCutR = Math.min(r * 0.44, fluteLen * 0.35);
    const fluteSpan = fluteLen + tipH * 0.45;
    const sfAng = (45 * Math.PI) / 180;
    const sfOx = r * 1.04 * Math.cos(sfAng);
    const sfOy = r * 1.04 * Math.sin(sfAng);
    lines.push(`_sf_fl0 = cyl(${f(fluteCutR)}, ${f(fluteSpan)}, segs=16, z0=${f(fluteStart)}) | move(${f(sfOx)},${f(sfOy)},0)`);
    lines.push(`_sf_fl1 = cyl(${f(fluteCutR)}, ${f(fluteSpan)}, segs=16, z0=${f(fluteStart)}) | move(${f(-sfOx)},${f(-sfOy)},0)`);
    cuts.push("_sf_fl0", "_sf_fl1");

    let expr = "_sf_body";
    for (const c of cuts) expr += ` | cut(${c})`;
    for (const a of adds) expr += ` | add(${a})`;
    if (isCarbideTipped) {
      lines.push(`_tip_mask = cyl(${f(r * 1.2)}, ${f(tipH + 1.5)}, segs=32, z0=${f(fluteEnd)})`);
      lines.push(`drill_body = (${expr}) | cut(_tip_mask) | rot(0,90,0) | ${bodyMat}`);
      lines.push(`drill_tip = (${expr}) | intersect(_tip_mask) | rot(0,90,0) | ${carbideMat}`);
    } else {
      lines.push(`drill_bit = ${expr} | rot(0,90,0) | ${bodyMat}`);
    }
    return { code: lines.join("\n") };
  }

  /* METAL twist drill: shank + 2 true helical spiral flutes + 118° pointed tip */
  const shankLen = Math.min(len * 0.38, Math.max(len * 0.24, Math.min(dia * 1.15, len * 0.38)));
  const tipH = Math.max(1.0, Math.min(len * 0.20, dia * 0.32));
  const fluteStart = shankLen;
  const fluteEnd = Math.max(fluteStart + 4, len - tipH);
  const fluteLen = Math.max(4, fluteEnd - fluteStart);
  const ch = Math.min(r * 0.20, shankLen * 0.08, 1.2);

  const cuts: string[] = [];
  const adds: string[] = [];
  lines.push(
    `_m_body = revolve([(0,0), (${f(r - ch)},0), (${f(r)},${f(ch)}), (${f(r)},${f(fluteEnd)}), (${f(Math.max(0.12, r * 0.06))},${f(len)}), (0,${f(len)})], segs=40)`
  );
  buildDrillShankCuts(shankRaw, r, shankLen, lines, cuts, adds);

  const turns = Math.max(0.85, Math.min(4.8, fluteLen / Math.max(dia * 2.2, 8)));
  const steps = Math.max(18, Math.min(48, Math.round(turns * 14)));
  const fluteCutR = Math.min(r * 0.44, fluteLen * 0.35);
  addHelixFlutes("mfl", 2, fluteStart, fluteEnd + tipH * 0.45, r * 1.04, fluteCutR, turns, steps, cuts);

  let expr = "_m_body";
  for (const c of cuts) expr += ` | cut(${c})`;
  for (const a of adds) expr += ` | add(${a})`;
  if (isCarbideTipped) {
    lines.push(`_tip_mask = cyl(${f(r * 1.2)}, ${f(tipH + 1.5)}, segs=32, z0=${f(fluteEnd)})`);
    lines.push(`drill_body = (${expr}) | cut(_tip_mask) | rot(0,90,0) | ${bodyMat}`);
    lines.push(`drill_tip = (${expr}) | intersect(_tip_mask) | rot(0,90,0) | ${carbideMat}`);
  } else {
    lines.push(`drill_bit = ${expr} | rot(0,90,0) | ${bodyMat}`);
  }
  return { code: lines.join("\n") };
}

/* ---------- Hose 3D ---------- */

const HOSE_INCH_OD_MM: Record<string, number> = {
  "1/4": 13.4,
  "3/8": 17.4,
  "1/2": 20.6,
  "5/8": 23.8,
  "3/4": 27.7,
  "1": 35.6,
  "1.1/4": 45.0,
  "1-1/4": 45.0,
  "1.1/2": 52.0,
  "1-1/2": 52.0,
  "2": 66.0
};

function parseHoseOdMm(sizeStr: any): number | null {
  const raw = cleanStr(sizeStr).replace(/"/g, "").trim();
  if (!raw) return null;
  if (HOSE_INCH_OD_MM[raw]) return HOSE_INCH_OD_MM[raw];
  const norm = raw.replace(/-/g, " ");
  const val = parseInchNumeric(norm);
  if (isNaN(val) || val <= 0) return null;
  return Math.max(10, val * 25.4 + 7);
}

function buildHoseFitting(
  tag: string,
  shapeCode: string,
  genderCode: string,
  odMm: number,
  ferruleZ0: number,
  mountPos: [number, number, number],
  mountRot: [number, number, number],
  lines: string[]
): void {
  const rOut = odMm / 2;
  const rFer = rOut * 1.15;
  const rBore = Math.max(1.5, rOut * 0.46);
  const ferLen = Math.max(odMm * 0.72, 13);
  const xform = `rot(${f(mountRot[0])},${f(mountRot[1])},${f(mountRot[2])}) | move(${f(mountPos[0])},${f(mountPos[1])},${f(mountPos[2])})`;
  const steelMat = `mat("ferrule", color=(0.76,0.80,0.84), metallic=0.92, roughness=0.25)`;
  const brassMat = `mat("brass", color=(0.85,0.67,0.26), metallic=0.92, roughness=0.26)`;

  /* Crimped steel ferrule with two shallow crimp grooves */
  const g1z = ferruleZ0 + ferLen * 0.34;
  const g2z = ferruleZ0 + ferLen * 0.66;
  const gW = Math.max(0.8, ferLen * 0.09);
  const gR = rFer * 0.94;
  lines.push(
    `_${tag}_fer_sol = revolve([(0,${f(ferruleZ0)}), (${f(rFer - 0.6)},${f(ferruleZ0)}), (${f(rFer)},${f(ferruleZ0 + 0.8)}), (${f(rFer)},${f(g1z - gW)}), (${f(gR)},${f(g1z)}), (${f(rFer)},${f(g1z + gW)}), (${f(rFer)},${f(g2z - gW)}), (${f(gR)},${f(g2z)}), (${f(rFer)},${f(g2z + gW)}), (${f(rFer)},${f(ferruleZ0 + ferLen - 0.8)}), (${f(rFer - 0.6)},${f(ferruleZ0 + ferLen)}), (0,${f(ferruleZ0 + ferLen)})], segs=36)`
  );
  lines.push(`_${tag}_fer_bore = cyl(${f(rBore)}, ${f(ferLen + 3)}, segs=32, z0=${f(ferruleZ0 - 1.5)})`);
  lines.push(`ferrule_${tag} = _${tag}_fer_sol | cut(_${tag}_fer_bore) | ${xform} | ${steelMat}`);

  const tipStart = ferruleZ0 + ferLen;
  const neckR = Math.max(rBore + 1.2, rOut * 0.72);
  const fAdds: string[] = [];
  const fCuts: string[] = [];
  let fitOrigin = "";

  let connPos: [number, number, number] = [0, 0, tipStart];
  let connRot: [number, number, number] = [0, 0, 0];

  if (shapeCode === "E") {
    /* 90° elbow curving downward in world -Z */
    const bendSign = mountRot[1] < 0 ? -1 : 1;
    const elbR = Math.max(rOut * 1.15, 14);
    const arcPts: string[] = [];
    const arcSteps = 12;
    for (let k = 0; k <= arcSteps; k++) {
      const th = (Math.PI * 0.5 * k) / arcSteps;
      const lx = bendSign * (elbR - elbR * Math.cos(th));
      const lz = tipStart + elbR * Math.sin(th);
      arcPts.push(`(${f(lx)},0,${f(lz)})`);
    }
    const endLx = bendSign * elbR;
    const endLz = tipStart + elbR;
    lines.push(`_${tag}_elb_arc = [${arcPts.join(", ")}]`);
    lines.push(`_${tag}_elb_o = sweep(_hose_ring(${f(neckR)}, 24), _${tag}_elb_arc)`);
    lines.push(`_${tag}_elb_i = sweep(_hose_ring(${f(rBore)}, 20), [(0,0,${f(tipStart - 1.5)}), ${arcPts.join(", ")}, (${f(endLx + bendSign * 1.5)},0,${f(endLz)})])`);
    fitOrigin = `_${tag}_elb_o`;
    fCuts.push(`_${tag}_elb_i`);
    connPos = [endLx, 0, endLz];
    connRot = [0, bendSign * 90, 0];
  } else {
    const neckLen = Math.max(odMm * 0.36, 7);
    lines.push(`_${tag}_neck = cyl(${f(neckR)}, ${f(neckLen + 1.5)}, segs=32, z0=${f(tipStart - 1.0)})`);
    lines.push(`_${tag}_neck_b = cyl(${f(rBore)}, ${f(neckLen + 4)}, segs=28, z0=${f(tipStart - 2)})`);
    fitOrigin = `_${tag}_neck`;
    fCuts.push(`_${tag}_neck_b`);
    connPos = [0, 0, tipStart + neckLen];
    connRot = [0, 0, 0];
  }

  const cXform = `rot(${f(connRot[0])},${f(connRot[1])},${f(connRot[2])}) | move(${f(connPos[0])},${f(connPos[1])},${f(connPos[2])})`;

  if (genderCode === "M") {
    /* Male: chamfered hex shoulder + real external helical thread + chamfered nose */
    const sHex = Math.max(odMm * 1.18, neckR * 2 + 5);
    const Rhex = sHex / Math.sqrt(3);
    const hexH = Math.max(odMm * 0.36, 6.5);
    const ch = Math.max(0.6, hexH * 0.16);
    const thdLen = Math.max(odMm * 0.62, 10.5);
    const pitch = Math.max(1.1, Math.min(2.3, odMm * 0.08));
    const turns = Math.max(4, Math.min(9, Math.floor(thdLen / pitch)));
    const actualT = turns * pitch;
    const tDepth = Math.max(0.5, Math.min(1.25, pitch * 0.44, neckR * 0.22));
    const rCore = Math.max(rBore + 0.8, neckR * 0.92 - tDepth);
    const rMaj = rCore + tDepth;
    const totalL = hexH + actualT + 1.4;

    lines.push(`_${tag}_hrnd = revolve([(0,-0.8), (${f(sHex * 0.48)},-0.8), (${f(Rhex + 0.1)},${f(ch)}), (${f(Rhex + 0.1)},${f(hexH - ch)}), (${f(sHex * 0.48)},${f(hexH)}), (0,${f(hexH)})], segs=40)`);
    lines.push(`_${tag}_hex = cyl(${f(Rhex)}, ${f(hexH + 0.8)}, segs=6, z0=-0.8) | intersect(_${tag}_hrnd) | ${cXform}`);
    lines.push(`_${tag}_thd = thread(${f(rCore)}, ${f(rMaj)}, ${f(pitch)}, ${turns}, segs=22) | align_z0(${f(hexH - 0.1)}) | ${cXform}`);
    lines.push(`_${tag}_nose = cone(${f(rCore)}, ${f(Math.max(rBore + 0.4, rCore * 0.86))}, 1.5, segs=28, z0=${f(hexH + actualT - 0.2)}) | ${cXform}`);
    lines.push(`_${tag}_mbore = cyl(${f(rBore)}, ${f(totalL + 3)}, segs=28, z0=-1.5) | ${cXform}`);
    fAdds.push(`_${tag}_hex`, `_${tag}_thd`, `_${tag}_nose`);
    fCuts.push(`_${tag}_mbore`);
  } else {
    /* Female: chamfered hex swivel nut with recessed internal helical thread */
    const sHex = Math.max(odMm * 1.32, neckR * 2 + 7);
    const Rhex = sHex / Math.sqrt(3);
    const nutH = Math.max(odMm * 0.72, 13);
    const ch = Math.max(0.7, Math.min(2.0, nutH * 0.15));
    const rCav = Math.max(rBore + 1.1, neckR * 0.90);
    const tDepth = Math.max(0.45, Math.min(1.15, (sHex * 0.46 - rCav) * 0.42));
    const pitch = Math.max(1.1, Math.min(2.2, tDepth * 1.55));
    const turns = Math.max(3, Math.min(7, Math.floor((nutH * 0.65) / pitch)));
    const actualT = turns * pitch;

    lines.push(`_${tag}_nrnd = revolve([(0,-0.8), (${f(sHex * 0.48)},-0.8), (${f(Rhex + 0.1)},${f(ch)}), (${f(Rhex + 0.1)},${f(nutH - ch)}), (${f(sHex * 0.48)},${f(nutH)}), (0,${f(nutH)})], segs=40)`);
    lines.push(`_${tag}_nut = cyl(${f(Rhex)}, ${f(nutH + 0.8)}, segs=6, z0=-0.8) | intersect(_${tag}_nrnd) | ${cXform}`);
    lines.push(`_${tag}_nb1 = cyl(${f(rBore)}, ${f(nutH + 3)}, segs=28, z0=-1.5) | ${cXform}`);
    lines.push(`_${tag}_nb2 = cyl(${f(rCav)}, ${f(nutH * 0.76 + 1)}, segs=28, z0=${f(nutH * 0.24)}) | ${cXform}`);
    lines.push(`_${tag}_ithd = thread(${f(Math.max(0.5, rCav - 0.12))}, ${f(rCav + tDepth)}, ${f(pitch)}, ${turns}, segs=20) | align_z0(${f(nutH - actualT - 0.5)}) | ${cXform}`);
    fAdds.push(`_${tag}_nut`);
    fCuts.push(`_${tag}_nb1`, `_${tag}_nb2`, `_${tag}_ithd`);
  }

  let expr = fitOrigin;
  for (const a of fAdds) expr += ` | add(${a})`;
  for (const c of fCuts) expr += ` | cut(${c})`;
  lines.push(`fitting_${tag} = ${expr} | ${xform} | ${brassMat}`);
}

export function translateHose(values: any): { code?: string; error?: string } {
  const con = cleanStr(values?.construction).toUpperCase();
  const e1Size = cleanStr(values?.end1Size);
  const e1Shape = cleanStr(values?.end1Shape).toUpperCase();
  const e1Gender = cleanStr(values?.end1Gender).toUpperCase();

  const e2Size = cleanStr(values?.end2Size);
  const e2Shape = cleanStr(values?.end2Shape).toUpperCase();
  const e2Gender = cleanStr(values?.end2Gender).toUpperCase();

  const missing: string[] = [];
  if (con !== "WW" && con !== "SB" && con !== "SS") missing.push("Construction");
  const od1 = parseHoseOdMm(e1Size);
  if (od1 === null) missing.push("End 1 size");
  if (e1Shape !== "S" && e1Shape !== "E") missing.push("End 1 shape");
  if (e1Gender !== "M" && e1Gender !== "F") missing.push("End 1 gender");

  const hasAnyEnd2 = Boolean(e2Size || e2Shape || e2Gender);
  const od2 = hasAnyEnd2 ? parseHoseOdMm(e2Size) : null;
  if (hasAnyEnd2) {
    if (od2 === null) missing.push("End 2 size");
    if (e2Shape !== "S" && e2Shape !== "E") missing.push("End 2 shape");
    if (e2Gender !== "M" && e2Gender !== "F") missing.push("End 2 gender");
  }

  if (missing.length > 0) {
    return { error: "Choose " + missing.join(", ") + " to see 3D" };
  }

  const hasEnd2 = hasAnyEnd2 && od2 !== null;
  const hoseOd = od1!;
  const rOut = hoseOd / 2;
  const rReinf = rOut * 0.85;
  const rLiner = rOut * 0.70;
  const rBore = Math.max(1.5, rOut * 0.50);

  /* Smooth bent arch path in X-Z plane (rising upward in +Z, horizontal tangents at both ends) */
  const halfSpan = Math.max(rOut * 5.0, 56);
  const archH = Math.max(rOut * 2.0, 22);
  const N = 28;
  const pathPt = (u: number): [number, number, number] => {
    const x = -halfSpan + 2 * halfSpan * u;
    const z = archH * 0.5 * (1 - Math.cos(2 * Math.PI * u));
    return [x, 0, z];
  };
  const pathTangent = (u: number): [number, number, number] => {
    const dx = 2 * halfSpan;
    const dz = archH * Math.PI * Math.sin(2 * Math.PI * u);
    const l = Math.hypot(dx, dz) || 1;
    return [dx / l, 0, dz / l];
  };

  /* Outer jacket ends a bit early on the right so the inner layers are ALWAYS visible! */
  const cutStep = Math.max(rOut * 0.55, 6.0);
  const outerEndU = hasEnd2 ? 0.86 : 0.84;
  const reinfEndU = hasEnd2 ? 0.93 : 0.92;
  const makePts = (u0: number, u1: number, steps: number) => {
    const arr: string[] = [];
    for (let k = 0; k <= steps; k++) {
      const p = pathPt(u0 + (u1 - u0) * (k / steps));
      arr.push(`(${f(p[0])},${f(p[1])},${f(p[2])})`);
    }
    return arr.join(", ");
  };

  const lines: string[] = [`units("mm")`];
  lines.push(`def _hose_ring(r, n=28) = [(r*cos(2*pi*i/n), r*sin(2*pi*i/n)) for i in range(n)]`);

  /* Colors per construction */
  const outerMat = con === "SS"
    ? `mat("ss_jacket", color=(0.86,0.89,0.92), metallic=0.96, roughness=0.20)`
    : con === "SB"
      ? `mat("sb_jacket", color=(0.56,0.60,0.66), metallic=0.88, roughness=0.38)`
      : `mat("ww_rubber", color=(0.13,0.14,0.16), metallic=0.05, roughness=0.80)`;
  const reinfMat = con === "SS"
    ? `mat("ss_inner", color=(0.74,0.78,0.83), metallic=0.94, roughness=0.28)`
    : con === "SB"
      ? `mat("sb_wire", color=(0.78,0.82,0.86), metallic=0.94, roughness=0.26)`
      : `mat("ww_wire", color=(0.66,0.70,0.75), metallic=0.92, roughness=0.30)`;
  const linerMat = `mat("liner", color=(0.08,0.09,0.11), metallic=0.06, roughness=0.72)`;

  /* 1. Outer jacket (cut back before right end to expose reinforcement layer) */
  lines.push(`_outer_path = [${makePts(0, outerEndU, 24)}]`);
  lines.push(`_outer_o = sweep(_hose_ring(${f(rOut)}, 28), _outer_path)`);
  lines.push(`_bore_full = sweep(_hose_ring(${f(rBore)}, 24), [${makePts(-0.04, 1.04, N)}])`);
  lines.push(`_reinf_cut_in = sweep(_hose_ring(${f(rReinf + 0.08)}, 24), [${makePts(-0.02, 1.02, N)}])`);

  /* Distinct raised surface texture per construction (real 3D ribs/rings along the arch) */
  const texAdds: string[] = [];
  if (con === "SS") {
    /* Tight annular bellows/corrugation rings along the entire outer stainless jacket */
    const ringCount = 26;
    const ribR = rOut * 1.07;
    const ribW = Math.max(1.2, (halfSpan * 2 * outerEndU) / (ringCount * 2.1));
    for (let i = 1; i < ringCount; i++) {
      const u = (i / ringCount) * outerEndU;
      const p = pathPt(u);
      const t = pathTangent(u);
      const pitchDeg = Math.atan2(t[2], t[0]) * (180 / Math.PI);
      lines.push(`_ss_r${i} = cyl(${f(ribR)}, ${f(ribW)}, segs=28, z0=${f(-ribW / 2)}) | rot(0,${f(90 - pitchDeg)},0) | move(${f(p[0])},${f(p[1])},${f(p[2])})`);
      texAdds.push(`_ss_r${i}`);
    }
  } else if (con === "SB") {
    /* Diamond criss-cross steel braid ridges wrapping around the bend */
    const braidPts1: string[] = [];
    const braidPts2: string[] = [];
    const steps = 42;
    const turns = 4.5;
    for (let k = 0; k <= steps; k++) {
      const u = outerEndU * (k / steps);
      const p = pathPt(u);
      const t = pathTangent(u);
      const nx = -t[2], nz = t[0];
      const ang = 2 * Math.PI * turns * (k / steps);
      const br = rOut * 1.005;
      braidPts1.push(`(${f(p[0] + nx * br * Math.cos(ang))},${f(br * Math.sin(ang))},${f(p[2] + nz * br * Math.cos(ang))})`);
      braidPts2.push(`(${f(p[0] + nx * br * Math.cos(-ang))},${f(br * Math.sin(-ang))},${f(p[2] + nz * br * Math.cos(-ang))})`);
    }
    const strandR = Math.max(0.55, rOut * 0.085);
    lines.push(`_sb_b1 = sweep(_hose_ring(${f(strandR)}, 8), [${braidPts1.join(", ")}])`);
    lines.push(`_sb_b2 = sweep(_hose_ring(${f(strandR)}, 8), [${braidPts2.join(", ")}])`);
    texAdds.push("_sb_b1", "_sb_b2");
  } else {
    /* WW: rubber jacket with bold spiral wire-wound external ridge band */
    const wwPts: string[] = [];
    const steps = 40;
    const turns = 5.5;
    for (let k = 0; k <= steps; k++) {
      const u = outerEndU * (k / steps);
      const p = pathPt(u);
      const t = pathTangent(u);
      const nx = -t[2], nz = t[0];
      const ang = 2 * Math.PI * turns * (k / steps);
      const wr = rOut * 1.015;
      wwPts.push(`(${f(p[0] + nx * wr * Math.cos(ang))},${f(wr * Math.sin(ang))},${f(p[2] + nz * wr * Math.cos(ang))})`);
    }
    const ridgeR = Math.max(0.55, rOut * 0.08);
    lines.push(`_ww_rib = sweep(_hose_ring(${f(ridgeR)}, 8), [${wwPts.join(", ")}])`);
    texAdds.push("_ww_rib");
  }

  let outerExpr = "_outer_o";
  for (const t of texAdds) outerExpr += ` | add(${t})`;
  outerExpr += ` | cut(_reinf_cut_in)`;
  lines.push(`hose_outer = ${outerExpr} | ${outerMat}`);

  /* 2. Exposed middle reinforcement layer (extends past outer jacket!) */
  lines.push(`_reinf_o = sweep(_hose_ring(${f(rReinf)}, 24), [${makePts(0, reinfEndU, 26)}])`);
  lines.push(`_liner_cut_in = sweep(_hose_ring(${f(rLiner + 0.08)}, 22), [${makePts(-0.02, 1.02, N)}])`);
  lines.push(`hose_reinf = _reinf_o | cut(_liner_cut_in) | ${reinfMat}`);

  /* 3. Inner rubber/PTFE liner tube (extends all the way to the right end!) */
  lines.push(`_liner_o = sweep(_hose_ring(${f(rLiner)}, 24), [${makePts(0, 1.0, N)}])`);
  if (!hasEnd2) {
    const pEnd = pathPt(1.0);
    lines.push(`_liner_tip = cyl(${f(rLiner)}, ${f(cutStep + 1.5)}, segs=24, z0=-1) | rot(0,90,0) | move(${f(pEnd[0])},${f(pEnd[1])},${f(pEnd[2])})`);
    lines.push(`_liner_tip_b = cyl(${f(rBore)}, ${f(cutStep + 3.5)}, segs=24, z0=-2) | rot(0,90,0) | move(${f(pEnd[0])},${f(pEnd[1])},${f(pEnd[2])})`);
    lines.push(`hose_liner = _liner_o | add(_liner_tip) | cut(_bore_full) | cut(_liner_tip_b) | ${linerMat}`);
  } else {
    lines.push(`hose_liner = _liner_o | cut(_bore_full) | ${linerMat}`);
  }

  /* End 1 fitting at (-halfSpan, 0, 0) pointing -X */
  buildHoseFitting("e1", e1Shape, e1Gender, hoseOd, 0, [-halfSpan + 1, 0, 0], [0, -90, 0], lines);

  /* End 2 fitting ONLY if the user chose End 2! Never invent a second end. */
  if (hasEnd2) {
    buildHoseFitting("e2", e2Shape, e2Gender, od2!, 0, [halfSpan - 1, 0, 0], [0, 90, 0], lines);
  }

  return { code: lines.join("\n") };
}

/* ---------- Cable 3D ---------- */

const CABLE_SHEATH_RGB: Record<string, string> = {
  BLACK: "(0.16,0.18,0.22)",
  BLUE: "(0.15,0.39,0.88)",
  RED: "(0.84,0.15,0.15)",
  ORANGE: "(0.92,0.36,0.06)",
  GREY: "(0.44,0.49,0.56)",
  "GREEN/YELLOW": "(0.10,0.62,0.28)"
};

const CABLE_CORE_INS_RGB: string[] = [
  "(0.86,0.16,0.16)", // red
  "(0.15,0.40,0.88)", // blue
  "(0.92,0.74,0.12)", // yellow
  "(0.12,0.62,0.28)", // green
  "(0.15,0.16,0.19)", // black
  "(0.48,0.28,0.14)", // brown
  "(0.52,0.56,0.62)", // grey
  "(0.92,0.42,0.10)", // orange
  "(0.56,0.24,0.76)", // violet
  "(0.92,0.93,0.95)", // white
  "(0.12,0.70,0.76)", // aqua
  "(0.90,0.38,0.58)"  // pink
];

const CABLE_FO_BUFFER_RGB: string[] = [
  "(0.14,0.48,0.92)", // blue
  "(0.96,0.46,0.10)", // orange
  "(0.14,0.68,0.32)", // green
  "(0.52,0.30,0.14)", // brown
  "(0.52,0.56,0.62)", // slate
  "(0.94,0.95,0.97)", // white
  "(0.90,0.18,0.20)", // red
  "(0.18,0.20,0.24)", // black
  "(0.96,0.82,0.14)", // yellow
  "(0.58,0.28,0.82)", // violet
  "(0.95,0.44,0.64)", // rose
  "(0.14,0.82,0.86)"  // aqua
];

interface CableCorePos {
  y: number;
  z: number;
  r: number;
  rgb: string;
}

function parseCableConductorRadiusMm(sizeRaw: string, unitRaw: string): number | null {
  const s = cleanStr(sizeRaw);
  if (!s) return null;
  const n = parseFloat(s);
  if (isNaN(n) || n <= 0) return null;
  let dMm: number;
  if (unitRaw === "AWG") {
    dMm = 0.127 * Math.pow(92, (36 - n) / 39);
  } else {
    dMm = 2 * Math.sqrt(n / Math.PI);
  }
  return Math.max(0.55, dMm * 0.5);
}

function parseCableCoreSpec(coresRaw: string): { kind: "C" | "P" | "T"; count: number; halfNeutral: boolean } | null {
  const c = cleanStr(coresRaw).toUpperCase();
  if (!c) return null;
  if (c === "3.5C") return { kind: "C", count: 3, halfNeutral: true };
  const m = /^(\d+)([CPT])$/.exec(c);
  if (!m) return null;
  const count = parseInt(m[1], 10);
  if (!count || count < 1) return null;
  return { kind: m[2] as "C" | "P" | "T", count, halfNeutral: false };
}

function layoutCableCores(
  spec: { kind: "C" | "P" | "T"; count: number; halfNeutral: boolean },
  rCore: number,
  insThick: number,
  palette: string[],
  isFiber: boolean
): { cores: CableCorePos[]; bundleR: number } {
  const rOuter = rCore + insThick;
  const gap = isFiber ? Math.max(0.18, rOuter * 0.25) : Math.max(0.14, rOuter * 0.08);
  const step = rOuter * 2 + gap;
  const cores: CableCorePos[] = [];

  if (spec.kind === "C") {
    if (spec.count === 1) {
      cores.push({ y: 0, z: 0, r: rCore, rgb: palette[0] });
      return { cores, bundleR: rOuter };
    }
    if (spec.count === 2) {
      const off = rOuter + gap * 0.5;
      cores.push({ y: -off, z: 0, r: rCore, rgb: palette[0] });
      cores.push({ y: off, z: 0, r: rCore, rgb: palette[1 % palette.length] });
      return { cores, bundleR: off + rOuter };
    }
    if (spec.halfNeutral) {
      // 3.5C: 3 full cores + 1 half-area neutral core
      const rNeut = Math.max(0.42, rCore * 0.71);
      const rNeutOuter = rNeut + insThick * 0.85;
      const ringR = step / Math.sqrt(3) + rOuter * 0.04;
      for (let i = 0; i < 3; i++) {
        const a = (i * 2 * Math.PI) / 3 + Math.PI / 2;
        cores.push({ y: ringR * Math.cos(a), z: ringR * Math.sin(a), r: rCore, rgb: palette[i % palette.length] });
      }
      // Place smaller neutral tucked cleanly between two phases at bottom-right
      const neutR = Math.max(ringR * 0.92, rOuter * 1.15);
      const na = -Math.PI / 2;
      cores.push({ y: neutR * Math.cos(na), z: neutR * Math.sin(na), r: rNeut, rgb: palette[3 % palette.length] });
      return { cores, bundleR: Math.max(ringR + rOuter, neutR + rNeutOuter) };
    }
    if (spec.count === 3 || spec.count === 4 || spec.count === 5) {
      const ringR = (step * 0.5) / Math.sin(Math.PI / spec.count);
      for (let i = 0; i < spec.count; i++) {
        const a = (i * 2 * Math.PI) / spec.count + Math.PI / 2;
        cores.push({ y: ringR * Math.cos(a), z: ringR * Math.sin(a), r: rCore, rgb: palette[i % palette.length] });
      }
      return { cores, bundleR: ringR + rOuter };
    }
    if (spec.count === 7) {
      // 1 center + 6 outer ring
      cores.push({ y: 0, z: 0, r: rCore, rgb: palette[0] });
      const ringR = step;
      for (let i = 0; i < 6; i++) {
        const a = (i * 2 * Math.PI) / 6;
        cores.push({ y: ringR * Math.cos(a), z: ringR * Math.sin(a), r: rCore, rgb: palette[(i + 1) % palette.length] });
      }
      return { cores, bundleR: ringR + rOuter };
    }
    if (spec.count === 12) {
      // 3 inner + 9 outer
      const innerR = (step * 0.5) / Math.sin(Math.PI / 3);
      for (let i = 0; i < 3; i++) {
        const a = (i * 2 * Math.PI) / 3 + Math.PI / 2;
        cores.push({ y: innerR * Math.cos(a), z: innerR * Math.sin(a), r: rCore, rgb: palette[i % palette.length] });
      }
      const outerR = Math.max(innerR + step, (step * 0.5) / Math.sin(Math.PI / 9));
      for (let i = 0; i < 9; i++) {
        const a = (i * 2 * Math.PI) / 9 + Math.PI / 2;
        cores.push({ y: outerR * Math.cos(a), z: outerR * Math.sin(a), r: rCore, rgb: palette[(i + 3) % palette.length] });
      }
      return { cores, bundleR: outerR + rOuter };
    }
    // Generic circular packing fallback for any other count
    const ringR = (step * 0.5) / Math.sin(Math.PI / spec.count);
    for (let i = 0; i < spec.count; i++) {
      const a = (i * 2 * Math.PI) / spec.count + Math.PI / 2;
      cores.push({ y: ringR * Math.cos(a), z: ringR * Math.sin(a), r: rCore, rgb: palette[i % palette.length] });
    }
    return { cores, bundleR: ringR + rOuter };
  }

  if (spec.kind === "P") {
    const pairColors: Array<[string, string]> = [
      ["(0.15,0.40,0.88)", "(0.92,0.94,0.96)"], // blue / white
      ["(0.92,0.42,0.10)", "(0.92,0.94,0.96)"], // orange / white
      ["(0.12,0.62,0.28)", "(0.92,0.94,0.96)"], // green / white
      ["(0.48,0.28,0.14)", "(0.92,0.94,0.96)"]  // brown / white
    ];
    const intra = rOuter + Math.max(0.08, rOuter * 0.04);
    if (spec.count === 1) {
      cores.push({ y: -intra, z: 0, r: rCore, rgb: pairColors[0][0] });
      cores.push({ y: intra, z: 0, r: rCore, rgb: pairColors[0][1] });
      return { cores, bundleR: intra + rOuter };
    }
    const pairR = rOuter * 2.1;
    const ringR = spec.count === 2
      ? pairR * 1.18
      : (pairR * 1.12) / Math.sin(Math.PI / spec.count);
    let maxExtent = 0;
    for (let p = 0; p < spec.count; p++) {
      const a = (p * 2 * Math.PI) / spec.count + (spec.count === 2 ? Math.PI / 2 : Math.PI / 4);
      const cy = ringR * Math.cos(a);
      const cz = ringR * Math.sin(a);
      const ty = -Math.sin(a);
      const tz = Math.cos(a);
      const col = pairColors[p % pairColors.length];
      cores.push({ y: cy - ty * intra, z: cz - tz * intra, r: rCore, rgb: isFiber ? palette[(p * 2) % palette.length] : col[0] });
      cores.push({ y: cy + ty * intra, z: cz + tz * intra, r: rCore, rgb: isFiber ? palette[(p * 2 + 1) % palette.length] : col[1] });
      const d = Math.hypot(cy + ty * intra, cz + tz * intra) + rOuter;
      if (d > maxExtent) maxExtent = d;
    }
    return { cores, bundleR: maxExtent };
  }

  // Triad ("T") — groups of 3 touching conductors
  const triadColors = ["(0.86,0.16,0.16)", "(0.92,0.94,0.96)", "(0.15,0.16,0.19)"];
  const triR = (step * 0.5) / Math.sin(Math.PI / 3);
  if (spec.count === 1) {
    for (let i = 0; i < 3; i++) {
      const a = (i * 2 * Math.PI) / 3 + Math.PI / 2;
      cores.push({ y: triR * Math.cos(a), z: triR * Math.sin(a), r: rCore, rgb: isFiber ? palette[i % palette.length] : triadColors[i] });
    }
    return { cores, bundleR: triR + rOuter };
  }
  const groupR = triR + rOuter;
  const ringR = (groupR * 1.1) / Math.sin(Math.PI / spec.count);
  let maxExtent = 0;
  for (let g = 0; g < spec.count; g++) {
    const ga = (g * 2 * Math.PI) / spec.count + Math.PI / 2;
    const gy = ringR * Math.cos(ga);
    const gz = ringR * Math.sin(ga);
    for (let i = 0; i < 3; i++) {
      const a = ga + (i * 2 * Math.PI) / 3;
      const y = gy + triR * Math.cos(a);
      const z = gz + triR * Math.sin(a);
      cores.push({ y, z, r: rCore, rgb: isFiber ? palette[(g * 3 + i) % palette.length] : triadColors[i] });
      const d = Math.hypot(y, z) + rOuter;
      if (d > maxExtent) maxExtent = d;
    }
  }
  return { cores, bundleR: maxExtent };
}

export function translateCable(values: any): { code?: string; error?: string } {
  const cableType = cleanStr(values?.cableType).toUpperCase();
  const conductor = cleanStr(values?.conductor).toUpperCase();
  const coresRaw = cleanStr(values?.cores).toUpperCase();
  const sizeRaw = cleanStr(values?.size);
  const unitRaw = cleanStr(values?.unit).toUpperCase() || "MM2";
  const insulation = cleanStr(values?.insulation).toUpperCase();
  const armorRaw = cleanStr(values?.armor).toUpperCase();
  const sheath = cleanStr(values?.sheath).toUpperCase();
  const colorRaw = cleanStr(values?.color).toUpperCase() || "BLACK";

  const isFiber = cableType === "FO";
  const spec = parseCableCoreSpec(coresRaw);
  const rCondMetal = parseCableConductorRadiusMm(sizeRaw, unitRaw);

  const missing: string[] = [];
  if (!cableType) missing.push("Cable Type");
  if (!spec) missing.push("Cores");
  if (!isFiber) {
    if (conductor !== "CU" && conductor !== "TCU" && conductor !== "AL") missing.push("Conductor");
    if (rCondMetal === null) missing.push("Size");
  }
  if (missing.length > 0) {
    return { error: "Choose " + missing.join(", ") + " to see 3D" };
  }

  const hasInsulation = Boolean(insulation);
  const hasArmor = armorRaw === "SWA" || armorRaw === "AWA" || armorRaw === "STA" || armorRaw === "BRAID";
  const hasSheath = Boolean(sheath);

  // Fiber optic uses thin glass/buffer fibers regardless of copper gauge; metal uses real size scaling
  const rCore = isFiber ? 0.58 : rCondMetal!;
  const insThick = hasInsulation
    ? (isFiber ? 0.42 : Math.max(0.45, Math.min(2.6, 0.48 + rCore * 0.16)))
    : 0;
  const palette = isFiber ? CABLE_FO_BUFFER_RGB : CABLE_CORE_INS_RGB;
  const { cores, bundleR } = layoutCableCores(spec!, rCore, insThick, palette, isFiber);

  const bedPad = isFiber ? 1.1 : Math.max(0.9, Math.min(3.0, bundleR * 0.11));
  const rBed = bundleR + bedPad;

  const armThick = hasArmor
    ? (armorRaw === "BRAID"
      ? Math.max(0.65, Math.min(1.6, rBed * 0.08))
      : armorRaw === "STA"
        ? Math.max(0.9, Math.min(2.2, rBed * 0.10))
        : Math.max(1.35, Math.min(3.4, rBed * 0.13)))
    : 0;
  const rArmOuter = rBed + armThick;

  const sheathThick = hasSheath
    ? (isFiber ? Math.max(1.6, rArmOuter * 0.22) : Math.max(1.6, Math.min(5.0, rArmOuter * 0.18)))
    : 0;
  const rSheathOuter = rArmOuter + sheathThick;

  // Step lengths along X so each chosen layer is clearly visible
  const stepRef = Math.max(rSheathOuter, 8);
  const stepSheath = hasSheath ? Math.max(stepRef * 1.15, 22) : 0;
  const stepArmor = hasArmor ? Math.max(stepRef * 0.72, 13) : 0;
  const stepBed = (hasArmor || hasSheath) ? Math.max(stepRef * 0.36, 6.5) : 0;
  const stepIns = hasInsulation ? Math.max(stepRef * 0.62, 11) : 0;
  const stepCond = Math.max(stepRef * 0.72, 12);

  // If no insulation/armor/sheath chosen, still show a readable short cable segment
  const baseBody = (hasSheath || hasArmor || hasInsulation) ? 0 : Math.max(stepRef * 2.2, 34);
  const totalLen = Math.max(stepRef * 3.0, baseBody + stepSheath + stepArmor + stepBed + stepIns + stepCond);
  const xStart = -totalLen * 0.5;
  const xCondEnd = xStart + totalLen;
  const xInsEnd = hasInsulation ? xCondEnd - stepCond : xStart;
  const xBedEnd = (hasArmor || hasSheath) ? (hasInsulation ? xInsEnd - stepBed : xCondEnd - stepCond) : xStart;
  const xArmEnd = hasArmor ? (hasSheath ? xBedEnd - stepArmor : xBedEnd) : xStart;
  const xSheathEnd = hasSheath ? (hasArmor ? xArmEnd - stepArmor : xBedEnd) : xStart;

  // Clean step ordering when layers are toggled off
  let curEnd = xCondEnd;
  const condEnd = curEnd;
  curEnd -= stepCond;
  const insEnd = hasInsulation ? curEnd : xStart;
  if (hasInsulation) curEnd -= stepIns;
  const bedEnd = (hasArmor || hasSheath) ? curEnd : xStart;
  if (hasArmor || hasSheath) curEnd -= stepBed;
  const armEnd = hasArmor ? curEnd : xStart;
  if (hasArmor) curEnd -= stepArmor;
  const sheathEnd = hasSheath ? curEnd : xStart;

  // Ensure sheath always spans a generous left portion of the cable
  const actualSheathEnd = hasSheath ? Math.max(xStart + Math.max(stepSheath, totalLen * 0.30), sheathEnd) : xStart;
  const actualArmEnd = hasArmor ? Math.max(actualSheathEnd + (hasSheath ? stepArmor * 0.85 : stepRef * 0.9), armEnd) : xStart;
  const actualBedEnd = (hasArmor || hasSheath)
    ? Math.max((hasArmor ? actualArmEnd : actualSheathEnd) + (hasArmor ? stepBed : stepRef * 0.45), bedEnd)
    : xStart;
  const actualInsEnd = hasInsulation
    ? Math.max((actualBedEnd > xStart ? actualBedEnd : xStart + stepRef * 0.9) + stepIns, insEnd)
    : xStart;
  const actualCondEnd = Math.max(
    (hasInsulation ? actualInsEnd : (actualBedEnd > xStart ? actualBedEnd : xStart + baseBody)) + stepCond,
    condEnd
  );

  // Re-center whole model around X = 0
  const shiftX = -(xStart + actualCondEnd) * 0.5;
  const x0 = xStart + shiftX;
  const sxSheath = actualSheathEnd + shiftX;
  const sxArm = actualArmEnd + shiftX;
  const sxBed = actualBedEnd + shiftX;
  const sxIns = actualInsEnd + shiftX;
  const sxCond = actualCondEnd + shiftX;
  // Silence unused interim variables
  void xSheathEnd; void xArmEnd; void xBedEnd; void xInsEnd; void xCondEnd;

  const lines: string[] = [`units("mm")`];
  lines.push(`def _cb_ring(r, n=12) = [(r*cos(2*pi*i/n), r*sin(2*pi*i/n)) for i in range(n)]`);

  const condMat = isFiber
    ? `mat("fo_glass", color=(0.76,0.94,1.0), metallic=0.15, roughness=0.10)`
    : conductor === "AL"
      ? `mat("cond_al", color=(0.80,0.83,0.87), metallic=0.92, roughness=0.26)`
      : conductor === "TCU"
        ? `mat("cond_tcu", color=(0.76,0.72,0.64), metallic=0.90, roughness=0.28)`
        : `mat("cond_cu", color=(0.86,0.48,0.22), metallic=0.94, roughness=0.24)`;

  // 1. Conductors (or thin optical fibers + glass tip)
  const coreSegs = cores.length <= 4 ? 20 : 14;
  cores.forEach((c, idx) => {
    const startX = hasInsulation ? sxIns - 0.8 : (actualBedEnd > xStart ? sxBed - 0.8 : x0);
    const len = sxCond - startX;
    if (len <= 0.2) return;
    if (isFiber) {
      // Thin optical fiber: buffer jacket stops slightly short so clear/aqua glass tip peeks out
      const tipLen = Math.min(len * 0.42, Math.max(4.5, rCore * 8));
      const bufEnd = sxCond - tipLen;
      if (bufEnd > startX + 0.5) {
        lines.push(
          `fo_buf_${idx} = cyl(${f(c.r)}, ${f(bufEnd - startX)}, segs=12, z0=${f(startX)}) | rot(0,90,0) | move(0,${f(c.y)},${f(c.z)}) | mat("fob_${idx}", color=${c.rgb}, metallic=0.05, roughness=0.35)`
        );
      }
      lines.push(
        `fo_glass_${idx} = cyl(${f(c.r * 0.48)}, ${f(tipLen + 0.6)}, segs=10, z0=${f(bufEnd - 0.4)}) | rot(0,90,0) | move(0,${f(c.y)},${f(c.z)}) | ${condMat}`
      );
    } else {
      lines.push(
        `cond_${idx} = cyl(${f(c.r)}, ${f(len)}, segs=${coreSegs}, z0=${f(startX)}) | rot(0,90,0) | move(0,${f(c.y)},${f(c.z)}) | ${condMat}`
      );
    }
  });

  // Central strength member for multi-fiber optic cables
  if (isFiber && cores.length >= 2) {
    const smStart = actualBedEnd > xStart ? sxBed - 0.5 : x0;
    const smEnd = hasInsulation ? sxIns : sxCond - Math.max(3, rCore * 5);
    if (smEnd > smStart + 0.5) {
      lines.push(
        `fo_frp = cyl(${f(0.45)}, ${f(smEnd - smStart)}, segs=10, z0=${f(smStart)}) | rot(0,90,0) | mat("frp", color=(0.82,0.68,0.22), metallic=0.05, roughness=0.45)`
      );
    }
  }

  // 2. Core insulation sleeves (only if Insulation is chosen)
  if (hasInsulation) {
    const insStart = actualBedEnd > xStart ? sxBed - 0.8 : x0;
    const insLen = sxIns - insStart;
    if (insLen > 0.3) {
      const insSegs = cores.length <= 4 ? 22 : 14;
      cores.forEach((c, idx) => {
        const rSleeve = c.r + (c.r < rCore ? insThick * 0.85 : insThick);
        lines.push(`_ci_o${idx} = cyl(${f(rSleeve)}, ${f(insLen)}, segs=${insSegs}, z0=${f(insStart)})`);
        lines.push(`_ci_i${idx} = cyl(${f(Math.max(0.2, c.r - 0.04))}, ${f(insLen + 1.0)}, segs=12, z0=${f(insStart - 0.5)})`);
        lines.push(
          `core_ins_${idx} = _ci_o${idx} | cut(_ci_i${idx}) | rot(0,90,0) | move(0,${f(c.y)},${f(c.z)}) | mat("ci_${idx}", color=${c.rgb}, metallic=0.04, roughness=0.46)`
        );
      });
    }
  }

  // 3. Inner bedding / filler jacket (only when armor or sheath is chosen)
  if (hasArmor || hasSheath) {
    const bedLen = sxBed - x0;
    if (bedLen > 0.5) {
      lines.push(
        `cable_bedding = cyl(${f(rBed)}, ${f(bedLen)}, segs=36, z0=${f(x0)}) | rot(0,90,0) | mat("bedding", color=(0.78,0.80,0.82), metallic=0.04, roughness=0.68)`
      );
    }
  }

  // 4. Armor / Metallic Screen (only when SWA, AWA, STA, or BRAID is chosen)
  if (hasArmor) {
    const armStart = hasSheath ? sxSheath - 1.0 : x0;
    const armLen = sxArm - armStart;
    if (armLen > 0.5) {
      if (armorRaw === "SWA" || armorRaw === "AWA") {
        // Ring of individual steel or aluminum armor wires
        const wireR = armThick * 0.48;
        const ringR = rBed + wireR;
        const maxFit = Math.floor((2 * Math.PI * ringR) / (wireR * 2.08));
        const wireCount = Math.max(10, Math.min(20, maxFit));
        const armMat = armorRaw === "AWA"
          ? `mat("awa_wire", color=(0.82,0.85,0.89), metallic=0.95, roughness=0.22)`
          : `mat("swa_wire", color=(0.60,0.64,0.70), metallic=0.94, roughness=0.30)`;
        const parts: string[] = [];
        for (let i = 0; i < wireCount; i++) {
          const ang = (i * 2 * Math.PI) / wireCount;
          const wy = ringR * Math.cos(ang);
          const wz = ringR * Math.sin(ang);
          lines.push(`_aw_${i} = cyl(${f(wireR)}, ${f(armLen)}, segs=8, z0=${f(armStart)}) | rot(0,90,0) | move(0,${f(wy)},${f(wz)})`);
          parts.push(`_aw_${i}`);
        }
        let expr = parts[0];
        for (let i = 1; i < parts.length; i++) expr += ` | add(${parts[i]})`;
        lines.push(`cable_armor = ${expr} | ${armMat}`);
      } else if (armorRaw === "STA") {
        // Steel tape armor: hollow sleeve with crisp wrapped tape band rings
        const tapeMat = `mat("sta_tape", color=(0.68,0.72,0.76), metallic=0.93, roughness=0.28)`;
        const innerR = Math.max(0.5, rBed - 0.15);
        lines.push(`_sta_o = cyl(${f(rArmOuter - armThick * 0.28)}, ${f(armLen)}, segs=36, z0=${f(armStart)}) | rot(0,90,0)`);
        lines.push(`_sta_i = cyl(${f(innerR)}, ${f(armLen + 2)}, segs=32, z0=${f(armStart - 1)}) | rot(0,90,0)`);
        const bandCount = Math.max(2, Math.min(8, Math.round(armLen / Math.max(4.5, rArmOuter * 0.32))));
        const bandW = armLen / bandCount;
        let expr = `_sta_o`;
        for (let b = 0; b < bandCount; b++) {
          const bx = armStart + b * bandW;
          const rBand = b % 2 === 0 ? rArmOuter : rArmOuter - armThick * 0.14;
          lines.push(`_sta_b${b} = cyl(${f(rBand)}, ${f(bandW * 0.90)}, segs=36, z0=${f(bx)}) | rot(0,90,0)`);
          expr += ` | add(_sta_b${b})`;
        }
        lines.push(`cable_armor = (${expr}) | cut(_sta_i) | ${tapeMat}`);
      } else {
        // BRAID: hollow metallic screen + criss-cross diamond wire braid ribs
        const braidMat = `mat("braid_scr", color=(0.74,0.78,0.82), metallic=0.93, roughness=0.28)`;
        const innerR = Math.max(0.5, rBed - 0.15);
        const sleeveR = rBed + armThick * 0.45;
        lines.push(`_br_o = cyl(${f(sleeveR)}, ${f(armLen)}, segs=32, z0=${f(armStart)}) | rot(0,90,0)`);
        lines.push(`_br_i = cyl(${f(innerR)}, ${f(armLen + 2)}, segs=28, z0=${f(armStart - 1)}) | rot(0,90,0)`);
        const strandR = Math.max(0.32, Math.min(1.05, armThick * 0.36));
        const brR = sleeveR + strandR * 0.25;
        const turns = Math.max(1.2, Math.min(3.5, armLen / Math.max(10, rBed * 1.1)));
        const steps = 22;
        const adds: string[] = [];
        const strandPairs = 3;
        for (let s = 0; s < strandPairs; s++) {
          const phi = (s * 2 * Math.PI) / strandPairs;
          const pts1: string[] = [];
          const pts2: string[] = [];
          for (let k = 0; k <= steps; k++) {
            const t = k / steps;
            const px = armStart + t * armLen;
            const a1 = phi + 2 * Math.PI * turns * t;
            const a2 = phi - 2 * Math.PI * turns * t;
            pts1.push(`(${f(px)},${f(brR * Math.cos(a1))},${f(brR * Math.sin(a1))})`);
            pts2.push(`(${f(px)},${f(brR * Math.cos(a2))},${f(brR * Math.sin(a2))})`);
          }
          lines.push(`_br_s1_${s} = sweep(_cb_ring(${f(strandR)}, 6), [${pts1.join(", ")}])`);
          lines.push(`_br_s2_${s} = sweep(_cb_ring(${f(strandR)}, 6), [${pts2.join(", ")}])`);
          adds.push(`_br_s1_${s}`, `_br_s2_${s}`);
        }
        let expr = `_br_o`;
        for (const a of adds) expr += ` | add(${a})`;
        lines.push(`cable_armor = (${expr}) | cut(_br_i) | ${braidMat}`);
      }
    }
  }

  // 5. Outer sheath (only when Sheath is chosen)
  if (hasSheath) {
    const shLen = sxSheath - x0;
    if (shLen > 0.5) {
      const shRgb = CABLE_SHEATH_RGB[colorRaw] || CABLE_SHEATH_RGB.BLACK;
      const innerR = Math.max(0.5, rArmOuter - 0.15);
      lines.push(`_sh_o = cyl(${f(rSheathOuter)}, ${f(shLen)}, segs=40, z0=${f(x0)}) | rot(0,90,0)`);
      lines.push(`_sh_i = cyl(${f(innerR)}, ${f(shLen + 2)}, segs=36, z0=${f(x0 - 1)}) | rot(0,90,0)`);
      lines.push(`cable_sheath = _sh_o | cut(_sh_i) | mat("sheath", color=${shRgb}, metallic=0.05, roughness=0.48)`);
      if (colorRaw === "GREEN/YELLOW") {
        // Raised yellow identification stripe along the green jacket
        lines.push(`_gy_st = cyl(${f(rSheathOuter + 0.12)}, ${f(shLen)}, segs=40, z0=${f(x0)}) | rot(0,90,0)`);
        lines.push(`_gy_box = box(${f(shLen + 1)}, ${f(rSheathOuter * 0.55)}, ${f(rSheathOuter * 1.4)}, center=true, at=(${f(x0 + shLen * 0.5)},0,${f(rSheathOuter * 0.8)}))`);
        lines.push(`cable_stripe = _gy_st | intersect(_gy_box) | cut(_sh_i) | mat("gy_yellow", color=(0.95,0.82,0.10), metallic=0.05, roughness=0.45)`);
      }
    }
  }

  return { code: lines.join("\n") };
}

/* ---------- Sand Paper 3D ---------- */

export interface SandPaperPalette {
  fill: string;
  backing: string;
  dotDark: string;
  dotLight: string;
  fillRgb: string;
  backingRgb: string;
  gritNum: number;
}

export function getSandPaperPalette(gritRaw: any): SandPaperPalette | null {
  const g = cleanStr(gritRaw).toUpperCase();
  if (!g) return null;
  const m = g.match(/(\d+)/);
  const num = m ? parseInt(m[1], 10) : 0;
  if (!num || num <= 0) return null;
  if (num <= 80) {
    // Matches sandpaper.js sheetColors.dark
    return {
      fill: "#6B4423",
      backing: "#4E3017",
      dotDark: "#381F0B",
      dotLight: "#8F5E34",
      fillRgb: "(0.420,0.267,0.137)",
      backingRgb: "(0.306,0.188,0.090)",
      gritNum: num
    };
  }
  if (num <= 180) {
    // Matches sandpaper.js sheetColors.medium
    return {
      fill: "#A47148",
      backing: "#7F5432",
      dotDark: "#523218",
      dotLight: "#C79266",
      fillRgb: "(0.643,0.443,0.282)",
      backingRgb: "(0.498,0.329,0.196)",
      gritNum: num
    };
  }
  // Matches sandpaper.js sheetColors.light
  return {
    fill: "#D6B48C",
    backing: "#B59168",
    dotDark: "#785735",
    dotLight: "#EDD6BA",
    fillRgb: "(0.839,0.706,0.549)",
    backingRgb: "(0.710,0.569,0.408)",
    gritNum: num
  };
}

export function translateSandPaper(values: any): { code?: string; error?: string } {
  const pal = getSandPaperPalette(values?.grit);
  if (!pal) {
    return { error: "Choose Grit to see 3D" };
  }

  // Representative thin sheet proportion (no invented real-world size is claimed)
  const W = 74;
  const H = 84;
  const nx = 14;
  const ny = 16;
  const sStart = (W * 0.5 + H * 0.5) - 36;
  const R = 12.0; // smooth curl radius bending up & over so both rough face and backing show
  const backT = 0.55;
  const gritT = 0.50;

  // Curl the (+X, -Y) corner in Sculta Z-up, which maps to front-right (+X, +Z) in Three.js Y-up
  const makeGrid = (zOff: number): string => {
    const rows: string[] = [];
    for (let j = 0; j <= ny; j++) {
      const y = -H / 2 + (H * j) / ny;
      const pts: string[] = [];
      for (let i = 0; i <= nx; i++) {
        const x = -W / 2 + (W * i) / nx;
        const cornerCoord = x - y;
        let px = x;
        let py = y;
        let pz = zOff;
        if (cornerCoord > sStart) {
          const d = (cornerCoord - sStart) / Math.SQRT2;
          const th = Math.min(2.75, d / R); // ~158 deg curl
          const arcD = R * Math.sin(th);
          const arcZ = R * (1 - Math.cos(th));
          const delta = d - arcD;
          px = x - delta / Math.SQRT2 - (zOff * Math.sin(th)) / Math.SQRT2;
          py = y + delta / Math.SQRT2 + (zOff * Math.sin(th)) / Math.SQRT2;
          pz = arcZ + zOff * Math.cos(th);
        }
        pts.push(`(${f(px)},${f(py)},${f(pz)})`);
      }
      rows.push(`[${pts.join(",")}]`);
    }
    return `[${rows.join(",")}]`;
  };

  const lines: string[] = [`units("mm")`];
  lines.push(
    `sp_back = sheet(rows=${makeGrid(0)}, thickness=${f(backT)}) | mat("sp_back", color=${pal.backingRgb}, metallic=0.0, roughness=0.92)`
  );
  lines.push(
    `sp_grit = sheet(rows=${makeGrid(backT + 0.04)}, thickness=${f(gritT)}) | mat("sp_grit", color=${pal.fillRgb}, metallic=0.04, roughness=0.96)`
  );
  return { code: lines.join("\n") };
}

export function translateTBoltClamp(values: any): { code?: string; error?: string } {
  const clean = (val: any): string => String(val || "").trim().replace(/\s+/g, " ");
  const parseClampSize = (raw: any): number | null => {
    const s = clean(raw);
    if (!s) return null;
    const mixed = s.match(/^(\d+)[.\s-]+(\d+)\s*\/\s*(\d+)$/);
    if (mixed) {
      const denom = Number(mixed[3]);
      return denom > 0 ? Number(mixed[1]) + Number(mixed[2]) / denom : null;
    }
    const frac = s.match(/^(\d+)\s*\/\s*(\d+)$/);
    if (frac) {
      const denom = Number(frac[2]);
      return denom > 0 ? Number(frac[1]) / denom : null;
    }
    if (/^\d+(?:\.\d+)?$/.test(s)) {
      const n = Number(s);
      return Number.isFinite(n) && n > 0 ? n : null;
    }
    return null;
  };

  const typeCode = clean(values?.type).toUpperCase();
  const isTwin = typeCode === "TWIN";
  const isSpring = typeCode === "SPRING";
  const isVBand = typeCode === "V-BAND";
  const isLined = typeCode === "LINED";
  const isInch = clean(values?.unit).toUpperCase() === "IN";

  const rawSize = isVBand ? parseClampSize(values?.vbandSize) : parseClampSize(values?.sizeMax);
  if (rawSize === null || rawSize <= 0) {
    return { error: isVBand ? "size missing: V-band size" : "size missing: Max size" };
  }

  const diaMm = rawSize * (isInch ? 25.4 : 1);
  const d = Math.max(10, Math.min(600, diaMm));
  const rIn = d / 2;
  const bt = Math.max(0.85, Math.min(6.5, d * 0.032));
  const rOut = rIn + bt;

  const bwBase = Math.max(8, Math.min(96, d * 0.36));
  const bw = isTwin ? bwBase * 1.75 : (isVBand ? bwBase * 1.08 : bwBase);
  const hb = bw / 2;

  const boltR = Math.max(1.2, Math.min(13, d * 0.055));
  const gapHalfRaw = isSpring
    ? Math.max(boltR * 4.2, rIn * 0.38)
    : Math.max(boltR * 1.65, rIn * 0.16);
  const gapHalf = Math.min(rIn * 0.62, gapHalfRaw);
  const loopOutR = boltR * 1.85;
  const loopZ = rOut + loopOutR * 0.72;
  const tx = gapHalf + loopOutR * 0.55;
  const loopLen = isTwin ? bw * 0.38 : bw * 0.86;
  const boltYs = isTwin ? [-bw * 0.24, bw * 0.24] : [0];

  /* Material colors — stainless steel bolts are bright silver (never black).
     Even SS 304/CS uses zinc-plated steel silver instead of near-black charcoal. */
  const matRaw = clean(values?.material === "__OTHER__" ? values?.materialOther : values?.material).toUpperCase();
  const silverMat = `mat("tbc_silver", color=(0.86,0.89,0.92), metallic=0.74, roughness=0.26)`;
  const plateSilverMat = `mat("tbc_plate_silver", color=(0.79,0.83,0.87), metallic=0.72, roughness=0.30)`;
  const bridgeSilverMat = `mat("tbc_bridge", color=(0.68,0.74,0.80), metallic=0.68, roughness=0.36)`;
  const hwSilverMat = `mat("tbc_hw_silver", color=(0.84,0.87,0.91), metallic=0.72, roughness=0.24)`;
  const zincCsMat = `mat("tbc_cs_zinc", color=(0.66,0.71,0.77), metallic=0.74, roughness=0.34)`;
  const msZpMat = `mat("tbc_mszp", color=(0.60,0.69,0.79), metallic=0.72, roughness=0.34)`;
  const msZpPlateMat = `mat("tbc_mszp_plate", color=(0.54,0.63,0.73), metallic=0.70, roughness=0.36)`;
  const msZpBridgeMat = `mat("tbc_mszp_bridge", color=(0.46,0.55,0.66), metallic=0.66, roughness=0.40)`;
  const rubberMat = `mat("tbc_rubber", color=(0.11,0.12,0.14), metallic=0.05, roughness=0.88)`;

  let bandMat = silverMat;
  let plateMat = plateSilverMat;
  let bridgeMat = bridgeSilverMat;
  let hardwareMat = hwSilverMat;
  if (matRaw === "SS 304/CS") {
    bandMat = silverMat;
    plateMat = plateSilverMat;
    bridgeMat = bridgeSilverMat;
    hardwareMat = zincCsMat;
  } else if (matRaw === "MS ZP") {
    bandMat = msZpMat;
    plateMat = msZpPlateMat;
    bridgeMat = msZpBridgeMat;
    hardwareMat = msZpMat;
  }

  const lines: string[] = [`units("mm")`];
  const gapH = rOut * 1.5;
  const gapZ = rOut * 0.75;

  const fmtPts = (pts: [number, number][]) =>
    "[" + pts.map(([x, y]) => `(${f(x)},${f(y)})`).join(", ") + "]";

  const makeCirclePts = (cx: number, cy: number, r: number, segs: number, ccw = true): [number, number][] => {
    const pts: [number, number][] = [];
    for (let i = 0; i < segs; i++) {
      const a = ((ccw ? i : segs - i) / segs) * Math.PI * 2;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return pts;
  };

  const makeArcPts = (
    cx: number,
    cy: number,
    r: number,
    a0: number,
    a1: number,
    segs: number
  ): [number, number][] => {
    const pts: [number, number][] = [];
    for (let i = 0; i <= segs; i++) {
      const a = a0 + ((a1 - a0) * i) / segs;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return pts;
  };

  const makeStadiumPts = (cx: number, cy: number, halfSpanX: number, r: number, arcSegs = 12, ccw = true): [number, number][] => {
    const raw: [number, number][] = [
      ...makeArcPts(cx + halfSpanX, cy, r, -Math.PI / 2, Math.PI / 2, arcSegs),
      ...makeArcPts(cx - halfSpanX, cy, r, Math.PI / 2, (Math.PI * 3) / 2, arcSegs)
    ];
    return ccw ? raw : raw.reverse();
  };

  if (isTwin) {
    /* Heavy-duty twin T-bolt clamp (two integral rolled half-bands, 180° opposite bolts,
       rounded-end side plates with long bolt slots on both edges, and two prominent curved bridge plates) */
    const twinBw = Math.max(14, Math.min(110, d * 0.56));
    const twinHb = twinBw / 2;

    const trunR = boltR * 1.48;
    const loopInR = trunR; // snug interference fit so trunnion touches the wrapped band
    const loopWall = Math.max(bt * 1.08, boltR * 0.42);
    const loopOutR2 = loopInR + loopWall;

    const twinGapHalf = Math.min(rIn * 0.42, Math.max(boltR * 2.1, rIn * 0.20));
    const twinTx = twinGapHalf + loopOutR2 * 0.62;
    const bandZAtTx = Math.sqrt(Math.max(1, rOut * rOut - twinTx * twinTx));

    const plateT = Math.max(1.0, bt * 0.88);
    const plateMargin = Math.max(0.9, bt * 0.72);
    const plateLobeR = loopOutR2 + plateMargin * 0.82;
    const plateOuterR = rOut + plateMargin;
    const slotR = Math.min(trunR * 0.98, plateLobeR - Math.max(bt * 1.0, 1.0));

    // Place bolt/trunnion center high enough to clear both band crest and bore cutout cleanly
    const bandCrestZ = Math.sqrt(Math.max(1, rOut * rOut - twinGapHalf * twinGapHalf));
    const twinLoopZ = Math.max(
      bandZAtTx + loopOutR2 * 0.94,
      bandCrestZ + boltR * 1.38,
      rIn + slotR + Math.max(bt * 1.15, 1.2)
    );

    // Central bolt slot splits only the rolled trunnion loops into forked ears (band body stays full width)
    const slotHalf = Math.min(twinHb * 0.44, Math.max(boltR * 1.48, twinBw * 0.16));
    const trunOver = Math.max(0.85, bt * 0.58);
    const trunLen = twinBw + plateT * 2 + trunOver * 2;

    /* 1. Build ONE connected half-band polygon per side (+X right, -X left):
          each half-band smoothly flows from its circular body into both rolled trunnion wraps.
          In extrude2d XY space (before rot(90,0,0)), X = world X, Y = world Z, Z = -world Y. */
    const buildHalfBandOuter = (sx: number): [number, number][] => {
      // Angles along the band for the smooth tangent neck leaving the band onto the outer loop
      const aOut = Math.atan2(bandZAtTx, Math.max(0.01, twinTx + loopOutR2 * 0.55));
      const aIn = Math.atan2(
        Math.sqrt(Math.max(1, rIn * rIn - twinGapHalf * twinGapHalf)),
        twinGapHalf
      );
      const neckInnerX = Math.max(twinGapHalf * 0.96, twinTx - loopOutR2 * 0.95);
      const neckTopY = twinLoopZ;

      // Build right half (+X) CCW first, then mirror X and reverse if sx = -1
      const outerRight: [number, number][] = [];
      // Outer circular arc of the band from bottom flare up to top flare
      outerRight.push(...makeArcPts(0, 0, rOut, -aOut, aOut, 28));
      // Smooth blend point on outer flare neck into outer edge of top-right loop
      const rLoopTanRight = 0.08; // slightly upward from horizontal +X on loop circle
      const pTopOuter = [twinTx + Math.cos(rLoopTanRight) * loopOutR2, twinLoopZ + Math.sin(rLoopTanRight) * loopOutR2] as [number, number];
      const pTopArcStart = outerRight[outerRight.length - 1];
      outerRight.push([
        (pTopArcStart[0] + pTopOuter[0]) * 0.5 + bt * 0.25,
        (pTopArcStart[1] + pTopOuter[1]) * 0.5
      ]);
      // Wrap continuously CCW around the top-right trunnion loop (from right side over the top to inner gap side)
      outerRight.push(...makeArcPts(twinTx, twinLoopZ, loopOutR2, rLoopTanRight, Math.PI, 16));
      // Inner neck descending straight back into the band inner circle (ensuring wrap meets band solidly)
      outerRight.push([neckInnerX, (neckTopY + rIn * Math.sin(aIn)) * 0.5]);
      // Inner circular arc of the band from top gap end down to bottom gap end (CW)
      outerRight.push(...makeArcPts(0, 0, rIn, aIn, -aIn, 28));
      // Mirror lower neck ascending out to bottom-right trunnion loop
      outerRight.push([neckInnerX, -(neckTopY + rIn * Math.sin(aIn)) * 0.5]);
      // Wrap continuously CCW around bottom-right trunnion loop (from inner gap side under bottom to right side)
      outerRight.push(...makeArcPts(twinTx, -twinLoopZ, loopOutR2, Math.PI, Math.PI * 2 - rLoopTanRight, 16));
      // Blend point returning to outer band arc
      const pBotOuter = [twinTx + Math.cos(-rLoopTanRight) * loopOutR2, -twinLoopZ + Math.sin(-rLoopTanRight) * loopOutR2] as [number, number];
      const pBotArcStart = outerRight[0];
      outerRight.push([
        (pBotArcStart[0] + pBotOuter[0]) * 0.5 + bt * 0.25,
        (pBotArcStart[1] + pBotOuter[1]) * 0.5
      ]);

      if (sx === 1) return outerRight;
      return outerRight.map(([x, y]) => [-x, y] as [number, number]).reverse();
    };

    const rOuterPoly = buildHalfBandOuter(1);
    const lOuterPoly = buildHalfBandOuter(-1);
    const rHoleTop = makeCirclePts(twinTx, twinLoopZ, loopInR, 24, false);
    const rHoleBot = makeCirclePts(twinTx, -twinLoopZ, loopInR, 24, false);
    const lHoleTop = makeCirclePts(-twinTx, twinLoopZ, loopInR, 24, false);
    const lHoleBot = makeCirclePts(-twinTx, -twinLoopZ, loopInR, 24, false);

    // Cut the central bolt slot only in the upper/lower rolled loop regions (leaving the circular band body solid full-width)
    const slotCutZ0 = rOut - bt * 0.05;
    const slotCutH = (twinLoopZ + loopOutR2 + 4) - slotCutZ0;
    const slotCutZMid = slotCutZ0 + slotCutH / 2;
    const slotCutW = (twinTx + loopOutR2 + 4) * 2;
    lines.push(
      `_twn_slot_t = box(${f(slotCutW)}, ${f(slotHalf * 2)}, ${f(slotCutH)}, at=(0,0,${f(slotCutZMid)}))`,
      `_twn_slot_b = box(${f(slotCutW)}, ${f(slotHalf * 2)}, ${f(slotCutH)}, at=(0,0,${f(-slotCutZMid)}))`,
      `tbc_band_r = extrude2d(${fmtPts(rOuterPoly)}, z0=${f(-twinHb)}, z1=${f(twinHb)}, holes=[${fmtPts(rHoleTop)}, ${fmtPts(rHoleBot)}]) | rot(90,0,0) | cut(_twn_slot_t) | cut(_twn_slot_b) | ${bandMat}`,
      `tbc_band_l = extrude2d(${fmtPts(lOuterPoly)}, z0=${f(-twinHb)}, z1=${f(twinHb)}, holes=[${fmtPts(lHoleTop)}, ${fmtPts(lHoleBot)}]) | rot(90,0,0) | cut(_twn_slot_t) | cut(_twn_slot_b) | ${bandMat}`
    );

    /* 2. Two clearly visible curved bridge plates tucked under both opposite gaps (+Z and -Z) */
    const brT = Math.max(1.15, bt * 0.96);
    const brOutR = rIn + 0.22; // overlaps slightly into both half-band inner walls so it connects solidly
    const brInR = Math.max(0.8, rIn - brT);
    const brSpanHalf = Math.min(rIn * 0.90, twinGapHalf + loopOutR2 * 1.45);
    const brArcHalf = Math.asin(Math.min(0.95, brSpanHalf / rIn));
    const brHalfW = twinHb; // spans full band width so both side plates clamp against it too
    const makeBridgePoly = (sZ: number): [number, number][] => {
      const aCenter = sZ > 0 ? Math.PI / 2 : -Math.PI / 2;
      const outerArc = makeArcPts(0, 0, brOutR, aCenter - brArcHalf, aCenter + brArcHalf, 24);
      const innerArc = makeArcPts(0, 0, brInR, aCenter + brArcHalf, aCenter - brArcHalf, 24);
      return [...outerArc, ...innerArc];
    };
    lines.push(
      `tbc_bridge_top = extrude2d(${fmtPts(makeBridgePoly(1))}, z0=${f(-brHalfW)}, z1=${f(brHalfW)}) | rot(90,0,0) | ${bridgeMat}`,
      `tbc_bridge_bot = extrude2d(${fmtPts(makeBridgePoly(-1))}, z0=${f(-brHalfW)}, z1=${f(brHalfW)}) | rot(90,0,0) | ${bridgeMat}`
    );

    /* 3. Side plates on BOTH axial edges (-Y and +Y), running from the top bolt to the bottom bolt,
          rounded at both ends, with long horizontal slots where the bolts pass */
    const sidePlateOuter: [number, number][] = (() => {
      const lobeEdgeX = twinTx + plateLobeR;
      const lobeY = twinLoopZ;
      const aBand = Math.min(
        Math.PI * 0.30,
        Math.max(Math.PI * 0.16, Math.acos(Math.min(0.92, lobeEdgeX / Math.max(lobeEdgeX + 0.5, plateOuterR * 1.06))))
      );
      const qBlend = (p0: [number, number], p1: [number, number], p2: [number, number], steps = 5): [number, number][] => {
        const out: [number, number][] = [];
        for (let i = 1; i < steps; i++) {
          const t = i / steps;
          const mt = 1 - t;
          out.push([
            mt * mt * p0[0] + 2 * mt * t * p1[0] + t * t * p2[0],
            mt * mt * p0[1] + 2 * mt * t * p1[1] + t * t * p2[1]
          ]);
        }
        return out;
      };
      const bx = plateOuterR * Math.cos(aBand);
      const by = plateOuterR * Math.sin(aBand);
      const pts: [number, number][] = [];
      // Right outer arc of ring from bottom lobe join to top lobe join
      pts.push(...makeArcPts(0, 0, plateOuterR, -aBand, aBand, 20));
      // Smooth curved waist up into right side of top rounded lobe
      pts.push(...qBlend([bx, by], [lobeEdgeX * 0.94, by + (lobeY - by) * 0.48], [lobeEdgeX, lobeY]));
      // Top rounded end sweeping from +X side over top to -X side
      pts.push(...makeArcPts(twinTx, lobeY, plateLobeR, 0, Math.PI / 2, 12));
      pts.push(...makeArcPts(-twinTx, lobeY, plateLobeR, Math.PI / 2, Math.PI, 12));
      // Smooth curved waist down left side onto outer band rim
      pts.push(...qBlend([-lobeEdgeX, lobeY], [-lobeEdgeX * 0.94, by + (lobeY - by) * 0.48], [-bx, by]));
      // Left outer arc of ring down to bottom lobe join
      pts.push(...makeArcPts(0, 0, plateOuterR, Math.PI - aBand, Math.PI + aBand, 20));
      // Smooth curved waist into left side of bottom rounded lobe
      pts.push(...qBlend([-bx, -by], [-lobeEdgeX * 0.94, -(by + (lobeY - by) * 0.48)], [-lobeEdgeX, -lobeY]));
      // Bottom rounded end sweeping from -X side under bottom to +X side
      pts.push(...makeArcPts(-twinTx, -lobeY, plateLobeR, Math.PI, (Math.PI * 3) / 2, 12));
      pts.push(...makeArcPts(twinTx, -lobeY, plateLobeR, (Math.PI * 3) / 2, Math.PI * 2, 12));
      // Smooth curved waist back up to right outer band rim
      pts.push(...qBlend([lobeEdgeX, -lobeY], [lobeEdgeX * 0.94, -(by + (lobeY - by) * 0.48)], [bx, -by]));
      return pts;
    })();

    const sidePlateHoles = [
      makeCirclePts(0, 0, rIn, 40, false),
      makeStadiumPts(0, twinLoopZ, twinTx, slotR, 10, false),
      makeStadiumPts(0, -twinLoopZ, twinTx, slotR, 10, false)
    ];
    const plateHolesStr = `[${sidePlateHoles.map(fmtPts).join(", ")}]`;
    // After rot(90,0,0), extrude z0..z1 maps to world Y = -z1..-z0.
    // Overlap 0.25mm into the band edges so front/back side plates are firmly joined to the bands, bridge plates & trunnions.
    lines.push(
      `tbc_plate_f = extrude2d(${fmtPts(sidePlateOuter)}, z0=${f(twinHb - 0.25)}, z1=${f(twinHb + plateT)}, holes=${plateHolesStr}) | rot(90,0,0) | ${plateMat}`,
      `tbc_plate_b = extrude2d(${fmtPts(sidePlateOuter)}, z0=${f(-(twinHb + plateT))}, z1=${f(-(twinHb - 0.25))}, holes=${plateHolesStr}) | rot(90,0,0) | ${plateMat}`
    );

    /* Socket-head (Allen) bolt dimensions (no Allen key) */
    const headR = Math.min(slotHalf * 0.88, boltR * 1.48);
    const headLen = boltR * 1.85;
    const headCh = Math.max(0.25, boltR * 0.22);
    const tailExt = boltR * 2.2;
    const thdPitch = Math.max(0.9, Math.min(3.2, boltR * 0.56));
    const thdDepth = Math.max(0.32, Math.min(1.1, boltR * 0.24));
    const thdMinor = Math.max(0.5, boltR - thdDepth);

    /* Bolt spans from outer face of head-side trunnion (slight overlap for solid seating) to exposed threaded tail */
    const headInnerX = -(twinTx + trunR * 0.88);
    const headOuterX = headInnerX - headLen;
    const boltEndX = twinTx + trunR + tailExt;

    /* Build both opposite clamping assemblies: top (+Z, head at -X) and bottom (-Z, head at +X) */
    [{ tag: "top", sZ: 1, sX: 1 }, { tag: "bot", sZ: -1, sX: -1 }].forEach(({ tag, sZ, sX }) => {
      const zC = sZ * twinLoopZ;

      /* Round trunnion barrels seated tightly inside both wrapped half-band loops and side plate slots */
      for (const side of [{ k: "l", sx: -1 }, { k: "r", sx: 1 }]) {
        const tName = `tbc_trun_${tag}_${side.k}`;
        lines.push(
          `_${tName}_cyl = cyl(${f(trunR)}, ${f(trunLen)}, segs=32) | rot(90,0,0)`,
          `_${tName}_hole = cyl(${f(boltR * 1.02)}, ${f(trunR * 2 + 2)}, segs=24, axis=x, at=(0,0,0))`,
          `${tName} = _${tName}_cyl | cut(_${tName}_hole) | move(${f(side.sx * twinTx)},0,${f(zC)}) | ${hardwareMat}`
        );
      }

      /* Socket head (Allen) cap screw with recessed 6-sided socket + threaded end */
      const rotY = sX === 1 ? 90 : -90;
      const sockDepth = headLen * 0.56;
      const sockR = headR * 0.54;
      const hOuter = sX === 1 ? headOuterX : -headOuterX;
      const hInner = sX === 1 ? headInnerX : -headInnerX;
      const z0 = Math.min(hOuter, hInner);
      const z1 = Math.max(hOuter, hInner);
      const ch = Math.min(headCh, headLen * 0.25);

      lines.push(
        `_tbc_hd_r_${tag} = revolve([(0,${f(z0)}), (${f(headR - ch)},${f(z0)}), (${f(headR)},${f(z0 + ch)}), (${f(headR)},${f(z1 - ch * 0.5)}), (${f(headR - ch * 0.3)},${f(z1)}), (0,${f(z1)})], segs=32)`,
        `_tbc_hd_s_${tag} = cyl(${f(sockR)}, ${f(sockDepth + 0.6)}, segs=6, z0=${f(sX === 1 ? z0 - 0.6 : z1 - sockDepth)})`,
        `tbc_head_${tag} = _tbc_hd_r_${tag} | cut(_tbc_hd_s_${tag}) | rot(0,90,0) | move(0,0,${f(zC)}) | ${hardwareMat}`
      );

      /* Smooth bolt shank overlapping both trunnion barrels + helical threaded end */
      const thdSpan = Math.max(thdPitch * 3, twinTx * 2 + trunR + tailExt - (twinTx - trunR * 0.8));
      const thdTurns = Math.max(3, Math.floor(thdSpan / thdPitch));
      const actualThdLen = thdTurns * thdPitch;
      const actualThdStart = boltEndX - actualThdLen;

      const shankEnd = actualThdStart + 0.3;
      const shankLenSmooth = Math.max(1, shankEnd - headInnerX);
      const shankMid = sX * ((headInnerX + shankEnd) / 2);
      const thdStartWorld = sX * actualThdStart;

      lines.push(
        `tbc_shank_${tag} = cyl(${f(boltR)}, ${f(shankLenSmooth)}, segs=24) | rot(0,${f(rotY)},0) | move(${f(shankMid)},0,${f(zC)}) | ${hardwareMat}`,
        `tbc_thd_${tag} = thread(${f(thdMinor)}, ${f(boltR + 0.08)}, ${f(thdPitch)}, ${thdTurns}, segs=20) | align_z0(0) | rot(0,${f(rotY)},0) | move(${f(thdStartWorld)},0,${f(zC)}) | ${hardwareMat}`
      );
    });

    return { code: lines.join("\n") };
  }

  /* Band body (axis along Y, gap at +Z) */
  if (isVBand) {
    /* True V-shaped band section: solid outer revolve minus solid inner V-groove bore minus top gap */
    const vBackHalf = hb * 0.44;
    const vFlangeDepth = Math.max(bt * 2.1, d * 0.085);
    const vOuterR = rIn + vFlangeDepth;
    const vInnerWallR = vOuterR - bt;
    const vInnerBackHalf = Math.max(0.6, vBackHalf - bt * 0.45);
    const cutOuterR = Math.max(0.2, rIn - 0.15);

    lines.push(
      `_vb_outer = revolve([(0,${f(-hb)}), (${f(rIn)},${f(-hb)}), (${f(vOuterR)},${f(-vBackHalf)}), (${f(vOuterR)},${f(vBackHalf)}), (${f(rIn)},${f(hb)}), (0,${f(hb)})], segs=72) | rot(90,0,0)`,
      `_vb_bore = revolve([(0,${f(-hb - 1)}), (${f(cutOuterR)},${f(-hb - 1)}), (${f(vInnerWallR)},${f(-vInnerBackHalf)}), (${f(vInnerWallR)},${f(vInnerBackHalf)}), (${f(cutOuterR)},${f(hb + 1)}), (0,${f(hb + 1)})], segs=72) | rot(90,0,0)`,
      `_vb_gap = box(${f(gapHalf * 2)}, ${f(bw + 4)}, ${f(gapH)}, at=(0,0,${f(gapZ)}))`,
      `tbc_band = _vb_outer | cut(_vb_bore) | cut(_vb_gap) | ${bandMat}`
    );
  } else {
    lines.push(
      `_band_raw = pipe(${f(rOut)}, ${f(rIn)}, ${f(bw)}, segs=72) | rot(90,0,0)`,
      `_band_gap = box(${f(gapHalf * 2)}, ${f(bw + 4)}, ${f(gapH)}, at=(0,0,${f(gapZ)}))`,
      `tbc_band = _band_raw | cut(_band_gap) | ${bandMat}`
    );
  }

  /* Bridge strip (saddle) tucked directly under the gap */
  const bridgeT = Math.max(0.55, bt * 0.72);
  const bridgeSpanHalf = Math.min(rIn * 0.88, gapHalf + loopOutR * 1.15);
  const bridgeZMin = Math.sqrt(Math.max(1, rOut * rOut - bridgeSpanHalf * bridgeSpanHalf)) - bt * 1.2;
  const bridgeCutH = bridgeZMin + rOut + 6;
  const bridgeCutZ = bridgeZMin - bridgeCutH / 2;
  lines.push(
    `_br_raw = pipe(${f(rIn + 0.08)}, ${f(Math.max(0.4, rIn - bridgeT))}, ${f(bw * 0.94)}, segs=64) | rot(90,0,0)`,
    `_br_cut = box(${f(rOut * 2.4)}, ${f(bw + 6)}, ${f(bridgeCutH)}, at=(0,0,${f(bridgeCutZ)}))`,
    `tbc_bridge = _br_raw | cut(_br_cut) | ${bandMat}`
  );

  /* Optional rubber cushion liner inside the band for LINED */
  if (isLined) {
    const linerT = Math.max(0.8, bt * 1.1);
    const linerOver = Math.max(0.6, bt * 0.65);
    const linerOuter = isVBand ? rIn + 0.05 : rIn + 0.06;
    const linerInner = Math.max(0.5, rIn - linerT);
    lines.push(`tbc_liner = pipe(${f(linerOuter)}, ${f(linerInner)}, ${f(bw + linerOver * 2)}, segs=72) | rot(90,0,0) | ${rubberMat}`);
  }

  /* Rolled loops (trunnions), necks, T-bolt, washer, nut, and optional coil spring */
  const washR = boltR * 2.05;
  const washT = Math.max(0.6, boltR * 0.36);
  const nutR = boltR * 1.72;
  const nutT = boltR * 1.38;
  const headR = boltR * 1.55;
  const headT = Math.max(0.9, boltR * 0.72);
  const tailExt = boltR * 1.6;
  const boltStartX = -(tx + loopOutR + headT * 0.75);
  const washX = tx + loopOutR + washT / 2 - 0.1;
  const nutX = washX + washT / 2 + nutT / 2 - 0.05;
  const boltEndX = nutX + nutT / 2 + tailExt;
  const boltLen = boltEndX - boltStartX;
  const boltMidX = (boltStartX + boltEndX) / 2;

  /* Tilted neck connecting band top to trunnion loop */
  const neckAnchorR = isVBand ? Math.max(rIn + bt, rIn + Math.max(bt * 1.4, d * 0.05)) : rOut;
  const neckBaseZ = Math.sqrt(Math.max(1, neckAnchorR * neckAnchorR - gapHalf * gapHalf));
  const neckLen = Math.max(loopOutR, Math.hypot(tx - gapHalf, loopZ - neckBaseZ) + bt * 0.9);
  const neckTilt = (Math.atan2(tx - gapHalf, loopZ - neckBaseZ) * 180) / Math.PI;
  const neckMidX = (tx + gapHalf) / 2;
  const neckMidZ = (loopZ + neckBaseZ) / 2 - bt * 0.25;

  boltYs.forEach((by, idx) => {
    const tag = idx === 0 ? "a" : "b";

    /* Left & right trunnion loops + necks (silver/zinc band material) */
    lines.push(
      `tbc_neck_l_${tag} = box(${f(bt * 1.2)}, ${f(loopLen)}, ${f(neckLen)}, at=(0,0,0)) | rot(0,${f(-neckTilt)},0) | move(${f(-neckMidX)},${f(by)},${f(neckMidZ)}) | ${bandMat}`,
      `tbc_neck_r_${tag} = box(${f(bt * 1.2)}, ${f(loopLen)}, ${f(neckLen)}, at=(0,0,0)) | rot(0,${f(neckTilt)},0) | move(${f(neckMidX)},${f(by)},${f(neckMidZ)}) | ${bandMat}`,
      `tbc_loop_l_${tag} = pipe(${f(loopOutR)}, ${f(boltR * 1.02)}, ${f(loopLen)}, segs=36) | rot(90,0,0) | move(${f(-tx)},${f(by)},${f(loopZ)}) | ${bandMat}`,
      `tbc_loop_r_${tag} = pipe(${f(loopOutR)}, ${f(boltR * 1.02)}, ${f(loopLen)}, segs=36) | rot(90,0,0) | move(${f(tx)},${f(by)},${f(loopZ)}) | ${bandMat}`
    );

    /* T-bolt pins inside trunnions + shaft + left head + washer + hex nut */
    lines.push(
      `tbc_pin_l_${tag} = cyl(${f(boltR * 1.06)}, ${f(loopLen + bt * 0.35)}, segs=24) | rot(90,0,0) | move(${f(-tx)},${f(by)},${f(loopZ)}) | ${hardwareMat}`,
      `tbc_pin_r_${tag} = cyl(${f(boltR * 1.06)}, ${f(loopLen + bt * 0.35)}, segs=24) | rot(90,0,0) | move(${f(tx)},${f(by)},${f(loopZ)}) | ${hardwareMat}`,
      `tbc_shaft_${tag} = cyl(${f(boltR)}, ${f(boltLen)}, segs=24) | rot(0,90,0) | move(${f(boltMidX)},${f(by)},${f(loopZ)}) | ${hardwareMat}`,
      `tbc_head_${tag} = cyl(${f(headR)}, ${f(headT)}, segs=24) | rot(0,90,0) | move(${f(boltStartX + headT / 2)},${f(by)},${f(loopZ)}) | ${hardwareMat}`,
      `tbc_wash_${tag} = cyl(${f(washR)}, ${f(washT)}, segs=32) | rot(0,90,0) | move(${f(washX)},${f(by)},${f(loopZ)}) | ${hardwareMat}`,
      `tbc_nut_${tag} = cyl(${f(nutR)}, ${f(nutT)}, segs=6) | rot(0,90,0) | move(${f(nutX)},${f(by)},${f(loopZ)}) | ${hardwareMat}`
    );

    /* Coil spring on the bolt between the two trunnion loops for SPRING */
    if (isSpring) {
      const spStart = -tx + loopOutR + Math.max(0.4, boltR * 0.28);
      const spEnd = tx - loopOutR - Math.max(0.4, boltR * 0.28);
      if (spEnd > spStart + 1) {
        const coilR = boltR * 1.92;
        const wireR = Math.max(0.42, boltR * 0.33);
        const retT = Math.max(0.5, boltR * 0.26);
        const turns = 5;
        const steps = turns * 12;
        const pts: string[] = [];
        for (let k = 0; k <= steps; k++) {
          const u = k / steps;
          const ang = u * turns * Math.PI * 2;
          const px = spStart + u * (spEnd - spStart);
          const py = by + coilR * Math.cos(ang);
          const pz = loopZ + coilR * Math.sin(ang);
          pts.push(`(${f(px)},${f(py)},${f(pz)})`);
        }
        if (idx === 0) {
          lines.push(`_tbc_wring = [(${f(wireR)}*cos(2*pi*i/10), ${f(wireR)}*sin(2*pi*i/10)) for i in range(10)]`);
        }
        lines.push(
          `tbc_spret_l_${tag} = cyl(${f(coilR + wireR * 1.05)}, ${f(retT)}, segs=28) | rot(0,90,0) | move(${f(spStart - retT / 2)},${f(by)},${f(loopZ)}) | ${hardwareMat}`,
          `tbc_spret_r_${tag} = cyl(${f(coilR + wireR * 1.05)}, ${f(retT)}, segs=28) | rot(0,90,0) | move(${f(spEnd + retT / 2)},${f(by)},${f(loopZ)}) | ${hardwareMat}`,
          `tbc_spring_${tag} = sweep(_tbc_wring, [${pts.join(", ")}]) | ${hardwareMat}`
        );
      }
    }
  });

  return { code: lines.join("\n") };
}

function translateEarthClamp(values: any) {
  const rodDia = parseNum(values?.rodDia);
  const legLen = parseNum(values?.legLength);
  const boltDia = parseNum(values?.boltDiameter);
  const wayMatch = String(values?.way || "").trim().toUpperCase().match(/^(\d+)/);
  const wayCount = wayMatch ? parseInt(wayMatch[1], 10) : 0;

  if (rodDia === null || rodDia <= 0) return { error: "size missing: rod diameter" };
  if (legLen === null || legLen <= 0) return { error: "size missing: leg length" };
  if (boltDia === null || boltDia <= 0) return { error: "size missing: bolt diameter" };
  if (!wayCount || wayCount <= 0) return { error: "size missing: way count" };

  const d = boltDia;
  const r = d / 2;
  const P = PITCH[d] || d * 0.15;
  const coreR = Math.max(0.2, r - 0.55 * P);
  const nutS = WRENCH[d] || d * 1.5;

  // Dynamic width accommodates both the earth rod and all parallel cable grooves between legs
  const grooveR = Math.max(3.2, Math.min(5.5, rodDia * 0.28));
  const grooveGap = Math.max(3, d * 0.35);
  const groovesSpan = wayCount * (2 * grooveR) + Math.max(0, wayCount - 1) * grooveGap;
  const innerWidth = Math.max(
    rodDia + Math.max(2, d * 0.3),
    groovesSpan + Math.max(4, d * 0.5),
    d * 1.6
  );
  const rMid = innerWidth / 2 + r; // strictly >= 1.3 * d (smooth miter-free sweep)

  const plateT = Math.max(4, Math.min(10, d * 0.65));
  const plateW = Math.max(2 * rMid + nutS + Math.max(4, d * 0.5), 2 * rMid + d * 2.2);
  const plateD = Math.max(d * 2.4, nutS * 1.15, 18);

  const saddleDepth = Math.min(plateT * 0.42, rodDia * 0.25);
  const grooveGapPlate = Math.max(1.5, grooveR * 0.35);
  const washH = Math.max(1.6, d * 0.24);
  const nutH = Math.max(4, d * 0.8);
  const minProtrusion = Math.max(2 * P, d * 0.4);

  const uDrop = Math.max(r + rMid + Math.max(1.5, d * 0.2), d + rodDia - saddleDepth);
  const minLen = uDrop + plateT + grooveGapPlate + plateT + washH + nutH + minProtrusion;
  if (legLen < minLen) {
    return {
      error: "leg length too short for " + wayCount + "WAY earth clamp (rod " + rodDia + " mm, M" + d + "): minimum " + Math.ceil(minLen) + " mm"
    };
  }

  // Exact vertical stack from outer top of U curve (z = legLen) down to bottom of threads (z = 0)
  const zArchCenter = legLen - r - rMid;
  const zRodCenter = legLen - d - rodDia / 2;
  const zRodBottom = zRodCenter - rodDia / 2;
  const zUpperTop = Math.min(zRodBottom + saddleDepth, zArchCenter - Math.max(1.5, d * 0.2));
  const zUpperBot = zUpperTop - plateT;
  const zLowerTop = zUpperBot - grooveGapPlate;
  const zLowerBot = zLowerTop - plateT;
  const zWashBot = zLowerBot - washH;
  const zNutBot = zWashBot - nutH;

  const zThreadTop = Math.min(zArchCenter - 1, Math.max(zLowerTop + 2 * P, zNutBot + (legLen - zNutBot) * 0.45));
  const turns = Math.min(60, Math.max(2, Math.floor(zThreadTop / P)));
  const T = turns * P;
  const plainStartZ = Math.max(0.2, T - Math.min(0.25, P * 0.2));

  const formatPath = (rawPts: [number, number, number][]): string => {
    const clean: [number, number, number][] = [];
    for (const p of rawPts) {
      if (clean.length === 0) {
        clean.push(p);
      } else {
        const prev = clean[clean.length - 1];
        if (Math.hypot(p[0] - prev[0], p[1] - prev[1], p[2] - prev[2]) > 1e-3) {
          clean.push(p);
        }
      }
    }
    return clean.map(([x, y, z]) => `(${f(x)},${f(y)},${f(z)})`).join(", ");
  };

  const cuMat = `mat("copper", color=(0.82,0.44,0.25), metallic=0.92, roughness=0.28)`;
  const brassMat = `mat("brass", color=(0.83,0.67,0.28), metallic=0.88, roughness=0.32)`;
  const washMat = `mat("washer", color=(0.76,0.78,0.80), metallic=0.90, roughness=0.30)`;
  const rodMat = `mat("earth_rod", color=(0.68,0.42,0.28), metallic=0.85, roughness=0.35, opacity=0.38)`;

  const lines: string[] = [`units("mm")`];
  lines.push(`def _ec_ring(r, n=24) = [(r*cos(2*pi*i/n), r*sin(2*pi*i/n)) for i in range(n)]`);

  // Smooth U-bolt arch path with no short or duplicate segments
  const nArc = 20;
  const uPts: [number, number, number][] = [];
  const straightRise = zArchCenter - plainStartZ;
  const includeLegs = straightRise >= 0.75 * d;
  if (includeLegs) {
    uPts.push([-rMid, 0, plainStartZ]);
  }
  for (let i = 0; i <= nArc; i++) {
    const a = Math.PI - (Math.PI * i) / nArc;
    uPts.push([rMid * Math.cos(a), 0, zArchCenter + rMid * Math.sin(a)]);
  }
  if (includeLegs) {
    uPts.push([rMid, 0, plainStartZ]);
  }

  lines.push(`_u_arch = sweep(_ec_ring(${f(r)}), [${formatPath(uPts)}])`);
  lines.push(`_thd_base = thread(${f(coreR)}, ${f(r)}, ${f(P)}, ${turns}, segs=28) | align_z0(0)`);
  lines.push(`_thd_l = _thd_base | move(${f(-rMid)},0,0)`);
  lines.push(`_thd_r = _thd_base | move(${f(rMid)},0,0)`);

  if (!includeLegs) {
    const legH = Math.max(0.25, zArchCenter - plainStartZ);
    lines.push(`_leg_l = cyl(${f(r)}, ${f(legH)}, segs=32, at=(${f(-rMid)},0,${f(plainStartZ + legH / 2)}))`);
    lines.push(`_leg_r = cyl(${f(r)}, ${f(legH)}, segs=32, at=(${f(rMid)},0,${f(plainStartZ + legH / 2)}))`);
    lines.push(`ubolt = _u_arch | add(_leg_l) | add(_leg_r) | add(_thd_l) | add(_thd_r) | ${cuMat}`);
  } else {
    lines.push(`ubolt = _u_arch | add(_thd_l) | add(_thd_r) | ${cuMat}`);
  }

  // Two brass clamping plates with through-holes for U-bolt legs, top saddle for earth rod, and cable grooves between plates
  const holeR = r + 0.35;
  const groovePitch = 2 * grooveR + grooveGap;
  const grooveCenterZ = (zUpperBot + zLowerTop) / 2;
  const cutterLen = plateD + 4;

  const upperMidZ = (zUpperTop + zUpperBot) / 2;
  const lowerMidZ = (zLowerTop + zLowerBot) / 2;

  lines.push(`_up_raw = box(${f(plateW)}, ${f(plateD)}, ${f(plateT)}, at=(0,0,${f(upperMidZ)}))`);
  lines.push(`_lo_raw = box(${f(plateW)}, ${f(plateD)}, ${f(plateT)}, at=(0,0,${f(lowerMidZ)}))`);
  lines.push(`_hole_l = cyl(${f(holeR)}, ${f(plateT * 2 + grooveGapPlate + 6)}, segs=24, at=(${f(-rMid)},0,${f((zUpperTop + zLowerBot) / 2)}))`);
  lines.push(`_hole_r = cyl(${f(holeR)}, ${f(plateT * 2 + grooveGapPlate + 6)}, segs=24, at=(${f(rMid)},0,${f((zUpperTop + zLowerBot) / 2)}))`);
  lines.push(`_saddle = cyl(${f(rodDia / 2 + 0.25)}, ${f(cutterLen)}, segs=32) | rot(90,0,0) | move(0,0,${f(zRodCenter)})`);

  let upperExpr = `_up_raw | cut(_hole_l) | cut(_hole_r) | cut(_saddle)`;
  let lowerExpr = `_lo_raw | cut(_hole_l) | cut(_hole_r)`;

  for (let i = 0; i < wayCount; i++) {
    const gx = (i - (wayCount - 1) / 2) * groovePitch;
    lines.push(`_grv_${i} = cyl(${f(grooveR)}, ${f(cutterLen)}, segs=24) | rot(90,0,0) | move(${f(gx)},0,${f(grooveCenterZ)})`);
    upperExpr += ` | cut(_grv_${i})`;
    lowerExpr += ` | cut(_grv_${i})`;
  }

  lines.push(`upper_plate = ${upperExpr} | ${brassMat}`);
  lines.push(`lower_plate = ${lowerExpr} | ${brassMat}`);

  // Translucent reference earth rod sitting inside the U and curved saddle
  const refRodLen = plateD + Math.max(12, rodDia * 0.9);
  lines.push(`earth_rod = cyl(${f(rodDia / 2)}, ${f(refRodLen)}, segs=32) | rot(90,0,0) | move(0,0,${f(zRodCenter)}) | ${rodMat}`);

  // Lock washer and copper hex nut on each leg under lower plate
  const washRo = d * 0.92;
  const washRi = r + 0.25;
  const nutR = nutS / Math.sqrt(3);
  const slitW = Math.max(0.8, d * 0.14);

  for (const [side, sx] of [["l", -rMid], ["r", rMid]] as [string, number][]) {
    lines.push(`_wslit_${side} = box(${f(washRo + 1)}, ${f(slitW)}, ${f(washH + 1)}, at=(${f(sx + washRo * 0.6)},0,${f(zWashBot + washH / 2)}))`);
    lines.push(`washer_${side} = pipe(${f(washRo)}, ${f(washRi)}, ${f(washH)}, segs=32, at=(${f(sx)},0,${f(zWashBot + washH / 2)})) | cut(_wslit_${side}) | ${washMat}`);
    lines.push(`_nround_${side} = revolve([(0,${f(zNutBot)}), (${f(nutS * 0.48)},${f(zNutBot)}), (${f(nutR + 0.05)},${f(zNutBot + nutH * 0.14)}), (${f(nutR + 0.05)},${f(zNutBot + nutH * 0.86)}), (${f(nutS * 0.48)},${f(zWashBot)}), (0,${f(zWashBot)})], segs=48) | move(${f(sx)},0,0)`);
    lines.push(`_nhex_${side} = cyl(${f(nutR)}, ${f(nutH)}, segs=6, at=(${f(sx)},0,${f(zNutBot + nutH / 2)})) | intersect(_nround_${side})`);
    lines.push(`_nbore_${side} = cyl(${f(r + 0.1)}, ${f(nutH + 0.6)}, segs=24, at=(${f(sx)},0,${f(zNutBot + nutH / 2)}))`);
    lines.push(`nut_${side} = _nhex_${side} | cut(_nbore_${side}) | ${cuMat}`);
  }

  return { code: lines.join("\n") };
}
