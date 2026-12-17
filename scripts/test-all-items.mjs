import assert from "assert";
import { loadItems } from "./lib/load-items.mjs";

const { modules, attachExplain } = loadItems({ loadExplain: false });

// Snapshot hand-written explainers of bolt and shaftkey before calling buildAutoExplainer
const boltMod = modules.find((m) => m.id === "bolt");
const shaftMod = modules.find((m) => m.id === "shaftkey");
const handBoltSnapshot = JSON.parse(JSON.stringify(boltMod.explainer));
const handShaftSnapshot = JSON.parse(JSON.stringify(shaftMod.explainer));

const buildAutoExplainer = attachExplain();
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
  if (!hadHandExplainer) {
    const lowerShort = shortText.toLowerCase();
    for (const step of steps) {
      const code = String((step && step.code) || "");
      if (!code || lowerShort.indexOf(code.toLowerCase()) === -1) {
        allValid = false;
        failures.push(`${mod.id}: step code "${code}" is not a substring of "${shortText}"`);
      }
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
  `${allValid ? "PASS" : "FAIL"} - Check 4: Every module (${modules.length}) has >= 2 steps and every auto step code is a substring of sample short text`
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
