'use strict';

const test = require('node:test');
const assert = require('node:assert');

const {
  SYSTEM_PROMPT,
  FEW_SHOT_EXEMPLARS,
  postProcessExplanation,
  extractAnswerKey,
  validatePedagogicalSolution
} = require('../scripts/engine/pedagogical_solver_engine');

const { evaluateGate8 } = require('../scripts/engine/hsa_qa_tester_engine');

test('Concise HSA Solver Spec (API_SOLVER_TRAINING_SPEC.md Alignment)', async (t) => {

  await t.test('1. SYSTEM_PROMPT mandates concise natural flow and bans administrative 4 blocks', () => {
    assert.ok(!SYSTEM_PROMPT.includes('CẤU TRÚC BẮT BUỘC (4 KHỐI):'), 'Prompt must NOT mandate 4 administrative blocks');
    assert.ok(SYSTEM_PROMPT.includes('VĂN PHONG TỰ NHIÊN'), 'Prompt must require natural flow');
    assert.ok(SYSTEM_PROMPT.includes('**Đáp án:**'), 'Prompt must require **Đáp án:** single-line answer');
  });

  await t.test('2. FEW_SHOT_EXEMPLARS align with API_SOLVER_TRAINING_SPEC.md without 4-block bloat', () => {
    assert.strictEqual(FEW_SHOT_EXEMPLARS.length, 6, 'Must include 6 exemplars from spec');
    for (const ex of FEW_SHOT_EXEMPLARS) {
      assert.ok(!ex.solution.includes('**1. Phương pháp & Mấu chốt tư duy:**'), 'Exemplars must not contain Khối 1 heading');
      assert.ok(!ex.solution.includes('**2. Lời giải chi tiết:**'), 'Exemplars must not contain Khối 2 heading');
      assert.ok(!ex.solution.includes('**4. Kết luận:**'), 'Exemplars must not contain Khối 4 heading');
      assert.ok(ex.solution.includes('**Đáp án:**'), 'Exemplars must end with **Đáp án:** [value]');
    }
  });

  await t.test('3. extractAnswerKey extracts clean single answer without "Chọn" or bullet prefix', () => {
    assert.strictEqual(extractAnswerKey('Ta có $x = 1$.\n\n**Đáp án:** A', 'mcq'), 'A');
    assert.strictEqual(extractAnswerKey('Ta có $x = 1$.\n\n**Đáp án:** 1513', 'short_answer'), '1513');
    assert.strictEqual(extractAnswerKey('Xác suất $P = 31/300$.\n\n**Đáp án:** 31/300', 'short_answer'), '31/300');
    assert.strictEqual(extractAnswerKey('**4. Kết luận:**\n- Đáp án: Chọn B.', 'mcq'), 'B');
  });

  await t.test('4. postProcessExplanation normalizes answer lines to **Đáp án:** <val> and preserves concise math', () => {
    const rawLegacy = `Ta có $y' = 0 \\iff x = 0$.\n\n**4. Kết luận:**\n- Đáp án: Chọn A.`;
    const cleaned = postProcessExplanation(rawLegacy);
    assert.ok(cleaned.includes('**Đáp án:** A'), 'Must normalize to **Đáp án:** A');
    assert.ok(!cleaned.includes('**1. Phương pháp & Mấu chốt tư duy:**'), 'Must NOT inject 4 blocks into concise text');
  });

  await t.test('5. Gate 8 (QA Engine) accepts the new concise natural solution', () => {
    const conciseSolution = `Ta có:
$$y' = 3x^2 - 6x = 0 \\iff \\left[ \\begin{aligned} x &= 0 \\implies y = 2 \\\\ x &= 2 \\implies y = -2 \\end{aligned} \\right.$$

Vì hệ số $a = 1 > 0$ nên hàm số đạt cực đại tại $x = 0$.
Tọa độ điểm cực đại của đồ thị hàm số là $(0; 2)$.

Casio: Bấm giải phương trình bậc ba hoặc CALC tại $x = 0$ và $x = 2$.

**Đáp án:** A`;

    const q = { id: 'test-concise-q1', type: 'mcq', explanation: conciseSolution };
    const res = evaluateGate8(q);
    assert.strictEqual(res.passed, true, `Gate 8 must pass concise solution. Details: ${res.details}`);
  });

});
