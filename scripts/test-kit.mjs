import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { JSDOM } from "jsdom";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const kitPath = path.resolve(__dirname, "../public/material/kit.js");
const kitExportPath = path.resolve(__dirname, "../public/material/kit-export.js");
const kitViewerPath = path.resolve(__dirname, "../public/material/kit-viewer.js");
const kitSource = fs.readFileSync(kitPath, "utf8");
const kitExportSource = fs.readFileSync(kitExportPath, "utf8");
const kitViewerSource = fs.readFileSync(kitViewerPath, "utf8");

function buildBoltFixtureHtml() {
  return `
    <div class="page-container">
      <section class="card name-card card-stagger item-drawing-card" style="--card-index: 3;">
        <div class="name-card-top">
          <h2 class="name-card-title">Drawing &amp; 3D View</h2>
        </div>
        <div style="display: flex; gap: 1rem; flex-wrap: wrap;">
          <div style="flex: 1; min-width: 260px;">
            <div style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.35rem;">2D Drawing</div>
            <div id="bolt-drawing-frame" class="drawing-frame"><svg viewBox="0 0 200 100"><rect width="200" height="100"></rect></svg></div>
          </div>
          <div style="flex: 1; min-width: 260px; display: flex; flex-direction: column;">
            <div style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.35rem;">3D Interactive View (Rotate &amp; Zoom)</div>
            <div id="bolt-3d-box" style="position: relative; flex: 1; min-height: 240px; background: #0b1311; border-radius: 8px; overflow: hidden; border: 1px solid var(--card-border);">
              <div id="bolt-3d-canvas-container" style="width: 100%; height: 100%; min-height: 240px;"></div>
              <div id="bolt-3d-error" style="position: absolute; inset: 0; padding: 1rem; color: #f87171; font-size: 0.85rem; background: rgba(15,23,42,0.95); display: none; z-index: 10; overflow: auto;"></div>
            </div>
          </div>
        </div>
      </section>
    </div>
  `;
}

function buildSandpaperFixtureHtml() {
  return `
    <div class="page-container">
      <section class="card name-card card-stagger item-drawing-card" style="--card-index: 3;">
        <div class="name-card-top">
          <h2 class="name-card-title">Drawing</h2>
        </div>
        <div id="sandpaper-drawing-frame" class="drawing-frame"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="40"></circle></svg></div>
      </section>
    </div>
  `;
}

function loadKitIntoDom(html) {
  const dom = new JSDOM(`<!doctype html><html><head></head><body>${html}</body></html>`, {
    runScripts: "dangerously",
    url: "http://localhost/material/index.html"
  });
  for (const src of [kitSource, kitExportSource, kitViewerSource]) {
    const scriptEl = dom.window.document.createElement("script");
    scriptEl.textContent = src;
    dom.window.document.head.appendChild(scriptEl);
  }
  return dom;
}

let allPassed = true;
function report(name, passed, detail) {
  if (!passed) allPassed = false;
  console.log(`${passed ? "PASS" : "FAIL"} - ${name}${detail ? ` (${detail})` : ""}`);
}

// Check 1: QSKit.init on bolt fixture
const boltDom = loadKitIntoDom(buildBoltFixtureHtml());
const boltDoc = boltDom.window.document;
const boltRoot = boltDoc.querySelector(".page-container");
const boltCard = boltRoot.querySelector(".item-drawing-card");
boltDom.window.QSKit.init(boltRoot, { id: "bolt", name: "Bolt" });

const check1 =
  boltCard.querySelectorAll(".qsk-toolbar").length === 1 &&
  Boolean(boltCard.querySelector(".qsk-pane-2d")) &&
  Boolean(boltCard.querySelector(".qsk-pane-3d")) &&
  boltCard.querySelectorAll(".qsk-tabs button").length === 2 &&
  boltCard.getAttribute("data-qsk-tab") === "2d";
report("Check 1: Bolt fixture init", check1);

// Check 2: Click 3D tab then 2D tab
const tabButtons = Array.from(boltCard.querySelectorAll(".qsk-tabs button"));
const btn2d = tabButtons.find((b) => b.textContent.trim() === "2D");
const btn3d = tabButtons.find((b) => b.textContent.trim() === "3D");
btn3d.click();
const after3d = boltCard.getAttribute("data-qsk-tab");
btn2d.click();
const after2d = boltCard.getAttribute("data-qsk-tab");
report("Check 2: Tab switching 2D <-> 3D", after3d === "3d" && after2d === "2d");

// Check 3: QSKit.init called twice
boltDom.window.QSKit.init(boltRoot, { id: "bolt", name: "Bolt" });
const check3 =
  boltCard.querySelectorAll(".qsk-toolbar").length === 1 &&
  boltCard.querySelectorAll(".qsk-tabs").length === 1;
report("Check 3: Idempotent double init", check3);

// Check 4: Sandpaper fixture
const spDom = loadKitIntoDom(buildSandpaperFixtureHtml());
const spDoc = spDom.window.document;
const spRoot = spDoc.querySelector(".page-container");
const spCard = spRoot.querySelector(".item-drawing-card");
spDom.window.QSKit.init(spRoot, { id: "sandpaper", name: "Sandpaper" });
const check4 =
  spCard.querySelectorAll(".qsk-tabs").length === 0 &&
  spCard.getAttribute("data-qsk-tab") === "2d";
report("Check 4: Sandpaper fixture (no 3D)", check4);

// Check 5: addButton after init and show: () => false
boltDom.window.QSKit.addButton({ id: "x", label: "X", onClick() {} });
const btnXVisible = Array.from(boltCard.querySelectorAll(".qsk-toolbar button")).some(
  (b) => b.textContent.trim() === "X"
);
boltDom.window.QSKit.addButton({ id: "x", label: "X", show: () => false, onClick() {} });
const btnXHidden = !Array.from(boltCard.querySelectorAll(".qsk-toolbar button")).some(
  (b) => b.textContent.trim() === "X"
);
report("Check 5: addButton & show() visibility", btnXVisible && btnXHidden);

// --- Step E: Full-screen viewer checks ---

// Viewer Check 1: Expand button counts
const boltExpandBtns = boltCard.querySelectorAll(".qsk-fs-btn");
const spExpandBtns = spCard.querySelectorAll(".qsk-fs-btn");
report(
  "Viewer Check 1: Bolt has 2 expand buttons, Sandpaper has 1",
  boltExpandBtns.length === 2 && spExpandBtns.length === 1,
  `bolt=${boltExpandBtns.length}, sandpaper=${spExpandBtns.length}`
);

// Viewer Check 2: Click 3D expand -> box moves into .qsk-fs -> click close -> restores parent, index & inline style
const expand3dBtn = boltCard.querySelector('.qsk-pane-3d .qsk-fs-btn');
const boxEl = boltDoc.getElementById("bolt-3d-box");
const origParent = boxEl.parentElement;
const origIndex = Array.from(origParent.children).indexOf(boxEl);
const origStyle = boxEl.getAttribute("style");

expand3dBtn.click();
const fsListOpen = boltDoc.querySelectorAll(".qsk-fs");
const boxInOverlay = fsListOpen.length === 1 && fsListOpen[0].contains(boxEl);

const closeBtn3d = fsListOpen[0] && fsListOpen[0].querySelector(".qsk-fs-close");
if (closeBtn3d) closeBtn3d.click();

const fsGone = boltDoc.querySelectorAll(".qsk-fs").length === 0;
const backInParent = boxEl.parentElement === origParent;
const sameIndex = Array.from(origParent.children).indexOf(boxEl) === origIndex;
const sameStyle = boxEl.getAttribute("style") === origStyle;
report(
  "Viewer Check 2: 3D expand moves 3D box into .qsk-fs and close restores parent, sibling index & style",
  boxInOverlay && fsGone && backInParent && sameIndex && sameStyle,
  `inFs=${boxInOverlay}, fsGone=${fsGone}, parent=${backInParent}, index=${sameIndex}, style=${sameStyle}`
);

// Viewer Check 3: Esc closes overlay; opening twice quickly still yields 1 overlay
expand3dBtn.click();
const openCount1 = boltDoc.querySelectorAll(".qsk-fs").length;
boltDoc.dispatchEvent(new boltDom.window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
const closedByEsc = boltDoc.querySelectorAll(".qsk-fs").length === 0;
expand3dBtn.click();
expand3dBtn.click();
const openTwiceCount = boltDoc.querySelectorAll(".qsk-fs").length;
const closeAfterTwice = boltDoc.querySelector(".qsk-fs-close");
if (closeAfterTwice) closeAfterTwice.click();
report(
  "Viewer Check 3: Esc closes overlay & double open yields one overlay",
  openCount1 === 1 && closedByEsc && openTwiceCount === 1,
  `open1=${openCount1}, escClosed=${closedByEsc}, openTwice=${openTwiceCount}`
);

// Viewer Check 4: Click 2D expand -> svg clone inside overlay, body overflow hidden while open & restored on close
const expand2dBtn = boltCard.querySelector('.qsk-pane-2d .qsk-fs-btn');
boltDoc.body.style.overflow = "auto";
expand2dBtn.click();
const fs2d = boltDoc.querySelector(".qsk-fs");
const hasSvgClone = Boolean(fs2d && fs2d.querySelector("svg"));
const overflowWhileOpen = boltDoc.body.style.overflow;
const closeBtn2d = fs2d && fs2d.querySelector(".qsk-fs-close");
if (closeBtn2d) closeBtn2d.click();
const overflowAfterClose = boltDoc.body.style.overflow;
report(
  "Viewer Check 4: 2D expand clones SVG & locks/restores body overflow",
  hasSvgClone && overflowWhileOpen === "hidden" && overflowAfterClose === "auto",
  `svg=${hasSvgClone}, openOverflow=${overflowWhileOpen}, closedOverflow=${overflowAfterClose}`
);

// Viewer Check 5: clampZoom pure function check
const { clampZoom } = boltDom.window.QSKitViewer;
const zLow = clampZoom(0.4, 42, -19, 400, 600, 300, 200);
const zOne = clampZoom(1, 55, -80, 400, 600, 300, 200);
const zHigh = clampZoom(12, 0, 0, 400, 600, 300, 200);
const zoomOk =
  zLow.scale === 1 && zLow.tx === 0 && zLow.ty === 0 &&
  zOne.scale === 1 && zOne.tx === 0 && zOne.ty === 0 &&
  zHigh.scale === 6;
report(
  "Viewer Check 5: clampZoom limits scale to 1..6 and resets tx/ty to (0,0) at scale 1",
  zoomOk,
  `low=${JSON.stringify(zLow)}, one=${JSON.stringify(zOne)}, highScale=${zHigh.scale}`
);

// --- Export button & popup menu checks ---

// Export Check 1: Empty toolbar and export button counts on Bolt (2D + 3D) and Sandpaper (2D)
const boltToolbar = boltCard.querySelector(".qsk-toolbar");
const boltExportBtns = boltCard.querySelectorAll(".qsk-export-btn");
const spExportBtns = spCard.querySelectorAll(".qsk-export-btn");
report(
  "Export Check 1: Toolbar has no Save buttons; Bolt has 2 round export buttons, Sandpaper has 1",
  boltToolbar &&
    boltToolbar.innerHTML === "" &&
    boltExportBtns.length === 2 &&
    spExportBtns.length === 1,
  `toolbarEmpty=${boltToolbar ? boltToolbar.innerHTML === "" : false}, bolt=${boltExportBtns.length}, sandpaper=${spExportBtns.length}`
);

// Export Check 2: Clicking 2D export button opens popup on document.body with Save image & Save PDF; clicking again toggles closed
const export2dBtn = boltCard.querySelector(".qsk-pane-2d .qsk-export-btn");
export2dBtn.click();
const menuOpen = boltDoc.getElementById("qsk-export-menu");
const menuItems = menuOpen
  ? Array.from(menuOpen.querySelectorAll("button")).map((b) => b.textContent.trim())
  : [];
const mountedOnBody = Boolean(menuOpen && menuOpen.parentElement === boltDoc.body && !boltCard.contains(menuOpen));
export2dBtn.click();
const menuToggledOff = !boltDoc.getElementById("qsk-export-menu");
report(
  "Export Check 2: Export popup mounts on document.body with Save image & Save PDF and toggles closed on second tap",
  mountedOnBody && menuItems[0] === "Save image" && menuItems[1] === "Save PDF" && menuToggledOff,
  `mountedOnBody=${mountedOnBody}, items=${JSON.stringify(menuItems)}, toggledOff=${menuToggledOff}`
);

// Export Check 3: Escape closes popup; outside click closes popup
export2dBtn.click();
const openBeforeEsc = Boolean(boltDoc.getElementById("qsk-export-menu"));
boltDoc.dispatchEvent(new boltDom.window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
const closedAfterEsc = !boltDoc.getElementById("qsk-export-menu");

const export3dBtn = boltCard.querySelector(".qsk-pane-3d .qsk-export-btn");
export3dBtn.click();
const openOn3d = Boolean(boltDoc.getElementById("qsk-export-menu"));
boltRoot.click();
const closedAfterOutside = !boltDoc.getElementById("qsk-export-menu");
report(
  "Export Check 3: 3D export button opens popup; Escape and outside click close it",
  openBeforeEsc && closedAfterEsc && openOn3d && closedAfterOutside,
  `esc=${openBeforeEsc && closedAfterEsc}, outside=${openOn3d && closedAfterOutside}`
);

// Export Check 4: Choosing an option closes the popup
export3dBtn.click();
const pdfOption = boltDoc.querySelector('#qsk-export-menu [data-qsk-export-action="pdf"]');
if (pdfOption) pdfOption.click();
const closedAfterChoice = !boltDoc.getElementById("qsk-export-menu");
report(
  "Export Check 4: Choosing an export option closes the popup",
  Boolean(pdfOption) && closedAfterChoice,
  `closed=${closedAfterChoice}`
);

if (!allPassed) {
  process.exitCode = 1;
}
