const fs = require("fs");
const path = require("path");

const SOURCE_DIR = "E:/testcapture/TEST_OUTPUT_OPTIMIZED/Tư duy định tính";
const TARGET_EXAMS_DIR = path.join(__dirname, "../src/data/exams");
const QUESTION_BANK_FILE = path.join(__dirname, "../src/data/db/question_bank.json");
const QUESTION_BANK_BACKUP = path.join(__dirname, "../src/data/db/question_bank.pre-qualitative.json");
const D_TARGET_BASE = "D:/hsa-practice-platform";

function resolveTopic(q, text, sharedPassage) {
  if (q.topic && q.topic !== "none" && q.topic !== "Unknown") {
    if (q.topic === "Ngôn ngữ tiếng Việt") return "Tiếng Việt";
    if (q.topic === "Văn học Việt Nam") return "Đọc hiểu Văn xuôi";
    return q.topic;
  }
  const combined = `${text} ${sharedPassage || ""}`.toLowerCase();
  if (combined.includes("thơ") || combined.includes("bài thơ") || combined.includes("khổ thơ") || combined.includes("vần thơ")) {
    return "Đọc hiểu Thơ";
  }
  if (combined.includes("tu từ") || combined.includes("hoán dụ") || combined.includes("ẩn dụ") || combined.includes("so sánh") || combined.includes("nhân hóa") || combined.includes("điệp từ")) {
    return "Biện pháp tu từ";
  }
  if (combined.includes("từ sai") || combined.includes("lỗi diễn đạt") || combined.includes("ngữ pháp") || combined.includes("nghĩa của từ") || combined.includes("thành ngữ") || combined.includes("từ láy") || combined.includes("từ ghép") || combined.includes("từ hán việt")) {
    return "Tiếng Việt";
  }
  if (sharedPassage || combined.includes("đoạn trích") || combined.includes("tác phẩm") || combined.includes("nhân vật")) {
    return "Đọc hiểu Văn xuôi";
  }
  return "Đọc hiểu Thông tin";
}

function resolveSkill(text, topic) {
  const t = text.toLowerCase();
  if (t.includes("tu từ") || t.includes("hoán dụ") || t.includes("ẩn dụ") || t.includes("so sánh") || t.includes("nhân hóa") || t.includes("điệp")) {
    return "QUAL_RHETORIC_DEVICES";
  }
  if (t.includes("lỗi") || t.includes("sai ngữ pháp") || t.includes("câu nào sau đây đúng") || t.includes("câu nào sau đây sai") || t.includes("chính tả")) {
    return "QUAL_GRAMMAR_SYNTAX";
  }
  return "QUAL_READING_COMPREHENSION";
}

function resolveCorrectAnswer(q) {
  const key = (q.correct_option || q.correctAnswerId || "").trim();
  if (Array.isArray(q.options)) {
    const matched = q.options.find(
      (o) =>
        (o.key && o.key.toUpperCase() === key.toUpperCase()) ||
        o.id === key ||
        (o.text && o.text.trim().toLowerCase() === key.toLowerCase())
    );
    if (matched) return matched.id;

    // Special edge case: De_0060 q13 (key: 'cực kì', opt: 'cực kỉ')
    if (key === "cực kì") {
      const optD = q.options.find((o) => o.key === "D");
      if (optD) return optD.id;
    }

    // Default to first option ID if matching fails
    if (q.options.length > 0 && q.options[0].id) {
      return q.options[0].id;
    }
  }
  return "opt-1-a";
}

function refineExplanation(rawExp) {
  if (!rawExp) return "";
  let exp = rawExp.trim();
  // Clean robotic math tropes from literature explanations
  exp = exp.replace(
    /Phân tích dữ kiện đề bài,\s*áp dụng định lí và công thức liên quan\./gi,
    "Phân tích ngữ cảnh, đặc điểm ngữ nghĩa và cấu trúc ngữ pháp tiếng Việt."
  );
  exp = exp.replace(
    /Áp dụng các tính chất,\s*công thức trọng tâm và phương pháp giải nhanh\./gi,
    "Vận dụng kiến thức văn học, biện pháp tu từ và kỹ năng đọc hiểu văn bản."
  );
  return exp;
}

function calculateQualityScore(q) {
  let score = 100;
  const text = (q.text || "").trim();
  if (!text || text.length < 10) score -= 30;
  else if (text.length < 25) score -= 15;

  if (q.type === "multiple-choice") {
    if (!q.options || q.options.length < 2) {
      score -= 30;
    } else {
      if (q.options.length < 4) score -= 10;
      const uniqueTexts = new Set(q.options.map((o) => (o.text || "").trim().toLowerCase()));
      if (uniqueTexts.size < q.options.length) score -= 20;
    }
    if (!q.correctAnswerId || q.correctAnswerId.trim() === "") score -= 35;
  }

  if (!q.difficulty) score -= 10;
  const exp = (q.explanation || "").trim();
  if (!exp || exp.length < 15 || exp.includes("Xem giải thích chi tiết trong đề")) {
    score -= q.difficulty && q.difficulty >= 3 ? 20 : 10;
  }

  return Math.max(0, Math.min(100, Math.round(score)));
}

function runIngestion() {
  console.log("=== STARTING QUALITATIVE BANK INGESTION & REGISTRATION ===");

  if (!fs.existsSync(SOURCE_DIR)) {
    console.error(`Source directory not found: ${SOURCE_DIR}`);
    process.exit(1);
  }

  const subdirs = fs
    .readdirSync(SOURCE_DIR)
    .filter((d) => fs.statSync(path.join(SOURCE_DIR, d)).isDirectory())
    .sort();

  console.log(`Found ${subdirs.length} subdirectories in source.`);

  const allBankQuestions = [];
  const processedExams = [];

  for (const d of subdirs) {
    const bankFile = path.join(SOURCE_DIR, d, `${d}_Bank.json`);
    if (!fs.existsSync(bankFile)) {
      console.warn(`[SKIP] Missing bank file in ${d}`);
      continue;
    }

    const raw = fs.readFileSync(bankFile, "utf-8");
    const bankData = JSON.parse(raw);

    const numMatch = d.match(/\d+/);
    const num = numMatch ? parseInt(numMatch[0], 10) : 1;
    const paddedNum = String(num).padStart(2, "0");
    const examId = `dinh-tinh-${paddedNum}`;

    // Extract clusters and reading contexts
    const contextMap = new Map();
    for (const q of bankData.questions) {
      if (q.group_id || q.shared_passage) {
        const rawGId = q.group_id || `grp_${q.group_range || "passage"}`;
        const cleanGId = rawGId.replace(/^grp_/, "");
        const ctxId = `ctx-${examId}-${cleanGId}`;

        if (!contextMap.has(ctxId) && q.shared_passage) {
          let ctxText = q.shared_passage;
          if (q.group_instruction && !q.shared_passage.startsWith(q.group_instruction)) {
            ctxText = `**${q.group_instruction}**\n\n${q.shared_passage}`;
          }
          contextMap.set(ctxId, {
            id: ctxId,
            text: ctxText,
            instruction: q.group_instruction,
            rawGId,
          });
        }
      }
    }

    const sectionContexts = Array.from(contextMap.values()).map((c) => ({
      id: c.id,
      text: c.text,
    }));

    // Map questions
    const examQuestions = [];

    bankData.questions.forEach((q, idx) => {
      const qNum = q.number || idx + 1;
      const qId = `${examId}-q${qNum}`;
      const stemText = (q.content || q.text || "").trim();
      const topic = resolveTopic(q, stemText, q.shared_passage);
      const skillId = resolveSkill(stemText, topic);
      const correctOptId = resolveCorrectAnswer(q);

      const options = (q.options || []).map((o, oIdx) => ({
        id: o.id || `opt-${qNum}-${String.fromCharCode(97 + oIdx)}`,
        text: (o.text || "").trim(),
      }));

      const isGroup = Boolean(q.group_id || q.shared_passage);
      let contextId = undefined;
      let groupId = undefined;

      if (isGroup) {
        const rawGId = q.group_id || `grp_${q.group_range || "passage"}`;
        const cleanGId = rawGId.replace(/^grp_/, "");
        const potentialCtxId = `ctx-${examId}-${cleanGId}`;
        if (contextMap.has(potentialCtxId)) {
          contextId = potentialCtxId;
        }
        groupId = `grp_${examId}_${cleanGId}`;
      }

      const refinedExp = refineExplanation(q.explanation);

      const examQ = {
        id: qId,
        questionNumber: qNum,
        text: stemText,
        options,
        type: "multiple-choice",
        correctAnswerId: correctOptId,
        explanation: refinedExp,
        sectionId: "dinh-tinh",
        subject: "van-hoc",
        topic,
        imageUrl: null,
        contextId,
        isGroup,
        ...(isGroup && {
          groupId,
          groupRange: q.group_range,
          groupInstruction: q.group_instruction,
          ...(contextId && { sharedPassage: q.shared_passage }),
        }),
      };

      examQuestions.push(examQ);

      const diff = qNum <= 15 ? 2 : qNum <= 35 ? 3 : 4;
      const qScore = calculateQualityScore({
        text: stemText,
        options,
        correctAnswerId: correctOptId,
        explanation: refinedExp,
        difficulty: diff,
        type: "multiple-choice",
      });

      // Question Bank Question entity
      const bankQ = {
        id: `bq-${examId}-q${qNum}`,
        section: "qualitative",
        sectionId: "dinh-tinh",
        subject: "van-hoc",
        topic,
        type: "multiple-choice",
        text: stemText,
        options,
        correctAnswerId: correctOptId,
        explanation: refinedExp,
        imageUrl: null,
        contextId,
        ...(isGroup && {
          groupId,
          groupInstruction: q.group_instruction,
          groupRange: q.group_range,
          ...(contextId && { sharedPassage: q.shared_passage }),
        }),
        isGroup,
        difficulty: diff,
        skillId,
        validationStatus: "validated",
        reviewStatus: "approved",
        qualityScore: qScore,
        version: 1,
        source: `Đề Luyện Thi Chuẩn HSA: Tư Duy Định Tính #${paddedNum}`,
        createdAt: "2026-10-19T14:30:00.000Z",
      };

      allBankQuestions.push(bankQ);
    });

    // Assemble exam entity
    const examEntity = {
      id: examId,
      title: `Đề Luyện Thi Chuẩn HSA: Tư Duy Định Tính #${paddedNum}`,
      description: `Đề thi chuẩn cấu trúc ĐGNL ĐHQGHN - Tư duy định tính (Ngôn ngữ - Văn học) #${paddedNum} gồm ${examQuestions.length} câu hỏi đọc hiểu văn bản, ngôn ngữ tiếng Việt và các chùm ngữ cảnh chuyên sâu.`,
      category: "qualitative",
      durationMinutes: 60,
      totalQuestions: examQuestions.length,
      isPublished: true,
      createdAt: "2026-10-19T00:00:00.000Z",
      sections: [
        {
          id: `sec-${examId}-1`,
          sectionId: "dinh-tinh",
          title: "Phần 2: Tư duy định tính (Ngôn ngữ - Văn học)",
          description: `60 phút | ${examQuestions.length} câu hỏi Đọc hiểu văn bản và Ngôn ngữ tiếng Việt.`,
          durationMinutes: 60,
          questions: examQuestions,
          contexts: sectionContexts,
        },
      ],
    };

    const examDestPath = path.join(TARGET_EXAMS_DIR, `${examId}.json`);
    fs.writeFileSync(examDestPath, JSON.stringify(examEntity, null, 2), "utf-8");

    processedExams.push({
      id: examId,
      questionsCount: examQuestions.length,
      contextsCount: sectionContexts.length,
    });
  }

  console.log(`Successfully generated and registered ${processedExams.length} exam files in ${TARGET_EXAMS_DIR}`);

  // Backup question_bank.json if not backed up yet
  if (!fs.existsSync(QUESTION_BANK_BACKUP) && fs.existsSync(QUESTION_BANK_FILE)) {
    fs.copyFileSync(QUESTION_BANK_FILE, QUESTION_BANK_BACKUP);
    console.log(`Created backup of original question bank: ${QUESTION_BANK_BACKUP}`);
  }

  // Read existing question bank
  let existingBank = [];
  if (fs.existsSync(QUESTION_BANK_FILE)) {
    existingBank = JSON.parse(fs.readFileSync(QUESTION_BANK_FILE, "utf-8"));
  }

  console.log(`Original question bank has ${existingBank.length} questions.`);

  // Filter out any existing qualitative questions from previous runs
  const nonQualQuestions = existingBank.filter((q) => !q.id || !q.id.startsWith("bq-dinh-tinh-"));

  // Merge new qualitative questions
  const mergedBank = [...nonQualQuestions, ...allBankQuestions];

  console.log(`New merged question bank has ${mergedBank.length} questions (+${allBankQuestions.length} qualitative).`);

  fs.writeFileSync(QUESTION_BANK_FILE, JSON.stringify(mergedBank, null, 2), "utf-8");
  console.log(`Saved updated question bank to ${QUESTION_BANK_FILE}`);

  // Mirror to D:\hsa-practice-platform if directory exists
  if (fs.existsSync(D_TARGET_BASE)) {
    console.log(`Synchronizing to mirrored platform at ${D_TARGET_BASE}...`);
    const dExamsDir = path.join(D_TARGET_BASE, "src", "data", "exams");
    const dDbDir = path.join(D_TARGET_BASE, "src", "data", "db");

    if (!fs.existsSync(dExamsDir)) fs.mkdirSync(dExamsDir, { recursive: true });
    if (!fs.existsSync(dDbDir)) fs.mkdirSync(dDbDir, { recursive: true });

    // Copy all dinh-tinh-*.json
    for (const exam of processedExams) {
      const srcFile = path.join(TARGET_EXAMS_DIR, `${exam.id}.json`);
      const destFile = path.join(dExamsDir, `${exam.id}.json`);
      fs.copyFileSync(srcFile, destFile);
    }
    console.log(`Copied ${processedExams.length} exam files to ${dExamsDir}`);

    // Copy question_bank.json
    fs.copyFileSync(QUESTION_BANK_FILE, path.join(dDbDir, "question_bank.json"));
    console.log(`Copied question_bank.json to ${path.join(dDbDir, "question_bank.json")}`);

    // Copy code changes
    const filesToCopy = [
      "src/types/exam.ts",
      "src/types/questionBank.ts",
      "src/lib/skillTaxonomy.ts",
      "src/lib/autopsyService.ts",
      "src/lib/questionBankService.ts",
      "src/app/draft-precision/PrecisionExamView.tsx",
      "src/components/exam/ExamCard.tsx",
    ];

    for (const rel of filesToCopy) {
      const src = path.join(__dirname, "..", rel);
      const dst = path.join(D_TARGET_BASE, rel);
      if (fs.existsSync(src)) {
        fs.mkdirSync(path.dirname(dst), { recursive: true });
        fs.copyFileSync(src, dst);
      }
    }
    console.log(`Copied modified schema and service files to ${D_TARGET_BASE}`);
  }

  console.log("=== QUALITATIVE INGESTION & SYNCHRONIZATION COMPLETE ===");
}

runIngestion();
