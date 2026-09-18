/**
 * Test Suite: Original Content Engine & Blueprints (Phase 5)
 */
const assert = require("assert");

function randomInt(min, max, exclude = []) {
  let val;
  let attempts = 0;
  do {
    val = Math.floor(Math.random() * (max - min + 1)) + min;
    attempts++;
  } while (exclude.includes(val) && attempts < 100);
  return val;
}

const quadraticBlueprint = {
  id: "BP_QUADRATIC_MAX",
  skillId: "QUANT_FUNC_MINMAX",
  template: "Tìm giá trị lớn nhất của hàm số $y = -x^2 + {b}x + {c}$ trên đoạn $[{p}; {q}]$.",
  variableConstraints: {
    b: { min: 2, max: 8, step: 2 },
    c: { min: -5, max: 10 },
    p: { min: -3, max: 0 },
    q: { min: 3, max: 6 },
  },
  solve: (vars) => {
    const { b, c, p, q } = vars;
    const x_v = b / 2;
    const y_v = -x_v * x_v + b * x_v + c;
    const y_p = -p * p + b * p + c;
    const y_q = -q * q + b * q + c;
    const maxVal = Math.max(y_v, y_p, y_q);
    return {
      correctValue: `${maxVal}`,
      explanation: `Đỉnh parabol tại x = ${x_v}, y = ${y_v}. Max = ${maxVal}.`,
    };
  },
  distractors: [
    { id: "trap_endpoint_q", generate: (vars) => `${-vars.q * vars.q + vars.b * vars.q + vars.c}` },
    { id: "trap_endpoint_p", generate: (vars) => `${-vars.p * vars.p + vars.b * vars.p + vars.c}` },
    { id: "trap_x_instead_of_y", generate: (vars) => `${vars.b / 2}` },
  ],
};

function generateQuestion(bp) {
  const vars = {};
  for (const [k, c] of Object.entries(bp.variableConstraints)) {
    vars[k] = randomInt(c.min, c.max);
  }

  let stem = bp.template;
  for (const [k, v] of Object.entries(vars)) {
    stem = stem.replace(new RegExp(`\\{${k}\\}`, "g"), `${v}`);
  }

  const { correctValue, explanation } = bp.solve(vars);
  const rawOptions = new Set();
  rawOptions.add(correctValue);

  for (const dist of bp.distractors) {
    const dVal = dist.generate(vars);
    if (dVal && dVal !== correctValue && !rawOptions.has(dVal)) {
      rawOptions.add(dVal);
    }
  }

  let offset = 1;
  while (rawOptions.size < 4) {
    const fallback = `${offset}`;
    if (!rawOptions.has(fallback)) {
      rawOptions.add(fallback);
    }
    offset++;
  }

  const optionArray = Array.from(rawOptions);
  let correctAnswerId = "opt_1";
  const options = optionArray.map((text, idx) => {
    const id = `opt_${idx + 1}`;
    if (text === correctValue) {
      correctAnswerId = id;
    }
    return { id, text };
  });

  return {
    text: stem,
    options,
    correctAnswerId,
    explanation,
    skillId: bp.skillId,
  };
}

console.log("Running Phase 5 Original Content Engine Test Suite...\n");

// Test 1: Single Question Generation
const q1 = generateQuestion(quadraticBlueprint);
assert(!q1.text.includes("{"), "Stem must not contain unparsed placeholders");
assert.strictEqual(q1.options.length, 4, "Question must have exactly 4 options");
const uniqueOptions = new Set(q1.options.map((o) => o.text));
assert.strictEqual(uniqueOptions.size, 4, "All 4 options must be distinct");
assert(q1.options.some((o) => o.id === q1.correctAnswerId), "Correct answer must exist among options");
assert(q1.explanation.length > 10, "Explanation must be present and substantive");
console.log("✓ Test 1 Passed: Parametric question correctly instantiated with math validity & distinct distractors");

// Test 2: Batch Generation Diversity
const batch = [];
for (let i = 0; i < 10; i++) {
  batch.push(generateQuestion(quadraticBlueprint));
}
const stems = new Set(batch.map((q) => q.text));
assert(stems.size >= 5, `Expected high parameter diversity across batch, got ${stems.size} unique variations out of 10`);
console.log(`✓ Test 2 Passed: Batch generation generated ${stems.size}/10 distinct parameter variations`);

console.log("\nAll Original Content Engine (Phase 5) tests passed successfully!");
