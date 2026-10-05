const assert = require("assert");

// Mock Report Store & Logic
class QuestionReportManager {
  constructor() {
    this.reports = [];
    this.rateLimits = new Map();
  }

  // Rate Limiting check
  consumeRateLimit(key, limit = 10, windowMs = 5 * 60 * 1000) {
    const now = Date.now();
    let record = this.rateLimits.get(key);
    if (!record || now - record.firstAttemptAt > windowMs) {
      record = { attempts: 1, firstAttemptAt: now };
      this.rateLimits.set(key, record);
      return { allowed: true, remaining: limit - 1, retryAfterSeconds: 0 };
    }

    if (record.attempts >= limit) {
      return {
        allowed: false,
        remaining: 0,
        retryAfterSeconds: Math.ceil((record.firstAttemptAt + windowMs - now) / 1000),
      };
    }

    record.attempts++;
    this.rateLimits.set(key, record);
    return { allowed: true, remaining: limit - record.attempts, retryAfterSeconds: 0 };
  }

  // Create report
  createReport(data) {
    const VALID_ISSUE_TYPES = [
      "WRONG_QUESTION",
      "WRONG_ANSWER",
      "LATEX_OR_IMAGE_ERROR",
      "AMBIGUOUS",
      "OTHER",
    ];

    if (!data.questionId || typeof data.questionId !== "string") {
      throw new Error("Mã câu hỏi không hợp lệ.");
    }
    if (!data.examId || typeof data.examId !== "string") {
      throw new Error("Mã đề thi không hợp lệ.");
    }
    if (!data.issueType || !VALID_ISSUE_TYPES.includes(data.issueType)) {
      throw new Error("Loại lỗi không hợp lệ.");
    }
    if (!data.description || data.description.trim().length < 3) {
      throw new Error("Mô tả lỗi phải có ít nhất 3 ký tự.");
    }

    const report = {
      id: `rep-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      questionId: data.questionId.trim(),
      examId: data.examId.trim(),
      examTitle: data.examTitle || undefined,
      studentId: data.studentId || "anonymous",
      studentName: data.studentName || "Thí sinh ẩn danh",
      issueType: data.issueType,
      description: data.description.trim(),
      questionSnippet: data.questionSnippet || undefined,
      status: "PENDING",
      createdAt: new Date().toISOString(),
    };

    this.reports.unshift(report);
    return report;
  }

  // Update status
  updateStatus(id, newStatus, notes) {
    const report = this.reports.find((r) => r.id === id);
    if (!report) return false;
    report.status = newStatus;
    if (notes) report.resolutionNotes = notes;
    if (newStatus === "RESOLVED" || newStatus === "REJECTED") {
      report.resolvedAt = new Date().toISOString();
    }
    return true;
  }

  // Filter
  getReports(filters = {}) {
    let list = [...this.reports];
    if (filters.status) {
      list = list.filter((r) => r.status === filters.status);
    }
    if (filters.issueType) {
      list = list.filter((r) => r.issueType === filters.issueType);
    }
    return list;
  }

  getPendingCount() {
    return this.reports.filter((r) => r.status === "PENDING").length;
  }
}

console.log("=== RUNNING QUESTION REPORTING & SUPPORT DESK TESTS ===");

const manager = new QuestionReportManager();

// Test 1: Ticket creation & field validation
console.log("Test 1: Report ticket creation and validation...");
const report1 = manager.createReport({
  questionId: "q-calc-05",
  examId: "dinh-luong-01",
  examTitle: "Tư duy định lượng Đề 01",
  studentId: "usr-student-01",
  studentName: "Nguyễn Văn A",
  issueType: "WRONG_ANSWER",
  description: "Đáp án đúng phải là 15 chứ không phải 20 theo công thức diện tích",
  questionSnippet: "Cho hình lăng trụ tam giác đều...",
});

assert.strictEqual(report1.questionId, "q-calc-05");
assert.strictEqual(report1.issueType, "WRONG_ANSWER");
assert.strictEqual(report1.status, "PENDING");
assert.strictEqual(manager.getPendingCount(), 1);
console.log(" PASS: Question report created with valid schema and PENDING status.");

// Test 2: Input rejection for invalid/empty inputs
console.log("Test 2: Validation rejection for invalid report payload...");
assert.throws(() => {
  manager.createReport({
    questionId: "",
    examId: "exam-01",
    issueType: "WRONG_QUESTION",
    description: "Đề sai",
  });
}, /Mã câu hỏi không hợp lệ/);

assert.throws(() => {
  manager.createReport({
    questionId: "q-01",
    examId: "exam-01",
    issueType: "INVALID_TYPE",
    description: "Lỗi",
  });
}, /Loại lỗi không hợp lệ/);

assert.throws(() => {
  manager.createReport({
    questionId: "q-01",
    examId: "exam-01",
    issueType: "WRONG_QUESTION",
    description: "1", // too short
  });
}, /ít nhất 3 ký tự/);
console.log(" PASS: Invalid payloads, invalid issue types, and short descriptions rejected.");

// Test 3: Rate limiting protection (Anti-spam in exam room)
console.log("Test 3: Rate limiting anti-spam protection...");
const studentKey = "report:usr-student-01";
for (let i = 0; i < 10; i++) {
  const check = manager.consumeRateLimit(studentKey, 10);
  assert.strictEqual(check.allowed, true);
}
// 11th request must be blocked
const blockedCheck = manager.consumeRateLimit(studentKey, 10);
assert.strictEqual(blockedCheck.allowed, false);
assert.strictEqual(blockedCheck.remaining, 0);
assert(blockedCheck.retryAfterSeconds > 0);
console.log(" PASS: Student rate limit strictly enforces 10 reports / 5 min limit.");

// Test 4: Admin Status Lifecycle & Resolution
console.log("Test 4: Admin status workflow and pending counters...");
// Add another report
const report2 = manager.createReport({
  questionId: "q-lit-12",
  examId: "dinh-tinh-01",
  studentId: "usr-student-02",
  issueType: "LATEX_OR_IMAGE_ERROR",
  description: "Công thức toán bị nhảy dòng đè lên chữ",
});

assert.strictEqual(manager.getPendingCount(), 2);

// Admin moves report1 to IN_REVIEW
manager.updateStatus(report1.id, "IN_REVIEW");
assert.strictEqual(manager.getPendingCount(), 1);

// Admin resolves report1 with notes
manager.updateStatus(report1.id, "RESOLVED", "Đã cập nhật lại key hệ thống thành 15.");
const resolvedReports = manager.getReports({ status: "RESOLVED" });
assert.strictEqual(resolvedReports.length, 1);
assert.strictEqual(resolvedReports[0].resolutionNotes, "Đã cập nhật lại key hệ thống thành 15.");
assert(resolvedReports[0].resolvedAt !== undefined);

// Admin rejects report2
manager.updateStatus(report2.id, "REJECTED", "Kiểm tra thấy hiển thị chuẩn.");
assert.strictEqual(manager.getPendingCount(), 0);
console.log(" PASS: Complete status lifecycle (PENDING -> IN_REVIEW -> RESOLVED / REJECTED) verified.");

console.log("\n ALL QUESTION REPORTING TESTS PASSED SUCCESSFULLY!\n");
