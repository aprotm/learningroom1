import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

test("Confirm Key Change & Answer Lock Safety Mechanism Suite", async (t) => {
  const modalPath = path.resolve(process.cwd(), "src/components/admin/ConfirmKeyChangeModal.tsx");
  const questionsPagePath = path.resolve(process.cwd(), "src/app/admin/(dashboard)/questions/page.tsx");

  await t.test("1. ConfirmKeyChangeModal component exists and adheres to safety requirements", () => {
    assert.ok(fs.existsSync(modalPath), "ConfirmKeyChangeModal.tsx must exist");
    const content = fs.readFileSync(modalPath, "utf-8");

    // Must have warning title and lock indicators
    assert.ok(content.includes("Cảnh Báo Thay Đổi Đáp Án Đúng (Key)"), "Must have prominent warning header");
    assert.ok(content.includes("Khóa bảo vệ phát hiện yêu cầu đổi key"), "Must communicate lock protection");
    assert.ok(content.includes("Đáp án HIỆN TẠI"), "Must display current answer");
    assert.ok(content.includes("Đáp án MỚI"), "Must display target new answer");
    assert.ok(content.includes("Hủy bỏ"), "Must have explicit Cancel button to prevent accidental changes");
    assert.ok(content.includes("Xác nhận đổi sang đáp án"), "Must have deliberate confirm action");
  });

  await t.test("2. Questions page enforces Key Lock and routes option clicks through ConfirmKeyChangeModal", () => {
    assert.ok(fs.existsSync(questionsPagePath), "questions/page.tsx must exist");
    const content = fs.readFileSync(questionsPagePath, "utf-8");

    // Check handleRequestKeyChange existence
    assert.ok(content.includes("handleRequestKeyChange"), "Must implement handleRequestKeyChange instead of silent direct update");
    assert.ok(content.includes("ConfirmKeyChangeModal"), "Must render ConfirmKeyChangeModal in questions page");
    assert.ok(content.includes("pendingKeyChange"), "Must track pending key change state");

    // Check lock indicators in UI
    assert.ok(content.includes("Khóa Key chống nhấn nhầm"), "Must have lock indicator badge on header toolbar");
    assert.ok(content.includes("Key đã khóa"), "Must visually mark options with lock protection");
    assert.ok(content.includes("Bảo vệ Key:"), "Must explain lock protection in option footer");
  });

  await t.test("3. Accidental single-click instant toggle is blocked", () => {
    const content = fs.readFileSync(questionsPagePath, "utf-8");

    // Option clicks in both cluster and single questions must route to handleRequestKeyChange
    const optionClickMatches = content.match(/onClick=\{\(\) => handleRequestKeyChange\(q, opt, oIdx\)\}/g);
    assert.ok(optionClickMatches && optionClickMatches.length >= 2, "Both cluster and single question options must route to handleRequestKeyChange");

    // Ensure raw handleQuickSetCorrect is no longer directly bound to option click
    assert.ok(!content.includes("handleQuickSetCorrect(q.id, opt.id)"), "Option clicks must NOT execute unconfirmed 1-click updates");
  });
});
