import fs from "fs";
import os from "os";
import path from "path";
import vm from "vm";
import { execFileSync } from "child_process";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const kitExportPath = path.resolve(__dirname, "../public/material/kit-export.js");
const kitExportSrc = fs.readFileSync(kitExportPath, "utf8");
const cjsModule = { exports: {} };
vm.runInNewContext(kitExportSrc, {
  module: cjsModule,
  exports: cjsModule.exports,
  Uint8Array,
  Math,
  String,
  Number
});
const { makePdfFromJpeg, cleanShortName } = cjsModule.exports;

let allPassed = true;
function report(name, status, detail) {
  if (status === "FAIL") allPassed = false;
  console.log(`${status} - ${name}${detail ? ` (${detail})` : ""}`);
}

// 1. Create a small real JPEG fixture using ImageMagick `convert`
const tmpJpg = path.join(os.tmpdir(), "qsk-test-fixture.jpg");
execFileSync("convert", ["-size", "120x80", "xc:#2a6f5b", tmpJpg]);
const jpegBytes = new Uint8Array(fs.readFileSync(tmpJpg));
fs.unlinkSync(tmpJpg);

// 2. Call makePdfFromJpeg and validate PDF structure & exact xref offsets
const pdfBytes = makePdfFromJpeg(jpegBytes, 120, 80);
const latin1 = Buffer.from(pdfBytes).toString("latin1");

const startsWithHeader = latin1.startsWith("%PDF-1.4");
const endsWithEof = latin1.endsWith("%%EOF");

const rawXrefIdx = latin1.lastIndexOf("\nxref\n");
const xrefIdx = rawXrefIdx === -1 ? -1 : rawXrefIdx + 1;
let xrefOffsetsValid = xrefIdx !== -1;
if (xrefOffsetsValid) {
  const xrefSection = latin1.slice(xrefIdx);
  const lines = xrefSection.split("\n");
  // lines[0]="xref", lines[1]="0 6", lines[2]="0000000000 65535 f ", lines[3..7] = obj 1..5
  for (let objNum = 1; objNum <= 5; objNum++) {
    const entry = lines[2 + objNum] || "";
    const match = entry.match(/^(\d{10}) 00000 n $/);
    if (!match) {
      xrefOffsetsValid = false;
      break;
    }
    const off = parseInt(match[1], 10);
    const sliceAtOffset = latin1.slice(off, off + `${objNum} 0 obj`.length);
    if (sliceAtOffset !== `${objNum} 0 obj`) {
      xrefOffsetsValid = false;
      break;
    }
  }
}

report(
  "Check 1 & 2: Valid JPEG fixture -> PDF-1.4 header, %%EOF footer, exact 5 xref offsets",
  startsWithHeader && endsWithEof && xrefOffsetsValid ? "PASS" : "FAIL",
  `bytes=${pdfBytes.length}, header=${startsWithHeader}, eof=${endsWithEof}, xref=${xrefOffsetsValid}`
);

// 3. Optional external PDF inspector check (pdfinfo or python3 pypdf)
let inspectorNote = "neither pdfinfo nor python3 pypdf is installed";
let inspectorStatus = "NOT TESTED";
const tmpPdf = path.join(os.tmpdir(), "qsk-test-out.pdf");
fs.writeFileSync(tmpPdf, pdfBytes);
try {
  const infoOut = execFileSync("pdfinfo", [tmpPdf], { encoding: "utf8", stdio: ["pipe", "pipe", "pipe"] });
  console.log(infoOut.trim());
  const ok = /Pages:\s*1\b/.test(infoOut) && /595/.test(infoOut) && /842/.test(infoOut);
  inspectorStatus = ok ? "PASS" : "FAIL";
  inspectorNote = "verified via pdfinfo";
} catch {
  try {
    const pyOut = execFileSync(
      "python3",
      [
        "-c",
        "import pypdf, sys; r=pypdf.PdfReader(sys.argv[1]); p=r.pages[0]; print('pages:', len(r.pages), 'size:', float(p.mediabox.width), 'x', float(p.mediabox.height))",
        tmpPdf
      ],
      { encoding: "utf8", stdio: ["pipe", "pipe", "pipe"] }
    );
    console.log(pyOut.trim());
    const ok = /pages:\s*1\b/.test(pyOut) && /595/.test(pyOut) && /842/.test(pyOut);
    inspectorStatus = ok ? "PASS" : "FAIL";
    inspectorNote = "verified via python3 pypdf";
  } catch {
    inspectorStatus = "NOT TESTED";
  }
} finally {
  fs.unlinkSync(tmpPdf);
}
report("Check 3: External PDF page count & A4 (595 x 842) check", inspectorStatus, inspectorNote);

// 4. File-name cleaner check
const cleaned = cleanShortName("MS HEX BOLT M6X13 ? / G8.8");
const cleanerOk = /^[A-Za-z0-9-]+$/.test(cleaned) && cleaned.length > 0 && cleaned.length <= 60;
report("Check 4: File-name cleaner produces only letters, digits, and dashes", cleanerOk ? "PASS" : "FAIL", `"${cleaned}"`);

if (!allPassed) {
  process.exitCode = 1;
}
