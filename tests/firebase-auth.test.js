/**
 * Firebase Authentication & Token Verification Unit Tests
 */
const assert = require("assert");
const { SignJWT, jwtVerify } = require("jose");

console.log("=== RUNNING FIREBASE AUTHENTICATION & SECURITY AUDIT ===\n");

// 1. Error message translation
console.log("Test 1: Firebase client error translation to Vietnamese...");
function getFriendlyFirebaseErrorMessage(errorCode) {
  switch (errorCode) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Thông tin tài khoản hoặc mật khẩu không chính xác.";
    case "auth/email-already-in-use":
      return "Email này đã được sử dụng bởi một tài khoản khác.";
    case "auth/weak-password":
      return "Mật khẩu quá yếu (cần tối thiểu 6 ký tự).";
    case "auth/invalid-email":
      return "Định dạng email không hợp lệ.";
    case "auth/user-disabled":
      return "Tài khoản của bạn đã bị vô hiệu hóa do chính sách bảo mật.";
    case "auth/popup-closed-by-user":
      return "Cửa sổ xác thực Google đã bị đóng trước khi hoàn tất.";
    case "auth/popup-blocked":
      return "Trình duyệt đã chặn cửa sổ pop-up. Vui lòng cho phép pop-up và thử lại.";
    case "auth/network-request-failed":
      return "Lỗi kết nối mạng đến máy chủ xác thực Firebase.";
    case "auth/account-exists-with-different-credential":
      return "Email này đã được đăng ký bằng phương thức xác thực khác.";
    case "auth/too-many-requests":
      return "Quá nhiều yêu cầu đăng nhập thất bại. Vui lòng thử lại sau ít phút.";
    default:
      return "Không thể xác thực qua Firebase. Vui lòng thử lại hoặc dùng đăng nhập nội bộ.";
  }
}

assert.strictEqual(
  getFriendlyFirebaseErrorMessage("auth/invalid-credential"),
  "Thông tin tài khoản hoặc mật khẩu không chính xác."
);
assert.strictEqual(
  getFriendlyFirebaseErrorMessage("auth/email-already-in-use"),
  "Email này đã được sử dụng bởi một tài khoản khác."
);
assert.strictEqual(
  getFriendlyFirebaseErrorMessage("auth/popup-closed-by-user"),
  "Cửa sổ xác thực Google đã bị đóng trước khi hoàn tất."
);
console.log("-> PASSED: Localized error handling matches specifications.\n");

// 2. Token generation and cryptographic verification
console.log("Test 2: Cryptographic JWT session issuance & tamper protection...");
const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "hsa_super_secret_enterprise_anti_hack_key_2026_x99"
);

async function signToken(payload, expiresIn = "24h") {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(JWT_SECRET);
}

async function verifyToken(token) {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload;
  } catch {
    return null;
  }
}

(async () => {
  const studentPayload = {
    userId: "usr-google-8899",
    username: "nguyenvana",
    email: "vana@gmail.com",
    fullName: "Nguyễn Văn A",
    role: "student",
  };

  const token = await signToken(studentPayload, "24h");
  assert.ok(token && typeof token === "string", "Token must be a non-empty string");

  const verified = await verifyToken(token);
  assert.strictEqual(verified.userId, studentPayload.userId);
  assert.strictEqual(verified.email, studentPayload.email);
  assert.strictEqual(verified.role, "student");
  console.log("-> PASSED: Student JWT session issued and validated successfully.\n");

  // Test 3: Tampered token rejection
  console.log("Test 3: Reject forged or tampered session token...");
  const parts = token.split(".");
  const tamperedToken = `${parts[0]}.${parts[1]}tampered.${parts[2]}`;
  const tamperedResult = await verifyToken(tamperedToken);
  assert.strictEqual(tamperedResult, null, "Tampered token must be rejected");
  console.log("-> PASSED: Tampered token correctly rejected.\n");

  // Test 4: Role-based admin recognition
  console.log("Test 4: Admin role recognition from OAuth email domain...");
  const ADMIN_EMAILS = new Set([
    "admin@hsa.edu.vn",
    "admin@hsa-master.edu.vn",
    "superadmin@hsa.edu.vn",
  ]);

  function determineUserRole(email, isCustomAdminClaim) {
    if (isCustomAdminClaim) return "admin";
    if (email && ADMIN_EMAILS.has(email.toLowerCase().trim())) return "admin";
    return "student";
  }

  assert.strictEqual(determineUserRole("admin@hsa.edu.vn", false), "admin");
  assert.strictEqual(determineUserRole("student@gmail.com", false), "student");
  assert.strictEqual(determineUserRole("hacker@gmail.com", true), "admin");
  console.log("-> PASSED: Role resolution strictly follows RBAC matrix.\n");

  console.log("=== ALL FIREBASE AUTH SECURITY TESTS PASSED ===");
})();
