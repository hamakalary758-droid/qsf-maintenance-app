import fs from "fs";
import { loadItems, INDEX_HTML_PATH } from "./lib/load-items.mjs";

const REQUIRED_KEYS = [
  "id",
  "name",
  "tileBg",
  "tileColor",
  "iconSvg",
  "exportDefaults",
  "lists",
  "buildShortText",
  "buildLongText",
  "getMissingRequired",
  "buildDrawingSvg",
  "renderScreen"
];

function escRe(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function hasDrawingFrameWithId(src, id) {
  if (!id) return false;
  const eid = escRe(id);
  const re1 = new RegExp('<[^>]*id=["\']' + eid + '-drawing-frame["\'][^>]*class=["\'][^"\']*\\bdrawing-frame\\b[^"\']*["\']');
  const re2 = new RegExp('<[^>]*class=["\'][^"\']*\\bdrawing-frame\\b[^"\']*["\'][^>]*id=["\']' + eid + '-drawing-frame["\']');
  return re1.test(src) || re2.test(src);
}

const indexHtml = fs.readFileSync(INDEX_HTML_PATH, "utf8");
const { items, attachExplain } = loadItems({ loadExplain: false });
const buildAutoExplainer = attachExplain();

if (typeof buildAutoExplainer !== "function") {
  throw new Error("QSKit.buildAutoExplainer was not attached");
}

const rows = [];
const failureReasons = [];

for (const entry of items) {
  const { file, src, mod, loadError } = entry;
  const loaded = Boolean(!loadError && mod && typeof mod === "object");
  const id = loaded && mod.id ? String(mod.id) : "";

  const missingKeys = loaded
    ? REQUIRED_KEYS.filter((k) => !(k in mod) || mod[k] === undefined || mod[k] === null)
    : REQUIRED_KEYS;
  const hasRequiredKeys = loaded && missingKeys.length === 0;

  const hasScriptTag = indexHtml.includes(`<script src="items/${file}">`);
  const hasDrawingFrame = loaded && hasDrawingFrameWithId(src, id);

  const uses3D = src.includes("renderSculta3D");
  let status3d = "N/A";
  let ok3d = true;
  if (uses3D) {
    const hasContainer = Boolean(id && new RegExp('id=["\']' + escRe(id) + '-3d-canvas-container["\']').test(src));
    const hasError = Boolean(id && new RegExp('id=["\']' + escRe(id) + '-3d-error["\']').test(src));
    ok3d = hasContainer && hasError;
    status3d = ok3d ? "PASS" : "FAIL";
  }

  let howToReadOk = false;
  let stepCount = 0;
  let howErr = null;
  if (loaded) {
    try {
      const exp = buildAutoExplainer(mod);
      const steps = exp && Array.isArray(exp.steps) ? exp.steps : [];
      stepCount = steps.length;
      howToReadOk = stepCount >= 2;
    } catch (err) {
      howErr = err.message || String(err);
    }
  }

  const reasons = [];
  if (!loaded) reasons.push(`load failed (${loadError ? loadError.message : "no module pushed"})`);
  if (loaded && !hasRequiredKeys) reasons.push(`missing required keys: ${missingKeys.join(", ")}`);
  if (!hasScriptTag) reasons.push(`missing <script src="items/${file}"> in material/index.html`);
  if (loaded && !hasDrawingFrame) reasons.push(`missing .drawing-frame with id="${id}-drawing-frame"`);
  if (uses3D && !ok3d) {
    const miss3d = [];
    if (!id || !src.includes(`${id}-3d-canvas-container`)) miss3d.push(`id="${id}-3d-canvas-container"`);
    if (!id || !src.includes(`${id}-3d-error`)) miss3d.push(`id="${id}-3d-error"`);
    reasons.push(`calls renderSculta3D but missing ${miss3d.join(" and ")}`);
  }
  if (loaded && !howToReadOk) {
    reasons.push(howErr ? `how-to-read error: ${howErr}` : `how-to-read has ${stepCount} step(s), expected >= 2`);
  }

  if (reasons.length > 0) {
    failureReasons.push(`${file}: ${reasons.join("; ")}`);
  }

  rows.push({
    item: file,
    load: loaded ? "PASS" : "FAIL",
    requiredKeys: hasRequiredKeys ? "PASS" : "FAIL",
    scriptTag: hasScriptTag ? "PASS" : "FAIL",
    drawingFrame: hasDrawingFrame ? "PASS" : "FAIL",
    ids3d: status3d,
    howToRead: howToReadOk ? "PASS" : "FAIL"
  });
}

const headers = ["item", "load", "required keys", "script tag", "drawing frame", "3D ids", "how-to-read"];
const colKeys = ["item", "load", "requiredKeys", "scriptTag", "drawingFrame", "ids3d", "howToRead"];
const widths = headers.map((h, idx) =>
  Math.max(h.length, ...rows.map((r) => String(r[colKeys[idx]]).length))
);

const fmtRow = (vals) => vals.map((v, i) => String(v).padEnd(widths[i])).join(" | ");
console.log(fmtRow(headers));
console.log(widths.map((w) => "-".repeat(w)).join("-+-"));
for (const r of rows) {
  console.log(fmtRow(colKeys.map((k) => r[k])));
}

if (failureReasons.length > 0) {
  console.log("");
  for (const msg of failureReasons) {
    console.log("FAIL - " + msg);
  }
  process.exitCode = 1;
}
