const fs = require('fs');
const path = require('path');
const { compactLongPaths, findBrokenPaths } = require('./svg_path_utils');

const file = path.resolve(__dirname, '../docs/SOLVED_TARGET_QUESTIONS.json');
const qs = JSON.parse(fs.readFileSync(file, 'utf8'));
let n = 0;
for (const q of qs) {
  for (const fig of q.figures || []) {
    const code = fig.svg_code || '';
    if (Buffer.byteLength(code) / 1024 <= 12) continue;
    const out = compactLongPaths(code, 2);
    if (findBrokenPaths(out).length) throw new Error('Path hỏng sau khi nén: ' + q.id);
    fig.svg_code = out;
    if (fig.svg) fig.svg = out;
    n++;
    console.log(`${q.id}: ${(Buffer.byteLength(code) / 1024).toFixed(1)} -> ${(Buffer.byteLength(out) / 1024).toFixed(1)} KB`);
  }
}
fs.writeFileSync(file, JSON.stringify(qs, null, 2), 'utf8');
console.log('Đã nén', n, 'hình');
