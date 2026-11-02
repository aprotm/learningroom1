const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const katex = require("katex");
const { preprocessLatex, isImageEmbeddedInText } = require("../scripts/latexHelper.js");

test("Dual-Layer Remediation & Render Parity Integrity Suite", async (t) => {

  // Test 1: Question dinh-luong-07-q5 Options
  await t.test("1. dinh-luong-07-q5 options are cleanly closed and render without raw LaTeX errors", () => {
    const exam = JSON.parse(fs.readFileSync(path.resolve("src/data/exams/dinh-luong-07.json"), "utf8"));
    const allQ = exam.questions || (exam.sections ? exam.sections.flatMap(s => s.questions) : []);
    const q5 = allQ.find(q => q.id === "dinh-luong-07-q5");

    assert.ok(q5, "dinh-luong-07-q5 must exist in exam file");
    for (const opt of q5.options) {
      assert.ok(opt.text.endsWith("$"), `Option ${opt.id} must end with closed $: ${opt.text}`);
      const rendered = preprocessLatex(opt.text);
      assert.ok(!rendered.includes("=$\\pm"), `Must not fragment delimiter before \\pm: ${rendered}`);
      assert.ok(!rendered.includes("k$\\in"), `Must not fragment delimiter before \\in: ${rendered}`);
      assert.ok(rendered.startsWith("$") && rendered.endsWith("$"), `Option must be single clean math block: ${rendered}`);

      // Compile math content with KaTeX throwOnError: true
      const mathContent = rendered.replace(/^\$|\$$/g, "");
      assert.doesNotThrow(() => {
        katex.renderToString(mathContent, { throwOnError: true });
      }, `KaTeX must compile '${mathContent}' without any syntax error`);
    }
  });

  // Test 2: dinh-luong-07-q42 & q45 image embedding check
  await t.test("2. dinh-luong-07-q42 and q45 have isImageEmbeddedInText === true (zero duplicate figure)", () => {
    const exam = JSON.parse(fs.readFileSync(path.resolve("src/data/exams/dinh-luong-07.json"), "utf8"));
    const allQ = exam.questions || (exam.sections ? exam.sections.flatMap(s => s.questions) : []);
    const q42 = allQ.find(q => q.id === "dinh-luong-07-q42");
    const q45 = allQ.find(q => q.id === "dinh-luong-07-q45");

    assert.strictEqual(isImageEmbeddedInText(q42.text, q42.imageUrl), true, "q42 image must be recognized as embedded");
    assert.strictEqual(isImageEmbeddedInText(q45.text, q45.imageUrl), true, "q45 image must be recognized as embedded");
  });

  // Test 3: Zero unclosed dollars across all exam files
  await t.test("3. Zero unclosed single dollar delimiters across all exam options", () => {
    const examsDir = path.resolve("src/data/exams");
    const files = fs.readdirSync(examsDir).filter(f => f.endsWith(".json"));
    let unclosedCount = 0;

    for (const file of files) {
      const data = JSON.parse(fs.readFileSync(path.join(examsDir, file), "utf8"));
      const questions = data.questions || (data.sections ? data.sections.flatMap(s => s.questions) : []);
      for (const q of questions) {
        if (Array.isArray(q.options)) {
          for (const opt of q.options) {
            if (typeof opt.text === "string" && opt.text.trim()) {
              const stripped = opt.text.replace(/\$\$/g, "");
              const dollars = (stripped.match(/\$/g) || []).length;
              if (dollars % 2 !== 0) {
                unclosedCount++;
                console.error(`Unclosed in ${q.id} option: ${opt.text}`);
              }
            }
          }
        }
      }
    }

    assert.strictEqual(unclosedCount, 0, "All options across all exams must have even/closed dollar delimiters");
  });

  // Test 4: QuestionRenderer, ExamPreviewModal, MistakeNotebook use isImageEmbeddedInText
  await t.test("4. UI components use isImageEmbeddedInText to guard standalone image rendering", () => {
    const qrCode = fs.readFileSync(path.resolve("src/components/exam/QuestionRenderer.tsx"), "utf8");
    const epmCode = fs.readFileSync(path.resolve("src/components/exam/ExamPreviewModal.tsx"), "utf8");
    const mnCode = fs.readFileSync(path.resolve("src/components/mistakes/MistakeNotebook.tsx"), "utf8");

    assert.ok(qrCode.includes("!isImageEmbeddedInText(effectiveText, question.imageUrl)"), "QuestionRenderer must guard with isImageEmbeddedInText");
    assert.ok(epmCode.includes("!isImageEmbeddedInText(processedText, q.imageUrl)"), "ExamPreviewModal must guard with isImageEmbeddedInText");
    assert.ok(mnCode.includes("!isImageEmbeddedInText(currentQ.text, currentQ.imageUrl)"), "MistakeNotebook line 181 must guard with isImageEmbeddedInText");
    assert.ok(mnCode.includes("!isImageEmbeddedInText(item.text, item.imageUrl)"), "MistakeNotebook line 624 must guard with isImageEmbeddedInText");
  });

  // Test 5: LatexEditorialHero duplicate elimination
  await t.test("5. LatexEditorialHero avoids duplicating the derivation in 'Mấu chốt tư duy'", () => {
    const heroCode = fs.readFileSync(path.resolve("src/components/home/LatexEditorialHero.tsx"), "utf8");
    assert.ok(heroCode.includes("currentQ.methodHint !== currentQ.reason"), "Hero must only show methodHint when distinct from reason");
  });

  // Test 6: HTML <u> tag whitespace immunity
  await t.test("6. preprocessLatex and healUnclosedDelimiters protect HTML <u> tags from math breakage", () => {
    const engStem = "Pointing at someone is usually considered rude but it is <u > acceptable</u> when teachers want to attract their students' attention in class.";
    const processedEng = preprocessLatex(engStem);
    assert.ok(processedEng.includes("<u>"), "Tag with whitespace must be normalized to <u>");
    assert.ok(processedEng.includes("</u>"), "Closing tag must be </u>");
    assert.ok(!processedEng.includes("$u >"), "Must not create math $u >");
  });
});
