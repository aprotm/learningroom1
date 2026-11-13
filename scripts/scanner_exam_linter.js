#!/usr/bin/env node
/**
 * scanner_exam_linter.js — Tool quét kiểm định chất lượng đề thi chuẩn HSA
 * Cung cấp bộ 8 cổng kiểm tra tự động (Pre-flight Validation Gates)
 * Sử dụng: node scripts/scanner_exam_linter.js <file-de-thi.json>
 */
const fs = require('fs');
const path = require('path');
const katex = require('katex');

// Tắt cảnh báo font metrics nội bộ của KaTeX đối với chữ tiếng Việt trong \text{...}
const _origWarn = console.warn;
console.warn = function (...args) {
  const msg = args.map(a => (typeof a === 'string' ? a : (a && a.message) || '')).join(' ');
  if (msg.includes('No character metrics for') || msg.includes('unknownSymbol')) {
    return;
  }
  _origWarn.apply(console, args);
};
if (process.stderr && process.stderr.write) {
  const _origStderr = process.stderr.write.bind(process.stderr);
  process.stderr.write = function (chunk, ...args) {
    if (typeof chunk === 'string' && (chunk.includes('No character metrics for') || chunk.includes('LaTeX-incompatible input'))) {
      return true;
    }
    return _origStderr(chunk, ...args);
  };
}

const { findBrokenPaths } = require('./svg_path_utils');

function countOutOfViewBox(code) {
  const vb = code.match(/viewBox\s*=\s*["']\s*0[\s,]+0[\s,]+([\d.]+)[\s,]+([\d.]+)/i);
  if (!vb) return 0;
  const W = Number(vb[1]);
  const H = Number(vb[2]);
  let count = 0;
  const dRe = /\sd="([^"]*)"/g;
  let dm;
  while ((dm = dRe.exec(code)) !== null) {
    const pRe = /[ML]\s*(-?\d*\.?\d+)\s*,\s*(-?\d*\.?\d+)/g;
    let pm;
    while ((pm = pRe.exec(dm[1])) !== null) {
      const x = Number(pm[1]);
      const y = Number(pm[2]);
      if (x < -1 || x > W + 1 || y < -1 || y > H + 1) count++;
    }
  }
  return count;
}

function scanQuestion(q, idx) {
  const errors = [];
  const warnings = [];

  // Gate 1: Check Delimiters $
  const checkDollars = (field, text) => {
    if (!text) return;
    const matches = text.match(/\$/g);
    const count = matches ? matches.length : 0;
    if (count % 2 !== 0) {
      errors.push(`[Gate 1 - Delimiter] Lẻ ký tự $ trong trường "${field}" (${count} dấu $)`);
    }
  };
  checkDollars('text', q.text);
  (q.options || []).forEach(o => checkDollars(`option_${o.id}`, o.text));
  checkDollars('explanation', q.explanation);

  // Gate 2: Check KaTeX Compile
  const testMath = (field, text) => {
    if (!text) return;
    const mathRegex = /\$\$([\s\S]*?)\$\$|\$([^\$\n]+?)\$/g;
    let match;
    while ((match = mathRegex.exec(text)) !== null) {
      const expr = match[1] || match[2];
      try {
        katex.renderToString(expr.trim(), { throwOnError: true, strict: 'ignore' });
      } catch (err) {
        errors.push(`[Gate 2 - KaTeX] Lỗi parse trong "${field}": "${expr}" -> ${err.message}`);
      }
    }
  };
  testMath('text', q.text);
  (q.options || []).forEach(o => testMath(`option_${o.id}`, o.text));
  testMath('explanation', q.explanation);

  // Gate 3: Check Dị tật TeX \r\right) hoặc ight)
  const rightEscapeRegex = /(?:\\r\\right|\r\\?right|(?<!\\r)(?<!r)ight(?=[)\]}|.]))/i;
  const checkRightEscape = (field, text) => {
    if (!text) return;
    if (rightEscapeRegex.test(text)) {
      errors.push(`[Gate 3 - TeX Escape] Trường "${field}" chứa dị tật escape "\\r\\right)" hoặc "ight)"`);
    }
  };
  checkRightEscape('text', q.text);
  (q.options || []).forEach(o => checkRightEscape(`option_${o.id}`, o.text));
  checkRightEscape('explanation', q.explanation);

  // Gate 4: Check Multi-line Math ngoài \begin{aligned}
  const displayRegex = /\$\$([\s\S]*?)\$\$/g;
  let dMatch;
  while ((dMatch = displayRegex.exec(q.explanation || '')) !== null) {
    const math = dMatch[1];
    if (math.includes('\\\\') && !math.includes('\\begin{')) {
      errors.push(`[Gate 4 - Multi-line] Khối $$ chứa lệnh xuống dòng \\\\ nhưng khuyết \\begin{aligned}`);
    }
  }

  // Gate 5: Check Ngữ liệu Chùm
  if (q.isGroup || q.sharedPassage) {
    if (q.groupInstruction && q.groupInstruction.length > 200) {
      errors.push(`[Gate 5 - Passage] groupInstruction quá dài (>200 ký tự), nghi vấn bị nhồi toàn bộ bài đọc`);
    }
    if (q.passageTitle && q.passageTitle.length > 80) {
      warnings.push(`[Gate 5 - Passage] passageTitle vượt quá 80 ký tự`);
    }
  }

  // Gate 6: Check Hình thức & Options
  // Suy ra loại câu khi thiếu `type` để không lọt Cổng 6
  const effType = q.type || ((q.options && q.options.length > 0) ? 'mcq' : 'short_answer');
  if (effType === 'mcq' || effType === 'multiple-choice') {
    if (!q.options || q.options.length !== 4) {
      errors.push(`[Gate 6 - Format] Câu trắc nghiệm MCQ bắt buộc có đúng 4 phương án A, B, C, D`);
    }
    const cid = String(q.correctAnswerId || '').trim().toUpperCase();
    if (!['A', 'B', 'C', 'D'].includes(cid)) {
      errors.push(`[Gate 6 - Format] correctAnswerId của câu MCQ phải là A, B, C hoặc D (nhận được: "${q.correctAnswerId}")`);
    }
  } else if (effType === 'short_answer' || effType === 'fill-in' || effType === 'fill-in-the-blank') {
    if (!q.correctAnswerId || String(q.correctAnswerId).trim() === '') {
      errors.push(`[Gate 6 - Format] Câu điền số khuyết correctAnswerId`);
    }
  }

  // Gate 7: Check Đồ họa SVG
  if (q.figures && q.figures.length > 0) {
    q.figures.forEach((fig, fIdx) => {
      const code = fig.svg_code || '';
      if (!code.includes('<svg') || !code.includes('</svg>')) {
        errors.push(`[Gate 7 - SVG] Hình ${fIdx + 1}: Thiếu thẻ đóng/mở SVG hợp lệ`);
      }
      if (/height\s*=\s*["']auto["']/.test(code)) {
        errors.push(`[Gate 7 - SVG] Hình ${fIdx + 1}: Chứa thuộc tính cấm height="auto" (phải dùng CSS style="height: auto")`);
      }
      if (/#(?!000000|ffffff|fff|000)[0-9a-fA-F]{3,6}/.test(code)) {
        errors.push(`[Gate 7 - SVG] Hình ${fIdx + 1}: Vi phạm đơn sắc (chứa mã màu ngoài #000/#fff)`);
      }
      if (findBrokenPaths(code).length > 0) {
        errors.push(`[Gate 7 - SVG] Hình ${fIdx + 1}: <path> hỏng, thiếu tọa độ sau lệnh L/M (dạng "L L L"), trình duyệt sẽ không vẽ đường này`);
      }
      const oob = countOutOfViewBox(code);
      if (oob > 0) {
        warnings.push(`[Gate 7 - SVG] Hình ${fIdx + 1}: ${oob} điểm path nằm ngoài viewBox, nét vẽ bị cắt cụt`);
      }
      const sizeKb = Buffer.byteLength(code, 'utf8') / 1024;
      if (sizeKb > 12) {
        warnings.push(`[Gate 7 - SVG] Hình ${fIdx + 1}: Dung lượng ${sizeKb.toFixed(1)} KB vượt trần 12 KB`);
      }
    });
  }

  return { id: q.id || `Câu_${idx + 1}`, errors, warnings };
}

function scanExamQuestions(questions, label = '') {
  console.log(`=======================================================`);
  console.log(`BẮT ĐẦU QUÉT KIỂM ĐỊNH ĐỀ THI: ${label}`);
  console.log(`=======================================================`);
  console.log(`Tổng số câu hỏi phát hiện: ${questions.length} câu`);

  let totalErrors = 0;
  let totalWarnings = 0;

  questions.forEach((q, idx) => {
    const res = scanQuestion(q, idx);
    if (res.errors.length > 0 || res.warnings.length > 0) {
      console.log(`\n[${idx + 1}] ID: ${res.id}`);
      res.errors.forEach(e => console.log(`   [ERROR] ${e}`));
      res.warnings.forEach(w => console.log(`   [WARN]  ${w}`));
      totalErrors += res.errors.length;
      totalWarnings += res.warnings.length;
    }
  });

  console.log(`\n=======================================================`);
  console.log(`TỔNG KẾT: ${totalErrors} LỖI | ${totalWarnings} CẢNH BÁO`);
  if (totalErrors === 0) {
    console.log(`KẾT LUẬN: [PASS] ĐẠT CHUẨN 100% (PRE-FLIGHT VALIDATION PASSED)`);
  } else {
    console.log(`KẾT LUẬN: [FAIL] KHÔNG ĐẠT (CẦN SỬA LỖI TRƯỚC KHI NẠP HỆ THỐNG)`);
  }
  console.log(`=======================================================`);

  return totalErrors === 0;
}

function scanExamFile(filePath) {
  if (!fs.existsSync(filePath)) {
    console.error(`Không tìm thấy file: ${filePath}`);
    process.exit(1);
  }

  const raw = fs.readFileSync(filePath, 'utf8');
  let data;
  try {
    data = JSON.parse(raw);
  } catch (err) {
    console.error(`Lỗi phân tích JSON: ${err.message}`);
    process.exit(1);
  }

  const questions = Array.isArray(data)
    ? data
    : (Array.isArray(data.sections)
        ? data.sections.flatMap(s => s.questions || [])
        : (data.questions || [data]));

  return scanExamQuestions(questions, filePath);
}

if (require.main === module) {
  const targetFile = process.argv[2] || path.join(__dirname, '../docs/SOLVED_TARGET_QUESTIONS.json');
  const isPass = scanExamFile(targetFile);
  process.exit(isPass ? 0 : 1);
}

module.exports = { scanQuestion, scanExamFile, scanExamQuestions };
