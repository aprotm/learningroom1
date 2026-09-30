/**
 * OCR Question Bank Import Adapter Script (Handles Array and Object formats)
 * Reads all extracted exams from E:/testcapture/Trich_Xuat_De_Thi_AI and imports into question_bank.json
 */
const fs = require("fs");
const path = require("path");

const OCR_ROOT = "E:/testcapture/Trich_Xuat_De_Thi_AI";
const TARGET_QB = path.join(__dirname, "../src/data/db/question_bank.json");

function walkSync(dir) {
  let results = [];
  try {
    const list = fs.readdirSync(dir);
    for (const file of list) {
      const full = path.join(dir, file);
      const stat = fs.statSync(full);
      if (stat.isDirectory()) {
        results = results.concat(walkSync(full));
      } else if (file.endsWith("Bank.json")) {
        results.push(full);
      }
    }
  } catch (err) {
    console.error("Error reading directory:", dir, err.message);
  }
  return results;
}

function stripDiacritics(str) {
  return (str || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase();
}

function inferSection(filePath) {
  const clean = stripDiacritics(filePath);
  if (clean.includes("khoa hoc")) return "science";
  if (clean.includes("tieng anh")) return "english";
  if (clean.includes("dinh luong") || clean.includes("toan")) return "quantitative";
  if (clean.includes("dinh tinh") || clean.includes("van")) return "qualitative";
  return "quantitative";
}

function inferSubject(filePath, text = "") {
  const clean = stripDiacritics(filePath);
  const cleanText = stripDiacritics(text);

  if (clean.includes("khoa hoc")) {
    if (clean.includes("vat ly") || cleanText.includes("dao dong") || cleanText.includes("van toc") || cleanText.includes("dien tro")) return "Vật lí";
    if (clean.includes("hoa hoc") || cleanText.includes("mol") || cleanText.includes("axit") || cleanText.includes("chat beo")) return "Hóa học";
    if (clean.includes("sinh hoc") || cleanText.includes("nhiem sac the") || cleanText.includes("alen") || cleanText.includes("gen")) return "Sinh học";
    if (clean.includes("lich su") || cleanText.includes("cach mang") || cleanText.includes("chien dich") || cleanText.includes("hiep dinh")) return "Lịch sử";
    if (clean.includes("dia li") || cleanText.includes("khi hau") || cleanText.includes("dong bang") || cleanText.includes("atlat")) return "Địa lí";
    return "Khoa học";
  }

  if (clean.includes("tieng anh")) return "Tiếng Anh";
  if (clean.includes("dinh luong") || clean.includes("toan")) return "Toán học";
  if (clean.includes("dinh tinh") || clean.includes("van")) return "Ngữ văn";

  return "Tổng hợp";
}

function normalizeFingerprint(section, text) {
  return `${section}__${(text || "").toLowerCase().replace(/\s+/g, " ").trim()}`;
}

async function runImport() {
  console.log("Scanning OCR files from:", OCR_ROOT);
  const files = walkSync(OCR_ROOT);
  console.log(`Found ${files.length} Bank JSON files.`);

  // Load existing questions
  let existing = [];
  if (fs.existsSync(TARGET_QB)) {
    existing = JSON.parse(fs.readFileSync(TARGET_QB, "utf-8"));
  }
  console.log(`Current questions in bank before import: ${existing.length}`);

  const existingFps = new Set();
  const retained = [];

  // Retain non-ocr questions
  for (const q of existing) {
    if (!q.id.startsWith("bq-ocr-")) {
      const fp = normalizeFingerprint(q.section, q.text);
      if (!existingFps.has(fp)) {
        existingFps.add(fp);
        retained.push(q);
      }
    }
  }
  console.log(`Retained seed questions: ${retained.length}`);

  let addedCount = 0;
  let skippedCount = 0;

  for (const f of files) {
    try {
      const raw = fs.readFileSync(f, "utf-8");
      const parsed = JSON.parse(raw);
      const list = Array.isArray(parsed) ? parsed : (parsed.questions || []);

      if (!Array.isArray(list) || list.length === 0) continue;

      const section = inferSection(f);

      for (const item of list) {
        const text = (item.content || item.text || "").trim();
        if (!text || text.length < 5) continue;

        const fp = normalizeFingerprint(section, text);
        if (existingFps.has(fp)) {
          skippedCount++;
          continue;
        }

        const subject = inferSubject(f, text);
        let options = undefined;
        let correctAnswerId = "";

        if (Array.isArray(item.options) && item.options.length > 0) {
          options = item.options.map((opt, idx) => ({
            id: (opt.key || opt.id || `opt_${idx + 1}`).toLowerCase(),
            text: opt.text || "",
          }));

          const rawCorrect = (item.correct_option || item.correctAnswerId || item.correctAnswer || item.correct_answer || "").trim().toLowerCase();
          correctAnswerId = rawCorrect || (options[0] ? options[0].id : "");
        } else {
          correctAnswerId = (item.correct_option || item.correctAnswerId || item.correctAnswer || "").trim();
        }

        const newQ = {
          id: `bq-ocr-${section.substring(0, 4)}-${item.id || Date.now() + "-" + Math.random().toString(36).substring(2, 7)}`,
          section,
          subject,
          topic: item.topic || subject,
          type: options && options.length > 0 ? "multiple-choice" : "fill-in-the-blank",
          text,
          options,
          correctAnswerId,
          explanation: item.explanation || "",
          groupId: item.group_id || item.groupId || undefined,
          groupRange: item.group_range || item.groupRange || undefined,
          groupInstruction: item.group_instruction || item.groupInstruction || undefined,
          sharedPassage: item.shared_passage || item.sharedPassage || undefined,
          isGroup: Boolean(item.shared_passage || item.sharedPassage || item.group_id || item.groupId),
          difficulty: 2,
          validationStatus: "validated",
          version: 1,
          qualityScore: 85,
          source: path.basename(f),
          createdAt: new Date().toISOString(),
        };

        retained.push(newQ);
        existingFps.add(fp);
        addedCount++;
      }
    } catch (err) {
      console.error("Error reading file:", f, err.message);
    }
  }

  console.log(`\nImport complete!`);
  console.log(`Added: ${addedCount} new OCR questions.`);
  console.log(`Skipped: ${skippedCount} duplicates.`);
  console.log(`Total questions in bank now: ${retained.length}`);

  // Summary by section
  const breakdown = {};
  for (const q of retained) {
    breakdown[q.section] = (breakdown[q.section] || 0) + 1;
  }
  console.log("Breakdown by section:", breakdown);

  fs.writeFileSync(TARGET_QB, JSON.stringify(retained, null, 2), "utf-8");
  console.log(`Saved successfully to ${TARGET_QB}`);
}

runImport();
