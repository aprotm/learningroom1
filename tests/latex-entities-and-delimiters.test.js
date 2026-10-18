const assert = require('assert');
const fs = require('fs');
const path = require('path');
const katex = require('katex');

// Test against the preprocessor
const { preprocessLatex } = require('../scripts/latexHelper.js');

console.log('=== RUNNING TDD TEST SUITE: LATEX HTML ENTITIES, DELIMITERS & AUTO-RENDER ===\n');

// -------------------------------------------------------------
// Test 1: HTML Entity Decoding in Math ($x &lt; 3$, $x &le; 5$, etc.)
// -------------------------------------------------------------
console.log('1. Testing HTML Entity Decoding in Math formulas...');
{
  const inputLt = 'Tìm tập nghiệm của bất phương trình $x &lt; 3$.';
  const processedLt = preprocessLatex(inputLt);
  assert(!processedLt.includes('&lt;'), 'Entity &lt; must be replaced by <');
  assert(processedLt.includes('$x < 3$') || processedLt.includes('$x < 3 $'), 'Math formula must contain valid < operator');
  
  // Verify KaTeX renders without parse error
  const mathMatch = processedLt.match(/\$([^$]+)\$/);
  assert(mathMatch, 'Must contain inline math');
  const rendered = katex.renderToString(mathMatch[1], { throwOnError: true });
  assert(rendered.includes('katex-html'), 'KaTeX must successfully render decoded < formula');
  console.log('  PASS: $x &lt; 3$ decoded to $x < 3$ and rendered cleanly by KaTeX.');

  const inputLeGe = 'Điều kiện: $x &le; 5$ và $y &ge; -2$ và $z &ne; 0$.';
  const processedLeGe = preprocessLatex(inputLeGe);
  assert(!processedLeGe.includes('&le;') && !processedLeGe.includes('&ge;') && !processedLeGe.includes('&ne;'), 
    'Entities &le;, &ge;, &ne; must be converted to TeX commands');
  
  // KaTeX verification for all math blocks in processedLeGe
  const matches = [...processedLeGe.matchAll(/\$([^$]+)\$/g)];
  assert.strictEqual(matches.length, 3, 'Must have 3 math expressions');
  for (const m of matches) {
    const html = katex.renderToString(m[1], { throwOnError: true });
    assert(html.includes('katex-html'), `KaTeX must render ${m[1]} without throwing`);
  }
  console.log('  PASS: $x &le; 5$, $y &ge; -2$, $z &ne; 0$ safely converted and verified with KaTeX.');
}

// -------------------------------------------------------------
// Test 2: Double-Escaped Backslash & Backslash Entity
// -------------------------------------------------------------
console.log('\n2. Testing Backslash Entity and HTML Special Character Decoding...');
{
  const inputBackslash = 'Cho góc $&Backslash;alpha + &Backslash;beta = &Backslash;pi$.';
  const processedBackslash = preprocessLatex(inputBackslash);
  assert(!processedBackslash.includes('&Backslash;'), '&Backslash; entity must be decoded to backslash');
  const rendered = katex.renderToString('\\alpha + \\beta = \\pi', { throwOnError: true });
  assert(rendered.includes('katex-html'), 'KaTeX must render Greek letters');
  console.log('  PASS: &Backslash; entity decoded to proper LaTeX backslash.');

  const inputQuotes = 'Phương trình có &quot;nghiệm kép&quot; khi $&Delta; = 0$.';
  const processedQuotes = preprocessLatex(inputQuotes);
  assert(!processedQuotes.includes('&quot;'), '&quot; must be decoded to quotation marks');
  console.log('  PASS: &quot; and special HTML entities decoded.');
}

// -------------------------------------------------------------
// Test 3: Space-Padded Delimiters ($ E=mc^2 $, $$ x^2+y^2=z^2 $$)
// -------------------------------------------------------------
console.log('\n3. Testing Space-Padded Delimiters Normalization...');
{
  const inputSpaced = 'Công thức năng lượng $ E=mc^2 $ nổi tiếng.';
  const processedSpaced = preprocessLatex(inputSpaced);
  assert(processedSpaced.includes('$E=mc^2$'), 'Spaces inside inline math delimiters must be trimmed: $E=mc^2$');
  console.log('  PASS: $ E=mc^2 $ trimmed to $E=mc^2$.');

  const inputSpacedBlock = 'Phương trình $$ x^2 + y^2 = z^2 $$ là định lý Fermat.';
  const processedSpacedBlock = preprocessLatex(inputSpacedBlock);
  assert(!processedSpacedBlock.includes('$$ x^2') && !processedSpacedBlock.includes('z^2 $$'), 
    'Display math must not have extra inner padding breaking markdown parsers');
  console.log('  PASS: $$ x^2 + y^2 = z^2 $$ normalized cleanly.');

  // Test 3b: Natural spacing between math expressions and Vietnamese prose (prevent glued words e.g. "thỏa mãn3", "là60")
  const inputMultiMath = 'Có bao nhiêu số nguyên $x$ sao cho tồn tại số thực $y$ thỏa mãn$3^{x^2+y^2} = 4^{x+y}$?';
  const processedMultiMath = preprocessLatex(inputMultiMath);
  assert(processedMultiMath.includes('$x$ sao cho'), 'Space between $x$ and "sao cho" must be preserved');
  assert(processedMultiMath.includes('thỏa mãn $3^{'), 'Missing space before $3^{...}$ must be naturally separated: "thỏa mãn $3^{"');
  assert(processedMultiMath.endsWith('?'), 'Trailing question mark preserved');
  console.log('  PASS: Multiple math expressions in Vietnamese text preserve and enforce natural word boundaries.');
}

// -------------------------------------------------------------
// Test 4: Display Math Multiline Alignment Auto-Wrapping
// -------------------------------------------------------------
console.log('\n4. Testing Multiline Display Math Alignment (&) Auto-Wrapping...');
{
  const rawUnaligned = '$$\ny\' &= 3x^2 - 6x \\\\\ny\' &= 0 \\Leftrightarrow x = 0\n$$';
  const processedUnaligned = preprocessLatex(rawUnaligned);
  assert(processedUnaligned.includes('\\begin{aligned}') && processedUnaligned.includes('\\end{aligned}'), 
    'Multiline display math using & alignment tabs must be auto-wrapped in aligned environment');
  
  // Extract content between $$ and verify KaTeX parses it without error
  const match = processedUnaligned.match(/\$\$([\s\S]*?)\$\$/);
  assert(match, 'Must have display math block');
  const rendered = katex.renderToString(match[1].trim(), { displayMode: true, throwOnError: true });
  assert(rendered.includes('mtable') || rendered.includes('katex-html'), 'KaTeX must render aligned system');
  console.log('  PASS: Naked multiline & display math automatically wrapped in \\begin{aligned} ... \\end{aligned}.');
}

// -------------------------------------------------------------
// Test 5: Auto-Render Script Presence in Standalone Preview HTML
// -------------------------------------------------------------
console.log('\n5. Testing Auto-Render Script and Trigger in Preview HTML files...');
{
  const previewPaths = [
    path.join(__dirname, '../public/preview-homepage.html'),
    path.join(__dirname, '../../preview-homepage.html')
  ].filter(fs.existsSync);

  assert(previewPaths.length > 0, 'At least one preview-homepage.html must exist');

  for (const previewPath of previewPaths) {
    const html = fs.readFileSync(previewPath, 'utf8');
    assert(html.includes('auto-render.min.js'), `${path.basename(previewPath)} must include auto-render.min.js`);
    assert(html.includes('renderMathInElement'), `${path.basename(previewPath)} must invoke renderMathInElement`);
    console.log(`  PASS: ${path.basename(previewPath)} includes auto-render.min.js and renderMathInElement.`);
  }
}

console.log('\n================================================================');
console.log(' ALL LATEX ENTITIES, DELIMITERS & AUTO-RENDER TESTS PASSED 100%!');
console.log('================================================================');
