<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Project Handover & Canonical Web Workflow (Mandatory)

Khi tiếp quản dự án hoặc bắt đầu bất kỳ nhiệm vụ nào liên quan đến nền tảng web `E:\hsa-practice-platform`, **bắt buộc** mở và đối chiếu sơ đồ workflow chuẩn của hệ thống trước khi đọc mã nguồn:

- **Canonical Workflow HTML:** [docs/architecture/hsa-web-workflow.html](docs/architecture/hsa-web-workflow.html)
- **Source Candidate JSON:** [.archify/workflow-hsa-web-platform-20261217-204050/candidate.json](.archify/workflow-hsa-web-platform-20261217-204050/candidate.json)

Chỉ mở các tệp và dải dòng (`sources`) được neo trên từng node trong workflow thay vì đọc lan man toàn bộ codebase. Khi thay đổi luồng vận hành web, phải cập nhật `candidate.json` và chạy lại `archify finalize` để đồng bộ `docs/architecture/hsa-web-workflow.html`.
