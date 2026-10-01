/**
 * Test Suite: Ingestion Gate & Answer Key Leak Scanner
 * 
 * Verifies Phase 1 of HSA Master Core Architecture:
 * - MUST-1: 5 Strict Ingestion Gates (Count, Zero Failed, 2-Way Images, SHA-256 Manifest, Schema v2)
 * - MUST-2: Answer Key Leak Scanner (Red/Green highlight & circle detection)
 * - Quarantined items and rejection when any gate fails
 */

const assert = require("assert");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

console.log("=== RUNNING INGESTION GATE & ANSWER KEY LEAK SCANNER TEST SUITE ===\n");

// --- Helper: SHA-256 Hash ---
function computeSha256(data) {
  return crypto.createHash("sha256").update(data).digest("hex");
}

// --- Domain Logic: Answer Key Leak Scanner ---
class AnswerLeakScanner {
  static RED_THRESHOLD = 0.005;
  static GREEN_THRESHOLD = 0.005;

  static scanImageBuffer(buffer, filename) {
    if (!buffer || buffer.length < 32) {
      return {
        hasLeakSuspect: false,
        confidence: 0,
        details: "Buffer rỗng hoặc không đủ kích thước header ảnh",
      };
    }

    let redPixelCount = 0;
    let greenPixelCount = 0;
    let totalSamples = 0;

    const step = 4;
    const len = buffer.length - 3;

    for (let i = 16; i < len; i += step) {
      const r = buffer[i];
      const g = buffer[i + 1];
      const b = buffer[i + 2];

      const isNearWhite = r > 235 && g > 235 && b > 235;
      const isNearBlack = r < 45 && g < 45 && b < 45;
      const isGray = Math.abs(r - g) < 15 && Math.abs(g - b) < 15;

      if (!isNearWhite && !isNearBlack && !isGray) {
        totalSamples++;

        if (r > 180 && g < 70 && b < 70) {
          redPixelCount++;
        }

        if (g > 160 && r < 80 && b < 80) {
          greenPixelCount++;
        }
      }
    }

    if (totalSamples < 50) {
      return {
        hasLeakSuspect: false,
        confidence: 0,
        details: "Ảnh đơn sắc hoặc không phát hiện vùng màu nổi",
      };
    }

    const redRatio = redPixelCount / totalSamples;
    const greenRatio = greenPixelCount / totalSamples;

    if (redRatio >= this.RED_THRESHOLD) {
      return {
        hasLeakSuspect: true,
        colorDetected: "red",
        confidence: Math.min(1, Math.round(redRatio * 100) / 10),
        details: `Phát hiện viền hoặc khoanh đỏ nghi vấn đánh dấu đáp án (${(redRatio * 100).toFixed(2)}% pixel nổi)`,
      };
    }

    if (greenRatio >= this.GREEN_THRESHOLD) {
      return {
        hasLeakSuspect: true,
        colorDetected: "green",
        confidence: Math.min(1, Math.round(greenRatio * 100) / 10),
        details: `Phát hiện viền hoặc tick xanh lá nghi vấn đánh dấu đáp án (${(greenRatio * 100).toFixed(2)}% pixel nổi)`,
      };
    }

    return {
      hasLeakSuspect: false,
      confidence: 0,
      details: "Hình ảnh sạch, không có dấu hiệu tô/khoanh đáp án",
    };
  }
}

// --- Domain Logic: Ingestion Gate Service ---
class IngestionGateService {
  static extractReferencedImages(question) {
    const urls = [];

    if (question.imageUrl && typeof question.imageUrl === "string") {
      urls.push(question.imageUrl);
    }

    const mdImgRegex = /!\[.*?\]\((.*?)\)/g;
    let match;
    if (question.text && typeof question.text === "string") {
      while ((match = mdImgRegex.exec(question.text)) !== null) {
        if (match[1]) urls.push(match[1]);
      }
    }

    if (question.explanation && typeof question.explanation === "string") {
      while ((match = mdImgRegex.exec(question.explanation)) !== null) {
        if (match[1]) urls.push(match[1]);
      }
    }

    if (Array.isArray(question.options)) {
      question.options.forEach((opt) => {
        if (opt.image && opt.image.url) {
          urls.push(opt.image.url);
        }
      });
    }

    return urls.map((u) => (u.startsWith("/") ? u.slice(1) : u));
  }

  static validatePackage(pkg) {
    const { manifest, examBank, imagesDir, imageBuffers } = pkg;
    const targetCount = manifest.targetExamType === "full_150" ? 150 : 50;
    const actualCount = Array.isArray(examBank) ? examBank.length : 0;
    const quarantinedItems = [];

    // Gate 1: Count Invariant
    const countPassed = actualCount === targetCount;
    if (!countPassed) {
      quarantinedItems.push({
        id: "PACKAGE_COUNT_ERROR",
        reason: "COUNT_MISMATCH",
        description: `Số lượng câu hỏi không khớp: Yêu cầu chuẩn ${targetCount} câu, nhận được ${actualCount} câu`,
      });
    }

    // Gate 2: Zero Failed Elements
    const failedPattern = /FAILED_|ERR_|UNPARSED_|NaN|undefined/i;
    let failedElementsFound = 0;
    examBank.forEach((q, idx) => {
      const serialized = JSON.stringify(q);
      if (failedPattern.test(serialized)) {
        failedElementsFound++;
        quarantinedItems.push({
          id: q.id || `q_index_${idx}`,
          reason: "FAILED_ELEMENT_FOUND",
          description: `Phát hiện dấu hiệu lỗi trích xuất (FAILED_*, ERR_*, NaN...) trong câu ${idx + 1}`,
          itemData: { id: q.id, textSnippet: String(q.text || "").slice(0, 80) },
        });
      }
    });
    const zeroFailedPassed = failedElementsFound === 0;

    // Gate 3: Bi-directional Image Integrity
    const allReferencedImages = new Set();
    examBank.forEach((q) => {
      const refs = this.extractReferencedImages(q);
      refs.forEach((r) => allReferencedImages.add(r));
    });

    const availableImages = new Set();
    if (imageBuffers) {
      Object.keys(imageBuffers).forEach((k) => availableImages.add(k.startsWith("/") ? k.slice(1) : k));
    } else if (imagesDir && fs.existsSync(imagesDir)) {
      const files = fs.readdirSync(imagesDir);
      files.forEach((f) => {
        availableImages.add(`Images/${f}`);
        availableImages.add(f);
      });
    }

    let missingImagesCount = 0;
    allReferencedImages.forEach((imgRef) => {
      const basename = path.basename(imgRef);
      const hasExact = availableImages.has(imgRef) || availableImages.has(basename) || availableImages.has(`Images/${basename}`);
      if (!hasExact && (imagesDir || imageBuffers)) {
        missingImagesCount++;
        quarantinedItems.push({
          id: imgRef,
          reason: "IMAGE_NOT_FOUND",
          description: `Hình ảnh được tham chiếu trong câu hỏi nhưng không tìm thấy file vật lý: ${imgRef}`,
        });
      }
    });

    let orphanImagesCount = 0;
    availableImages.forEach((physImg) => {
      const basename = path.basename(physImg);
      const isUsed = Array.from(allReferencedImages).some((ref) => ref === physImg || path.basename(ref) === basename);
      if (!isUsed) {
        orphanImagesCount++;
        quarantinedItems.push({
          id: physImg,
          reason: "ORPHAN_IMAGE",
          description: `File hình ảnh tồn tại trong gói nhưng không có câu hỏi nào sử dụng (Orphan Image): ${physImg}`,
        });
      }
    });
    const biDirectionalPassed = missingImagesCount === 0 && orphanImagesCount === 0;

    // Gate 4: SHA-256 Manifest Integrity
    let shaMismatchCount = 0;
    if (manifest.files) {
      Object.entries(manifest.files).forEach(([relPath, expected]) => {
        const normalized = relPath.startsWith("/") ? relPath.slice(1) : relPath;
        if (normalized === "exam_bank.json") {
          const currentHash = computeSha256(JSON.stringify(examBank));
          if (expected.sha256 && expected.sha256 !== currentHash) {
            shaMismatchCount++;
            quarantinedItems.push({
              id: relPath,
              reason: "SHA256_MISMATCH",
              description: `Mã băm SHA-256 của exam_bank.json không khớp với manifest`,
            });
          }
        } else if (imageBuffers && imageBuffers[normalized]) {
          const bufHash = computeSha256(imageBuffers[normalized]);
          if (expected.sha256 && expected.sha256 !== bufHash) {
            shaMismatchCount++;
            quarantinedItems.push({
              id: relPath,
              reason: "SHA256_MISMATCH",
              description: `Mã băm SHA-256 của ảnh ${relPath} không khớp với manifest`,
            });
          }
        }
      });
    }
    const shaIntegrityPassed = shaMismatchCount === 0;

    // Gate 5: Schema Validity
    let schemaErrorsCount = 0;
    examBank.forEach((q, idx) => {
      const hasId = Boolean(q.id);
      const hasText = Boolean(q.text && q.text.trim().length > 0);
      const hasSubject = Boolean(q.subject);

      const isMcq = q.type === "multiple-choice" || Array.isArray(q.options);
      const hasValidOptions = isMcq ? Array.isArray(q.options) && q.options.length >= 2 : true;
      const hasAnswer = Boolean(q.correctAnswerId) || Boolean(q.fillInRule);
      const hasAnswers = hasValidOptions && hasAnswer;

      if (!hasId || !hasText || !hasSubject || !hasAnswers) {
        schemaErrorsCount++;
        quarantinedItems.push({
          id: q.id || `q_schema_err_${idx}`,
          reason: "SCHEMA_INVALID",
          description: `Câu hỏi thiếu trường bắt buộc (id, text, subject hoặc options/answers) ở câu ${idx + 1}`,
        });
      }
    });
    const schemaPassed = schemaErrorsCount === 0;

    // Answer Key Leak Scanner
    let leakSuspectCount = 0;
    if (imageBuffers) {
      Object.entries(imageBuffers).forEach(([imgName, buf]) => {
        const leakCheck = AnswerLeakScanner.scanImageBuffer(buf, imgName);
        if (leakCheck.hasLeakSuspect) {
          leakSuspectCount++;
          quarantinedItems.push({
            id: imgName,
            reason: "LEAK_SUSPECT",
            description: `Ảnh bị phát hiện rò rỉ đáp án (${leakCheck.details})`,
          });
        }
      });
    }

    const leakScannerPassed = leakSuspectCount === 0;

    const overallPassed =
      countPassed &&
      zeroFailedPassed &&
      biDirectionalPassed &&
      shaIntegrityPassed &&
      schemaPassed &&
      leakScannerPassed;

    return {
      packageId: manifest.packageId,
      evaluatedAt: new Date().toISOString(),
      passed: overallPassed,
      targetCount,
      actualCount,
      checks: {
        countInvariant: {
          name: "Rào cản 1: Cố định số lượng (50/50 hoặc 150/150)",
          passed: countPassed,
          message: countPassed ? `Chính xác ${actualCount}/${targetCount} câu` : `Sai lệch số lượng: ${actualCount}/${targetCount}`,
        },
        zeroFailedElements: {
          name: "Rào cản 2: Không chứa phần tử lỗi (Zero FAILED_*)",
          passed: zeroFailedPassed,
          message: zeroFailedPassed ? "100% câu hỏi sạch lỗi trích xuất" : `Phát hiện ${failedElementsFound} phần tử lỗi`,
        },
        biDirectionalImageIntegrity: {
          name: "Rào cản 3: Toàn vẹn liên kết ảnh 2 chiều",
          passed: biDirectionalPassed,
          message: biDirectionalPassed ? `Khớp toàn bộ ${allReferencedImages.size} ảnh tham chiếu, 0 ảnh mồ côi` : `Thiếu ${missingImagesCount} ảnh, thừa ${orphanImagesCount} ảnh mồ côi`,
        },
        sha256ManifestIntegrity: {
          name: "Rào cản 4: Xác thực mã băm SHA-256 Manifest",
          passed: shaIntegrityPassed,
          message: shaIntegrityPassed ? "Mã băm SHA-256 các file khớp 100%" : `Phát hiện ${shaMismatchCount} file sai lệch mã băm`,
        },
        schemaValidity: {
          name: "Rào cản 5: Chuẩn hóa thực thể Schema v2",
          passed: schemaPassed,
          message: schemaPassed ? "Toàn bộ câu hỏi tuân thủ Schema v2" : `Phát hiện ${schemaErrorsCount} câu hỏi vi phạm schema`,
        },
        answerKeyLeakScanner: {
          name: "Bộ quét rò rỉ: Quét viền khoanh/tick đáp án qua màu sắc",
          passed: leakScannerPassed,
          message: leakScannerPassed ? "Tất cả ảnh minh họa sạch dấu vết khoanh đáp án" : `Phát hiện ${leakSuspectCount} ảnh nghi vấn rò rỉ đáp án`,
        },
      },
      quarantinedCount: quarantinedItems.length,
      quarantinedItems,
    };
  }
}

// ==========================================
// TEST SUITE EXECUTION
// ==========================================

// Helper: Sinh 50 câu hỏi chuẩn mẫu
function generateValid50Questions(includeImages = false) {
  const list = [];
  for (let i = 1; i <= 50; i++) {
    const q = {
      id: `HSA_MOCK_Q${i.toString().padStart(2, "0")}`,
      subject: "quantitative",
      text: `Cho hàm số $y = f(x)$. Tính giá trị của biểu thức thứ ${i}.`,
      difficulty: 2,
      type: "multiple-choice",
      options: [
        { id: "A", text: "$1$" },
        { id: "B", text: "$2$" },
        { id: "C", text: "$3$" },
        { id: "D", text: "$4$" },
      ],
      correctAnswerId: "A",
      explanation: `Lời giải chi tiết cho câu ${i}.`,
    };

    if (includeImages && i === 5) {
      q.imageUrl = "Images/fig_geo_05.png";
    }
    if (includeImages && i === 10) {
      q.text += " ![Minh họa](Images/fig_graph_10.png)";
    }
    if (includeImages && i === 15) {
      q.options[0].image = { url: "Images/opt_15_A.png" };
    }

    list.push(q);
  }
  return list;
}

// Helper: Tạo synthetic image buffer (giả lập RGBA)
function createSyntheticImage(colorType = "clean") {
  // Tạo buffer 2000 bytes (500 pixels RGBA)
  const buf = Buffer.alloc(2000);
  
  if (colorType === "clean") {
    // Vẽ nền xám/trắng với chữ đen: không có pixel đỏ rực hay xanh lá rực
    for (let i = 0; i < 2000; i += 4) {
      buf[i] = 200;     // R
      buf[i + 1] = 200; // G
      buf[i + 2] = 200; // B
      buf[i + 3] = 255; // A
    }
  } else if (colorType === "leak_red") {
    // 100 pixels đỏ rực (400 bytes: i từ 16 đến 416)
    for (let i = 0; i < 2000; i += 4) {
      if (i >= 16 && i < 416) {
        buf[i] = 240;
        buf[i + 1] = 10;
        buf[i + 2] = 10;
        buf[i + 3] = 255;
      } else {
        buf[i] = 200;
        buf[i + 1] = 200;
        buf[i + 2] = 200;
        buf[i + 3] = 255;
      }
    }
  } else if (colorType === "leak_green") {
    // 100 pixels xanh lá rực (400 bytes: i từ 16 đến 416)
    for (let i = 0; i < 2000; i += 4) {
      if (i >= 16 && i < 416) {
        buf[i] = 10;
        buf[i + 1] = 220;
        buf[i + 2] = 10;
        buf[i + 3] = 255;
      } else {
        buf[i] = 200;
        buf[i + 1] = 200;
        buf[i + 2] = 200;
        buf[i + 3] = 255;
      }
    }
  }
  return buf;
}

// ----------------------------------------------------
// TEST 1: Package 50 câu hoàn hảo, có ảnh và SHA-256 khớp
// ----------------------------------------------------
console.log("1. Testing Gate 1-5: Valid 50-item package with SHA-256 & 2-Way Images...");
const validQuestions = generateValid50Questions(true);
const cleanImg1 = createSyntheticImage("clean");
const cleanImg2 = createSyntheticImage("clean");
const cleanImg3 = createSyntheticImage("clean");

const imageBuffers = {
  "Images/fig_geo_05.png": cleanImg1,
  "Images/fig_graph_10.png": cleanImg2,
  "Images/opt_15_A.png": cleanImg3,
};

const validManifest = {
  packageId: "HSA_2026_TEST_DE_01",
  generatedAt: new Date().toISOString(),
  generatorVersion: "1.0.0",
  subject: "quantitative",
  targetExamType: "standard_50",
  files: {
    "exam_bank.json": {
      sha256: computeSha256(JSON.stringify(validQuestions)),
      sizeBytes: JSON.stringify(validQuestions).length,
    },
    "Images/fig_geo_05.png": {
      sha256: computeSha256(cleanImg1),
      sizeBytes: cleanImg1.length,
    },
    "Images/fig_graph_10.png": {
      sha256: computeSha256(cleanImg2),
      sizeBytes: cleanImg2.length,
    },
    "Images/opt_15_A.png": {
      sha256: computeSha256(cleanImg3),
      sizeBytes: cleanImg3.length,
    },
  },
};

const report1 = IngestionGateService.validatePackage({
  manifest: validManifest,
  examBank: validQuestions,
  imageBuffers,
});

assert.strictEqual(report1.passed, true, "Valid package must pass all 5 gates");
assert.strictEqual(report1.checks.countInvariant.passed, true);
assert.strictEqual(report1.checks.zeroFailedElements.passed, true);
assert.strictEqual(report1.checks.biDirectionalImageIntegrity.passed, true);
assert.strictEqual(report1.checks.sha256ManifestIntegrity.passed, true);
assert.strictEqual(report1.checks.schemaValidity.passed, true);
assert.strictEqual(report1.checks.answerKeyLeakScanner.passed, true);
assert.strictEqual(report1.quarantinedCount, 0, "No items should be quarantined in valid package");
console.log(" ✓ PASS: 50-item valid package passed all gates with 0 quarantine.\n");

// ----------------------------------------------------
// TEST 2: Gate 1 Invariant (Số lượng không khớp - 49 câu)
// ----------------------------------------------------
console.log("2. Testing Gate 1: Count Mismatch (49 questions instead of 50)...");
const incomplete49Questions = generateValid50Questions().slice(0, 49);
const report2 = IngestionGateService.validatePackage({
  manifest: validManifest,
  examBank: incomplete49Questions,
});

assert.strictEqual(report2.passed, false, "Incomplete package must fail gate");
assert.strictEqual(report2.checks.countInvariant.passed, false, "Count invariant must fail");
assert.strictEqual(report2.quarantinedItems.some((q) => q.reason === "COUNT_MISMATCH"), true);
console.log(" ✓ PASS: Count invariant rejected 49/50 package.\n");

// ----------------------------------------------------
// TEST 3: Gate 2 (Chứa phần tử FAILED_* hoặc NaN)
// ----------------------------------------------------
console.log("3. Testing Gate 2: Extraction failure leakage (FAILED_PARSING, NaN)...");
const corruptQuestions = generateValid50Questions();
corruptQuestions[12].text = "FAILED_PARSING: Không thể nhận diện công thức toán";
corruptQuestions[24].explanation = "Kết quả bằng NaN do chia cho 0";

const report3 = IngestionGateService.validatePackage({
  manifest: validManifest,
  examBank: corruptQuestions,
});

assert.strictEqual(report3.passed, false, "Package with corrupted elements must fail");
assert.strictEqual(report3.checks.zeroFailedElements.passed, false);
const failedQuarantine = report3.quarantinedItems.filter((q) => q.reason === "FAILED_ELEMENT_FOUND");
assert.strictEqual(failedQuarantine.length, 2, "Must quarantine both questions with FAILED_* / NaN");
console.log(" ✓ PASS: Gate 2 successfully detected and quarantined 2 extraction defect items.\n");

// ----------------------------------------------------
// TEST 4: Gate 3 (Toàn vẹn ảnh 2 chiều - thiếu ảnh & ảnh mồ côi)
// ----------------------------------------------------
console.log("4. Testing Gate 3: Bi-directional Image Integrity (missing & orphan)...");
const questionsWithMissingImage = generateValid50Questions(true); // Tham chiếu 3 ảnh
const orphanBuffers = {
  "Images/fig_geo_05.png": cleanImg1,
  // Cố tình thiếu Images/fig_graph_10.png và Images/opt_15_A.png
  "Images/unused_orphan_diagram.png": cleanImg2, // Ảnh mồ côi
};

const report4 = IngestionGateService.validatePackage({
  manifest: validManifest,
  examBank: questionsWithMissingImage,
  imageBuffers: orphanBuffers,
});

assert.strictEqual(report4.passed, false, "Bi-directional image failure must reject package");
assert.strictEqual(report4.checks.biDirectionalImageIntegrity.passed, false);
const missingQuarantine = report4.quarantinedItems.filter((q) => q.reason === "IMAGE_NOT_FOUND");
const orphanQuarantine = report4.quarantinedItems.filter((q) => q.reason === "ORPHAN_IMAGE");
assert(missingQuarantine.length >= 2, "Must flag missing images");
assert(orphanQuarantine.length >= 1, "Must flag orphan image");
console.log(" ✓ PASS: Gate 3 caught missing referenced images and orphan unused images.\n");

// ----------------------------------------------------
// TEST 5: Gate 4 (Sai lệch mã băm SHA-256 Manifest)
// ----------------------------------------------------
console.log("5. Testing Gate 4: Cryptographic SHA-256 Manifest Mismatch...");
const tamperedQuestions = generateValid50Questions();
tamperedQuestions[0].text = "Nội dung bị sửa đổi sau khi tạo manifest";

const report5 = IngestionGateService.validatePackage({
  manifest: validManifest, // Manifest chứa hash của validQuestions gốc
  examBank: tamperedQuestions,
});

assert.strictEqual(report5.passed, false, "Tampered content must fail SHA-256 check");
assert.strictEqual(report5.checks.sha256ManifestIntegrity.passed, false);
assert.strictEqual(report5.quarantinedItems.some((q) => q.reason === "SHA256_MISMATCH"), true);
console.log(" ✓ PASS: Gate 4 detected manipulated question bank content.\n");

// ----------------------------------------------------
// TEST 6: Gate 5 (Schema Validity)
// ----------------------------------------------------
console.log("6. Testing Gate 5: Schema v2 Validation...");
const invalidSchemaQuestions = generateValid50Questions();
delete invalidSchemaQuestions[3].subject; // Thiếu subject
invalidSchemaQuestions[8].options = []; // MCQ rỗng options

const report6 = IngestionGateService.validatePackage({
  manifest: validManifest,
  examBank: invalidSchemaQuestions,
});

assert.strictEqual(report6.passed, false, "Invalid schema items must fail");
assert.strictEqual(report6.checks.schemaValidity.passed, false);
const schemaQuarantine = report6.quarantinedItems.filter((q) => q.reason === "SCHEMA_INVALID");
assert.strictEqual(schemaQuarantine.length, 2, "Must quarantine schema invalid items");
console.log(" ✓ PASS: Gate 5 caught missing subject and invalid MCQ options.\n");

// ----------------------------------------------------
// TEST 7: MUST-2 Answer Key Leak Scanner
// ----------------------------------------------------
console.log("7. Testing MUST-2 Answer Key Leak Scanner (Red & Green Markings)...");
const redLeakedBuffer = createSyntheticImage("leak_red");
const greenLeakedBuffer = createSyntheticImage("leak_green");
const cleanBuffer = createSyntheticImage("clean");

const redScan = AnswerLeakScanner.scanImageBuffer(redLeakedBuffer, "scan_red.png");
assert.strictEqual(redScan.hasLeakSuspect, true, "Must flag red circle as leak suspect");
assert.strictEqual(redScan.colorDetected, "red");

const greenScan = AnswerLeakScanner.scanImageBuffer(greenLeakedBuffer, "scan_green.png");
assert.strictEqual(greenScan.hasLeakSuspect, true, "Must flag green tick as leak suspect");
assert.strictEqual(greenScan.colorDetected, "green");

const cleanScan = AnswerLeakScanner.scanImageBuffer(cleanBuffer, "scan_clean.png");
assert.strictEqual(cleanScan.hasLeakSuspect, false, "Clean image must not be flagged");
console.log(" ✓ PASS: Scanner correctly detected red circle, green tick, and passed clean image.\n");

// ----------------------------------------------------
// TEST 8: Package with Leaked Image Quarantined
// ----------------------------------------------------
console.log("8. Testing Package Rejection on Leaked Answer Key Image...");
const questionsWithLeak = generateValid50Questions(true);
const leakedBuffers = {
  "Images/fig_geo_05.png": cleanImg1,
  "Images/fig_graph_10.png": redLeakedBuffer, // Chứa khoanh đỏ!
  "Images/opt_15_A.png": cleanImg3,
};

const report8 = IngestionGateService.validatePackage({
  manifest: validManifest,
  examBank: questionsWithLeak,
  imageBuffers: leakedBuffers,
});

assert.strictEqual(report8.passed, false, "Package containing leaked answer key image must be rejected");
assert.strictEqual(report8.checks.answerKeyLeakScanner.passed, false);
const leakQuarantine = report8.quarantinedItems.filter((q) => q.reason === "LEAK_SUSPECT");
assert.strictEqual(leakQuarantine.length, 1, "Must quarantine suspect image");
assert.strictEqual(leakQuarantine[0].id, "Images/fig_graph_10.png");
console.log(" ✓ PASS: Ingestion gate quarantined image with leaked answer key.\n");

console.log("=================================================================");
console.log(" ALL INGESTION GATE & ANSWER LEAK SCANNER TESTS PASSED 100%!");
console.log("=================================================================\n");
