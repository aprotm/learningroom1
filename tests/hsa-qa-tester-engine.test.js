'use strict';

const test = require('node:test');
const assert = require('node:assert');
const path = require('path');
const fs = require('fs');

const {
  evaluateGate1,
  evaluateGate2,
  evaluateGate3,
  evaluateGate4,
  evaluateGate5,
  evaluateGate6,
  evaluateGate7,
  evaluateGate8,
  evaluateQuestion,
  evaluateDataset,
  runComprehensiveQA,
  generateReproductionTestCode
} = require('../scripts/engine/hsa_qa_tester_engine');

test('HSA-QA-TESTER-ENGINE-V1 Quality Gate Unit & Integration Suite', async (t) => {

  await t.test('GATE 1 - Delimiter Integrity (ERR_GATE1_UNBALANCED_DOLLAR)', () => {
    // Valid: Even count of $
    const validQ = {
      id: 'g1_valid',
      text: 'Cho hàm số $y = x^2$ với $x > 0$.',
      options: [
        { id: 'A', text: '$x = 1$' },
        { id: 'B', text: '$x = 2$' },
        { id: 'C', text: '$x = 3$' },
        { id: 'D', text: '$x = 4$' }
      ],
      correctAnswerId: 'A',
      explanation: 'Ta có $y\' = 2x > 0$.'
    };
    const resValid = evaluateGate1(validQ);
    assert.strictEqual(resValid.passed, true);
    assert.strictEqual(resValid.defect_code, null);

    // Valid: Escaped dollar \$ should not be counted as delimiter
    const validEscapedDollar = {
      ...validQ,
      text: 'Giá trị là \\$100 với $x = 1$.'
    };
    assert.strictEqual(evaluateGate1(validEscapedDollar).passed, true);

    // Defect: Odd count of $ in text
    const badQText = { ...validQ, text: 'Lẻ dấu $x = 1' };
    const resBadText = evaluateGate1(badQText);
    assert.strictEqual(resBadText.passed, false);
    assert.strictEqual(resBadText.defect_code, 'ERR_GATE1_UNBALANCED_DOLLAR');
    assert.ok(resBadText.details.includes('text'));

    // Defect: Odd count in explanation
    const badQExp = { ...validQ, explanation: 'Lẻ dấu $y = 2' };
    const resBadExp = evaluateGate1(badQExp);
    assert.strictEqual(resBadExp.passed, false);
    assert.strictEqual(resBadExp.defect_code, 'ERR_GATE1_UNBALANCED_DOLLAR');
  });

  await t.test('GATE 2 - KaTeX Compiler Crash Check (ERR_GATE2_KATEX_PARSE_FAILURE)', () => {
    // Valid
    const validQ = {
      id: 'g2_valid',
      text: 'Tính giá trị của biểu thức $P = \\sqrt{x^2 + 1}$.',
      explanation: '$$P = \\sqrt{2}$$'
    };
    const resValid = evaluateGate2(validQ);
    assert.strictEqual(resValid.passed, true);
    assert.strictEqual(resValid.defect_code, null);

    // Valid: Escaped dollar \$100 before math expression does NOT cause KaTeX compiler crash
    const escapedDollarQ = {
      id: 'g2_escaped_dollar',
      text: 'Giá vé là \\$100 và hệ số là $x = 1$.'
    };
    assert.strictEqual(evaluateGate2(escapedDollarQ).passed, true);

    // Defect: KaTeX syntax error
    const badSyntaxQ = {
      id: 'g2_bad_syntax',
      text: 'Biểu thức lỗi $\\frac{1}$.'
    };
    const resSyntax = evaluateGate2(badSyntaxQ);
    assert.strictEqual(resSyntax.passed, false);
    assert.strictEqual(resSyntax.defect_code, 'ERR_GATE2_KATEX_PARSE_FAILURE');

    // Defect: Empty $$ block
    const emptyBlockQ = {
      id: 'g2_empty',
      text: 'Biểu thức trống: $$ $$'
    };
    const resEmpty = evaluateGate2(emptyBlockQ);
    assert.strictEqual(resEmpty.passed, false);
    assert.strictEqual(resEmpty.defect_code, 'ERR_GATE2_KATEX_PARSE_FAILURE');

    // Defect: Empty inline math block $ $
    const emptyInlineQ = {
      id: 'g2_empty_inline',
      text: 'Biểu thức inline trống: $ $'
    };
    const resEmptyInline = evaluateGate2(emptyInlineQ);
    assert.strictEqual(resEmptyInline.passed, false);
    assert.strictEqual(resEmptyInline.defect_code, 'ERR_GATE2_KATEX_PARSE_FAILURE');

    // Defect: Nested $ in $$
    const nestedDollarQ = {
      id: 'g2_nested',
      explanation: '$$S = \\int_0^1 $f(x)$ dx$$'
    };
    const resNested = evaluateGate2(nestedDollarQ);
    assert.strictEqual(resNested.passed, false);
    assert.strictEqual(resNested.defect_code, 'ERR_GATE2_KATEX_PARSE_FAILURE');

    // Defect: Unclosed display math $$ delimiter even when overall dollar count is even
    const unclosedDisplayQ = {
      id: 'g2_unclosed_display',
      text: 'Cho hàm số $$f(x) = x^2\nvới điều kiện $x > 0$ và $y > 0$'
    };
    const resUnclosedDisplay = evaluateGate2(unclosedDisplayQ);
    assert.strictEqual(resUnclosedDisplay.passed, false);
    assert.strictEqual(resUnclosedDisplay.defect_code, 'ERR_GATE2_KATEX_PARSE_FAILURE');
    assert.ok(resUnclosedDisplay.details.includes('Unclosed display math block delimiter'));

    // Defect: Unclosed inline math $ delimiter across newlines
    const unclosedInlineQ = {
      id: 'g2_unclosed_inline',
      text: 'Giá trị $x = 1 và $y = 2\nTiếp theo $z = 3 và $w = 4'
    };
    const resUnclosedInline = evaluateGate2(unclosedInlineQ);
    assert.strictEqual(resUnclosedInline.passed, false);
    assert.strictEqual(resUnclosedInline.defect_code, 'ERR_GATE2_KATEX_PARSE_FAILURE');

    // Gate 1 & 2 coverage for passage and passageTitle fields
    const passageDefectQ = {
      id: 'g2_passage_defect',
      passage: 'Đoạn trích có công thức lỗi $\\frac{1}{}$',
      passageTitle: 'Tiêu đề có lẻ dấu $x = 1'
    };
    assert.strictEqual(evaluateGate1(passageDefectQ).passed, false);
    assert.strictEqual(evaluateGate1(passageDefectQ).defect_code, 'ERR_GATE1_UNBALANCED_DOLLAR');
    assert.strictEqual(evaluateGate2(passageDefectQ).passed, false);
    assert.strictEqual(evaluateGate2(passageDefectQ).defect_code, 'ERR_GATE2_KATEX_PARSE_FAILURE');
  });

  await t.test('GATE 3 - Regex & Escape Artifacts (ERR_GATE3_TEX_ESCAPE_DEFECT)', () => {
    // Valid
    const validQ = {
      id: 'g3_valid',
      text: 'Tọa độ điểm $I\\left(-\\dfrac{1}{2}; 1\\right)$'
    };
    const resValid = evaluateGate3(validQ);
    assert.strictEqual(resValid.passed, true);
    assert.strictEqual(resValid.defect_code, null);

    // Valid: English words like 'right.', 'weight.', 'eight.' should not trigger false positive
    const validEnglishQ = {
      id: 'g3_english',
      text: 'Turn to the right. The weight is eight.'
    };
    assert.strictEqual(evaluateGate3(validEnglishQ).passed, true);

    // Defect: Truncated ight)
    const badIght = {
      id: 'g3_bad_ight',
      text: 'Tọa độ điểm $I(-\\dfrac{1}{2}ight)$'
    };
    const resIght = evaluateGate3(badIght);
    assert.strictEqual(resIght.passed, false);
    assert.strictEqual(resIght.defect_code, 'ERR_GATE3_TEX_ESCAPE_DEFECT');

    // Defect: \ight)
    const badSlashIght = {
      id: 'g3_bad_slash_ight',
      text: 'Tọa độ điểm $I(-\\dfrac{1}{2}\\ight)$'
    };
    assert.strictEqual(evaluateGate3(badSlashIght).passed, false);

    // Defect: \r\right)
    const badCrRight = {
      id: 'g3_bad_cr',
      text: 'Biểu thức $I\\r\\right)$'
    };
    const resCr = evaluateGate3(badCrRight);
    assert.strictEqual(resCr.passed, false);
    assert.strictEqual(resCr.defect_code, 'ERR_GATE3_TEX_ESCAPE_DEFECT');
  });

  await t.test('GATE 4 - Multiline KaTeX Alignment (ERR_GATE4_UNWRAPPED_MULTILINE_MATH)', () => {
    // Valid wrapped in aligned
    const validQ = {
      id: 'g4_valid',
      explanation: '$$\\begin{aligned}\nx &= 1 \\\\\ny &= 2\n\\end{aligned}$$'
    };
    const resValid = evaluateGate4(validQ);
    assert.strictEqual(resValid.passed, true);
    assert.strictEqual(resValid.defect_code, null);

    // Valid nested cases inside aligned
    const validNestedQ = {
      id: 'g4_nested',
      explanation: '$$\\begin{aligned}\nf(x) &= \\begin{cases} 1 \\\\ 2 \\end{cases} \\\\\ng(x) &= 3\n\\end{aligned}$$'
    };
    assert.strictEqual(evaluateGate4(validNestedQ).passed, true);

    // Defect: \\ without aligned or cases
    const badQ = {
      id: 'g4_bad',
      explanation: '$$x = 1 \\\\ y = 2$$'
    };
    const resBad = evaluateGate4(badQ);
    assert.strictEqual(resBad.passed, false);
    assert.strictEqual(resBad.defect_code, 'ERR_GATE4_UNWRAPPED_MULTILINE_MATH');

    // Defect: \\ outside of environment even when aligned is present elsewhere in block
    const badPartialEnvQ = {
      id: 'g4_bad_partial',
      explanation: '$$\\begin{aligned}\nx = 1\n\\end{aligned}\n\\\\\ny = 2$$'
    };
    const resBadPartial = evaluateGate4(badPartialEnvQ);
    assert.strictEqual(resBadPartial.passed, false);
    assert.strictEqual(resBadPartial.defect_code, 'ERR_GATE4_UNWRAPPED_MULTILINE_MATH');
  });

  await t.test('GATE 5 - Cluster Context Specification (ERR_GATE5_PASSAGE_STRUCTURE_INVALID)', () => {
    // Valid cluster
    const validCluster = {
      id: 'g5_valid',
      isGroup: true,
      passageTitle: 'Đoạn trích Tuyên ngôn Độc lập',
      groupInstruction: 'Dựa vào thông tin dưới đây để trả lời các câu hỏi:',
      sharedPassage: 'Đoạn trích văn bản mẫu dài hơn một trăm ký tự nhằm đáp ứng đầy đủ điều kiện kiểm tra độ dài tối thiểu của ngữ liệu chùm theo quy chuẩn ma trận đề thi ĐGNL HSA.'
    };
    const resValid = evaluateGate5(validCluster);
    assert.strictEqual(resValid.passed, true);

    // Defect: groupInstruction > 200 chars
    const badInstruction = {
      ...validCluster,
      groupInstruction: 'A'.repeat(205)
    };
    const resInstr = evaluateGate5(badInstruction);
    assert.strictEqual(resInstr.passed, false);
    assert.strictEqual(resInstr.defect_code, 'ERR_GATE5_PASSAGE_STRUCTURE_INVALID');

    // Defect: passageTitle > 80 chars
    const badTitle = {
      ...validCluster,
      passageTitle: 'T'.repeat(85)
    };
    const resTitle = evaluateGate5(badTitle);
    assert.strictEqual(resTitle.passed, false);
    assert.strictEqual(resTitle.defect_code, 'ERR_GATE5_PASSAGE_STRUCTURE_INVALID');

    // Defect: passage < 100 chars
    const badPassage = {
      ...validCluster,
      sharedPassage: 'Quá ngắn (dưới 100 ký tự).'
    };
    const resPassage = evaluateGate5(badPassage);
    assert.strictEqual(resPassage.passed, false);
    assert.strictEqual(resPassage.defect_code, 'ERR_GATE5_PASSAGE_STRUCTURE_INVALID');
  });

  await t.test('GATE 6 - Option IDs & Answer Key Determinism (ERR_GATE6_NON_STANDARD_MCQ_OR_KEY)', () => {
    // Valid MCQ
    const validMcq = {
      id: 'g6_valid_mcq',
      type: 'mcq',
      options: [
        { id: 'A', text: '1' },
        { id: 'B', text: '2' },
        { id: 'C', text: '3' },
        { id: 'D', text: '4' }
      ],
      correctAnswerId: 'B'
    };
    assert.strictEqual(evaluateGate6(validMcq).passed, true);

    // Defect MCQ: Non-standard option IDs
    const badMcqIds = {
      ...validMcq,
      options: [
        { id: 'opt-1', text: '1' },
        { id: 'opt-2', text: '2' },
        { id: 'opt-3', text: '3' },
        { id: 'opt-4', text: '4' }
      ],
      correctAnswerId: 'opt-2'
    };
    const resBadIds = evaluateGate6(badMcqIds);
    assert.strictEqual(resBadIds.passed, false);
    assert.strictEqual(resBadIds.defect_code, 'ERR_GATE6_NON_STANDARD_MCQ_OR_KEY');

    // Defect MCQ: Missing option (only 3 options)
    const badCount = {
      ...validMcq,
      options: [
        { id: 'A', text: '1' },
        { id: 'B', text: '2' },
        { id: 'C', text: '3' }
      ]
    };
    assert.strictEqual(evaluateGate6(badCount).passed, false);

    // Valid Short Answer: integer, decimal, simplified fraction, negative numbers
    const validShort = {
      id: 'g6_valid_short',
      type: 'short_answer',
      correctAnswerId: '360'
    };
    assert.strictEqual(evaluateGate6(validShort).passed, true);

    const validShortDec = {
      id: 'g6_valid_short_dec',
      type: 'short_answer',
      correctAnswerId: '12,5'
    };
    assert.strictEqual(evaluateGate6(validShortDec).passed, true);

    const validShortFrac = {
      id: 'g6_valid_short_frac',
      type: 'short_answer',
      correctAnswerId: '3/4'
    };
    assert.strictEqual(evaluateGate6(validShortFrac).passed, true);

    const validShortNegFrac = {
      id: 'g6_valid_short_neg_frac',
      type: 'short_answer',
      correctAnswerId: '-5/2'
    };
    assert.strictEqual(evaluateGate6(validShortNegFrac).passed, true);

    // Defect Short Answer: Division by zero fraction
    const badZeroDenom = {
      id: 'g6_zero_denom',
      type: 'short_answer',
      correctAnswerId: '5/0'
    };
    assert.strictEqual(evaluateGate6(badZeroDenom).passed, false);
    assert.strictEqual(evaluateGate6(badZeroDenom).defect_code, 'ERR_GATE6_NON_STANDARD_MCQ_OR_KEY');

    // Defect Short Answer: Decimal inside fraction numerator
    const badDecFrac = {
      id: 'g6_dec_frac',
      type: 'short_answer',
      correctAnswerId: '1.5/2'
    };
    assert.strictEqual(evaluateGate6(badDecFrac).passed, false);

    // Defect Short Answer: Non-numeric answer key
    const badShort = {
      id: 'g6_bad_short',
      type: 'short_answer',
      correctAnswerId: 'KhongXacDinh'
    };
    const resBadShort = evaluateGate6(badShort);
    assert.strictEqual(resBadShort.passed, false);
    assert.strictEqual(resBadShort.defect_code, 'ERR_GATE6_NON_STANDARD_MCQ_OR_KEY');

    // Robustness: Null options do not throw unhandled exception
    const nullOptionsQ = {
      id: 'g6_null_options',
      type: 'mcq',
      options: [null, null, null, null],
      correctAnswerId: 'A'
    };
    const resNullOpts = evaluateGate6(nullOptionsQ);
    assert.strictEqual(resNullOpts.passed, false);
    assert.strictEqual(resNullOpts.defect_code, 'ERR_GATE6_NON_STANDARD_MCQ_OR_KEY');
  });

  await t.test('GATE 7 - SVG Vector Monochrome & Layout Constraints (ERR_GATE7_SVG_CONSTRAINT_VIOLATION)', () => {
    // Valid SVG
    const validSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 320" width="100%" stroke="#000000" fill="none" style="max-width: 420px; height: auto; display: block; margin: 0 auto;">
      <text x="100" y="100" fill="#000000" stroke="#ffffff" stroke-width="3px" paint-order="stroke fill">A</text>
    </svg>`;
    const validQ = {
      id: 'g7_valid',
      figures: [{ svg_code: validSvg }]
    };
    assert.strictEqual(evaluateGate7(validQ).passed, true);

    // Valid: Direct svg_data on question is evaluated
    const validSvgDataQ = {
      id: 'g7_svg_data',
      svg_data: validSvg
    };
    assert.strictEqual(evaluateGate7(validSvgDataQ).passed, true);

    // Valid: Marker ID with hex characters does not trigger false positive color error
    const svgWithMarker = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" style="max-width: 100px; height: auto;">
      <defs><marker id="face" markerWidth="8" markerHeight="6"></marker></defs>
      <line x1="0" y1="0" x2="10" y2="10" stroke="#000000" marker-end="url(#face)"/>
    </svg>`;
    assert.strictEqual(evaluateGate7({ id: 'g7_marker', svg_data: svgWithMarker }).passed, true);

    // Defect: explanation_svg with unauthorized color is properly caught
    const badExplanationSvg = {
      id: 'g7_bad_exp_svg',
      explanation_svg: `<svg viewBox="0 0 520 320" style="max-width: 520px; height: auto;"><circle cx="10" cy="10" r="5" fill="#DC2626"/></svg>`
    };
    const resBadExpSvg = evaluateGate7(badExplanationSvg);
    assert.strictEqual(resBadExpSvg.passed, false);
    assert.strictEqual(resBadExpSvg.defect_code, 'ERR_GATE7_SVG_CONSTRAINT_VIOLATION');

    // Defect 1: forbidden height="auto" attribute
    const badHeightAuto = validSvg.replace('width="100%"', 'width="100%" height="auto"');
    const resHeightAuto = evaluateGate7({ id: 'g7_h', figures: [{ svg_code: badHeightAuto }] });
    assert.strictEqual(resHeightAuto.passed, false);
    assert.strictEqual(resHeightAuto.defect_code, 'ERR_GATE7_SVG_CONSTRAINT_VIOLATION');

    // Defect 2: unauthorized color (e.g. red hex or named color)
    const badColor = validSvg.replace('stroke="#000000"', 'stroke="#FF0000"');
    const resColor = evaluateGate7({ id: 'g7_c', figures: [{ svg_code: badColor }] });
    assert.strictEqual(resColor.passed, false);
    assert.strictEqual(resColor.defect_code, 'ERR_GATE7_SVG_CONSTRAINT_VIOLATION');

    const badNamedColor = validSvg.replace('fill="none"', 'fill="red"');
    const resNamedColor = evaluateGate7({ id: 'g7_named_color', figures: [{ svg_code: badNamedColor }] });
    assert.strictEqual(resNamedColor.passed, false);
    assert.strictEqual(resNamedColor.defect_code, 'ERR_GATE7_SVG_CONSTRAINT_VIOLATION');

    // Defect 2b: invalid viewBox with non-zero origin
    const badViewBoxOrigin = validSvg.replace('viewBox="0 0 460 320"', 'viewBox="10 20 460 320"');
    const resBadVb = evaluateGate7({ id: 'g7_bad_vb', figures: [{ svg_code: badViewBoxOrigin }] });
    assert.strictEqual(resBadVb.passed, false);
    assert.strictEqual(resBadVb.defect_code, 'ERR_GATE7_SVG_CONSTRAINT_VIOLATION');

    // Defect 3: text missing paint-order="stroke fill"
    const badText = validSvg.replace('paint-order="stroke fill"', '');
    const resText = evaluateGate7({ id: 'g7_t', figures: [{ svg_code: badText }] });
    assert.strictEqual(resText.passed, false);
    assert.strictEqual(resText.defect_code, 'ERR_GATE7_SVG_CONSTRAINT_VIOLATION');
  });

  await t.test('GATE 8 - Pedagogical Macro-Structure & Slop Ban (ERR_GATE8_PEDAGOGY_OR_SLOP_DEFECT)', () => {
    // Valid 4-block explanation
    const validExp = `**1. Phương pháp & Mấu chốt tư duy:**
- Dạng toán: Khảo sát hàm số.
- Mấu chốt tư duy: Đặt ẩn phụ $t = x^2$.

**2. Lời giải chi tiết:**
- Bước 1: Khảo sát đạo hàm:
  $$f'(x) = 0$$

**3. Thực chiến Casio & Cảnh báo bẫy thi:**
- Kỹ thuật bấm máy Casio fx-580VN X: Bấm trực tiếp nghiệm.
- Cảnh báo bẫy sai lầm: Quên điều kiện $t \\ge 0$.

**4. Kết luận:**
- Đáp án: Chọn B.`;

    const validQ = {
      id: 'g8_valid',
      type: 'mcq',
      explanation: validExp
    };
    assert.strictEqual(evaluateGate8(validQ).passed, true);

    // Valid cross-subject heading adaptation
    const literatureExp = validExp.replace('**3. Thực chiến Casio & Cảnh báo bẫy thi:**', '**3. Kỹ thuật loại trừ & Cảnh báo bẫy phương án nhiễu:**');
    assert.strictEqual(evaluateGate8({ ...validQ, explanation: literatureExp }).passed, true);

    // Defect: Missing block 3
    const missingBlockExp = `**1. Phương pháp & Mấu chốt tư duy:**
- Dạng toán: Khảo sát hàm số.

**2. Lời giải chi tiết:**
$$x = 1$$

**4. Kết luận:**
- Đáp án: Chọn B.`;
    const resMissing = evaluateGate8({ ...validQ, explanation: missingBlockExp });
    assert.strictEqual(resMissing.passed, false);
    assert.strictEqual(resMissing.defect_code, 'ERR_GATE8_PEDAGOGY_OR_SLOP_DEFECT');

    // Defect: AI Slop word ('delve')
    const slopExp = validExp + '\n\nLet us delve into this solution.';
    const resSlop = evaluateGate8({ ...validQ, explanation: slopExp });
    assert.strictEqual(resSlop.passed, false);
    assert.strictEqual(resSlop.defect_code, 'ERR_GATE8_PEDAGOGY_OR_SLOP_DEFECT');

    // Defect: AI Slop with smart quote ("it’s important to note")
    const smartQuoteSlop = validExp + '\n\nit’s important to note that x > 0.';
    assert.strictEqual(evaluateGate8({ ...validQ, explanation: smartQuoteSlop }).passed, false);

    // Defect: Prohibited emoji
    const emojiExp = validExp.replace('**1.', '🎯 **1.');
    const resEmoji = evaluateGate8({ ...validQ, explanation: emojiExp });
    assert.strictEqual(resEmoji.passed, false);
    assert.strictEqual(resEmoji.defect_code, 'ERR_GATE8_PEDAGOGY_OR_SLOP_DEFECT');
  });

  await t.test('Standalone Reproduction Test Code Generation & Execution', () => {
    const failedQ = {
      id: 'test_q_fail',
      type: 'mcq',
      text: 'Lẻ dấu $x = 1',
      options: [
        { id: '1', text: 'A' },
        { id: '2', text: 'B' }
      ],
      correctAnswerId: 'Z',
      explanation: 'Empty explanation block'
    };

    const res = evaluateQuestion(failedQ);
    assert.strictEqual(res.status, 'FAIL');
    assert.ok(typeof res.reproduction_test_code === 'string');
    assert.ok(res.reproduction_test_code.includes('require(\'node:assert\')'));
    assert.ok(res.reproduction_test_code.includes('ERR_GATE1_UNBALANCED_DOLLAR'));

    // Verify reproduction code independently executes and fails as expected
    let exitCode = null;
    const origExit = process.exit;
    const origError = console.error;
    process.exit = (code) => { exitCode = code; throw new Error('EXIT_' + code); };
    console.error = () => {};
    try {
      const fn = new Function('require', 'process', 'console', 'Buffer', res.reproduction_test_code);
      fn(require, process, console, Buffer);
    } catch (err) {
      // Expected to catch process.exit(1) on reproduction
    } finally {
      process.exit = origExit;
      console.error = origError;
    }
    assert.strictEqual(exitCode, 1, 'Reproduction script must exit with code 1 indicating successful defect reproduction');
  });

  await t.test('Comprehensive QA Pipeline Evaluation across SOLVED_TARGET_QUESTIONS & Exams', async () => {
    const masterReport = runComprehensiveQA({
      baseDir: path.resolve(__dirname, '..')
    });

    assert.ok(masterReport, 'Master report must be generated');
    assert.strictEqual(masterReport.target_id, 'HSA-QA-TEST-SUITE-MASTER');
    assert.strictEqual(typeof masterReport.timestamp, 'string');
    assert.ok(['PASS', 'FAIL'].includes(masterReport.status));
    assert.strictEqual(masterReport.assertions.length, 8);
    assert.ok(masterReport.summary.total_targets >= 40, 'Must evaluate at least 40 targets (1 target dataset + 42 exams)');
    assert.ok(masterReport.summary.total_questions >= 3000, 'Must evaluate > 3000 questions in total');
    assert.strictEqual(masterReport.total_gates_checked, masterReport.summary.total_questions * 8);

    // Save master JSON report to docs/
    const reportPath = path.resolve(__dirname, '../docs/HSA_QA_TEST_EXECUTION_REPORT.json');
    fs.writeFileSync(reportPath, JSON.stringify(masterReport, null, 2), 'utf8');
    assert.ok(fs.existsSync(reportPath), 'HSA_QA_TEST_EXECUTION_REPORT.json must be written to docs/');

    // Also generate and save target questions report
    const solvedTargetsFile = path.resolve(__dirname, '../docs/SOLVED_TARGET_QUESTIONS.json');
    if (fs.existsSync(solvedTargetsFile)) {
      const solvedTargetsReport = evaluateDataset(solvedTargetsFile, 'SOLVED_TARGET_QUESTIONS');
      const solvedReportPath = path.resolve(__dirname, '../docs/HSA_QA_TEST_REPORT_SOLVED_TARGETS.json');
      fs.writeFileSync(solvedReportPath, JSON.stringify(solvedTargetsReport, null, 2), 'utf8');
      assert.ok(fs.existsSync(solvedReportPath), 'HSA_QA_TEST_REPORT_SOLVED_TARGETS.json must be written to docs/');

      const reviewerFolder = 'E:/testcapture/.agents/teamwork/reviewer_1';
      if (fs.existsSync(reviewerFolder)) {
        fs.writeFileSync(path.join(reviewerFolder, 'HSA_QA_TEST_REPORT_SOLVED_TARGETS.json'), JSON.stringify(solvedTargetsReport, null, 2), 'utf8');
        fs.writeFileSync(path.join(reviewerFolder, 'HSA_QA_TEST_EXECUTION_REPORT.json'), JSON.stringify(masterReport, null, 2), 'utf8');
      }

      const reviewer2Folder = 'E:/testcapture/.agents/teamwork/reviewer_2';
      if (fs.existsSync(reviewer2Folder)) {
        fs.writeFileSync(path.join(reviewer2Folder, 'HSA_QA_TEST_REPORT_SOLVED_TARGETS.json'), JSON.stringify(solvedTargetsReport, null, 2), 'utf8');
        fs.writeFileSync(path.join(reviewer2Folder, 'HSA_QA_TEST_EXECUTION_REPORT.json'), JSON.stringify(masterReport, null, 2), 'utf8');
      }

      const reviewer3Folder = 'E:/testcapture/.agents/teamwork/reviewer_3';
      if (fs.existsSync(reviewer3Folder)) {
        fs.writeFileSync(path.join(reviewer3Folder, 'HSA_QA_TEST_REPORT_SOLVED_TARGETS.json'), JSON.stringify(solvedTargetsReport, null, 2), 'utf8');
        fs.writeFileSync(path.join(reviewer3Folder, 'HSA_QA_TEST_EXECUTION_REPORT.json'), JSON.stringify(masterReport, null, 2), 'utf8');
      }
    }

    // Also write report to implementer state folder if accessible
    const stateFolder = 'E:/testcapture/.agents/teamwork/implementer_1';
    if (fs.existsSync(stateFolder)) {
      fs.writeFileSync(path.join(stateFolder, 'HSA_QA_TEST_EXECUTION_REPORT.json'), JSON.stringify(masterReport, null, 2), 'utf8');
    }

    // Verify all defect codes emitted belong strictly to the 8 defined codes
    const authorizedDefectCodes = new Set([
      'ERR_GATE1_UNBALANCED_DOLLAR',
      'ERR_GATE2_KATEX_PARSE_FAILURE',
      'ERR_GATE3_TEX_ESCAPE_DEFECT',
      'ERR_GATE4_UNWRAPPED_MULTILINE_MATH',
      'ERR_GATE5_PASSAGE_STRUCTURE_INVALID',
      'ERR_GATE6_NON_STANDARD_MCQ_OR_KEY',
      'ERR_GATE7_SVG_CONSTRAINT_VIOLATION',
      'ERR_GATE8_PEDAGOGY_OR_SLOP_DEFECT'
    ]);
    for (const code of Object.keys(masterReport.summary.defect_breakdown)) {
      assert.ok(authorizedDefectCodes.has(code), `Master report defect code "${code}" must be one of the 8 authorized codes`);
    }

    console.log(`\n=======================================================`);
    console.log(`HSA-QA-TESTER-ENGINE-V1 EXECUTION COMPLETE`);
    console.log(`Targets Evaluated: ${masterReport.summary.total_targets}`);
    console.log(`Total Questions:   ${masterReport.summary.total_questions}`);
    console.log(`Total Gates:       ${masterReport.summary.total_gates_checked}`);
    console.log(`Gates Passed:      ${masterReport.gates_passed}`);
    console.log(`Gates Failed:      ${masterReport.gates_failed}`);
    console.log(`Overall Status:    [${masterReport.status}]`);
    console.log(`Defect Breakdown:`);
    for (const [code, count] of Object.entries(masterReport.summary.defect_breakdown)) {
      console.log(`  - ${code}: ${count}`);
    }
    console.log(`=======================================================\n`);
  });

  await t.test('CLI Execution, Directory & Missing Target Robustness', () => {
    // 1. Directory evaluation in evaluateDataset
    const dirReport = evaluateDataset(path.resolve(__dirname, '../src/data/exams'));
    assert.ok(dirReport);
    assert.strictEqual(dirReport.target_id, 'exams');
    assert.strictEqual(dirReport.summary.total_questions, 3100);
    assert.strictEqual(dirReport.assertions.length, 8);

    // 2. Non-existent file in evaluateDataset
    const missingReport = evaluateDataset('non_existent_file.json');
    assert.ok(missingReport);
    assert.strictEqual(missingReport.status, 'FAIL');
    assert.strictEqual(missingReport.total_gates_checked, 8);
    assert.strictEqual(missingReport.gates_failed, 8);
    assert.ok(missingReport.summary.error.includes('File or directory not found'));
    assert.ok(typeof missingReport.reproduction_test_code === 'string');

    // 3. Inline dataset object evaluation
    const inlineReport = evaluateDataset({ id: 'inline_test', questions: [] });
    assert.ok(inlineReport);
    assert.strictEqual(inlineReport.target_id, 'inline_test');
    assert.strictEqual(inlineReport.summary.total_questions, 0);
  });

});
