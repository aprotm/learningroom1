import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_VIP_BANK_SETTINGS,
  filterExamPoolByVipPolicy,
  filterQuestionsByPool,
  isVipQuestion,
  normalizePoolFilter,
  parseVipBankSettings,
} from "../src/lib/vipBankPolicy.ts";

test("isVipQuestion recognizes explicit isVip, tier, BVIPK prefix, and honors explicit demotion", () => {
  assert.equal(isVipQuestion({ id: "BVIPK0001" }), true);
  assert.equal(isVipQuestion({ id: "BEMPK0010", isVip: true }), true);
  assert.equal(isVipQuestion({ id: "dinh-luong-01-q1", tier: "VIP" }), true);
  assert.equal(isVipQuestion({ id: "BEMPK0010" }), false);
  // Explicit admin demotion must override BVIPK* prefix & legacy tier
  assert.equal(isVipQuestion({ id: "BVIPK0001", isVip: false, tier: "VIP" }), false);
  assert.equal(isVipQuestion(null), false);
});

test("filterQuestionsByPool cleanly separates Kho Đề Tổng (standard) and Kho Đề VIP (vip)", () => {
  const sample = [
    { id: "BVIPK0001", isVip: true },
    { id: "BVIPK0002", isVip: false, tier: "STANDARD" }, // demoted by admin
    { id: "BEMPK0010" },
    { id: "dinh-luong-02-q1", isVip: true }, // promoted by admin
  ];

  const vip = filterQuestionsByPool(sample, "vip");
  const standard = filterQuestionsByPool(sample, "standard");
  const all = filterQuestionsByPool(sample, "all");

  assert.deepEqual(vip.map((q) => q.id), ["BVIPK0001", "dinh-luong-02-q1"]);
  assert.deepEqual(standard.map((q) => q.id), ["BVIPK0002", "BEMPK0010"]);
  assert.equal(vip.length + standard.length, all.length);
});

test("filterExamPoolByVipPolicy enforces Admin switch for normal exams and supports explicit override", () => {
  const pool = [
    { id: "BVIPK0001", isVip: true },
    { id: "BEMPK0001" },
    { id: "dinh-luong-01-q1" },
  ];

  // Default OFF: VIP questions excluded from normal exams
  assert.equal(DEFAULT_VIP_BANK_SETTINGS.allowVipInNormalExams, false);
  const whenOff = filterExamPoolByVipPolicy(pool, { allowVipInNormalExams: false });
  assert.deepEqual(whenOff.map((q) => q.id), ["BEMPK0001", "dinh-luong-01-q1"]);

  // Switch ON: VIP questions included in normal exams
  const whenOn = filterExamPoolByVipPolicy(pool, { allowVipInNormalExams: true });
  assert.deepEqual(whenOn.map((q) => q.id), ["BVIPK0001", "BEMPK0001", "dinh-luong-01-q1"]);

  // Explicit override
  const forcedOn = filterExamPoolByVipPolicy(pool, { allowVipInNormalExams: false }, true);
  assert.equal(forcedOn.length, 3);
  const forcedOff = filterExamPoolByVipPolicy(pool, { allowVipInNormalExams: true }, false);
  assert.equal(forcedOff.length, 2);
});

test("normalizePoolFilter and parseVipBankSettings safely handle invalid inputs", () => {
  assert.equal(normalizePoolFilter("vip"), "vip");
  assert.equal(normalizePoolFilter("standard"), "standard");
  assert.equal(normalizePoolFilter("all"), "all");
  assert.equal(normalizePoolFilter("invalid"), "all");
  assert.equal(normalizePoolFilter(undefined), "all");

  assert.deepEqual(parseVipBankSettings(null), DEFAULT_VIP_BANK_SETTINGS);
  const parsed = parseVipBankSettings({
    allowVipInNormalExams: true,
    updatedAt: "2027-01-02T00:00:00.000Z",
    updatedBy: "admin@hsaroom.vn",
  });
  assert.equal(parsed.allowVipInNormalExams, true);
  assert.equal(parsed.updatedBy, "admin@hsaroom.vn");
});
