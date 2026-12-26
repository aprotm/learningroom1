# Antigravity Rules for HSA Practice Platform

## 0. Project Handover — Canonical Web Workflow (Mandatory)

Mọi phiên làm việc mới hoặc bàn giao dự án **luôn bắt đầu** từ tệp workflow chuẩn:
- **Canonical Workflow HTML:** `docs/architecture/hsa-web-workflow.html`
- **Source Candidate JSON:** `.archify/workflow-hsa-web-platform-20261217-204050/candidate.json`

Đọc sơ đồ để xác định đúng node, ranh giới phân quyền và dải dòng `sources` trước khi sửa code.

## 1. Visual & Pedagogical Diagram Standards (Locked to L1 & L3 Benchmarks)

All pedagogical figures and mathematical diagrams across all lessons (L1, L2, L3, L4, L5, and all future lessons) MUST strictly follow the design DNA of **Lesson 1** (for flowcharts/system blocks) and **Lesson 3** (for coordinate graphs/parabolas):

### A. Coordinate Graph Standards (Benchmark: Lesson 3 `l3_parabol_y1_y3.svg`)
1. **Subtle Graph Paper Grid**:
   - Always include a subtle background coordinate grid (`stroke="#e2e8f0"` or `#e0e0e0`, `stroke-width="0.5"`, `opacity="0.5-0.6"`, step 35-40px). This grounds mathematical points and provides textbook/exam sheet aesthetics.
2. **Curve & Axis Styling**:
   - Curves must be vibrant, smooth, and distinct (`#2563eb` for primary curves, `#7c3aed` for secondary/folded curves, `stroke-width="2.5"`).
   - Coordinate axes in deep slate (`#334155`), with sharp arrowheads (`marker-end="url(#arr-axis)"`).
   - Ticks and numbers placed cleanly along axes with authentic math typography (`Cambria Math` / `KaTeX_Math` / `cmmi`).
3. **Vertex Badging (Huy hiệu cực trị)**:
   - For pedagogical graphs explaining the V-diagram, place an authoritative pill badge below or beside the vertex: e.g. `Đỉnh x = 0 (+1 cực trị)` with soft border and subtle shadow (`feDropShadow`).
4. **Horizontal Cut Lines & Mathematical Deductions**:
   - Horizontal cut lines MUST be dashed (`stroke-dasharray="4,3"` or `"5,4"`).
   - Right-side deduction labels must follow L3's concise mathematical format: `y = 1 ⟹ x = ±√2 (Nguồn C: +2)` rather than lengthy conversational prose.
   - Leave generous margin (at least 50-80px) on the right edge so formulas never touch or clip the canvas border.

### B. Flowchart & System Block Standards (Benchmark: Lesson 1 `l1_black_box.svg`)
1. **Airy, Borderless Canvas (NO Inner Card Border)**:
   - NEVER draw an outer container rectangle with border inside the SVG. The platform's `<FigureBlock>` already provides a modern card frame with padding, header, and shadow. Adding an inner rectangle causes an ugly, cramped "double-box" anti-pattern.
2. **Soft Elevation & Rounded Badges**:
   - All flow cards must use `rx="14-16"`, subtle background fills (`#f8fafc`, `#eff6ff`, `#faf5ff`), crisp 1.8-2px colored borders, and soft SVG drop shadows (`<feDropShadow dx="0" dy="2" stdDeviation="3" flood-opacity="0.06"/>`).
3. **Clean Orthogonal Routing**:
   - Flow lines and drop arrows must follow clean horizontal or 90° vertical paths with clear micro-labels (`vào u`, `vào f`, `lấy trị tuyệt đối`).
   - Never crowd boxes or arrows; maintain at least 40px clearance.

### C. Typography & Vietnamese Characters
- Math variables: `font-family: 'Cambria Math', 'KaTeX_Math', 'Times New Roman', serif; font-style: italic;`
- UI text and labels: `-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-style: normal;`
- Ensure all Vietnamese diacritics are standard UTF-8 NFC and XML special characters (`&amp;`, `&lt;`, `&gt;`) are properly escaped.

## 2. Dual Workspace Parity
- Maintain 100% code, script, and asset parity between `D:/hsa-practice-platform` and `E:/hsa-practice-platform`. Any SVG generated or modified in one workspace must be synced immediately to the other.

## 3. Visual Verification Gate
- Always verify visually via headless Chrome CDP screenshots with full scroll alignment before finalizing any response.
- Inspect every screenshot for:
  - Zero text clipping or edge collisions.
  - Zero double-box nesting.
  - Correct rendering of mathematical notations and Vietnamese accents.
