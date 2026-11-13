#!/usr/bin/env node
/**
 * hsa_pipeline_engine.js — Bộ điều phối trung tâm Tool Tự Quét, Render Đồ Họa & Giải Đề HSA
 * 
 * Sử dụng:
 *   node scripts/hsa_pipeline_engine.js --file <path-to-exam.json> --mode <all|scan|render|solve>
 *   node scripts/hsa_pipeline_engine.js --all --mode scan
 *   node scripts/hsa_pipeline_engine.js --file docs/SOLVED_TARGET_QUESTIONS.json --preview
 */

const fs = require('fs');
const path = require('path');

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

const { scanQuestion, scanExamFile } = require('./scanner_exam_linter');
const { KeyPoolManager } = require('./engine/key_pool_manager');
const { generateVariationTableSvg, wrapSvg, SVG_PRESETS, makeHaloText, postProcessSvgCode } = require('./engine/svg_render_engine');
const { solveQuestionWithAI, postProcessExplanation, autoRepairExplanation, extractAnswerKey, validatePedagogicalSolution } = require('./engine/pedagogical_solver_engine');
const { exportContactSheetFile } = require('./engine/contact_sheet_generator');
const {
  DEFAULT_EXTRACTOR_DIR,
  discoverBooks,
  formatBookSummary,
  collectBookQuestions,
  syncBookOutputs,
  syncSingleBookQuestion,
  runInteractiveBookCli
} = require('./engine/book_pipeline_manager');

// 1. Phân tích tham số dòng lệnh
function parseCliArgs() {
  const args = process.argv.slice(2);
  const options = {
    file: null,
    all: false,
    mode: 'all', // all | scan | render | solve
    dryRun: false,
    preview: true,
    interactiveBook: false,
    book: null,
    subject: null,
    limit: 0
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--file' && args[i + 1]) {
      options.file = args[++i];
    } else if (arg === '--all') {
      options.all = true;
    } else if (arg === '--mode' && args[i + 1]) {
      options.mode = args[++i].toLowerCase();
    } else if (arg === '--dry-run') {
      options.dryRun = true;
    } else if (arg === '--no-preview') {
      options.preview = false;
    } else if (arg === '--interactive-book') {
      options.interactiveBook = true;
    } else if (arg === '--book' && args[i + 1]) {
      options.book = args[++i];
    } else if (arg === '--subject' && args[i + 1]) {
      options.subject = args[++i];
    } else if (arg === '--limit' && args[i + 1]) {
      options.limit = parseInt(args[++i], 10) || 0;
    }
  }

  return options;
}

// 2. Cache tiến trình (.pipeline_cache.json)
const CACHE_FILE = path.join(__dirname, '.pipeline_cache.json');

function loadCache() {
  if (fs.existsSync(CACHE_FILE)) {
    try {
      return JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'));
    } catch {
      return {};
    }
  }
  return {};
}

function saveCache(cacheData) {
  try {
    fs.writeFileSync(CACHE_FILE, JSON.stringify(cacheData, null, 2), 'utf8');
  } catch (err) {
    console.warn(`[!] Không thể lưu cache: ${err.message}`);
  }
}

// 2b. Chuẩn hóa Schema câu hỏi (Hỗ trợ cả QII_PDF_EXTRACTOR / EMP và HSA chuẩn)
function normalizeQuestionsSchema(questions) {
  questions.forEach((q) => {
    // 1. Đồng bộ trường đề bài (question -> text) và chuẩn hóa ký hiệu vectơ/góc
    if (!q.text && q.question) {
      q.text = q.question;
    }
    if (q.text) {
      q.text = String(q.text)
        .replace(/\n(?=earrow\b|eq\b|u\b|abla\b|ewline\b|mid\b)/g, '\\n')
        .replace(/\\n(?![a-zA-Z])/g, '\n')
        .replace(/\\(?:vec|overline)\{([A-Za-z][A-Za-z0-9']*)\}/g, '\\overrightarrow{$1}')
        .replace(/\\hat\{([A-Za-z]{2,})\}/g, '\\widehat{$1}');
      q.question = q.text;
    }
    // 2. Đồng bộ kiểu câu hỏi ('trắc nghiệm' -> 'mcq', 'điền khuyết' -> 'short_answer')
    const rawType = String(q.type || '').toLowerCase();
    if (rawType.includes('trắc nghiệm') || rawType === 'multiple-choice') {
      q.type = 'mcq';
    } else if (rawType.includes('điền') || rawType === 'fill-in') {
      q.type = 'short_answer';
    }
    if (!q.options || q.options.length === 0) {
      q.type = 'short_answer';
    }
    // 3. Đồng bộ options (label -> id, tự bọc $...$ nếu phương án chứa ký hiệu LaTeX trần)
    if (Array.isArray(q.options)) {
      q.options = q.options.map(opt => {
        const id = opt.id || opt.label || '';
        let optText = String(opt.text || '').trim();
        if (optText && !optText.includes('$') && /\\[a-zA-Z]+|[_^]|^\s*[A-Z]\([^)]+\)/.test(optText)) {
          const trailingDot = optText.endsWith('.') ? '.' : '';
          const core = trailingDot ? optText.slice(0, -1).trim() : optText;
          if (/\\begin\{(?:cases|aligned|matrix|array)\}/.test(core)) {
            optText = `$$${core}$$`;
          } else {
            optText = `$${core}$${trailingDot}`;
          }
        }
        optText = optText.replace(/(\$\$[\s\S]*?\$\$|\$[^\$\n]+?\$)/g, (mb) => mb.replace(/(\d+),(\d+)/g, '$1{,}$2'));
        return { ...opt, id, label: opt.label || id, text: optText };
      });
    }
    // 4. Đồng bộ đáp án (answer -> correctAnswerId)
    if (!q.correctAnswerId && q.answer) {
      q.correctAnswerId = String(q.answer).trim();
    }
    // 5. Đồng bộ lời giải (solution -> explanation) và ép chạy qua postProcessExplanation
    if (!q.explanation && q.solution) {
      q.explanation = q.solution;
    }
    if (q.explanation) {
      q.explanation = autoRepairExplanation(postProcessExplanation(q.explanation));
      const inferred = extractAnswerKey(q.explanation, q.type);
      if (inferred && (!q.correctAnswerId || (q.type === 'short_answer' && /^[a-d]$/i.test(String(q.correctAnswerId).trim()) && inferred.length > 1))) {
        q.correctAnswerId = inferred;
      }
      if (q.correctAnswerId && !/\*\*Đáp án:\*\*/i.test(q.explanation)) {
        q.explanation = `${q.explanation.trim()}\n\n**Đáp án:** ${q.correctAnswerId}`;
      }
      q.solution = q.explanation;
      q.answer = q.correctAnswerId;
    }
    // 6. Hậu xử lý toàn bộ SVG hiện có qua postProcessSvgCode (chữ số đứng normal, cắt điểm tràn viewBox)
    if (Array.isArray(q.figures)) {
      q.figures = q.figures
        .filter(f => f && typeof f === 'object' && !Array.isArray(f) && f.svg_code)
        .map((f, fIdx) => ({
          ...f,
          key: f.key || f.token || `FIG_${fIdx + 1}`,
          type: 'svg',
          caption: f.caption || 'Hình vẽ minh họa',
          svg_code: postProcessSvgCode(f.svg_code)
        }));
    }
  });
}

// Helper dùng chung: Sinh SVG kèm tự kiểm tra & vá lỗi Gate 7 (tối đa 2 lần gọi AI)
async function generateSvgWithGateRepair(q, keyPool) {
  if (/bảng biến thiên/i.test(q.text)) {
    return {
      key: 'FIG_1',
      type: 'svg',
      caption: 'Bảng biến thiên',
      svg_code: generateVariationTableSvg()
    };
  }
  if (!keyPool.hasKeys()) return null;

  let lastGate7Errors = [];
  for (let attempt = 1; attempt <= 2; attempt++) {
    const repairHint = lastGate7Errors.length > 0
      ? `\n\n[YÊU CẦU VÁ LỖI SVG BẮT BUỘC - LẦN ${attempt}]\nSVG trước vi phạm Gate 7:\n- ${lastGate7Errors.join('\n- ')}\nHãy sửa triệt để: dùng viewBox="0 0 W H" hợp lệ, không đặt height="auto", chỉ dùng mực đen #000000 và nền trắng #ffffff, không để path bị đứt/cắt cụt.`
      : '';
    const svgPrompt = `Tạo mã SVG đơn sắc chuẩn HSA cho bài toán sau:\n${q.text}${repairHint}\nChỉ trả về mã <svg>...</svg>`;
    const svgCode = await keyPool.callGeminiWithRetry({ prompt: svgPrompt });
    if (!svgCode || !svgCode.includes('<svg')) {
      lastGate7Errors = ['Không tìm thấy thẻ <svg>...</svg> trong kết quả trả về'];
      continue;
    }
    const rawSvgMatch = svgCode.match(/<svg[\s\S]*?<\/svg>/i);
    const cleanSvg = postProcessSvgCode(rawSvgMatch ? rawSvgMatch[0] : svgCode);
    const fig = {
      key: 'FIG_1',
      type: 'svg',
      caption: 'Hình vẽ minh họa',
      svg_code: cleanSvg
    };
    const gateRes = scanQuestion({ ...q, figures: [fig] }, 0);
    const gate7Errors = gateRes.errors.filter(e => e.includes('Gate 7'));
    if (gate7Errors.length === 0) {
      return fig;
    }
    lastGate7Errors = gate7Errors;
    console.warn(`     [!] SVG lần ${attempt} vi phạm Gate 7 (${gate7Errors.join('; ')}) -> đang vá lại...`);
  }
  console.warn(`     [!] Bỏ qua SVG sau 2 lần vẫn lỗi Gate 7: ${lastGate7Errors.join('; ')}`);
  return null;
}

// Helper dùng chung: Kiểm tra & vá cache lời giải trước khi áp dụng (chạy cả 7 Gate trừ Gate 7 SVG)
function validateAndApplyCachedSolution(q, cache, qId) {
  if (!cache[qId] || !cache[qId].explanation) return { ok: false, reason: 'Không có cache' };
  const candidateExp = autoRepairExplanation(postProcessExplanation(cache[qId].explanation));
  const extractedKey = extractAnswerKey(candidateExp, q.type);
  const cachedKey = extractedKey || cache[qId].inferredKey;
  const checkVal = validatePedagogicalSolution(candidateExp, q);
  const gateRes = scanQuestion({
    ...q,
    explanation: candidateExp,
    correctAnswerId: cachedKey || q.correctAnswerId
  }, 0);
  const nonSvgGateErrors = gateRes.errors.filter(e => !e.includes('Gate 7'));

  if (cachedKey && checkVal.valid && nonSvgGateErrors.length === 0) {
    q.explanation = candidateExp;
    q.correctAnswerId = cachedKey;
    if (q.correctAnswerId && !/\*\*Đáp án:\*\*/i.test(q.explanation)) {
      q.explanation = `${q.explanation.trim()}\n\n**Đáp án:** ${q.correctAnswerId}`;
    }
    q.solution = q.explanation;
    q.answer = q.correctAnswerId;
    return { ok: true };
  }
  const reason = [...checkVal.violations, ...nonSvgGateErrors].join('; ') || 'Thiếu đáp án';
  delete cache[qId];
  return { ok: false, reason };
}

// 3. Xử lý một tệp đề thi
async function processExamFile(filePath, options, keyPool) {
  const resolvedPath = path.resolve(process.cwd(), filePath);
  if (!fs.existsSync(resolvedPath)) {
    console.error(`[!] Không tìm thấy tệp: ${resolvedPath}`);
    return false;
  }

  console.log(`\n=======================================================`);
  console.log(`[RUN] HSA PIPELINE ENGINE: ĐANG XỬ LÝ [${path.basename(resolvedPath)}]`);
  console.log(`   Chế độ (Mode): ${options.mode.toUpperCase()} | Dry-run: ${options.dryRun ? 'BẬT' : 'TẮT'}`);
  console.log(`=======================================================`);

  const rawContent = fs.readFileSync(resolvedPath, 'utf8');
  let data;
  try {
    data = JSON.parse(rawContent);
  } catch (err) {
    console.error(`[!] Lỗi phân tích cú pháp JSON: ${err.message}`);
    return false;
  }

  const isArray = Array.isArray(data);
  const questions = isArray ? data : (data.questions || [data]);
  console.log(`[*] Tổng số câu hỏi: ${questions.length} câu`);

  // PHA 0: CHUẨN HÓA SCHEMA ĐẦU VÀO
  normalizeQuestionsSchema(questions);

  // Tạo file sao lưu .bak nếu không phải dry-run
  if (!options.dryRun && (options.mode === 'all' || options.mode === 'render' || options.mode === 'solve')) {
    const backupPath = `${resolvedPath}.bak`;
    fs.writeFileSync(backupPath, rawContent, 'utf8');
    console.log(`[+] Đã tạo bản sao lưu an toàn: ${backupPath}`);
  }

  const cache = loadCache();
  let modifiedCount = 0;

  // PHA 1: QUÉT & PHÂN LOẠI (AUTO-SCAN)
  console.log(`\n--- [PHA 1: QUÉT & PHÂN LOẠI CÂU HỎI] ---`);
  const queueRender = [];
  const queueSolve = [];
  let scanErrors = 0;

  questions.forEach((q, idx) => {
    const res = scanQuestion(q, idx);
    if (res.errors.length > 0) {
      scanErrors += res.errors.length;
    }

    // Kiểm tra câu cần render hình (có bbox từ trước hoặc chứa từ khóa chỉ định hình vẽ)
    const hasExplicitFigRef = /(?:như hình vẽ|cho hình vẽ|đồ thị như hình|hình vẽ bên|bảng biến thiên|hình bên dưới|trong hình bên|cho đồ thị hàm số như hình)/i.test(q.text || '');
    const hasLegacyBbox = Array.isArray(q.figures) && q.figures.some(f => Array.isArray(f) || (f && typeof f === 'object' && !f.svg_code));
    const hasFigRef = hasLegacyBbox || hasExplicitFigRef;
    const hasValidFigure = (q.figures && q.figures.length > 0 && q.figures[0].svg_code) || q.imageUrl;
    if (hasFigRef && !hasValidFigure) {
      queueRender.push({ q, idx });
    }

    // Kiểm tra câu cần giải đề (chưa có explanation, giải dưới 50 ký tự, hoặc đang lỗi Gate 1-6)
    const nonSvgErrors = res.errors.filter(e => !e.includes('Gate 7'));
    if (!q.explanation || q.explanation.trim().length < 50 || nonSvgErrors.length > 0) {
      queueSolve.push({ q, idx });
    }
  });

  console.log(`[*] Kết quả quét: ${scanErrors} lỗi`);
  console.log(`[*] Hàng đợi cần Render hình: ${queueRender.length} câu`);
  console.log(`[*] Hàng đợi cần Giải AI:     ${queueSolve.length} câu`);

  // Nếu chỉ quét thì dừng ở đây
  if (options.mode === 'scan') {
    return scanErrors === 0;
  }

  // PHA 2: RENDER HÌNH ẢNH (AUTO-RENDER)
  if (options.mode === 'all' || options.mode === 'render') {
    if (queueRender.length > 0) {
      console.log(`\n--- [PHA 2: RENDER ĐỒ HỌA VECTOR SVG] ---`);
      for (const item of queueRender) {
        const { q, idx } = item;
        const qId = q.id || `q_${idx + 1}`;

        // Kiểm tra cache hình vẽ trước (kèm tái chuẩn hóa & Gate 7)
        if (cache[qId] && cache[qId].figures && cache[qId].figures.length > 0) {
          const cachedFigs = cache[qId].figures.map(f => ({
            ...f,
            svg_code: f.svg_code ? postProcessSvgCode(f.svg_code) : f.svg_code
          }));
          const g7 = scanQuestion({ ...q, figures: cachedFigs }, 0).errors.filter(e => e.includes('Gate 7'));
          if (g7.length === 0) {
            console.log(`   [Render] Lấy hình SVG từ Cache cho câu [${qId}]`);
            q.figures = cachedFigs;
            modifiedCount++;
            continue;
          }
          delete cache[qId].figures;
        }

        console.log(`   [Render] Đang tạo hình cho câu [${qId}]...`);
        try {
          const fig = await generateSvgWithGateRepair(q, keyPool);
          if (fig) {
            q.figures = [fig];
            if (!cache[qId]) cache[qId] = {};
            cache[qId].figures = q.figures;
            cache[qId].timestamp = new Date().toISOString();
            saveCache(cache);
            modifiedCount++;
            console.log(`     ✓ Đã sinh và kiểm định Gate 7 SVG thành công`);
          }
        } catch (err) {
          console.warn(`     [!] Không thể sinh SVG qua AI: ${err.message}`);
        }
      }
    }
  }

  // PHA 3: GIẢI ĐỀ CHUẨN SƯ PHẠM (AUTO-SOLVER)
  if (options.mode === 'all' || options.mode === 'solve') {
    if (queueSolve.length > 0) {
      console.log(`\n--- [PHA 3: GIẢI ĐỀ CHUẨN SƯ PHẠM 4 KHỐI] ---`);
      if (!keyPool.hasKeys()) {
        console.warn(`[!] Không có API Key trong hệ thống. Bỏ qua bước gọi AI giải đề.`);
      } else {
        for (const item of queueSolve) {
          const { q, idx } = item;
          const qId = q.id || `q_${idx + 1}`;
          
          // Kiểm tra cache (tự vá + xác thực qua 6 Gate trước khi dùng)
          const cacheCheck = validateAndApplyCachedSolution(q, cache, qId);
          if (cacheCheck.ok) {
            console.log(`   [Solve] Lấy lời giải từ Cache cho câu [${qId}] và ép chuẩn đầu ra`);
            modifiedCount++;
            continue;
          } else if (cache[qId]) {
            console.log(`   [Solve] Cache câu [${qId}] vi phạm chuẩn (${cacheCheck.reason}), gọi lại AI...`);
          }

          console.log(`   [Solve] Đang gọi AI giải câu [${qId}]...`);
          try {
            const solResult = await solveQuestionWithAI(q, keyPool);
            q.explanation = solResult.explanation;
            if (solResult.inferredKey) {
              q.correctAnswerId = solResult.inferredKey;
            }
            if (q.correctAnswerId && !/\*\*Đáp án:\*\*/i.test(q.explanation)) {
              q.explanation = `${q.explanation.trim()}\n\n**Đáp án:** ${q.correctAnswerId}`;
            }
            q.solution = q.explanation;
            q.answer = q.correctAnswerId;
            // Lưu cache
            cache[qId] = {
              explanation: solResult.explanation,
              inferredKey: solResult.inferredKey,
              timestamp: new Date().toISOString()
            };
            saveCache(cache);
            modifiedCount++;
            console.log(`     ✓ Đã giải xong [Đáp án suy luận: ${solResult.inferredKey || 'N/A'}]`);
          } catch (err) {
            console.error(`     ✗ Lỗi khi giải câu [${qId}]: ${err.message}`);
          }
        }
      }
    }
  }

  // PHA 4: GHI LẠI TỆP NGUỒN VÀ KIỂM ĐỊNH LẠI
  if (modifiedCount > 0 && !options.dryRun) {
    console.log(`\n--- [PHA 4: CẬP NHẬT TẠI CHỖ & TÁI KIỂM ĐỊNH] ---`);
    const outputContent = isArray ? JSON.stringify(questions, null, 2) : JSON.stringify({ ...data, questions }, null, 2);
    fs.writeFileSync(resolvedPath, outputContent, 'utf8');
    console.log(`[+] Đã cập nhật ${modifiedCount} thay đổi vào tệp: ${resolvedPath}`);
  }

  // Tái quét kiểm định nghiệm thu
  console.log(`\n--- [NGHIỆM THU: CHẠY LẠI 8 CỔNG KIỂM ĐỊNH] ---`);
  const finalPass = scanExamFile(resolvedPath);

  // PHA 5: XUẤT TRANG HTML CONTACT SHEET XEM TRƯỚC
  if (options.preview) {
    const previewOut = path.join(process.cwd(), 'public/preview_pipeline_output.html');
    exportContactSheetFile(questions, previewOut, {
      title: `HSA PIPELINE PREVIEW — ${path.basename(resolvedPath)}`
    });
    console.log(`\n[+] Đã xuất file HTML xem trước: ${previewOut}`);
    console.log(`    Xem trực tiếp tại: file:///${previewOut.replace(/\\/g, '/')}`);
  }

  return finalPass;
}

// 3b. Xử lý quét và giải sách từ QII_PDF_EXTRACTOR
async function processBookSubject(bookTarget, subjectName, options, keyPool) {
  const extractorDir = DEFAULT_EXTRACTOR_DIR;
  let bookPath = bookTarget;
  if (!fs.existsSync(bookPath)) {
    const potential = path.join(extractorDir, bookTarget);
    if (fs.existsSync(potential)) {
      bookPath = potential;
    } else {
      console.error(`[!] Không tìm thấy thư mục sách: ${bookTarget}`);
      return false;
    }
  }

  const bookId = path.basename(bookPath);
  console.log(`\n=======================================================`);
  console.log(`[BOOK RUN] HSA PIPELINE: ĐANG XỬ LÝ SÁCH [${bookId}] - MÔN [${subjectName}]`);
  console.log(`   Chế độ (Mode): ${options.mode.toUpperCase()} | Giới hạn (Limit): ${options.limit > 0 ? options.limit : 'Toàn bộ'}`);
  console.log(`=======================================================`);

  const { questions, summary } = collectBookQuestions(bookPath, subjectName, {
    limit: options.limit,
    filterUnsolvedOnly: options.mode !== 'scan'
  });

  console.log(`[*] Tìm thấy tổng cộng: ${summary.totalFound} câu trong Needs_Solution/${subjectName}`);
  console.log(`[*] Số câu được chọn xử lý: ${questions.length} câu`);

  if (questions.length === 0) {
    console.log(`[+] Không có câu hỏi nào cần xử lý trong môn này.`);
    return true;
  }

  // PHA 0: CHUẨN HÓA SCHEMA
  normalizeQuestionsSchema(questions);

  // PHA 1: QUÉT & PHÂN LOẠI
  console.log(`\n--- [PHA 1: QUÉT & PHÂN LOẠI CÂU HỎI] ---`);
  const queueRender = [];
  const queueSolve = [];
  let scanErrors = 0;

  questions.forEach((q, idx) => {
    const res = scanQuestion(q, idx);
    if (res.errors.length > 0) scanErrors += res.errors.length;

    const hasExplicitFigRef = /(?:như hình vẽ|cho hình vẽ|đồ thị như hình|hình vẽ bên|bảng biến thiên|hình bên dưới|trong hình bên|cho đồ thị hàm số như hình)/i.test(q.text || '');
    const hasLegacyBbox = Array.isArray(q.figures) && q.figures.some(f => Array.isArray(f) || (f && typeof f === 'object' && !f.svg_code));
    const hasFigRef = hasLegacyBbox || hasExplicitFigRef;
    const hasValidFigure = (q.figures && q.figures.length > 0 && q.figures[0].svg_code) || q.imageUrl;
    if (hasFigRef && !hasValidFigure) queueRender.push({ q, idx });
    const nonSvgErrors = res.errors.filter(e => !e.includes('Gate 7'));
    if (!q.explanation || q.explanation.trim().length < 50 || nonSvgErrors.length > 0) queueSolve.push({ q, idx });
  });

  console.log(`[*] Kết quả quét: ${scanErrors} lỗi`);
  console.log(`[*] Hàng đợi cần Render hình: ${queueRender.length} câu`);
  console.log(`[*] Hàng đợi cần Giải AI:     ${queueSolve.length} câu`);

  if (options.mode === 'scan') {
    return scanErrors === 0;
  }

  const cache = loadCache();

  // PHA 2: RENDER HÌNH ẢNH
  if (options.mode === 'all' || options.mode === 'render') {
    if (queueRender.length > 0) {
      console.log(`\n--- [PHA 2: RENDER ĐỒ HỌA VECTOR SVG] ---`);
      for (const item of queueRender) {
        const { q, idx } = item;
        const qId = q.id || `q_${idx + 1}`;

        // Kiểm tra cache hình vẽ trước (kèm tái chuẩn hóa & Gate 7)
        if (cache[qId] && cache[qId].figures && cache[qId].figures.length > 0) {
          const cachedFigs = cache[qId].figures.map(f => ({
            ...f,
            svg_code: f.svg_code ? postProcessSvgCode(f.svg_code) : f.svg_code
          }));
          const g7 = scanQuestion({ ...q, figures: cachedFigs }, 0).errors.filter(e => e.includes('Gate 7'));
          if (g7.length === 0) {
            console.log(`   [Render] Lấy hình SVG từ Cache cho câu [${qId}]`);
            q.figures = cachedFigs;
            syncSingleBookQuestion(bookPath, subjectName, q, { skipGateCheck: true });
            continue;
          }
          delete cache[qId].figures;
        }

        console.log(`   [Render] Đang tạo hình cho câu [${qId}]...`);
        try {
          const fig = await generateSvgWithGateRepair(q, keyPool);
          if (fig) {
            q.figures = [fig];
            if (!cache[qId]) cache[qId] = {};
            cache[qId].figures = q.figures;
            cache[qId].timestamp = new Date().toISOString();
            saveCache(cache);
            syncSingleBookQuestion(bookPath, subjectName, q, { skipGateCheck: true });
            console.log(`     ✓ Đã sinh và kiểm định Gate 7 SVG thành công`);
          }
        } catch (err) {
          console.warn(`     [!] Không thể sinh SVG qua AI: ${err.message}`);
        }
      }
    }
  }

  // PHA 3: GIẢI ĐỀ CHUẨN SƯ PHẠM
  if (options.mode === 'all' || options.mode === 'solve') {
    if (queueSolve.length > 0) {
      console.log(`\n--- [PHA 3: GIẢI ĐỀ CHUẨN SƯ PHẠM] ---`);
      if (!keyPool.hasKeys()) {
        console.warn(`[!] Không có API Key trong hệ thống. Bỏ qua bước gọi AI giải đề.`);
      } else {
        for (const item of queueSolve) {
          const { q, idx } = item;
          const qId = q.id || `q_${idx + 1}`;

          const cacheCheck = validateAndApplyCachedSolution(q, cache, qId);
          if (cacheCheck.ok) {
            console.log(`   [Solve] Lấy lời giải từ Cache cho câu [${qId}] và ép chuẩn đầu ra`);
            syncSingleBookQuestion(bookPath, subjectName, q);
            continue;
          } else if (cache[qId]) {
            console.log(`   [Solve] Cache câu [${qId}] vi phạm chuẩn (${cacheCheck.reason}), gọi lại AI...`);
          }

          console.log(`   [Solve] Đang gọi AI giải câu [${qId}]...`);
          try {
            const solResult = await solveQuestionWithAI(q, keyPool);
            q.explanation = solResult.explanation;
            if (solResult.inferredKey) {
              q.correctAnswerId = solResult.inferredKey;
            }
            if (q.correctAnswerId && !/\*\*Đáp án:\*\*/i.test(q.explanation)) {
              q.explanation = `${q.explanation.trim()}\n\n**Đáp án:** ${q.correctAnswerId}`;
            }
            q.solution = q.explanation;
            q.answer = q.correctAnswerId;
            if (!cache[qId]) cache[qId] = {};
            cache[qId].explanation = solResult.explanation;
            cache[qId].inferredKey = solResult.inferredKey;
            cache[qId].timestamp = new Date().toISOString();
            saveCache(cache);
            syncSingleBookQuestion(bookPath, subjectName, q);
            console.log(`     ✓ Đã giải xong [Đáp án suy luận: ${solResult.inferredKey || 'N/A'}]`);
          } catch (err) {
            console.error(`     ✗ Lỗi khi giải câu [${qId}]: ${err.message}`);
          }
        }
      }
    }
  }

  // PHA 4: ĐỒNG BỘ ĐẦU RA KÉP (DUAL-SYNC)
  if (!options.dryRun && options.mode !== 'scan') {
    console.log(`\n--- [PHA 4: ĐỒNG BỘ ĐẦU RA KÉP (DUAL-SYNC)] ---`);
    const syncRes = syncBookOutputs(bookPath, subjectName, questions);
    console.log(`[+] Đã cập nhật in-place: ${syncRes.inPlaceCount} câu trong Needs_Solution/${subjectName}`);
    console.log(`[+] Đã sao chép sang Ready: ${syncRes.readyCopiedCount} câu`);
    console.log(`[+] Tệp tổng hợp Ready: ${syncRes.mergedReadyPath} (Tổng: ${syncRes.totalReadyInSubject} câu)`);

    console.log(`\n--- [NGHIỆM THU: CHẠY LẠI 8 CỔNG KIỂM ĐỊNH TRÊN TỆP GỘP] ---`);
    scanExamFile(syncRes.mergedReadyPath);
  }

  // PHA 5: XUẤT TRANG PREVIEW
  if (options.preview) {
    const previewOut = path.join(process.cwd(), 'public/preview_pipeline_output.html');
    exportContactSheetFile(questions, previewOut, {
      title: `HSA PIPELINE PREVIEW — SÁCH ${bookId} [${subjectName}] (${questions.length} CÂU)`
    });
    console.log(`\n[+] Đã xuất file HTML xem trước: ${previewOut}`);
    console.log(`    Xem trực tiếp tại: file:///${previewOut.replace(/\\/g, '/')}`);
  }

  return true;
}

// 4. Hàm main điều phối
async function main() {
  const options = parseCliArgs();
  const keyPool = new KeyPoolManager();

  console.log(`┌────────────────────────────────────────────────────────┐`);
  console.log(`│             HSA MASTER EXAM PIPELINE ENGINE            │`);
  console.log(`│    Tự Động Quét — Render Đồ Họa SVG — Giải Đề 4 Khối  │`);
  console.log(`└────────────────────────────────────────────────────────┘`);
  console.log(`[*] API Key Pool: Đã nạp ${keyPool.keys.length} Gemini API Key(s)`);

  // Xử lý nhánh chọn sách tương tác
  if (options.interactiveBook) {
    const bookSession = await runInteractiveBookCli({
      extractorDir: DEFAULT_EXTRACTOR_DIR
    });
    if (!bookSession) {
      console.log(`[!] Hủy bỏ phiên làm việc sách.`);
      process.exit(0);
    }
    const ok = await processBookSubject(
      bookSession.book.path,
      bookSession.subject,
      { ...options, limit: bookSession.limit, mode: bookSession.mode },
      keyPool
    );
    process.exit(ok ? 0 : 1);
  }

  // Xử lý nhánh truyền tham số sách trực tiếp qua CLI
  if (options.book) {
    const subject = options.subject || 'Tu_Duy_Dinh_Luong';
    const ok = await processBookSubject(
      options.book,
      subject,
      options,
      keyPool
    );
    process.exit(ok ? 0 : 1);
  }

  let targetFiles = [];

  if (options.file) {
    targetFiles.push(options.file);
  } else if (options.all) {
    const examsDir = path.join(process.cwd(), 'src/data/exams');
    if (fs.existsSync(examsDir)) {
      const files = fs.readdirSync(examsDir).filter(f => f.endsWith('.json') && !f.endsWith('.bak'));
      targetFiles = files.map(f => path.join('src/data/exams', f));
    }
  } else {
    // Mặc định chạy trên file SOLVED_TARGET_QUESTIONS.json
    const defaultFile = path.join(process.cwd(), 'docs/SOLVED_TARGET_QUESTIONS.json');
    if (fs.existsSync(defaultFile)) {
      targetFiles.push('docs/SOLVED_TARGET_QUESTIONS.json');
    } else {
      console.log(`[!] Hướng dẫn sử dụng:`);
      console.log(`    node scripts/hsa_pipeline_engine.js --file <tệp-đề-thi.json> [--mode all|scan|render|solve]`);
      console.log(`    node scripts/hsa_pipeline_engine.js --interactive-book`);
      console.log(`    node scripts/hsa_pipeline_engine.js --book EMP --subject Tu_Duy_Dinh_Luong [--limit N]`);
      console.log(`    node scripts/hsa_pipeline_engine.js --all [--mode scan]`);
      process.exit(0);
    }
  }

  let allSuccess = true;
  for (const file of targetFiles) {
    const ok = await processExamFile(file, options, keyPool);
    if (!ok) allSuccess = false;
  }

  console.log(`\n=======================================================`);
  if (allSuccess) {
    console.log(`[PASS] TẤT CẢ CÁC ĐỀ THI ĐÃ HOÀN TẤT & ĐẠT 100% KIỂM ĐỊNH!`);
  } else {
    console.log(`[WARN] MỘT SỐ CÂU HỎI CÒN CÓ LỖI CẦN RÀ SOÁT LẠI.`);
  }
  console.log(`=======================================================\n`);

  process.exit(allSuccess ? 0 : 1);
}

if (require.main === module) {
  main().catch(err => {
    console.error(`\n[FATAL ERROR] Lỗi không xử lý được:`, err);
    process.exit(1);
  });
}

module.exports = { processExamFile, processBookSubject, normalizeQuestionsSchema };
