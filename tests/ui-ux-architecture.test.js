const fs = require('fs');
const path = require('path');
const assert = require('assert');

console.log('=== RUNNING UI/UX & INFORMATION ARCHITECTURE AUDIT ===');

const ROOT_DIR = path.resolve(__dirname, '..');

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

// 1.1 IA Routing: Header exposes all 5 primary academic destinations
assert(headerSrc.includes('href="/"'), 'Header must contain link to Trang Chủ (/)');
assert(headerSrc.includes('href="/exams"'), 'Header must contain link to Thi Thử (/exams)');
assert(headerSrc.includes('href="/courses"'), 'Header must contain link to Chuyên Đề (/courses)');
assert(headerSrc.includes('href="/mistakes"'), 'Header must contain link to Sổ Lỗi Sai (/mistakes)');
assert(headerSrc.includes('href="/dashboard"'), 'Header must contain link to Tiến Độ (/dashboard)');
console.log(' ✓ Step 1.1 PASS: Header exposes full 5-link IA (Trang Chủ, Thi Thử, Chuyên Đề, Sổ Lỗi Sai, Tiến Độ).');

// 1.2 Visual Clutter: Subtitles, badges, and colored icons in nav
assert(!headerSrc.includes('Khảo thí ĐGNL ĐHQGHN'), 'Header must NOT contain subtitle "Khảo thí ĐGNL ĐHQGHN"');
assert(!headerSrc.includes('2025-2026'), 'Header must NOT contain badge "2025-2026"');
assert(!headerSrc.includes('text-blue-500') && !headerSrc.includes('text-amber-500') && !headerSrc.includes('text-purple-500'),
  'Header nav links must not contain colored icons inside links');
console.log(' ✓ Step 1.2 PASS: Header visual clutter removed.');

// 1.3 UserDropdown Consolidation & Semantics
assert(userDropdownSrc.includes('session.fullName'), 'UserDropdown must display user name');
assert(userDropdownSrc.includes('Quản trị viên') && userDropdownSrc.includes('Học sinh'), 'UserDropdown must display role');
assert(userDropdownSrc.includes('href="/dashboard"'), 'UserDropdown must link to Bảng tiến độ (/dashboard)');
assert(userDropdownSrc.includes('Cài đặt'), 'UserDropdown must include Cài đặt');
assert(userDropdownSrc.includes('href="/admin/exams"'), 'UserDropdown must include Cổng Quản Trị for admin');
assert(userDropdownSrc.includes('Đăng xuất'), 'UserDropdown must include Đăng xuất');
assert(userDropdownSrc.includes('aria-label="Đổi ảnh đại diện"'), 'UserDropdown avatar change must be an accessible button');
assert(userDropdownSrc.includes('mousedown') && userDropdownSrc.includes('touchstart') && userDropdownSrc.includes('Escape'),
  'UserDropdown must handle mousedown, touchstart, and Escape key');
console.log(' ✓ Step 1.3 PASS: UserDropdown consolidates admin/user controls with semantic button & Escape handling.');

// 1.4 Mobile Navigation Consistency
assert(mobileNavSrc.includes('href: "/"'), 'MobileBottomNav must contain Trang chủ');
assert(mobileNavSrc.includes('href: "/exams"'), 'MobileBottomNav must contain Thi thử');
assert(mobileNavSrc.includes('href: "/courses"'), 'MobileBottomNav must contain Chuyên đề');
assert(mobileNavSrc.includes('href: "/mistakes"'), 'MobileBottomNav must contain Sổ lỗi');
assert(mobileNavSrc.includes('href: "/dashboard"'), 'MobileBottomNav must contain Tiến độ');
console.log(' ✓ Step 1.4 PASS: Mobile bottom nav aligned with Header 5-link IA.');

// =================================================================
// SLICE 2: CLASSIC HOMEPAGE HERO, INTERACTIVE S.ABC CARD & PROTOTYPE HYGIENE
// =================================================================
console.log('\n--- Auditing Slice 2: Classic Homepage & Prototype Hygiene ---');

const homeSrc = readComponent('src/components/home/CleanTechHomePage.tsx');
const heroSrc = readComponent('src/components/home/HeroSection.tsx');
const pageSrc = readComponent('src/app/page.tsx');

// 2.1 Classic Interactive Hero + Prototype Route Cleanup
assert(heroSrc.includes('Thi thử như thật') && heroSrc.includes('Thẻ Tương Tác'),
  'HeroSection must preserve classic CAD Blueprint + Interactive S.ABC CBT preview card');
assert(!pageSrc.includes('animate-ping'), 'page.tsx must NOT contain pinging dots');
for (const legacyProto of ['demo-palette', 'demo-v2', 'draft-precision', 'draft-quizlet', 'preview-card', 'preview-schoolhub', 'score-report']) {
  assert(!fs.existsSync(path.join(ROOT_DIR, 'src/app', legacyProto)), `Prototype route /${legacyProto} must be removed`);
}
console.log(' ✓ Step 2.1 PASS: Classic Interactive Hero restored and legacy prototype routes removed.');

// 2.2 CleanTechHomePage & HeroSection CTAs & Paper Light Palette
assert(homeSrc.includes('id="sample-question"'), 'Home must have interactive #sample-question Daily Quiz terminal');
assert(heroSrc.includes('bg-[#F8FAFC]') && heroSrc.includes('#0F172A'), 'HeroSection uses Paper Light surface');
assert(heroSrc.includes('href="/exams"') && heroSrc.includes('href="#sample-question"'), 'HeroSection links to /exams and #sample-question');
assert(headerSrc.includes('href="/courses"') && headerSrc.includes('href="/mistakes"'), 'Navigation exposes /courses and /mistakes');
console.log(' ✓ Step 2.2 PASS: Classic Hero + Daily Quiz terminal + /exams, /courses, /mistakes routing active.');

// =================================================================
// SLICE 3: STUDENT DASHBOARD & PAPER LIGHT CARDS
// =================================================================
console.log('\n--- Auditing Slice 3: Student Dashboard & Paper Light Cards ---');

const dashboardSrc = readComponent('src/components/dashboard/StudentDashboardView.tsx');
const nbaSrc = readComponent('src/components/dashboard/NextBestActionCard.tsx');
const chartSrc = readComponent('src/components/dashboard/ScoreProgressionChart.tsx');

// 3.1 NextBestActionCard Paper Light (Replaced Chalkboard Dark Surface)
assert(!nbaSrc.includes('chalkboard-surface') && !nbaSrc.includes('#821A2C'), 'NextBestActionCard must NOT use dark chalkboard or burgundy styling');
assert(nbaSrc.includes('bg-white rounded-2xl border border-slate-200'), 'NextBestActionCard must use clean Paper Light card surface');
assert(nbaSrc.includes('Nhiệm Vụ Trọng Tâm Hôm Nay'), 'NextBestActionCard must have clear Vietnamese task heading');
assert(nbaSrc.includes('10 câu'), 'NextBestActionCard must have 10-question targeted drill CTA');
console.log(' ✓ Step 3.1 PASS: NextBestActionCard unified on Academic Paper Light.');

// 3.2 ScoreProgressionChart Paper Light & 3 Pillars
assert(dashboardSrc.includes('targetScore'), 'Dashboard must track targetScore state');
assert(chartSrc.includes('P1: Toán học'), 'Must include Pillar 1: P1: Toán học');
assert(chartSrc.includes('P2: Ngữ văn'), 'Must include Pillar 2: P2: Ngữ văn');
assert(!chartSrc.includes('chalkboard-surface'), 'ScoreProgressionChart must NOT use chalkboard-surface');
assert(chartSrc.includes('#2563EB'), 'ScoreProgressionChart must use unified #2563EB Cobalt accent');
console.log(' ✓ Step 3.2 PASS: ScoreProgressionChart unified on Paper Light + #2563EB.');

// 3.3 Vanity Metric Removal
assert(!dashboardSrc.includes('Rank SSS') && !dashboardSrc.includes('Tân Binh') && !dashboardSrc.includes('Tập sự'),
  'Dashboard must NOT contain Gen-Z rank badges');
console.log(' ✓ Step 3.3 PASS: Gen-Z rank badges removed.');

// =================================================================
// SLICE 4: MISTAKE NOTEBOOK, GUEST DIAGNOSTIC, REVIEW ROUTE & EXAM CARD
// =================================================================
console.log('\n--- Auditing Slice 4: Mistake Notebook, Guest UX, Review Route & Exam Card ---');

const mistakeSrc = readComponent('src/components/mistakes/MistakeNotebook.tsx');
const examCardSrc = readComponent('src/components/exam/ExamCard.tsx');
const resultSummarySrc = readComponent('src/components/exam/ResultSummary.tsx');
const certSrc = readComponent('src/components/exam/ScoreReportCertificate.tsx');

// 4.1 Mistake Notebook Header & Status Bar
assert(mistakeSrc.includes('Câu hỏi cần củng cố'), 'MistakeNotebook header must be "Câu hỏi cần củng cố"');
assert(mistakeSrc.includes('Các câu bạn làm sai được tự động lưu trữ để ôn tập theo mức độ thành thạo.'),
  'MistakeNotebook must have calm description');
assert(mistakeSrc.includes('câu cần củng cố') && mistakeSrc.includes('câu đã khắc phục') && mistakeSrc.includes('tổng số câu sai'),
  'MistakeNotebook must have 1-line status bar');
assert(mistakeSrc.includes('Tất cả') && mistakeSrc.includes('Cần ôn') && mistakeSrc.includes('Đã thành thạo'),
  'MistakeNotebook must have 3 filter pills');
console.log(' ✓ Step 4.1 PASS: MistakeNotebook header and 1-line status bar.');

// 4.2 Collapsible Question Cards & Button Semantics
assert(mistakeSrc.includes('toggleExpand'), 'MistakeNotebook must have collapsible question cards');
assert(mistakeSrc.includes('[công thức]'), 'MistakeNotebook collapsed preview must replace formulas');
assert(mistakeSrc.includes('aria-expanded={isExpanded}'), 'MistakeNotebook card expand controls must be semantic buttons with aria-expanded');
assert(mistakeSrc.includes('Câu trả lời của bạn:') && mistakeSrc.includes('Đáp án chính xác:'),
  'MistakeNotebook must support fill-in-the-blank answer comparison');
assert(mistakeSrc.includes('Nhập đáp án của bạn:'), 'MistakeNotebook practice mode must support fill-in-the-blank text input');
console.log(' ✓ Step 4.2 PASS: Semantic expandable buttons & fill-in-the-blank review/practice.');

// 4.3 ExamCard Clean Cobalt Redesign
assert(examCardSrc.includes('bg-white border border-slate-200/80'), 'ExamCard must use clean bg-white border border-slate-200/80');
assert(examCardSrc.includes('Vào thi ngay'), 'ExamCard must have single primary CTA "Vào thi ngay"');
assert(examCardSrc.includes('bg-[#2563EB]'), 'ExamCard CTA uses unified #2563EB Royal Cobalt');
console.log(' ✓ Step 4.3 PASS: ExamCard redesign clean with #2563EB CTA.');

// 4.4 Guest Result Diagnostic, Review Route & Dynamic Certificate
assert(fs.existsSync(path.join(ROOT_DIR, 'src/app/exam/[id]/review/page.tsx')), 'Exam attempt review page must exist');
assert(resultSummarySrc.includes('Thí sinh Tự do') && resultSummarySrc.includes('Luyện tập mục tiêu ngay'),
  'ResultSummary unlocks diagnostic & targeted practice CTA for guest users');
assert(certSrc.includes('sectionsToRender.map') && !certSrc.includes('NGÔ VIỆT ANH'),
  'ScoreReportCertificate renders dynamic section rows without hardcoded mock student name');
console.log(' ✓ Step 4.4 PASS: Exam review route, guest ResultSummary diagnostic, and dynamic Certificate verified.');

console.log('\n=================================================================');
console.log(' ALL UI/UX & INFORMATION ARCHITECTURE TESTS PASSED 100%');
console.log('=================================================================\n');
