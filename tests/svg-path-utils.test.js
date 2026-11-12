'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { compactPathData, compactLongPaths, findBrokenPaths } = require('../scripts/svg_path_utils');

function makePath(n) {
  let d = 'M 100.00,200.00';
  for (let i = 1; i < n; i++) d += ` L ${(100 + i * 1.5).toFixed(2)},${(200 - i * 0.7).toFixed(2)}`;
  return d + ' Z';
}

test('compactPathData giữ tọa độ, không sinh "L L"', () => {
  const out = compactPathData(makePath(120), 2);
  assert.strictEqual(findBrokenPaths(`<path d="${out}"/>`).length, 0);
  assert.ok(/^M100,200 L/.test(out));
  assert.ok(out.trim().endsWith('Z'));
  assert.ok(out.length < makePath(120).length / 2);
});

test('compactPathData giữ điểm cuối', () => {
  const out = compactPathData(makePath(121), 2);
  assert.ok(out.endsWith('L280,116 Z'), out.slice(-30));
});

test('findBrokenPaths bắt được "L L L"', () => {
  assert.strictEqual(findBrokenPaths('<path d="M 1,2 L L L L Z"/>').length, 1);
  assert.strictEqual(findBrokenPaths('<path d="M 1,2 L 3,4 L 5,6"/>').length, 0);
});

test('compactLongPaths chỉ nén path dài', () => {
  const short = '<path d="M 1,2 L 3,4"/>';
  assert.strictEqual(compactLongPaths(short), short);
  const long = `<path d="${makePath(400)}"/>`;
  assert.ok(compactLongPaths(long).length < long.length / 2);
});
