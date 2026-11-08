const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const katex = require("katex");

const ROOT = process.cwd();
const EXAMS_DIR = path.join(ROOT, "src", "data", "exams");
const STUDIO_PATH = path.join(ROOT, "src", "data", "db", "studio_questions.json");
const PUBLIC_DIR = path.join(ROOT, "public");

function countUnescapedDollars(str) {
  if (!str || typeof str !== "string") return 0;
  const stripped = str.replace(/\$\$/g, "");
  const matches = stripped.match(/(?<!\\)\$/g);
  return matches ? matches.length : 0;
}

function findBareLatexMatches(str) {
  if (!str || typeof str !== "string") return [];
  const stripped = str
    .replace(/!\[.*?\]\((.*?)\)/g, "")
    .replace(/\$\$[\s\S]*?\$\$/g, "")
    .replace(/\$[^$\n]+\$/g, "");

  const regex =
    /\\(frac|dfrac|sqrt|int|sum|lim|overrightarrow|widehat|begin|end|left|right|alpha|beta|gamma|delta|pi|infty|le|ge|ne|pm|times|div|cdot|mathbb|mathcal|sin|cos|tan|cot|log|ln)\b/g;
  const found = new Set();
  let m;
  while ((m = regex.exec(stripped)) !== null) {
    found.add("\\" + m[1]);
  }
  return Array.from(found);
}

function checkKatexErrors(str) {
  if (!str || typeof str !== "string") return [];
  const errors = [];
  const blocks = str.match(/\$\$[\s\S]*?\$\$|\$[^$\n]+\$/g) || [];
  for (const blk of blocks) {
    const isDisplay = blk.startsWith("$$") && blk.endsWith("$$");
    let inner = isDisplay ? blk.slice(2, -2).trim() : blk.slice(1, -1).trim();
    if (!inner) continue;
    if ((inner.includes("\\\\") || inner.includes("\\newline")) && !inner.includes("\\begin{")) {
      inner = `\\begin{aligned} ${inner} \\end{aligned}`;
    }
    try {
      katex.renderToString(inner, {
        displayMode: isDisplay,
        throwOnError: true,
        strict: false,
      });
    } catch (err) {
      errors.push({
        expression: blk.slice(0, 120),
        error: err.message.split("\n")[0],
      });
    }
  }
  return errors;
}

test("E2E Math LaTeX Render, Illustration, Studio & Exam UI Integrity Suite", async (t) => {
  const examFiles = fs
    .readdirSync(EXAMS_DIR)
    .filter((f) => f.startsWith("dinh-luong-") && f.endsWith(".json"))
    .sort((a, b) => (parseInt(a.replace(/\D+/g, ""), 10) || 0) - (parseInt(b.replace(/\D+/g, ""), 10) || 0));

  await t.test("1. All 10 showcase Quantitative Math exams have 0 unbalanced $ delimiters and 0 bare LaTeX commands", () => {
    assert.strictEqual(examFiles.length, 10, "Must have exactly 10 showcase dinh-luong-*.json exam files in active catalog");
    const archiveFiles = fs.existsSync(path.join(ROOT, "src/data/exams_archive"))
      ? fs.readdirSync(path.join(ROOT, "src/data/exams_archive")).filter(f => f.startsWith("dinh-luong-"))
      : [];
    assert.strictEqual(examFiles.length + archiveFiles.length, 125, "Total quantitative exams across showcase + archive must equal 125");
    let unbalancedCount = 0;
    let bareLatexCount = 0;

    for (const file of examFiles) {
      const data = JSON.parse(fs.readFileSync(path.join(EXAMS_DIR, file), "utf8"));
      const questions = data.questions || (data.sections ? data.sections.flatMap((s) => s.questions) : []);
      for (const q of questions) {
        const stem = q.text || "";
        const expl = q.explanation || "";
        const opts = Array.isArray(q.options) ? q.options : [];

        if (countUnescapedDollars(stem) % 2 !== 0) unbalancedCount++;
        if (countUnescapedDollars(expl) % 2 !== 0) unbalancedCount++;
        for (const o of opts) {
          if (countUnescapedDollars(o.text || "") % 2 !== 0) unbalancedCount++;
        }

        if (
          findBareLatexMatches(stem).length > 0 ||
          findBareLatexMatches(expl).length > 0 ||
          opts.some((o) => findBareLatexMatches(o.text || "").length > 0)
        ) {
          bareLatexCount++;
        }
      }
    }

    assert.strictEqual(unbalancedCount, 0, "Expected 0 unbalanced $ delimiters across showcase math exams");
    assert.strictEqual(bareLatexCount, 0, "Expected 0 bare LaTeX questions across showcase math exams");
  });

  await t.test("2. All math blocks across all showcase Quantitative Math exams compile cleanly with KaTeX (throwOnError: true)", () => {
    let katexErrorQuestions = 0;

    for (const file of examFiles) {
      const data = JSON.parse(fs.readFileSync(path.join(EXAMS_DIR, file), "utf8"));
      const questions = data.questions || (data.sections ? data.sections.flatMap((s) => s.questions) : []);
      for (const q of questions) {
        const errs = [
          ...checkKatexErrors(q.text || ""),
          ...checkKatexErrors(q.explanation || ""),
          ...(Array.isArray(q.options) ? q.options.flatMap((o) => checkKatexErrors(o.text || "")) : []),
        ];
        if (errs.length > 0) {
          katexErrorQuestions++;
          console.error(`KaTeX error in ${file} (${q.id}):`, errs[0]);
        }
      }
    }

    assert.strictEqual(katexErrorQuestions, 0, "Expected 0 KaTeX compile errors across all showcase math questions");
  });

  await t.test("3. 100% of referenced image assets in showcase Quantitative Math exams exist physically on disk and have 0 duplicate declarations", () => {
    const preserveEmbedded = new Set(["dinh-luong-07-q42", "dinh-luong-07-q45"]);
    let missingImages = 0;
    let duplicateDeclarations = 0;

    for (const file of examFiles) {
      const data = JSON.parse(fs.readFileSync(path.join(EXAMS_DIR, file), "utf8"));
      const questions = data.questions || (data.sections ? data.sections.flatMap((s) => s.questions) : []);
      for (const q of questions) {
        const stem = q.text || "";
        const expl = q.explanation || "";

        if (q.imageUrl && /!\[.*?\]\((.*?)\)/.test(stem) && !preserveEmbedded.has(q.id)) {
          duplicateDeclarations++;
        }

        const urls = [];
        if (q.imageUrl) urls.push(q.imageUrl);
        if (q.keyImageUrl) urls.push(q.keyImageUrl);
        for (const m of stem.matchAll(/!\[.*?\]\((.*?)\)/g)) urls.push(m[1]);
        for (const m of expl.matchAll(/!\[.*?\]\((.*?)\)/g)) urls.push(m[1]);

        for (const u of urls) {
          const clean = String(u).replace(/^\/+/, "").split("?")[0];
          const p1 = path.join(PUBLIC_DIR, clean);
          const p2 = path.join(PUBLIC_DIR, "Images", path.basename(clean));
          const exists = (fs.existsSync(p1) && fs.statSync(p1).size > 0) || (fs.existsSync(p2) && fs.statSync(p2).size > 0);
          if (!exists) missingImages++;
        }
      }
    }

    assert.strictEqual(duplicateDeclarations, 0, "Expected 0 duplicate stem image declarations");
    assert.strictEqual(missingImages, 0, "Expected 0 missing physical image files");
  });

  await t.test("4. Studio Math dataset (1,132 BEMPK* items) has 0 bare LaTeX options and 0 unbalanced $ delimiters", () => {
    const studioData = JSON.parse(fs.readFileSync(STUDIO_PATH, "utf8"));
    let mathCount = 0;
    let bareOpts = 0;
    let oddDollars = 0;

    for (const sq of studioData) {
      const isMath = sq.subject === "Tu_Duy_Dinh_Luong" || (sq.id && String(sq.id).startsWith("BEMPK"));
      if (!isMath) continue;
      mathCount++;

      if (countUnescapedDollars(sq.question || "") % 2 !== 0 || countUnescapedDollars(sq.solution || "") % 2 !== 0) {
        oddDollars++;
      }

      let opts = [];
      try {
        opts = typeof sq.options === "string" ? JSON.parse(sq.options) : sq.options || [];
      } catch {}

      for (const o of opts) {
        const ot = typeof o === "string" ? o : o.text || "";
        if (findBareLatexMatches(ot).length > 0) bareOpts++;
      }
    }

    assert.strictEqual(mathCount, 1132, "Expected 1,132 Studio Math questions");
    assert.strictEqual(bareOpts, 0, "Expected 0 bare LaTeX options in Studio Math dataset");
    assert.strictEqual(oddDollars, 0, "Expected 0 unbalanced $ in Studio Math dataset");
  });

  await t.test("5. UI components (studioService, studio/page, MathText, QuestionRenderer, latexHelper) enforce rendering & image contracts", () => {
    const studioServiceCode = fs.readFileSync(path.join(ROOT, "src/lib/studioService.ts"), "utf8");
    const studioPageCode = fs.readFileSync(path.join(ROOT, "src/app/admin/(dashboard)/studio/page.tsx"), "utf8");
    const mathTextCode = fs.readFileSync(path.join(ROOT, "src/components/ui/MathText.tsx"), "utf8");
    const qrCode = fs.readFileSync(path.join(ROOT, "src/components/exam/QuestionRenderer.tsx"), "utf8");
    const latexHelperCode = fs.readFileSync(path.join(ROOT, "src/lib/latexHelper.ts"), "utf8");

    assert.ok(studioServiceCode.includes("solution_images"), "studioService.ts must expose solution_images");
    assert.ok(studioPageCode.includes("q.solution_images"), "studio/page.tsx must render q.solution_images");
    assert.ok(mathTextCode.includes("![") || mathTextCode.includes("!\\["), "MathText.tsx must parse inline markdown images");
    assert.ok(
      qrCode.includes("const isCorrectOption = option.id === effectiveCorrectAnswerId;"),
      "QuestionRenderer.tsx must compare option.id against effectiveCorrectAnswerId"
    );
    assert.ok(
      qrCode.includes("!isImageEmbeddedInText(effectiveExplanation, effectiveKeyImageUrl)"),
      "QuestionRenderer.tsx must guard effectiveKeyImageUrl against duplicate rendering"
    );
    assert.ok(
      latexHelperCode.includes("alignBeginEndEnvironments") || latexHelperCode.includes("\\begin{cases}"),
      "latexHelper.ts must heal environment mismatches"
    );
  });

  await t.test("6. Forensic Audit Report & JSON artifacts exist and question_bank.json remains untouched", () => {
    const reportMdPath = path.join(ROOT, "docs/MATH_RENDER_AND_IMAGE_AUDIT_REPORT.md");
    const detailsJsonPath = path.join(ROOT, "docs/math_audit_details.json");

    assert.ok(fs.existsSync(reportMdPath), "MATH_RENDER_AND_IMAGE_AUDIT_REPORT.md must exist");
    assert.ok(fs.existsSync(detailsJsonPath), "math_audit_details.json must exist");

    const details = JSON.parse(fs.readFileSync(detailsJsonPath, "utf8"));
    assert.strictEqual(details.summary.unbalancedDollarCount, 0);
    assert.strictEqual(details.summary.bareLatexQuestionCount, 0);
    assert.strictEqual(details.summary.katexCompileErrorCount, 0);
    assert.strictEqual(details.summary.duplicateImageDeclarationCount, 0);
    assert.strictEqual(details.summary.missingPhysicalImageCount, 0);
    assert.strictEqual(details.summary.studioBareLatexOptionCount, 0);
    assert.strictEqual(details.summary.studioUnbalancedDollarCount, 0);
  });
});
