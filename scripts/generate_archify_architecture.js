const fs = require('fs');
const path = require('path');

const candidate = {
  schema_version: 1,
  diagram_type: "architecture",
  meta: {
    title: "HSA Master Platform — 6-Stage System Architecture & Agent Operations",
    subtitle: "Ingestion & KaTeX Defense → SVG Vector Math Engine → Multi-Tier Storage → Clean Tech Studio → CBT Engine & Scoring → Agent Ops Cheatsheet",
    output: "hsa-platform-architecture.html",
    quality_profile: "showcase"
  },
  components: [
    // Stage 1: X = 80
    { id: "ingest_manifest", type: "frontend", label: "Exam Ingestion Svc", sublabel: "JSON Bank Loader", pos: [80, 150], size: [150, 60], tag: "src/data/exams/" },
    { id: "latex_defense", type: "security", label: "LaTeX Defect Guard", sublabel: "0 \\right) & \\begin{aligned}", pos: [80, 270], size: [150, 60], tag: "authoring-defects" },
    { id: "leak_scanner", type: "security", label: "Answer Leak Scanner", sublabel: "Solution Token Filter", pos: [80, 390], size: [150, 60], tag: "Anti-Leak Gate" },

    // Stage 2: X = 320
    { id: "svg_sampler", type: "backend", label: "Parametric Sampler", sublabel: "Analytical 90-200 pts", pos: [320, 150], size: [150, 60], tag: "dx <= 0.02" },
    { id: "svg_gates", type: "security", label: "10 Automated Gates", sublabel: "G1-G10 Gate Checker", pos: [320, 270], size: [150, 60], tag: "SVG_RENDER_RULES" },
    { id: "sizing_fold", type: "backend", label: "Fold Sizing Guard", sublabel: "Max height <= 320px", pos: [320, 390], size: [150, 60], tag: "5 viewBox Ratios" },

    // Stage 3: X = 560
    { id: "global_cache", type: "database", label: "In-Memory Cache", sublabel: "globalThis RAM", pos: [560, 150], size: [150, 60], tag: "< 1ms Latency" },
    { id: "turso_db", type: "database", label: "Turso Edge DB", sublabel: "libSQL SQLite Cloud", pos: [560, 270], size: [150, 60], tag: "Users & Attempts" },
    { id: "vector_store", type: "cloud", label: "Vector Figures Store", sublabel: "100% Monochrome SGK", pos: [560, 390], size: [150, 60], tag: "<= 12 KB / fig" },

    // Stage 4: X = 800
    { id: "daily_svc", type: "backend", label: "Daily Quiz Engine", sublabel: "Modulo-5 calendar cycle", pos: [800, 150], size: [150, 60], tag: "4 HSA Tabs" },
    { id: "daily_fallback", type: "backend", label: "Circular Fallback", sublabel: "Probes next subject on 0", pos: [800, 270], size: [150, 60], tag: "No Empty Quiz" },
    { id: "cleantech_home", type: "frontend", label: "CleanTech Studio UI", sublabel: "Light Academic Theme", pos: [800, 390], size: [150, 60], tag: "#F8FAFC & #2563EB" },

    // Stage 5: X = 1040
    { id: "client_sanitizer", type: "security", label: "Client Sanitizer", sublabel: "Level 2 Defense", pos: [1040, 150], size: [150, 60], tag: "Strip Keys" },
    { id: "exam_engine", type: "frontend", label: "CBT Exam Runner", sublabel: "Section Timers & AutoSave", pos: [1040, 270], size: [150, 60], tag: "Split-Screen" },
    { id: "server_scoring", type: "backend", label: "Server Scoring Action", sublabel: "submitExamAction", pos: [1040, 390], size: [150, 60], tag: "Sếp Huỳnh 3 Blocks" },

    // Stage 6: X = 1280
    { id: "rules_registry", type: "security", label: "Rules Source of Truth", sublabel: ".agents/rules/README", pos: [1280, 150], size: [150, 60], tag: "7 Active Rules" },
    { id: "test_runner", type: "backend", label: "E2E Integrity Suite", sublabel: "tests/e2e-math-render", pos: [1280, 270], size: [150, 60], tag: "7/7 Quality Gates" },
    { id: "dual_remotes", type: "cloud", label: "Dual Remote Sync", sublabel: "origin + anti remotes", pos: [1280, 390], size: [150, 60], tag: "git push both" }
  ],
  boundaries: [
    { kind: "region", label: "Stage 1: Ingestion & KaTeX Defense", wraps: ["ingest_manifest", "latex_defense", "leak_scanner"] },
    { kind: "region", label: "Stage 2: SVG Vector Math Engine", wraps: ["svg_sampler", "svg_gates", "sizing_fold"] },
    { kind: "region", label: "Stage 3: Multi-Tier Storage", wraps: ["global_cache", "turso_db", "vector_store"] },
    { kind: "region", label: "Stage 4: Daily Quiz & Studio", wraps: ["daily_svc", "daily_fallback", "cleantech_home"] },
    { kind: "region", label: "Stage 5: CBT Engine & Scoring", wraps: ["client_sanitizer", "exam_engine", "server_scoring"] },
    { kind: "region", label: "Stage 6: Agent Ops Cheatsheet", wraps: ["rules_registry", "test_runner", "dual_remotes"] }
  ],
  connections: [
    { id: "conn-manifest-gate", from: "ingest_manifest", to: "latex_defense", label: "raw package" },
    { id: "conn-gate-leak", from: "latex_defense", to: "leak_scanner", label: "scan tokens", variant: "security" },
    { id: "conn-gate-sampler", from: "latex_defense", to: "svg_sampler", label: "figure specs" },
    { id: "conn-sampler-gates", from: "svg_sampler", to: "svg_gates", label: "sampled paths" },
    { id: "conn-gates-sizing", from: "svg_gates", to: "sizing_fold", label: "monochrome check", variant: "security" },
    { id: "conn-sizing-store", from: "sizing_fold", to: "vector_store", label: "inlined vectors" },
    { id: "conn-gate-cache", from: "latex_defense", to: "global_cache", label: "clean exam feed", variant: "emphasis" },
    { id: "conn-cache-turso", from: "global_cache", to: "turso_db", label: "sync states" },
    { id: "conn-cache-daily", from: "global_cache", to: "daily_svc", label: "bank questions", variant: "emphasis" },
    { id: "conn-daily-fallback", from: "daily_svc", to: "daily_fallback", label: "modulo rotation" },
    { id: "conn-fallback-home", from: "daily_fallback", to: "cleantech_home", label: "daily quiz", variant: "emphasis" },
    { id: "conn-daily-sanitizer", from: "daily_svc", to: "client_sanitizer", label: "exam questions" },
    { id: "conn-sanitizer-engine", from: "client_sanitizer", to: "exam_engine", label: "sanitized exam", variant: "security" },
    { id: "conn-engine-scoring", from: "exam_engine", to: "server_scoring", label: "submit answers", variant: "emphasis" },
    { id: "conn-rules-tests", from: "rules_registry", to: "test_runner", label: "rules contract", variant: "security" },
    { id: "conn-tests-remotes", from: "test_runner", to: "dual_remotes", label: "passed checks", variant: "emphasis" }
  ],
  cards: [
    {
      dot: "emerald",
      title: "Stage 1 & 2: Ingestion, LaTeX Defense & SVG Engine",
      items: [
        "Ingestion & LaTeX Defense: Zero \\r\\right) or ight) defects. Multi-line display math bọc \\begin{aligned}. Tách riêng passageTitle, groupInstruction, sharedPassage.",
        "SVG Vector Engine: 100% Monochrome SGK (#000000/#ffffff). Parametric sampling 90-200 pts (dx <= 0.02). CẤM Bézier gõ tay.",
        "Fold Ergonomics: Chiều cao <= 320px trên mobile để Đề + Hình + 4 Options hiển thị trọn vẹn. Font-size >= 11 * W_viewBox / 340."
      ]
    },
    {
      dot: "cyan",
      title: "Stage 3 & 4: Storage, Daily Quiz & Clean Tech Studio",
      items: [
        "In-Memory Cache (globalThis) cung cấp tốc độ truy xuất sub-millisecond, đồng bộ Turso libSQL Edge SQLite Cloud.",
        "Vector Figures Store lưu trực tiếp chuỗi SVG vector (<= 12 KB/hình), cấm cắt ảnh PNG raster 1024px cũ.",
        "Clean Tech Studio: Bảng màu 60-30-10 (#F8FAFC, #FFFFFF, #2563EB, #10B981, #0F172A). Nền bàn học toán math-grid-paper, chống flex công nghệ."
      ]
    },
    {
      dot: "rose",
      title: "Stage 5 & 6: CBT Exam Runner & Agent Quick Edit Cheatsheet",
      items: [
        "CBT Exam Runner & Server Scoring: Khóa đồng hồ timer từng phần (75p - 60p - 60p). Chuẩn sư phạm Sếp Huỳnh 3 khối (Phương pháp, Chi tiết, Kết luận).",
        "Agent Fast Cheatsheet (Nơi cần sửa): Đề thi tại src/data/exams/*.json & docs/SOLVED_TARGET_QUESTIONS.json; Rules tại .agents/rules/; Giao diện tại src/app/ & src/components/.",
        "Operational Invariants: Chạy test tests/e2e-math-render-integrity.test.js đạt 7/7; Viết script scripts/*.js tránh bẫy PowerShell; Push đồng thời origin & anti."
      ]
    }
  ]
};

const artifactDir = path.join(__dirname, '../.archify/architecture-hsa-agent-navigation-20261110-102500');
const candidatePath = path.join(artifactDir, 'candidate.json');
fs.writeFileSync(candidatePath, JSON.stringify(candidate, null, 2), 'utf8');
console.log('Saved candidate to:', candidatePath);
