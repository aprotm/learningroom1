# KẾ HOẠCH TRIỂN KHAI: REMOTE PIPELINE GITHUB ACTIONS (`docs/PLAN-remote-pipeline.md`)

> Căn cứ đặc tả: [SPEC-remote-pipeline.md](file:///E:/hsa-practice-platform/docs/SPEC-remote-pipeline.md)

## Kiến trúc & Thứ tự triển khai
1. **Lớp tương thích đa nền tảng (`book_pipeline_manager.js` & `book-pipeline-manager.test.js`):**
   - Cho phép `DEFAULT_EXTRACTOR_DIR` đọc `process.env.HSA_EXTRACTOR_DIR` hoặc thư mục `<repo>/books_data` trước khi rơi về đường dẫn Windows local.
   - Cho phép `tests/book-pipeline-manager.test.js` tạo fixture sách tạm khi chạy trên Linux CI (nơi không có ổ `E:`), đảm bảo test chạy thật và pass 100% trên cả Windows và Ubuntu.
2. **GitHub Actions Workflow (`.github/workflows/hsa-pipeline.yml`):**
   - Khai báo `workflow_dispatch` với 8 tham số đầu vào an toàn (`dry_run: true`, `mode: scan` mặc định).
   - Thiết lập `concurrency` tuần tự, `permissions: contents: write`, Node 22 + `npm ci`, và `actions/cache@v4` cho `scripts/.pipeline_cache.json`.
   - Chạy kiểm chứng nhanh (`tsc --noEmit` + 5 bộ test pipeline), thực thi `hsa_pipeline_engine.js` hoặc `hsa_qa_tester_engine.js --summary`, upload Artifacts (`public/preview_pipeline_output.html`, `public/previews/`, `logs/qa_report_latest.json`), đồng bộ Turso tùy chọn, và commit/push thẳng các thay đổi dữ liệu lên nhánh chạy.
3. **Đồng bộ & Nghiệm thu:**
   - Đồng bộ `book_pipeline_manager.js` sang `E:\testcapture`.
   - Chạy `tsc --noEmit`, 5 bộ test pipeline, kiểm tra YAML workflow, và mô phỏng kịch bản thiếu ổ `E:` bằng `HSA_EXTRACTOR_DIR` tạm.

## Danh sách tác vụ (`Tasks`)
- [x] **Task 1:** Cập nhật `docs/SPEC-remote-pipeline.md` theo 3 quyết định đã được user phê duyệt.
- [x] **Task 2:** Bổ sung `HSA_EXTRACTOR_DIR` / `books_data` fallback trong `scripts/engine/book_pipeline_manager.js` và Linux fixture fallback trong `tests/book-pipeline-manager.test.js`.
  - *Verify:* `node tests/book-pipeline-manager.test.js` pass cả với đường dẫn thật và với mock fallback.
- [x] **Task 3:** Tạo `.github/workflows/hsa-pipeline.yml` đầy đủ `workflow_dispatch`, cache, artifacts, optional Turso sync, và auto commit/push về `main`.
  - *Verify:* Kiểm tra cú pháp YAML + logic điều kiện từng nhánh `target_type`.
- [x] **Task 4:** Đồng bộ sang `E:\testcapture`, chạy full verification (`tsc --noEmit`, 5 test suites, parity SHA-256) và push lên `anti main` để dùng ngay trên GitHub.
