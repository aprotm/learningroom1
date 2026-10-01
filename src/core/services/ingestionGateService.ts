import crypto from "crypto";
import fs from "fs";
import path from "path";
import { 
  IngestionManifest, 
  IngestionGateReport, 
  QuarantinedItem 
} from "@/core/domain/ingestion";
import { AnswerLeakScanner } from "./answerLeakScanner";

export interface PackageInput {
  manifest: IngestionManifest;
  examBank: any[]; // danh sách câu hỏi
  imagesDir?: string; // đường dẫn thư mục Images thực tế trên đĩa (nếu có)
  imageBuffers?: Record<string, Buffer>; // hoặc buffer trực tiếp trong RAM khi upload
}

/**
 * Ingestion Gate Service (Cổng Nhập Liệu Thượng Nguồn)
 * Đảm bảo 5 Rào Cản Nghiêm Ngặt (MUST-1) & Quét Rò Rỉ Đáp Án (MUST-2)
 */
export class IngestionGateService {
  /**
   * Tính mã băm SHA-256 của chuỗi hoặc buffer
   */
  public static computeSha256(data: string | Buffer): string {
    return crypto.createHash("sha256").update(data).digest("hex");
  }

  /**
   * Trích xuất toàn bộ URL hình ảnh được tham chiếu trong câu hỏi
   */
  public static extractReferencedImages(question: any): string[] {
    const urls: string[] = [];

    // 1. imageUrl trực tiếp
    if (question.imageUrl && typeof question.imageUrl === "string") {
      urls.push(question.imageUrl);
    }

    // 2. Markdown image regex trong text: ![...](Images/...) hoặc ![](/Images/...)
    const mdImgRegex = /!\[.*?\]\((.*?)\)/g;
    let match;
    if (question.text && typeof question.text === "string") {
      while ((match = mdImgRegex.exec(question.text)) !== null) {
        if (match[1]) urls.push(match[1]);
      }
    }

    // 3. Markdown image trong explanation
    if (question.explanation && typeof question.explanation === "string") {
      while ((match = mdImgRegex.exec(question.explanation)) !== null) {
        if (match[1]) urls.push(match[1]);
      }
    }

    // 4. Options images (MUST-3)
    if (Array.isArray(question.options)) {
      question.options.forEach((opt: any) => {
        if (opt.image?.url) {
          urls.push(opt.image.url);
        }
      });
    }

    // Chuẩn hóa đường dẫn: bỏ leading slash nếu có (vd: "/Images/..." -> "Images/...")
    return urls.map((u) => (u.startsWith("/") ? u.slice(1) : u));
  }

  /**
   * Thực thi Gate Validation trên gói dữ liệu
   */
  public static validatePackage(pkg: PackageInput): IngestionGateReport {
    const { manifest, examBank, imagesDir, imageBuffers } = pkg;
    const targetCount = manifest.targetExamType === "full_150" ? 150 : 50;
    const actualCount = Array.isArray(examBank) ? examBank.length : 0;
    const quarantinedItems: QuarantinedItem[] = [];

    // ==========================================
    // GATE 1: COUNT INVARIANT (CỐ ĐỊNH SỐ LƯỢNG)
    // ==========================================
    const countPassed = actualCount === targetCount;
    if (!countPassed) {
      quarantinedItems.push({
        id: "PACKAGE_COUNT_ERROR",
        reason: "COUNT_MISMATCH",
        description: `Số lượng câu hỏi không khớp: Yêu cầu chuẩn ${targetCount} câu, nhận được ${actualCount} câu`,
      });
    }

    // ==========================================
    // GATE 2: ZERO FAILED ELEMENTS
    // ==========================================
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

    // ==========================================
    // GATE 3: BI-DIRECTIONAL IMAGE INTEGRITY
    // ==========================================
    // Tập hợp tất cả ảnh được tham chiếu từ các câu hỏi
    const allReferencedImages = new Set<string>();
    examBank.forEach((q) => {
      const refs = this.extractReferencedImages(q);
      refs.forEach((r) => allReferencedImages.add(r));
    });

    // Tập hợp tất cả file ảnh vật lý có trong package (hoặc buffer)
    const availableImages = new Set<string>();
    if (imageBuffers) {
      Object.keys(imageBuffers).forEach((k) => availableImages.add(k.startsWith("/") ? k.slice(1) : k));
    } else if (imagesDir && fs.existsSync(imagesDir)) {
      const files = fs.readdirSync(imagesDir);
      files.forEach((f) => {
        availableImages.add(`Images/${f}`);
        availableImages.add(f);
      });
    }

    // Chiều thuận: Mọi ảnh tham chiếu phải có file thật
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

    // Chiều nghịch: Mọi ảnh trong thư mục phải được câu hỏi dùng (Zero Orphan)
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

    // ==========================================
    // GATE 4: SHA-256 MANIFEST INTEGRITY
    // ==========================================
    let shaMismatchCount = 0;
    if (manifest.files) {
      Object.entries(manifest.files).forEach(([relPath, expected]) => {
        const normalized = relPath.startsWith("/") ? relPath.slice(1) : relPath;
        if (normalized === "exam_bank.json") {
          const currentHash = this.computeSha256(JSON.stringify(examBank));
          if (expected.sha256 && expected.sha256 !== currentHash) {
            shaMismatchCount++;
            quarantinedItems.push({
              id: relPath,
              reason: "SHA256_MISMATCH",
              description: `Mã băm SHA-256 của exam_bank.json không khớp với manifest`,
            });
          }
        } else if (imageBuffers && imageBuffers[normalized]) {
          const bufHash = this.computeSha256(imageBuffers[normalized]);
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

    // ==========================================
    // GATE 5: SCHEMA VALIDITY
    // ==========================================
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

    // ==========================================
    // ANSWER KEY LEAK SCANNER (MUST-2)
    // ==========================================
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
    } else if (imagesDir && fs.existsSync(imagesDir)) {
      const files = fs.readdirSync(imagesDir);
      files.forEach((f) => {
        const fullPath = path.join(imagesDir, f);
        const leakCheck = AnswerLeakScanner.scanFile(fullPath);
        if (leakCheck.hasLeakSuspect) {
          leakSuspectCount++;
          quarantinedItems.push({
            id: `Images/${f}`,
            reason: "LEAK_SUSPECT",
            description: `Ảnh bị phát hiện rò rỉ đáp án (${leakCheck.details})`,
          });
        }
      });
    }

    const leakScannerPassed = leakSuspectCount === 0;

    // ==========================================
    // TỔNG KẾT BÁO CÁO CỔNG NHẬP LIỆU
    // ==========================================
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
