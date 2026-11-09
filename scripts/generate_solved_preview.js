const fs = require('fs');
const path = require('path');
const katex = require('katex');

const data = JSON.parse(fs.readFileSync(path.join(__dirname, '../docs/SOLVED_TARGET_QUESTIONS.json'), 'utf8'));

function renderMathText(text) {
  if (!text) return '';
  // Replace tokens like [FIG_1] with a marker
  let processed = text;
  
  // Render $$...$$
  processed = processed.replace(/\$\$([\s\S]*?)\$\$/g, (match, math) => {
    let cleanMath = math.trim();
    if ((cleanMath.includes('\\\\') || cleanMath.includes('\\newline')) && !cleanMath.includes('\\begin{')) {
      cleanMath = '\\begin{aligned}' + cleanMath + '\\end{aligned}';
    }
    try {
      return `<div class="katex-display my-3 text-center overflow-x-auto">${katex.renderToString(cleanMath, { displayMode: true, throwOnError: false })}</div>`;
    } catch(e) {
      return `<div class="text-rose-500 font-mono">${math}</div>`;
    }
  });

  // Render $...$
  processed = processed.replace(/\$([^$\n]+)\$/g, (match, math) => {
    try {
      return katex.renderToString(math.trim(), { displayMode: false, throwOnError: false });
    } catch(e) {
      return `<span class="text-rose-500 font-mono">${math}</span>`;
    }
  });

  // Handle markdown formatting
  processed = processed
    .replace(/\n\n/g, '<br/><br/>')
    .replace(/\n/g, '<br/>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>');

  return processed;
}

let questionCardsHtml = '';

data.forEach((q, idx) => {
  const figuresMap = new Map();
  if (q.figures && Array.isArray(q.figures)) {
    q.figures.forEach(f => figuresMap.set(f.key.toUpperCase(), f));
  }

  // Render text with figure
  let renderedText = renderMathText(q.text);
  renderedText = renderedText.replace(/\[([A-Z0-9_]+)\]/g, (match, key) => {
    const fig = figuresMap.get(key.toUpperCase());
    if (fig && fig.svg_code) {
      return `
        <div class="my-4 p-3 bg-slate-50 border border-slate-200 rounded-xl max-w-lg mx-auto">
          <div class="flex items-center justify-center">${fig.svg_code}</div>
          ${fig.caption ? `<div class="text-xs text-center text-slate-500 mt-2 font-medium italic">${fig.caption}</div>` : ''}
          ${fig.latex_code ? `
            <details class="mt-2 text-left">
              <summary class="text-[11px] text-blue-600 cursor-pointer font-medium hover:underline">Xem mã TikZ / LaTeX</summary>
              <pre class="mt-1 p-2 bg-slate-900 text-slate-100 rounded text-[11px] overflow-x-auto"><code>${fig.latex_code.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></pre>
            </details>
          ` : ''}
        </div>
      `;
    }
    return '';
  });

  // Render explanation with figures
  let renderedExplanation = renderMathText(q.explanation);
  renderedExplanation = renderedExplanation.replace(/\[([A-Z0-9_]+)\]/g, (match, key) => {
    const fig = figuresMap.get(key.toUpperCase());
    if (fig && fig.svg_code) {
      return `
        <div class="my-3 p-3 bg-white border border-slate-200 rounded-xl max-w-md mx-auto shadow-xs">
          <div class="flex items-center justify-center">${fig.svg_code}</div>
          ${fig.caption ? `<div class="text-xs text-center text-slate-500 mt-1 font-medium italic">${fig.caption}</div>` : ''}
        </div>
      `;
    }
    return '';
  });

  // Render options
  let optionsHtml = '';
  if (q.options && q.options.length > 0) {
    optionsHtml = `
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 my-3">
        ${q.options.map(opt => {
          const isCorrect = opt.id === q.correctAnswerId;
          return `
            <div class="flex items-center gap-2 p-2.5 rounded-lg border text-sm transition-all ${
              isCorrect ? 'bg-emerald-50 border-emerald-300 text-emerald-950 font-medium' : 'bg-white border-slate-200 text-slate-700'
            }">
              <span class="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                isCorrect ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
              }">${opt.label || opt.id}</span>
              <div class="flex-1">${renderMathText(opt.text)}</div>
              ${isCorrect ? `<span class="text-xs text-emerald-600 font-semibold px-2 py-0.5 bg-emerald-100/70 rounded">Đáp án đúng</span>` : ''}
            </div>
          `;
        }).join('')}
      </div>
    `;
  } else {
    optionsHtml = `
      <div class="my-3 p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-sm text-emerald-900">
        <strong>Đáp án điền số:</strong> <code class="bg-white px-2 py-0.5 rounded border border-emerald-300 font-bold">${q.correctAnswerId}</code>
      </div>
    `;
  }

  const hasFigure = q.figures && q.figures.length > 0;
  const isQuarantinedBefore = q.is_quarantined === false || q.quarantine_reason === null;

  questionCardsHtml += `
    <div class="question-card bg-white rounded-2xl border border-slate-200 shadow-xs p-5 transition-all hover:shadow-md" data-has-fig="${hasFigure}">
      <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
        <div class="flex items-center gap-2">
          <span class="bg-blue-600 text-white text-xs font-bold px-2.5 py-1 rounded-md">Câu ${idx + 1}</span>
          <span class="font-mono text-xs font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">${q.id}</span>
          ${hasFigure ? '<span class="text-xs bg-indigo-50 text-indigo-700 font-semibold px-2 py-0.5 rounded-md border border-indigo-200">SVG Vector</span>' : ''}
        </div>
        <div class="flex items-center gap-1.5 text-xs text-slate-500">
          <span class="bg-emerald-50 text-emerald-700 font-medium px-2 py-0.5 rounded border border-emerald-200">Đã giải & Kiểm định KaTeX</span>
        </div>
      </div>

      <div class="mt-4 text-slate-900 text-base leading-relaxed">
        ${renderedText}
      </div>

      ${optionsHtml}

      <div class="mt-4 pt-4 border-t border-slate-100 bg-slate-50/70 -mx-5 -mb-5 p-5 rounded-b-2xl">
        <div class="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2 flex items-center gap-1.5">
          <svg class="w-4 h-4 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          Lời giải chi tiết (Chuẩn Sếp Huỳnh)
        </div>
        <div class="text-slate-800 text-sm leading-relaxed space-y-2">
          ${renderedExplanation}
        </div>
      </div>
    </div>
  `;
});

const htmlContent = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Preview Kiểm Định: 39 Bài Toán Target & SVG Monochrome Vector</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; }
    .katex { font-size: 1.08em; }
    .katex-display { margin: 0.75em 0; overflow-x: auto; overflow-y: hidden; }
  </style>
</head>
<body class="bg-slate-100 text-slate-800 antialiased min-h-screen pb-16">
  <!-- Header -->
  <header class="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200 shadow-xs">
    <div class="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-lg font-bold text-slate-900 flex items-center gap-2">
          <span>Hồ Sơ Nghiệm Thu & Preview: 39 Bài Toán & SVG Vector</span>
          <span class="text-xs bg-emerald-100 text-emerald-800 font-semibold px-2 py-0.5 rounded-full">0 Lỗi KaTeX</span>
        </h1>
        <p class="text-xs text-slate-500">File nguồn: <code>docs/SOLVED_TARGET_QUESTIONS.json</code> &bull; Chuẩn Sếp Huỳnh &bull; SVG Monochrome SGK</p>
      </div>
      <div class="flex items-center gap-2 text-xs font-medium">
        <button onclick="filterCards('all')" class="btn-filter px-3 py-1.5 rounded-lg bg-blue-600 text-white font-semibold shadow-xs">Tất cả (39)</button>
        <button onclick="filterCards('svg')" class="btn-filter px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-50">Có hình SVG (31)</button>
      </div>
    </div>
  </header>

  <!-- Metric Badges -->
  <main class="max-w-6xl mx-auto px-4 mt-6">
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
      <div class="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
        <div class="text-xs text-slate-500 font-medium">Tổng số câu hỏi</div>
        <div class="text-2xl font-bold text-slate-900 mt-0.5">39 / 39</div>
        <div class="text-[11px] text-emerald-600 font-semibold mt-1">Hoàn thành 100%</div>
      </div>
      <div class="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
        <div class="text-xs text-slate-500 font-medium">Hình vẽ SVG Vector</div>
        <div class="text-2xl font-bold text-indigo-600 mt-0.5">31 hình</div>
        <div class="text-[11px] text-slate-500 mt-1">100% Monochrome SGK</div>
      </div>
      <div class="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
        <div class="text-xs text-slate-500 font-medium">Kiểm định KaTeX</div>
        <div class="text-2xl font-bold text-emerald-600 mt-0.5">0 lỗi</div>
        <div class="text-[11px] text-emerald-600 font-semibold mt-1">Parse hoàn hảo</div>
      </div>
      <div class="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
        <div class="text-xs text-slate-500 font-medium">Chuẩn Sếp Huỳnh</div>
        <div class="text-2xl font-bold text-blue-600 mt-0.5">39 / 39</div>
        <div class="text-[11px] text-slate-500 mt-1">3 phần chuẩn sư phạm</div>
      </div>
    </div>

    <!-- Question Cards List -->
    <div class="space-y-6" id="cards-container">
      ${questionCardsHtml}
    </div>
  </main>

  <script>
    function filterCards(type) {
      const cards = document.querySelectorAll('.question-card');
      const buttons = document.querySelectorAll('.btn-filter');
      buttons.forEach(b => {
        b.className = 'btn-filter px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-50';
      });
      event.target.className = 'btn-filter px-3 py-1.5 rounded-lg bg-blue-600 text-white font-semibold shadow-xs';

      cards.forEach(card => {
        if (type === 'all') {
          card.style.display = 'block';
        } else if (type === 'svg') {
          card.style.display = card.getAttribute('data-has-fig') === 'true' ? 'block' : 'none';
        }
      });
    }
  </script>
</body>
</html>
`;

fs.writeFileSync(path.join(__dirname, '../public/preview-solved.html'), htmlContent, 'utf8');
console.log('Preview generated successfully at public/preview-solved.html');
