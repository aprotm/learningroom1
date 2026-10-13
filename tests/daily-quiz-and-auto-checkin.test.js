import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

test("Daily Quiz, Auto Check-In & Mobile UX Suite", async (t) => {
  const teaserPath = path.resolve(process.cwd(), "src/components/home/InteractiveHeroTeaser.tsx");
  const streakPath = path.resolve(process.cwd(), "src/components/home/StudentActivityStreakCard.tsx");
  const adminHeaderPath = path.resolve(process.cwd(), "src/components/admin/AdminHeader.tsx");

  await t.test("1. InteractiveHeroTeaser uses standard subject names instead of Sơ đồ V / Tiệm cận", () => {
    assert.ok(fs.existsSync(teaserPath), "InteractiveHeroTeaser.tsx must exist");
    const content = fs.readFileSync(teaserPath, "utf-8");

    // Must NOT contain old hardcoded topic tabs
    assert.ok(!content.includes('"1. Sơ đồ V"'), "Must remove '1. Sơ đồ V' tab name");
    assert.ok(!content.includes('"2. Tiệm cận"'), "Must remove '2. Tiệm cận' tab name");

    // Must contain standard HSA subjects
    assert.ok(content.includes("Toán học"), "Must support Toán học subject");
    assert.ok(content.includes("Ngữ văn"), "Must support Ngữ văn subject");
    assert.ok(content.includes("Tiếng Anh & Khoa học") || content.includes("Khoa học & Tiếng Anh"), "Must support Tiếng Anh / Khoa học subject");
  });

  await t.test("2. Daily Quiz rotates every day (WEEKLY_QUIZ_SCHEDULE)", () => {
    const content = fs.readFileSync(teaserPath, "utf-8");

    assert.ok(content.includes("WEEKLY_QUIZ_SCHEDULE"), "Must have weekly schedule rotation dictionary");
    assert.ok(content.includes("dayOfWeek"), "Must calculate day of week for dynamic daily rotation");
    assert.ok(content.includes("todayFormatted"), "Must format current date to display today's quiz");
  });

  await t.test("3. Auto check-in is triggered on correct answer and manual check-in button is removed", () => {
    const teaserContent = fs.readFileSync(teaserPath, "utf-8");
    const streakContent = fs.readFileSync(streakPath, "utf-8");

    // Teaser triggers auto checkin
    assert.ok(teaserContent.includes("STREAK_STORAGE_KEY"), "Teaser must access streak storage");
    assert.ok(teaserContent.includes("hsa_streak_updated"), "Teaser must dispatch hsa_streak_updated event");
    assert.ok(teaserContent.includes("celebrationStreak"), "Teaser must show celebration toast on correct answer");

    // StreakCard replaces manual button with auto-checkin prompt
    assert.ok(!streakContent.includes("onClick={handleCheckIn}"), "StreakCard must NOT offer manual click-to-checkin button");
    assert.ok(streakContent.includes("Giải Quiz Ngày Để Tự Động Điểm Danh") || streakContent.includes("hero-section"), "StreakCard must direct user to Daily Quiz");
  });

  await t.test("4. AdminHeader has Mobile Navigation Drawer for remote control", () => {
    assert.ok(fs.existsSync(adminHeaderPath), "AdminHeader.tsx must exist");
    const content = fs.readFileSync(adminHeaderPath, "utf-8");

    assert.ok(content.includes("isMobileDrawerOpen"), "Must have isMobileDrawerOpen state");
    assert.ok(content.includes("md:hidden"), "Must have mobile hamburger toggle button");
    assert.ok(content.includes("Admin Remote"), "Must have Admin Remote drawer panel");
    assert.ok(content.includes("/admin/questions"), "Must provide remote link to questions bank");
    assert.ok(content.includes("/admin/exams"), "Must provide remote link to exams management");
  });
});
