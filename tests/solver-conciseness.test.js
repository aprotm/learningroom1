'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { validatePedagogicalSolution, SYSTEM_PROMPT } = require('../scripts/engine/pedagogical_solver_engine');

function build(nBlocks) {
  const blocks = Array.from({ length: nBlocks }, (_, i) => `$$x_${i} = ${i}$$`).join('\n\n');
  return '**1. Phương pháp & Mấu chốt tư duy:**\n- Dạng toán: a\n\n**2. Lời giải chi tiết:**\n' + blocks +
    '\n\n**3. Thực chiến Casio & Cảnh báo bẫy thi:**\n- Casio: 1+1 = 2\n\n**4. Kết luận:**\n- Đáp án: Chọn A';
}

test('cảnh báo lời giải rườm rà khi có hơn 5 khối $$', () => {
  const r = validatePedagogicalSolution(build(8), { type: 'mcq' });
  assert.ok((r.warnings || []).some(w => /rườm rà/i.test(w)), JSON.stringify(r));
});

test('không cảnh báo khi lời giải gọn', () => {
  const r = validatePedagogicalSolution(build(3), { type: 'mcq' });
  assert.deepStrictEqual(r.warnings || [], []);
});

test('SYSTEM_PROMPT có giới hạn độ dài lời giải', () => {
  assert.ok(/TỐI ĐA [0-9\-]+ KHỐI/i.test(SYSTEM_PROMPT));
});
