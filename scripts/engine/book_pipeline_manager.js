/**
 * book_pipeline_manager.js — Quản lý quét, phân loại, thu thập và đồng bộ sách từ QII_PDF_EXTRACTOR
 * Phục vụ tính năng: Quét file sách, chọn folder sách, chọn môn và đồng bộ đầu ra chuẩn hóa
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');
const { scanQuestion } = require('../scanner_exam_linter');

const DEFAULT_EXTRACTOR_DIR = 'E:/testcapture/QII_PDF_EXTRACTOR/Output';

/**
 * 1. Tự động phát hiện các sách và môn học có sẵn trong QII_PDF_EXTRACTOR
 */
function discoverBooks(extractorDir = DEFAULT_EXTRACTOR_DIR) {
  const books = [];
  if (!fs.existsSync(extractorDir)) return books;

  // Đọc registry nếu có
  const regPath = path.join(extractorDir, 'books_registry.json');
  const regMap = {};
  if (fs.existsSync(regPath)) {
    try {
      const reg = JSON.parse(fs.readFileSync(regPath, 'utf8'));
      if (reg.books) {
        Object.values(reg.books).forEach(b => {
          if (b.book_id) regMap[b.book_id] = b;
        });
      }
    } catch {
      // bỏ qua lỗi parse registry
    }
  }

  // Quét các thư mục con trong Output
  const entries = fs.readdirSync(extractorDir, { withFileTypes: true });
  for (const ent of entries) {
    if (!ent.isDirectory() || ent.name.startsWith('.')) continue;

    const bookId = ent.name;
    const bookPath = path.join(extractorDir, bookId);
    const questionsDir = path.join(bookPath, 'Questions');
    const needsSolDir = path.join(questionsDir, 'Needs_Solution');

    if (!fs.existsSync(needsSolDir)) continue;

    // Tìm các môn học bên trong Needs_Solution
    const subEntries = fs.readdirSync(needsSolDir, { withFileTypes: true });
    const subjects = [];

    for (const sub of subEntries) {
      if (!sub.isDirectory() || sub.name === 'Images') continue;
      const subPath = path.join(needsSolDir, sub.name);
      const jsonFiles = fs.readdirSync(subPath).filter(f => f.endsWith('.json') && !f.endsWith('.bak'));
      let unsolvedCount = 0;

      // Đếm sơ bộ số câu chưa có lời giải
      for (const fn of jsonFiles) {
        try {
          const raw = fs.readFileSync(path.join(subPath, fn), 'utf8');
          if (!raw.includes('"solution": "') || raw.includes('"solution": ""')) {
            unsolvedCount++;
          }
        } catch {}
      }

      subjects.push({
        name: sub.name,
        path: subPath,
        totalCount: jsonFiles.length,
        unsolvedCount
      });
    }

    if (subjects.length > 0) {
      const meta = regMap[bookId] || {};
      books.push({
        id: bookId,
        title: meta.source_file || `Bộ câu hỏi trích xuất từ sách ${bookId}`,
        path: bookPath,
        subjects
      });
    }
  }

  return books;
}

/**
 * Định dạng danh sách sách thành chuỗi thân thiện cho console
 */
function formatBookSummary(books) {
  if (!books || books.length === 0) return 'Không tìm thấy thư mục sách nào.';
  const lines = [];
  books.forEach((b, idx) => {
    lines.push(`[${idx + 1}] ${b.id.padEnd(6)} : ${b.title}`);
    b.subjects.forEach(s => {
      lines.push(`    - Môn ${s.name}: ${s.totalCount} câu (Chưa giải: ${s.unsolvedCount} câu)`);
    });
  });
  return lines.join('\n');
}

/**
 * 2. Thu thập danh sách câu hỏi cần xử lý từ Needs_Solution/<subject>
 */
function collectBookQuestions(bookPath, subjectName, options = {}) {
  const { limit = 0, filterUnsolvedOnly = true } = options;
  const subjectDir = path.join(bookPath, 'Questions', 'Needs_Solution', subjectName);
  if (!fs.existsSync(subjectDir)) {
    throw new Error(`Không tìm thấy thư mục môn học: ${subjectDir}`);
  }

  const files = fs.readdirSync(subjectDir).filter(f => f.endsWith('.json') && !f.endsWith('.bak'));
  const collected = [];
  let totalFound = files.length;
  let unsolvedFound = 0;

  for (const fn of files) {
    const fPath = path.join(subjectDir, fn);
    try {
      const q = JSON.parse(fs.readFileSync(fPath, 'utf8'));
      const isSolved = Boolean(q.solution && q.solution.trim().length > 30);
      const isGateFailed = Boolean(q._pipeline_meta && q._pipeline_meta.gatePassed === false);
      if (!isSolved || isGateFailed) {
        unsolvedFound++;
      }

      if (filterUnsolvedOnly && isSolved && !isGateFailed) {
        continue;
      }

      // Đính kèm đường dẫn tệp gốc để sau này đồng bộ in-place
      q._filePath = fPath;
      collected.push(q);

      if (limit > 0 && collected.length >= limit) {
        break;
      }
    } catch {
      // bỏ qua file lỗi format
    }
  }

  return {
    questions: collected,
    summary: {
      totalFound,
      unsolvedFound,
      selectedCount: collected.length
    }
  };
}

/**
 * Helper dùng chung: Chuẩn hóa, kiểm định 8 Gate, gắn thẻ _pipeline_meta và đồng bộ vào Needs_Solution / Ready
 */
function _syncQuestionRecord(bookPath, subjectName, q, readySubjectDir, options = {}) {
  const { skipGateCheck = false } = options;
  const questionsDir = path.join(bookPath, 'Questions');
  const fPath = q._filePath || path.join(questionsDir, 'Needs_Solution', subjectName, `${q.id}.json`);
  const cleanQ = { ...q };
  delete cleanQ._filePath;

  try {
    let origObj = {};
    if (fs.existsSync(fPath)) {
      origObj = JSON.parse(fs.readFileSync(fPath, 'utf8'));
    }
    const updated = {
      ...origObj,
      ...cleanQ,
      text: cleanQ.text || cleanQ.question || origObj.text || origObj.question || '',
      solution: cleanQ.solution || cleanQ.explanation || origObj.solution || '',
      explanation: cleanQ.explanation || cleanQ.solution || origObj.explanation || '',
      answer: cleanQ.answer || cleanQ.correctAnswerId || origObj.answer || '',
      correctAnswerId: cleanQ.correctAnswerId || cleanQ.answer || origObj.correctAnswerId || ''
    };
    if (cleanQ.figures && cleanQ.figures.length > 0) {
      updated.figures = cleanQ.figures;
    }
    // Lọc bỏ bbox thô nếu đã có SVG chuẩn, tránh sót lại làm vỡ Gate 7
    if (Array.isArray(updated.figures)) {
      const validSvgs = updated.figures.filter(f => f && typeof f === 'object' && !Array.isArray(f) && f.svg_code);
      if (validSvgs.length > 0) {
        updated.figures = validSvgs;
      }
    }

    // Nếu mới xong Pha 2 (chưa giải Pha 3), chỉ checkpoint SVG xuống Needs_Solution
    if (skipGateCheck) {
      fs.writeFileSync(fPath, JSON.stringify(updated, null, 2), 'utf8');
      return { ok: true, gatePassed: false, errors: [] };
    }

    // Kiểm định 8 Gate trước khi cho phép vào Ready
    const lintCandidate = {
      ...updated,
      figures: Array.isArray(updated.figures)
        ? updated.figures.filter(f => f && typeof f === 'object' && !Array.isArray(f))
        : []
    };
    const scanRes = scanQuestion(lintCandidate, 0);
    const hasSolution = Boolean(updated.solution && updated.solution.trim().length > 30);
    const gatePassed = scanRes.errors.length === 0 && hasSolution;

    updated._pipeline_meta = {
      processedByTool: true,
      pipelineVersion: '2.0',
      gatePassed,
      gateErrors: scanRes.errors,
      processedAt: new Date().toISOString()
    };

    // 1. Luôn ghi cập nhật in-place vào Needs_Solution (giữ thẻ _pipeline_meta để đánh dấu vá lỗi)
    fs.writeFileSync(fPath, JSON.stringify(updated, null, 2), 'utf8');

    // 2. CHỈ cho phép sao chép sang Ready/<MÔN> nếu PASS 100% 8 Gate và đủ lời giải
    const readyFilePath = path.join(readySubjectDir, `${q.id}.json`);
    if (gatePassed) {
      fs.writeFileSync(readyFilePath, JSON.stringify(updated, null, 2), 'utf8');
    } else {
      if (fs.existsSync(readyFilePath)) {
        fs.unlinkSync(readyFilePath);
      }
      if (scanRes.errors.length > 0) {
        console.warn(`[!] Câu [${q.id}] đã thử vá nhưng vẫn vi phạm Gate (${scanRes.errors[0]}), giữ tại Needs_Solution.`);
      }
    }

    return { ok: true, gatePassed, errors: scanRes.errors };
  } catch (err) {
    console.warn(`[!] Không thể đồng bộ câu [${q.id}]: ${err.message}`);
    return { ok: false, gatePassed: false, errors: [err.message] };
  }
}

/**
 * 3. Đồng bộ kép (Dual-Sync): In-place vào Needs_Solution, copy sang Ready/<MÔN>, và xuất file gộp
 */
function syncBookOutputs(bookPath, subjectName, processedQuestions, options = {}) {
  const questionsDir = path.join(bookPath, 'Questions');
  const readySubjectDir = path.join(questionsDir, 'Ready', subjectName);

  if (!fs.existsSync(readySubjectDir)) {
    fs.mkdirSync(readySubjectDir, { recursive: true });
  }

  let inPlaceCount = 0;
  let readyCopiedCount = 0;
  let gateBlockedCount = 0;

  for (const q of processedQuestions) {
    const res = _syncQuestionRecord(bookPath, subjectName, q, readySubjectDir);
    if (res.ok) inPlaceCount++;
    if (res.gatePassed) {
      readyCopiedCount++;
    } else if (res.ok) {
      gateBlockedCount++;
    }
  }

  // 3. Xuất file gộp toàn bộ câu Ready của môn học (chỉ gom các câu sạch 8 Gate)
  const bookId = path.basename(bookPath);
  const allReadyFiles = fs.readdirSync(readySubjectDir).filter(f => f.endsWith('.json') && !f.endsWith('_READY_ALL.json'));
  const allReadyQuestions = [];
  for (const rfn of allReadyFiles) {
    try {
      const rq = JSON.parse(fs.readFileSync(path.join(readySubjectDir, rfn), 'utf8'));
      if (Array.isArray(rq.figures)) {
        rq.figures = rq.figures.filter(f => f && typeof f === 'object' && !Array.isArray(f) && f.svg_code);
      }
      allReadyQuestions.push(rq);
    } catch {}
  }

  const mergedReadyPath = path.join(readySubjectDir, `${bookId}_${subjectName}_READY_ALL.json`);
  fs.writeFileSync(mergedReadyPath, JSON.stringify(allReadyQuestions, null, 2), 'utf8');

  return {
    inPlaceCount,
    readyCopiedCount,
    gateBlockedCount,
    totalReadyInSubject: allReadyQuestions.length,
    mergedReadyPath
  };
}

/**
 * 4. Giao diện CLI tương tác dòng lệnh (Interactive Flow)
 */
function askQuestion(rl, query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function runInteractiveBookCli(options = {}) {
  const extractorDir = options.extractorDir || DEFAULT_EXTRACTOR_DIR;
  const books = discoverBooks(extractorDir);

  if (books.length === 0) {
    console.log(`\n[!] Không tìm thấy thư mục sách nào trong: ${extractorDir}`);
    return null;
  }

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  console.log(`\n=======================================================`);
  console.log(`--- [BƯỚC 1: CHỌN SÁCH CẦN XỬ LÝ] ---`);
  books.forEach((b, idx) => {
    console.log(`  [${idx + 1}] ${b.id.padEnd(6)} : ${b.title}`);
  });
  console.log(`  [${books.length + 1}] Nhập đường dẫn thư mục sách tùy chọn...`);

  const bookChoiceRaw = (await askQuestion(rl, `Chọn sách [1-${books.length + 1}] (Mặc định 1): `)).trim();
  const bookChoice = parseInt(bookChoiceRaw || '1', 10);

  let selectedBook = null;
  if (bookChoice >= 1 && bookChoice <= books.length) {
    selectedBook = books[bookChoice - 1];
  } else if (bookChoice === books.length + 1) {
    const customPath = (await askQuestion(rl, 'Nhập đường dẫn thư mục sách: ')).trim();
    if (fs.existsSync(customPath)) {
      selectedBook = {
        id: path.basename(customPath),
        title: customPath,
        path: customPath,
        subjects: []
      };
      // Quét nhanh thư mục Needs_Solution nếu có
      const ns = path.join(customPath, 'Questions', 'Needs_Solution');
      if (fs.existsSync(ns)) {
        selectedBook.subjects = fs.readdirSync(ns, { withFileTypes: true })
          .filter(e => e.isDirectory() && e.name !== 'Images')
          .map(e => ({ name: e.name, totalCount: fs.readdirSync(path.join(ns, e.name)).filter(f => f.endsWith('.json')).length }));
      }
    } else {
      console.log(`[!] Đường dẫn không tồn tại.`);
      rl.close();
      return null;
    }
  } else {
    selectedBook = books[0];
  }

  console.log(`\n--- [BƯỚC 2: CHỌN MÔN HỌC TRONG SÁCH: ${selectedBook.id}] ---`);
  if (!selectedBook.subjects || selectedBook.subjects.length === 0) {
    console.log(`[!] Sách này không có thư mục môn học nào trong Questions/Needs_Solution.`);
    rl.close();
    return null;
  }

  selectedBook.subjects.forEach((s, idx) => {
    console.log(`  [${idx + 1}] ${s.name} (Tổng: ${s.totalCount} câu | Chưa giải: ${s.unsolvedCount || '?'} câu)`);
  });

  const subChoiceRaw = (await askQuestion(rl, `Chọn môn [1-${selectedBook.subjects.length}] (Mặc định 1): `)).trim();
  const subChoice = parseInt(subChoiceRaw || '1', 10);
  const selectedSubject = selectedBook.subjects[subChoice - 1] || selectedBook.subjects[0];

  console.log(`\n--- [BƯỚC 3: CHỌN CHẾ ĐỘ XỬ LÝ] ---`);
  console.log(`  [A] Xử lý toàn bộ câu chưa có giải trong Needs_Solution`);
  console.log(`  [B] Xử lý theo số lượng giới hạn (Batch slice: ví dụ 10, 20, 50 câu)`);
  console.log(`  [C] Chỉ quét kiểm định định dạng (Scan Only - Không tốn API Key)`);

  const modeChoiceRaw = (await askQuestion(rl, `Chọn chế độ [A/B/C] (Mặc định B): `)).trim().toUpperCase();
  const modeChoice = ['A', 'B', 'C'].includes(modeChoiceRaw) ? modeChoiceRaw : 'B';

  let limit = 0;
  let pipelineMode = 'all';

  if (modeChoice === 'B') {
    const limitRaw = (await askQuestion(rl, `Nhập số lượng câu cần xử lý (ví dụ: 10): `)).trim();
    limit = parseInt(limitRaw || '10', 10);
    pipelineMode = 'all';
  } else if (modeChoice === 'A') {
    limit = 0; // toàn bộ
    pipelineMode = 'all';
  } else if (modeChoice === 'C') {
    pipelineMode = 'scan';
    const limitRaw = (await askQuestion(rl, `Nhập số lượng câu cần quét (0 là quét toàn bộ): `)).trim();
    limit = parseInt(limitRaw || '0', 10);
  }

  rl.close();

  return {
    book: selectedBook,
    subject: selectedSubject.name,
    limit,
    mode: pipelineMode
  };
}

/**
 * Đồng bộ ngay lập tức 1 câu hỏi khi hoàn thành (Incremental Checkpointing + Gate Check)
 * Giúp bảo toàn dữ liệu ngay cả khi tiến trình bị dừng đột ngột và chỉ đẩy vào Ready nếu PASS 8 Gate.
 */
function syncSingleBookQuestion(bookPath, subjectName, q, options = {}) {
  if (!bookPath || !subjectName || !q || !q.id) return false;
  const readySubjectDir = path.join(bookPath, 'Questions', 'Ready', subjectName);
  if (!fs.existsSync(readySubjectDir)) {
    fs.mkdirSync(readySubjectDir, { recursive: true });
  }
  const res = _syncQuestionRecord(bookPath, subjectName, q, readySubjectDir, options);
  return res.ok;
}

module.exports = {
  DEFAULT_EXTRACTOR_DIR,
  discoverBooks,
  formatBookSummary,
  collectBookQuestions,
  syncBookOutputs,
  syncSingleBookQuestion,
  runInteractiveBookCli
};
