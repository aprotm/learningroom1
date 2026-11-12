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
const { solveQuestionWithAI, postProcessExplanation, extractAnswerKey, validatePedagogicalSolution } = require('./engine/pedagogical_solver_engine');
const { exportContactSheetFile } = require('./engine/contact_sheet_generator');

// 1. Phân tích tham số dòng lệnh
function parseCliArgs() {
  const args = process.argv.slice(2);
  const options = {
    file: null,
    all: false,
    mode: 'all', // all | scan | render | solve
    dryRun: false,
    preview: true,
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

  // PHA 0: CHUẨN HÓA SCHEMA ĐẦU VÀO (Hỗ trợ cả schema QII_PDF_EXTRACTOR / EMP và schema HSA chuẩn)
  questions.forEach((q) => {
    // 1. Đồng bộ trường đề bài (question -> text) và chuẩn hóa ký hiệu vectơ/góc
    if (!q.text && q.question) {
      q.text = q.question;
    }
    if (q.text) {
      q.text = String(q.text)
        .replace(/\\n/g, '\n')
        .replace(/\\(?:vec|overline)\{([A-Za-z][A-Za-z0-9']*)\}/g, '\\overrightarrow{$1}')
        .replace(/\\hat\{([A-Za-z]{2,})\}/g, '\\widehat{$1}');
      q.question = q.text;
    }
    // 2. Đồng bộ kiểu câu hỏi ('trắc nghiệm' -> 'mcq', 'điền khuyết' -> 'short_answer')
    const rawType = String(q.type || '').toLowerCase();
    if (rawType.includes('trắc nghiệm') || rawType === 'multiple-choice') {
      q.type = 'mcq';
    } else if (rawType.includes('điền') || rawType === 'fill-in' || (!q.options || q.options.length === 0)) {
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
      q.explanation = postProcessExplanation(q.explanation);
      const inferred = extractAnswerKey(q.explanation, q.type);
      if (inferred && !q.correctAnswerId) {
        q.correctAnswerId = inferred;
      }
      if (q.correctAnswerId && !/\*\*Đáp án:\*\*/i.test(q.explanation)) {
        q.explanation = `${q.explanation.trim()}\n\n**Đáp án:** ${q.correctAnswerId}`;
      }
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

    // Kiểm tra câu cần render hình (nhắc tới hình vẽ nhưng figures rỗng hoặc lỗi)
    const hasFigRef = /(?:hình vẽ|đồ thị|bảng biến thiên|hình dưới|bên dưới)/i.test(q.text || '');
    const hasValidFigure = (q.figures && q.figures.length > 0 && q.figures[0].svg_code) || q.imageUrl;
    if (hasFigRef && !hasValidFigure) {
      queueRender.push({ q, idx });
    }

    // Kiểm tra câu cần giải đề (chưa có explanation hoặc giải dưới 50 ký tự)
    if (!q.explanation || q.explanation.trim().length < 50) {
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
        console.log(`   [Render] Đang tạo hình cho câu [${qId}]...`);

        // Tự động nhận diện loại hình
        if (/bảng biến thiên/i.test(q.text)) {
          const svgCode = generateVariationTableSvg();
          q.figures = [
            {
              key: 'FIG_1',
              type: 'svg',
              caption: 'Bảng biến thiên',
              svg_code: svgCode
            }
          ];
          modifiedCount++;
          console.log(`     ✓ Đã tạo Bảng biến thiên SVG chuẩn mực`);
        } else {
          // Nếu có AI và có key, gọi AI tạo đặc tả SVG
          if (keyPool.hasKeys()) {
            try {
              const svgPrompt = `Tạo mã SVG đơn sắc chuẩn HSA cho bài toán sau:\n${q.text}\nChỉ trả về mã <svg>...</svg>`;
              const svgCode = await keyPool.callGeminiWithRetry({ prompt: svgPrompt });
              if (svgCode && svgCode.includes('<svg')) {
                const rawSvgMatch = svgCode.match(/<svg[\s\S]*?<\/svg>/i);
                const cleanSvg = postProcessSvgCode(rawSvgMatch ? rawSvgMatch[0] : svgCode);
                q.figures = [
                  {
                    key: 'FIG_1',
                    type: 'svg',
                    caption: 'Hình vẽ minh họa',
                    svg_code: cleanSvg
                  }
                ];
                modifiedCount++;
                console.log(`     ✓ AI đã sinh và chuẩn hóa SVG thành công`);
              }
            } catch (err) {
              console.warn(`     [!] Không thể sinh SVG qua AI: ${err.message}`);
            }
          }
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
          
          // Kiểm tra cache (chỉ dùng nếu cache có lời giải hợp lệ, không bị cắt cụt)
          if (cache[qId] && cache[qId].explanation) {
            const candidateExp = postProcessExplanation(cache[qId].explanation);
            const cachedKey = cache[qId].inferredKey || extractAnswerKey(candidateExp, q.type);
            const checkVal = validatePedagogicalSolution(candidateExp, q);
            if (cachedKey && checkVal.valid) {
              console.log(`   [Solve] Lấy lời giải từ Cache cho câu [${qId}] và ép chuẩn đầu ra`);
              q.explanation = candidateExp;
              if (cachedKey) {
                q.correctAnswerId = cachedKey;
              }
              if (q.correctAnswerId && !/\*\*Đáp án:\*\*/i.test(q.explanation)) {
                q.explanation = `${q.explanation.trim()}\n\n**Đáp án:** ${q.correctAnswerId}`;
              }
              q.solution = q.explanation;
              q.answer = q.correctAnswerId;
              modifiedCount++;
              continue;
            } else {
              console.log(`   [Solve] Cache câu [${qId}] bị khuyết/cắt cụt (${checkVal.violations.join('; ')}), gọi lại AI...`);
              delete cache[qId];
            }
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

// 4. Hàm main điều phối
async function main() {
  const options = parseCliArgs();
  const keyPool = new KeyPoolManager();

  console.log(`┌────────────────────────────────────────────────────────┐`);
  console.log(`│             HSA MASTER EXAM PIPELINE ENGINE            │`);
  console.log(`│    Tự Động Quét — Render Đồ Họa SVG — Giải Đề 4 Khối  │`);
  console.log(`└────────────────────────────────────────────────────────┘`);
  console.log(`[*] API Key Pool: Đã nạp ${keyPool.keys.length} Gemini API Key(s)`);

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

module.exports = { processExamFile };
