/**
 * contact_sheet_generator.js — Trình tạo bảng HTML Contact Sheet xem trước toàn diện
 * Hiển thị song song câu hỏi, hình vẽ vector SVG, lời giải 4 khối và bảng kiểm định 8 cổng.
 */

const fs = require('fs');
const path = require('path');
const katex = require('katex');
const { scanQuestion } = require('../scanner_exam_linter');
const { evaluateQuestion } = require('./hsa_qa_tester_engine');

/** Bỏ placeholder [FIG_n]: hình đã được render thành khung riêng bên dưới đề. */
function stripFigureTokens(text) {
  return String(text || '').replace(/\n?\s*\[FIG_\d+\]\s*\n?/gi, '\n').trim();
}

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

function renderMathText(text) {
  if (!text) return '';
  let processed = String(text);
  const katexBlocks = [];

  // 1. Render $$...$$ và cất vào placeholder để tránh bị .replace(/\n/g, '<br/>') phá hỏng thẻ <svg><path> của KaTeX
  processed = processed.replace(/\$\$([\s\S]*?)\$\$/g, (_match, math) => {
    let cleanMath = math.trim();
    if ((cleanMath.includes('\\\\') || cleanMath.includes('\\newline')) && !cleanMath.includes('\\begin{')) {
      cleanMath = '\\begin{aligned}' + cleanMath + '\\end{aligned}';
    }
    let html;
    try {
      html = `<div class="katex-display my-1.5 text-center overflow-x-auto overflow-y-hidden">${katex.renderToString(cleanMath, { displayMode: true, throwOnError: false, strict: 'ignore' })}</div>`;
    } catch {
      html = `<div class="text-rose-500 font-mono my-1.5">${math}</div>`;
    }
    const token = `__KATEX_DISPLAY_${katexBlocks.length}__`;
    katexBlocks.push(html);
    return token;
  });

  // 2. Render $...$ và cất vào placeholder
  processed = processed.replace(/\$([^$\n]+)\$/g, (_match, math) => {
    let html;
    try {
      html = katex.renderToString(math.trim(), { displayMode: false, throwOnError: false, strict: 'ignore' });
    } catch {
      html = `<span class="text-rose-500 font-mono">${math}</span>`;
    }
    const token = `__KATEX_INLINE_${katexBlocks.length}__`;
    katexBlocks.push(html);
    return token;
  });

  // 3. Thu gọn khoảng trắng và xuống dòng thừa xung quanh khối công thức độc lập (display math)
  processed = processed.replace(/[ \t]*\n+[ \t]*(__KATEX_DISPLAY_\d+__)/g, '$1');
  processed = processed.replace(/(__KATEX_DISPLAY_\d+__)[ \t]*\n+[ \t]*/g, '$1');

  // 4. Xử lý markdown và ngắt dòng văn bản gọn gàng
  processed = processed
    .replace(/\n{2,}/g, '<div class="h-2"></div>')
    .replace(/\n/g, '<br/>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>');

  // 5. Khôi phục các khối KaTeX nguyên vẹn (không bị chèn <br/> vào trong <svg><path>)
  processed = processed.replace(/__KATEX_(?:DISPLAY|INLINE)_(\d+)__/g, (_m, idx) => katexBlocks[Number(idx)]);

  return processed;
}

function generateContactSheetHtml(questions, options = {}) {
  const { title = 'HSA UNIFIED PIPELINE — BẢNG ĐỐI CHIẾU KIỂM ĐỊNH TOÀN DIỆN' } = options;

  let cardsHtml = '';
  let passCount = 0;
  let warnCount = 0;
  let errorCount = 0;

  questions.forEach((q, idx) => {
    const scan = scanQuestion(q, idx);
    // Đủ 8 cổng: linter (cổng 1-7) + QA engine (gồm cổng 8 sư phạm)
    const qa = evaluateQuestion(q, idx);
    const qaFails = (qa.assertions || []).filter(a => !a.passed).map(a => `[${a.gate}] ${a.details}`);
    const allErrors = [...scan.errors, ...qaFails.filter(f => !scan.errors.some(e => e.includes(f.slice(0, 20))))];
    scan.errors = allErrors;
    const isPass = scan.errors.length === 0;
    if (isPass) {
      if (scan.warnings.length === 0) passCount++;
      else warnCount++;
    } else {
      errorCount++;
    }

    // Xử lý hình ảnh / SVG
    let figureHtml = '';
    if (q.figures && Array.isArray(q.figures) && q.figures.length > 0) {
      q.figures.forEach((f, fIdx) => {
        figureHtml += `
          <div class="my-3 p-3 bg-white border border-slate-200 rounded-xl max-w-lg mx-auto shadow-2xs">
            <div class="flex items-center justify-center overflow-hidden">${f.svg_code || ''}</div>
            <div class="text-xs text-center text-slate-500 mt-2 font-medium italic">${f.caption || `Hình ${fIdx + 1}`}</div>
          </div>`;
      });
    } else if (q.imageUrl) {
      const src = q.imageUrl.startsWith('/') ? q.imageUrl : `/${q.imageUrl}`;
      figureHtml = `
        <div class="my-3 p-3 bg-white border border-slate-200 rounded-xl max-w-lg mx-auto">
          <img src="${src}" alt="Hình minh họa" class="max-h-60 mx-auto object-contain" />
          <div class="text-xs text-center text-slate-400 mt-1 italic">Ảnh gốc đính kèm</div>
        </div>`;
    }

    // Xử lý phương án trắc nghiệm
    let optionsHtml = '';
    if (q.options && q.options.length > 0) {
      optionsHtml = `<div class="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3">`;
      q.options.forEach(opt => {
        const isCorrect = String(opt.id).toUpperCase() === String(q.correctAnswerId).toUpperCase();
        const borderClass = isCorrect ? 'border-emerald-500 bg-emerald-50/60 font-semibold text-emerald-950' : 'border-slate-200 bg-white text-slate-800';
        optionsHtml += `
          <div class="p-2.5 rounded-lg border text-sm flex items-start gap-2 ${borderClass}">
            <span class="inline-flex items-center justify-center w-5 h-5 rounded-full text-xs font-bold ${isCorrect ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'} shrink-0">${opt.id || opt.label}</span>
            <div class="pt-0.5 leading-snug">${renderMathText(opt.text)}</div>
          </div>`;
      });
      optionsHtml += `</div>`;
    } else {
      optionsHtml = `
        <div class="mt-3 p-3 bg-amber-50/70 border border-amber-200 rounded-lg text-sm text-amber-900 flex items-center justify-between">
          <span>Dạng câu hỏi: <strong>Điền số ngắn</strong></span>
          <span class="font-mono bg-white px-3 py-1 rounded border border-amber-300 font-bold text-emerald-700">Đáp án: ${q.correctAnswerId || 'Chưa có'}</span>
        </div>`;
    }

    // Badge kiểm định
    const statusBadge = !isPass
      ? `<span class="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800">LỖI: ${scan.errors.length}</span>`
      : scan.warnings.length > 0
        ? `<span class="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800" title="${scan.warnings.join(' | ').replace(/"/g, "'")}">CẢNH BÁO: ${scan.warnings.length}</span>`
        : `<span class="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">PASS 8 CỔNG</span>`;

    // Render lời giải
    const renderedExplanation = q.explanation ? renderMathText(q.explanation) : '<em class="text-slate-400">Chưa có lời giải chi tiết.</em>';

    cardsHtml += `
      <div class="bg-white border ${isPass ? 'border-slate-200' : 'border-rose-300'} rounded-2xl p-6 shadow-xs transition-all hover:shadow-md">
        <!-- Header câu hỏi -->
        <div class="flex items-center justify-between pb-3 border-b border-slate-100">
          <div class="flex items-center gap-2">
            <span class="px-3 py-1 bg-slate-900 text-white text-xs font-bold rounded-lg font-mono">${q.id || `CÂU ${idx + 1}`}</span>
            <span class="text-xs text-slate-500 font-medium">${q.topic || q.subject || 'Định lượng HSA'}</span>
          </div>
          <div>${statusBadge}</div>
        </div>

        <!-- Nội dung 2 cột: Đề & Giải -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-4">
          <!-- Cột trái: Đề bài & Hình vẽ -->
          <div class="lg:col-span-5 space-y-3">
            <h4 class="text-xs font-bold uppercase tracking-wider text-slate-400">ĐỀ BÀI</h4>
            <div class="text-[15px] text-slate-900 leading-relaxed">${renderMathText(stripFigureTokens(q.text))}</div>
            ${figureHtml}
            ${optionsHtml}
          </div>

          <!-- Cột phải: Lời giải chi tiết -->
          <div class="lg:col-span-7 bg-slate-50/80 border border-slate-200/80 rounded-xl p-4.5 space-y-2.5">
            <div class="flex items-center justify-between">
              <h4 class="text-xs font-bold uppercase tracking-wider text-blue-600">LỜI GIẢI CHI TIẾT (CHUẨN THỰC CHIẾN)</h4>
              <span class="text-xs font-bold text-slate-700">Khóa đáp án: <span class="text-emerald-600 font-mono text-sm">${q.correctAnswerId || 'N/A'}</span></span>
            </div>
            <div class="text-[15px] text-slate-800 leading-relaxed font-sans max-w-none">
              ${renderedExplanation}
            </div>

            ${scan.errors.length > 0 ? `
              <div class="mt-3 p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700 space-y-1">
                <div class="font-bold">Cảnh báo vi phạm Gate:</div>
                ${scan.errors.map(e => `<div>• ${e}</div>`).join('')}
              </div>` : ''}
          </div>
        </div>
      </div>`;
  });

  const total = questions.length;
  const passRate = total > 0 ? ((passCount / total) * 100).toFixed(1) : 0;

  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.css">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
    .katex { font-size: 1.1em; }
    .katex-display {
      margin: 0.45em 0 !important;
      overflow-x: auto;
      overflow-y: hidden !important;
      padding: 2px 0;
      scrollbar-width: thin;
    }
    .katex-display > .katex {
      font-size: 1.18em;
    }
    /* Phóng to phần cận dưới của \lim, \sum, \int để nhìn rõ ràng */
    .katex .op-limits > .vlist-t > .vlist-r > .vlist > span > span.sizing.reset-size6.size3,
    .katex .op-limits .sizing.reset-size6.size3,
    .katex .op-limits .mtight {
      font-size: 0.96em !important;
    }
    .katex-display::-webkit-scrollbar {
      height: 4px;
    }
    .katex-display::-webkit-scrollbar-thumb {
      background: #cbd5e1;
      border-radius: 4px;
    }
  </style>
</head>
<body class="bg-slate-100/70 text-slate-900 min-h-screen antialiased py-8 px-4 sm:px-6 lg:px-8">
  <div class="max-w-7xl mx-auto space-y-6">
    <!-- Header Thống Kê -->
    <header class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <div class="text-xs font-bold uppercase tracking-wider text-blue-600">HSA UNIFIED PIPELINE ENGINE</div>
        <h1 class="text-2xl font-extrabold text-slate-900 tracking-tight mt-1">${title}</h1>
        <p class="text-xs text-slate-500 mt-1">Bảng tổng hợp đối soát hình ảnh vector SVG, công thức toán KaTeX và lời giải chuẩn 4 khối.</p>
      </div>
      <div class="flex items-center gap-3">
        <div class="text-center px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl">
          <div class="text-xl font-black text-slate-900">${total}</div>
          <div class="text-[11px] font-semibold text-slate-500 uppercase">Tổng số câu</div>
        </div>
        <div class="text-center px-4 py-2 bg-emerald-50 border border-emerald-200 rounded-xl">
          <div class="text-xl font-black text-emerald-600">${passCount}</div>
          <div class="text-[11px] font-semibold text-emerald-700 uppercase">Pass 100%</div>
        </div>
        <div class="text-center px-4 py-2 ${errorCount > 0 ? 'bg-rose-50 border-rose-200' : 'bg-slate-50 border-slate-200'} border rounded-xl">
          <div class="text-xl font-black ${errorCount > 0 ? 'text-rose-600' : 'text-slate-400'}">${errorCount}</div>
          <div class="text-[11px] font-semibold text-slate-500 uppercase">Lỗi vi phạm</div>
        </div>
      </div>
    </header>

    <!-- Danh Sách Thẻ Câu Hỏi -->
    <main class="space-y-4">
      ${cardsHtml}
    </main>

    <!-- Footer -->
    <footer class="text-center text-xs text-slate-400 py-6">
      HSA Master Exam Pipeline Engine © 2026. Tự động hóa kiểm định và render đồ họa chuẩn mực.
    </footer>
  </div>
</body>
</html>`;
}

function exportContactSheetFile(questions, outputPath, options = {}) {
  const html = generateContactSheetHtml(questions, options);
  const dir = path.dirname(outputPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(outputPath, html, 'utf8');
  return outputPath;
}

module.exports = {
  renderMathText,
  stripFigureTokens,
  generateContactSheetHtml,
  exportContactSheetFile
};
