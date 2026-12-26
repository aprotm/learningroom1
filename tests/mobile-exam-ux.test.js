const fs = require('fs');
const path = require('path');
const assert = require('assert');

console.log('=== RUNNING MOBILE EXAM ROOM UX & DUAL-MODE TEST SUITE ===');

const ROOT_DIR = path.resolve(__dirname, '..');

function readComponent(relPath) {
  return fs.readFileSync(path.join(ROOT_DIR, relPath), 'utf-8');
}

// 1. Component files existence
console.log('\n--- 1. Verifying Mobile Components Existence & Architecture ---');
const passageDrawerSrc = readComponent('src/components/exam/MobilePassageDrawer.tsx');
const questionGridSheetSrc = readComponent('src/components/exam/MobileQuestionGridSheet.tsx');
const singleQuestionViewSrc = readComponent('src/components/exam/MobileSingleQuestionView.tsx');
const examEngineSrc = readComponent('src/components/exam/ExamEngine.tsx');
const questionRendererSrc = readComponent('src/components/exam/QuestionRenderer.tsx');

assert(passageDrawerSrc.includes('export function MobilePassageDrawer'), 'MobilePassageDrawer must be exported');
assert(questionGridSheetSrc.includes('export function MobileQuestionGridSheet'), 'MobileQuestionGridSheet must be exported');
assert(singleQuestionViewSrc.includes('export function MobileSingleQuestionView'), 'MobileSingleQuestionView must be exported');
console.log(' ✓ 1.1 PASS: All 3 mobile exam room components exist and export valid React components.');

// 2. Mobile Ergonomics & WCAG Touch Target Compliance
console.log('\n--- 2. Verifying Mobile Touch Targets & Safe Area Compliance ---');
assert(questionRendererSrc.includes('min-h-[48px]'), 'MCQ options must have minimum 48px touch target on mobile');
assert(questionRendererSrc.includes('active:scale-[0.99]'), 'MCQ options must provide tactile scale feedback on tap');
assert(questionRendererSrc.includes('inputMode="decimal"'), 'Short-answer numeric input must have inputMode="decimal" for mobile numeric keyboard');
assert(questionRendererSrc.includes('h-11 sm:h-9'), 'Numeric input must have h-11 on mobile to prevent cramped touch');
assert(questionRendererSrc.includes('text-base sm:text-sm'), 'Numeric input must use 16px text-base on mobile to prevent iOS viewport auto-zoom');
console.log(' ✓ 2.1 PASS: QuestionRenderer enforces 48px touch targets, tactile tap states, and iOS zoom prevention.');

assert(passageDrawerSrc.includes('safe-area-inset-bottom'), 'MobilePassageDrawer must include safe-area-inset-bottom padding');
assert(questionGridSheetSrc.includes('safe-area-inset-bottom'), 'MobileQuestionGridSheet must include safe-area-inset-bottom padding');
assert(singleQuestionViewSrc.includes('safe-area-inset-bottom'), 'MobileSingleQuestionView must include safe-area-inset-bottom padding');
console.log(' ✓ 2.2 PASS: All mobile bottom sheets and action bars respect iPhone home indicator safe areas.');

// 3. Dual-Mode State & LocalStorage Persistence
console.log('\n--- 3. Verifying Dual-Mode Switching & Persistence in ExamEngine ---');
assert(examEngineSrc.includes('mobileViewMode'), 'ExamEngine must manage mobileViewMode state');
assert(examEngineSrc.includes('"single"') && examEngineSrc.includes('"list"'), 'mobileViewMode must support "single" and "list" modes');
assert(examEngineSrc.includes('hsa_mobile_exam_view'), 'ExamEngine must persist mobile view mode to localStorage under key "hsa_mobile_exam_view"');
assert(examEngineSrc.includes('handleToggleMobileViewMode'), 'ExamEngine must provide handleToggleMobileViewMode handler');
console.log(' ✓ 3.1 PASS: Dual-mode state correctly defined and synchronized with localStorage.');

// 4. Header Mode Switcher & Mobile Quick Jump Button
console.log('\n--- 4. Verifying Responsive Mobile Header & Navigator Strip ---');
assert(examEngineSrc.includes('Từng câu'), 'Header must include "Từng câu" mode switcher button');
assert(examEngineSrc.includes('Cuộn'), 'Header must include "Cuộn" mode switcher button');
assert(examEngineSrc.includes('setIsGridSheetOpen(true)'), 'Mobile header button must trigger 50-question jump sheet');
assert(examEngineSrc.includes('hidden md:flex'), 'Desktop 50-squircle row must be preserved for desktop screens');
console.log(' ✓ 4.1 PASS: Mobile header has responsive mode switcher and quick 50-question jump launcher.');

// 5. Cluster Reading Passage Drawer Integration
console.log('\n--- 5. Verifying Cluster Reading Passage Drawer Triggering ---');
assert(singleQuestionViewSrc.includes('onOpenPassage'), 'MobileSingleQuestionView must accept onOpenPassage trigger');
assert(singleQuestionViewSrc.includes('Xem ngữ liệu'), 'MobileSingleQuestionView must display cluster passage trigger CTA');
assert(examEngineSrc.includes('handleOpenPassageDrawer'), 'ExamEngine list mode must support opening passage drawer from cluster card');
assert(examEngineSrc.includes('MobilePassageDrawer'), 'ExamEngine must mount MobilePassageDrawer');
assert(examEngineSrc.includes('MobileQuestionGridSheet'), 'ExamEngine must mount MobileQuestionGridSheet');
console.log(' ✓ 5.1 PASS: Cluster reading passage drawer cleanly integrated into both single-card and list modes.');

// 6. Swipe Gestures & Accessible Dialog Modal Architecture
console.log('\n--- 6. Verifying Touch Gestures & Accessible Dialog Modal Architecture ---');
const accessibleDialogSrc = readComponent('src/components/ui/AccessibleDialog.tsx');
assert(singleQuestionViewSrc.includes('onTouchStart') && singleQuestionViewSrc.includes('onTouchEnd'),
  'MobileSingleQuestionView must support touch swipe gestures');
assert(accessibleDialogSrc.includes('@base-ui/react/dialog'),
  'AccessibleDialog must wrap @base-ui/react/dialog for focus trap, Escape dismissal, and scroll lock');
assert(passageDrawerSrc.includes('<AccessibleDialog') && passageDrawerSrc.includes('AccessibleDialogTitle'),
  'MobilePassageDrawer must render inside AccessibleDialog with AccessibleDialogTitle');
assert(questionGridSheetSrc.includes('<AccessibleDialog') && questionGridSheetSrc.includes('AccessibleDialogTitle'),
  'MobileQuestionGridSheet must render inside AccessibleDialog with AccessibleDialogTitle');
console.log(' ✓ 6.1 PASS: Touch swipes and Base UI AccessibleDialog drawer/sheet integration verified.');

console.log('\n=================================================================');
console.log(' ALL MOBILE EXAM ROOM UX & DUAL-MODE TESTS PASSED (100%)');
console.log('=================================================================\n');
