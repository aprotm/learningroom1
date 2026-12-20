import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const HKDF_INFO = Buffer.from("hsa-learningroom-api-shield-v1", "utf8");
const TOKEN_LABEL = "hsa-shield-wrap-v1";
const ZW_START = "\uFEFF\u200B";
const ZW_END = "\u200B\uFEFF";
const ZW_ZERO = "\u200C";
const ZW_ONE = "\u200D";

function toBase64Url(buf) {
  return Buffer.from(buf)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function fromBase64Url(str) {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + "=".repeat(padLen), "base64");
}

function encodeZeroWidth(payload) {
  let bits = "";
  for (const b of Buffer.from(payload, "utf8")) {
    bits += b.toString(2).padStart(8, "0");
  }
  return ZW_START + [...bits].map((bit) => (bit === "1" ? ZW_ONE : ZW_ZERO)).join("") + ZW_END;
}

function extractZeroWidth(text) {
  const s = text.indexOf(ZW_START);
  if (s === -1) return null;
  const e = text.indexOf(ZW_END, s + ZW_START.length);
  if (e === -1) return null;
  const raw = text.slice(s + ZW_START.length, e);
  let bits = "";
  for (const ch of raw) {
    if (ch === ZW_ZERO) bits += "0";
    else if (ch === ZW_ONE) bits += "1";
    else return null;
  }
  const bytes = [];
  for (let i = 0; i < bits.length; i += 8) bytes.push(parseInt(bits.slice(i, i + 8), 2));
  return Buffer.from(bytes).toString("utf8");
}

test("ECDH P-256 + HKDF-SHA256 + AES-256-GCM browser <-> server round-trip", async () => {
  // Simulate browser Web Crypto client
  const clientPair = await crypto.webcrypto.subtle.generateKey(
    { name: "ECDH", namedCurve: "P-256" },
    false,
    ["deriveBits"]
  );
  const clientPubJwk = await crypto.webcrypto.subtle.exportKey("jwk", clientPair.publicKey);

  // Simulate server node:crypto ECDH
  const clientPubNode = crypto.createPublicKey({ key: clientPubJwk, format: "jwk" });
  const serverEcdh = crypto.generateKeyPairSync("ec", { namedCurve: "P-256" });
  const serverSecret = crypto.diffieHellman({ privateKey: serverEcdh.privateKey, publicKey: clientPubNode });
  const salt = crypto.randomBytes(16);
  const serverAesKey = Buffer.from(crypto.hkdfSync("sha256", serverSecret, salt, HKDF_INFO, 32));
  const serverPubJwk = serverEcdh.publicKey.export({ format: "jwk" });

  // Simulate server encrypting a sample HSA exam payload
  const sampleExam = {
    id: "dinh-luong-42",
    title: "Đề Thi ĐGNL HSA",
    sections: [{ id: "sec-1", questions: [{ id: "q1", text: "Cho hàm số $f(x) = x^2 + 1$. Tính $f(2)$." }] }],
  };
  const iv = crypto.randomBytes(12);
  const aad = Buffer.from("GET:/api/exams/dinh-luong-42", "utf8");
  const cipher = crypto.createCipheriv("aes-256-gcm", serverAesKey, iv);
  cipher.setAAD(aad);
  const ct = Buffer.concat([cipher.update(JSON.stringify(sampleExam), "utf8"), cipher.final(), cipher.getAuthTag()]);

  // Simulate browser deriving identical non-extractable key & decrypting
  const t0 = performance.now();
  const importedServerPub = await crypto.webcrypto.subtle.importKey(
    "jwk",
    serverPubJwk,
    { name: "ECDH", namedCurve: "P-256" },
    false,
    []
  );
  const sharedBits = await crypto.webcrypto.subtle.deriveBits(
    { name: "ECDH", public: importedServerPub },
    clientPair.privateKey,
    256
  );
  const hkdfBase = await crypto.webcrypto.subtle.importKey("raw", sharedBits, "HKDF", false, ["deriveKey"]);
  const clientAesKey = await crypto.webcrypto.subtle.deriveKey(
    { name: "HKDF", hash: "SHA-256", salt, info: HKDF_INFO },
    hkdfBase,
    { name: "AES-GCM", length: 256 },
    false,
    ["decrypt"]
  );
  const plaintext = await crypto.webcrypto.subtle.decrypt(
    { name: "AES-GCM", iv, additionalData: aad },
    clientAesKey,
    ct
  );
  const elapsedMs = performance.now() - t0;
  const decoded = JSON.parse(new TextDecoder().decode(plaintext));

  assert.deepEqual(decoded, sampleExam);
  assert.ok(elapsedMs < 50, `Expected fast decrypt (<50ms), got ${elapsedMs.toFixed(2)}ms`);

  // Red-team attack 1: replay ciphertext with wrong AAD (exam swap) MUST FAIL
  await assert.rejects(
    crypto.webcrypto.subtle.decrypt(
      { name: "AES-GCM", iv, additionalData: Buffer.from("GET:/api/exams/dinh-luong-99", "utf8") },
      clientAesKey,
      ct
    )
  );

  // Red-team attack 2: flip 1 bit in ciphertext MUST FAIL
  const tamperedCt = Buffer.from(ct);
  tamperedCt[0] ^= 0x01;
  await assert.rejects(
    crypto.webcrypto.subtle.decrypt({ name: "AES-GCM", iv, additionalData: aad }, clientAesKey, tamperedCt)
  );

  // Red-team attack 3: client cannot export non-extractable AES key
  await assert.rejects(crypto.webcrypto.subtle.exportKey("raw", clientAesKey));
});

test("Invisible forensic watermark round-trip & visible text fidelity", () => {
  const stem = "Tìm giá trị lớn nhất của hàm số $y = -x^2 + 4x$ trên $[0; 3]$.";
  const tag = "user_hs_1024:a9f3e21b";
  const watermarked = stem + encodeZeroWidth(tag);

  assert.equal(extractZeroWidth(watermarked), tag);
  const stripped = watermarked.replace(/[\u200B\u200C\u200D\uFEFF]/g, "");
  assert.equal(stripped, stem);
});

test("Static hardening audit across modified repository files", () => {
  const root = process.cwd();
  const authCode = fs.readFileSync(path.join(root, "src/lib/auth.ts"), "utf8");
  const mwCode = fs.readFileSync(path.join(root, "src/middleware.ts"), "utf8");
  const qRoute = fs.readFileSync(path.join(root, "src/app/api/questions/route.ts"), "utf8");
  const qIdRoute = fs.readFileSync(path.join(root, "src/app/api/questions/[id]/route.ts"), "utf8");
  const examRoute = fs.readFileSync(path.join(root, "src/app/api/exams/[id]/route.ts"), "utf8");
  const previewModal = fs.readFileSync(path.join(root, "src/components/exam/ExamPreviewModal.tsx"), "utf8");
  const cipherCode = fs.readFileSync(path.join(root, "src/lib/apiCipher.ts"), "utf8");

  // Hardcoded production fallback secret MUST be gone
  assert.ok(!authCode.includes("hsa_super_secret_enterprise_anti_hack_key_2026_x99"));
  assert.ok(!mwCode.includes("hsa_super_secret_enterprise_anti_hack_key_2026_x99"));

  // /api/questions and /api/questions/[id] MUST reject non-admins
  assert.ok(qRoute.includes('session.role !== "admin"') && qRoute.includes("status: 403"));
  assert.ok(qIdRoute.includes('session.role !== "admin"') && qIdRoute.includes("status: 403"));

  // Auth check in /api/questions/[id] MUST happen before DB lookup
  assert.ok(qIdRoute.indexOf('session.role !== "admin"') < qIdRoute.indexOf("getQuestionById"));

  // /api/exams/[id] MUST enforce shield + encrypt + watermark
  assert.ok(examRoute.includes("resolveShieldKey") && examRoute.includes("encryptApiPayload") && examRoute.includes("watermarkExamForClient"));

  // Client preview modal MUST use secureFetchJson
  assert.ok(previewModal.includes("secureFetchJson"));

  // Middleware MUST block preview/test HTML leaks in production
  assert.ok(mwCode.includes("preview[-_].*") && mwCode.includes("test_.*"));

  // Constant-time session binding check present
  assert.ok(cipherCode.includes("timingSafeEqual"));
});
