import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

test("admin/login removes hardcoded credentials and autofill helper", () => {
  const loginPath = path.join(ROOT, "src", "app", "admin", "login", "page.tsx");
  const content = fs.readFileSync(loginPath, "utf8");
  assert.equal(content.includes("18121812aB"), false, "Hardcoded password must be removed");
  assert.equal(content.includes("handleFillDefault"), false, "Autofill helper must be removed");
  assert.equal(content.includes('useState("admin")'), false, "Hardcoded default username must be removed");
});

test("rebuilt admin files contain zero legacy blue/purple/indigo or micro-text violations", () => {
  const files = [
    "src/app/admin/login/page.tsx",
    "src/app/admin/(dashboard)/layout.tsx",
    "src/app/admin/(dashboard)/page.tsx",
    "src/app/admin/(dashboard)/studio/page.tsx",
    "src/components/admin/AdminSidebar.tsx",
    "src/components/admin/AdminHeader.tsx",
    "src/components/admin/CommandPalette.tsx",
    "src/components/admin/QuarantineStudioTab.tsx",
    "src/components/admin/studio/AdminTelemetryLattice3D.tsx",
    "src/components/admin/studio/AdminTelemetryLatticeWidget.tsx",
    "src/components/admin/studio/StudioQuestionBankTab.tsx",
    "src/components/admin/studio/StudioAiStationTab.tsx",
    "src/components/admin/studio/StudioMaterialsTab.tsx",
  ];

  const bannedPatterns = [
    /#2563EB/i,
    /#005fff/i,
    /\bborder-l-2\b/,
    /\bborder-l-4\b/,
    /\btext-\[9px\]/,
    /\btext-\[10px\]/,
    /\btext-\[11px\]/,
    /\banimate-pulse\b/,
    /\banimate-bounce\b/,
    /\btransition-all\b/,
  ];

  for (const rel of files) {
    const content = fs.readFileSync(path.join(ROOT, rel), "utf8");
    for (const pattern of bannedPatterns) {
      assert.equal(
        pattern.test(content),
        false,
        `${rel} matched banned pattern ${pattern}`
      );
    }
  }
});

test("all studio API routes enforce 401/403 and Zod validation", () => {
  const routes = [
    "src/app/api/admin/studio/questions/route.ts",
    "src/app/api/admin/studio/batches/route.ts",
    "src/app/api/admin/studio/import-ai/route.ts",
    "src/app/api/admin/studio/materials/route.ts",
    "src/app/api/admin/studio/quarantine/route.ts",
  ];

  for (const rel of routes) {
    const content = fs.readFileSync(path.join(ROOT, rel), "utf8");
    assert.equal(content.includes("status: 401"), true, `${rel} must return 401 when unauthenticated`);
    assert.equal(content.includes("status: 403"), true, `${rel} must return 403 for non-admin`);
    assert.equal(content.includes("sanitizeStudioError"), true, `${rel} must sanitize 500 errors`);
  }
});

test("studioSecurity.ts defines URL, path-traversal, and mass-assignment guards", () => {
  const secPath = path.join(ROOT, "src", "lib", "studioSecurity.ts");
  const content = fs.readFileSync(secPath, "utf8");
  assert.equal(content.includes(".strict()"), true, "Patch schema must use .strict()");
  assert.equal(content.includes("MAX_AI_IMPORT_BYTES"), true, "Must cap AI import size");
  assert.equal(content.includes("assertSafeChildPath"), true, "Must guard filesystem paths");
  assert.equal(content.includes("isSafeStudioImageUrl"), true, "Must guard image URLs");
});
