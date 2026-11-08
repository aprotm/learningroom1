import React from 'react';
import ReactDOMServer from 'react-dom/server';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeRaw from 'rehype-raw';
import rehypeKatex from 'rehype-katex';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Read compiledLatexHelper
import compiledLatexHelper from './compiledLatexHelper.js';
const { preprocessLatex } = compiledLatexHelper;

function renderToHtml(text) {
  const pre = preprocessLatex(text);
  const element = React.createElement(
    ReactMarkdown,
    {
      remarkPlugins: [remarkGfm, remarkMath],
      rehypePlugins: [rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]],
    },
    pre
  );
  return ReactDOMServer.renderToStaticMarkup(element);
}

function test(text, label) {
  const html = renderToHtml(text);
  const hasError = html.includes('katex-error') || html.includes('#cc0000');
  console.log(`[${label}] Error: ${hasError}`);
  if (hasError) {
    const matches = html.match(/class="katex-error"[^>]*title="([^"]+)"[^>]*>([\s\S]*?)<\/span>/g);
    if (matches) {
      for (const m of matches) {
        const titleMatch = m.match(/title="([^"]+)"/);
        console.log('   ↳ Error Title:', titleMatch ? titleMatch[1] : 'unknown');
        console.log('   ↳ Error Tag:', m.slice(0, 120));
      }
    } else {
      console.log('   ↳ katex-error found in HTML');
    }
  }
}

// 1. Test the 4 cases from user screenshots
const d5 = JSON.parse(fs.readFileSync(path.join(__dirname, '../src/data/exams/dinh-luong-05.json'), 'utf8'));
const q1 = (d5.sections ? d5.sections[0].questions : d5.questions).find(q => (q.explanation || '').includes('m^2 + m - 2 < 0'));
test(q1.explanation, 'IMG 1 (dinh-luong-05-q40)');

const d9 = JSON.parse(fs.readFileSync(path.join(__dirname, '../src/data/exams/dinh-luong-09.json'), 'utf8'));
const q2 = (d9.sections ? d9.sections[0].questions : d9.questions).find(q => (q.explanation || '').includes('SCD'));
test(q2.explanation, 'IMG 2 (dinh-luong-09-q39)');

const q3 = (d9.sections ? d9.sections[0].questions : d9.questions).find(q => (q.explanation || '').includes('3x+2}-2'));
test(q3.explanation, 'IMG 3 (dinh-luong-09-q17)');

const d3 = JSON.parse(fs.readFileSync(path.join(__dirname, '../src/data/exams/dinh-luong-03.json'), 'utf8'));
const q4 = (d3.sections ? d3.sections[0].questions : d3.questions).find(q => (q.explanation || '').includes('3}{16}'));
test(q4.explanation, 'IMG 4 (dinh-luong-03-q47)');
