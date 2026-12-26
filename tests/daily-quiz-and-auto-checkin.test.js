import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

test("Daily Quiz, Auto Check-In & Mobile UX Suite", async (t) => {
  const homeQuizPath = path.resolve(process.cwd(), "src/components/home/CleanTechHomePage.tsx");
  const streakPath = path.resolve(process.cwd(), "src/components/home/StudentActivityStreakCard.tsx");
  const adminHeaderPath = path.resolve(process.cwd(), "src/components/admin/AdminHeader.tsx");

  await t.test("1. CleanTechHomePage daily quiz uses standard subject names instead of Sơ đồ V / Tiệm cận", () => {
    assert.ok(fs.existsSync(homeQuizPath), "CleanTechHomePage.tsx must exist");
    const content = fs.readFileSync(homeQuizPath, "utf-8");

    // Must NOT contain old hardcoded topic tabs
    assert.ok(!content.includes('"1. Sơ đồ V"'), "Must remove '1. Sơ đồ V' tab name");
    assert.ok(!content.includes('"2. Tiệm cận"'), "Must remove '2. Tiệm cận' tab name");

    // Must contain standard HSA subjects
    assert.ok(content.includes('"Toán"') || content.includes("Toán học"), "Must support Toán subject tab");
    assert.ok(content.includes("Ngữ văn"), "Must support Ngữ văn subject");
    assert.ok(content.includes("Khoa học") && content.includes("Tiếng Anh"), "Must support Khoa học and Tiếng Anh subjects");
  });

  await t.test("2. Daily Quiz rotates every day across active week schedule", () => {
    const dailyServiceContent = fs.readFileSync(path.resolve(process.cwd(), "src/lib/dailyQuizTypes.ts"), "utf-8");
    const homeContent = fs.readFileSync(homeQuizPath, "utf-8");

    assert.ok(dailyServiceContent.includes("getScheduledScienceSubject"), "Must expose getScheduledScienceSubject for weekly rotation");
    assert.ok(homeContent.includes("todayLabel") || homeContent.includes("new Date"), "Must display today's scheduled quiz context");
  });

  await t.test("3. Auto check-in is triggered on correct answer and manual check-in button is removed", () => {
    const homeContent = fs.readFileSync(homeQuizPath, "utf-8");
    const streakContent = fs.readFileSync(streakPath, "utf-8");

    // CleanTechHomePage triggers auto checkin
    assert.ok(homeContent.includes("STREAK_STORAGE_KEY"), "Home quiz must access streak storage");
    assert.ok(homeContent.includes("hsa_streak_updated"), "Home quiz must dispatch hsa_streak_updated event");
    assert.ok(homeContent.includes("showCelebration"), "Home quiz must show calm academic confirmation on correct answer");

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
