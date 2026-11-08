const { unified } = require('unified');
const remarkParse = require('remark-parse');
const remarkMath = require('remark-math');
const remarkRehype = require('remark-rehype');
const rehypeRaw = require('rehype-raw');
const rehypeKatex = require('rehype-katex');
const rehypeStringify = require('rehype-stringify');
const fs = require('fs');
const path = require('path');

const { preprocessLatex } = require('./compiledLatexHelper.js');

const processor = unified()
  .use(remarkParse)
  .use(remarkMath)
  .use(remarkRehype, { allowDangerousHtml: true })
  .use(rehypeRaw)
  .use(rehypeKatex, { strict: false, throwOnError: false })
  .use(rehypeStringify);

async function testRender(text, label) {
  const pre = preprocessLatex(text);
  const file = await processor.process(pre);
  const html = String(file);
  const hasError = html.includes('katex-error') || html.includes('#cc0000');
  console.log(`[${label}] Error: ${hasError}`);
  if (hasError) {
    const m = html.match(/class="katex-error"[^>]*title="([^"]+)"[^>]*>([\s\S]*?)<\/span>/);
    if (m) {
      console.log('   ↳ Error Title:', m[1]);
      console.log('   ↳ Error HTML snippet:', m[2].slice(0, 100));
    } else {
      console.log('   ↳ Error found in HTML but match regex failed');
    }
  }
  return { hasError, html };
}

async function main() {
  // Test the 4 cases from user screenshots
  const d5 = JSON.parse(fs.readFileSync('src/data/exams/dinh-luong-05.json', 'utf8'));
  const q1 = (d5.sections ? d5.sections[0].questions : d5.questions).find(q => (q.explanation || '').includes('m^2 + m - 2 < 0'));
  await testRender(q1.explanation, 'IMG 1 (dinh-luong-05-q40)');

  const d9 = JSON.parse(fs.readFileSync('src/data/exams/dinh-luong-09.json', 'utf8'));
  const q2 = (d9.sections ? d9.sections[0].questions : d9.questions).find(q => (q.explanation || '').includes('SCD'));
  await testRender(q2.explanation, 'IMG 2 (dinh-luong-09-q39)');

  const q3 = (d9.sections ? d9.sections[0].questions : d9.questions).find(q => (q.explanation || '').includes('3x+2}-2'));
  await testRender(q3.explanation, 'IMG 3 (dinh-luong-09-q17)');

  const d3 = JSON.parse(fs.readFileSync('src/data/exams/dinh-luong-03.json', 'utf8'));
  const q4 = (d3.sections ? d3.sections[0].questions : d3.questions).find(q => (q.explanation || '').includes('3}{16}'));
  await testRender(q4.explanation, 'IMG 4 (dinh-luong-03-q47)');
}

main().catch(console.error);
