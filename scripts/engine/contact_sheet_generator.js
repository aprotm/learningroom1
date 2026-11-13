/**
 * contact_sheet_generator.js — Trình tạo bảng HTML Contact Sheet (Operational Dashboard 4 phần)
 * Hiển thị tổng quan tỷ lệ đạt, ma trận Gate 1-8, hàng đợi câu cần vá, bộ lọc tương tác,
 * đề bài (kèm ngữ liệu chùm), hình vẽ vector SVG, lời giải 4 khối và bảng kiểm định 8 cổng.
 */

const fs = require('fs');
const path = require('path');
const katex = require('katex');
const { scanQuestion } = require('../scanner_exam_linter');
const { evaluateQuestion } = require('./hsa_qa_tester_engine');

/** Escape ký tự HTML đặc biệt để ngăn XSS / lỗi nuốt thẻ như <text> trong DOM. */
function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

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

/**
 * Tách các khối công thức $$...$$ và $...$ (bỏ qua \$ đã escape) để render KaTeX,
 * đồng thời HTML-escape toàn bộ phần văn bản thuần để thẻ như <text> không chèn vào DOM.
 */
function renderMathText(text) {
  if (!text) return '';
  const src = String(text);
  const katexBlocks = [];
  let tokenized = '';
  let i = 0;

  while (i < src.length) {
    if (src[i] === '$') {
      let bCount = 0;
      let j = i - 1;
      while (j >= 0 && src[j] === '\\') {
        bCount++;
        j--;
      }
      if (bCount % 2 !== 0) {
        tokenized += src[i];
        i++;
        continue;
      }

      if (i + 1 < src.length && src[i + 1] === '$') {
        const start = i + 2;
        let end = -1;
        let k = start;
        while (k < src.length) {
          if (src[k] === '$' && k + 1 < src.length && src[k + 1] === '$') {
            let eb = 0;
            let m = k - 1;
            while (m >= 0 && src[m] === '\\') {
              eb++;
              m--;
            }
            if (eb % 2 === 0) {
              end = k;
              break;
            }
          }
          k++;
        }

        if (end !== -1) {
          const math = src.slice(start, end);
          let cleanMath = math.trim();
          if ((cleanMath.includes('\\\\') || cleanMath.includes('\\newline')) && !cleanMath.includes('\\begin{')) {
            cleanMath = '\\begin{aligned}' + cleanMath + '\\end{aligned}';
          }
          let html;
          try {
            html = `<div class="katex-display my-1.5 text-center overflow-x-auto overflow-y-hidden">${katex.renderToString(cleanMath, { displayMode: true, throwOnError: false, strict: 'ignore' })}</div>`;
          } catch {
            html = `<div class="text-rose-500 font-mono my-1.5">${escapeHtml(math)}</div>`;
          }
          const token = `__KATEX_DISPLAY_${katexBlocks.length}__`;
          katexBlocks.push(html);
          tokenized += token;
          i = end + 2;
          continue;
        }
      } else {
        const start = i + 1;
        let end = -1;
        let k = start;
        while (k < src.length) {
          if (src[k] === '\n') break;
          if (src[k] === '$') {
            let eb = 0;
            let m = k - 1;
            while (m >= 0 && src[m] === '\\') {
              eb++;
              m--;
            }
            if (eb % 2 === 0) {
              end = k;
              break;
            }
          }
          k++;
        }

        if (end !== -1) {
          const math = src.slice(start, end);
          let html;
          try {
            html = katex.renderToString(math.trim(), { displayMode: false, throwOnError: false, strict: 'ignore' });
          } catch {
            html = `<span class="text-rose-500 font-mono">${escapeHtml(math)}</span>`;
          }
          const token = `__KATEX_INLINE_${katexBlocks.length}__`;
          katexBlocks.push(html);
          tokenized += token;
          i = end + 1;
          continue;
        }
      }
    }

    tokenized += src[i];
    i++;
  }

  // Thu gọn khoảng trắng và xuống dòng thừa xung quanh khối công thức độc lập (display math)
  let processed = tokenized
    .replace(/[ \t]*\n+[ \t]*(__KATEX_DISPLAY_\d+__)/g, '$1')
    .replace(/(__KATEX_DISPLAY_\d+__)[ \t]*\n+[ \t]*/g, '$1');

  // Escape HTML trên toàn bộ văn bản thuần (placeholder __KATEX_*__ không bị ảnh hưởng)
  processed = escapeHtml(processed);

  // Xử lý markdown và ngắt dòng văn bản gọn gàng
  processed = processed
    .replace(/\n{2,}/g, '<div class="h-2"></div>')
    .replace(/\n/g, '<br/>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>');

  // Khôi phục các khối KaTeX nguyên vẹn
  processed = processed.replace(/__KATEX_(?:DISPLAY|INLINE)_(\d+)__/g, (_m, idx) => katexBlocks[Number(idx)]);

  return processed;
}

const GATE_DEFINITIONS = [
  { num: 1, key: 'GATE_1', label: 'Gate 1', desc: 'Delimiter ($)' },
  { num: 2, key: 'GATE_2', label: 'Gate 2', desc: 'KaTeX Parse' },
  { num: 3, key: 'GATE_3', label: 'Gate 3', desc: 'TeX Escape' },
  { num: 4, key: 'GATE_4', label: 'Gate 4', desc: 'Multiline $$' },
  { num: 5, key: 'GATE_5', label: 'Gate 5', desc: 'Ngữ liệu Chùm' },
  { num: 6, key: 'GATE_6', label: 'Gate 6', desc: 'Đáp án & Options' },
  { num: 7, key: 'GATE_7', label: 'Gate 7', desc: 'SVG Monochrome' },
  { num: 8, key: 'GATE_8', label: 'Gate 8', desc: 'Sư phạm 4 khối' }
];

function extractGateNumbersFromMessages(messages) {
  const gates = new Set();
  (messages || []).forEach(msg => {
    const str = String(msg || '');
    const rx = /\[?\s*Gate[\s_]*([1-8])\b/gi;
    let m;
    while ((m = rx.exec(str)) !== null) {
      gates.add(Number(m[1]));
    }
  });
  return gates;
}

function makeDomId(rawId, idx) {
  const cleaned = String(rawId || `cau_${idx + 1}`).replace(/[^a-zA-Z0-9_-]/g, '_');
  return `card-${cleaned}`;
}

function formatDuration(durationMs) {
  if (typeof durationMs !== 'number' || Number.isNaN(durationMs) || durationMs < 0) return null;
  if (durationMs >= 1000) return `${(durationMs / 1000).toFixed(2)}s`;
  return `${Math.round(durationMs)}ms`;
}

function generateContactSheetHtml(questions, options = {}) {
  const {
    title = 'HSA UNIFIED PIPELINE — BẢNG ĐỐI CHIẾU KIỂM ĐỊNH TOÀN DIỆN',
    generatedAt = new Date().toISOString(),
    targetName = '',
    mode = '',
    dryRun = false,
    durationMs = null,
    cacheHits = null,
    aiProcessed = null
  } = options;

  const list = Array.isArray(questions) ? questions : [];
  const gateStats = {};
  GATE_DEFINITIONS.forEach(g => {
    gateStats[g.num] = { ...g, pass: 0, fail: 0, warn: 0 };
  });

  let cardsHtml = '';
  let passCount = 0;
  let warnCount = 0;
  let errorCount = 0;
  const actionQueue = [];

  list.forEach((q, idx) => {
    const rawId = q.id || `CÂU_${idx + 1}`;
    const domId = makeDomId(rawId, idx);
    const scan = scanQuestion(q, idx);
    // Đủ 8 cổng: linter (cổng 1-7) + QA engine (gồm cổng 8 sư phạm)
    const qa = evaluateQuestion(q, idx);
    const qaFails = (qa.assertions || [])
      .filter(a => !a.passed)
      .map(a => `[${a.gate}] ${a.details}`);
    const qaDefectItems = Array.isArray(qa.defects)
      ? qa.defects.map(d => (typeof d === 'string' ? d : `[${d.gate || d.defect_code || 'DEFECT'}] ${d.details || d.message || JSON.stringify(d)}`))
      : [];

    const allErrors = [
      ...scan.errors,
      ...qaFails.filter(f => !scan.errors.some(e => e.includes(f.slice(0, 20)))),
      ...qaDefectItems.filter(d => !scan.errors.some(e => e.includes(d.slice(0, 20))))
    ];
    scan.errors = allErrors;

    const failedGates = extractGateNumbersFromMessages(allErrors);
    (qa.assertions || []).forEach(a => {
      if (!a.passed && a.gate) {
        const m = String(a.gate).match(/([1-8])/);
        if (m) failedGates.add(Number(m[1]));
      }
    });
    const warningGates = extractGateNumbersFromMessages(scan.warnings);

    GATE_DEFINITIONS.forEach(g => {
      if (failedGates.has(g.num)) {
        gateStats[g.num].fail++;
      } else {
        gateStats[g.num].pass++;
        if (warningGates.has(g.num)) {
          gateStats[g.num].warn++;
        }
      }
    });

    const isPass = scan.errors.length === 0;
    let cardStatus = 'pass';
    if (!isPass) {
      errorCount++;
      cardStatus = 'error';
    } else if (scan.warnings.length > 0) {
      warnCount++;
      cardStatus = 'warn';
    } else {
      passCount++;
      cardStatus = 'pass';
    }

    const sortedFailGates = [...failedGates].sort((a, b) => a - b);
    const sortedWarnGates = [...warningGates].sort((a, b) => a - b);
    const allCardGates = [...new Set([...sortedFailGates, ...sortedWarnGates])].sort((a, b) => a - b);

    if (cardStatus !== 'pass') {
      const firstReason = (allErrors[0] || scan.warnings[0] || 'Vi phạm kiểm định').trim();
      actionQueue.push({
        rawId: String(rawId),
        domId,
        status: cardStatus,
        gates: allCardGates,
        reason: firstReason
      });
    }

    // Ngữ liệu chùm (sharedPassage / passage) phía trên đề bài
    const rawPassage = String(q.sharedPassage || q.passage || '').trim();
    let passageHtml = '';
    if (rawPassage.length > 0) {
      const pTitle = q.passageTitle
        ? `<div class="text-xs font-bold text-indigo-900">${escapeHtml(q.passageTitle)}</div>`
        : '';
      const pInstr = q.groupInstruction
        ? `<div class="text-xs italic text-indigo-700">${renderMathText(q.groupInstruction)}</div>`
        : '';
      passageHtml = `
        <div class="mb-3 p-3 bg-indigo-50/70 border border-indigo-200 rounded-xl space-y-1.5" data-passage-block="true">
          <div class="text-[11px] font-bold uppercase tracking-wider text-indigo-600">Ngữ liệu chùm</div>
          ${pTitle}
          ${pInstr}
          <div class="text-sm text-slate-800 leading-relaxed">${renderMathText(stripFigureTokens(rawPassage))}</div>
        </div>`;
    }

    // Xử lý hình ảnh / SVG (giữ đường dẫn tương đối cho file:///)
    let figureHtml = '';
    if (q.figures && Array.isArray(q.figures) && q.figures.length > 0) {
      q.figures.forEach((f, fIdx) => {
        figureHtml += `
          <div class="my-3 p-3 bg-white border border-slate-200 rounded-xl max-w-lg mx-auto shadow-2xs">
            <div class="flex items-center justify-center overflow-hidden">${f.svg_code || ''}</div>
            <div class="text-xs text-center text-slate-500 mt-2 font-medium italic">${escapeHtml(f.caption || `Hình ${fIdx + 1}`)}</div>
          </div>`;
      });
    } else if (q.imageUrl) {
      const relSrc = String(q.imageUrl).trim().replace(/\\/g, '/');
      figureHtml = `
        <div class="my-3 p-3 bg-white border border-slate-200 rounded-xl max-w-lg mx-auto">
          <img src="${escapeHtml(relSrc)}" alt="Hình minh họa" class="max-h-60 mx-auto object-contain" />
          <div class="text-xs text-center text-slate-400 mt-1 italic">Ảnh gốc đính kèm</div>
        </div>`;
    }

    // Xử lý phương án trắc nghiệm
    let optionsHtml = '';
    if (q.options && q.options.length > 0) {
      optionsHtml = `<div class="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3">`;
      q.options.forEach(opt => {
        const optLabel = opt && (opt.id || opt.label) ? String(opt.id || opt.label) : '';
        const isCorrect = optLabel.toUpperCase() === String(q.correctAnswerId || '').toUpperCase();
        const borderClass = isCorrect
          ? 'border-emerald-500 bg-emerald-50/60 font-semibold text-emerald-950'
          : 'border-slate-200 bg-white text-slate-800';
        optionsHtml += `
          <div class="p-2.5 rounded-lg border text-sm flex items-start gap-2 ${borderClass}">
            <span class="inline-flex items-center justify-center w-5 h-5 rounded-full text-xs font-bold ${isCorrect ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'} shrink-0">${escapeHtml(optLabel)}</span>
            <div class="pt-0.5 leading-snug">${renderMathText(opt && opt.text)}</div>
          </div>`;
      });
      optionsHtml += `</div>`;
    } else {
      optionsHtml = `
        <div class="mt-3 p-3 bg-amber-50/70 border border-amber-200 rounded-lg text-sm text-amber-900 flex items-center justify-between">
          <span>Dạng câu hỏi: <strong>Điền số ngắn</strong></span>
          <span class="font-mono bg-white px-3 py-1 rounded border border-amber-300 font-bold text-emerald-700">Đáp án: ${escapeHtml(q.correctAnswerId || 'Chưa có')}</span>
        </div>`;
    }

    // Badge kiểm định
    const warnTooltip = escapeHtml(scan.warnings.join(' | '));
    const statusBadge = !isPass
      ? `<span class="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800">LỖI: ${scan.errors.length}</span>`
      : scan.warnings.length > 0
        ? `<span class="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800" title="${warnTooltip}">CẢNH BÁO: ${scan.warnings.length}</span>`
        : `<span class="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">PASS 8 CỔNG</span>`;

    // Render lời giải
    const renderedExplanation = q.explanation
      ? renderMathText(q.explanation)
      : '<em class="text-slate-400">Chưa có lời giải chi tiết.</em>';

    const cleanStemForSearch = stripFigureTokens(q.text || '');
    const searchBlob = `${rawId} ${q.topic || q.subject || ''} ${cleanStemForSearch} ${stripFigureTokens(rawPassage)} ${allErrors.join(' ')} ${scan.warnings.join(' ')}`.toLowerCase();

    const cardBorder = cardStatus === 'error'
      ? 'border-rose-300'
      : cardStatus === 'warn'
        ? 'border-amber-300'
        : 'border-slate-200';

    cardsHtml += `
      <article id="${escapeHtml(domId)}" class="question-card bg-white border ${cardBorder} rounded-2xl p-6 shadow-xs transition-all hover:shadow-md" data-status="${cardStatus}" data-gates="${allCardGates.join(',')}" data-qid="${escapeHtml(String(rawId).toLowerCase())}" data-search="${escapeHtml(searchBlob)}">
        <!-- Header câu hỏi -->
        <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div class="flex flex-wrap items-center gap-2">
            <span class="px-3 py-1 bg-slate-900 text-white text-xs font-bold rounded-lg font-mono">${escapeHtml(rawId)}</span>
            <button type="button" class="copy-id-btn px-2 py-1 text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md border border-slate-200 cursor-pointer" data-copy-id="${escapeHtml(rawId)}">Copy ID</button>
            <span class="text-xs text-slate-500 font-medium">${escapeHtml(q.topic || q.subject || 'Định lượng HSA')}</span>
            ${allCardGates.map(gNum => `<span class="px-2 py-0.5 rounded text-[11px] font-bold ${failedGates.has(gNum) ? 'bg-rose-50 text-rose-700 border border-rose-200' : 'bg-amber-50 text-amber-700 border border-amber-200'}">Gate ${gNum}</span>`).join('')}
          </div>
          <div>${statusBadge}</div>
        </div>

        <!-- Nội dung 2 cột: Đề & Giải -->
        <div class="card-body grid grid-cols-1 lg:grid-cols-12 gap-6 mt-4">
          <!-- Cột trái: Ngữ liệu, Đề bài & Hình vẽ -->
          <div class="lg:col-span-5 space-y-3">
            ${passageHtml}
            <h4 class="text-xs font-bold uppercase tracking-wider text-slate-400">ĐỀ BÀI</h4>
            <div class="text-[15px] text-slate-900 leading-relaxed">${renderMathText(stripFigureTokens(q.text))}</div>
            ${figureHtml}
            ${optionsHtml}
          </div>

          <!-- Cột phải: Lời giải chi tiết & Thông báo Gate -->
          <div class="lg:col-span-7 bg-slate-50/80 border border-slate-200/80 rounded-xl p-4.5 space-y-2.5">
            <div class="flex items-center justify-between">
              <h4 class="text-xs font-bold uppercase tracking-wider text-blue-600">LỜI GIẢI CHI TIẾT (CHUẨN THỰC CHIẾN)</h4>
              <span class="text-xs font-bold text-slate-700">Khóa đáp án: <span class="text-emerald-600 font-mono text-sm">${escapeHtml(q.correctAnswerId || 'N/A')}</span></span>
            </div>
            <div class="text-[15px] text-slate-800 leading-relaxed font-sans max-w-none">
              ${renderedExplanation}
            </div>

            ${scan.errors.length > 0 ? `
              <div class="mt-3 p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700 space-y-1">
                <div class="font-bold">Cảnh báo vi phạm Gate (Lỗi):</div>
                ${scan.errors.map(e => `<div>• ${escapeHtml(e)}</div>`).join('')}
              </div>` : ''}

            ${scan.warnings.length > 0 ? `
              <div class="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-800 space-y-1">
                <div class="font-bold">Cảnh báo kiểm định (Warnings):</div>
                ${scan.warnings.map(w => `<div>• ${escapeHtml(w)}</div>`).join('')}
              </div>` : ''}
          </div>
        </div>
      </article>`;
  });

  const total = list.length;
  const passRateValue = total > 0 ? (passCount / total) * 100 : 0;
  const passRateStr = total > 0 ? passRateValue.toFixed(1) : '0.0';

  // Ngưỡng màu Pass Rate: 100% xanh, 90-99% vàng, <90% đỏ
  let passRateCardClass = 'bg-rose-50 border-rose-200';
  let passRateTextClass = 'text-rose-600';
  if (total > 0 && passCount === total) {
    passRateCardClass = 'bg-emerald-50 border-emerald-200';
    passRateTextClass = 'text-emerald-600';
  } else if (passRateValue >= 90) {
    passRateCardClass = 'bg-amber-50 border-amber-200';
    passRateTextClass = 'text-amber-600';
  }

  const formattedDuration = formatDuration(durationMs);

  // Section 2: Gate Health Matrix HTML
  const gateMatrixHtml = GATE_DEFINITIONS.map(g => {
    const stat = gateStats[g.num];
    const pct = total > 0 ? ((stat.pass / total) * 100).toFixed(1) : '100.0';
    const hasFail = stat.fail > 0;
    const hasWarn = stat.warn > 0;
    const cardTone = hasFail
      ? 'border-rose-200 bg-rose-50/70'
      : hasWarn
        ? 'border-amber-200 bg-amber-50/60'
        : 'border-slate-200 bg-slate-50/70';
    const barTone = hasFail ? 'bg-rose-500' : hasWarn ? 'bg-amber-500' : 'bg-emerald-500';
    return `
      <button type="button" class="gate-pill text-left p-3 rounded-xl border ${cardTone} hover:shadow-xs transition-all cursor-pointer" data-gate-pick="${g.num}">
        <div class="flex items-center justify-between gap-1">
          <span class="text-xs font-extrabold text-slate-900">${g.label}</span>
          <span class="text-[11px] font-bold ${hasFail ? 'text-rose-700' : 'text-emerald-700'}">${pct}%</span>
        </div>
        <div class="text-[11px] text-slate-500 truncate mt-0.5">${escapeHtml(g.desc)}</div>
        <div class="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden mt-2">
          <div class="h-full ${barTone}" style="width: ${pct}%"></div>
        </div>
        <div class="flex items-center justify-between text-[11px] mt-1.5 font-mono">
          <span class="text-emerald-700">Pass: ${stat.pass}</span>
          <span class="${hasFail ? 'text-rose-700 font-bold' : 'text-slate-400'}">Fail: ${stat.fail}</span>
        </div>
      </button>`;
  }).join('');

  // Section 3: Action Queue Table HTML
  const actionQueueHtml = actionQueue.length === 0
    ? `<div class="p-4 bg-emerald-50/70 border border-emerald-200 rounded-xl text-sm text-emerald-800 font-medium">Không có câu lỗi hoặc cảnh báo — Tất cả ${total} câu đạt chuẩn kiểm định.</div>`
    : `<div class="overflow-x-auto max-h-72 overflow-y-auto border border-slate-200 rounded-xl">
        <table class="min-w-full text-left text-xs divide-y divide-slate-200">
          <thead class="bg-slate-50 sticky top-0 text-slate-600 uppercase font-bold">
            <tr>
              <th class="px-3 py-2.5">ID</th>
              <th class="px-3 py-2.5">Trạng thái</th>
              <th class="px-3 py-2.5">Gate</th>
              <th class="px-3 py-2.5">Lý do tóm tắt</th>
              <th class="px-3 py-2.5 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 bg-white">
            ${actionQueue.map(item => {
              const shortReason = item.reason.length > 110 ? `${item.reason.slice(0, 107)}...` : item.reason;
              return `
                <tr class="hover:bg-slate-50">
                  <td class="px-3 py-2 font-mono font-bold text-slate-900 whitespace-nowrap">${escapeHtml(item.rawId)}</td>
                  <td class="px-3 py-2 whitespace-nowrap">
                    <span class="px-2 py-0.5 rounded-full font-bold ${item.status === 'error' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'}">${item.status === 'error' ? 'LỖI' : 'CẢNH BÁO'}</span>
                  </td>
                  <td class="px-3 py-2 whitespace-nowrap">
                    ${item.gates.length > 0 ? item.gates.map(g => `<span class="inline-block mr-1 px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">Gate ${g}</span>`).join('') : '<span class="text-slate-400">-</span>'}
                  </td>
                  <td class="px-3 py-2 text-slate-700 max-w-md truncate" title="${escapeHtml(item.reason)}">${escapeHtml(shortReason)}</td>
                  <td class="px-3 py-2 text-right whitespace-nowrap space-x-1.5">
                    <a href="#${escapeHtml(item.domId)}" class="jump-card-link inline-block px-2 py-1 rounded bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold">Xem thẻ</a>
                    <button type="button" class="copy-id-btn inline-block px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer" data-copy-id="${escapeHtml(item.rawId)}">Copy ID</button>
                  </td>
                </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>`;

  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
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
    <!-- SECTION 1: Overview Strip & Run Context -->
    <section aria-label="Overview Strip" class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-xs font-bold uppercase tracking-wider text-blue-600">HSA UNIFIED PIPELINE ENGINE</span>
            ${dryRun ? '<span class="px-2 py-0.5 rounded-md text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-300">DRY-RUN</span>' : ''}
            ${mode ? `<span class="px-2 py-0.5 rounded-md text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200">Mode: ${escapeHtml(mode)}</span>` : ''}
          </div>
          <h1 class="text-2xl font-extrabold text-slate-900 tracking-tight mt-1">${escapeHtml(title)}</h1>
          <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 mt-1.5">
            <span>Thời gian xuất: <strong class="text-slate-700 font-mono">${escapeHtml(generatedAt)}</strong></span>
            ${targetName ? `<span>Mục tiêu: <strong class="text-slate-700 font-mono">${escapeHtml(targetName)}</strong></span>` : ''}
            ${formattedDuration ? `<span>Thời lượng: <strong class="text-slate-700 font-mono">${escapeHtml(formattedDuration)}</strong></span>` : ''}
            ${typeof cacheHits === 'number' ? `<span>Cache hit: <strong class="text-slate-700 font-mono">${cacheHits}</strong></span>` : ''}
            ${typeof aiProcessed === 'number' ? `<span>AI xử lý: <strong class="text-slate-700 font-mono">${aiProcessed}</strong></span>` : ''}
          </div>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-5 gap-2.5 shrink-0">
          <div class="text-center px-3.5 py-2 border rounded-xl ${passRateCardClass}">
            <div class="text-xl font-black ${passRateTextClass}">${passRateStr}%</div>
            <div class="text-[11px] font-semibold text-slate-600 uppercase">Pass Rate %</div>
          </div>
          <div class="text-center px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl">
            <div class="text-xl font-black text-slate-900">${total}</div>
            <div class="text-[11px] font-semibold text-slate-500 uppercase">Tổng số câu</div>
          </div>
          <div class="text-center px-3.5 py-2 bg-emerald-50 border border-emerald-200 rounded-xl">
            <div class="text-xl font-black text-emerald-600">${passCount}</div>
            <div class="text-[11px] font-semibold text-emerald-700 uppercase">Pass 100%</div>
          </div>
          <div class="text-center px-3.5 py-2 ${warnCount > 0 ? 'bg-amber-50 border-amber-200' : 'bg-slate-50 border-slate-200'} border rounded-xl">
            <div class="text-xl font-black ${warnCount > 0 ? 'text-amber-600' : 'text-slate-400'}">${warnCount}</div>
            <div class="text-[11px] font-semibold ${warnCount > 0 ? 'text-amber-700' : 'text-slate-500'} uppercase">Cảnh báo</div>
          </div>
          <div class="text-center px-3.5 py-2 ${errorCount > 0 ? 'bg-rose-50 border-rose-200' : 'bg-slate-50 border-slate-200'} border rounded-xl">
            <div class="text-xl font-black ${errorCount > 0 ? 'text-rose-600' : 'text-slate-400'}">${errorCount}</div>
            <div class="text-[11px] font-semibold ${errorCount > 0 ? 'text-rose-700' : 'text-slate-500'} uppercase">Lỗi vi phạm</div>
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION 2: Gate Health Matrix (Gate 1-8) -->
    <section aria-label="Gate Health Matrix" class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
      <div class="flex items-center justify-between">
        <h2 class="text-sm font-extrabold uppercase tracking-wider text-slate-800">Ma trận sức khỏe 8 cổng kiểm định (Gate 1–8)</h2>
        <span class="text-xs text-slate-400">Nhấp vào một Gate để lọc nhanh câu vi phạm</span>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
        ${gateMatrixHtml}
      </div>
    </section>

    <!-- SECTION 3: Action Queue (Câu cần vá / Cảnh báo) -->
    <section aria-label="Action Queue" class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
      <div class="flex items-center justify-between">
        <h2 class="text-sm font-extrabold uppercase tracking-wider text-slate-800">Hàng đợi xử lý — Câu cần vá / Cảnh báo (${actionQueue.length})</h2>
        <span class="text-xs text-slate-500">Lỗi: <strong class="text-rose-600">${errorCount}</strong> | Cảnh báo: <strong class="text-amber-600">${warnCount}</strong></span>
      </div>
      ${actionQueueHtml}
    </section>

    <!-- SECTION 4: Filter & Search Bar + Danh Sách Thẻ Câu Hỏi -->
    <section aria-label="Question Cards" class="space-y-4">
      <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm sticky top-2 z-10 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-1.5" role="group" aria-label="Lọc trạng thái">
          <button type="button" class="status-filter-btn px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-900 text-white cursor-pointer" data-filter-status="all">Tất cả (${total})</button>
          <button type="button" class="status-filter-btn px-3 py-1.5 rounded-lg text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 cursor-pointer" data-filter-status="error">Chỉ Lỗi (${errorCount})</button>
          <button type="button" class="status-filter-btn px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200 cursor-pointer" data-filter-status="warn">Cảnh báo (${warnCount})</button>
          <button type="button" class="status-filter-btn px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-pointer" data-filter-status="pass">Pass (${passCount})</button>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <select id="filter-gate" aria-label="Lọc theo Gate" class="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 bg-white text-slate-800">
            <option value="all">All Gates (Tất cả Gate)</option>
            ${GATE_DEFINITIONS.map(g => `<option value="${g.num}">${g.label} — ${escapeHtml(g.desc)}</option>`).join('')}
          </select>
          <input id="filter-search" type="search" placeholder="Tìm ID hoặc từ khóa..." class="px-3 py-1.5 rounded-lg text-xs border border-slate-300 bg-white text-slate-800 w-52" />
          <label class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 bg-slate-50 text-slate-700 cursor-pointer select-none">
            <input id="toggle-collapse-pass" type="checkbox" class="rounded border-slate-300" />
            <span>Thu gọn câu Pass</span>
          </label>
          <span id="visible-count" class="text-xs font-mono text-slate-500 px-2">Hiển thị ${total} / ${total}</span>
        </div>
      </div>

      <main class="space-y-4">
        ${cardsHtml}
      </main>
    </section>

    <!-- Footer -->
    <footer class="text-center text-xs text-slate-400 py-6">
      HSA Master Exam Pipeline Engine © 2026. Tự động hóa kiểm định và render đồ họa chuẩn mực.
    </footer>
  </div>

  <script>
    (function () {
      var activeStatus = 'all';
      var activeGate = 'all';
      var searchQuery = '';
      var collapsePass = false;

      var cards = Array.prototype.slice.call(document.querySelectorAll('.question-card'));
      var statusBtns = Array.prototype.slice.call(document.querySelectorAll('.status-filter-btn'));
      var gateSelect = document.getElementById('filter-gate');
      var searchInput = document.getElementById('filter-search');
      var collapseToggle = document.getElementById('toggle-collapse-pass');
      var visibleCountEl = document.getElementById('visible-count');
      var gatePills = Array.prototype.slice.call(document.querySelectorAll('.gate-pill'));

      function applyFilters() {
        var visible = 0;
        var q = searchQuery.trim().toLowerCase();
        cards.forEach(function (card) {
          var st = card.getAttribute('data-status') || 'pass';
          var gatesAttr = card.getAttribute('data-gates') || '';
          var gates = gatesAttr ? gatesAttr.split(',') : [];
          var blob = card.getAttribute('data-search') || '';
          var qid = card.getAttribute('data-qid') || '';

          var matchStatus = activeStatus === 'all' || st === activeStatus;
          var matchGate = activeGate === 'all' || gates.indexOf(activeGate) !== -1;
          var matchSearch = !q || qid.indexOf(q) !== -1 || blob.indexOf(q) !== -1;

          var show = matchStatus && matchGate && matchSearch;
          card.style.display = show ? '' : 'none';
          if (show) visible++;

          var body = card.querySelector('.card-body');
          if (body) {
            if (collapsePass && st === 'pass') {
              body.style.display = 'none';
            } else {
              body.style.display = '';
            }
          }
        });

        if (visibleCountEl) {
          visibleCountEl.textContent = 'Hiển thị ' + visible + ' / ' + cards.length;
        }
      }

      statusBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          activeStatus = btn.getAttribute('data-filter-status') || 'all';
          statusBtns.forEach(function (b) {
            b.classList.remove('ring-2', 'ring-blue-500');
          });
          btn.classList.add('ring-2', 'ring-blue-500');
          applyFilters();
        });
      });

      if (gateSelect) {
        gateSelect.addEventListener('change', function () {
          activeGate = gateSelect.value || 'all';
          applyFilters();
        });
      }

      gatePills.forEach(function (pill) {
        pill.addEventListener('click', function () {
          var picked = pill.getAttribute('data-gate-pick');
          activeGate = (activeGate === picked) ? 'all' : picked;
          if (gateSelect) gateSelect.value = activeGate;
          applyFilters();
        });
      });

      if (searchInput) {
        searchInput.addEventListener('input', function () {
          searchQuery = searchInput.value || '';
          applyFilters();
        });
      }

      if (collapseToggle) {
        collapseToggle.addEventListener('change', function () {
          collapsePass = !!collapseToggle.checked;
          applyFilters();
        });
      }

      document.addEventListener('click', function (ev) {
        var btn = ev.target && ev.target.closest ? ev.target.closest('.copy-id-btn') : null;
        if (btn) {
          var idToCopy = btn.getAttribute('data-copy-id') || '';
          var origText = btn.textContent;
          function markCopied() {
            btn.textContent = 'Đã copy';
            setTimeout(function () { btn.textContent = origText; }, 1200);
          }
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(idToCopy).then(markCopied).catch(function () {
              fallbackCopy(idToCopy);
              markCopied();
            });
          } else {
            fallbackCopy(idToCopy);
            markCopied();
          }
        }
      });

      function fallbackCopy(text) {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        try { document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(ta);
      }
    })();
  </script>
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
  escapeHtml,
  renderMathText,
  stripFigureTokens,
  generateContactSheetHtml,
  exportContactSheetFile
};
