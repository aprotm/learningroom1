'use strict';
const fs = require('fs');
const path = require('path');
const { KeyPoolManager } = require('./engine/key_pool_manager');
const { solveQuestionWithAI, validatePedagogicalSolution } = require('./engine/pedagogical_solver_engine');
const { exportContactSheetFile } = require('./engine/contact_sheet_generator');

const file = path.resolve(__dirname, '../docs/SOLVED_TARGET_QUESTIONS.json');
const qs = JSON.parse(fs.readFileSync(file, 'utf8'));
const pool = new KeyPoolManager();

console.log(`[*] Đã nạp ${pool.keys.length} API keys.`);

async function main() {
  let updated = 0;
  const targetIndices = [];

  qs.forEach((q, idx) => {
    const val = validatePedagogicalSolution(q.explanation, q);
    const blocks = (q.explanation.match(/\$\$/g) || []).length / 2;
    if (blocks > 5 || q.explanation.length > 1800 || (val.warnings && val.warnings.length > 0)) {
      targetIndices.push({ idx, q, oldBlocks: blocks, oldLen: q.explanation.length });
    }
  });

  console.log(`[*] Tìm thấy ${targetIndices.length} câu cần tinh gọn.`);

  for (let i = 0; i < targetIndices.length; i++) {
    const { idx, q, oldBlocks, oldLen } = targetIndices[i];
    console.log(`\n[${i + 1}/${targetIndices.length}] Đang giải lại câu [${q.id}] (Cũ: ${oldBlocks} khối $$, ${oldLen} ký tự)...`);
    try {
      const res = await solveQuestionWithAI(q, pool);
      const newBlocks = (res.explanation.match(/\$\$/g) || []).length / 2;
      const newLen = res.explanation.length;
      console.log(`   -> Mới: ${newBlocks} khối $$, ${newLen} ký tự | Key: ${res.inferredKey || 'N/A'}`);

      const check = validatePedagogicalSolution(res.explanation, q);
      if (check.valid) {
        q.explanation = res.explanation;
        if (res.inferredKey && !q.correctAnswerId) {
          q.correctAnswerId = res.inferredKey;
        }
        updated++;
        console.log(`   ✓ Cập nhật thành công! (Giảm ${oldBlocks - newBlocks} khối $$)`);
      } else {
        console.log(`   ✗ Lời giải mới không hợp lệ:`, check.violations);
      }
    } catch (err) {
      console.error(`   ✗ Lỗi khi gọi API:`, err.message);
    }

    // Nghỉ 1.5s giữa các câu để chống nghẽn RPM
    await new Promise(r => setTimeout(r, 1500));

    // Lưu tiến độ sau mỗi 3 câu
    if ((i + 1) % 3 === 0 || i === targetIndices.length - 1) {
      fs.writeFileSync(file, JSON.stringify(qs, null, 2), 'utf8');
      console.log(`[+] Đã lưu tiến độ (${updated} câu đã cập nhật).`);
    }
  }

  // Tái xuất file preview
  const previewOut = path.resolve(__dirname, '../public/preview_pipeline_output.html');
  exportContactSheetFile(qs, previewOut, {
    title: 'HSA PIPELINE PREVIEW — BẢNG ĐỐI SOÁT TOÀN DIỆN'
  });
  console.log(`\n[+] Đã xuất lại file xem trước: ${previewOut}`);
}

main().catch(err => {
  console.error('Lỗi thực thi:', err);
  process.exit(1);
});
