# ĐẶC TẢ KỸ THUẬT: VẬN HÀNH PIPELINE TỪ XA TRÊN GITHUB ACTIONS (CÁCH 1)

> **Mã đặc tả:** `SPEC-remote-pipeline`  
> **Trạng thái:** Đã phê duyệt (Approved — Sẵn sàng triển khai)  
> **Phương pháp luận:** Spec-Driven Development (SDD) & Karpathy Guidelines  
> **Remote mục tiêu:** `anti` (`https://github.com/aprotm/learningroom1.git`, nhánh `main`)

---

## 1. MỤC TIÊU & QUYẾT ĐỊNH KIẾN TRÚC (OBJECTIVE & DECISIONS)

Cho phép người dùng kích hoạt pipeline HSA (`scan`, `render`, `solve`, `all`, `qa`) từ xa qua GitHub Actions (`workflow_dispatch`) trên runner `ubuntu-latest` khi máy local tắt.

### Các quyết định đã chốt cùng người dùng
1. **Nguồn dữ liệu trên Cloud:** Chạy các tệp đã theo dõi trong repo (`src/data/exams/*.json`, `docs/*.json`) và hỗ trợ thư mục `books_data/` trong repo nếu người dùng đẩy sách lên sau (qua biến `HSA_EXTRACTOR_DIR`, không bắt buộc đưa 785 file từ `E:\testcapture` lên Git ngay).
2. **Nơi nhận kết quả:** Tự động `git commit` và `git push` thẳng lên nhánh `main` (với `git pull --rebase` trước khi push) khi có thay đổi từ chế độ ghi (`render`, `solve`, `all` với `dry_run=false`), đồng thời **luôn upload GitHub Artifacts** (`public/preview_pipeline_output.html`, `public/previews/`, `logs/qa_report_latest.json`) lưu 14 ngày. Về máy local chỉ cần `git pull anti main`.
3. **Cache & Turso Cloud:** Bật `actions/cache@v4` cho `scripts/.pipeline_cache.json` để tránh mất ký ức giữa các lần chạy; tự động chạy `node scripts/syncToTurso.js` khi Secret `TURSO_DATABASE_URL` và `TURSO_AUTH_TOKEN` được khai báo và `dry_run=false`.

---

## 2. NGĂN XẾP CÔNG NGHỆ & LỆNH THỰC THI (TECH STACK & COMMANDS)

- **Runner & Runtime:** `ubuntu-latest`, Node.js `22`, `npm ci`.
- **Biến môi trường & Secrets trên GitHub:**
  - `GEMINI_API_KEYS` (hoặc `GEMINI_API_KEY`): Danh sách Gemini API Key (cách nhau bằng dấu phẩy) cho `KeyPoolManager`.
  - `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN` *(tùy chọn)*: Kích hoạt đồng bộ Turso sau khi chạy.
  - `HSA_EXTRACTOR_DIR`: Mặc định trỏ tới `${{ github.workspace }}/books_data`.
- **Lệnh kiểm chứng & vận hành:**
  ```bash
  npm ci
  npx tsc --noEmit
  node tests/pipeline-engine.test.js
  node tests/book-pipeline-manager.test.js
  node tests/contact-sheet-and-gates.test.js
  node tests/hsa-qa-tester-engine.test.js
  node tests/svg-path-utils.test.js
  ```

---

## 3. CẤU TRÚC WORKFLOW & TỆP LIÊN QUAN

```text
.github/workflows/hsa-pipeline.yml     # Workflow workflow_dispatch
books_data/                            # (Tùy chọn) Kho sách chuẩn QII nếu người dùng push lên
docs/SPEC-remote-pipeline.md           # Đặc tả kỹ thuật đã duyệt
docs/PLAN-remote-pipeline.md           # Kế hoạch triển khai & danh sách tác vụ
scripts/engine/book_pipeline_manager.js# Hỗ trợ HSA_EXTRACTOR_DIR & books_data/ trên Linux
tests/book-pipeline-manager.test.js    # Mock fallback khi chạy trên Ubuntu CI không có ổ E:
```

### Đầu vào `workflow_dispatch`
| Input | Loại | Mặc định | Ý nghĩa |
| :--- | :--- | :--- | :--- |
| `target_type` | choice (`file`, `all_exams`, `book`, `qa_summary`) | `file` | Loại mục tiêu cần chạy |
| `target_path` | string | `docs/SOLVED_TARGET_QUESTIONS.json` | Đường dẫn tệp (với `file`/`qa_summary`) hoặc mã/thư mục sách (với `book`) |
| `subject` | string | `Tu_Duy_Dinh_Luong` | Tên môn học (chỉ dùng khi `target_type=book`) |
| `mode` | choice (`scan`, `render`, `solve`, `all`) | `scan` | Chế độ xử lý (mặc định `scan` an toàn 0 API) |
| `limit` | string | `10` | Giới hạn số câu khi chạy `book` (`0` = toàn bộ) |
| `dry_run` | boolean | `true` | Chạy nháp không ghi đĩa / không push |
| `run_tests` | boolean | `true` | Chạy `tsc --noEmit` + 5 suite test pipeline trước khi chạy tool |
| `auto_commit` | boolean | `true` | Tự `commit & push` lên nhánh hiện tại nếu `dry_run=false` và `mode!=scan` |

---

## 4. QUY TẮC KIỂU MÃ & TƯƠNG THÍCH LINUX (CODE STYLE & PORTABILITY)

```js
const DEFAULT_EXTRACTOR_DIR = process.env.HSA_EXTRACTOR_DIR
  || (fs.existsSync(path.resolve(__dirname, '../../books_data'))
    ? path.resolve(__dirname, '../../books_data')
    : 'E:/testcapture/QII_PDF_EXTRACTOR/Output');
```

- Không phụ thuộc cứng vào đường dẫn Windows `E:\...` trong đường dẫn chạy chính hoặc unit test trên Ubuntu CI.
- Dùng `actions/upload-artifact@v4` với `if: always()` để người dùng vẫn tải được báo cáo HTML/QA ngay cả khi linter trả mã thoát `1`.

---

## 5. RANH GIỚI VẬN HÀNH (BOUNDARIES)

- **Luôn làm:** Dùng `concurrency` (`cancel-in-progress: false`) để tránh hai lần bấm workflow đua ghi Git; luôn nạp `GITHUB_TOKEN` và `git pull --rebase` trước khi `git push`; luôn lưu `.pipeline_cache.json` qua `actions/cache` mà không commit cache vào Git.
- **Không làm:** Không commit `.env*`, API key, `logs/`, hoặc `books_data/` khi `dry_run=true`; không commit các tệp báo cáo tạm sinh bởi `hsa-qa-tester-engine.test.js` vào nhánh chính.

---

## 6. TIÊU CHÍ NGHIỆM THU (SUCCESS CRITERIA)

1. Tệp `.github/workflows/hsa-pipeline.yml` hợp lệ cú pháp YAML, có đầy đủ 8 input `workflow_dispatch`, cache `.pipeline_cache.json`, upload Artifact, bước Turso tùy chọn, và auto-commit/push có `pull --rebase`.
2. `book_pipeline_manager.js` hỗ trợ `HSA_EXTRACTOR_DIR` và thư mục `books_data/` trong repo (và đồng bộ sang `E:\testcapture`).
3. Toàn bộ 5 suite test pipeline (`pipeline-engine`, `book-pipeline-manager`, `contact-sheet-and-gates`, `hsa-qa-tester-engine`, `svg-path-utils`) và `npx tsc --noEmit` đạt `100%` ngay cả khi mô phỏng môi trường Linux không có thư mục `E:/testcapture/QII_PDF_EXTRACTOR/Output`.
