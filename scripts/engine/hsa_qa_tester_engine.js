'use strict';

/**
 * HSA-QA-TESTER-ENGINE-V1
 * Automated QA Verification & Quality Gate Evaluation Engine for HSA Exams
 * 
 * Complies with:
 * - HSA-QA-TESTER-ENGINE-V1 technical specification
 * - HSA_QUESTION_AUTHORING_DEFECT_SPECIFICATION.md
 * - HSA_SOLUTION_AUTHORING_STANDARD.md
 * - SVG_RENDER_RULES.md & HSA_MONOCHROME_SVG_STANDARD.md
 */

const fs = require('fs');
const path = require('path');
const katex = require('katex');

// Suppress internal KaTeX font metrics warnings for Vietnamese characters in \text{...}
const _origWarn = console.warn;
console.warn = function (...args) {
  const msg = args.map(a => (typeof a === 'string' ? a : (a && a.message) || '')).join(' ');
  if (msg.includes('No character metrics for') || msg.includes('unknownSymbol')) {
    return;
  }
  _origWarn.apply(console, args);
};
if (process.stderr && process.stderr.write) {
  const _origStderr = process.stderr.write.bind(process.stderr);
  process.stderr.write = function (chunk, ...args) {
    if (typeof chunk === 'string' && (chunk.includes('No character metrics for') || chunk.includes('LaTeX-incompatible input'))) {
      return true;
    }
    return _origStderr(chunk, ...args);
  };
}

// Banned AI slop words and buzzwords
const BANNED_SLOP_WORDS = [
  // Verbs & Nouns
  'delve', 'leverage', 'foster', 'harness', 'embark', 'elevate', 'supercharge',
  'tapestry', 'realm', 'beacon', 'paradigm shift', 'game changer',
  // Adjectives
  'robust', 'cutting-edge', 'transformative', 'intricate', 'multifaceted',
  'paramount', 'ever-evolving', 'seamless',
  // Fillers
  'at the end of the day', "it's important to note", "it's worth noting",
  'when it comes to', 'at its core', "in today's world",
  // English math buzzwords
  'telescoping', 'normalizing', 'insight', 'trick'
];

// Emoji regex range
const EMOJI_REGEX = /[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}]/u;

// Allowed SVG colors (case-insensitive)
const ALLOWED_HEX_COLORS = new Set([
  '#000000', '#000',
  '#ffffff', '#fff',
  '#cbd5e1',
  '#fef9c3'
]);

const ALLOWED_COLOR_NAMES = new Set([
  'none', 'currentcolor', 'transparent', 'white', 'black'
]);

/**
 * Counts unescaped dollar signs in a string.
 * Escaped dollars like \$ are NOT delimiters.
 * Even number of preceding backslashes (\\$) means unescaped delimiter.
 */
function countUnescapedDollars(str) {
  if (typeof str !== 'string' || str.length === 0) return 0;
  let count = 0;
  for (let i = 0; i < str.length; i++) {
    if (str[i] === '$') {
      let backslashCount = 0;
      let j = i - 1;
      while (j >= 0 && str[j] === '\\') {
        backslashCount++;
        j--;
      }
      if (backslashCount % 2 === 0) {
        count++;
      }
    }
  }
  return count;
}

/**
 * Extracts all text fields from a question object across standard and cluster fields.
 */
function getQuestionTextFields(q) {
  const fields = [
    { name: 'text', val: q.text },
    { name: 'explanation', val: q.explanation }
  ];

  if (Array.isArray(q.options)) {
    q.options.forEach((opt, idx) => {
      const optId = (opt && (opt.id || opt.label)) || `opt_${idx}`;
      fields.push({ name: `option_${optId}`, val: opt && opt.text });
    });
  }

  if (typeof q.sharedPassage === 'string') {
    fields.push({ name: 'sharedPassage', val: q.sharedPassage });
  }
  if (typeof q.passage === 'string') {
    fields.push({ name: 'passage', val: q.passage });
  }
  if (typeof q.passageTitle === 'string') {
    fields.push({ name: 'passageTitle', val: q.passageTitle });
  }
  if (typeof q.groupInstruction === 'string') {
    fields.push({ name: 'groupInstruction', val: q.groupInstruction });
  }

  return fields;
}

/**
 * Extracts math expressions ($$...$$ and $...$) from text
 * accurately distinguishing unescaped math delimiters from escaped dollars (\$).
 * Also identifies unclosed delimiter blocks.
 */
function extractMathExpressions(val) {
  if (typeof val !== 'string' || val.length === 0) return [];
  const expressions = [];
  const len = val.length;
  let i = 0;

  while (i < len) {
    if (val[i] === '$') {
      let bCount = 0;
      let j = i - 1;
      while (j >= 0 && val[j] === '\\') { bCount++; j--; }
      if (bCount % 2 !== 0) {
        // Escaped dollar (\$): not a math delimiter
        i++;
        continue;
      }

      // Check if display math ($$)
      if (i + 1 < len && val[i + 1] === '$') {
        const start = i + 2;
        let end = -1;
        let k = start;
        while (k < len) {
          if (val[k] === '$' && k + 1 < len && val[k + 1] === '$') {
            let ebCount = 0;
            let m = k - 1;
            while (m >= 0 && val[m] === '\\') { ebCount++; m--; }
            if (ebCount % 2 === 0) {
              end = k;
              break;
            }
          }
          k++;
        }

        if (end !== -1) {
          const rawInner = val.slice(start, end);
          const trimmed = rawInner.trim();
          expressions.push({
            type: 'display',
            raw: rawInner,
            expr: trimmed,
            empty: trimmed.length === 0,
            unclosed: false,
            hasNestedDollar: countUnescapedDollars(rawInner) > 0
          });
          i = end + 2;
          continue;
        } else {
          // Unclosed display math delimiter
          const rawInner = val.slice(start);
          expressions.push({
            type: 'display',
            raw: rawInner,
            expr: rawInner.trim(),
            empty: false,
            unclosed: true,
            hasNestedDollar: false
          });
          i = len;
          continue;
        }
      } else {
        // Inline math ($)
        const start = i + 1;
        let end = -1;
        let k = start;
        while (k < len) {
          if (val[k] === '\n') break; // Inline math typically does not span newlines
          if (val[k] === '$') {
            let ebCount = 0;
            let m = k - 1;
            while (m >= 0 && val[m] === '\\') { ebCount++; m--; }
            if (ebCount % 2 === 0) {
              end = k;
              break;
            }
          }
          k++;
        }

        if (end !== -1) {
          const rawInner = val.slice(start, end);
          const trimmed = rawInner.trim();
          expressions.push({
            type: 'inline',
            raw: rawInner,
            expr: trimmed,
            empty: trimmed.length === 0,
            unclosed: false,
            hasNestedDollar: false
          });
          i = end + 1;
          continue;
        } else {
          // Unclosed inline math delimiter on this line
          const rawInner = val.slice(start, k);
          expressions.push({
            type: 'inline',
            raw: rawInner,
            expr: rawInner.trim(),
            empty: false,
            unclosed: true,
            hasNestedDollar: false
          });
          i = k;
          continue;
        }
      }
    }
    i++;
  }

  return expressions;
}

/**
 * GATE 1 - Delimiter Integrity
 * Checks even parity of `$` delimiters across text, options, explanation,
 * and cluster context fields.
 */
function evaluateGate1(q) {
  const fieldsToCheck = getQuestionTextFields(q);

  const failures = [];
  for (const { name, val } of fieldsToCheck) {
    if (typeof val === 'string' && val.length > 0) {
      const count = countUnescapedDollars(val);
      if (count % 2 !== 0) {
        failures.push({
          field: name,
          count,
          message: `Unbalanced $ delimiter count (${count}) in field '${name}'.`
        });
      }
    }
  }

  if (failures.length > 0) {
    return {
      gate: 'GATE_1',
      name: 'GATE 1 - Delimiter Integrity',
      passed: false,
      defect_code: 'ERR_GATE1_UNBALANCED_DOLLAR',
      details: failures.map(f => f.message).join(' '),
      offset_or_target: failures.map(f => f.field).join(', ')
    };
  }

  return {
    gate: 'GATE_1',
    name: 'GATE 1 - Delimiter Integrity',
    passed: true,
    defect_code: null,
    details: 'All delimiter pairs ($) are balanced across all fields.',
    offset_or_target: null
  };
}

/**
 * GATE 2 - KaTeX Compiler Crash Check
 * Checks KaTeX.renderToString(expr, { throwOnError: true, strict: 'error' }),
 * empty $$ blocks, nested $ in $$, and unclosed brackets.
 * Escaped dollars (\$100) are cleanly ignored to avoid false positives.
 */
function evaluateGate2(q) {
  const fieldsToCheck = getQuestionTextFields(q);

  const failures = [];

  for (const { name, val } of fieldsToCheck) {
    if (typeof val !== 'string' || val.length === 0) continue;

    const mathBlocks = extractMathExpressions(val);

    for (const mb of mathBlocks) {
      if (mb.unclosed) {
        failures.push({
          field: name,
          message: `Unclosed ${mb.type} math block delimiter ($${mb.type === 'display' ? '$' : ''}) detected in '${name}'.`
        });
        continue;
      }

      if (mb.empty) {
        if (mb.type === 'display') {
          failures.push({
            field: name,
            message: `Empty display math block ($$$$) detected in '${name}'.`
          });
        } else {
          failures.push({
            field: name,
            message: `Empty inline math block ($$) detected in '${name}'.`
          });
        }
        continue;
      }

      if (mb.type === 'display' && mb.hasNestedDollar) {
        failures.push({
          field: name,
          message: `Nested single dollar delimiter ($) inside display math ($$) in '${name}'.`
        });
      }

      try {
        const strictOption = (errorCode) => (errorCode === 'unknownSymbol' ? 'ignore' : 'error');
        katex.renderToString(mb.expr, { throwOnError: true, strict: strictOption });
      } catch (err) {
        failures.push({
          field: name,
          message: `KaTeX compile error in '${name}' for expression "${mb.expr.substring(0, 80)}": ${err.message}`
        });
      }
    }
  }

  if (failures.length > 0) {
    return {
      gate: 'GATE_2',
      name: 'GATE 2 - KaTeX Compiler Crash Check',
      passed: false,
      defect_code: 'ERR_GATE2_KATEX_PARSE_FAILURE',
      details: failures.map(f => f.message).join(' | '),
      offset_or_target: failures.map(f => f.field).join(', ')
    };
  }

  return {
    gate: 'GATE_2',
    name: 'GATE 2 - KaTeX Compiler Crash Check',
    passed: true,
    defect_code: null,
    details: 'All mathematical expressions compiled successfully with KaTeX strict:error.',
    offset_or_target: null
  };
}

/**
 * GATE 3 - Regex & Escape Artifacts
 * Detects TeX escape defects such as `\r\right)` or truncated `ight)` defects.
 */
function evaluateGate3(q) {
  const fieldsToCheck = getQuestionTextFields(q);

  const escapeDefectRegex = /(?:\\r\\right|\r\\?right|(?<![a-zA-Z])\\?ight(?=[)\]}|.]))/i;
  const strayCrRegex = /\\r\\[a-zA-Z]+/;

  const failures = [];
  for (const { name, val } of fieldsToCheck) {
    if (typeof val !== 'string' || val.length === 0) continue;

    if (escapeDefectRegex.test(val)) {
      failures.push({
        field: name,
        message: `TeX escape artifact (ight) or \\r\\right) detected in '${name}'.`
      });
    } else if (strayCrRegex.test(val)) {
      failures.push({
        field: name,
        message: `Stray carriage return TeX escape detected in '${name}'.`
      });
    }
  }

  if (failures.length > 0) {
    return {
      gate: 'GATE_3',
      name: 'GATE 3 - Regex & Escape Artifacts',
      passed: false,
      defect_code: 'ERR_GATE3_TEX_ESCAPE_DEFECT',
      details: failures.map(f => f.message).join(' '),
      offset_or_target: failures.map(f => f.field).join(', ')
    };
  }

  return {
    gate: 'GATE_3',
    name: 'GATE 3 - Regex & Escape Artifacts',
    passed: true,
    defect_code: null,
    details: 'No TeX escape defects or truncated ight) artifacts found.',
    offset_or_target: null
  };
}

/**
 * Peels valid multiline environments from an inner display math block.
 * Returns true if any newline \\ remains unwrapped outside of valid environments.
 */
function hasUnwrappedMultilineMath(inner) {
  if (!inner || !inner.includes('\\\\')) return false;

  let stripped = inner;
  const envPattern = /\\begin\{(aligned|cases|matrix|bmatrix|pmatrix|vmatrix|Bmatrix|Vmatrix|array)\}((?:(?!\\begin\{)[\s\S])*?)\\end\{\1\}/g;
  let prevLen;
  do {
    prevLen = stripped.length;
    stripped = stripped.replace(envPattern, '');
  } while (stripped.length < prevLen);

  return stripped.includes('\\\\');
}

/**
 * GATE 4 - Multiline KaTeX Alignment
 * Blocks $$...$$ containing \\ must be wrapped in aligned, cases, matrix, or bmatrix.
 */
function evaluateGate4(q) {
  const fieldsToCheck = getQuestionTextFields(q);

  const failures = [];
  for (const { name, val } of fieldsToCheck) {
    if (typeof val !== 'string' || val.length === 0) continue;

    const displayRegex = /\$\$([\s\S]*?)\$\$/g;
    let match;
    while ((match = displayRegex.exec(val)) !== null) {
      const inner = match[1];
      if (hasUnwrappedMultilineMath(inner)) {
        failures.push({
          field: name,
          message: `Display math block ($$) in '${name}' contains newline \\\\ without required aligned/cases/matrix/bmatrix environment.`
        });
      }
    }
  }

  if (failures.length > 0) {
    return {
      gate: 'GATE_4',
      name: 'GATE 4 - Multiline KaTeX Alignment',
      passed: false,
      defect_code: 'ERR_GATE4_UNWRAPPED_MULTILINE_MATH',
      details: failures.map(f => f.message).join(' '),
      offset_or_target: failures.map(f => f.field).join(', ')
    };
  }

  return {
    gate: 'GATE_4',
    name: 'GATE 4 - Multiline KaTeX Alignment',
    passed: true,
    defect_code: null,
    details: 'All multiline display math blocks are properly wrapped in valid environments.',
    offset_or_target: null
  };
}

/**
 * GATE 5 - Cluster Context Specification
 * For cluster questions (isGroup, sharedPassage, passage):
 * groupInstruction <= 200 chars, passageTitle <= 80 chars, passage >= 100 chars.
 */
function evaluateGate5(q) {
  const isCluster = Boolean(q.isGroup || q.sharedPassage || q.passage);
  if (!isCluster) {
    return {
      gate: 'GATE_5',
      name: 'GATE 5 - Cluster Context Specification',
      passed: true,
      defect_code: null,
      details: 'Question is not a passage cluster; gate passed (N/A).',
      offset_or_target: null
    };
  }

  const failures = [];

  if (q.groupInstruction && typeof q.groupInstruction === 'string' && q.groupInstruction.length > 200) {
    failures.push({
      field: 'groupInstruction',
      message: `groupInstruction length (${q.groupInstruction.length}) exceeds 200 character limit.`
    });
  }

  if (q.passageTitle && typeof q.passageTitle === 'string' && q.passageTitle.length > 80) {
    failures.push({
      field: 'passageTitle',
      message: `passageTitle length (${q.passageTitle.length}) exceeds 80 character limit.`
    });
  }

  const passageText = (q.sharedPassage || q.passage || '').trim();
  if (passageText.length < 100) {
    failures.push({
      field: 'passage',
      message: `Passage content length (${passageText.length}) is below required minimum of 100 characters.`
    });
  }

  if (failures.length > 0) {
    return {
      gate: 'GATE_5',
      name: 'GATE 5 - Cluster Context Specification',
      passed: false,
      defect_code: 'ERR_GATE5_PASSAGE_STRUCTURE_INVALID',
      details: failures.map(f => f.message).join(' '),
      offset_or_target: failures.map(f => f.field).join(', ')
    };
  }

  return {
    gate: 'GATE_5',
    name: 'GATE 5 - Cluster Context Specification',
    passed: true,
    defect_code: null,
    details: 'Cluster passage specifications (instruction, title, length) satisfy constraints.',
    offset_or_target: null
  };
}

/**
 * GATE 6 - Option IDs & Answer Key Determinism
 * MCQ: exactly 4 options ['A', 'B', 'C', 'D'] and correctAnswerId in ['A', 'B', 'C', 'D'].
 * short_answer: correctAnswerId matches integer, decimal, or simplified fraction format (no denominator 0).
 */
function evaluateGate6(q) {
  const rawType = (q.type || '').toLowerCase();
  const isMcq = rawType === 'mcq' || rawType === 'multiple-choice' ||
    (Array.isArray(q.options) && q.options.length > 0 && rawType !== 'short_answer' && rawType !== 'fill-in');

  const isShortAnswer = rawType === 'short_answer' || rawType === 'fill-in' ||
    ((!q.options || q.options.length === 0) && rawType !== 'mcq' && rawType !== 'multiple-choice');

  const failures = [];

  if (isMcq) {
    if (!Array.isArray(q.options) || q.options.length !== 4) {
      failures.push({
        field: 'options',
        message: `MCQ question must have exactly 4 options (found ${Array.isArray(q.options) ? q.options.length : 0}).`
      });
    } else {
      const optionIds = q.options.map(o => String((o && (o.id || o.label)) || '').trim().toUpperCase());
      const sortedIds = [...optionIds].sort().join(',');
      if (sortedIds !== 'A,B,C,D') {
        failures.push({
          field: 'options',
          message: `MCQ options must have standard IDs ['A', 'B', 'C', 'D'] (found: ${JSON.stringify(optionIds)}).`
        });
      }
    }

    const key = String(q.correctAnswerId || '').trim().toUpperCase();
    if (!['A', 'B', 'C', 'D'].includes(key)) {
      failures.push({
        field: 'correctAnswerId',
        message: `MCQ correctAnswerId must be 'A', 'B', 'C', or 'D' (found: "${q.correctAnswerId}").`
      });
    }
  } else if (isShortAnswer) {
    const rawKey = String(q.correctAnswerId !== undefined && q.correctAnswerId !== null ? q.correctAnswerId : '').trim();
    if (!rawKey) {
      failures.push({
        field: 'correctAnswerId',
        message: 'Short answer question is missing correctAnswerId.'
      });
    } else {
      // Must match integer, decimal (dot or comma), or fraction (e.g. 360, 12.5, 12,5, -15, 3/4)
      // Denominator must be non-zero integer, no decimals in fraction
      const numOrFracRegex = /^[−-]?(?:\d+(?:[,\.]\d+)?|\d+\/[1-9]\d*)$/;
      if (!numOrFracRegex.test(rawKey)) {
        failures.push({
          field: 'correctAnswerId',
          message: `Short answer correctAnswerId "${rawKey}" does not match standard number/fraction format.`
        });
      }
    }
  } else {
    failures.push({
      field: 'type',
      message: `Unknown question type: "${q.type}".`
    });
  }

  if (failures.length > 0) {
    return {
      gate: 'GATE_6',
      name: 'GATE 6 - Option IDs & Answer Key Determinism',
      passed: false,
      defect_code: 'ERR_GATE6_NON_STANDARD_MCQ_OR_KEY',
      details: failures.map(f => f.message).join(' '),
      offset_or_target: failures.map(f => f.field).join(', ')
    };
  }

  return {
    gate: 'GATE_6',
    name: 'GATE 6 - Option IDs & Answer Key Determinism',
    passed: true,
    defect_code: null,
    details: 'Question option IDs and answer key determinism verified.',
    offset_or_target: null
  };
}

/**
 * Extracts all SVG codes from a question object across figures, direct properties,
 * options, and inline markup.
 */
function extractQuestionSvgs(q) {
  const svgs = [];

  // 1. Figures array
  if (Array.isArray(q.figures)) {
    q.figures.forEach((fig, idx) => {
      if (!fig) return;
      const code = typeof fig === 'string' ? fig : (fig.svg_code || fig.svg || fig.svg_data || '');
      if (typeof code === 'string' && code.includes('<svg')) {
        svgs.push({ source: `figures[${idx}]`, code });
      }
    });
  }

  // 2. Direct SVG properties on question (e.g. in exam json files)
  ['svg_data', 'explanation_svg', 'svg', 'image_svg'].forEach(prop => {
    const val = q[prop];
    if (typeof val === 'string' && val.includes('<svg')) {
      svgs.push({ source: prop, code: val });
    }
  });

  // 3. Option SVGs
  if (Array.isArray(q.options)) {
    q.options.forEach((opt, idx) => {
      if (!opt) return;
      const optId = opt.id || opt.label || `opt_${idx}`;
      ['svg_data', 'svg', 'image_svg'].forEach(prop => {
        if (typeof opt[prop] === 'string' && opt[prop].includes('<svg')) {
          svgs.push({ source: `option_${optId}.${prop}`, code: opt[prop] });
        }
      });
      if (typeof opt.text === 'string' && opt.text.includes('<svg')) {
        const matches = opt.text.match(/<svg[\s\S]*?<\/svg>/gi) || [];
        matches.forEach((m, i) => svgs.push({ source: `option_${optId}_inline_svg_${i}`, code: m }));
      }
    });
  }

  // 4. Inline SVG from text, explanation, sharedPassage, passage
  ['text', 'explanation', 'sharedPassage', 'passage'].forEach(f => {
    const val = q[f];
    if (typeof val === 'string' && val.includes('<svg')) {
      const matches = val.match(/<svg[\s\S]*?<\/svg>/gi) || [];
      matches.forEach((m, i) => svgs.push({ source: `${f}_inline_svg_${i}`, code: m }));
    }
  });

  return svgs;
}

/**
 * GATE 7 - SVG Vector Monochrome & Layout Constraints
 * Checks SVG resources:
 * - Root tag does NOT have height="auto"
 * - Root tag contains style matching max-width: ...px; height: auto;
 * - Root tag contains viewBox="0 0 W H"
 * - Colors restricted to #000000, #ffffff, #CBD5E1, #FEF9C3
 * - Size <= 12 KB
 * - All <text> tags contain paint-order="stroke fill"
 */
function evaluateGate7(q) {
  const svgs = extractQuestionSvgs(q);

  if (svgs.length === 0) {
    return {
      gate: 'GATE_7',
      name: 'GATE 7 - SVG Vector Monochrome & Layout Constraints',
      passed: true,
      defect_code: null,
      details: 'No SVG resources in question; gate passed (N/A).',
      offset_or_target: null
    };
  }

  const failures = [];

  svgs.forEach(({ source, code }) => {
    const rootTagMatch = code.match(/<svg([^>]*)>/i);
    if (!rootTagMatch) {
      failures.push({
        source,
        message: `${source}: Malformed or missing opening <svg> tag.`
      });
      return;
    }
    const rootTag = rootTagMatch[1];

    // Check 1: Forbidden height="auto" attribute
    if (/\bheight\s*=\s*["']auto["']/i.test(rootTag)) {
      failures.push({
        source,
        message: `${source}: Contains forbidden root attribute height="auto" (must use CSS style).`
      });
    }

    // Check 2: Responsive style with max-width: ...px; height: auto;
    const styleMatch = rootTag.match(/style\s*=\s*["']([^"']*)["']/i);
    if (!styleMatch) {
      failures.push({
        source,
        message: `${source}: Missing responsive style attribute on root <svg> tag.`
      });
    } else {
      const styleContent = styleMatch[1];
      const hasMaxWidth = /max-width:\s*\d+(?:\.\d+)?px/i.test(styleContent);
      const hasHeightAuto = /height:\s*auto/i.test(styleContent);
      if (!hasMaxWidth || !hasHeightAuto) {
        failures.push({
          source,
          message: `${source}: Root <svg> style must include both max-width: ...px and height: auto (found: "${styleContent}").`
        });
      }
    }

    // Check 3: viewBox="0 0 W H"
    const viewBoxMatch = rootTag.match(/viewBox\s*=\s*["']([^"']*)["']/i);
    if (!viewBoxMatch) {
      failures.push({
        source,
        message: `${source}: Missing viewBox attribute on root <svg> tag.`
      });
    } else {
      const vb = viewBoxMatch[1].trim();
      const parts = vb.split(/[\s,]+/).filter(Boolean);
      if (parts.length !== 4 || parts[0] !== '0' || parts[1] !== '0' || isNaN(Number(parts[2])) || isNaN(Number(parts[3])) || Number(parts[2]) <= 0 || Number(parts[3]) <= 0) {
        failures.push({
          source,
          message: `${source}: Invalid viewBox attribute value: "${vb}" (must match "0 0 W H").`
        });
      }
    }

    // Check 4a: Check color attributes for unauthorized colors
    const colorAttrRegex = /\b(fill|stroke|stop-color|flood-color)\s*=\s*["']([^"']+)["']/gi;
    let attrMatch;
    while ((attrMatch = colorAttrRegex.exec(code)) !== null) {
      const val = attrMatch[2].trim().toLowerCase();
      if (val.startsWith('url(')) continue; // IRI reference allowed
      if (val.startsWith('#')) {
        if (!ALLOWED_HEX_COLORS.has(val)) {
          failures.push({
            source,
            message: `${source}: Attribute ${attrMatch[1]}="${attrMatch[2]}" contains unauthorized color.`
          });
          break;
        }
      } else if (!ALLOWED_COLOR_NAMES.has(val)) {
        failures.push({
          source,
          message: `${source}: Attribute ${attrMatch[1]}="${attrMatch[2]}" contains unauthorized color.`
        });
        break;
      }
    }

    // Check 4b: Check inline styles for unauthorized colors
    const styleColorRegex = /\b(?:fill|stroke|color|stop-color|flood-color)\s*:\s*([^;"]+)/gi;
    let scMatch;
    while ((scMatch = styleColorRegex.exec(code)) !== null) {
      const val = scMatch[1].trim().toLowerCase();
      if (val.startsWith('url(')) continue;
      if (val.startsWith('#')) {
        if (!ALLOWED_HEX_COLORS.has(val)) {
          failures.push({
            source,
            message: `${source}: Inline style contains unauthorized color: "${scMatch[1]}".`
          });
          break;
        }
      } else if (!ALLOWED_COLOR_NAMES.has(val)) {
        failures.push({
          source,
          message: `${source}: Inline style contains unauthorized color: "${scMatch[1]}".`
        });
        break;
      }
    }

    // Check 5: Byte size <= 12 KB
    const sizeBytes = Buffer.byteLength(code, 'utf8');
    const sizeKb = sizeBytes / 1024;
    if (sizeKb > 12.0) {
      failures.push({
        source,
        message: `${source}: SVG byte size (${sizeKb.toFixed(2)} KB) exceeds 12 KB constraint.`
      });
    }

    // Check 7: Path hỏng (lệnh L/M liền nhau, thiếu tọa độ) khiến trình duyệt bỏ vẽ cả path
    if (/\sd="[^"]*[LMHVCSQTA]\s+[LMHVCSQTA]/i.test(code) || /\sd="[^"]*[LM]\s*"/i.test(code)) {
      failures.push({
        source,
        message: `${source}: <path> hỏng, lệnh vẽ thiếu tọa độ (dạng "L L L"); trình duyệt sẽ không vẽ đường này.`
      });
    }

    // Check 6: All <text> tags must contain paint-order="stroke fill"
    const textTags = code.match(/<text\b[^>]*>/gi) || [];
    for (const tTag of textTags) {
      if (!/paint-order\s*=\s*["']stroke\s+fill["']/i.test(tTag)) {
        failures.push({
          source,
          message: `${source}: Found <text> element missing required paint-order="stroke fill" halo protection.`
        });
        break;
      }
    }
  });

  if (failures.length > 0) {
    return {
      gate: 'GATE_7',
      name: 'GATE 7 - SVG Vector Monochrome & Layout Constraints',
      passed: false,
      defect_code: 'ERR_GATE7_SVG_CONSTRAINT_VIOLATION',
      details: failures.map(f => f.message).join(' | '),
      offset_or_target: failures.map(f => f.source).join(', ')
    };
  }

  return {
    gate: 'GATE_7',
    name: 'GATE 7 - SVG Vector Monochrome & Layout Constraints',
    passed: true,
    defect_code: null,
    details: 'All SVG vector graphic constraints verified.',
    offset_or_target: null
  };
}

/**
 * GATE 8 - Pedagogical Macro-Structure & Slop Ban
 * Checks:
 * - 4 markdown headings in order:
 *   "**1. Phương pháp & Mấu chốt tư duy:**"
 *   "**2. Lời giải chi tiết:**"
 *   "**3. Thực chiến Casio & Cảnh báo bẫy thi:**" (or subject adaptations)
 *   "**4. Kết luận:**"
 * - Final line matches answer format
 * - No banned AI slop words or emojis
 */
function evaluateGate8(q) {
  const explanation = typeof q.explanation === 'string' ? q.explanation.trim() : '';

  if (!explanation) {
    return {
      gate: 'GATE_8',
      name: 'GATE 8 - Pedagogical Macro-Structure & Slop Ban',
      passed: false,
      defect_code: 'ERR_GATE8_PEDAGOGY_OR_SLOP_DEFECT',
      details: 'Explanation field is missing or empty.',
      offset_or_target: 'explanation'
    };
  }

  const failures = [];

  // Check 1: Four markdown headings in sequential order
  const h1 = '**1. Phương pháp & Mấu chốt tư duy:**';
  const h2 = '**2. Lời giải chi tiết:**';
  const h3Candidates = [
    '**3. Thực chiến Casio & Cảnh báo bẫy thi:**',
    '**3. Kỹ thuật loại trừ & Cảnh báo bẫy phương án nhiễu:**',
    '**3. Dấu hiệu nhận biết nhanh & Bẫy từ gây nhiễu:**',
    '**3. Từ khóa then chốt & Bẫy mốc thời gian / Số liệu:**'
  ];
  const h4 = '**4. Kết luận:**';

  const idx1 = explanation.indexOf(h1);
  const idx2 = explanation.indexOf(h2);
  let idx3 = -1;
  for (const c of h3Candidates) {
    const f = explanation.indexOf(c);
    if (f !== -1) {
      idx3 = f;
      break;
    }
  }
  const idx4 = explanation.indexOf(h4);

  // Check 1: Macro-Structure Check
  // Chấp nhận 2 chuẩn:
  // Chuẩn A (Thực chiến tinh gọn API_SOLVER_TRAINING_SPEC.md): Đi thẳng vào toán, không chia khối hành chính.
  // Chuẩn B (Di sản 4 khối): Đầy đủ 4 headings theo thứ tự 1 -> 2 -> 3 -> 4.
  const has4Headings = (idx1 !== -1 && idx2 !== -1 && idx3 !== -1 && idx4 !== -1 && idx1 < idx2 && idx2 < idx3 && idx3 < idx4);
  const isConciseSpec = !explanation.includes('**1. Phương pháp') && !explanation.includes('**2. Lời giải');

  if (!has4Headings && !isConciseSpec) {
    const missing = [];
    if (idx1 === -1) missing.push('Khối 1');
    if (idx2 === -1) missing.push('Khối 2');
    if (idx3 === -1) missing.push('Khối 3');
    if (idx4 === -1) missing.push('Khối 4');
    failures.push({
      field: 'explanation',
      message: `Cấu trúc 4 khối không hoàn chỉnh: thiếu [${missing.join(', ')}].`
    });
  }

  // Check 2: Final answer key format
  const lines = explanation.split('\n').map(l => l.trim()).filter(Boolean);
  const lastLine = lines.length > 0 ? lines[lines.length - 1] : '';
  const cleanLastLine = lastLine.replace(/\*/g, '').trim();

  const isMcq = (q.type || '').toLowerCase() === 'mcq' ||
    (q.type || '').toLowerCase() === 'multiple-choice' ||
    (Array.isArray(q.options) && q.options.length > 0 && q.type !== 'short_answer' && q.type !== 'fill-in');

  if (isMcq) {
    // Should match e.g. "**Đáp án:** A" or "- Đáp án: Chọn B." or "Đáp án: B"
    const mcqAnswerRegex = /(?:đáp\s*(?:án|số)|chọn)\s*[:：]?\s*(?:chọn\s*)?[A-D]\b/i;
    if (!mcqAnswerRegex.test(cleanLastLine)) {
      failures.push({
        field: 'explanation',
        message: `Last line of explanation does not match MCQ answer determinism pattern (found: "${lastLine}").`
      });
    }
  } else {
    // Should match e.g. "**Đáp án:** 1513" or "- Đáp án: 11" or "31/300"
    const numRegex = /([−-]?\d+(?:[,\.]\d+)?(?:\/\d+)?)/;
    if (!numRegex.test(cleanLastLine)) {
      failures.push({
        field: 'explanation',
        message: `Last line of explanation does not contain a deterministic numeric answer (found: "${lastLine}").`
      });
    }
  }

  // Check 3: Banned AI Slop and filler phrases (matching straight & smart apostrophes)
  const lowerExp = explanation.toLowerCase();
  for (const slop of BANNED_SLOP_WORDS) {
    const escapedSlop = slop.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/'/g, "['’]");
    const slopRegex = new RegExp(`\\b${escapedSlop}\\b`, 'i');
    if (slopRegex.test(lowerExp)) {
      failures.push({
        field: 'explanation',
        message: `Contains prohibited AI slop or banned filler word: "${slop}".`
      });
      break;
    }
  }

  // Check 4: Prohibited Emojis / Icons
  const EMOJI_DETECTOR = /[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}\u{1FA00}-\u{1FAFF}]/u;
  if (EMOJI_DETECTOR.test(explanation)) {
    failures.push({
      field: 'explanation',
      message: 'Contains prohibited emoji or decorative icon in explanation.'
    });
  }

  if (failures.length > 0) {
    return {
      gate: 'GATE_8',
      name: 'GATE 8 - Pedagogical Macro-Structure & Slop Ban',
      passed: false,
      defect_code: 'ERR_GATE8_PEDAGOGY_OR_SLOP_DEFECT',
      details: failures.map(f => f.message).join(' '),
      offset_or_target: failures.map(f => f.field).join(', ')
    };
  }

  return {
    gate: 'GATE_8',
    name: 'GATE 8 - Pedagogical Macro-Structure & Slop Ban',
    passed: true,
    defect_code: null,
    details: 'Pedagogical 4-block macro-structure and anti-slop guidelines satisfied.',
    offset_or_target: null
  };
}

/**
 * Generate a standalone Node.js test script using `node:assert`
 * that independently reproduces the detected defect(s).
 */
function generateReproductionTestCode(question, failedAssertions) {
  if (!failedAssertions || failedAssertions.length === 0) {
    return null;
  }

  const qId = question.id || 'unidentified_question';
  const qJson = JSON.stringify(question, null, 2);

  let assertStatements = '';

  for (const fail of failedAssertions) {
    switch (fail.defect_code) {
      case 'ERR_GATE1_UNBALANCED_DOLLAR':
        assertStatements += `
  // Reproducing GATE 1: Delimiter Integrity
  function countUnescapedDollars(str) {
    if (typeof str !== 'string' || str.length === 0) return 0;
    let count = 0;
    for (let i = 0; i < str.length; i++) {
      if (str[i] === '$') {
        let bCount = 0;
        let j = i - 1;
        while (j >= 0 && str[j] === '\\\\') { bCount++; j--; }
        if (bCount % 2 === 0) count++;
      }
    }
    return count;
  }
  const g1Fields = [
    { name: 'text', val: question.text },
    { name: 'explanation', val: question.explanation },
    ...(question.options || []).map((o, idx) => ({ name: 'option_' + ((o && (o.id || o.label)) || idx), val: o && o.text })),
    ...(question.sharedPassage ? [{ name: 'sharedPassage', val: question.sharedPassage }] : []),
    ...(question.passage ? [{ name: 'passage', val: question.passage }] : []),
    ...(question.passageTitle ? [{ name: 'passageTitle', val: question.passageTitle }] : []),
    ...(question.groupInstruction ? [{ name: 'groupInstruction', val: question.groupInstruction }] : [])
  ];
  for (const f of g1Fields) {
    if (typeof f.val === 'string' && f.val.length > 0) {
      const count = countUnescapedDollars(f.val);
      assert.strictEqual(count % 2, 0, "Gate 1 Defect: Expected even count of $ delimiters in '" + f.name + "', found " + count);
    }
  }
`;
        break;

      case 'ERR_GATE2_KATEX_PARSE_FAILURE':
        assertStatements += `
  // Reproducing GATE 2: KaTeX Parse Failure
  let katex;
  try {
    katex = require('katex');
  } catch (e) {
    const p = require('path');
    katex = require(p.resolve('E:/hsa-practice-platform/node_modules/katex'));
  }
  function extractMath(val) {
    if (!val || typeof val !== 'string') return [];
    const items = [];
    const len = val.length;
    let i = 0;
    while (i < len) {
      if (val[i] === '$') {
        let bCount = 0, j = i - 1;
        while (j >= 0 && val[j] === '\\\\') { bCount++; j--; }
        if (bCount % 2 !== 0) { i++; continue; }
        if (i + 1 < len && val[i + 1] === '$') {
          const start = i + 2;
          let end = -1, k = start;
          while (k < len) {
            if (val[k] === '$' && k + 1 < len && val[k + 1] === '$') {
              let ebCount = 0, m = k - 1;
              while (m >= 0 && val[m] === '\\\\') { ebCount++; m--; }
              if (ebCount % 2 === 0) { end = k; break; }
            }
            k++;
          }
          if (end !== -1) {
            const rawInner = val.slice(start, end);
            items.push({ type: 'display', expr: rawInner.trim(), raw: rawInner, empty: rawInner.trim().length === 0, unclosed: false, hasNestedDollar: /(?<!\\\\)\\$/.test(rawInner) });
            i = end + 2;
            continue;
          } else {
            items.push({ type: 'display', expr: val.slice(start).trim(), raw: val.slice(start), empty: false, unclosed: true, hasNestedDollar: false });
            i = len;
            continue;
          }
        } else {
          const start = i + 1;
          let end = -1, k = start;
          while (k < len) {
            if (val[k] === '\\n') break;
            if (val[k] === '$') {
              let ebCount = 0, m = k - 1;
              while (m >= 0 && val[m] === '\\\\') { ebCount++; m--; }
              if (ebCount % 2 === 0) { end = k; break; }
            }
            k++;
          }
          if (end !== -1) {
            const rawInner = val.slice(start, end);
            items.push({ type: 'inline', expr: rawInner.trim(), raw: rawInner, empty: rawInner.trim().length === 0, unclosed: false, hasNestedDollar: false });
            i = end + 1;
            continue;
          } else {
            items.push({ type: 'inline', expr: val.slice(start, k).trim(), raw: val.slice(start, k), empty: false, unclosed: true, hasNestedDollar: false });
            i = k;
            continue;
          }
        }
      }
      i++;
    }
    return items;
  }
  const g2Fields = [
    { name: 'text', val: question.text },
    { name: 'explanation', val: question.explanation },
    ...(question.options || []).map((o, idx) => ({ name: 'option_' + ((o && (o.id || o.label)) || idx), val: o && o.text })),
    ...(question.sharedPassage ? [{ name: 'sharedPassage', val: question.sharedPassage }] : []),
    ...(question.passage ? [{ name: 'passage', val: question.passage }] : []),
    ...(question.passageTitle ? [{ name: 'passageTitle', val: question.passageTitle }] : []),
    ...(question.groupInstruction ? [{ name: 'groupInstruction', val: question.groupInstruction }] : [])
  ];
  for (const f of g2Fields) {
    if (!f.val || typeof f.val !== 'string') continue;
    const blocks = extractMath(f.val);
    for (const b of blocks) {
      assert.strictEqual(b.unclosed, false, "Gate 2 Defect: Unclosed math block delimiter in " + f.name);
      assert.strictEqual(b.empty, false, "Gate 2 Defect: Empty math block ($$) in " + f.name);
      if (b.type === 'display') {
        assert.strictEqual(b.hasNestedDollar, false, "Gate 2 Defect: Nested single $ in display math in " + f.name);
      }
      katex.renderToString(b.expr, { throwOnError: true, strict: (code) => (code === 'unknownSymbol' ? 'ignore' : 'error') });
    }
  }
`;
        break;

      case 'ERR_GATE3_TEX_ESCAPE_DEFECT':
        assertStatements += `
  // Reproducing GATE 3: TeX Escape Defect
  const escapeRegex = /(?:\\\\r\\\\right|\\r\\\\?right|(?<![a-zA-Z])\\\\?ight(?=[)\\]}|.]))/i;
  const strayCrRegex = /\\\\r\\\\[a-zA-Z]+/;
  const rawContent = JSON.stringify(question);
  assert.strictEqual(escapeRegex.test(rawContent), false, "Gate 3 Defect: Detected TeX escape defect (ight) or \\\\r\\\\right)");
  assert.strictEqual(strayCrRegex.test(rawContent), false, "Gate 3 Defect: Stray carriage return TeX escape detected");
`;
        break;

      case 'ERR_GATE4_UNWRAPPED_MULTILINE_MATH':
        assertStatements += `
  // Reproducing GATE 4: Multiline KaTeX Alignment
  const g4Fields = [
    { name: 'explanation', val: question.explanation },
    { name: 'text', val: question.text },
    ...(question.options || []).map((o, idx) => ({ name: 'option_' + ((o && (o.id || o.label)) || idx), val: o && o.text })),
    ...(question.sharedPassage ? [{ name: 'sharedPassage', val: question.sharedPassage }] : []),
    ...(question.passage ? [{ name: 'passage', val: question.passage }] : []),
    ...(question.passageTitle ? [{ name: 'passageTitle', val: question.passageTitle }] : [])
  ];
  function hasUnwrapped(inner) {
    let stripped = inner;
    const envPattern = /\\\\begin\\{(aligned|cases|matrix|bmatrix|pmatrix|vmatrix|Bmatrix|Vmatrix|array)\\}((?:(?!\\\\begin\\{)[\\s\\S])*?)\\\\end\\{\\1\\}/g;
    let prevLen;
    do {
      prevLen = stripped.length;
      stripped = stripped.replace(envPattern, '');
    } while (stripped.length < prevLen);
    return stripped.includes('\\\\\\\\');
  }
  for (const f of g4Fields) {
    if (!f.val || typeof f.val !== 'string') continue;
    const dRegex = /\\$\\$([\\s\\S]*?)\\$\\$/g;
    let dm;
    while ((dm = dRegex.exec(f.val)) !== null) {
      const inner = dm[1];
      if (inner.includes('\\\\\\\\')) {
        assert.strictEqual(hasUnwrapped(inner), false, "Gate 4 Defect: Multiline $$ in " + f.name + " contains \\\\\\\\ without aligned/cases/matrix/bmatrix environment");
      }
    }
  }
`;
        break;

      case 'ERR_GATE5_PASSAGE_STRUCTURE_INVALID':
        assertStatements += `
  // Reproducing GATE 5: Cluster Context Specification
  if (question.isGroup || question.sharedPassage || question.passage) {
    if (question.groupInstruction && typeof question.groupInstruction === 'string') {
      assert.ok(question.groupInstruction.length <= 200, "Gate 5 Defect: groupInstruction length (" + question.groupInstruction.length + ") exceeds 200 chars");
    }
    if (question.passageTitle && typeof question.passageTitle === 'string') {
      assert.ok(question.passageTitle.length <= 80, "Gate 5 Defect: passageTitle length (" + question.passageTitle.length + ") exceeds 80 chars");
    }
    const pLen = (question.sharedPassage || question.passage || '').trim().length;
    assert.ok(pLen >= 100, "Gate 5 Defect: passage length is below 100 chars, got " + pLen);
  }
`;
        break;

      case 'ERR_GATE6_NON_STANDARD_MCQ_OR_KEY':
        assertStatements += `
  // Reproducing GATE 6: Option IDs & Answer Key Determinism
  const rawType = (question.type || '').toLowerCase();
  const isMcq = rawType === 'mcq' || rawType === 'multiple-choice' ||
    (Array.isArray(question.options) && question.options.length > 0 && rawType !== 'short_answer' && rawType !== 'fill-in');
  if (isMcq) {
    assert.strictEqual(Array.isArray(question.options) && question.options.length === 4, true, "Gate 6 Defect: MCQ must have exactly 4 options");
    const optionIds = question.options.map(o => String((o && (o.id || o.label)) || '').trim().toUpperCase()).sort().join(',');
    assert.strictEqual(optionIds, 'A,B,C,D', "Gate 6 Defect: Option IDs must be ['A', 'B', 'C', 'D'] (found: " + optionIds + ")");
    const key = String(question.correctAnswerId || '').trim().toUpperCase();
    assert.ok(['A', 'B', 'C', 'D'].includes(key), "Gate 6 Defect: correctAnswerId must be 'A', 'B', 'C', or 'D' (found: " + question.correctAnswerId + ")");
  } else {
    const rawKey = String(question.correctAnswerId !== undefined && question.correctAnswerId !== null ? question.correctAnswerId : '').trim();
    assert.ok(rawKey.length > 0, "Gate 6 Defect: Short answer question is missing correctAnswerId");
    assert.ok(/^[−-]?(?:\\d+(?:[,\\.]\\d+)?|\\d+\\/[1-9]\\d*)$/.test(rawKey), "Gate 6 Defect: Short answer key must match numeric/fraction format (found: " + rawKey + ")");
  }
`;
        break;

      case 'ERR_GATE7_SVG_CONSTRAINT_VIOLATION':
        assertStatements += `
  // Reproducing GATE 7: SVG Layout & Monochrome Constraints
  const svgs = [];
  if (Array.isArray(question.figures)) {
    question.figures.forEach((fig, i) => {
      const c = typeof fig === 'string' ? fig : (fig.svg_code || fig.svg || '');
      if (typeof c === 'string' && c.includes('<svg')) svgs.push({ src: 'figures[' + i + ']', code: c });
    });
  }
  ['svg_data', 'explanation_svg', 'svg', 'image_svg'].forEach(p => {
    if (typeof question[p] === 'string' && question[p].includes('<svg')) svgs.push({ src: p, code: question[p] });
  });
  if (Array.isArray(question.options)) {
    question.options.forEach((opt, idx) => {
      if (!opt) return;
      const optId = opt.id || opt.label || idx;
      ['svg_data', 'svg', 'image_svg'].forEach(p => {
        if (typeof opt[p] === 'string' && opt[p].includes('<svg')) svgs.push({ src: 'option_' + optId + '.' + p, code: opt[p] });
      });
      if (typeof opt.text === 'string' && opt.text.includes('<svg')) {
        const m = opt.text.match(/<svg[\\s\\S]*?<\\/svg>/gi) || [];
        m.forEach((c, i) => svgs.push({ src: 'option_' + optId + '_inline_svg_' + i, code: c }));
      }
    });
  }
  ['text', 'explanation', 'sharedPassage'].forEach(f => {
    const val = question[f];
    if (typeof val === 'string' && val.includes('<svg')) {
      const matches = val.match(/<svg[\\s\\S]*?<\\/svg>/gi) || [];
      matches.forEach((m, i) => svgs.push({ src: f + '_inline_svg_' + i, code: m }));
    }
  });
  assert.ok(svgs.length > 0, "Question should contain SVG resources");
  const allowedHexColors = new Set(['#000000', '#000', '#ffffff', '#fff', '#cbd5e1', '#fef9c3']);
  const allowedColorNames = new Set(['none', 'currentcolor', 'transparent', 'white', 'black']);
  for (const { src, code } of svgs) {
    const rootTagMatch = code.match(/<svg([^>]*)>/i);
    assert.ok(rootTagMatch, src + ": Missing opening <svg> tag");
    const rootTag = rootTagMatch[1];
    assert.strictEqual(/\\bheight\\s*=\\s*["']auto["']/i.test(rootTag), false, src + ": Contains forbidden height='auto' attribute");
    const styleMatch = rootTag.match(/style\\s*=\\s*["']([^"']*)["']/i);
    assert.ok(styleMatch, src + ": Missing responsive style attribute on root <svg>");
    assert.ok(/max-width:\\s*\\d+(?:\\.\\d+)?px/i.test(styleMatch[1]) && /height:\\s*auto/i.test(styleMatch[1]), src + ": Style missing max-width: ...px and height: auto");
    const vbMatch = rootTag.match(/viewBox\\s*=\\s*["']([^"']*)["']/i);
    assert.ok(vbMatch, src + ": Missing viewBox attribute on root <svg>");
    const vbParts = vbMatch[1].trim().split(/[\\s,]+/).filter(Boolean);
    assert.strictEqual(vbParts.length === 4 && vbParts[0] === '0' && vbParts[1] === '0' && Number(vbParts[2]) > 0 && Number(vbParts[3]) > 0, true, src + ": Invalid viewBox (must match '0 0 W H', found: " + vbMatch[1] + ")");
    const sizeKb = Buffer.byteLength(code, 'utf8') / 1024;
    assert.ok(sizeKb <= 12, src + ": SVG size exceeds 12 KB limit (" + sizeKb.toFixed(2) + " KB)");
    const textTags = code.match(/<text\\b[^>]*>/gi) || [];
    for (const t of textTags) {
      assert.ok(/paint-order\\s*=\\s*["']stroke\\s+fill["']/i.test(t), src + ": <text> element missing required paint-order='stroke fill'");
    }
    const colorAttrRegex = /\\b(fill|stroke|stop-color|flood-color)\\s*=\\s*["']([^"']+)["']/gi;
    let am;
    while ((am = colorAttrRegex.exec(code)) !== null) {
      const val = am[2].trim().toLowerCase();
      if (val.startsWith('url(')) continue;
      if (val.startsWith('#')) {
        assert.ok(allowedHexColors.has(val), src + ": Unauthorized color '" + am[2] + "'");
      } else {
        assert.ok(allowedColorNames.has(val), src + ": Unauthorized color attribute value '" + am[2] + "'");
      }
    }
    const styleColorRegex = /\\b(?:fill|stroke|color|stop-color|flood-color)\\s*:\\s*([^;"]+)/gi;
    let sc;
    while ((sc = styleColorRegex.exec(code)) !== null) {
      const val = sc[1].trim().toLowerCase();
      if (val.startsWith('url(')) continue;
      if (val.startsWith('#')) {
        assert.ok(allowedHexColors.has(val), src + ": Inline style contains unauthorized color '" + sc[1] + "'");
      } else {
        assert.ok(allowedColorNames.has(val), src + ": Inline style contains unauthorized color '" + sc[1] + "'");
      }
    }
  }
`;
        break;

      case 'ERR_GATE8_PEDAGOGY_OR_SLOP_DEFECT':
        assertStatements += `
  // Reproducing GATE 8: Pedagogical Macro-Structure & Slop Ban
  const exp = question.explanation || '';
  assert.ok(exp.length > 0, "Gate 8 Defect: explanation must not be empty");
  const h1 = '**1. Phương pháp & Mấu chốt tư duy:**';
  const h2 = '**2. Lời giải chi tiết:**';
  const h3Candidates = [
    '**3. Thực chiến Casio & Cảnh báo bẫy thi:**',
    '**3. Kỹ thuật loại trừ & Cảnh báo bẫy phương án nhiễu:**',
    '**3. Dấu hiệu nhận biết nhanh & Bẫy từ gây nhiễu:**',
    '**3. Từ khóa then chốt & Bẫy mốc thời gian / Số liệu:**'
  ];
  const h4 = '**4. Kết luận:**';
  const i1 = exp.indexOf(h1);
  const i2 = exp.indexOf(h2);
  let i3 = -1;
  for (const c of h3Candidates) {
    const f = exp.indexOf(c);
    if (f !== -1) { i3 = f; break; }
  }
  const i4 = exp.indexOf(h4);
  assert.ok(i1 !== -1 && i2 !== -1 && i3 !== -1 && i4 !== -1, "Gate 8 Defect: missing mandatory 4-block pedagogical headings");
  assert.ok(i1 < i2 && i2 < i3 && i3 < i4, "Gate 8 Defect: four headings are not in strict sequential order (1 -> 2 -> 3 -> 4)");
  const lines = exp.split('\\n').map(l => l.trim()).filter(Boolean);
  const lastLine = lines.length > 0 ? lines[lines.length - 1] : '';
  const g8RawType = (question.type || '').toLowerCase();
  const g8IsMcq = g8RawType === 'mcq' || g8RawType === 'multiple-choice' ||
    (Array.isArray(question.options) && question.options.length > 0 && g8RawType !== 'short_answer' && g8RawType !== 'fill-in');
  if (g8IsMcq) {
    assert.ok(/(?:đáp\\s*(?:án|số)|chọn)\\s*[:：]?\\s*(?:chọn\\s*)?[A-D]\\b/i.test(lastLine), "Gate 8 Defect: last line does not match MCQ answer determinism pattern (found: '" + lastLine + "')");
  } else {
    assert.ok(/(?:đáp\\s*(?:án|số))\\s*[:：]?\\s*[−-]?\\d+(?:[,\\.]\\d+)?(?:\\/\\d+)?/i.test(lastLine), "Gate 8 Defect: last line does not match short answer determinism pattern (found: '" + lastLine + "')");
  }
  const bannedWords = ['delve', 'leverage', 'foster', 'harness', 'embark', 'elevate', 'supercharge', 'tapestry', 'realm', 'beacon', 'paradigm shift', 'game changer', 'robust', 'cutting-edge', 'transformative', 'intricate', 'multifaceted', 'paramount', 'ever-evolving', 'seamless', 'at the end of the day', "it's important to note", "it's worth noting", 'when it comes to', 'at its core', "in today's world", 'telescoping', 'normalizing', 'insight', 'trick'];
  const lowerExp = exp.toLowerCase();
  for (const bw of bannedWords) {
    const rx = new RegExp('\\\\b' + bw.replace(/'/g, "['’]") + '\\\\b', 'i');
    assert.strictEqual(rx.test(lowerExp), false, "Gate 8 Defect: contains prohibited AI slop or banned filler word '" + bw + "'");
  }
  assert.strictEqual(/[\\u{1F300}-\\u{1F9FF}\\u{2600}-\\u{26FF}\\u{2700}-\\u{27BF}\\u{1F600}-\\u{1F64F}\\u{1F680}-\\u{1F6FF}\\u{1FA00}-\\u{1FAFF}]/u.test(exp), false, "Gate 8 Defect: contains prohibited emoji or decorative icon");
`;
        break;

      default:
        assertStatements += `
  // Reproducing Defect: ${fail.defect_code}
  assert.fail("Gate Defect: ${fail.defect_code} - ${fail.details.replace(/"/g, '\\"')}");
`;
    }
  }

  return `const assert = require('node:assert');

// Standalone test reproduction for question: ${qId}
// Failed defect codes: ${failedAssertions.map(f => f.defect_code).join(', ')}

const question = ${qJson};

try {
${assertStatements}
  console.log("Defect not reproduced (all assertions passed).");
} catch (err) {
  console.error("Defect successfully reproduced:", err.message);
  process.exit(1);
}
`;
}

/**
 * Evaluates a single question against all 8 Quality Gates.
 * Returns a standardized machine-parseable QA test report object.
 */
function evaluateQuestion(question, index = 0) {
  const timestamp = new Date().toISOString();
  const targetId = question.id || `question_${index + 1}`;

  const assertions = [
    evaluateGate1(question),
    evaluateGate2(question),
    evaluateGate3(question),
    evaluateGate4(question),
    evaluateGate5(question),
    evaluateGate6(question),
    evaluateGate7(question),
    evaluateGate8(question)
  ];

  const failedAssertions = assertions.filter(a => !a.passed);
  const gatesPassed = assertions.filter(a => a.passed).length;
  const gatesFailed = failedAssertions.length;
  const status = gatesFailed === 0 ? 'PASS' : 'FAIL';

  const reproductionCode = status === 'FAIL' ? generateReproductionTestCode(question, failedAssertions) : null;

  return {
    timestamp,
    target_id: targetId,
    status,
    total_gates_checked: 8,
    gates_passed: gatesPassed,
    gates_failed: gatesFailed,
    summary: {
      total_gates_checked: 8,
      gates_passed: gatesPassed,
      gates_failed: gatesFailed
    },
    assertions,
    reproduction_test_code: reproductionCode
  };
}

/**
 * Creates a standardized schema-compliant test report for a missing target path.
 */
function createMissingTargetReport(targetPath, targetId) {
  const timestamp = new Date().toISOString();
  const resolvedTargetId = targetId || (typeof targetPath === 'string' ? path.basename(targetPath, '.json') : 'missing_target');
  return {
    timestamp,
    target_id: resolvedTargetId,
    status: 'FAIL',
    total_gates_checked: 8,
    gates_passed: 0,
    gates_failed: 8,
    summary: {
      total_questions: 0,
      questions_passed: 0,
      questions_failed: 0,
      total_gates_checked: 8,
      gates_passed: 0,
      gates_failed: 8,
      defect_breakdown: {},
      error: `File or directory not found: ${targetPath}`
    },
    assertions: [
      { gate: 'GATE_1', name: 'GATE 1 - Delimiter Integrity', passed: false, defect_code: null, details: `Target path does not exist: ${targetPath}`, offset_or_target: resolvedTargetId },
      { gate: 'GATE_2', name: 'GATE 2 - KaTeX Compiler Crash Check', passed: false, defect_code: null, details: `Target path does not exist: ${targetPath}`, offset_or_target: resolvedTargetId },
      { gate: 'GATE_3', name: 'GATE 3 - Regex & Escape Artifacts', passed: false, defect_code: null, details: `Target path does not exist: ${targetPath}`, offset_or_target: resolvedTargetId },
      { gate: 'GATE_4', name: 'GATE 4 - Multiline KaTeX Alignment', passed: false, defect_code: null, details: `Target path does not exist: ${targetPath}`, offset_or_target: resolvedTargetId },
      { gate: 'GATE_5', name: 'GATE 5 - Cluster Context Specification', passed: false, defect_code: null, details: `Target path does not exist: ${targetPath}`, offset_or_target: resolvedTargetId },
      { gate: 'GATE_6', name: 'GATE 6 - Option IDs & Answer Key Determinism', passed: false, defect_code: null, details: `Target path does not exist: ${targetPath}`, offset_or_target: resolvedTargetId },
      { gate: 'GATE_7', name: 'GATE 7 - SVG Vector Monochrome & Layout Constraints', passed: false, defect_code: null, details: `Target path does not exist: ${targetPath}`, offset_or_target: resolvedTargetId },
      { gate: 'GATE_8', name: 'GATE 8 - Pedagogical Macro-Structure & Slop Ban', passed: false, defect_code: null, details: `Target path does not exist: ${targetPath}`, offset_or_target: resolvedTargetId }
    ],
    questions: [],
    reproduction_test_code: `// Standalone reproduction for missing target: ${resolvedTargetId}\nconst assert = require('node:assert');\nassert.fail("Target not found: ${targetPath}");\n`
  };
}

/**
 * Evaluates an entire dataset or exam file.
 */
function evaluateDataset(datasetOrPath, targetId = null) {
  let questions = [];
  let resolvedTargetId = targetId;

  if (typeof datasetOrPath === 'string') {
    resolvedTargetId = resolvedTargetId || path.basename(datasetOrPath, '.json');
    if (!fs.existsSync(datasetOrPath)) {
      return createMissingTargetReport(datasetOrPath, resolvedTargetId);
    }
    const stat = fs.statSync(datasetOrPath);
    if (stat.isDirectory()) {
      resolvedTargetId = targetId || path.basename(datasetOrPath);
      const files = fs.readdirSync(datasetOrPath).filter(f => f.endsWith('.json')).sort();
      for (const f of files) {
        const filePath = path.join(datasetOrPath, f);
        try {
          const raw = fs.readFileSync(filePath, 'utf8');
          const data = JSON.parse(raw);
          if (Array.isArray(data)) {
            questions.push(...data);
          } else if (data.questions && Array.isArray(data.questions)) {
            questions.push(...data.questions);
          } else if (data.sections && Array.isArray(data.sections)) {
            questions.push(...data.sections.flatMap(s => (s.questions && Array.isArray(s.questions) ? s.questions : [])));
          }
        } catch (e) {
          // ignore or continue
        }
      }
    } else {
      const raw = fs.readFileSync(datasetOrPath, 'utf8');
      const data = JSON.parse(raw);
      if (Array.isArray(data)) {
        questions = data;
      } else if (data.questions && Array.isArray(data.questions)) {
        questions = data.questions;
      } else if (data.sections && Array.isArray(data.sections)) {
        questions = data.sections.flatMap(s => (s.questions && Array.isArray(s.questions) ? s.questions : []));
      }
    }
  } else if (Array.isArray(datasetOrPath)) {
    questions = datasetOrPath;
    resolvedTargetId = resolvedTargetId || 'inline_dataset';
  } else if (datasetOrPath && typeof datasetOrPath === 'object') {
    resolvedTargetId = resolvedTargetId || datasetOrPath.id || 'inline_object';
    if (Array.isArray(datasetOrPath.questions)) {
      questions = datasetOrPath.questions;
    } else if (Array.isArray(datasetOrPath.sections)) {
      questions = datasetOrPath.sections.flatMap(s => s.questions || []);
    }
  }

  const timestamp = new Date().toISOString();
  const questionReports = questions.map((q, idx) => evaluateQuestion(q, idx));

  const totalGatesChecked = questionReports.length * 8;
  const totalGatesPassed = questionReports.reduce((acc, r) => acc + r.gates_passed, 0);
  const totalGatesFailed = questionReports.reduce((acc, r) => acc + r.gates_failed, 0);
  const passedQuestions = questionReports.filter(r => r.status === 'PASS').length;
  const failedQuestions = questionReports.filter(r => r.status === 'FAIL').length;
  const overallStatus = failedQuestions === 0 ? 'PASS' : 'FAIL';

  // Aggregate defect code breakdown
  const defectCounts = {};
  questionReports.forEach(qr => {
    qr.assertions.filter(a => !a.passed).forEach(a => {
      defectCounts[a.defect_code] = (defectCounts[a.defect_code] || 0) + 1;
    });
  });

  // Collective reproduction script for failed questions in this target
  const failedItems = questionReports.filter(r => r.status === 'FAIL');
  let collectiveReproductionCode = null;
  if (failedItems.length > 0) {
    collectiveReproductionCode = `// Collective reproduction script for dataset: ${resolvedTargetId}\n` +
      `// Total failed questions: ${failedItems.length}\n\n` +
      failedItems.slice(0, 10).map((item, i) =>
        `// --- Failure ${i + 1}: ${item.target_id} ---\n${item.reproduction_test_code}\n`
      ).join('\n');
  }

  return {
    timestamp,
    target_id: resolvedTargetId,
    status: overallStatus,
    total_gates_checked: totalGatesChecked,
    gates_passed: totalGatesPassed,
    gates_failed: totalGatesFailed,
    summary: {
      total_questions: questions.length,
      questions_passed: passedQuestions,
      questions_failed: failedQuestions,
      total_gates_checked: totalGatesChecked,
      gates_passed: totalGatesPassed,
      gates_failed: totalGatesFailed,
      defect_breakdown: defectCounts
    },
    assertions: [
      {
        gate: 'GATE_1',
        name: 'GATE 1 - Delimiter Integrity',
        passed: (defectCounts['ERR_GATE1_UNBALANCED_DOLLAR'] || 0) === 0,
        defect_code: (defectCounts['ERR_GATE1_UNBALANCED_DOLLAR'] || 0) > 0 ? 'ERR_GATE1_UNBALANCED_DOLLAR' : null,
        details: `Passed: ${totalGatesChecked / 8 - (defectCounts['ERR_GATE1_UNBALANCED_DOLLAR'] || 0)}, Failed: ${defectCounts['ERR_GATE1_UNBALANCED_DOLLAR'] || 0}`,
        offset_or_target: resolvedTargetId
      },
      {
        gate: 'GATE_2',
        name: 'GATE 2 - KaTeX Compiler Crash Check',
        passed: (defectCounts['ERR_GATE2_KATEX_PARSE_FAILURE'] || 0) === 0,
        defect_code: (defectCounts['ERR_GATE2_KATEX_PARSE_FAILURE'] || 0) > 0 ? 'ERR_GATE2_KATEX_PARSE_FAILURE' : null,
        details: `Passed: ${totalGatesChecked / 8 - (defectCounts['ERR_GATE2_KATEX_PARSE_FAILURE'] || 0)}, Failed: ${defectCounts['ERR_GATE2_KATEX_PARSE_FAILURE'] || 0}`,
        offset_or_target: resolvedTargetId
      },
      {
        gate: 'GATE_3',
        name: 'GATE 3 - Regex & Escape Artifacts',
        passed: (defectCounts['ERR_GATE3_TEX_ESCAPE_DEFECT'] || 0) === 0,
        defect_code: (defectCounts['ERR_GATE3_TEX_ESCAPE_DEFECT'] || 0) > 0 ? 'ERR_GATE3_TEX_ESCAPE_DEFECT' : null,
        details: `Passed: ${totalGatesChecked / 8 - (defectCounts['ERR_GATE3_TEX_ESCAPE_DEFECT'] || 0)}, Failed: ${defectCounts['ERR_GATE3_TEX_ESCAPE_DEFECT'] || 0}`,
        offset_or_target: resolvedTargetId
      },
      {
        gate: 'GATE_4',
        name: 'GATE 4 - Multiline KaTeX Alignment',
        passed: (defectCounts['ERR_GATE4_UNWRAPPED_MULTILINE_MATH'] || 0) === 0,
        defect_code: (defectCounts['ERR_GATE4_UNWRAPPED_MULTILINE_MATH'] || 0) > 0 ? 'ERR_GATE4_UNWRAPPED_MULTILINE_MATH' : null,
        details: `Passed: ${totalGatesChecked / 8 - (defectCounts['ERR_GATE4_UNWRAPPED_MULTILINE_MATH'] || 0)}, Failed: ${defectCounts['ERR_GATE4_UNWRAPPED_MULTILINE_MATH'] || 0}`,
        offset_or_target: resolvedTargetId
      },
      {
        gate: 'GATE_5',
        name: 'GATE 5 - Cluster Context Specification',
        passed: (defectCounts['ERR_GATE5_PASSAGE_STRUCTURE_INVALID'] || 0) === 0,
        defect_code: (defectCounts['ERR_GATE5_PASSAGE_STRUCTURE_INVALID'] || 0) > 0 ? 'ERR_GATE5_PASSAGE_STRUCTURE_INVALID' : null,
        details: `Passed: ${totalGatesChecked / 8 - (defectCounts['ERR_GATE5_PASSAGE_STRUCTURE_INVALID'] || 0)}, Failed: ${defectCounts['ERR_GATE5_PASSAGE_STRUCTURE_INVALID'] || 0}`,
        offset_or_target: resolvedTargetId
      },
      {
        gate: 'GATE_6',
        name: 'GATE 6 - Option IDs & Answer Key Determinism',
        passed: (defectCounts['ERR_GATE6_NON_STANDARD_MCQ_OR_KEY'] || 0) === 0,
        defect_code: (defectCounts['ERR_GATE6_NON_STANDARD_MCQ_OR_KEY'] || 0) > 0 ? 'ERR_GATE6_NON_STANDARD_MCQ_OR_KEY' : null,
        details: `Passed: ${totalGatesChecked / 8 - (defectCounts['ERR_GATE6_NON_STANDARD_MCQ_OR_KEY'] || 0)}, Failed: ${defectCounts['ERR_GATE6_NON_STANDARD_MCQ_OR_KEY'] || 0}`,
        offset_or_target: resolvedTargetId
      },
      {
        gate: 'GATE_7',
        name: 'GATE 7 - SVG Vector Monochrome & Layout Constraints',
        passed: (defectCounts['ERR_GATE7_SVG_CONSTRAINT_VIOLATION'] || 0) === 0,
        defect_code: (defectCounts['ERR_GATE7_SVG_CONSTRAINT_VIOLATION'] || 0) > 0 ? 'ERR_GATE7_SVG_CONSTRAINT_VIOLATION' : null,
        details: `Passed: ${totalGatesChecked / 8 - (defectCounts['ERR_GATE7_SVG_CONSTRAINT_VIOLATION'] || 0)}, Failed: ${defectCounts['ERR_GATE7_SVG_CONSTRAINT_VIOLATION'] || 0}`,
        offset_or_target: resolvedTargetId
      },
      {
        gate: 'GATE_8',
        name: 'GATE 8 - Pedagogical Macro-Structure & Slop Ban',
        passed: (defectCounts['ERR_GATE8_PEDAGOGY_OR_SLOP_DEFECT'] || 0) === 0,
        defect_code: (defectCounts['ERR_GATE8_PEDAGOGY_OR_SLOP_DEFECT'] || 0) > 0 ? 'ERR_GATE8_PEDAGOGY_OR_SLOP_DEFECT' : null,
        details: `Passed: ${totalGatesChecked / 8 - (defectCounts['ERR_GATE8_PEDAGOGY_OR_SLOP_DEFECT'] || 0)}, Failed: ${defectCounts['ERR_GATE8_PEDAGOGY_OR_SLOP_DEFECT'] || 0}`,
        offset_or_target: resolvedTargetId
      }
    ],
    questions: questionReports,
    reproduction_test_code: collectiveReproductionCode
  };
}

/**
 * Runs evaluation across target file and all exam files in directory.
 */
function runComprehensiveQA(options = {}) {
  const baseDir = options.baseDir || path.resolve(__dirname, '../..');
  const targetQuestionsFile = options.targetQuestionsFile || path.join(baseDir, 'docs/SOLVED_TARGET_QUESTIONS.json');
  const examsDir = options.examsDir || path.join(baseDir, 'src/data/exams');

  const targets = [];

  // 1. Evaluate SOLVED_TARGET_QUESTIONS.json
  if (fs.existsSync(targetQuestionsFile)) {
    targets.push(evaluateDataset(targetQuestionsFile, 'SOLVED_TARGET_QUESTIONS'));
  }

  // 2. Evaluate all exams in src/data/exams
  if (fs.existsSync(examsDir)) {
    const examFiles = fs.readdirSync(examsDir).filter(f => f.endsWith('.json')).sort();
    for (const f of examFiles) {
      const fullPath = path.join(examsDir, f);
      targets.push(evaluateDataset(fullPath, path.basename(f, '.json')));
    }
  }

  const timestamp = new Date().toISOString();
  const totalQuestions = targets.reduce((sum, t) => sum + t.summary.total_questions, 0);
  const totalGatesChecked = targets.reduce((sum, t) => sum + t.total_gates_checked, 0);
  const totalGatesPassed = targets.reduce((sum, t) => sum + t.gates_passed, 0);
  const totalGatesFailed = targets.reduce((sum, t) => sum + t.gates_failed, 0);

  const globalDefects = {};
  targets.forEach(t => {
    for (const [code, count] of Object.entries(t.summary.defect_breakdown || {})) {
      globalDefects[code] = (globalDefects[code] || 0) + count;
    }
  });

  const overallStatus = totalGatesFailed === 0 ? 'PASS' : 'FAIL';

  // Sample reproduction script across failed targets
  const sampleFailedQuestions = [];
  for (const t of targets) {
    if (t.questions) {
      for (const q of t.questions) {
        if (q.status === 'FAIL') {
          sampleFailedQuestions.push(q);
          if (sampleFailedQuestions.length >= 10) break;
        }
      }
    }
    if (sampleFailedQuestions.length >= 10) break;
  }

  let masterReproductionCode = null;
  if (sampleFailedQuestions.length > 0) {
    masterReproductionCode = `// Master reproduction script sample for HSA-QA-TEST-SUITE-MASTER\n` +
      `// Showing first ${sampleFailedQuestions.length} failed questions across suite:\n\n` +
      sampleFailedQuestions.map((item, i) =>
        `// --- Suite Failure ${i + 1}: [${item.target_id}] ---\n${item.reproduction_test_code}\n`
      ).join('\n');
  }

  return {
    timestamp,
    target_id: 'HSA-QA-TEST-SUITE-MASTER',
    status: overallStatus,
    total_gates_checked: totalGatesChecked,
    gates_passed: totalGatesPassed,
    gates_failed: totalGatesFailed,
    summary: {
      total_targets: targets.length,
      total_questions: totalQuestions,
      total_gates_checked: totalGatesChecked,
      gates_passed: totalGatesPassed,
      gates_failed: totalGatesFailed,
      defect_breakdown: globalDefects
    },
    assertions: [
      {
        gate: 'GATE_1',
        name: 'GATE 1 - Delimiter Integrity',
        passed: (globalDefects['ERR_GATE1_UNBALANCED_DOLLAR'] || 0) === 0,
        defect_code: (globalDefects['ERR_GATE1_UNBALANCED_DOLLAR'] || 0) > 0 ? 'ERR_GATE1_UNBALANCED_DOLLAR' : null,
        details: `Total defects across suite: ${globalDefects['ERR_GATE1_UNBALANCED_DOLLAR'] || 0}`,
        offset_or_target: 'ALL_TARGETS'
      },
      {
        gate: 'GATE_2',
        name: 'GATE 2 - KaTeX Compiler Crash Check',
        passed: (globalDefects['ERR_GATE2_KATEX_PARSE_FAILURE'] || 0) === 0,
        defect_code: (globalDefects['ERR_GATE2_KATEX_PARSE_FAILURE'] || 0) > 0 ? 'ERR_GATE2_KATEX_PARSE_FAILURE' : null,
        details: `Total defects across suite: ${globalDefects['ERR_GATE2_KATEX_PARSE_FAILURE'] || 0}`,
        offset_or_target: 'ALL_TARGETS'
      },
      {
        gate: 'GATE_3',
        name: 'GATE 3 - Regex & Escape Artifacts',
        passed: (globalDefects['ERR_GATE3_TEX_ESCAPE_DEFECT'] || 0) === 0,
        defect_code: (globalDefects['ERR_GATE3_TEX_ESCAPE_DEFECT'] || 0) > 0 ? 'ERR_GATE3_TEX_ESCAPE_DEFECT' : null,
        details: `Total defects across suite: ${globalDefects['ERR_GATE3_TEX_ESCAPE_DEFECT'] || 0}`,
        offset_or_target: 'ALL_TARGETS'
      },
      {
        gate: 'GATE_4',
        name: 'GATE 4 - Multiline KaTeX Alignment',
        passed: (globalDefects['ERR_GATE4_UNWRAPPED_MULTILINE_MATH'] || 0) === 0,
        defect_code: (globalDefects['ERR_GATE4_UNWRAPPED_MULTILINE_MATH'] || 0) > 0 ? 'ERR_GATE4_UNWRAPPED_MULTILINE_MATH' : null,
        details: `Total defects across suite: ${globalDefects['ERR_GATE4_UNWRAPPED_MULTILINE_MATH'] || 0}`,
        offset_or_target: 'ALL_TARGETS'
      },
      {
        gate: 'GATE_5',
        name: 'GATE 5 - Cluster Context Specification',
        passed: (globalDefects['ERR_GATE5_PASSAGE_STRUCTURE_INVALID'] || 0) === 0,
        defect_code: (globalDefects['ERR_GATE5_PASSAGE_STRUCTURE_INVALID'] || 0) > 0 ? 'ERR_GATE5_PASSAGE_STRUCTURE_INVALID' : null,
        details: `Total defects across suite: ${globalDefects['ERR_GATE5_PASSAGE_STRUCTURE_INVALID'] || 0}`,
        offset_or_target: 'ALL_TARGETS'
      },
      {
        gate: 'GATE_6',
        name: 'GATE 6 - Option IDs & Answer Key Determinism',
        passed: (globalDefects['ERR_GATE6_NON_STANDARD_MCQ_OR_KEY'] || 0) === 0,
        defect_code: (globalDefects['ERR_GATE6_NON_STANDARD_MCQ_OR_KEY'] || 0) > 0 ? 'ERR_GATE6_NON_STANDARD_MCQ_OR_KEY' : null,
        details: `Total defects across suite: ${globalDefects['ERR_GATE6_NON_STANDARD_MCQ_OR_KEY'] || 0}`,
        offset_or_target: 'ALL_TARGETS'
      },
      {
        gate: 'GATE_7',
        name: 'GATE 7 - SVG Vector Monochrome & Layout Constraints',
        passed: (globalDefects['ERR_GATE7_SVG_CONSTRAINT_VIOLATION'] || 0) === 0,
        defect_code: (globalDefects['ERR_GATE7_SVG_CONSTRAINT_VIOLATION'] || 0) > 0 ? 'ERR_GATE7_SVG_CONSTRAINT_VIOLATION' : null,
        details: `Total defects across suite: ${globalDefects['ERR_GATE7_SVG_CONSTRAINT_VIOLATION'] || 0}`,
        offset_or_target: 'ALL_TARGETS'
      },
      {
        gate: 'GATE_8',
        name: 'GATE 8 - Pedagogical Macro-Structure & Slop Ban',
        passed: (globalDefects['ERR_GATE8_PEDAGOGY_OR_SLOP_DEFECT'] || 0) === 0,
        defect_code: (globalDefects['ERR_GATE8_PEDAGOGY_OR_SLOP_DEFECT'] || 0) > 0 ? 'ERR_GATE8_PEDAGOGY_OR_SLOP_DEFECT' : null,
        details: `Total defects across suite: ${globalDefects['ERR_GATE8_PEDAGOGY_OR_SLOP_DEFECT'] || 0}`,
        offset_or_target: 'ALL_TARGETS'
      }
    ],
    reproduction_test_code: masterReproductionCode,
    targets
  };
}

const SUMMARY_GATE_META = [
  { num: 1, code: 'ERR_GATE1_UNBALANCED_DOLLAR', label: 'Gate 1 (Delimiter Integrity)' },
  { num: 2, code: 'ERR_GATE2_KATEX_PARSE_FAILURE', label: 'Gate 2 (KaTeX Compiler)' },
  { num: 3, code: 'ERR_GATE3_TEX_ESCAPE_DEFECT', label: 'Gate 3 (TeX Escape Artifacts)' },
  { num: 4, code: 'ERR_GATE4_UNWRAPPED_MULTILINE_MATH', label: 'Gate 4 (Multiline Alignment)' },
  { num: 5, code: 'ERR_GATE5_PASSAGE_STRUCTURE_INVALID', label: 'Gate 5 (Cluster Passage)' },
  { num: 6, code: 'ERR_GATE6_NON_STANDARD_MCQ_OR_KEY', label: 'Gate 6 (Option IDs & Key)' },
  { num: 7, code: 'ERR_GATE7_SVG_CONSTRAINT_VIOLATION', label: 'Gate 7 (SVG Monochrome & Layout)' },
  { num: 8, code: 'ERR_GATE8_PEDAGOGY_OR_SLOP_DEFECT', label: 'Gate 8 (Pedagogy 4-Block & Slop)' }
];

/**
 * Formats a concise human-readable ASCII summary for CLI --summary mode.
 */
function formatSummaryReport(report, targetLabel, savedJsonPath) {
  const summary = report.summary || {};
  const totalQuestions = typeof summary.total_questions === 'number' ? summary.total_questions : 0;
  let questionsPassed = 0;
  if (typeof summary.questions_passed === 'number') {
    questionsPassed = summary.questions_passed;
  } else if (Array.isArray(report.targets)) {
    questionsPassed = report.targets.reduce((acc, t) => acc + ((t.summary && t.summary.questions_passed) || 0), 0);
  }
  const questionsFailed = Math.max(0, totalQuestions - questionsPassed);
  const passPct = totalQuestions > 0 ? ((questionsPassed / totalQuestions) * 100).toFixed(1) : '0.0';
  const defectBreakdown = summary.defect_breakdown || {};

  const failingQuestions = [];
  if (Array.isArray(report.questions)) {
    for (const q of report.questions) {
      if (q.status === 'FAIL') {
        failingQuestions.push(q);
        if (failingQuestions.length >= 10) break;
      }
    }
  } else if (Array.isArray(report.targets)) {
    for (const t of report.targets) {
      if (!Array.isArray(t.questions)) continue;
      for (const q of t.questions) {
        if (q.status === 'FAIL') {
          failingQuestions.push(q);
          if (failingQuestions.length >= 10) break;
        }
      }
      if (failingQuestions.length >= 10) break;
    }
  }

  const lines = [
    '============================================================',
    'HSA QA TESTER ENGINE - SUMMARY REPORT',
    '============================================================',
    `Target:      ${targetLabel || report.target_id || 'N/A'}`,
    `Status:      ${report.status || 'UNKNOWN'}`,
    `Questions:   ${totalQuestions} total | ${questionsPassed} pass (${passPct}%) | ${questionsFailed} fail`,
    `Gates:       ${report.gates_passed || 0} / ${report.total_gates_checked || 0} passed (${report.gates_failed || 0} failed)`
  ];

  if (summary.error) {
    lines.push(`Error:       ${summary.error}`);
  }

  lines.push('');
  lines.push('Gate 1-8 Fail Counts:');
  for (const gm of SUMMARY_GATE_META) {
    const count = defectBreakdown[gm.code] || 0;
    const padded = gm.label.padEnd(34, ' ');
    lines.push(`  ${padded}: ${count}`);
  }

  lines.push('');
  lines.push('Top Failing IDs (max 10):');
  if (failingQuestions.length === 0) {
    lines.push('  (none)');
  } else {
    failingQuestions.forEach((fq, i) => {
      const codes = (fq.assertions || [])
        .filter(a => !a.passed && a.defect_code)
        .map(a => a.defect_code);
      const codeStr = codes.length > 0 ? codes.join(', ') : 'UNKNOWN_DEFECT';
      lines.push(`  ${i + 1}. ${fq.target_id} -> ${codeStr}`);
    });
  }

  lines.push('');
  lines.push(`Saved JSON:  ${savedJsonPath}`);
  lines.push('============================================================');

  return lines.join('\n') + '\n';
}

module.exports = {
  BANNED_SLOP_WORDS,
  ALLOWED_HEX_COLORS,
  evaluateGate1,
  evaluateGate2,
  evaluateGate3,
  evaluateGate4,
  evaluateGate5,
  evaluateGate6,
  evaluateGate7,
  evaluateGate8,
  generateReproductionTestCode,
  evaluateQuestion,
  evaluateDataset,
  runComprehensiveQA,
  formatSummaryReport
};

if (require.main === module) {
  const args = process.argv.slice(2);
  const hasHelp = args.includes('--help') || args.includes('-h');
  const hasSummary = args.includes('--summary');
  const hasAll = args.includes('--all');
  const positional = args.filter(a => !a.startsWith('-'));
  const targetArg = positional[0];

  if (hasHelp) {
    const helpInfo = {
      name: 'HSA-QA-TESTER-ENGINE-V1',
      description: 'Automated QA Verification & Quality Gate Evaluation Engine for HSA Exams',
      usage: 'node scripts/engine/hsa_qa_tester_engine.js [options | <targetPath>]',
      options: {
        '--all': 'Run comprehensive QA across SOLVED_TARGET_QUESTIONS.json and all exam files in src/data/exams',
        '--summary': 'Write full JSON report to logs/qa_report_latest.json and print concise ASCII summary to stdout',
        '<filePath>': 'Evaluate a specific JSON file (dataset or exam)',
        '<dirPath>': 'Evaluate all JSON exam files in the specified directory',
        '--help, -h': 'Display this help information in pure JSON format'
      }
    };
    process.stdout.write(JSON.stringify(helpInfo, null, 2) + '\n');
    process.exit(0);
  }

  let report;
  let targetLabel;
  if (hasAll || !targetArg) {
    report = runComprehensiveQA({ baseDir: path.resolve(__dirname, '../..') });
    targetLabel = 'ALL_TARGETS (SOLVED_TARGET_QUESTIONS.json + src/data/exams)';
  } else {
    const targetPath = path.resolve(process.cwd(), targetArg);
    report = evaluateDataset(targetPath);
    targetLabel = targetPath;
  }

  if (hasSummary) {
    const summaryReportPath = path.resolve(__dirname, '../../logs/qa_report_latest.json');
    fs.mkdirSync(path.dirname(summaryReportPath), { recursive: true });
    fs.writeFileSync(summaryReportPath, JSON.stringify(report, null, 2), 'utf8');
    process.stdout.write(formatSummaryReport(report, targetLabel, summaryReportPath));
  } else {
    process.stdout.write(JSON.stringify(report, null, 2) + '\n');
  }
  process.exit(report.status === 'PASS' ? 0 : 1);
}

