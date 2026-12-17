import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { loadSculta } from "sculta-3d";
import { translateBolt, translateNut, gradeLabel, fitDistance } from "../src/scultaShapes.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const goldenPath = path.resolve(__dirname, "golden-hex.json");

function parseGlbChunks(glbBytes) {
  const buf = Buffer.from(glbBytes);
  const magic = buf.readUInt32LE(0);
  if (magic !== 0x46546c67) throw new Error("Invalid GLB magic");
  let offset = 12;
  let json = null;
  let bin = null;
  while (offset + 8 <= buf.length) {
    const chunkLen = buf.readUInt32LE(offset);
    const chunkType = buf.readUInt32LE(offset + 4);
    const payload = buf.subarray(offset + 8, offset + 8 + chunkLen);
    if (chunkType === 0x4e4f534a) {
      json = JSON.parse(payload.toString("utf8"));
    } else if (chunkType === 0x004e4942) {
      bin = payload;
    }
    offset += 8 + chunkLen;
  }
  return { json, bin };
}

function getGlbBoundsMm(glbBytes) {
  const { json, bin } = parseGlbChunks(glbBytes);
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  const positions = [];

  for (const mesh of json.meshes || []) {
    for (const prim of mesh.primitives || []) {
      const posIdx = prim.attributes && prim.attributes.POSITION;
      if (posIdx == null) continue;
      const acc = json.accessors[posIdx];
      if (acc && Array.isArray(acc.min) && Array.isArray(acc.max)) {
        for (let a = 0; a < 3; a++) {
          min[a] = Math.min(min[a], acc.min[a] * 1000);
          max[a] = Math.max(max[a], acc.max[a] * 1000);
        }
      }
      if (acc && bin && acc.bufferView != null) {
        const bv = json.bufferViews[acc.bufferView];
        const stride = bv.byteStride || 12;
        const start = (bv.byteOffset || 0) + (acc.byteOffset || 0);
        for (let i = 0; i < acc.count; i++) {
          const p = start + i * stride;
          positions.push([
            bin.readFloatLE(p) * 1000,
            bin.readFloatLE(p + 4) * 1000,
            bin.readFloatLE(p + 8) * 1000
          ]);
        }
      }
    }
  }

  const size = [max[0] - min[0], max[1] - min[1], max[2] - min[2]];
  let lengthAxisIdx = 0;
  if (size[1] > size[lengthAxisIdx]) lengthAxisIdx = 1;
  if (size[2] > size[lengthAxisIdx]) lengthAxisIdx = 2;

  return { min, max, size, lengthAxisIdx, positions };
}

function findHeadEnd(bounds) {
  const ax = bounds.lengthAxisIdx;
  const lo = bounds.min[ax];
  const hi = bounds.max[ax];
  const span = hi - lo;
  if (span <= 0 || bounds.positions.length === 0) return "unknown";

  const other = [0, 1, 2].filter((i) => i !== ax);
  let maxRMinEnd = 0;
  let maxRMaxEnd = 0;
  for (const pt of bounds.positions) {
    const r = Math.hypot(pt[other[0]], pt[other[1]]);
    if (pt[ax] <= lo + span * 0.15) {
      if (r > maxRMinEnd) maxRMinEnd = r;
    }
    if (pt[ax] >= hi - span * 0.15) {
      if (r > maxRMaxEnd) maxRMaxEnd = r;
    }
  }
  if (Math.abs(maxRMaxEnd - maxRMinEnd) < 0.25) return "symmetric (no head)";
  return maxRMaxEnd > maxRMinEnd ? "max" : "min";
}

let allPassed = true;
function report(name, passed, detail) {
  if (!passed) allPassed = false;
  console.log(`${passed ? "PASS" : "FAIL"} - ${name}${detail ? ` (${detail})` : ""}`);
}

const engine = await loadSculta();

// 1. Golden HEX comparison
const golden = JSON.parse(fs.readFileSync(goldenPath, "utf8"));
let goldenOk = true;
const goldenDiffs = [];
for (const entry of golden) {
  const res = translateBolt(entry.input);
  if (!res.code || res.code !== entry.code) {
    goldenOk = false;
    goldenDiffs.push(JSON.stringify(entry.input));
  }
}
report(
  "Check 1: Golden HEX code strings match scripts/golden-hex.json identically",
  goldenOk,
  goldenDiffs.length ? `mismatches=${goldenDiffs.join(", ")}` : "3/3 identical"
);

// 2. Matrix test: 4 types x 3 diameters x 3 lengths x 3 threads = 108 cases
const types = ["HEX", "ALLEN", "STUD", "WEDGE ANCHOR"];
const diameters = ["M6", "M12", "M24"];
const lengths = ["20", "80", "200"];
const threads = ["FULL THD", "HALF THD", "QTR THD"];

let matrixPassed = 0;
let matrixTotal = 0;
const matrixFailures = [];

for (const type of types) {
  for (const diameter of diameters) {
    for (const length of lengths) {
      for (const thread of threads) {
        matrixTotal++;
        const t0 = Date.now();
        let session = null;
        try {
          const res = translateBolt({ type, diameter, length, thread, material: "MS" });
          if (res.error || !res.code) {
            throw new Error("translate error: " + (res.error || "empty code"));
          }
          session = engine.createSession();
          session.eval(res.code, { strict: true });
          const glb = session.exportSceneBytes("glb");
          const elapsed = Date.now() - t0;
          if (!glb || glb.length <= 4000) {
            throw new Error("GLB too small: " + (glb ? glb.length : 0));
          }
          if (elapsed >= 5000) {
            throw new Error(`Build too slow: ${elapsed}ms`);
          }
          matrixPassed++;
        } catch (err) {
          matrixFailures.push(`${type} ${diameter} L=${length} ${thread}: ${err.message || err}`);
        } finally {
          if (session) {
            try { session.free(); } catch {}
          }
        }
      }
    }
  }
}

console.log(`Matrix result: ${matrixPassed} passed / ${matrixTotal} total`);
if (matrixFailures.length > 0) {
  for (const f of matrixFailures) console.log("  FAILURE:", f);
}
report(
  "Check 2: Full bolt matrix builds cleanly with strict eval, >4000 byte GLB, <5s",
  matrixPassed === matrixTotal,
  `${matrixPassed}/${matrixTotal}`
);

// 3 & 5. Size check & orientation check for M12 x 80
const axisNames = ["X", "Y", "Z"];
const d12 = 12;
const L80 = 80;
const tol = 1.5 + 0.3 * d12; // 5.1 mm

const expectedRanges = {
  HEX: [L80 + d12 * 0.65, L80 + d12 * 0.65],
  ALLEN: [L80 + d12, L80 + d12],
  STUD: [L80, L80],
  "WEDGE ANCHOR": [L80, L80 + 0.5 * d12]
};

for (const type of types) {
  const res = translateBolt({ type, diameter: "M12", length: "80", thread: "FULL THD", material: "MS" });
  const session = engine.createSession();
  session.eval(res.code, { strict: true });
  const glb = session.exportSceneBytes("glb");
  session.free();

  const bounds = getGlbBoundsMm(glb);
  const actualLen = bounds.size[bounds.lengthAxisIdx];
  const [minExp, maxExp] = expectedRanges[type];
  const sizeOk = actualLen >= minExp - tol && actualLen <= maxExp + tol;

  report(
    `Check 3 (${type} M12x80): GLB length within tolerance`,
    sizeOk,
    `actual=${actualLen.toFixed(2)}mm, expected=${minExp.toFixed(2)}..${maxExp.toFixed(2)}±${tol.toFixed(1)}mm`
  );

  const headEnd = findHeadEnd(bounds);
  console.log(
    `Info Check 5 (${type} M12x80): lengthAxis=${axisNames[bounds.lengthAxisIdx]}, ` +
    `min=${bounds.min[bounds.lengthAxisIdx].toFixed(2)}mm, max=${bounds.max[bounds.lengthAxisIdx].toFixed(2)}mm, ` +
    `headEnd=${headEnd}`
  );
}

// 4. ANCHOR & missing diameter errors
const anchorRes = translateBolt({ type: "ANCHOR", diameter: "M12", length: "80" });
const missingDiaRes = translateBolt({ type: "ALLEN", diameter: "", length: "80" });
const missingLenRes = translateBolt({ type: "STUD", diameter: "M12", length: "" });
report(
  "Check 4: ANCHOR returns coming-soon error and empty diameter/length return size missing errors",
  anchorRes.error === "3D for ANCHOR is coming soon" &&
    missingDiaRes.error === "size missing: diameter" &&
    missingLenRes.error === "size missing: length",
  `anchor="${anchorRes.error}", dia="${missingDiaRes.error}", len="${missingLenRes.error}"`
);

// 6. Material check: MS, SS, GI, HT, COPPER, empty
const expectedMaterials = [
  ["MS", "color=(0.62,0.64,0.67)", "metallic=0.85", "roughness=0.40"],
  ["SS", "color=(0.86,0.88,0.90)", "metallic=0.95", "roughness=0.22"],
  ["GI", "color=(0.56,0.64,0.69)", "metallic=0.70", "roughness=0.48"],
  ["HT", "color=(0.24,0.26,0.29)", "metallic=0.90", "roughness=0.35"],
  ["COPPER", "color=(0.76,0.47,0.30)", "metallic=0.95", "roughness=0.30"],
  ["", "color=(0.62,0.64,0.67)", "metallic=0.85", "roughness=0.40"]
];
const matFailures = [];
for (const [matCode, expColor, expMet, expRough] of expectedMaterials) {
  const res = translateBolt({ type: "HEX", diameter: "M12", length: "80", thread: "FULL THD", material: matCode });
  const code = res.code || "";
  if (!code.includes(expColor) || !code.includes(expMet) || !code.includes(expRough)) {
    matFailures.push(`${matCode || "<empty>"}`);
  }
}
report(
  "Check 6: Material colors/metallic/roughness match spec for MS, SS, GI, HT, COPPER, and empty",
  matFailures.length === 0,
  matFailures.length ? `failed=${matFailures.join(", ")}` : "6/6 exact"
);

// 7. QTR THD check: HEX M12x80 ~half of HALF THD (within 1 turn); STUD and WEDGE ANCHOR QTR shorter than HALF
function extractThreadTurns(code) {
  const m = String(code || "").match(/thread\([^,]+,\s*[^,]+,\s*([^,]+),\s*(\d+)\)/);
  return m ? { pitch: parseFloat(m[1]), turns: parseInt(m[2], 10) } : null;
}
const hexHalf = extractThreadTurns(translateBolt({ type: "HEX", diameter: "M12", length: "80", thread: "HALF THD", material: "MS" }).code);
const hexQtr = extractThreadTurns(translateBolt({ type: "HEX", diameter: "M12", length: "80", thread: "QTR THD", material: "MS" }).code);
const hexQtrOk = Boolean(hexHalf && hexQtr && Math.abs(hexQtr.turns - hexHalf.turns / 2) <= 1);

const studHalf = extractThreadTurns(translateBolt({ type: "STUD", diameter: "M12", length: "80", thread: "HALF THD", material: "MS" }).code);
const studQtr = extractThreadTurns(translateBolt({ type: "STUD", diameter: "M12", length: "80", thread: "QTR THD", material: "MS" }).code);
const studQtrOk = Boolean(studHalf && studQtr && studQtr.turns < studHalf.turns);

const wedgeHalf = extractThreadTurns(translateBolt({ type: "WEDGE ANCHOR", diameter: "M12", length: "80", thread: "HALF THD", material: "MS" }).code);
const wedgeQtr = extractThreadTurns(translateBolt({ type: "WEDGE ANCHOR", diameter: "M12", length: "80", thread: "QTR THD", material: "MS" }).code);
const wedgeQtrOk = Boolean(wedgeHalf && wedgeQtr && wedgeQtr.turns < wedgeHalf.turns);

report(
  "Check 7: QTR THD turns (~half of HALF THD on HEX; shorter than HALF THD on STUD and WEDGE ANCHOR)",
  hexQtrOk && studQtrOk && wedgeQtrOk,
  `HEX=${hexQtr?.turns}/${hexHalf?.turns}, STUD=${studQtr?.turns}/${studHalf?.turns}, WEDGE=${wedgeQtr?.turns}/${wedgeHalf?.turns}`
);

// 8. gradeLabel pure helper check
const gradeCases = [
  ["G8.8", "8.8"],
  ["G10.9", "10.9"],
  ["G12.9", "12.9"],
  ["A2-70", "A2-70"],
  ["", ""]
];
const gradeOk = gradeCases.every(([inp, exp]) => gradeLabel(inp) === exp);
report(
  "Check 8: gradeLabel strips leading G cleanly",
  gradeOk,
  gradeCases.map(([i]) => `"${i}"->"${gradeLabel(i)}"`).join(", ")
);

// 9. Nut M12 material check (MS, SS, GI, HT, COPPER, empty)
const nutMatFailures = [];
for (const [matCode, expColor, expMet, expRough] of expectedMaterials) {
  let session = null;
  try {
    const res = translateNut({ type: "HEX", diameter: "M12", material: matCode });
    if (res.error || !res.code) {
      throw new Error("translate error: " + (res.error || "empty code"));
    }
    if (!res.code.includes(expColor) || !res.code.includes(expMet) || !res.code.includes(expRough)) {
      throw new Error("unexpected material string");
    }
    session = engine.createSession();
    session.eval(res.code, { strict: true });
    const glb = session.exportSceneBytes("glb");
    if (!glb || glb.length <= 4000) {
      throw new Error("GLB too small: " + (glb ? glb.length : 0));
    }
  } catch (err) {
    nutMatFailures.push(`${matCode || "<empty>"}: ${err.message || err}`);
  } finally {
    if (session) {
      try { session.free(); } catch {}
    }
  }
}
report(
  "Check 9: Nut M12 for each material gives no error, >4000 byte GLB, and exact material text",
  nutMatFailures.length === 0,
  nutMatFailures.length ? `failures=${nutMatFailures.join("; ")}` : "6/6 passed"
);

// 10. fitDistance checks (radius=50, fov=45, aspect=1.7, 1.0, 0.5)
const testRadius = 50;
const testFov = 45;
const vHalf = (testFov / 2) * (Math.PI / 180);
const aspects = [1.7, 1.0, 0.5];
const dists = {};
for (const asp of aspects) {
  const d = fitDistance(testRadius, testFov, asp);
  dists[asp] = d;
  const hHalf = Math.atan(Math.tan(vHalf) * asp);
  const sinMin = Math.sin(Math.min(vHalf, hHalf));
  const fits = testRadius / d <= sinMin;
  report(
    `Check 10 (fitDistance aspect=${asp}): sphere fits in view`,
    fits,
    `dist=${d.toFixed(2)}, ratio=${(testRadius / d).toFixed(4)}, sinLimit=${sinMin.toFixed(4)}`
  );
}
report(
  "Check 10 (fitDistance aspect 0.5 vs 1.0): narrower aspect gives larger distance",
  dists[0.5] > dists[1.0],
  `d(0.5)=${dists[0.5].toFixed(2)} > d(1.0)=${dists[1.0].toFixed(2)}`
);
report(
  "Check 10 (fitDistance aspect 1.7 vs 1.0): wide panes share vertical limit distance",
  Math.abs(dists[1.7] - dists[1.0]) < 1e-9,
  `d(1.7)=${dists[1.7].toFixed(4)}, d(1.0)=${dists[1.0].toFixed(4)}`
);

// 11. Static check on src/scultaCore.ts
const coreSrc = fs.readFileSync(path.resolve(__dirname, "../src/scultaCore.ts"), "utf8");
const hasBoltAngle = /if \(modId === "bolt"\) camera\.position\.set\([^\n]*cameraDistance \* 0\.8/.test(coreSrc);
const noOldFormula = !coreSrc.includes("maxDim / Math.sin(fov / 2)");
report(
  "Check 11: src/scultaCore.ts sets bolt y=0.8*cameraDistance and removed old maxDim/sin formula",
  hasBoltAngle && noOldFormula,
  `hasBoltAngle=${hasBoltAngle}, noOldFormula=${noOldFormula}`
);

if (!allPassed) {
  process.exitCode = 1;
}
