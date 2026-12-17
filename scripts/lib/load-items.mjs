import fs from "fs";
import path from "path";
import vm from "vm";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ITEMS_DIR = path.resolve(__dirname, "../../public/material/items");
export const KIT_EXPLAIN_PATH = path.resolve(__dirname, "../../public/material/kit-explain.js");
export const INDEX_HTML_PATH = path.resolve(__dirname, "../../material/index.html");

export function loadItems(options = {}) {
  const { loadExplain = false } = options;

  const itemFiles = fs
    .readdirSync(ITEMS_DIR)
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
  const items = [];

  for (const file of itemFiles) {
    const filePath = path.join(ITEMS_DIR, file);
    const src = fs.readFileSync(filePath, "utf8");
    const beforeLen = sandbox.window.QS_MODULES.length;
    let mod = null;
    let loadError = null;
    try {
      vm.runInContext(src, context, { filename: file });
      mod = sandbox.window.QS_MODULES[beforeLen] || null;
      if (!mod) {
        loadError = new Error("Module did not push to window.QS_MODULES");
      }
    } catch (err) {
      loadError = err;
    }
    items.push({ file, filePath, src, mod, loadError });
  }

  let explainAttached = false;
  function attachExplain() {
    if (!explainAttached) {
      const kitExplainSrc = fs.readFileSync(KIT_EXPLAIN_PATH, "utf8");
      vm.runInContext(kitExplainSrc, context, { filename: "kit-explain.js" });
      explainAttached = true;
    }
    return sandbox.window.QSKit && sandbox.window.QSKit.buildAutoExplainer;
  }

  if (loadExplain) {
    attachExplain();
  }

  return {
    items,
    modules: sandbox.window.QS_MODULES,
    context,
    sandbox,
    attachExplain
  };
}
