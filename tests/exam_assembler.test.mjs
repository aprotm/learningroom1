import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const assemblerPath = path.join(process.cwd(), "src", "lib", "examAssembler.ts");
const qbsPath = path.join(process.cwd(), "src", "lib", "questionBankService.ts");
const drillPath = path.join(process.cwd(), "src", "lib", "diagnosticDrillServer.ts");

test("examAssembler.ts exports pure blueprint-driven selection helpers", () => {
  const src = fs.readFileSync(assemblerPath, "utf8");
  assert.match(src, /export function pickStratifiedQuestions/);
  assert.match(src, /export function partitionClustersAndSingles/);
  assert.match(src, /export function resolveContextImageUrl/);
  assert.match(src, /export function renumberExamSections/);
  assert.match(src, /export function selectQuestionsForScienceSubject/);
});

test("generateRandomExam uses autoRemediateQuestion output, sequential assembly, and no Promise.all race", () => {
  const src = fs.readFileSync(qbsPath, "utf8");
  const genStart = src.indexOf("async generateRandomExam(");
  const genEnd = src.indexOf("async generateAndPublishExam(");
  assert.ok(genStart > 0 && genEnd > genStart);
  const genBody = src.slice(genStart, genEnd);

  // Must NOT use shared counter inside Promise.all
  assert.equal(genBody.includes("Promise.all("), false, "generateRandomExam must assemble sequentially");
  assert.match(genBody, /renumberExamSections\(assembledSections\)/);

  // Must actually push remediated question rather than discarding cleanItem
  assert.equal(genBody.includes("const cleanItem = autoRemediateQuestion(item)"), false);
  assert.match(genBody, /pool\.push\(autoRemediateQuestion\(rawQ\)/);

  // Must preserve sharedPassage when dissolving malformed clusters
  assert.match(genBody, /partitionClustersAndSingles\(pool, \[5\]\)/);

  // Must NOT duplicate firstQ.imageUrl onto shared passage contexts
  assert.equal(genBody.includes("imageUrl: firstQ.imageUrl"), false);
  assert.match(genBody, /resolveContextImageUrl\(firstQ\)/);

  // Must use science subject selector (preserves 3-Q clusters & Natural Science fill-in)
  assert.match(genBody, /selectQuestionsForScienceSubject\(pool, subKey, quota/);
});

test("generateTargetedPractice supports multi-section selection and stratified fallback", () => {
  const src = fs.readFileSync(drillPath, "utf8");
  assert.match(src, /pickStratifiedQuestions/);
  assert.match(src, /section\?: BankSection/);
  assert.match(src, /seenQuestionIds\?: string\[\]/);
});

test("live behavioral check of pickStratifiedQuestions, partitionClustersAndSingles, and renumberExamSections", async () => {
  const mod = await import("../src/lib/examAssembler.ts");

  // 1. Stratified topic balancing + unseen preference
  const pool = [
    ...Array.from({ length: 10 }, (_, i) => ({ id: `t1-${i}`, topic: "Hàm số" })),
    ...Array.from({ length: 4 }, (_, i) => ({ id: `t2-${i}`, topic: "Oxyz" })),
    ...Array.from({ length: 4 }, (_, i) => ({ id: `t3-${i}`, topic: "Xác suất" })),
  ];
  const seenIds = new Set(["t1-0", "t1-1", "t1-2"]);
  const usedIds = new Set();
  const picked = mod.pickStratifiedQuestions(pool, 6, { usedIds, seenIds, maxPerTopic: 2 });

  assert.equal(picked.length, 6);
  assert.equal(new Set(picked.map((q) => q.id)).size, 6, "no duplicate IDs");
  const topicCounts = new Map();
  for (const q of picked) {
    topicCounts.set(q.topic, (topicCounts.get(q.topic) || 0) + 1);
  }
  for (const [, c] of topicCounts.entries()) {
    assert.ok(c <= 2, `topic exceeded maxPerTopic=2 (got ${c})`);
  }
  assert.equal(
    picked.some((q) => seenIds.has(q.id)),
    false,
    "should prioritize unseen questions before seenIds"
  );

  // 2. Malformed cluster preserves sharedPassage
  const clusterPool = [
    {
      id: "grp-1-q1",
      groupId: "g-bad",
      text: "Ý chính của đoạn trích là gì?",
      sharedPassage: "Đây là ngữ liệu đọc hiểu quan trọng.",
      groupInstruction: "Đọc đoạn văn sau:",
    },
    {
      id: "grp-1-q2",
      groupId: "g-bad",
      text: "Từ 'quan trọng' thuộc từ loại nào?",
      sharedPassage: "Đây là ngữ liệu đọc hiểu quan trọng.",
    },
  ];
  const partitioned = mod.partitionClustersAndSingles(clusterPool, [5]);
  assert.equal(partitioned.validGroups.length, 0);
  assert.equal(partitioned.singles.length, 2);
  assert.match(partitioned.singles[0].text, /Đây là ngữ liệu đọc hiểu quan trọng/);
  assert.equal(partitioned.singles[0].groupId, undefined);

  // 3. Deterministic sequential renumbering across sections
  const renumbered = mod.renumberExamSections([
    { id: "s1", title: "P1", durationMinutes: 75, questions: [{ id: "a" }, { id: "b" }] },
    { id: "s2", title: "P2", durationMinutes: 60, questions: [{ id: "c" }, { id: "d" }] },
  ]);
  assert.deepEqual(
    renumbered.flatMap((s) => s.questions.map((q) => q.questionNumber)),
    [1, 2, 3, 4]
  );

  // 4. Science subject selection preserves 3-Q cluster and >= 1 fill-in for Natural Sciences
  const sciencePool = [
    { id: "p-g1", subject: "Vật lí", type: "multiple-choice", groupId: "pg", text: "Q1" },
    { id: "p-g2", subject: "Vật lí", type: "multiple-choice", groupId: "pg", text: "Q2" },
    { id: "p-g3", subject: "Vật lí", type: "multiple-choice", groupId: "pg", text: "Q3" },
    { id: "p-fib", subject: "Vật lí", type: "fill-in-the-blank", text: "Điền số" },
    ...Array.from({ length: 10 }, (_, i) => ({
      id: `p-s-${i}`,
      subject: "Vật lí",
      type: "multiple-choice",
      topic: `Chủ đề ${i % 4}`,
      text: `Đơn ${i}`,
    })),
  ];
  const sciUsed = new Set();
  const sciRes = mod.selectQuestionsForScienceSubject(sciencePool, "vat-li", 8, { usedIds: sciUsed });
  assert.equal(sciRes.groups.length, 1);
  assert.equal(sciRes.groups[0].length, 3);
  assert.equal(
    sciRes.singles.some((q) => q.type === "fill-in-the-blank"),
    true,
    "Natural science quota must include at least 1 fill-in-the-blank"
  );
  assert.equal(sciRes.groups.flat().length + sciRes.singles.length, 8);

  // 5. normalizeExamIntegrity renumbers duplicate/out-of-order STT and synthesizes missing contexts
  const messyExam = {
    id: "test-messy",
    title: "Messy Exam",
    durationMinutes: 195,
    sections: [
      {
        id: "sec-1",
        title: "P1",
        durationMinutes: 75,
        contexts: [],
        questions: [
          { id: "q1", questionNumber: 12, text: "A" },
          { id: "q2", questionNumber: 12, text: "B" },
        ],
      },
      {
        id: "sec-2",
        title: "P2",
        durationMinutes: 60,
        contexts: [],
        questions: [
          { id: "q3", questionNumber: 76, text: "C", contextId: "dangling_ctx", sharedPassage: "Đoạn đọc Nike" },
          { id: "q4", questionNumber: 74, text: "D", contextId: "dangling_ctx", sharedPassage: "Đoạn đọc Nike" },
        ],
      },
    ],
  };
  const normalized = mod.normalizeExamIntegrity(messyExam);
  assert.deepEqual(
    normalized.sections.flatMap((s) => s.questions.map((q) => q.questionNumber)),
    [1, 2, 3, 4],
    "normalizeExamIntegrity must assign strictly sequential 1..N questionNumber"
  );
  assert.equal(normalized.totalQuestions, 4);
  assert.equal(normalized.sections[1].contexts.length, 1);
  assert.equal(normalized.sections[1].questions[0].contextId, normalized.sections[1].contexts[0].id);
  assert.equal(normalized.sections[1].questions[1].contextId, normalized.sections[1].contexts[0].id);
});
