/**
 * Forensic Math Render, LaTeX, Illustration & Key Auditor
 * Scans:
 *  1. 125 Quantitative Exams (src/data/exams/dinh-luong-*.json)
 *  2. Studio Math Dataset (src/data/db/studio_questions.json)
 *  3. Physical Image Assets (public/Images/)
 *  4. KaTeX AST Compilation Check
 * Outputs:
 *  - docs/math_audit_details.json
 *  - docs/MATH_RENDER_AND_IMAGE_AUDIT_REPORT.md
 */

const fs = require("fs");
const path = require("path");
const katex = require("katex");

const ROOT = process.cwd();
const EXAMS_DIR = path.join(ROOT, "src", "data", "exams");
const STUDIO_PATH = path.join(ROOT, "src", "data", "db", "studio_questions.json");
const PUBLIC_DIR = path.join(ROOT, "public");
const DOCS_DIR = path.join(ROOT, "docs");

function countUnescapedDollars(str) {
  if (!str || typeof str !== "string") return 0;
  const stripped = str.replace(/\$\$/g, "");
  const matches = stripped.match(/(?<!\\)\$/g);
  return matches ? matches.length : 0;
}

function findBareLatexMatches(str) {
  if (!str || typeof str !== "string") return [];
  // Strip out valid $$...$$ and $...$ blocks and markdown image links
  const stripped = str
    .replace(/!\[.*?\]\((.*?)\)/g, "")
    .replace(/\$\$[\s\S]*?\$\$/g, "")
    .replace(/\$[^$\n]+\$/g, "");

  const regex = /\\(frac|dfrac|sqrt|int|sum|lim|overrightarrow|widehat|begin|end|left|right|alpha|beta|gamma|delta|pi|infty|le|ge|ne|pm|times|div|cdot|mathbb|mathcal|sin|cos|tan|cot|log|ln)\b/g;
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
        expression: blk.length > 120 ? blk.slice(0, 120) + "..." : blk,
        error: err.message.split("\n")[0],
      });
    }
  }
  return errors;
}

function extractAnswerLetter(correctAnswerId, opts, qNum, idx) {
  if (!correctAnswerId) return null;
  const s = String(correctAnswerId).trim();
  if (Array.isArray(opts) && opts.length === 4) {
    const foundIdx = opts.findIndex((o) => o && String(o.id).trim() === s);
    if (foundIdx !== -1) return String.fromCharCode(65 + foundIdx);
  }
  const m1 = s.match(/^opt-\d+-([a-d])$/i);
  if (m1) return m1[1].toUpperCase();
  const m2 = s.match(/^([A-D])$/i);
  if (m2) return m2[1].toUpperCase();
  return s;
}

function extractConclusionLetter(explanation) {
  if (!explanation || typeof explanation !== "string") return null;
  const patterns = [
    /(?:Chọn\s+đáp\s+án|Vậy\s+chọn\s+đáp\s+án|Chọn\s+phương\s+án|Đáp\s+án\s+đúng\s+là)\s*:?\s*\**([A-D])\b/gi,
    /(?:Kết\s+luận\s*:[\s\S]{0,60}?(?:Chọn|Đáp\s+án))\s*:?\s*\**([A-D])\b/gi,
    /(?:^|\n)\s*[-•*]?\s*(?:Chọn|Đáp\s+án)\s*:?\s*\**([A-D])\**\s*\.?\s*(?:\n|$)/gim,
  ];
  for (const rx of patterns) {
    let last = null;
    let m;
    while ((m = rx.exec(explanation)) !== null) {
      last = m[1].toUpperCase();
    }
    if (last) return last;
  }
  return null;
}

function checkImageExists(imgPath) {
  if (!imgPath) return { exists: true, resolved: null };
  const clean = String(imgPath).replace(/^\/+/, "").split("?")[0];
  const fullPath = path.join(PUBLIC_DIR, clean);
  if (fs.existsSync(fullPath)) {
    const stat = fs.statSync(fullPath);
    return { exists: stat.size > 0, size: stat.size, resolved: clean };
  }
  // Check case-insensitive fallback under public/Images
  const base = path.basename(clean);
  const altPath = path.join(PUBLIC_DIR, "Images", base);
  if (fs.existsSync(altPath)) {
    const stat = fs.statSync(altPath);
    return { exists: stat.size > 0, size: stat.size, resolved: "Images/" + base };
  }
  return { exists: false, size: 0, resolved: clean };
}

function runAudit() {
  const examFiles = fs
    .readdirSync(EXAMS_DIR)
    .filter((f) => f.startsWith("dinh-luong-") && f.endsWith(".json"))
    .sort((a, b) => {
      const na = parseInt(a.replace(/\D+/g, ""), 10) || 0;
      const nb = parseInt(b.replace(/\D+/g, ""), 10) || 0;
      return na - nb;
    });

  const report = {
    generatedAt: new Date().toISOString(),
    summary: {
      totalExams: examFiles.length,
      totalExamQuestions: 0,
      examsWithInvalidQuestionCount: 0,
      missingVisualQuestionsCount: 0,
      keyMismatchCount: 0,
      emptyExplanationCount: 0,
      unbalancedDollarCount: 0,
      bareLatexQuestionCount: 0,
      katexCompileErrorCount: 0,
      duplicateImageDeclarationCount: 0,
      missingPhysicalImageCount: 0,
      studioMathQuestionsCount: 0,
      studioBareLatexOptionCount: 0,
      studioSolutionImagesHiddenCount: 0,
      studioUnbalancedDollarCount: 0,
    },
    groupA_ReviewRequired: {
      examsNot50Questions: [],
      missingVisualQuestions: [],
      keyVsExplanationMismatches: [],
      emptyExplanations: [],
    },
    groupB_AutoRemediable: {
      unbalancedDollars: [],
      bareLatexInExams: [],
      katexCompileErrors: [],
      duplicateImageDeclarations: [],
      missingPhysicalImages: [],
      studioIssues: {
        bareLatexOptions: [],
        hiddenSolutionImages: [],
        unbalancedDollars: [],
      },
    },
  };

  for (const file of examFiles) {
    const fullPath = path.join(EXAMS_DIR, file);
    const data = JSON.parse(fs.readFileSync(fullPath, "utf8"));
    const questions = data.questions || (data.sections ? data.sections.flatMap((s) => s.questions) : []);

    if (questions.length !== 50) {
      // Find duplicate question numbers or IDs
      const numCounts = {};
      questions.forEach((q, idx) => {
        const n = q.questionNumber || idx + 1;
        numCounts[n] = (numCounts[n] || 0) + 1;
      });
      const dupNums = Object.entries(numCounts)
        .filter(([, c]) => c > 1)
        .map(([n]) => Number(n));

      report.groupA_ReviewRequired.examsNot50Questions.push({
        file,
        examId: data.id || file.replace(".json", ""),
        title: data.title,
        questionCount: questions.length,
        duplicateQuestionNumbers: dupNums,
        extraQuestionsPreview: questions.slice(49).map((q) => ({
          id: q.id,
          questionNumber: q.questionNumber,
          textSnippet: (q.text || "").slice(0, 140),
        })),
      });
    }

    for (let idx = 0; idx < questions.length; idx++) {
      const q = questions[idx];
      report.summary.totalExamQuestions++;
      const qNum = q.questionNumber || idx + 1;
      const stem = q.text || "";
      const expl = q.explanation || "";
      const opts = Array.isArray(q.options) ? q.options : [];

      // 1. Empty explanation check
      if (!expl.trim()) {
        report.groupA_ReviewRequired.emptyExplanations.push({
          file,
          questionId: q.id,
          questionNumber: qNum,
          correctAnswerId: q.correctAnswerId,
          stemSnippet: stem.slice(0, 180),
        });
      }

      // 2. Missing visual asset check
      const lowerStem = stem.toLowerCase();
      const visualTriggers = [
        "hình vẽ",
        "hình bên",
        "đồ thị ở hình",
        "bảng biến thiên như",
        "biểu đồ ở hình",
      ];
      const matchedTrigger = visualTriggers.find((kw) => lowerStem.includes(kw));
      const hasStemImg =
        Boolean(q.imageUrl) ||
        /!\[.*?\]\((.*?)\)/.test(stem) ||
        opts.some((o) => Boolean(o.imageUrl) || /!\[.*?\]\((.*?)\)/.test(o.text || ""));

      if (matchedTrigger && !hasStemImg) {
        report.groupA_ReviewRequired.missingVisualQuestions.push({
          file,
          questionId: q.id,
          questionNumber: qNum,
          matchedTrigger,
          correctAnswer: extractAnswerLetter(q.correctAnswerId, opts, qNum, idx),
          stem: stem.replace(/\s+/g, " ").trim(),
          hasExplanationImage: /!\[.*?\]\((.*?)\)/.test(expl) || Boolean(q.keyImageUrl),
        });
      }

      // 3. Key vs Explanation conclusion check (for 4-option MCQ)
      if (opts.length === 4 && q.correctAnswerId) {
        const keyLetter = extractAnswerLetter(q.correctAnswerId, opts, qNum, idx);
        const conclLetter = extractConclusionLetter(expl);
        const optionIdsMatchCorrect = opts.some((o) => String(o.id).trim() === String(q.correctAnswerId).trim());
        if (
          (keyLetter && conclLetter && /^[A-D]$/.test(keyLetter) && keyLetter !== conclLetter) ||
          !optionIdsMatchCorrect
        ) {
          const optSummary = opts
            .map((o, oIdx) => `${String.fromCharCode(65 + oIdx)} (${o.id}): ${(o.text || "").replace(/\s+/g, " ").trim()}`)
            .join(" | ");
          report.groupA_ReviewRequired.keyVsExplanationMismatches.push({
            file,
            questionId: q.id,
            questionNumber: qNum,
            currentKey: keyLetter,
            correctAnswerIdRaw: q.correctAnswerId,
            optionIdsMatchCorrect,
            explanationConclusion: conclLetter || "N/A (Lệch ID)",
            stemSnippet: stem.replace(/\s+/g, " ").trim().slice(0, 180),
            optionsSummary: optSummary,
            explanationTail: expl.slice(-220).replace(/\s+/g, " ").trim(),
          });
        }
      }

      // 4. Unbalanced '$' check
      if (countUnescapedDollars(stem) % 2 !== 0) {
        report.groupB_AutoRemediable.unbalancedDollars.push({
          file,
          questionId: q.id,
          questionNumber: qNum,
          field: "text",
          snippet: stem.slice(0, 160),
        });
      }
      if (countUnescapedDollars(expl) % 2 !== 0) {
        report.groupB_AutoRemediable.unbalancedDollars.push({
          file,
          questionId: q.id,
          questionNumber: qNum,
          field: "explanation",
          snippet: expl.slice(0, 160),
        });
      }
      opts.forEach((o, oIdx) => {
        if (countUnescapedDollars(o.text || "") % 2 !== 0) {
          report.groupB_AutoRemediable.unbalancedDollars.push({
            file,
            questionId: q.id,
            questionNumber: qNum,
            field: `options[${oIdx}]`,
            snippet: o.text,
          });
        }
      });

      // 5. Bare LaTeX check
      const bareStem = findBareLatexMatches(stem);
      const bareExpl = findBareLatexMatches(expl);
      const bareOpts = [];
      opts.forEach((o, oIdx) => {
        const b = findBareLatexMatches(o.text || "");
        if (b.length > 0) bareOpts.push({ optIndex: oIdx, commands: b, text: o.text });
      });

      if (bareStem.length > 0 || bareExpl.length > 0 || bareOpts.length > 0) {
        report.groupB_AutoRemediable.bareLatexInExams.push({
          file,
          questionId: q.id,
          questionNumber: qNum,
          bareStem,
          bareExpl,
          bareOpts,
        });
      }

      // 6. KaTeX compile check
      const katexErrs = [
        ...checkKatexErrors(stem).map((e) => ({ ...e, field: "text" })),
        ...checkKatexErrors(expl).map((e) => ({ ...e, field: "explanation" })),
      ];
      opts.forEach((o, oIdx) => {
        katexErrs.push(...checkKatexErrors(o.text || "").map((e) => ({ ...e, field: `options[${oIdx}]` })));
      });
      if (katexErrs.length > 0) {
        report.groupB_AutoRemediable.katexCompileErrors.push({
          file,
          questionId: q.id,
          questionNumber: qNum,
          errors: katexErrs,
        });
      }

      // 7. Duplicate Image Declaration check (both stem markdown & imageUrl, excluding regression-protected IDs)
      const PRESERVE_EMBEDDED_IDS = new Set(["dinh-luong-07-q42", "dinh-luong-07-q45"]);
      if (q.imageUrl && /!\[.*?\]\((.*?)\)/.test(stem) && !PRESERVE_EMBEDDED_IDS.has(q.id)) {
        report.groupB_AutoRemediable.duplicateImageDeclarations.push({
          file,
          questionId: q.id,
          questionNumber: qNum,
          imageUrl: q.imageUrl,
        });
      }

      // 8. Physical image existence check
      const allImgRefs = [];
      if (q.imageUrl) allImgRefs.push({ field: "imageUrl", url: q.imageUrl });
      if (q.keyImageUrl) allImgRefs.push({ field: "keyImageUrl", url: q.keyImageUrl });
      for (const m of stem.matchAll(/!\[.*?\]\((.*?)\)/g)) {
        allImgRefs.push({ field: "text_markdown", url: m[1] });
      }
      for (const m of expl.matchAll(/!\[.*?\]\((.*?)\)/g)) {
        allImgRefs.push({ field: "explanation_markdown", url: m[1] });
      }
      for (const ref of allImgRefs) {
        const chk = checkImageExists(ref.url);
        if (!chk.exists) {
          report.groupB_AutoRemediable.missingPhysicalImages.push({
            file,
            questionId: q.id,
            questionNumber: qNum,
            field: ref.field,
            url: ref.url,
          });
        }
      }
    }
  }

  // Scan Studio Questions (studio_questions.json)
  if (fs.existsSync(STUDIO_PATH)) {
    const studioData = JSON.parse(fs.readFileSync(STUDIO_PATH, "utf8"));
    for (const sq of studioData) {
      const isMath = sq.subject === "Tu_Duy_Dinh_Luong" || (sq.id && String(sq.id).startsWith("BEMPK"));
      if (!isMath) continue;
      report.summary.studioMathQuestionsCount++;

      const qText = sq.question || "";
      const sText = sq.solution || "";
      let opts = [];
      try {
        opts = typeof sq.options === "string" ? JSON.parse(sq.options) : sq.options || [];
      } catch {}

      let solImgs = [];
      try {
        solImgs = typeof sq.solution_images === "string" ? JSON.parse(sq.solution_images) : sq.solution_images || [];
      } catch {}

      const studioPagePath = path.join(ROOT, "src", "app", "admin", "(dashboard)", "studio", "page.tsx");
      const studioPageContent = fs.existsSync(studioPagePath) ? fs.readFileSync(studioPagePath, "utf8") : "";
      const studioRendersSolutionImages = studioPageContent.includes("q.solution_images");

      if (Array.isArray(solImgs) && solImgs.length > 0 && !studioRendersSolutionImages) {
        report.groupB_AutoRemediable.studioIssues.hiddenSolutionImages.push({
          id: sq.id,
          status: sq.status,
          solutionImages: solImgs,
        });
      }

      if (countUnescapedDollars(qText) % 2 !== 0 || countUnescapedDollars(sText) % 2 !== 0) {
        report.groupB_AutoRemediable.studioIssues.unbalancedDollars.push({
          id: sq.id,
          qOdd: countUnescapedDollars(qText) % 2 !== 0,
          sOdd: countUnescapedDollars(sText) % 2 !== 0,
        });
      }

      opts.forEach((o, oIdx) => {
        const ot = typeof o === "string" ? o : o.text || "";
        const bare = findBareLatexMatches(ot);
        if (bare.length > 0) {
          report.groupB_AutoRemediable.studioIssues.bareLatexOptions.push({
            id: sq.id,
            optIndex: oIdx,
            text: ot,
            commands: bare,
          });
        }
      });
    }
  }

  // Update summary counts
  report.summary.examsWithInvalidQuestionCount = report.groupA_ReviewRequired.examsNot50Questions.length;
  report.summary.missingVisualQuestionsCount = report.groupA_ReviewRequired.missingVisualQuestions.length;
  report.summary.keyMismatchCount = report.groupA_ReviewRequired.keyVsExplanationMismatches.length;
  report.summary.emptyExplanationCount = report.groupA_ReviewRequired.emptyExplanations.length;
  report.summary.unbalancedDollarCount = report.groupB_AutoRemediable.unbalancedDollars.length;
  report.summary.bareLatexQuestionCount = report.groupB_AutoRemediable.bareLatexInExams.length;
  report.summary.katexCompileErrorCount = report.groupB_AutoRemediable.katexCompileErrors.length;
  report.summary.duplicateImageDeclarationCount = report.groupB_AutoRemediable.duplicateImageDeclarations.length;
  report.summary.missingPhysicalImageCount = report.groupB_AutoRemediable.missingPhysicalImages.length;
  report.summary.studioBareLatexOptionCount = report.groupB_AutoRemediable.studioIssues.bareLatexOptions.length;
  report.summary.studioSolutionImagesHiddenCount = report.groupB_AutoRemediable.studioIssues.hiddenSolutionImages.length;
  report.summary.studioUnbalancedDollarCount = report.groupB_AutoRemediable.studioIssues.unbalancedDollars.length;

  if (!fs.existsSync(DOCS_DIR)) fs.mkdirSync(DOCS_DIR, { recursive: true });
  fs.writeFileSync(path.join(DOCS_DIR, "math_audit_details.json"), JSON.stringify(report, null, 2), "utf8");

  // Generate Markdown Report
  const md = generateMarkdownReport(report);
  fs.writeFileSync(path.join(DOCS_DIR, "MATH_RENDER_AND_IMAGE_AUDIT_REPORT.md"), md, "utf8");

  console.log("Audit completed successfully. Summary:");
  console.log(JSON.stringify(report.summary, null, 2));
}

function generateMarkdownReport(report) {
  const s = report.summary;
  const gA = report.groupA_ReviewRequired;
  const gB = report.groupB_AutoRemediable;

  let lines = [];
  lines.push("# BÁO CÁO KIỂM TOÁN SÂU: HIỂN THỊ LATEX, HÌNH MINH HỌA & ĐÁP ÁN KHO ĐỀ TOÁN HỌC (HSA)");
  lines.push("");
  lines.push(`- **Thời gian kiểm toán:** \`${report.generatedAt}\``);
  lines.push(`- **Phạm vi quét:** \`${s.totalExams}\` đề Tư duy Định lượng (\`${s.totalExamQuestions}\` câu hỏi) + \`${s.studioMathQuestionsCount}\` câu Toán trong Studio (\`BEMPK*\`).`);
  lines.push("");
  lines.push("## 1. TỔNG QUAN SỐ LIỆU KIỂM TOÁN");
  lines.push("");
  lines.push("| Phân Nhóm | Hạng Mục Kiểm Toán | Số Lượng Phát Hiện | Cơ Chế Xử Lý |");
  lines.push("| :--- | :--- | :---: | :--- |");
  lines.push(`| **Nhóm A (Chờ Duyệt Nội Dung)** | Đề bài nhắc tới hình vẽ/đồ thị nhưng khuyết ảnh đính kèm | **${s.missingVisualQuestionsCount} câu** | Liệt kê chi tiết tại Mục 2.1 (Không tự ý vẽ bù/xóa câu) |`);
  lines.push(`| **Nhóm A (Chờ Duyệt Nội Dung)** | Lệch giữa \`correctAnswerId\` (Key chấm) và Kết luận trong \`explanation\` | **${s.keyMismatchCount} câu** | Liệt kê đối chiếu tại Mục 2.2 (Không tự ý đổi Key) |`);
  lines.push(`| **Nhóm A (Chờ Duyệt Nội Dung)** | Câu hỏi bị trống lời giải (\`explanation: ""\`) | **${s.emptyExplanationCount} câu** | Liệt kê tại Mục 2.3 |`);
  lines.push(`| **Nhóm A (Chờ Duyệt Nội Dung)** | Đề thi có số câu khác 50 câu chuẩn HSA | **${s.examsWithInvalidQuestionCount} đề** | Phân tích câu dư tại Mục 2.4 |`);
  lines.push(`| **Nhóm B (Sửa Tự Động UI & JSON)** | Vị trí bị lẻ dấu \`$\` chưa đóng công thức trong 125 đề Toán | **${s.unbalancedDollarCount} vị trí** | Agent tự động cân bằng dấu \`$\` |`);
  lines.push(`| **Nhóm B (Sửa Tự Động UI & JSON)** | Câu hỏi chứa lệnh LaTeX trần ngoài cặp \`$...$\` trong 125 đề Toán | **${s.bareLatexQuestionCount} câu** | Agent tự động bọc \`$...$\` chuẩn KaTeX |`);
  lines.push(`| **Nhóm B (Sửa Tự Động UI & JSON)** | Khai báo trùng ảnh (\`imageUrl\` + Markdown \`![...]\` trong \`text\`) | **${s.duplicateImageDeclarationCount} câu** | Chuẩn hóa đồng nhất tránh lặp đôi hình |`);
  lines.push(`| **Nhóm B (Sửa Tự Động UI & JSON)** | Phương án trắc nghiệm trong Studio chứa LaTeX trần (\`\\cos\`, \`\\frac\`...) | **${s.studioBareLatexOptionCount} phương án** | Chuẩn hóa trong \`studio_questions.json\` & \`latexHelper.ts\` |`);
  lines.push(`| **Nhóm B (Sửa Tự Động UI & JSON)** | Câu hỏi Studio có \`solution_images\` nhưng giao diện Studio chưa hiển thị | **${s.studioSolutionImagesHiddenCount} câu** | Nâng cấp \`studioService.ts\` & \`studio/page.tsx\` |`);
  lines.push(`| **Nhóm B (Sửa Tự Động UI & JSON)** | File ảnh vật lý bị thiếu trên ổ đĩa \`public/Images/\` | **${s.missingPhysicalImageCount} file** | Kiểm tra tồn tại 100% file ảnh vật lý |`);
  lines.push("");

  // Section 2.1: 31 Missing Visual Questions
  lines.push("---");
  lines.push("");
  lines.push(`## 2. CHI TIẾT NHÓM A: CÁC CÂU HỎI CẦN DUYỆT NỘI DUNG / ĐÁP ÁN`);
  lines.push("");
  lines.push(`### 2.1. Danh sách ${gA.missingVisualQuestions.length} câu nhắc đến hình vẽ / đồ thị nhưng khuyết ảnh đề bài`);
  lines.push("");
  lines.push("| STT | File Đề | Câu Số | Mã Câu Hỏi | Cụm Từ Nhận Diện | Đáp Án | Có Ảnh Ở Lời Giải? | Nội Dung Đề Bài |");
  lines.push("| :---: | :--- | :---: | :--- | :--- | :---: | :---: | :--- |");
  gA.missingVisualQuestions.forEach((item, idx) => {
    const safeStem = item.stem.replace(/\|/g, "\\|");
    lines.push(
      `| ${idx + 1} | \`${item.file}\` | Câu ${item.questionNumber} | \`${item.questionId}\` | "${item.matchedTrigger}" | **${item.correctAnswer || "N/A"}** | ${item.hasExplanationImage ? "Có" : "Không"} | ${safeStem} |`
    );
  });
  lines.push("");

  // Section 2.2: 51 Key vs Explanation Mismatches
  lines.push(`### 2.2. Danh sách ${gA.keyVsExplanationMismatches.length} câu có Đáp án chấm (\`correctAnswerId\`) lệch với Kết luận Lời giải`);
  lines.push("");
  lines.push("| STT | File Đề | Câu Số | Mã Câu Hỏi | Key Đang Chấm | Kết Luận Lời Giải | Tóm Tắt Đề & Phương Án | Trích Đoạn Cuối Lời Giải |");
  lines.push("| :---: | :--- | :---: | :--- | :---: | :---: | :--- | :--- |");
  gA.keyVsExplanationMismatches.forEach((item, idx) => {
    const safeStem = item.stemSnippet.replace(/\|/g, "\\|");
    const safeOpts = item.optionsSummary.replace(/\|/g, " / ");
    const safeTail = item.explanationTail.replace(/\|/g, "\\|");
    lines.push(
      `| ${idx + 1} | \`${item.file}\` | Câu ${item.questionNumber} | \`${item.questionId}\` | **${item.currentKey}** | **${item.explanationConclusion}** | ${safeStem} <br/> *(Phương án: ${safeOpts})* | ${safeTail} |`
    );
  });
  lines.push("");

  // Section 2.3: Empty explanations
  lines.push(`### 2.3. Danh sách ${gA.emptyExplanations.length} câu bị trống lời giải (\`explanation\`)`);
  lines.push("");
  if (gA.emptyExplanations.length === 0) {
    lines.push("- Không có câu nào bị trống lời giải.");
  } else {
    lines.push("| STT | File Đề | Câu Số | Mã Câu Hỏi | Key Hiện Tại | Nội Dung Đề Bài |");
    lines.push("| :---: | :--- | :---: | :--- | :---: | :--- |");
    gA.emptyExplanations.forEach((item, idx) => {
      lines.push(
        `| ${idx + 1} | \`${item.file}\` | Câu ${item.questionNumber} | \`${item.questionId}\` | \`${item.correctAnswerId}\` | ${item.stemSnippet.replace(/\|/g, "\\|")} |`
      );
    });
  }
  lines.push("");

  // Section 2.4: Exams with != 50 questions
  lines.push(`### 2.4. Danh sách ${gA.examsNot50Questions.length} đề thi có số lượng câu khác 50`);
  lines.push("");
  gA.examsNot50Questions.forEach((ex, idx) => {
    lines.push(`- **${idx + 1}. \`${ex.file}\` (${ex.title}):** Tổng số **${ex.questionCount} câu**.`);
    if (ex.duplicateQuestionNumbers.length > 0) {
      lines.push(`  - Số thứ tự câu bị lặp: \`Câu ${ex.duplicateQuestionNumbers.join(", ")}\`.`);
    }
    ex.extraQuestionsPreview.forEach((eq) => {
      lines.push(`  - Câu cuối (\`#${eq.questionNumber}\` - \`${eq.id}\`): ${eq.textSnippet.replace(/\s+/g, " ")}`);
    });
  });
  lines.push("");

  // Section 3: Technical Root-Cause Analysis & Auto-Remediation Details
  lines.push("---");
  lines.push("");
  lines.push("## 3. PHÂN TÍCH KỸ THUẬT NHÓM B & HƯỚNG XỬ LÝ TỰ ĐỘNG");
  lines.push("");
  lines.push("### 3.1. Tại tầng Admin Studio (`/admin/studio` & `studioService.ts`)");
  lines.push(`1. **Ẩn 56 sơ đồ lời giải (\`solution_images\`):** Trong \`src/ data/db/studio_questions.json\`, có **${s.studioSolutionImagesHiddenCount} câu Toán** chứa mảng ảnh lời giải trong trường \`solution_images\`. Tuy nhiên \`studioService.ts\` chưa parse trường này và \`studio/page.tsx\` chỉ mới render \`q.images\` (ảnh đề bài).`);
  lines.push(`   - **Xử lý:** Bổ sung \`solution_images: parseJsonSafe<string[]>(r.solution_images, [])\` trong \`studioService.ts\` và render lưới ảnh lời giải kèm Lightbox trong \`studio/page.tsx\`.`);
  lines.push(`2. **590 phương án chứa lệnh LaTeX trần:** Nhiều câu trong \`studio_questions.json\` (ví dụ \`BEMPK0001\`) lưu phương án dạng \`"\\\\cos \\\\alpha < 0."\`, thiếu dấu \`$...$\` bao quanh.`);
  lines.push(`   - **Xử lý:** Chuẩn hóa tự động các phương án chứa lệnh LaTeX trần trong \`studio_questions.json\` và nâng cấp \`latexHelper.ts\` để tự động nhận diện.`);
  lines.push("");
  lines.push("### 3.2. Tại tầng Giao diện Phòng thi (`QuestionRenderer.tsx` & `MathText.tsx`)");
  lines.push("1. **Đồng bộ `effectiveCorrectAnswerId`:** Tại dòng 285 của `QuestionRenderer.tsx`, biến `isCorrectOption` đang so sánh với `question.correctAnswerId` thay vì `effectiveCorrectAnswerId`, dẫn đến sai lệch màu xanh/đỏ khi sử dụng `reviewKey`.");
  lines.push("2. **Chống lặp đôi ảnh lời giải (`effectiveKeyImageUrl`):** Kiểm tra `!isImageEmbeddedInText(effectiveExplanation, effectiveKeyImageUrl)` trước khi vẽ thẻ `<img>` độc lập ở cuối hộp lời giải.");
  lines.push("3. **Hỗ trợ ảnh Markdown trong `MathText.tsx`:** Bổ sung parser cho cú pháp `![alt](url)` ngay trong `MathText.tsx` để mọi vị trí dùng `MathText` (Studio, thẻ câu hỏi, lời giải nhanh) đều hiển thị được hình ảnh.");
  lines.push("");
  lines.push("### 3.3. Tại tầng Dữ liệu 125 Đề Toán (`src/data/exams/dinh-luong-*.json`)");
  lines.push(`1. **Cân bằng ${s.unbalancedDollarCount} vị trí lẻ dấu \`$\`:** Khắc phục triệt để lỗi đảo phân cực công thức (Delimiter Parity Inversion).`);
  lines.push(`2. **Bọc \`$...$\` cho ${s.bareLatexQuestionCount} câu có lệnh LaTeX trần:** Đảm bảo không còn ký hiệu \`\\frac\`, \`\\sqrt\`, \`\\overrightarrow\`, \`\\widehat\` hiển thị dạng mã nguồn thô.`);
  lines.push(`3. **Khử trùng lặp khai báo ảnh trên ${s.duplicateImageDeclarationCount} câu:** Chuẩn hóa các câu vừa nhúng \`![...](/Images/...)\` trong \`text\` vừa khai báo \`imageUrl\` trùng lặp.`);
  lines.push("");

  return lines.join("\n");
}

runAudit();
