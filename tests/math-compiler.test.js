const assert = require("assert");
const katex = require("katex");
const {
  compileRawMathToLatex,
  compileMathInText,
  MathLexer,
  MathParser,
  LatexEmitter,
  TokenType,
} = require("../scripts/mathCompiler.js");

console.log("=== RUNNING MATHEMATICAL CODE COMPILER ENGINE TEST SUITE ===");

// -------------------------------------------------------------
// 1. Lexer & Tokenizer Tests
// -------------------------------------------------------------
console.log("\n1. Testing Lexer & Tokenizer...");
{
  const lexer = new MathLexer("lim(x->0, (sqrt(x+4)-2)/(x^2-x)) <= oo");
  const tokens = lexer.tokenize();
  assert(tokens.length > 0, "Tokens should not be empty");
  assert.strictEqual(tokens[0].type, TokenType.FUNCTION);
  assert.strictEqual(tokens[0].value, "lim");

  // Check arrow token
  const arrowTok = tokens.find((t) => t.type === TokenType.ARROW && t.value === "->");
  assert(arrowTok, "Should tokenize -> as arrow");

  // Check multi-character <= relation
  const lteTok = tokens.find((t) => t.type === TokenType.RELATION && t.value === "<=");
  assert(lteTok, "Should tokenize <= as relation");

  // Check symbol oo (infinity)
  const ooTok = tokens.find((t) => t.type === TokenType.SPECIAL_SYMBOL && t.value === "oo");
  assert(ooTok, "Should tokenize oo as special symbol");

  console.log(" PASS: Lexer tokenizes functions, multi-char relations, symbols, and operators.");
}

// -------------------------------------------------------------
// 2. Pure AST & Formula Compilations
// -------------------------------------------------------------
console.log("\n2. Testing Fractions & Radicals...");
{
  // Simple fraction
  const f1 = compileRawMathToLatex("(a+b)/(c+d)");
  assert.strictEqual(f1, "\\dfrac{a + b}{c + d}");

  // Complex radical fraction
  const f2 = compileRawMathToLatex("(sqrt(x+4)-2)/(x^2-x)");
  assert.strictEqual(f2, "\\dfrac{\\sqrt{x + 4} - 2}{x^{2} - x}");

  // Higher order roots
  const r1 = compileRawMathToLatex("root(3, x^2 + 1)");
  assert.strictEqual(r1, "\\sqrt[3]{x^{2} + 1}");

  const r2 = compileRawMathToLatex("cbrt(x)");
  assert.strictEqual(r2, "\\sqrt[3]{x}");

  console.log(" PASS: Fractions and radicals compile to \\dfrac and \\sqrt.");
}

console.log("\n3. Testing Calculus: Limits, Integrals, Sums...");
{
  // Limit
  const l1 = compileRawMathToLatex("lim(x->0, (sqrt(x+4)-2)/x)");
  assert(l1.includes("\\lim_{x \\to 0}"), "Limit should contain \\lim_{x \\to 0}");
  assert(l1.includes("\\dfrac{\\sqrt{x + 4} - 2}{x}"), "Limit argument should be formatted");

  // Integral with limits
  const i1 = compileRawMathToLatex("int(0, 1, x^2 dx)");
  assert.strictEqual(i1, "\\int_{0}^{1} x^{2} \\, dx");

  // Indefinite integral
  const i2 = compileRawMathToLatex("int(2x + 1 dx)");
  assert.strictEqual(i2, "\\int 2x + 1 \\, dx");

  // Summation
  const s1 = compileRawMathToLatex("sum(i=1, n, i^2)");
  assert.strictEqual(s1, "\\sum_{i = 1}^{n} i^{2}");

  console.log(" PASS: Calculus expressions (lim, int, sum) compile to standard LaTeX notation.");
}

console.log("\n4. Testing Functions, Powers, Subscripts & Relations...");
{
  // Logarithms
  const log1 = compileRawMathToLatex("log(3, x^2+1)");
  assert.strictEqual(log1, "\\log_{3}(x^{2} + 1)");

  const ln1 = compileRawMathToLatex("ln(x)");
  assert.strictEqual(ln1, "\\ln(x)");

  // Vectors
  const v1 = compileRawMathToLatex("vec(AB)");
  assert.strictEqual(v1, "\\vec{AB}");

  // Powers & subscripts
  const p1 = compileRawMathToLatex("x^(2x-1)");
  assert.strictEqual(p1, "x^{2x - 1}");

  const sub1 = compileRawMathToLatex("x_1");
  assert.strictEqual(sub1, "x_{1}");

  const sub2 = compileRawMathToLatex("u_min = -1");
  assert.strictEqual(sub2, "u_{\\min} = -1");

  // Multi-char relations and symbols
  const rel1 = compileRawMathToLatex("x <= 5");
  assert.strictEqual(rel1, "x \\le 5");

  const rel2 = compileRawMathToLatex("x >= 0");
  assert.strictEqual(rel2, "x \\ge 0");

  const rel3 = compileRawMathToLatex("x != 1");
  assert.strictEqual(rel3, "x \\ne 1");

  const sym1 = compileRawMathToLatex("+-3");
  assert.strictEqual(sym1, "\\pm3");

  console.log(" PASS: Functions, powers, subscripts, and relation operators compile accurately.");
}

// -------------------------------------------------------------
// 3. KaTeX Validation on Compiled Outputs
// -------------------------------------------------------------
console.log("\n5. Testing KaTeX Compatibility of Compiled Formulas...");
{
  const formulas = [
    compileRawMathToLatex("(sqrt(x+4)-2)/(x^2-x)"),
    compileRawMathToLatex("lim(x->0, (sqrt(x+4)-2)/x)"),
    compileRawMathToLatex("int(0, 1, x^2 dx)"),
    compileRawMathToLatex("sum(i=1, n, i^2)"),
    compileRawMathToLatex("log(3, x^2+1)"),
    compileRawMathToLatex("vec(AB) + vec(BC) = vec(AC)"),
    compileRawMathToLatex("u_min = -1"),
    compileRawMathToLatex("3^(2x-1) < 27"),
  ];

  for (const f of formulas) {
    const html = katex.renderToString(f, { throwOnError: true });
    assert(html.includes("katex"), `KaTeX should render formula without error: ${f}`);
  }
  console.log(" PASS: All compiled LaTeX expressions render cleanly in KaTeX engine without syntax errors.");
}

// -------------------------------------------------------------
// 4. In-Text Compiler Integration (`compileMathInText`)
// -------------------------------------------------------------
console.log("\n6. Testing In-Text Compilations (`compileMathInText`)...");
{
  // Mixed text with raw math
  const t1 = "Tìm giới hạn của hàm số lim(x->0, (sqrt(x+4)-2)/x) khi x tiến tới 0.";
  const c1 = compileMathInText(t1);
  assert(c1.includes("$\\lim_{x \\to 0} \\dfrac{\\sqrt{x + 4} - 2}{x}$"), "Should compile inline lim to KaTeX");
  assert(c1.startsWith("Tìm giới hạn của hàm số "), "Preserves preceding text");
  assert(c1.endsWith(" khi x tiến tới 0."), "Preserves trailing text");

  // Raw fractions in text
  const t2 = "Cho hàm số y = (x+1)/(x-1) có đồ thị là (C).";
  const c2 = compileMathInText(t2);
  assert(c2.includes("$y = \\dfrac{x + 1}{x - 1}$"), "Should compile y = (x+1)/(x-1) to LaTeX block");

  // Raw variable equation with decimals
  const t3 = "Sau khi giải phương trình ta thu được x = 0.8 phút.";
  const c3 = compileMathInText(t3);
  assert(c3.includes("$x = 0.8$ phút"), "Should compile x = 0.8 with decimal support");

  // Preservation of existing LaTeX
  const t4 = "Giá trị của $\\frac{a^3\\sqrt{2}}{3}$ và $$\\int_0^1 x dx$$ không đổi.";
  const c4 = compileMathInText(t4);
  assert.strictEqual(c4, t4, "Existing LaTeX blocks must be 100% unchanged");

  // Preservation of HTML tags
  const t5 = "Từ nào mang nghĩa <u>kiểm soát</u> trong các từ sau?";
  const c5 = compileMathInText(t5);
  assert.strictEqual(c5, t5, "HTML tags must be 100% preserved");

  // Zero false positives on English vocabulary definitions
  const t6 = "flora and fauna: động vật và thực vật = plants and animals: thực vật và động vật";
  const c6 = compileMathInText(t6);
  assert.strictEqual(c6, t6, "Vocabulary definition with = must not be falsely converted");

  const t7 = "phủ nhận = cancel out: triệt tiêu";
  const c7 = compileMathInText(t7);
  assert.strictEqual(c7, t7, "Vocabulary definition must not be falsely converted");

  const t8 = "chapter /ˈtʃæptə(r)/ (n). chương, đề tài";
  const c8 = compileMathInText(t8);
  assert.strictEqual(c8, t8, "Phonetics (r)/(n). must not be falsely converted to fraction");

  console.log(" PASS: In-text compilation preserves existing LaTeX, HTML tags, and ignores non-math text.");
}

console.log("\n=============================================================");
console.log(" ALL 6 MATHEMATICAL COMPILER TEST SUITES PASSED (100%)      ");
console.log("=============================================================\n");
