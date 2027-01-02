import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");

test("motionTokens.ts defines UIArc-calibrated spring presets", () => {
  const src = read("src/lib/motionTokens.ts");
  for (const key of ["press:", "morph:", "smooth:", "roll:"]) {
    assert.ok(src.includes(key), `Missing spring preset ${key}`);
  }
});

test("Button preserves focus during loading via aria-busy + aria-disabled and guards popup anchors", () => {
  const src = read("src/components/ui/button.tsx");
  assert.ok(src.includes("loading?: boolean"), "Button must expose loading prop");
  assert.ok(src.includes("aria-busy={loading || undefined}"), "Button must set aria-busy while loading");
  assert.ok(src.includes("aria-disabled={loading || disabled || undefined}"), "Button must set aria-disabled while loading");
  assert.ok(src.includes("not-aria-[haspopup]"), "Button must guard popup anchors against press scale");
  assert.ok(src.includes("motion-reduce:active:scale-100"), "Button must honor prefers-reduced-motion");
});

test("SegmentedTabs provides LayoutGroup shared pill, ARIA tablist keyboard nav, and reduced motion", () => {
  const src = read("src/components/ui/segmented-tabs.tsx");
  assert.ok(src.includes("LayoutGroup"), "SegmentedTabs must scope layoutId with LayoutGroup");
  assert.ok(src.includes('layoutId="segmented-tabs-pill"'), "SegmentedTabs must render shared pill");
  assert.ok(src.includes('role="tablist"') && src.includes('role="tab"'), "SegmentedTabs must expose ARIA tab roles");
  assert.ok(src.includes("ArrowRight") && src.includes("ArrowLeft"), "SegmentedTabs must support arrow keys");
  assert.ok(src.includes("useReducedMotion"), "SegmentedTabs must honor reduced motion");
});

test("Progress uses GPU translateX spring fill and supports emerald 100% completion check", () => {
  const src = read("src/components/ui/progress.tsx");
  assert.ok(src.includes("percentage - 100"), "ProgressIndicator must animate via translateX");
  assert.ok(src.includes("showCompletionCheck"), "Progress must support completion check prop");
  assert.ok(src.includes("useReducedMotion"), "Progress must honor reduced motion");
});

test("Accordion provides smooth spring height reveal, ARIA controls, and reduced motion", () => {
  const src = read("src/components/ui/accordion.tsx");
  assert.ok(src.includes("AnimatePresence"), "Accordion must animate expand/collapse");
  assert.ok(src.includes("aria-expanded={isOpen}"), "Accordion must bind aria-expanded");
  assert.ok(src.includes("aria-controls={panelId}"), "Accordion must bind aria-controls");
  assert.ok(src.includes("useReducedMotion"), "Accordion must honor reduced motion");
});

test("ExamHub integrates SegmentedTabs and Timer integrates RollingDigit with reduced motion", () => {
  const hub = read("src/components/exam/HsaSectionExamHub.tsx");
  assert.ok(hub.includes("SegmentedTabs"), "HsaSectionExamHub must use SegmentedTabs");
  const timer = read("src/components/exam/Timer.tsx");
  assert.ok(timer.includes("RollingDigit"), "Timer must render RollingDigit");
  assert.ok(timer.includes("useReducedMotion"), "Timer must honor reduced motion");
});
