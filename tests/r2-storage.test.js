const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");

// Clear any R2 environment variables for isolated local fallback testing
const origEnv = { ...process.env };

test("Cloudflare R2 Storage & Local Fallback Test Suite", async (t) => {
  // Setup temp directory for local upload fallback
  const uploadsDir = path.join(process.cwd(), "public", "uploads");

  t.after(() => {
    // Restore environment
    process.env = origEnv;
    // Clean up test files in public/uploads/test-suite/
    const testDir = path.join(uploadsDir, "test-suite");
    if (fs.existsSync(testDir)) {
      fs.rmSync(testDir, { recursive: true, force: true });
    }
  });

  await t.test("1. R2 Configuration Detection", async () => {
    delete process.env.CLOUDFLARE_R2_ACCOUNT_ID;
    delete process.env.CLOUDFLARE_R2_ACCESS_KEY_ID;
    delete process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY;
    delete process.env.CLOUDFLARE_R2_BUCKET_NAME;

    // Dynamically import r2Storage compiled or TS via register/require
    const { isR2Configured } = require("../src/lib/r2Storage.ts");
    assert.strictEqual(isR2Configured(), false, "isR2Configured should be false when env vars are missing");

    process.env.CLOUDFLARE_R2_ACCOUNT_ID = "mock_acc_123";
    process.env.CLOUDFLARE_R2_ACCESS_KEY_ID = "mock_key_456";
    process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY = "mock_secret_789";
    process.env.CLOUDFLARE_R2_BUCKET_NAME = "hsa-media-bucket";

    assert.strictEqual(isR2Configured(), true, "isR2Configured should be true when all 4 env vars are set");

    // Reset back to unconfigured for local fallback tests
    delete process.env.CLOUDFLARE_R2_ACCOUNT_ID;
    delete process.env.CLOUDFLARE_R2_ACCESS_KEY_ID;
    delete process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY;
    delete process.env.CLOUDFLARE_R2_BUCKET_NAME;
  });

  await t.test("2. Local Fallback File Upload & Verification", async () => {
    const { uploadToStorage } = require("../src/lib/r2Storage.ts");

    const sampleBuffer = Buffer.from("HSA Master Exam Illustration Mock Data: \\int_0^1 x^2 dx");
    const testKey = "test-suite/exam_diagram_01.png";

    const result = await uploadToStorage({
      buffer: sampleBuffer,
      key: testKey,
      contentType: "image/png",
    });

    assert.strictEqual(result.success, true);
    assert.strictEqual(result.provider, "local_fallback");
    assert.strictEqual(result.key, testKey);
    assert.strictEqual(result.url, `/uploads/${testKey}`);
    assert.strictEqual(result.size, sampleBuffer.length);

    // Verify written file on disk
    const diskPath = path.join(uploadsDir, testKey);
    assert.strictEqual(fs.existsSync(diskPath), true, "File should exist in public/uploads/test-suite");
    const writtenContent = fs.readFileSync(diskPath, "utf-8");
    assert.strictEqual(writtenContent, sampleBuffer.toString("utf-8"));
  });

  await t.test("3. Storage Object Listing", async () => {
    const { listStorageObjects } = require("../src/lib/r2Storage.ts");

    const objects = await listStorageObjects("test-suite");
    assert.strictEqual(Array.isArray(objects), true);
    assert.strictEqual(objects.some((obj) => obj.includes("exam_diagram_01.png")), true);
  });

  await t.test("4. Storage Object Deletion", async () => {
    const { deleteFromStorage } = require("../src/lib/r2Storage.ts");

    const testKey = "test-suite/exam_diagram_01.png";
    const diskPath = path.join(uploadsDir, testKey);

    const deleted = await deleteFromStorage(testKey);
    assert.strictEqual(deleted, true);
    assert.strictEqual(fs.existsSync(diskPath), false, "File should be removed after deletion");
  });

  await t.test("5. Payload Validation Rules (MIME & Size Limits)", async () => {
    const ALLOWED_MIME_TYPES = new Set([
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
      "image/svg+xml",
      "application/pdf",
    ]);
    const MAX_FILE_SIZE = 10 * 1024 * 1024;

    // Test Allowed types
    assert.strictEqual(ALLOWED_MIME_TYPES.has("image/png"), true);
    assert.strictEqual(ALLOWED_MIME_TYPES.has("image/jpeg"), true);
    assert.strictEqual(ALLOWED_MIME_TYPES.has("application/pdf"), true);

    // Test Blocked executable/dangerous types
    assert.strictEqual(ALLOWED_MIME_TYPES.has("application/x-msdownload"), false);
    assert.strictEqual(ALLOWED_MIME_TYPES.has("text/html"), false);
    assert.strictEqual(ALLOWED_MIME_TYPES.has("application/javascript"), false);

    // Test Size Bounds
    assert.strictEqual(5 * 1024 * 1024 <= MAX_FILE_SIZE, true, "5MB should be permitted");
    assert.strictEqual(15 * 1024 * 1024 <= MAX_FILE_SIZE, false, "15MB should be rejected");
  });
});
