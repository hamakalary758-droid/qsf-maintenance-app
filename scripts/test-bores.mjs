// Ray-cast bore test: shoots rays straight through the centre of pipe unions
// (NORMAL, FERRULE, FERRULE W 3PC, FERRULE W 5PC — normal & exploded, equal & reducing)
// and other hollow pipe fittings, failing if any ray hits solid geometry inside the bore.

import fs from "node:fs";
import path from "node:path";
import { loadSculta } from "sculta-3d/edge";
import {
  translatePipe,
  translateElbow,
  translateTee,
  translateReducer,
  translateNipple,
  translateUnion,
  translateHoseJoint
} from "../src/scultaShapes.ts";

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0]
];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

function parseGlbMeshes(buf) {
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
  const tris = [];
  for (const node of gltf.nodes || []) {
    if (node.mesh === undefined) continue;
    const mesh = gltf.meshes[node.mesh];
    const name = String(node.name || mesh.name || `mesh_${node.mesh}`);
    for (const prim of mesh.primitives || []) {
      const pos = readAcc(prim.attributes.POSITION);
      const getV = (i) => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]];
      if (prim.indices !== undefined) {
        const ind = readAcc(prim.indices);
        for (let i = 0; i < ind.length; i += 3) {
          tris.push({ a: getV(ind[i]), b: getV(ind[i + 1]), c: getV(ind[i + 2]), mesh: name });
        }
      } else {
        for (let i = 0; i < pos.length / 3; i += 3) {
          tris.push({ a: getV(i), b: getV(i + 1), c: getV(i + 2), mesh: name });
        }
      }
    }
  }
  return tris;
}

function rayHits(tris, origin, dir, maxDist = Infinity) {
  const hits = [];
  for (const t of tris) {
    const e1 = sub(t.b, t.a);
    const e2 = sub(t.c, t.a);
    const pvec = cross(dir, e2);
    const det = dot(e1, pvec);
    if (Math.abs(det) < 1e-12) continue;
    const invDet = 1 / det;
    const tvec = sub(origin, t.a);
    const u = dot(tvec, pvec) * invDet;
    if (u < 0 || u > 1) continue;
    const qvec = cross(tvec, e1);
    const v = dot(dir, qvec) * invDet;
    if (v < 0 || u + v > 1) continue;
    const tt = dot(e2, qvec) * invDet;
    if (tt > 0 && tt < maxDist) hits.push({ mesh: t.mesh, distMm: tt * 1000 });
  }
  return hits;
}

const wasmPath = path.resolve("node_modules/sculta-3d/wasm/sculta.wasm");
const engine = await loadSculta(new Uint8Array(fs.readFileSync(wasmPath)));

let passed = 0;
let failed = 0;

function testCase(label, res, rays) {
  if (!res || res.error || !res.code) {
    console.log(`FAIL | ${label} | missing code: ${res?.error || "empty"}`);
    failed++;
    return;
  }
  const s = engine.createSession();
  try {
    s.eval(res.code, { strict: true });
    const glb = s.exportSceneBytes("glb");
    const tris = parseGlbMeshes(glb instanceof Uint8Array ? glb : new Uint8Array(glb));
    let bad = [];
    for (const r of rays) {
      const hits = rayHits(tris, r.origin, r.dir, r.maxDist ?? Infinity);
      if (hits.length > 0) {
        const byMesh = {};
        for (const h of hits) byMesh[h.mesh] = (byMesh[h.mesh] || 0) + 1;
        bad.push(`${r.name}: ${hits.length} hits ${JSON.stringify(byMesh)}`);
      }
    }
    if (bad.length === 0) {
      console.log(`PASS | ${label}`);
      passed++;
    } else {
      console.log(`FAIL | ${label} | ${bad.join("; ")}`);
      failed++;
    }
  } catch (err) {
    console.log(`FAIL | ${label} | eval error: ${err.message}`);
    failed++;
  } finally {
    s.free();
  }
}

const X_RAY = [{ name: "center X", origin: [-2, 0, 0], dir: [1, 0, 0] }];

// Check off-center ring rays too (0.002m = 2mm offset) for unions so we catch partial plugs
const UNION_RAYS = [
  { name: "center X", origin: [-2, 0, 0], dir: [1, 0, 0] },
  { name: "+Y 1.5mm", origin: [-2, 0.0015, 0], dir: [1, 0, 0] },
  { name: "-Y 1.5mm", origin: [-2, -0.0015, 0], dir: [1, 0, 0] },
  { name: "+Z 1.5mm", origin: [-2, 0, 0.0015], dir: [1, 0, 0] },
  { name: "-Z 1.5mm", origin: [-2, 0, -0.0015], dir: [1, 0, 0] }
];

// 1. Pipe unions — every type, equal & reducing, normal & exploded
for (const ut of ["NORMAL", "FERRULE", "FERRULE W 3PC", "FERRULE W 5PC"]) {
  for (const exploded of [false, true]) {
    const mode = exploded ? "exploded" : "normal";
    const unit = ut === "FERRULE" ? "MM" : "INCH";
    const s1Eq = ut === "FERRULE" ? "12" : "1";
    const s1Red = ut === "FERRULE" ? "16" : "2";
    const s2Red = ut === "FERRULE" ? "10" : "1";
    testCase(
      `Union ${ut} equal (${mode})`,
      translateUnion({ unionType: ut, material: "CS", sizeUnit: unit, size1: s1Eq, thread: "G" }, { exploded }),
      UNION_RAYS
    );
    testCase(
      `Union ${ut} reducing (${mode})`,
      translateUnion({ unionType: ut, material: "CS", sizeUnit: unit, size1: s1Red, size2: s2Red, thread: "G" }, { exploded }),
      UNION_RAYS
    );
  }
}

// 2. Pipe (round inch, round mm, square)
testCase('Pipe round 2" SCH40', translatePipe({ material: "CS", shape: "Round", pipeType: "SL", sizeSystem: "Inch", inchSize: "2", schedule: "SCH40" }), X_RAY);
testCase("Pipe round 50mm x 3mm", translatePipe({ material: "CS", shape: "Round", pipeType: "SL", sizeSystem: "mm", mmOd: "50", mmThk: "3" }), X_RAY);
testCase("Pipe square 50x30x3mm", translatePipe({ material: "CS", shape: "Square", sqWidth: "50", sqHeight: "30", sqThk: "3" }), X_RAY);

// 3. Pipe sockets (equal, reducing, weldable)
testCase('Pipe Socket 2" Rc', translateNipple({ kind: "SOCKET", material: "CS", size1: "2", thread: "Rc" }), X_RAY);
testCase('Pipe Socket 2"x1" Rc', translateNipple({ kind: "SOCKET", material: "CS", size1: "2", size2: "1", thread: "Rc" }), X_RAY);
testCase('Pipe Socket 2" W+W', translateNipple({ kind: "SOCKET", material: "CS", size1: "2", end1: "W", end2: "W" }), X_RAY);
testCase('Pipe Socket 2"x1" W+Rc', translateNipple({ kind: "SOCKET", material: "CS", size1: "2", end1: "W", size2: "1", end2: "F", thread: "Rc" }), X_RAY);

// 4. Nipples (hex equal, hex reducing, barrel, plain reducing, extension)
testCase('Hex Nipple 2" R', translateNipple({ kind: "NIPPLE", type: "HEX", material: "CS", size1: "2", thread: "R" }), X_RAY);
testCase('Hex Nipple 2"x1" NPT', translateNipple({ kind: "NIPPLE", type: "HEX", material: "SS", size1: "2", size2: "1", thread: "NPT" }), X_RAY);
testCase('Hex Nipple 4"x2" G', translateNipple({ kind: "NIPPLE", type: "HEX", material: "CS", size1: "4", size2: "2", thread: "G" }), X_RAY);
testCase('Hex Nipple 2"x1/2" R', translateNipple({ kind: "NIPPLE", type: "HEX", material: "BRASS", size1: "2", size2: "1/2", thread: "R" }), X_RAY);
testCase('Barrel Nipple 2" R', translateNipple({ kind: "NIPPLE", type: "BARREL", material: "CS", size1: "2", length: "150", thread: "R" }), X_RAY);
testCase('Plain Reducing Nipple 2"x1" W', translateNipple({ kind: "NIPPLE", type: "REDUCING", material: "CS", size1: "2", end1: "W", size2: "1", end2: "W" }), X_RAY);
testCase('Ext Nipple 2" M+F RXRc', translateNipple({ kind: "NIPPLE", type: "EXTENSION", material: "CS", size1: "2", end1: "M", end2: "F", length: "150", thread: "RXRc" }), X_RAY);
testCase('Ext Nipple 2" F+F Rc', translateNipple({ kind: "NIPPLE", type: "EXTENSION", material: "CS", size1: "2", end1: "F", end2: "F", length: "150", thread: "Rc" }), X_RAY);

// 5. Reducers (concentric W+W, F+F, M+F, M+M)
testCase('Reducer Conc 3"x2" W+W', translateReducer({ material: "CS", reducerType: "CONC", end1: "W", size1: "3", end2: "W", size2: "2" }), X_RAY);
testCase('Reducer Conc 3"x2" F+F Rc', translateReducer({ material: "CS", reducerType: "CONC", end1: "F", size1: "3", end2: "F", size2: "2", thread: "Rc" }), X_RAY);
testCase('Reducer Conc 3"x2" M+F RXRc', translateReducer({ material: "CS", reducerType: "CONC", end1: "M", size1: "3", end2: "F", size2: "2", thread: "RXRc" }), X_RAY);
testCase('Reducer Conc 3"x2" M+M R', translateReducer({ material: "CS", reducerType: "CONC", end1: "M", size1: "3", end2: "M", size2: "2", thread: "R" }), X_RAY);

// 6. Tees (run straight through along X; branch from +Y in glTF down to centerline y=0)
// Sculta +Z maps to glTF +Y? Let's test shooting from y=+2 down to y=0 (maxDist=1.999) and run X straight through
const TEE_RAYS = [
  { name: "run X", origin: [-2, 0, 0], dir: [1, 0, 0] },
  { name: "branch +Y->0", origin: [0, 2, 0], dir: [0, -1, 0], maxDist: 1.999 }
];
testCase('Tee 2" W+W+W', translateTee({ material: "CS", end1: "W", size1: "2" }), TEE_RAYS);
testCase('Tee 2" F+F+F Rc', translateTee({ material: "CS", end1: "F", size1: "2", thread: "Rc" }), TEE_RAYS);
testCase('Tee 2" M+W+F RXRc', translateTee({ material: "CS", end1: "M", size1: "2", end2: "W", size2: "2", end3: "F", size3: "2", thread: "RXRc" }), TEE_RAYS);

// 7. Elbows 90 (Sculta end1 faces -Z => glTF +Z; end2 faces +X => glTF +X, center arc sits inside)
// Shoot straight into end1 along -Z stopping before outer bend curve (dist checked from outer mouth)
// Wait: we use maxDist to enter through the collar & threaded mouth without hitting the far curved wall
const ELBOW_F_RAYS = [
  { name: "end1 mouth (Z)", origin: [0, 0, 0.5], dir: [0, 0, -1], maxDist: 0.45 },
  { name: "end2 mouth (X)", origin: [0.5, 0.075, 0], dir: [-1, 0, 0], maxDist: 0.40 }
];
// Note: Elbow 90 sits in Sculta (x, 0, z) => glTF (x, z, -y): end1 at (0, 0, -ext1) => glTF (0, -ext1, 0), end2 at (r+ext2, r, 0)
const e90CodeW = translateElbow({ material: "CS", angle: "90", end1: "W", size1: "2" });
const e90CodeF = translateElbow({ material: "CS", angle: "90", end1: "F", size1: "2", thread: "Rc" });
const e90CodeMF = translateElbow({ material: "CS", angle: "90", end1: "M", size1: "2", end2: "F", size2: "2", thread: "RXRc" });
testCase('Elbow 90 2" W+W', e90CodeW, [{ name: "end1 mouth (-Y)", origin: [0, -0.5, 0], dir: [0, 1, 0], maxDist: 0.49 }]);
testCase('Elbow 90 2" F+F Rc', e90CodeF, [{ name: "end1 mouth (-Y)", origin: [0, -0.5, 0], dir: [0, 1, 0], maxDist: 0.49 }]);
testCase('Elbow 90 2" M+F RXRc', e90CodeMF, [{ name: "end1 mouth (-Y)", origin: [0, -0.5, 0], dir: [0, 1, 0], maxDist: 0.49 }]);

// 8. Hose joints (straight)
testCase(
  'HoseJoint B1"xB1"',
  translateHoseJoint({ material: "SS 304", shape: "Straight", end1Letter: "B", end1Unit: "Inch", end1SizeInch: "1", end2Letter: "B", end2Unit: "Inch", end2SizeInch: "1" }),
  X_RAY
);
testCase(
  'HoseJoint M1"xF1" RXRc',
  translateHoseJoint({ material: "SS 304", shape: "Straight", threadType: "RXRc", end1Letter: "M", end1Unit: "Inch", end1SizeInch: "1", end2Letter: "F", end2Unit: "Inch", end2SizeInch: "1" }),
  X_RAY
);
testCase(
  'HoseJoint F1"xF1" Rc',
  translateHoseJoint({ material: "SS 304", shape: "Straight", threadType: "Rc", end1Letter: "F", end1Unit: "Inch", end1SizeInch: "1", end2Letter: "F", end2Unit: "Inch", end2SizeInch: "1" }),
  X_RAY
);

console.log(`\nBORE TEST RESULT: ${passed} passed / ${passed + failed} total`);
if (failed > 0) process.exit(1);
