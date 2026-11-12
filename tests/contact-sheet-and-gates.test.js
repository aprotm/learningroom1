'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { scanQuestion } = require('../scripts/scanner_exam_linter');
const { evaluateQuestion } = require('../scripts/engine/hsa_qa_tester_engine');
const { generateContactSheetHtml, stripFigureTokens } = require('../scripts/engine/contact_sheet_generator');
const { plotMathCurve } = require('../scripts/engine/svg_render_engine');

const okSvg = (d) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" style="max-width: 100px; height: auto;"><path d="${d}" fill="none" stroke="#000000"/></svg>`;
const baseQ = (extra) => ({
  id: 't1', text: 'Äá» $x$', type: 'mcq',
  options: ['A', 'B', 'C', 'D'].map(id => ({ id, text: `$${id}$` })),
  correctAnswerId: 'A', explanation: '', ...extra,
});

test('Gate 7 (linter) bÃ¡o lá»—i path há»ng "L L L"', () => {
  const q = baseQ({ figures: [{ svg_code: okSvg('M 1,2 L L L L Z') }] });
  const r = scanQuestion(q, 0);
  assert.ok(r.errors.some(e => /Gate 7/.test(e) && /path/i.test(e)), JSON.stringify(r.errors));
});

test('Gate 7 (linter) cáº£nh bÃ¡o tá»a Ä‘á»™ vÆ°á»£t viewBox', () => {
  const q = baseQ({ figures: [{ svg_code: okSvg('M 1,2 L 50,150 L 60,-20') }] });
  const r = scanQuestion(q, 0);
  assert.strictEqual(r.errors.length, 0, JSON.stringify(r.errors));
  assert.ok(r.warnings.some(w => /viewBox/i.test(w)), JSON.stringify(r.warnings));
});

test('Gate 6 (linter) suy ra type khi thiáº¿u: MCQ thiáº¿u phÆ°Æ¡ng Ã¡n pháº£i lá»—i', () => {
  const q = baseQ({ type: undefined, options: [{ id: 'A', text: '$1$' }, { id: 'B', text: '$2$' }] });
  const r = scanQuestion(q, 0);
  assert.ok(r.errors.some(e => /Gate 6/.test(e)), JSON.stringify(r.errors));
});

test('Gate 7 (QA engine) báº¯t path há»ng', () => {
  const q = baseQ({ figures: [{ svg_code: okSvg('M 1,2 L L L L Z') }] });
  const rep = evaluateQuestion(q, 0);
  const g7 = rep.assertions.find(a => a.gate === 'GATE_7');
  assert.strictEqual(g7.passed, false);
});

test('stripFigureTokens bá» [FIG_n]', () => {
  assert.strictEqual(stripFigureTokens('Cho hÃ¬nh váº½\n[FIG_1]\nTÃ­nh $x$').includes('[FIG_'), false);
});

test('Contact sheet khÃ´ng lá»™ [FIG_1] vÃ  khÃ´ng gáº¯n PASS khi cÃ³ lá»—i', () => {
  const bad = baseQ({ text: 'Xem hÃ¬nh [FIG_1]', figures: [{ svg_code: okSvg('M 1,2 L L L Z') }] });
  const html = generateContactSheetHtml([bad]);
  assert.strictEqual(/\[FIG_\d+\]/.test(html.replace(/<svg[\s\S]*?<\/svg>/g, '')), false);
  assert.ok(!html.includes('PASS 8 Cá»”NG'), 'cÃ¢u lá»—i khÃ´ng Ä‘Æ°á»£c gáº¯n PASS');
});

test('plotMathCurve káº¹p y trong khung khi cÃ³ clamp', () => {
  const d = plotMathCurve(x => x * x * x, -5, 5, 50, (x, y) => [x * 10 + 50, 100 - y], { minY: 5, maxY: 95 });
  const ys = [...d.matchAll(/,(-?[\d.]+)/g)].map(m => Number(m[1]));
  assert.ok(ys.every(y => y >= 5 && y <= 95), ys.join(','));
});
