import test from "node:test";
import assert from "node:assert/strict";
import {
  shouldShowStandaloneImage,
  resolveOptionGridMode,
  classifyQuestionDisplay,
} from "../src/lib/questionLayoutHelper.ts";

test("shouldShowStandaloneImage hides duplicates matching markdown or HTML img", () => {
  assert.equal(shouldShowStandaloneImage("Đề bài", null), false);
  assert.equal(shouldShowStandaloneImage("Đề bài", ""), false);
  assert.equal(shouldShowStandaloneImage("Đề bài không ảnh", "/images/q1.png"), true);

  // Exact markdown duplicate
  assert.equal(
    shouldShowStandaloneImage("Cho hình ![hình](/images/q1.png)", "/images/q1.png"),
    false
  );

  // Leading slash & query string mismatch still deduplicated
  assert.equal(
    shouldShowStandaloneImage("Cho hình ![hình](images/q1.png?v=2)", "/images/q1.png"),
    false
  );

  // HTML img duplicate
  assert.equal(
    shouldShowStandaloneImage('<p>Xem <img src="/Images/graph%201.svg" /></p>', "/Images/graph 1.svg"),
    false
  );

  // Different image URL should still render
  assert.equal(
    shouldShowStandaloneImage("Cho ![a](/images/a.png)", "/images/b.png"),
    true
  );
});

test("resolveOptionGridMode switches to single column for block KaTeX, images, or long text", () => {
  // Compact short options -> two-col
  assert.equal(
    resolveOptionGridMode([
      { text: "$0$" },
      { text: "$1$" },
      { text: "$-1$" },
      { text: "$2$" },
    ]),
    "two-col"
  );

  // System of equations -> single
  assert.equal(
    resolveOptionGridMode([
      { text: "$\\begin{cases} x + y < 1 \\\\ x - 2y < 0 \\end{cases}$" },
      { text: "$\\begin{cases} x + y > 1 \\\\ x - 2y < 0 \\end{cases}$" },
    ]),
    "single"
  );

  // Display fraction -> single
  assert.equal(
    resolveOptionGridMode([{ text: "$\\dfrac{7}{11}$" }, { text: "$1$" }]),
    "single"
  );

  // Option image -> single
  assert.equal(
    resolveOptionGridMode([{ text: "Hình 1", imageUrl: "/img/opt1.png" }, { text: "Hình 2" }]),
    "single"
  );

  // Long Vietnamese sentence -> single
  assert.equal(
    resolveOptionGridMode([
      { text: "Tác giả bày tỏ sự lo lắng sâu sắc về tình trạng biến đổi khí hậu và môi trường." },
      { text: "Khách quan." },
    ]),
    "single"
  );
});

test("classifyQuestionDisplay detects array variation tables, cases, and display math", () => {
  const meta = classifyQuestionDisplay(
    "Bảng biến thiên: $$\\begin{array}{c|ccc} x & -\\infty & 0 & +\\infty \\end{array}$$"
  );
  assert.equal(meta.hasVariationTable, true);
  assert.equal(meta.hasDisplayMath, true);
  assert.equal(meta.hasEquationSystem, false);
});
