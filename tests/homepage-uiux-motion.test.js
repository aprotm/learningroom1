import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const rootDir = fs.existsSync(path.resolve(process.cwd(), "src")) ? process.cwd() : path.resolve("E:/hsa-practice-platform");
const COMPONENT_PATH = path.resolve(rootDir, "src/components/home/CleanTechHomePage.tsx");

test("CleanTechHomePage UI/UX & Motion Integrity Suite", async (t) => {
  const content = fs.readFileSync(COMPONENT_PATH, "utf8");

  await t.test("1. framer-motion imports motion and AnimatePresence", () => {
    assert.match(
      content,
      /import\s+{[^}]*motion[^}]*AnimatePresence[^}]*}\s+from\s+["']framer-motion["']/,
      "Must import motion and AnimatePresence from framer-motion"
    );
  });

  await t.test("2. Daily Quiz Tabs have layoutId='activeDailyQuizTab' with spring physics", () => {
    assert.match(
      content,
      /layoutId=["']activeDailyQuizTab["']/,
      "Must contain layoutId='activeDailyQuizTab'"
    );
    assert.match(
      content,
      /stiffness:\s*400,\s*damping:\s*30/,
      "Must configure spring with stiffness: 400 and damping: 30"
    );
    assert.match(
      content,
      /min-h-\[44px\]/,
      "Tab buttons must have min-h-[44px] for touch target compliance"
    );
  });

  await t.test("3. Option Cards have whileTap micro-press, shake feedback, and spring pop icons", () => {
    assert.match(
      content,
      /whileTap={!isSubmitted\s*\?\s*{\s*scale:\s*0\.98\s*}\s*:\s*undefined}/,
      "Option buttons must have whileTap scale: 0.98 tactile press feedback"
    );
    assert.match(
      content,
      /x:\s*\[-4,\s*4,\s*-4,\s*4,\s*0\]/,
      "Option cards must have shake feedback on wrong choice"
    );
    assert.match(
      content,
      /initial={{\s*scale:\s*0,\s*rotate:\s*-45\s*}}/,
      "Correct answer icon CheckCircle2 must have initial scale: 0 and rotate: -45"
    );
    assert.match(
      content,
      /initial={{\s*scale:\s*0\s*}}/,
      "Wrong answer icon XCircle must pop in via AnimatePresence"
    );
  });

  await t.test("4. Floating celebration toast displays +20 XP on correct answer", () => {
    assert.match(
      content,
      /showCelebration/,
      "Must have showCelebration state"
    );
    assert.match(
      content,
      /\+20 XP · Điểm danh chuỗi thành công!/,
      "Celebration toast must display +20 XP and success copy"
    );
    assert.match(
      content,
      /Sparkles[^>]*animate-spin/,
      "Celebration toast must render animated Sparkles icon"
    );
  });

  await t.test("5. WCAG AA Contrast & Micro-typography compliance", () => {
    assert.doesNotMatch(
      content,
      /text-\[10px\]/,
      "CleanTechHomePage must not contain sub-12px text-[10px]"
    );
    assert.doesNotMatch(
      content,
      /text-\[11px\]/,
      "CleanTechHomePage must not contain sub-12px text-[11px]"
    );
    assert.doesNotMatch(
      content,
      /text-slate-400/,
      "CleanTechHomePage must not contain low-contrast text-slate-400"
    );
  });

  await t.test("6. Keyboard focus rings, primary CTAs, and reduced-motion MotionProvider", () => {
    assert.match(
      content,
      /focus-visible:ring-2\s+focus-visible:ring-(?:blue-600|\[#2563EB\])/,
      "Interactive buttons must have focus-visible rings"
    );
    assert.match(
      content,
      /bg-(?:blue-600\s+hover:bg-blue-700|\[#059669\]\s+hover:bg-\[#047857\])\s+text-white/,
      "CleanTechHomePage primary CTAs must use high-contrast white-on-solid styling"
    );

    const layoutContent = fs.readFileSync(path.resolve(rootDir, "src/app/layout.tsx"), "utf8");
    const motionProviderContent = fs.readFileSync(path.resolve(rootDir, "src/components/providers/MotionProvider.tsx"), "utf8");
    const scrollRevealContent = fs.readFileSync(path.resolve(rootDir, "src/components/ui/ScrollReveal.tsx"), "utf8");

    assert.match(layoutContent, /<MotionProvider>/, "RootLayout must wrap app in MotionProvider");
    assert.match(motionProviderContent, /reducedMotion=["']user["']/, "MotionProvider must set reducedMotion='user'");
    assert.match(scrollRevealContent, /initial={false}/, "ScrollReveal must set initial={false} to avoid SSR opacity:0 trap");
  });
});
