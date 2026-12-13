import fs from 'fs';
import vm from 'vm';

const code = fs.readFileSync('./public/material/items/bearing.js', 'utf-8');
const window = { QS_MODULES: [] };
vm.createContext({ window, console, Math, String, Object, Array, Boolean });
vm.runInContext(code, { window });

const bearingMod = window.QS_MODULES.find(m => m.id === 'bearing');

console.log('=== DRAWING SVG TEST ===');
const testNumbers = ['', 'ABC', '22216', '30205', '6308', '7007', 'NU330', '51108', 'UCF206', 'NK2512'];
testNumbers.forEach(num => {
  try {
    const svg = bearingMod.buildDrawingSvg({ bearingNumber: num, numberKind: 'ISO number' }, num ? ('BEARING ' + num) : '');
    console.log(`[PASS] Number "${num}": SVG length = ${svg.length}`);
  } catch (err) {
    console.error(`[FAIL] Number "${num}":`, err);
  }
});

console.log('\n=== LONG TEXT TEST ===');
const longTestNums = [
  { num: '6318', brand: 'SKF' },
  { num: '22234', brand: 'SKF' },
  { num: '23036', brand: 'SKF' },
  { num: '6309', brand: 'SKF' }
];
longTestNums.forEach(t => {
  const res = bearingMod.buildLongTextAndWarnings({ bearingNumber: t.num, brand: t.brand, numberKind: 'ISO number' });
  console.log(`\n--- Bearing ${t.num} ${t.brand} ---`);
  console.log(res.longText);
  if (res.warnings.length) console.log('Warnings:', res.warnings);
});
