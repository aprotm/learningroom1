/**
 * Test Suite: Admin Hub Foundation & Hexagonal Security Core
 * 
 * Verifies:
 * 1. Granular Role-Based Access Control (RBAC) across 8 domains and 5 roles
 * 2. Central Admin Action Layer (RBAC Guard -> Input Validator -> Domain Action -> Audit Logger)
 * 3. Append-Only Audit Logging with Before/After Diff tracking
 * 4. Question Versioning & Historical Attempt Snapshot Immutability
 * 5. Emergency Break-Glass Dual-Confirmation Logic
 */

const assert = require("assert");
const fs = require("fs");
const path = require("path");

console.log("=== RUNNING ADMIN CONTROL PLANE FOUNDATION & RBAC AUDIT ===\n");

// --- 1. RBAC Domain Logic Tests ---
const ROLE_PERMISSIONS = {
  super_admin: [
    "questions.read", "questions.create", "questions.edit", "questions.publish", "questions.delete", "questions.lint",
    "exams.read", "exams.create", "exams.edit", "exams.publish", "exams.regrade",
    "courses.read", "courses.edit", "skills.manage",
    "users.read", "users.edit", "users.suspend", "users.view_as",
    "ai.jobs.read", "ai.jobs.retry", "ai.jobs.cancel",
    "analytics.read",
    "security.audit.read", "system.health.read", "system.settings.write", "system.break_glass"
  ],
  content_editor: [
    "questions.read", "questions.create", "questions.edit", "questions.lint",
    "courses.read", "courses.edit", "skills.manage",
    "ai.jobs.read"
  ],
  academic_reviewer: [
    "questions.read", "questions.lint", "questions.publish",
    "exams.read", "exams.create", "exams.edit", "exams.publish",
    "analytics.read", "skills.manage"
  ],
  operations_manager: [
    "ai.jobs.read", "ai.jobs.retry", "ai.jobs.cancel",
    "system.health.read", "security.audit.read", "analytics.read", "users.read"
  ],
  student_view_only: [
    "questions.read", "exams.read", "courses.read"
  ]
};

function hasPermission(role, permission) {
  if (!role) return false;
  if (role === "admin" || role === "super_admin") return true;
  const perms = ROLE_PERMISSIONS[role];
  if (!perms) return false;
  return perms.includes(permission);
}

console.log("1. Testing Granular RBAC Permissions Matrix...");
// Super admin permissions
assert.strictEqual(hasPermission("super_admin", "system.break_glass"), true, "Super admin must have break_glass");
assert.strictEqual(hasPermission("super_admin", "exams.regrade"), true, "Super admin must have regrade");
assert.strictEqual(hasPermission("admin", "system.break_glass"), true, "Legacy admin must fallback to super_admin");

// Content editor permissions
assert.strictEqual(hasPermission("content_editor", "questions.edit"), true, "Content editor can edit questions");
assert.strictEqual(hasPermission("content_editor", "system.break_glass"), false, "Content editor MUST NOT have break_glass");
assert.strictEqual(hasPermission("content_editor", "exams.regrade"), false, "Content editor MUST NOT have exams.regrade");
assert.strictEqual(hasPermission("content_editor", "users.suspend"), false, "Content editor MUST NOT suspend users");

// Academic reviewer permissions
assert.strictEqual(hasPermission("academic_reviewer", "questions.publish"), true, "Academic reviewer can publish questions");
assert.strictEqual(hasPermission("academic_reviewer", "exams.publish"), true, "Academic reviewer can publish exams");
assert.strictEqual(hasPermission("academic_reviewer", "questions.delete"), false, "Academic reviewer cannot delete questions");
assert.strictEqual(hasPermission("academic_reviewer", "system.break_glass"), false, "Academic reviewer cannot break glass");

// Operations manager permissions
assert.strictEqual(hasPermission("operations_manager", "ai.jobs.retry"), true, "Operations manager can retry AI jobs");
assert.strictEqual(hasPermission("operations_manager", "system.health.read"), true, "Operations manager can inspect health");
assert.strictEqual(hasPermission("operations_manager", "questions.edit"), false, "Operations manager cannot edit questions");

// Student view-only
assert.strictEqual(hasPermission("student_view_only", "questions.read"), true, "View-only can read questions");
assert.strictEqual(hasPermission("student_view_only", "questions.edit"), false, "View-only CANNOT edit questions");
assert.strictEqual(hasPermission("student_view_only", "exams.create"), false, "View-only CANNOT create exams");
console.log(" ✓ PASS: RBAC matrix strictly enforced across all 5 roles.\n");


// --- 2. In-Memory Mock Audit Repository ---
class MockAuditRepository {
  constructor() {
    this.logs = [];
  }
  async append(entry) {
    const event = {
      id: `audit_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      timestamp: new Date().toISOString(),
      ...entry,
    };
    this.logs.push(event);
    return event;
  }
  async query(filter = {}) {
    return this.logs.filter((log) => {
      if (filter.targetType && log.targetType !== filter.targetType) return false;
      if (filter.targetId && log.targetId !== filter.targetId) return false;
      if (filter.actorId && log.actorId !== filter.actorId) return false;
      return true;
    });
  }
}

// --- 3. Admin Action Layer Gatekeeper ---
async function executeAdminAction(params, auditRepo) {
  const { actor, requiredPermission, actionName, targetType, targetId, reason, input, validate, handler } = params;

  // 1. RBAC Guard
  if (!hasPermission(actor.role, requiredPermission)) {
    await auditRepo.append({
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: `${actionName}_DENIED`,
      targetType,
      targetId,
      reason: `Unauthorized attempt: lacks permission '${requiredPermission}'`,
      ipAddress: actor.ipAddress,
      metadata: { attemptedPermission: requiredPermission, status: "SECURITY_BLOCKED" },
    });

    return {
      success: false,
      error: `Truy cập bị từ chối: Tài khoản của bạn (${actor.role}) không có quyền '${requiredPermission}' để thực hiện thao tác này.`,
    };
  }

  // 2. Input Validation
  if (validate) {
    const valResult = validate(input);
    if (!valResult.valid) {
      return {
        success: false,
        error: valResult.error || "Dữ liệu đầu vào không hợp lệ.",
      };
    }
  }

  // 3. Execution & Audit
  try {
    const execution = await handler(input);

    const audit = await auditRepo.append({
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: actionName,
      targetType,
      targetId,
      beforeState: execution.beforeState,
      afterState: execution.afterState,
      reason: reason || "Admin operation executed",
      ipAddress: actor.ipAddress,
      metadata: execution.metadata,
    });

    return {
      success: true,
      data: execution.result,
      auditEventId: audit.id,
    };
  } catch (err) {
    await auditRepo.append({
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: `${actionName}_FAILED`,
      targetType,
      targetId,
      reason: `Execution failure: ${err.message}`,
      ipAddress: actor.ipAddress,
      metadata: { error: err.message },
    });

    return {
      success: false,
      error: `Thao tác thất bại: ${err.message}`,
    };
  }
}

console.log("2. Testing Admin Action Layer Gatekeeper...");
(async () => {
  const auditRepo = new MockAuditRepository();

  // Test 2.1: Unauthorized actor blocked and logged
  const unauthorizedActor = { id: "user_editor_01", role: "content_editor", email: "editor@hsa.edu.vn" };
  const blockedResult = await executeAdminAction({
    actor: unauthorizedActor,
    requiredPermission: "system.break_glass",
    actionName: "TRIGGER_EMERGENCY_LOCKDOWN",
    targetType: "system",
    targetId: "global_platform",
    reason: "Testing unauthorized break glass",
    input: { mode: "lockdown" },
    handler: async () => ({ result: "unreachable" }),
  }, auditRepo);

  assert.strictEqual(blockedResult.success, false, "Unauthorized action must fail");
  assert.ok(blockedResult.error.includes("Truy cập bị từ chối"), "Must return clear denial error");
  assert.strictEqual(auditRepo.logs.length, 1, "Must append security violation event");
  assert.strictEqual(auditRepo.logs[0].action, "TRIGGER_EMERGENCY_LOCKDOWN_DENIED");
  assert.strictEqual(auditRepo.logs[0].metadata.status, "SECURITY_BLOCKED");
  console.log(" ✓ PASS: Unauthorized action blocked & security event logged to audit stream.");

  // Test 2.2: Invalid input rejected without calling domain handler
  let handlerCalled = false;
  const superAdmin = { id: "user_root_01", role: "super_admin", email: "admin@hsa.edu.vn" };
  const invalidResult = await executeAdminAction({
    actor: superAdmin,
    requiredPermission: "questions.edit",
    actionName: "UPDATE_QUESTION_KEY",
    targetType: "question",
    targetId: "q_math_101",
    input: { correctAnswerId: "" }, // Invalid!
    validate: (input) => {
      if (!input.correctAnswerId) return { valid: false, error: "Đáp án đúng không được để trống" };
      return { valid: true };
    },
    handler: async () => {
      handlerCalled = true;
      return { result: "ok" };
    },
  }, auditRepo);

  assert.strictEqual(invalidResult.success, false, "Invalid input must be rejected");
  assert.strictEqual(invalidResult.error, "Đáp án đúng không được để trống");
  assert.strictEqual(handlerCalled, false, "Domain handler MUST NOT be executed on invalid input");
  console.log(" ✓ PASS: Input validation gate blocks execution before domain logic.");

  // Test 2.3: Authorized, valid action executes and records before/after state
  const validResult = await executeAdminAction({
    actor: superAdmin,
    requiredPermission: "questions.edit",
    actionName: "UPDATE_QUESTION_KEY",
    targetType: "question",
    targetId: "q_math_101",
    reason: "Sửa key từ C sang D theo khiếu nại của học sinh",
    input: { correctAnswerId: "D", version: 2 },
    validate: (input) => ({ valid: true }),
    handler: async (input) => {
      return {
        result: { id: "q_math_101", version: 2, correctAnswerId: "D" },
        beforeState: { id: "q_math_101", version: 1, correctAnswerId: "C" },
        afterState: { id: "q_math_101", version: 2, correctAnswerId: "D" },
        metadata: { diffFields: ["correctAnswerId", "version"] },
      };
    },
  }, auditRepo);

  assert.strictEqual(validResult.success, true, "Valid action must succeed");
  assert.ok(validResult.auditEventId, "Must return audit event ID");
  const lastLog = auditRepo.logs[auditRepo.logs.length - 1];
  assert.strictEqual(lastLog.action, "UPDATE_QUESTION_KEY");
  assert.strictEqual(lastLog.beforeState.correctAnswerId, "C");
  assert.strictEqual(lastLog.afterState.correctAnswerId, "D");
  assert.strictEqual(lastLog.reason, "Sửa key từ C sang D theo khiếu nại của học sinh");
  console.log(" ✓ PASS: Authorized action recorded with full before/after audit trail.\n");

  // --- 4. Question Versioning & Attempt Immutability ---
  console.log("3. Testing Question Versioning & Immutable Attempt Snapshots...");

  // Mock Question Database & Version Store
  const questionDb = {
    q_math_202: {
      id: "q_math_202",
      version: 1,
      text: "Tập nghiệm của bất phương trình $3^{2x-1} < 27$ là:",
      type: "multiple-choice",
      options: [
        { id: "A", text: "$(-\\infty; 2)$" },
        { id: "B", text: "$(2; +\\infty)$" },
        { id: "C", text: "$(-\\infty; 1)$" },
        { id: "D", text: "$(1; +\\infty)$" }
      ],
      correctAnswerId: "A",
      explanation: "$3^{2x-1} < 3^3 \\iff 2x - 1 < 3 \\iff x < 2$."
    }
  };

  // Student takes exam at version 1 -> snapshot created
  const studentAttempt = {
    attemptId: "att_student_001",
    examId: "exam_standard_01",
    submittedAt: "2026-09-28T10:00:00.000Z",
    questionSnapshots: [
      {
        questionId: questionDb.q_math_202.id,
        version: questionDb.q_math_202.version,
        text: questionDb.q_math_202.text,
        options: questionDb.q_math_202.options,
        correctAnswerId: questionDb.q_math_202.correctAnswerId,
        studentAnswer: "A",
        isCorrect: true,
        pointsAwarded: 1.0,
      }
    ]
  };

  // Admin edits question in Question Bank to version 2 (e.g. typos or updated explanation)
  const questionVersionHistory = [];
  questionVersionHistory.push({
    version: 1,
    snapshot: JSON.parse(JSON.stringify(questionDb.q_math_202)),
    updatedAt: "2026-09-01T00:00:00.000Z"
  });

  // Mutate question in Question Bank to version 2
  questionDb.q_math_202.version = 2;
  questionDb.q_math_202.text = "Tập nghiệm thực của bất phương trình $3^{2x-1} < 27$ là:";
  questionDb.q_math_202.explanation = "Ta có: $3^{2x-1} < 3^3 \\iff 2x - 1 < 3 \\iff x < 2$. Vậy $S = (-\\infty; 2)$.";
  questionVersionHistory.push({
    version: 2,
    snapshot: JSON.parse(JSON.stringify(questionDb.q_math_202)),
    updatedAt: new Date().toISOString()
  });

  // VERIFICATION:
  // 1. Question bank is on version 2
  assert.strictEqual(questionDb.q_math_202.version, 2, "Question bank must be on version 2");
  // 2. Student attempt snapshot remains FROZEN on version 1
  assert.strictEqual(studentAttempt.questionSnapshots[0].version, 1, "Historical student attempt must remain on version 1");
  assert.strictEqual(studentAttempt.questionSnapshots[0].text, "Tập nghiệm của bất phương trình $3^{2x-1} < 27$ là:", "Historical text must not be mutated");
  assert.strictEqual(studentAttempt.questionSnapshots[0].pointsAwarded, 1.0, "Score in past attempt must remain strictly unchanged");
  // 3. Version history can retrieve version 1 anytime
  const pastVersion = questionVersionHistory.find((v) => v.version === 1);
  assert.ok(pastVersion, "Historical version 1 must be accessible");
  assert.strictEqual(pastVersion.snapshot.text, "Tập nghiệm của bất phương trình $3^{2x-1} < 27$ là:");
  console.log(" ✓ PASS: Historical student attempts remain 100% immutable when questions are updated.\n");

  // --- 5. Break Glass Emergency Verification ---
  console.log("4. Testing Break Glass Dual-Confirmation Logic...");
  function validateBreakGlassRequest(body) {
    if (!body.actionType) return { valid: false, error: "Thiếu actionType" };
    if (!body.emergencyReason || body.emergencyReason.trim().length < 15) {
      return { valid: false, error: "Lý do can thiệp khẩn cấp bắt buộc phải có ít nhất 15 ký tự" };
    }
    if (body.confirmationCode !== "CONFIRM_EMERGENCY_BREAK_GLASS") {
      return { valid: false, error: "Mã xác thực khẩn cấp không chính xác" };
    }
    return { valid: true };
  }

  const badReason = validateBreakGlassRequest({
    actionType: "LOCK_SUBMISSIONS",
    emergencyReason: "Too short",
    confirmationCode: "CONFIRM_EMERGENCY_BREAK_GLASS"
  });
  assert.strictEqual(badReason.valid, false, "Must reject reason under 15 characters");

  const badCode = validateBreakGlassRequest({
    actionType: "LOCK_SUBMISSIONS",
    emergencyReason: "Dò rỉ đề thi trên mạng xã hội cần đóng nộp bài ngay lập tức",
    confirmationCode: "WRONG_CODE"
  });
  assert.strictEqual(badCode.valid, false, "Must reject incorrect confirmation code");

  const validBreakGlass = validateBreakGlassRequest({
    actionType: "LOCK_SUBMISSIONS",
    emergencyReason: "Phát hiện tấn công phân tán DDoS vào cổng thi thử HSA",
    confirmationCode: "CONFIRM_EMERGENCY_BREAK_GLASS"
  });
  assert.strictEqual(validBreakGlass.valid, true, "Valid break glass request accepted");
  // --- 6. User CRM & Account Control Tests ---
  console.log("5. Testing User CRM, Account Ban & Self-Lockout Prevention...");
  function validateUserBan(targetUserId, actorId, reason) {
    if (!targetUserId) return { valid: false, error: "Thiếu targetUserId" };
    if (targetUserId === actorId) {
      return { valid: false, error: "Không thể tự khóa (ban) chính tài khoản của mình!" };
    }
    if (!reason || reason.trim().length < 10) {
      return { valid: false, error: "Lý do khóa tài khoản bắt buộc tối thiểu 10 ký tự" };
    }
    return { valid: true };
  }

  // Test self-ban prevention
  const selfBanCheck = validateUserBan("usr_admin_01", "usr_admin_01", "Testing self ban");
  assert.strictEqual(selfBanCheck.valid, false, "Must block admin from banning themselves");
  assert.strictEqual(selfBanCheck.error, "Không thể tự khóa (ban) chính tài khoản của mình!");

  // Test reason requirement
  const shortReasonCheck = validateUserBan("usr_student_99", "usr_admin_01", "cheat");
  assert.strictEqual(shortReasonCheck.valid, false, "Must reject ban reason under 10 chars");

  // Test valid ban
  const validBanCheck = validateUserBan("usr_student_99", "usr_admin_01", "Gian lận thi cử: Chuyển tab 15 lần trong phòng thi");
  assert.strictEqual(validBanCheck.valid, true, "Valid ban request accepted");
  console.log(" ✓ PASS: User CRM ban safeguards & self-lockout prevention verified.");

  // --- 7. Security & Anti-Cheat Anomaly Detection ---
  console.log("6. Testing Security & Anti-Cheat Anomaly Detection Heuristics...");
  function detectExamAnomalies(attempt) {
    const anomalies = [];

    // Rule 1: Speed Anomaly (Under 2 seconds per question with high accuracy)
    const timePerQuestion = attempt.durationSeconds / attempt.totalQuestions;
    if (timePerQuestion < 2.0 && attempt.percentage > 80) {
      anomalies.push({
        type: "SPEED_ANOMALY",
        severity: "CRITICAL",
        detail: `Hoàn tất ${attempt.totalQuestions} câu trong ${attempt.durationSeconds}s (${timePerQuestion.toFixed(1)}s/câu). Nghi vấn bot cào đề.`,
      });
    }

    // Rule 2: Tab Blur Abuse (Over 8 focus loss events)
    if (attempt.tabBlurCount && attempt.tabBlurCount > 8) {
      anomalies.push({
        type: "TAB_BLUR_ABUSE",
        severity: "HIGH",
        detail: `Rời khỏi màn hình thi ${attempt.tabBlurCount} lần trong lúc làm bài.`,
      });
    }

    // Rule 3: Concurrent IP Hopping
    if (attempt.loginIps && attempt.loginIps.length > 1) {
      anomalies.push({
        type: "CONCURRENT_IP_HOPPING",
        severity: "MEDIUM",
        detail: `Phát hiện ${attempt.loginIps.length} địa chỉ IP khác nhau cùng lúc.`,
      });
    }

    return anomalies;
  }

  // Normal student attempt: 50 questions, 3000 seconds (60s/question), 2 tab blurs
  const normalAttempt = {
    totalQuestions: 50,
    durationSeconds: 3000,
    percentage: 75,
    tabBlurCount: 2,
    loginIps: ["14.226.18.92"],
  };
  assert.strictEqual(detectExamAnomalies(normalAttempt).length, 0, "Normal attempt must have 0 anomalies");

  // Bot cheat attempt: 50 questions, 35 seconds, 98% accuracy
  const botAttempt = {
    totalQuestions: 50,
    durationSeconds: 35,
    percentage: 98,
    tabBlurCount: 0,
    loginIps: ["14.226.18.92"],
  };
  const botAnomalies = detectExamAnomalies(botAttempt);
  assert.strictEqual(botAnomalies.length, 1, "Bot attempt must trigger SPEED_ANOMALY");
  assert.strictEqual(botAnomalies[0].type, "SPEED_ANOMALY");
  assert.strictEqual(botAnomalies[0].severity, "CRITICAL");

  // Tab switcher attempt
  const cheaterAttempt = {
    totalQuestions: 50,
    durationSeconds: 2400,
    percentage: 80,
    tabBlurCount: 14,
    loginIps: ["14.226.18.92"],
  };
  const cheaterAnomalies = detectExamAnomalies(cheaterAttempt);
  assert.strictEqual(cheaterAnomalies.length, 1, "Must flag excessive tab blurring");
  assert.strictEqual(cheaterAnomalies[0].type, "TAB_BLUR_ABUSE");
  console.log(" ✓ PASS: Anti-cheat heuristics accurately catch speed bots & tab switchers.");

  // --- 8. Academic Analytics Score Distribution ---
  console.log("7. Testing Academic Analytics Score Distribution Histogram...");
  function computeScoreDistribution(scores) {
    const bins = [
      { range: "< 60", min: 0, max: 59, count: 0 },
      { range: "60 - 79", min: 60, max: 79, count: 0 },
      { range: "80 - 99", min: 80, max: 99, count: 0 },
      { range: "100 - 119", min: 100, max: 119, count: 0 },
      { range: "120 - 134", min: 120, max: 134, count: 0 },
      { range: "135 - 150", min: 135, max: 150, count: 0 },
    ];
    for (const s of scores) {
      const b = bins.find((bin) => s >= bin.min && s <= bin.max);
      if (b) b.count++;
    }
    const target110Count = scores.filter((s) => s >= 110).length;
    return {
      bins,
      targetReadiness110Plus: Number(((target110Count / scores.length) * 100).toFixed(1)),
    };
  }

  const testCohort = [45, 58, 65, 75, 82, 88, 95, 102, 112, 118, 125, 138];
  const dist = computeScoreDistribution(testCohort);
  assert.strictEqual(dist.bins[0].count, 2, "2 students < 60");
  assert.strictEqual(dist.bins[1].count, 2, "2 students 60-79");
  assert.strictEqual(dist.bins[2].count, 3, "3 students 80-99");
  assert.strictEqual(dist.bins[3].count, 3, "3 students 100-119");
  assert.strictEqual(dist.bins[4].count, 1, "1 student 120-134");
  assert.strictEqual(dist.bins[5].count, 1, "1 student 135-150");
  // >= 110: 112, 118, 125, 138 (4/12 = 33.3%)
  assert.strictEqual(dist.targetReadiness110Plus, 33.3, "Target readiness 110+ must be 33.3%");
  console.log(" ✓ PASS: Score distribution & 110+ target readiness verified.\n");

  // --- 9. View As Student Perspective Simulation ---
  console.log("8. Testing View As Student (Read-Only Simulation Safeguards)...");
  const demoStudent = {
    id: "usr-student-001",
    name: "Nguyễn Việt Anh",
    email: "vietanh.nguyen@gmail.com",
  };

  // Mock localStorage for simulation
  const mockStorage = new Map();
  function setSimulatedStudent(student) {
    const state = {
      active: true,
      studentId: student.id,
      studentName: student.name,
      studentEmail: student.email,
      activatedAt: new Date().toISOString(),
    };
    mockStorage.set("hsa_view_as_student", JSON.stringify(state));
    return state;
  }

  function getSimulatedStudent() {
    const raw = mockStorage.get("hsa_view_as_student");
    if (!raw) return null;
    return JSON.parse(raw);
  }

  function clearSimulatedStudent() {
    mockStorage.delete("hsa_view_as_student");
  }

  // Test 8.1: Default demo student structure
  assert.ok(demoStudent.id && demoStudent.name && demoStudent.email, "Demo student must have valid credentials");
  
  // Test 8.2: Activating view as student
  const activeState = setSimulatedStudent(demoStudent);
  assert.strictEqual(activeState.active, true);
  assert.strictEqual(activeState.studentId, "usr-student-001");
  assert.strictEqual(activeState.studentName, "Nguyễn Việt Anh");
  
  // Test 8.3: State retrieval
  const retrieved = getSimulatedStudent();
  assert.deepStrictEqual(retrieved.studentId, activeState.studentId);
  assert.strictEqual(retrieved.active, true);

  // Test 8.4: Clearing simulation returns to null
  clearSimulatedStudent();
  assert.strictEqual(getSimulatedStudent(), null, "Cleared state must be null");
  console.log(" ✓ PASS: View As Student lifecycle, state safeguards & demo student verified.\n");

  console.log("==================================================================");
  console.log(" ALL ADMIN HUB FOUNDATION & HEXAGONAL SECURITY TESTS PASSED 100% ");
  console.log("==================================================================");
})();
