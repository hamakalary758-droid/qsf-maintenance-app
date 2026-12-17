import fs from "fs";
import path from "path";
import vm from "vm";
import assert from "assert";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const itemsDir = path.resolve(__dirname, "../public/material/items");
const kitExplainPath = path.resolve(__dirname, "../public/material/kit-explain.js");

const itemFiles = fs
  .readdirSync(itemsDir)
  .filter((f) => f.endsWith(".js") && !f.startsWith("_"))
  .sort();

// Minimal stubs needed to evaluate item modules in Node vm
const sandbox = {
  window: { QS_MODULES: [] },
  document: {
    createElement: () => ({ style: {}, setAttribute() {}, appendChild() {} }),
    getElementById: () => null,
    querySelector: () => null,
    querySelectorAll: () => []
  },
  console,
  Math,
  String,
  Number,
  Boolean,
  Array,
  Object,
  RegExp,
  Date,
  JSON,
  parseFloat,
  parseInt,
  isNaN,
  isFinite
};
sandbox.globalThis = sandbox;
sandbox.window.window = sandbox.window;

const context = vm.createContext(sandbox);

for (const file of itemFiles) {
  const src = fs.readFileSync(path.join(itemsDir, file), "utf8");
  vm.runInContext(src, context, { filename: file });
}

const modules = sandbox.window.QS_MODULES;

// Snapshot hand-written explainers of bolt and shaftkey before calling buildAutoExplainer
const boltMod = modules.find((m) => m.id === "bolt");
const shaftMod = modules.find((m) => m.id === "shaftkey");
const handBoltSnapshot = JSON.parse(JSON.stringify(boltMod.explainer));
const handShaftSnapshot = JSON.parse(JSON.stringify(shaftMod.explainer));

const kitExplainSrc = fs.readFileSync(kitExplainPath, "utf8");
vm.runInContext(kitExplainSrc, context, { filename: "kit-explain.js" });

const buildAutoExplainer = sandbox.window.QSKit && sandbox.window.QSKit.buildAutoExplainer;
if (typeof buildAutoExplainer !== "function") {
  throw new Error("QSKit.buildAutoExplainer was not attached");
}

let allValid = true;
const failures = [];

for (const mod of modules) {
  const hadHandExplainer = Boolean(mod.explainer);
  const exp = buildAutoExplainer(mod);
  const steps = exp && Array.isArray(exp.steps) ? exp.steps : [];
  const shortText = exp && exp.sample && typeof mod.buildShortText === "function"
    ? String(mod.buildShortText(exp.sample) || "")
    : "";

  console.log(`${mod.id} | ${hadHandExplainer ? "hand-written" : "auto"} | ${steps.length} | ${shortText}`);

  if (steps.length < 2) {
    allValid = false;
    failures.push(`${mod.id}: expected at least 2 steps, got ${steps.length}`);
  }
  const lowerShort = shortText.toLowerCase();
  for (const step of steps) {
    const code = String((step && step.code) || "");
    if (!code || lowerShort.indexOf(code.toLowerCase()) === -1) {
      allValid = false;
      failures.push(`${mod.id}: step code "${code}" is not a substring of "${shortText}"`);
    }
  }
}

let handUnchanged = true;
try {
  assert.deepStrictEqual(JSON.parse(JSON.stringify(boltMod.explainer)), handBoltSnapshot);
  assert.deepStrictEqual(JSON.parse(JSON.stringify(shaftMod.explainer)), handShaftSnapshot);
} catch (err) {
  handUnchanged = false;
  failures.push("Hand-written explainer mutated: " + err.message);
}

console.log(
  `${allValid ? "PASS" : "FAIL"} - Check 4: Every module (${modules.length}) has >= 2 steps and every step code is a substring of sample short text`
);
if (!allValid) {
  for (const f of failures) console.log("  FAILURE:", f);
}

console.log(
  `${handUnchanged ? "PASS" : "FAIL"} - Check 5: Hand-written explainers of bolt and shaftkey are unchanged`
);

if (!allValid || !handUnchanged) {
  process.exitCode = 1;
}
