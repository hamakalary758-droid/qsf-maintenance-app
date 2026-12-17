import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const corePath = path.resolve(__dirname, "../src/scultaCore.ts");
const viewerPath = path.resolve(__dirname, "../src/scultaViewer.ts");

const coreText = fs.readFileSync(corePath, "utf8");
const viewerText = fs.readFileSync(viewerPath, "utf8");
const combined = coreText + "\n" + viewerText;

let allPassed = true;
function report(name, passed, detail) {
  if (!passed) allPassed = false;
  console.log(`${passed ? "PASS" : "FAIL"} - ${name}${detail ? ` (${detail})` : ""}`);
}

function countOccurrences(haystack, needle) {
  if (!needle) return 0;
  return haystack.split(needle).length - 1;
}

// Check 1: Forbidden leftover strings
const hasReceived = combined.includes("received:");
const hasStep1 = combined.includes("Step 1");
const hasStep2 = combined.includes("Step 2");
const hasStep3 = combined.includes("Step 3");
const has3dv2 = combined.includes("3D v2");
const hasEngineNoteInSetInterval = /setInterval\s*\([\s\S]*?engineNote\s*\(\s*\)/.test(combined);
const hasWhiteBg = /scene\.background\s*=\s*new\s+THREE\.Color\(\s*0xffffff\s*\)/.test(combined);

const check1 =
  !hasReceived &&
  !hasStep1 &&
  !hasStep2 &&
  !hasStep3 &&
  !has3dv2 &&
  !hasEngineNoteInSetInterval &&
  !hasWhiteBg;
report("Check 1: Debug/old strings removed", check1);

// Check 2: Required tokens present
const check2 =
  coreText.includes("0xc3c8ce") &&
  coreText.includes("CircleGeometry") &&
  viewerText.includes("350");
report("Check 2: Required background, CircleGeometry, and 350ms debounce present", check2);

// Check 3: Friendly texts each appear exactly once in scultaCore.ts
const countFill = countOccurrences(coreText, "Fill the required fields to see the 3D view");
const countSoon = countOccurrences(coreText, "3D for this type is coming soon");
const countLoading = countOccurrences(coreText, "Loading 3D...");
const check3 = countFill === 1 && countSoon === 1 && countLoading === 1;
report(
  "Check 3: Three friendly texts each appear once in scultaCore.ts",
  check3,
  `fill=${countFill}, soon=${countSoon}, loading=${countLoading}`
);

if (!allPassed) {
  process.exitCode = 1;
}
