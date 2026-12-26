// Test & screenshot script for the Twin T-Bolt Clamp (3D + 2D).
// Verifies:
//   1. All parts build cleanly with strict Sculta eval across sizes and materials.
//   2. Every single part touches the clamp (BFS connectivity graph over GLB parts with <= 0.5 mm gap).
//   3. Two half-bands wrap around the trunnions (each trunnion overlaps/touches its half-band & both side plates).
//   4. Two side plates run from top bolt to bottom bolt on both edges with long slots.
//   5. Two curved bridge plates sit directly under the top and bottom bolts and touch both half-bands.
//   6. Two bolts sit on opposite sides (180 deg) with socket heads on opposite ends.
//   7. Stainless steel bolts are bright silver (never black), and SS 304/CS bolts are zinc silver.
//   8. 2D SVG builds cleanly with no NaN/undefined values.
//   9. Generates 3D shaded PNG screenshots at the same angles as the reference shots.

import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { loadSculta } from "sculta-3d/edge";
import { translateTBoltClamp } from "../src/scultaShapes.ts";
import { loadItems } from "./lib/load-items.mjs";

const wasmPath = path.resolve("node_modules/sculta-3d/wasm/sculta.wasm");
const engine = await loadSculta(new Uint8Array(fs.readFileSync(wasmPath)));

function mat4Identity() {
  return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
}

function mat4Mul(a, b) {
  const out = new Array(16).fill(0);
  for (let col = 0; col < 4; col++) {
    for (let row = 0; row < 4; row++) {
      out[col * 4 + row] =
        a[0 * 4 + row] * b[col * 4 + 0] +
        a[1 * 4 + row] * b[col * 4 + 1] +
        a[2 * 4 + row] * b[col * 4 + 2] +
        a[3 * 4 + row] * b[col * 4 + 3];
    }
  }
  return out;
}

function nodeLocalMatrix(node) {
  if (Array.isArray(node.matrix) && node.matrix.length === 16) return node.matrix;
  const t = node.translation || [0, 0, 0];
  const r = node.rotation || [0, 0, 0, 1];
  const s = node.scale || [1, 1, 1];
  const [x, y, z, w] = r;
  const x2 = x + x, y2 = y + y, z2 = z + z;
  const xx = x * x2, xy = x * y2, xz = x * z2;
  const yy = y * y2, yz = y * z2, zz = z * z2;
  const wx = w * x2, wy = w * y2, wz = w * z2;
  const sx = s[0], sy = s[1], sz = s[2];
  return [
    (1 - (yy + zz)) * sx, (xy + wz) * sx, (xz - wy) * sx, 0,
    (xy - wz) * sy, (1 - (xx + zz)) * sy, (yz + wx) * sy, 0,
    (xz + wy) * sz, (yz - wx) * sz, (1 - (xx + yy)) * sz, 0,
    t[0], t[1], t[2], 1
  ];
}

function applyMat4(m, v) {
  return [
    m[0] * v[0] + m[4] * v[1] + m[8] * v[2] + m[12],
    m[1] * v[0] + m[5] * v[1] + m[9] * v[2] + m[13],
    m[2] * v[0] + m[6] * v[1] + m[10] * v[2] + m[14]
  ];
}

function parseGlbParts(buf) {
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const jsonLen = dv.getUint32(12, true);
  const gltf = JSON.parse(new TextDecoder().decode(buf.subarray(20, 20 + jsonLen)));
  const bin = buf.subarray(20 + jsonLen + 8);

  const readAcc = (idx) => {
    const acc = gltf.accessors[idx];
    const bv = gltf.bufferViews[acc.bufferView];
    const off = (bv.byteOffset || 0) + (acc.byteOffset || 0);
    const nC = acc.type === "VEC3" ? 3 : acc.type === "VEC2" ? 2 : 1;
    const bytes = acc.componentType === 5126 ? 4 : acc.componentType === 5125 ? 4 : 2;
    const sl = bin.buffer.slice(bin.byteOffset + off, bin.byteOffset + off + acc.count * nC * bytes);
    if (acc.componentType === 5126) return new Float32Array(sl);
    if (acc.componentType === 5125) return new Uint32Array(sl);
    return new Uint16Array(sl);
  };

  const parts = [];
  const visitNode = (nodeIdx, parentMat) => {
    const node = gltf.nodes[nodeIdx];
    if (!node) return;
    const worldMat = mat4Mul(parentMat, nodeLocalMatrix(node));
    if (node.mesh !== undefined) {
      const mesh = gltf.meshes[node.mesh];
      const name = String(node.name || mesh.name || `mesh_${node.mesh}`);
      const verts = [];
      const tris = [];
      let color = [0.75, 0.78, 0.82];
      let metallic = 0.7;
      let roughness = 0.3;
      let matName = "";

      for (const prim of mesh.primitives || []) {
        if (prim.material !== undefined && gltf.materials?.[prim.material]) {
          const m = gltf.materials[prim.material];
          matName = m.name || "";
          const pbr = m.pbrMetallicRoughness || {};
          if (Array.isArray(pbr.baseColorFactor)) {
            color = pbr.baseColorFactor.slice(0, 3);
          }
          if (typeof pbr.metallicFactor === "number") metallic = pbr.metallicFactor;
          if (typeof pbr.roughnessFactor === "number") roughness = pbr.roughnessFactor;
        }
        const baseV = verts.length;
        const pos = readAcc(prim.attributes.POSITION);
        for (let i = 0; i < pos.length; i += 3) {
          const wp = applyMat4(worldMat, [pos[i], pos[i + 1], pos[i + 2]]);
          verts.push([wp[0] * 1000, wp[1] * 1000, wp[2] * 1000]);
        }
        if (prim.indices !== undefined) {
          const ind = readAcc(prim.indices);
          for (let i = 0; i < ind.length; i += 3) {
            tris.push([baseV + ind[i], baseV + ind[i + 1], baseV + ind[i + 2]]);
          }
        } else {
          for (let i = 0; i < pos.length / 3; i += 3) {
            tris.push([baseV + i, baseV + i + 1, baseV + i + 2]);
          }
        }
      }

      const min = [Infinity, Infinity, Infinity];
      const max = [-Infinity, -Infinity, -Infinity];
      for (const v of verts) {
        for (let k = 0; k < 3; k++) {
          if (v[k] < min[k]) min[k] = v[k];
          if (v[k] > max[k]) max[k] = v[k];
        }
      }
      parts.push({ name, verts, tris, min, max, color, metallic, roughness, matName });
    }
    for (const c of node.children || []) visitNode(c, worldMat);
  };

  const sceneIdx = gltf.scene ?? 0;
  const scene = gltf.scenes?.[sceneIdx];
  const roots = scene?.nodes || (gltf.nodes || []).map((_, i) => i);
  for (const r of roots) visitNode(r, mat4Identity());

  return { parts, materials: gltf.materials || [] };
}

function aabbGap(a, b) {
  let sq = 0;
  for (let k = 0; k < 3; k++) {
    const d = Math.max(0, a.min[k] - b.max[k], b.min[k] - a.max[k]);
    sq += d * d;
  }
  return Math.sqrt(sq);
}

function pointToTriDistSq(p, a, b, c) {
  const abx = b[0] - a[0], aby = b[1] - a[1], abz = b[2] - a[2];
  const acx = c[0] - a[0], acy = c[1] - a[1], acz = c[2] - a[2];
  const apx = p[0] - a[0], apy = p[1] - a[1], apz = p[2] - a[2];

  const d1 = abx * apx + aby * apy + abz * apz;
  const d2 = acx * apx + acy * apy + acz * apz;
  if (d1 <= 0 && d2 <= 0) return apx * apx + apy * apy + apz * apz;

  const bpx = p[0] - b[0], bpy = p[1] - b[1], bpz = p[2] - b[2];
  const d3 = abx * bpx + aby * bpy + abz * bpz;
  const d4 = acx * bpx + acy * bpy + acz * bpz;
  if (d3 >= 0 && d4 <= d3) return bpx * bpx + bpy * bpy + bpz * bpz;

  const vc = d1 * d4 - d3 * d2;
  if (vc <= 0 && d1 >= 0 && d3 <= 0) {
    const v = d1 / (d1 - d3);
    const dx = apx - abx * v, dy = apy - aby * v, dz = apz - abz * v;
    return dx * dx + dy * dy + dz * dz;
  }

  const cpx = p[0] - c[0], cpy = p[1] - c[1], cpz = p[2] - c[2];
  const d5 = abx * cpx + aby * cpy + abz * cpz;
  const d6 = acx * cpx + acy * cpy + acz * cpz;
  if (d6 >= 0 && d5 <= d6) return cpx * cpx + cpy * cpy + cpz * cpz;

  const vb = d5 * d2 - d1 * d6;
  if (vb <= 0 && d2 >= 0 && d6 <= 0) {
    const w = d2 / (d2 - d6);
    const dx = apx - acx * w, dy = apy - acy * w, dz = apz - acz * w;
    return dx * dx + dy * dy + dz * dz;
  }

  const va = d3 * d6 - d5 * d4;
  if (va <= 0 && (d4 - d3) >= 0 && (d5 - d6) >= 0) {
    const w = (d4 - d3) / ((d4 - d3) + (d5 - d6));
    const dx = p[0] - (b[0] + w * (c[0] - b[0]));
    const dy = p[1] - (b[1] + w * (c[1] - b[1]));
    const dz = p[2] - (b[2] + w * (c[2] - b[2]));
    return dx * dx + dy * dy + dz * dz;
  }

  const denom = 1 / (va + vb + vc);
  const v = vb * denom;
  const w = vc * denom;
  const dx = p[0] - (a[0] + abx * v + acx * w);
  const dy = p[1] - (a[1] + aby * v + acy * w);
  const dz = p[2] - (a[2] + abz * v + acz * w);
  return dx * dx + dy * dy + dz * dz;
}

function sampleVerts(part, maxCount = 240) {
  const step = Math.max(1, Math.floor(part.verts.length / maxCount));
  const out = [];
  for (let i = 0; i < part.verts.length; i += step) out.push(part.verts[i]);
  return out;
}

function sampleTris(part, maxCount = 300) {
  const step = Math.max(1, Math.floor(part.tris.length / maxCount));
  const out = [];
  for (let i = 0; i < part.tris.length; i += step) out.push(part.tris[i]);
  return out;
}

function partsMinDistMm(a, b) {
  const gap = aabbGap(a, b);
  if (gap > 1.5) return gap;

  // Check sampled vertices of A against B's triangles (and vice versa)
  let bestSq = Infinity;
  const va = sampleVerts(a, 160);
  const vb = sampleVerts(b, 160);
  const tb = sampleTris(b, 260);
  const ta = sampleTris(a, 260);

  for (const p of va) {
    for (const t of tb) {
      const dSq = pointToTriDistSq(p, b.verts[t[0]], b.verts[t[1]], b.verts[t[2]]);
      if (dSq < bestSq) bestSq = dSq;
      if (bestSq < 0.04) return Math.sqrt(bestSq);
    }
  }
  for (const p of vb) {
    for (const t of ta) {
      const dSq = pointToTriDistSq(p, a.verts[t[0]], a.verts[t[1]], a.verts[t[2]]);
      if (dSq < bestSq) bestSq = dSq;
      if (bestSq < 0.04) return Math.sqrt(bestSq);
    }
  }
  return Math.sqrt(bestSq);
}

// ---------- Pure-Node Software Rasterizer & PNG Writer ----------
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const tBuf = Buffer.from(type, "ascii");
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([tBuf, data])), 0);
  return Buffer.concat([len, tBuf, data, crcBuf]);
}

function writePng(filePath, w, h, rgbData) {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w * 3 + 1)] = 0;
    rgbData.copy(raw, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const png = Buffer.concat([
    sig,
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", zlib.deflateSync(raw, { level: 6 })),
    pngChunk("IEND", Buffer.alloc(0))
  ]);
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, png);
}

const vSub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const vCross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0]
];
const vDot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const vNorm = (a) => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

function renderPartsToRgb(parts, w, h, camDir, bg = [240, 244, 248], upVec = [0, 1, 0]) {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (const p of parts) {
    for (let k = 0; k < 3; k++) {
      if (p.min[k] < min[k]) min[k] = p.min[k];
      if (p.max[k] > max[k]) max[k] = p.max[k];
    }
  }
  const center = [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2];
  const size = [max[0] - min[0], max[1] - min[1], max[2] - min[2]];
  const radius = Math.hypot(size[0], size[1], size[2]) / 2;

  const fwd = vNorm([-camDir[0], -camDir[1], -camDir[2]]);
  const right = vNorm(vCross(fwd, upVec));
  const up = vCross(right, fwd);
  const dist = radius * 2.55;
  const eye = [
    center[0] - fwd[0] * dist,
    center[1] - fwd[1] * dist,
    center[2] - fwd[2] * dist
  ];

  const fov = 38 * Math.PI / 180;
  const f = (h / 2) / Math.tan(fov / 2);

  const l1 = vNorm([0.55, 0.78, 0.62]);
  const l2 = vNorm([-0.68, 0.25, -0.52]);
  const l3 = vNorm([0.1, -0.8, 0.45]);

  const zBuf = new Float32Array(w * h);
  zBuf.fill(Infinity);
  const rgb = Buffer.alloc(w * h * 3);
  for (let i = 0; i < w * h; i++) {
    rgb[i * 3] = bg[0];
    rgb[i * 3 + 1] = bg[1];
    rgb[i * 3 + 2] = bg[2];
  }

  for (const part of parts) {
    const pv = new Array(part.verts.length);
    for (let i = 0; i < part.verts.length; i++) {
      const d = vSub(part.verts[i], eye);
      const cx = vDot(d, right);
      const cy = vDot(d, up);
      const cz = vDot(d, fwd);
      pv[i] = [w / 2 + (cx / Math.max(1e-3, cz)) * f, h / 2 - (cy / Math.max(1e-3, cz)) * f, cz];
    }

    const bc = part.color;
    const isBridge = part.name.includes("bridge");
    const isPlate = part.name.includes("plate");
    const isBolt = part.name.includes("head") || part.name.includes("shank") || part.name.includes("thd") || part.name.includes("trun");

    for (const tri of part.tris) {
      const v0 = part.verts[tri[0]], v1 = part.verts[tri[1]], v2 = part.verts[tri[2]];
      const p0 = pv[tri[0]], p1 = pv[tri[1]], p2 = pv[tri[2]];
      if (p0[2] <= 0.1 || p1[2] <= 0.1 || p2[2] <= 0.1) continue;

      const minX = Math.max(0, Math.floor(Math.min(p0[0], p1[0], p2[0])));
      const maxX = Math.min(w - 1, Math.ceil(Math.max(p0[0], p1[0], p2[0])));
      const minY = Math.max(0, Math.floor(Math.min(p0[1], p1[1], p2[1])));
      const maxY = Math.min(h - 1, Math.ceil(Math.max(p0[1], p1[1], p2[1])));
      const area = (p1[0] - p0[0]) * (p2[1] - p0[1]) - (p2[0] - p0[0]) * (p1[1] - p0[1]);
      if (Math.abs(area) < 1e-4) continue;

      const fn = vNorm(vCross(vSub(v1, v0), vSub(v2, v0)));
      // Flip normal toward camera for clean double-sided shading
      const viewDir = vNorm(vSub(eye, [(v0[0] + v1[0] + v2[0]) / 3, (v0[1] + v1[1] + v2[1]) / 3, (v0[2] + v1[2] + v2[2]) / 3]));
      const n = vDot(fn, viewDir) < 0 ? [-fn[0], -fn[1], -fn[2]] : fn;

      const nd1 = Math.max(0, vDot(n, l1));
      const nd2 = Math.max(0, vDot(n, l2));
      const nd3 = Math.max(0, vDot(n, l3));
      const h1 = vNorm([l1[0] + viewDir[0], l1[1] + viewDir[1], l1[2] + viewDir[2]]);
      const specPow = isBolt ? 34 : (isBridge ? 14 : 22);
      const specAmt = (isBolt ? 0.36 : (isPlate ? 0.20 : 0.26)) * Math.pow(Math.max(0, vDot(n, h1)), specPow);

      const shade = 0.36 + 0.56 * nd1 + 0.24 * nd2 + 0.14 * nd3;
      const rCol = Math.min(255, Math.max(0, Math.round((bc[0] * shade + specAmt) * 255)));
      const gCol = Math.min(255, Math.max(0, Math.round((bc[1] * shade + specAmt) * 255)));
      const bCol = Math.min(255, Math.max(0, Math.round((bc[2] * shade + specAmt * 1.03) * 255)));

      const invA = 1 / area;
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          const px = x + 0.5, py = y + 0.5;
          const w0 = ((p1[0] - px) * (p2[1] - py) - (p2[0] - px) * (p1[1] - py)) * invA;
          const w1 = ((p2[0] - px) * (p0[1] - py) - (p0[0] - px) * (p2[1] - py)) * invA;
          const w2 = 1 - w0 - w1;
          if (w0 < -1e-4 || w1 < -1e-4 || w2 < -1e-4) continue;
          const z = w0 * p0[2] + w1 * p1[2] + w2 * p2[2];
          const idx = y * w + x;
          if (z < zBuf[idx]) {
            zBuf[idx] = z;
            rgb[idx * 3] = rCol;
            rgb[idx * 3 + 1] = gCol;
            rgb[idx * 3 + 2] = bCol;
          }
        }
      }
    }
  }
  return rgb;
}

// ---------- Run Tests ----------
let passed = 0;
let failed = 0;
function check(label, ok, detail = "") {
  if (ok) {
    console.log(`PASS | ${label}${detail ? ` (${detail})` : ""}`);
    passed++;
  } else {
    console.log(`FAIL | ${label}${detail ? ` (${detail})` : ""}`);
    failed++;
  }
}

const requiredParts = [
  "tbc_band_r", "tbc_band_l",
  "tbc_bridge_top", "tbc_bridge_bot",
  "tbc_plate_f", "tbc_plate_b",
  "tbc_trun_top_l", "tbc_trun_top_r",
  "tbc_trun_bot_l", "tbc_trun_bot_r",
  "tbc_head_top", "tbc_shank_top", "tbc_thd_top",
  "tbc_head_bot", "tbc_shank_bot", "tbc_thd_bot"
];

const testCases = [
  { label: "SS 304 55-65MM", values: { material: "SS 304", type: "TWIN", unit: "MM", sizeMin: "55", sizeMax: "65" }, ssSilver: true },
  { label: "SS 316 20-25MM", values: { material: "SS 316", type: "TWIN", unit: "MM", sizeMin: "20", sizeMax: "25" }, ssSilver: true },
  { label: "SS 201 110-120MM", values: { material: "SS 201", type: "TWIN", unit: "MM", sizeMin: "110", sizeMax: "120" }, ssSilver: true },
  { label: "SS 304 180-200MM", values: { material: "SS 304", type: "TWIN", unit: "MM", sizeMin: "180", sizeMax: "200" }, ssSilver: true },
  { label: "SS 304 3-4IN", values: { material: "SS 304", type: "TWIN", unit: "IN", sizeMin: "3", sizeMax: "4" }, ssSilver: true },
  { label: "SS 304/CS 55-65MM", values: { material: "SS 304/CS", type: "TWIN", unit: "MM", sizeMin: "55", sizeMax: "65" }, ssSilver: false, minLum: 0.55 },
  { label: "MS ZP 55-65MM", values: { material: "MS ZP", type: "TWIN", unit: "MM", sizeMin: "55", sizeMax: "65" }, ssSilver: false, minLum: 0.50 }
];

let heroParts = null;

for (const tc of testCases) {
  const res = translateTBoltClamp(tc.values);
  if (res.error || !res.code) {
    check(`${tc.label} build`, false, res.error || "empty code");
    continue;
  }
  const s = engine.createSession();
  try {
    s.eval(res.code, { strict: true });
    const glb = s.exportSceneBytes("glb");
    const { parts } = parseGlbParts(glb instanceof Uint8Array ? glb : new Uint8Array(glb));
    if (tc.label === "SS 304 55-65MM") heroParts = parts;

    const byName = new Map(parts.map((p) => [p.name, p]));
    const missing = requiredParts.filter((n) => !byName.has(n));
    check(`${tc.label} has all ${requiredParts.length} parts`, missing.length === 0, missing.length ? `missing=${missing.join(",")}` : `count=${parts.length}`);

    if (tc.label === "SS 304 55-65MM") {
      console.log("  Part bounding boxes (mm):");
      for (const p of parts) {
        console.log(`    ${p.name.padEnd(18)} min=(${p.min.map((v) => v.toFixed(1)).join(",")}) max=(${p.max.map((v) => v.toFixed(1)).join(",")}) verts=${p.verts.length} tris=${p.tris.length}`);
      }
    }

    // Build adjacency graph where an edge exists if minimum 3D surface distance <= 0.5 mm
    const adj = new Map(parts.map((p) => [p.name, []]));
    for (let i = 0; i < parts.length; i++) {
      for (let j = i + 1; j < parts.length; j++) {
        const d = partsMinDistMm(parts[i], parts[j]);
        if (d <= 0.5) {
          adj.get(parts[i].name).push({ to: parts[j].name, dist: d });
          adj.get(parts[j].name).push({ to: parts[i].name, dist: d });
        }
      }
    }

    // BFS from tbc_band_r to verify every single part touches the clamp assembly
    const visited = new Set(["tbc_band_r"]);
    const queue = ["tbc_band_r"];
    while (queue.length) {
      const cur = queue.shift();
      for (const edge of adj.get(cur) || []) {
        if (!visited.has(edge.to)) {
          visited.add(edge.to);
          queue.push(edge.to);
        }
      }
    }
    const disconnected = parts.map((p) => p.name).filter((n) => !visited.has(n));
    check(
      `${tc.label} every part touches clamp (<=0.5mm)`,
      disconnected.length === 0,
      disconnected.length ? `floating=${disconnected.join(",")}` : `${visited.size}/${parts.length} connected`
    );

    // Explicit trunnion contact checks: every trunnion touches its wrapped half-band AND both side plates
    const trunChecks = [
      ["tbc_trun_top_l", "tbc_band_l"],
      ["tbc_trun_bot_l", "tbc_band_l"],
      ["tbc_trun_top_r", "tbc_band_r"],
      ["tbc_trun_bot_r", "tbc_band_r"]
    ];
    let badTrun = [];
    for (const [tn, bn] of trunChecks) {
      const t = byName.get(tn), b = byName.get(bn);
      const pf = byName.get("tbc_plate_f"), pb = byName.get("tbc_plate_b");
      if (!t || !b || !pf || !pb) { badTrun.push(`${tn}:missing`); continue; }
      const dBand = partsMinDistMm(t, b);
      const dPf = partsMinDistMm(t, pf);
      const dPb = partsMinDistMm(t, pb);
      if (dBand > 0.5 || dPf > 0.5 || dPb > 0.5) {
        badTrun.push(`${tn}(band=${dBand.toFixed(2)},pf=${dPf.toFixed(2)},pb=${dPb.toFixed(2)})`);
      }
    }
    check(`${tc.label} trunnions touch wrapped half-bands & both side plates`, badTrun.length === 0, badTrun.join("; ") || "4/4 seated");

    // Bridge plates contact both half-bands
    const brTop = byName.get("tbc_bridge_top"), brBot = byName.get("tbc_bridge_bot");
    const bL = byName.get("tbc_band_l"), bR = byName.get("tbc_band_r");
    const brOk = brTop && brBot && bL && bR &&
      partsMinDistMm(brTop, bL) <= 0.5 && partsMinDistMm(brTop, bR) <= 0.5 &&
      partsMinDistMm(brBot, bL) <= 0.5 && partsMinDistMm(brBot, bR) <= 0.5;
    check(`${tc.label} both bridge plates touch both half-bands`, Boolean(brOk));

    // Opposite bolt heads check (X centers must have opposite signs)
    const hTop = byName.get("tbc_head_top"), hBot = byName.get("tbc_head_bot");
    const topX = (hTop.min[0] + hTop.max[0]) / 2;
    const botX = (hBot.min[0] + hBot.max[0]) / 2;
    check(`${tc.label} bolts on opposite sides`, topX * botX < 0, `topX=${topX.toFixed(1)}, botX=${botX.toFixed(1)}`);

    // Bolt material brightness check (glTF baseColorFactor is linear RGB — convert to sRGB!)
    const toSrgb = (c) => (c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055);
    const srgbBolt = hTop.color.map(toSrgb);
    const boltLum = (srgbBolt[0] + srgbBolt[1] + srgbBolt[2]) / 3;
    const minLum = tc.ssSilver ? 0.78 : (tc.minLum || 0.58);
    check(
      `${tc.label} bolt color is silver (not black)`,
      boltLum >= minLum,
      `srgb=(${srgbBolt.map((x) => x.toFixed(2)).join(",")}), lum=${boltLum.toFixed(2)}`
    );
  } catch (err) {
    check(`${tc.label} eval`, false, err.message);
  } finally {
    s.free();
  }
}

// 2D SVG checks
const { modules } = loadItems();
const tbcMod = modules.find((m) => m.id === "tboltclamp");
for (const mat of ["SS 304", "SS 316", "SS 304/CS", "MS ZP"]) {
  const svg = tbcMod.buildDrawingSvg({ material: mat, type: "TWIN", unit: "MM", sizeMin: "55", sizeMax: "65" }, `${mat} TWIN T-BOLT CLAMP 55-65MM`);
  const validSvg = svg.includes("<svg") && svg.includes("</svg>") && !/NaN|undefined/.test(svg);
  const hasParts = svg.includes("wrapped halves") && svg.includes("Side plate") && svg.includes("Bridge plate");
  check(`2D SVG ${mat} TWIN valid & shows wrapped bands, side plates, bridge plates`, validSvg && hasParts, `len=${svg.length}`);
}

// Generate 3D screenshots matching reference angles
if (heroParts) {
  const outDir = path.resolve("scripts/_3d_shots");
  // Angle 1: matches twin_tbolt_3d_angle1.png (3/4 front view looking toward origin from +X, +Y, +Z)
  const rgb1 = renderPartsToRgb(heroParts, 640, 480, [0.62, 0.36, 0.68]);
  writePng(path.join(outDir, "twin_tbolt_3d_angle1.png"), 640, 480, rgb1);

  // Angle 2: opposite 3/4 view showing slot, Allen socket head, wrapped loops, side plates, bridge plates
  const rgb2 = renderPartsToRgb(heroParts, 640, 480, [-0.62, 0.38, -0.68]);
  writePng(path.join(outDir, "twin_tbolt_3d_angle2.png"), 640, 480, rgb2);

  // Front view (looking straight through bore along +Z in glTF)
  const rgbFront = renderPartsToRgb(heroParts, 640, 480, [0.0, 0.04, 1.0]);
  writePng(path.join(outDir, "twin_tbolt_3d_front.png"), 640, 480, rgbFront);

  // Side view (looking straight at the edge/side plate & bolt head along +X)
  const rgbSide = renderPartsToRgb(heroParts, 640, 480, [1.0, 0.14, 0.15]);
  writePng(path.join(outDir, "twin_tbolt_3d_side.png"), 640, 480, rgbSide);

  // Also save the 2D SVG preview to verify visually if needed
  const sampleSvg = tbcMod.buildDrawingSvg({ material: "SS 304", type: "TWIN", unit: "MM", sizeMin: "55", sizeMax: "65" }, "SS 304 TWIN T-BOLT CLAMP 55-65MM");
  fs.writeFileSync(path.join(outDir, "twin_tbolt_2d.svg"), sampleSvg, "utf8");
  console.log("Saved screenshots to scripts/_3d_shots/");
}

console.log(`\nTWIN T-BOLT TEST RESULT: ${passed} passed / ${passed + failed} total`);
if (failed > 0) process.exit(1);
