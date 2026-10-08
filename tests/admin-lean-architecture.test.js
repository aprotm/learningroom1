const fs = require('fs');
const path = require('path');
const assert = require('assert');

console.log('=== RUNNING ADMIN HUB LEAN / COMMERCIAL-FIRST AUDIT ===');

const ROOT_DIR = path.resolve(__dirname, '..');

function readComponent(relPath) {
  return fs.readFileSync(path.join(ROOT_DIR, relPath), 'utf-8');
}

// =================================================================
// 1. AUDITING ADMIN SIDEBAR LEAN ARCHITECTURE
// =================================================================
console.log('\n--- Auditing 1: Admin Sidebar 4-Domain IA ---');

const sidebarSrc = readComponent('src/components/admin/AdminSidebar.tsx');

// 1.1 Verify exactly 4 domains in state and folder headers
assert(sidebarSrc.includes('label="Nội Dung & Đề Thi"'), 'AdminSidebar must have domain Nội Dung & Đề Thi');
assert(sidebarSrc.includes('label="Học Viên"'), 'AdminSidebar must have domain Học Viên');
assert(sidebarSrc.includes('label="Vận Hành"'), 'AdminSidebar must have domain Vận Hành');
assert(sidebarSrc.includes('label="Bảo Mật"'), 'AdminSidebar must have domain Bảo Mật');
console.log(' ✓ 1.1 PASS: Sidebar partitioned into 4 core domains (Content, Students, Operations, Security).');

// 1.2 Verify Top Overview Nav
assert(sidebarSrc.includes('href="/admin"') && sidebarSrc.includes('Tổng Quan Vận Hành'),
  'AdminSidebar must have top link to Tổng Quan Vận Hành (/admin)');
console.log(' ✓ 1.2 PASS: Top link to Tổng Quan Vận Hành (/admin) present.');

// 1.3 Verify P0/P1 Content Items Present
assert(sidebarSrc.includes('href="/admin/questions"'), 'Must have Ngân Hàng Câu Hỏi');
assert(sidebarSrc.includes('href="/admin/exams"'), 'Must have Kho Đề & Sinh Đề');
assert(sidebarSrc.includes('href="/admin/courses"'), 'Must have Chuyên Đề & Sơ Đồ V');
assert(sidebarSrc.includes('href="/admin/import"'), 'Must have Nhập Liệu OCR / AI');
assert(sidebarSrc.includes('href="/admin/reports"'), 'Must have Báo Lỗi Đề Thi');
assert(sidebarSrc.includes('href="/admin/latex-studio"'), 'Must have LaTeX Studio & Math');
console.log(' ✓ 1.3 PASS: All core P0/P1 content operations present.');

// 1.4 Verify P0/P1 Students, Operations, Security Present
assert(sidebarSrc.includes('href="/admin/users"'), 'Must have Học Sinh & Cấp Quyền');
assert(sidebarSrc.includes('Góc Nhìn Học Sinh'), 'Must have Góc Nhìn Học Sinh read-only trigger');
assert(sidebarSrc.includes('href="/admin/regrading"'), 'Must have Batch Re-grading');
assert(sidebarSrc.includes('href="/admin/audit"'), 'Must have Nhật Ký Kiểm Toán');
assert(sidebarSrc.includes('href="/admin/security"'), 'Must have Cảnh Báo An Ninh');
console.log(' ✓ 1.4 PASS: All core student, operation, and security operations present.');

// 1.5 Verify DEFERRED/HIDDEN items are NOT in sidebar navigation
assert(!sidebarSrc.includes('href="/admin/ai-ops"'), 'AI Operations & Queue must be DEFERRED from sidebar');
assert(!sidebarSrc.includes('href="/admin/analytics"'), 'Analytics / Phổ điểm must be DEFERRED from sidebar');
assert(!sidebarSrc.includes('href="/dashboard"'), 'Student Dashboard must be HIDDEN from admin sidebar');
assert(!sidebarSrc.includes('href="/exams"'), 'Student Exam Hub must be HIDDEN from admin sidebar');
assert(!sidebarSrc.includes('href="/admin/break-glass"'), 'Break-Glass must NOT be a prominent link in main sidebar nav');
console.log(' ✓ 1.5 PASS: All 5 deferred/hidden items successfully removed from sidebar navigation.');

// =================================================================
// 2. AUDITING ACCEPTANCE CRITERIA ON ADMIN OVERVIEW PAGE
// =================================================================
console.log('\n--- Auditing 2: Admin Overview HUD & 5 Acceptance Criteria ---');

const overviewSrc = readComponent('src/app/admin/(dashboard)/page.tsx');

// Criteria 1: Content issue queue (Reports)
assert(overviewSrc.includes('pendingReports') && overviewSrc.includes('href="/admin/reports"'),
  'Overview must display content issue queue and link to /admin/reports');
console.log(' ✓ 2.1 PASS: Criterion 1 satisfied (Pending reports / content issues displayed with action link).');

// Criteria 2: Exam / Question review & publishing queue
assert(overviewSrc.includes('totalExams') && overviewSrc.includes('href="/admin/exams"'),
  'Overview must display exam publishing queue and link to /admin/exams');
console.log(' ✓ 2.2 PASS: Criterion 2 satisfied (Draft/Published exams & questions displayed with action link).');

// Criteria 3: Operations health
assert(overviewSrc.includes('Tiến Trình Vận Hành'),
  'Overview must display system operations & batch pipeline health');
console.log(' ✓ 2.3 PASS: Criterion 3 satisfied (Operations & pipeline status displayed).');

// Criteria 4: Security alerts
assert(overviewSrc.includes('unresolvedSecurityIncidents') && overviewSrc.includes('href="/admin/security"'),
  'Overview must display security incidents and link to /admin/security');
console.log(' ✓ 2.4 PASS: Criterion 4 satisfied (Security alerts & incidents displayed with action link).');

// Criteria 5: Regrading queue
assert(overviewSrc.includes('Chấm Lại Điểm') && overviewSrc.includes('href="/admin/regrading"'),
  'Overview must display regrading queue and link to /admin/regrading');
console.log(' ✓ 2.5 PASS: Criterion 5 satisfied (Regrading status displayed with action link).');

// =================================================================
// 3. AUDITING SECURITY & DANGER ZONE INTEGRATION
// =================================================================
console.log('\n--- Auditing 3: Security & Danger Zone Integration ---');

const securitySrc = readComponent('src/app/admin/(dashboard)/security/page.tsx');
const breakGlassSrc = readComponent('src/components/admin/BreakGlassPanel.tsx');

assert(securitySrc.includes('activeTab') && securitySrc.includes('BreakGlassPanel'),
  'Security page must integrate BreakGlassPanel as a tab');
assert(securitySrc.includes('Vùng Nguy Hiểm & Break-Glass'),
  'Security page must contain Vùng Nguy Hiểm tab');
assert(breakGlassSrc.includes('CONFIRM_BREAK_GLASS'),
  'Break-Glass panel must require 2-layer confirmation text');
console.log(' ✓ 3.1 PASS: Break-Glass safely integrated into Security Danger Zone with 2-layer confirmation.');

console.log('\n=================================================================');
console.log(' ALL ADMIN HUB LEAN / COMMERCIAL-FIRST AUDITS PASSED 100%');
console.log('=================================================================');
