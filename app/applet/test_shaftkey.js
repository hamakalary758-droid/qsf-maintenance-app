import fs from 'fs';
import vm from 'vm';

const code = fs.readFileSync('./public/material/items/shaftkey.js', 'utf-8');
const sandbox = { window: { QS_MODULES: [] }, console, Math, String, Object, Array, Boolean, Number };
vm.createContext(sandbox);
vm.runInContext(code, sandbox);

const mod = sandbox.window.QS_MODULES.find(m => m.id === 'shaftkey');

const tests = [
  {
    name: '1. FEATHER 16,10,50',
    values: { type: 'FEATHER', s1: '16', s2: '10', s3: '50' },
    expectedShort: 'C45 SHAFT KEY FEATHER 16X10X50',
    expectedLong: 'C45 carbon steel shaft feather key, metric, width 16 mm, height 10 mm, length 50 mm.'
  },
  {
    name: '2. FEATHER 16,10,50 std DIN6885A end RND',
    values: { type: 'FEATHER', s1: '16', s2: '10', s3: '50', standard: 'DIN6885A', end: 'RND' },
    expectedShort: 'C45 SHAFT KEY FEATHER 16X10X50 DIN6885A',
    expectedLong: 'C45 carbon steel shaft feather key, metric, width 16 mm, height 10 mm, length 50 mm, standard DIN 6885 form A.'
  },
  {
    name: '3. SS304 PARALLEL 8,7,40 end RND',
    values: { material: 'SS304', type: 'PARALLEL', s1: '8', s2: '7', s3: '40', end: 'RND' },
    expectedShort: 'SS304 SHAFT KEY PARALLEL 8X7X40 RND',
    expectedLong: 'Stainless steel 304 shaft parallel key, metric, width 8 mm, height 7 mm, length 40 mm, rounded ends.'
  },
  {
    name: '4. MS WOODRUFF 6,25',
    values: { material: 'MS', type: 'WOODRUFF', s1: '6', s2: '25' },
    expectedShort: 'MS SHAFT KEY WOODRUFF 6X25',
    expectedLong: 'Mild steel shaft Woodruff key, metric, width 6 mm, diameter 25 mm.'
  },
  {
    name: '5. 42CRMO4 SPLINE 10,32,50',
    values: { material: '42CRMO4', type: 'SPLINE', s1: '10', s2: '32', s3: '50' },
    expectedShort: '42CRMO4 SHAFT KEY SPLINE 10X32X50',
    expectedLong: '42CrMo4 alloy steel shaft spline key, metric, 10 teeth, outside diameter 32 mm, length 50 mm.'
  },
  {
    name: '6. SADDLE 10,40,50',
    values: { type: 'SADDLE', s1: '10', s2: '40', s3: '50' },
    expectedShort: 'C45 SHAFT KEY SADDLE 10X40X50',
    expectedLong: 'C45 carbon steel shaft saddle key, metric, width 10 mm, length 40 mm, for shaft diameter 50 mm.'
  },
  {
    name: '7. CS DOWEL 8,40',
    values: { material: 'CS', type: 'DOWEL', s1: '8', s2: '40' },
    expectedShort: 'CS SHAFT KEY DOWEL 8X40',
    expectedLong: 'Carbon steel shaft dowel key, metric, diameter 8 mm, length 40 mm.'
  },
  {
    name: '8. AS TANGENTIAL 10,30,100',
    values: { material: 'AS', type: 'TANGENTIAL', s1: '10', s2: '30', s3: '100' },
    expectedShort: 'AS SHAFT KEY TANGENTIAL 10X30X100',
    expectedLong: 'Alloy steel shaft tangential key, metric, thickness 10 mm, width 30 mm, length 100 mm.'
  },
  {
    name: '9. SS316 KENNEDY 12,40',
    values: { material: 'SS316', type: 'KENNEDY', s1: '12', s2: '40' },
    expectedShort: 'SS316 SHAFT KEY KENNEDY 12X40',
    expectedLong: 'Stainless steel 316 shaft Kennedy key, metric, square side 12 mm, length 40 mm.'
  },
  {
    name: '10. DISC 25,6',
    values: { type: 'DISC', s1: '25', s2: '6' },
    expectedShort: 'C45 SHAFT KEY DISC 25X6',
    expectedLong: 'C45 carbon steel shaft disc key, metric, diameter 25 mm, thickness 6 mm.'
  },
  {
    name: '11. MS GIB HEAD 18,11,80',
    values: { material: 'MS', type: 'GIB HEAD', s1: '18', s2: '11', s3: '80' },
    expectedShort: 'MS SHAFT KEY GIB HEAD 18X11X80',
    expectedLong: 'Mild steel shaft gib head key, metric, width 18 mm, height 11 mm, length 80 mm.'
  },
  {
    name: '12. SS316 FEATHER 32,18,200 std DIN6885A (>40 chars)',
    values: { material: 'SS316', type: 'FEATHER', s1: '32', s2: '18', s3: '200', standard: 'DIN6885A' },
    expectedShort: 'SS316 SHAFT KEY FEATHER 32X18X200 DIN6885A',
    expectedLong: 'Stainless steel 316 shaft feather key, metric, width 32 mm, height 18 mm, length 200 mm, standard DIN 6885 form A.',
    checkOver40: true
  },
  {
    name: '13. No material, FEATHER 16,10,50',
    values: { material: '', type: 'FEATHER', s1: '16', s2: '10', s3: '50' },
    expectedShort: '? SHAFT KEY FEATHER 16X10X50',
    expectedLong: '',
    expectedMissing: ['Material']
  }
];

let allPassed = true;
tests.forEach((t, i) => {
  const shortText = mod.buildShortText(t.values);
  const longText = mod.buildLongText(t.values);
  const missing = mod.getMissingRequired(t.values);

  const shortPass = shortText === t.expectedShort;
  const longPass = longText === t.expectedLong;
  let extraPass = true;
  if (t.checkOver40) {
    extraPass = shortText.length > 40;
  }
  if (t.expectedMissing) {
    extraPass = JSON.stringify(missing) === JSON.stringify(t.expectedMissing);
  }

  const passed = shortPass && longPass && extraPass;
  if (!passed) allPassed = false;

  console.log(`Test ${i + 1} (${t.name}): ${passed ? 'PASS' : 'FAIL'}`);
  if (!passed) {
    console.log(`  Got Short: "${shortText}" (len: ${shortText.length})`);
    console.log(`  Exp Short: "${t.expectedShort}"`);
    console.log(`  Got Long : "${longText}"`);
    console.log(`  Exp Long : "${t.expectedLong}"`);
    if (t.expectedMissing) {
      console.log(`  Got Missing:`, missing, `Exp Missing:`, t.expectedMissing);
    }
  }
});

console.log("\n--- Drawing SVG Tests (All 16 Types) ---");
const drawingTypes = ["FEATHER", "PARALLEL", "SQUARE", "SUNK", "SLIDE", "GIB HEAD", "TAPERED", "STEP", "L", "WOODRUFF", "DISC", "DOWEL", "TANGENTIAL", "KENNEDY", "SADDLE", "SPLINE"];
drawingTypes.forEach((dtype, idx) => {
  const svg = mod.buildDrawingSvg({ type: dtype, s1: '16', s2: '10', s3: '50', material: 'C45' }, 'TEST SHAFT KEY');
  const startsSvg = svg.trim().startsWith('<svg');
  const endsSvg = svg.trim().endsWith('</svg>');
  const hasUndefined = svg.includes('undefined');
  const hasNan = svg.includes('NaN');
  const svgPass = startsSvg && endsSvg && !hasUndefined && !hasNan;
  if (!svgPass) allPassed = false;
  console.log(`Drawing Test ${idx + 1} (${dtype}): ${svgPass ? 'PASS' : 'FAIL'} (Starts: ${startsSvg}, Ends: ${endsSvg}, No Undefined: ${!hasUndefined}, No NaN: ${!hasNan})`);
});

if (!allPassed) {
  console.error("\nSome tests FAILED.");
  process.exit(1);
} else {
  console.log("\nAll tests PASSED successfully!");
}

