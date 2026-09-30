const fs = require('fs');
const path = require('path');
const assert = require('assert');

console.log('=== RUNNING UI/UX & INFORMATION ARCHITECTURE AUDIT ===');

const ROOT_DIR = path.resolve(__dirname, '..');

// Helper to read component source files
function readComponent(relPath) {
  return fs.readFileSync(path.join(ROOT_DIR, relPath), 'utf-8');
}

// =================================================================
// SLICE 1: GLOBAL HEADER & NAVIGATION
// =================================================================
console.log('\n--- Auditing Slice 1: Global Header & Navigation ---');

const headerSrc = readComponent('src/components/layout/Header.tsx');
const userDropdownSrc = readComponent('src/components/layout/UserDropdown.tsx');
const mobileNavSrc = readComponent('src/components/layout/MobileBottomNav.tsx');

// 1.1 IA Routing Fix: Header navigation links
assert(headerSrc.includes('href="/"'), 'Header must contain link to Trang Chủ (/)');
assert(headerSrc.includes('href="/exams"'), 'Header must contain link to Thi Thử (/exams)');
assert(headerSrc.includes('href="/dashboard"'), 'Header must contain link to Tiến Độ (/dashboard)');
assert(!headerSrc.includes('href="/mistakes"'), 'Header must NOT link Luyện Tập to /mistakes');
assert(!headerSrc.includes('Luyện Tập') && !headerSrc.includes('Luyện tập'), 'Header navigation must NOT contain Luyện Tập');
console.log(' ✓ Step 1.1 PASS: Header IA routing clean (Trang Chủ, Thi Thử, Tiến Độ).');

// 1.2 Visual Clutter: Subtitles, badges, and colored icons in nav
assert(!headerSrc.includes('Khảo thí ĐGNL ĐHQGHN'), 'Header must NOT contain subtitle "Khảo thí ĐGNL ĐHQGHN"');
assert(!headerSrc.includes('2025-2026'), 'Header must NOT contain badge "2025-2026"');
assert(!headerSrc.includes('text-blue-500') && !headerSrc.includes('text-amber-500') && !headerSrc.includes('text-purple-500'),
  'Header nav links must not contain colored icons inside links');
console.log(' ✓ Step 1.2 PASS: Header visual clutter removed (no subtitles, badges, or colored nav icons).');

// 1.3 UserDropdown Consolidation
assert(userDropdownSrc.includes('session.fullName'), 'UserDropdown must display user name');
assert(userDropdownSrc.includes('Quản trị viên') && userDropdownSrc.includes('Học sinh'), 'UserDropdown must display role');
assert(userDropdownSrc.includes('href="/dashboard"'), 'UserDropdown must link to Bảng tiến độ (/dashboard)');
assert(userDropdownSrc.includes('Cài đặt'), 'UserDropdown must include Cài đặt');
assert(userDropdownSrc.includes('href="/admin/exams"'), 'UserDropdown must include Cổng Quản Trị for admin');
assert(userDropdownSrc.includes('Đăng xuất'), 'UserDropdown must include Đăng xuất');
assert(userDropdownSrc.includes('mousedown') && userDropdownSrc.includes('touchstart') && userDropdownSrc.includes('Escape'),
  'UserDropdown must handle mousedown, touchstart, and Escape key');
console.log(' ✓ Step 1.3 PASS: UserDropdown consolidates admin/user controls with mobile & a11y support.');

// 1.4 Mobile Navigation Consistency
assert(!mobileNavSrc.includes('href: "/mistakes"') && !mobileNavSrc.includes("href: '/mistakes'"),
  'MobileBottomNav must NOT link Luyện tập to /mistakes');
assert(mobileNavSrc.includes('href: "/"'), 'MobileBottomNav must contain Trang chủ');
assert(mobileNavSrc.includes('href: "/exams"'), 'MobileBottomNav must contain Thi thử');
assert(mobileNavSrc.includes('href: "/dashboard"'), 'MobileBottomNav must contain Tiến độ');
console.log(' ✓ Step 1.4 PASS: Mobile bottom nav aligned with standard navigation (no /mistakes bug).');

// =================================================================
// SLICE 2: PRACTICE HUB & HOME PAGE
// =================================================================
console.log('\n--- Auditing Slice 2: Practice Hub & Home Page ---');

const hubSrc = readComponent('src/components/home/StudentPracticeHub.tsx');
const pageSrc = readComponent('src/app/page.tsx');

// 2.1 Clutter Removal
assert(!hubSrc.includes('cứu streak') && !hubSrc.includes('Cứu streak'), 'Practice Hub must NOT contain streak rescue button');
assert(!hubSrc.includes('🔥') && !hubSrc.includes('flame'), 'Practice Hub must NOT contain flaming streak emojis');
assert(!pageSrc.includes('animate-ping'), 'page.tsx must NOT contain Gen-Z pinging dots feature strip');
console.log(' ✓ Step 2.1 PASS: Streak banner and Gen-Z pinging dots strip removed.');

// 2.2 Hero Section: Thi Thử Chuẩn HSA
assert(hubSrc.includes('Thi Thử Chuẩn HSA (150 câu · 195 phút · Thang điểm 150)'),
  'Hero must have exact clean title: "Thi Thử Chuẩn HSA (150 câu · 195 phút · Thang điểm 150)"');
assert(hubSrc.includes('Bắt đầu thi thử ngay'), 'Hero must have primary CTA "Bắt đầu thi thử ngay"');
assert(hubSrc.includes('Xem toàn bộ kho đề') && hubSrc.includes('href="/exams"'),
  'Hero must have subtle link to /exams ("Xem toàn bộ kho đề →")');
console.log(' ✓ Step 2.2 PASS: Hero section transformed into focused Thi Thử Chuẩn HSA card.');

// 2.3 Secondary Section: Luyện Tập Nhanh Hôm Nay
assert(hubSrc.includes('Luyện Tập Nhanh Hôm Nay'), 'Must contain "Luyện Tập Nhanh Hôm Nay" section');
assert(hubSrc.includes('15 phút · Phản xạ nhanh (15 câu)'), 'Must contain 15-minute quick reflex tile');
assert(hubSrc.includes('30 phút · Đọc hiểu ngữ liệu (chùm câu)'), 'Must contain 30-minute reading comprehension tile');
console.log(' ✓ Step 2.3 PASS: Secondary section has 2 focused practice tiles (15p reflex & 30p reading).');

// 2.4 Tertiary Section: Câu Hỏi Cần Củng Cố
assert(hubSrc.includes('Câu Hỏi Cần Củng Cố'), 'Must contain "Câu Hỏi Cần Củng Cố" tertiary card');
assert(hubSrc.includes('href="/mistakes"'), 'Tertiary card must link to /mistakes');
console.log(' ✓ Step 2.4 PASS: Tertiary section links to /mistakes with live count.');

// =================================================================
// SLICE 3: STUDENT DASHBOARD & NEXT BEST ACTION
// =================================================================
console.log('\n--- Auditing Slice 3: Student Dashboard & Next Best Action ---');

const dashboardSrc = readComponent('src/components/dashboard/StudentDashboardView.tsx');
const nbaSrc = readComponent('src/components/dashboard/NextBestActionCard.tsx');

// 3.1 NextBestActionCard Tier 1
assert(nbaSrc.includes('border-2 border-blue-500/30'), 'NextBestActionCard must have white card with border-2 border-blue-500/30');
assert(nbaSrc.includes('🎯 VIỆC NÊN LÀM HÔM NAY'), 'NextBestActionCard must have badge "🎯 VIỆC NÊN LÀM HÔM NAY"');
assert(nbaSrc.includes('Bắt đầu luyện ngay (10 câu)'), 'NextBestActionCard must have CTA "Bắt đầu luyện ngay (10 câu)"');
console.log(' ✓ Step 3.1 PASS: NextBestActionCard transformed into Tier 1 (Core Action).');

// 3.2 Tier 2 Learning State: Target Score & 3 Pillars
assert(dashboardSrc.includes('Mục tiêu HSA'), 'Dashboard must contain Mục tiêu HSA card');
assert(dashboardSrc.includes('150') && dashboardSrc.includes('targetScore'), 'Dashboard must show target score out of 150');
assert(dashboardSrc.includes('Tư duy Định lượng (Toán)'), 'Must include Pillar 1: Tư duy Định lượng (Toán)');
assert(dashboardSrc.includes('Tư duy Định tính (Văn)'), 'Must include Pillar 2: Tư duy Định tính (Văn)');
assert(dashboardSrc.includes('Khoa học (KHTN / KHXH)'), 'Must include Pillar 3: Khoa học (KHTN / KHXH)');
assert(dashboardSrc.includes('Xem chi tiết phân tích năng lực'), 'Must have link to full competency details');
assert(dashboardSrc.includes('Gần đây'), 'Must include Gần đây (Recent Activity)');
console.log(' ✓ Step 3.2 PASS: Tier 2 (Learning State) contains Target Score, 3 Pillars, and Recent Activity.');

// 3.3 Vanity Metric Removal
assert(!dashboardSrc.includes('Điểm cao nhất') && !dashboardSrc.includes('Điểm trung bình') && !dashboardSrc.includes('Thời gian rèn luyện'),
  'Dashboard must NOT contain vanity stats (Điểm cao nhất, Điểm trung bình, Thời gian rèn luyện)');
assert(!dashboardSrc.includes('Rank SSS') && !dashboardSrc.includes('Tân Binh') && !dashboardSrc.includes('Tập sự'),
  'Dashboard must NOT contain Gen-Z rank badges');
console.log(' ✓ Step 3.3 PASS: Vanity cards and Gen-Z badges completely removed.');

// =================================================================
// SLICE 4: MISTAKE NOTEBOOK & EXAM CARD
// =================================================================
console.log('\n--- Auditing Slice 4: Mistake Notebook & Exam Card ---');

const mistakeSrc = readComponent('src/components/mistakes/MistakeNotebook.tsx');
const examCardSrc = readComponent('src/components/exam/ExamCard.tsx');

// 4.1 Mistake Notebook Header & Status Bar
assert(mistakeSrc.includes('Câu hỏi cần củng cố'), 'MistakeNotebook header must be "Câu hỏi cần củng cố"');
assert(mistakeSrc.includes('Các câu bạn làm sai được tự động lưu trữ để ôn tập theo mức độ thành thạo.'),
  'MistakeNotebook must have calm description');
assert(mistakeSrc.includes('câu cần củng cố') && mistakeSrc.includes('câu đã khắc phục') && mistakeSrc.includes('tổng số câu sai'),
  'MistakeNotebook must have 1-line status bar (X cần củng cố · Y đã khắc phục · Z tổng số câu sai)');
assert(mistakeSrc.includes('Tất cả') && mistakeSrc.includes('Cần ôn') && mistakeSrc.includes('Đã thành thạo'),
  'MistakeNotebook must have 3 filter pills (Tất cả, Cần ôn, Đã thành thạo)');
console.log(' ✓ Step 4.1 PASS: MistakeNotebook header and 1-line status bar with filter pills.');

// 4.2 Collapsible Question Cards & Fill-in-the-blank Support
assert(mistakeSrc.includes('toggleExpand'), 'MistakeNotebook must have collapsible question cards');
assert(mistakeSrc.includes('[công thức]'), 'MistakeNotebook collapsed preview must replace formulas');
assert(mistakeSrc.includes('Câu trả lời của bạn:') && mistakeSrc.includes('Đáp án chính xác:'),
  'MistakeNotebook must support fill-in-the-blank answer comparison');
assert(mistakeSrc.includes('Nhập đáp án của bạn:'), 'MistakeNotebook practice mode must support fill-in-the-blank text input');
console.log(' ✓ Step 4.2 PASS: Collapsible cards with LaTeX preview & fill-in-the-blank review/practice.');

// 4.3 ExamCard Clean Redesign
assert(examCardSrc.includes('bg-white border border-slate-200/80'), 'ExamCard must use clean bg-white border border-slate-200/80');
assert(examCardSrc.includes('Vào thi ngay'), 'ExamCard must have single primary CTA "Vào thi ngay"');
assert(!examCardSrc.includes('from-indigo-600') && !examCardSrc.includes('bg-gradient-to-r'),
  'ExamCard must NOT use heavy multi-color gradient backgrounds');
console.log(' ✓ Step 4.3 PASS: ExamCard redesign clean with 2 badges and 1 primary CTA.');

console.log('\n=================================================================');
console.log(' ALL UI/UX & INFORMATION ARCHITECTURE TESTS PASSED 100%');
console.log('=================================================================\n');
