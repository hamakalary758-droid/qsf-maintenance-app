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

function inspectDrawingFrame(src) {
  const tags = src.match(/<[^>]+>/g) || [];
  const matches = [];
  for (const tag of tags) {
    if (!/\bclass\s*=\s*["'][^"']*\bdrawing-frame\b[^"']*["']/.test(tag)) continue;
    const idMatch = tag.match(/\bid\s*=\s*["']([^"']+)["']/);
    if (!idMatch) {
      matches.push({ id: "", prefix: null });
      continue;
    }
    const idVal = idMatch[1];
    const pm = idVal.match(/^([A-Za-z0-9]+)-drawing-frame$/);
    matches.push({ id: idVal, prefix: pm ? pm[1] : null });
  }
  const valid = matches.filter((m) => m.prefix);
  if (matches.length === 1 && valid.length === 1) {
    return { ok: true, prefix: valid[0].prefix };
  }
  return {
    ok: false,
    prefix: null,
    detail: matches.length === 0
      ? 'missing element with class="drawing-frame" and id="<prefix>-drawing-frame"'
      : `expected 1 <prefix>-drawing-frame (alphanumeric prefix), found ${matches.length} (${matches.map((m) => m.id || "<no-id>").join(", ")})`
  };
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

  const missingKeys = loaded
    ? REQUIRED_KEYS.filter((k) => !(k in mod) || mod[k] === undefined || mod[k] === null)
    : REQUIRED_KEYS;
  const hasRequiredKeys = loaded && missingKeys.length === 0;

  const hasScriptTag = indexHtml.includes(`<script src="items/${file}">`);
  const frameInfo = loaded ? inspectDrawingFrame(src) : { ok: false, prefix: null, detail: "not loaded" };
  const prefix = frameInfo.prefix;

  const uses3D = src.includes("renderSculta3D");
  let status3d = "N/A";
  let ok3d = true;
  if (uses3D) {
    const hasContainer = Boolean(prefix && new RegExp('id=["\']' + escRe(prefix) + '-3d-canvas-container["\']').test(src));
    const hasError = Boolean(prefix && new RegExp('id=["\']' + escRe(prefix) + '-3d-error["\']').test(src));
    ok3d = hasContainer && hasError;
    status3d = ok3d ? `PASS (${prefix})` : `FAIL (${prefix || "?"})`;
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
  if (loaded && !frameInfo.ok) reasons.push(frameInfo.detail);
  if (uses3D && !ok3d) {
    const p = prefix || "<prefix>";
    const miss3d = [];
    if (!prefix || !new RegExp('id=["\']' + escRe(prefix) + '-3d-canvas-container["\']').test(src)) miss3d.push(`id="${p}-3d-canvas-container"`);
    if (!prefix || !new RegExp('id=["\']' + escRe(prefix) + '-3d-error["\']').test(src)) miss3d.push(`id="${p}-3d-error"`);
    reasons.push(`calls renderSculta3D (prefix=${p}) but missing ${miss3d.join(" and ")}`);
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
    drawingFrame: frameInfo.ok ? `PASS (${prefix})` : "FAIL",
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
