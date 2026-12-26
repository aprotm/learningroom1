'use strict';

/**
 * assertions_helpers.js — Reusable opaque-box schema, KaTeX, Vietnamese/no-emoji, secret-leak, and immutability helpers.
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const katex = require('katex');

const { snapshotImmutableChecksums } = require('./fixtures_hsi');

const EMOJI_PATTERN = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\uFE0F]/u;

const BANNED_SLOP_PATTERNS = Object.freeze([
  /\btelescoping\b/i,
  /\bnormalizing\b/i,
  /\binsight\b/i,
  /\btrick\b/i,
  /\bdelve\b/i,
  /\bleverage\b/i,
  /\bfoster\b/i,
  /\bharness\b/i,
  /\bembark\b/i,
  /\belevate\b/i,
  /\bsupercharge\b/i,
  /\btapestry\b/i,
  /\bparadigm shift\b/i,
  /\bgame changer\b/i,
  /\bseamless(?:ly)?\b/i,
  /\bmultifaceted\b/i,
  /\btransformative\b/i,
  /\bparamount\b/i,
  /\bever-evolving\b/i,
  /\bintricate\b/i,
]);

const SECRET_RULES = Object.freeze([
  { name: 'GOOGLE_API_KEY', regex: /AIza[0-9A-Za-z_-]{20,}/g },
  { name: 'OPENAI_OR_SK_KEY', regex: /\bsk-[A-Za-z0-9_-]{20,}\b/g },
  { name: 'URL_QUERY_KEY', regex: /[?&]key=[A-Za-z0-9_-]{12,}/g },
  { name: 'ENV_SECRET_ASSIGNMENT', regex: /(?:GEMINI_API_KEY|GEMINI_API_KEYS|TURSO_AUTH_TOKEN|FIREBASE_PRIVATE_KEY)\s*[:=]\s*["']?[A-Za-z0-9_-]{20,}/g },
]);

const TEXT_EXTENSIONS = new Set(['.js', '.ts', '.tsx', '.jsx', '.json', '.jsonl', '.md', '.txt', '.log', '.css', '.html', '.mjs', '.cjs']);

function sha256File(filePath) {
  const buf = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function assertImmutableChecksums(before, after) {
  const current = after || snapshotImmutableChecksums();
  const diffs = [];
  for (const [key, expectedHash] of Object.entries(before || {})) {
    const actualHash = current[key];
    if (actualHash !== expectedHash) {
      diffs.push(`${key}: expected ${expectedHash}, got ${actualHash}`);
    }
  }
  if (diffs.length > 0) {
    throw new Error(`Immutable file checksum violation:\n - ${diffs.join('\n - ')}`);
  }
  return true;
}

async function withTempDir(fn, prefix = 'hsi-e2e-') {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  try {
    return await fn(tmpDir);
  } finally {
    try {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    } catch {
      // Best-effort cleanup
    }
  }
}

// ============================================================================
// JSON Schema Validator + HSI v1.0 Invariant Checker
// ============================================================================

function resolveJsonPointer(rootSchema, ref) {
  if (!ref || typeof ref !== 'string' || !ref.startsWith('#/')) return null;
  const parts = ref.slice(2).split('/').map((p) => p.replace(/~1/g, '/').replace(/~0/g, '~'));
  let cur = rootSchema;
  for (const part of parts) {
    if (!cur || typeof cur !== 'object') return null;
    cur = cur[part];
  }
  return cur || null;
}

function matchesJsonType(val, expectedType) {
  if (expectedType === 'null') return val === null;
  if (expectedType === 'array') return Array.isArray(val);
  if (expectedType === 'object') return val !== null && typeof val === 'object' && !Array.isArray(val);
  if (expectedType === 'integer') return typeof val === 'number' && Number.isInteger(val);
  if (expectedType === 'number') return typeof val === 'number' && Number.isFinite(val);
  return typeof val === expectedType;
}

function validateSchemaNode(val, schema, rootSchema, ptr, errors) {
  if (!schema || typeof schema !== 'object') return;

  if (schema.$ref) {
    const target = resolveJsonPointer(rootSchema, schema.$ref);
    if (!target) {
      errors.push(`${ptr}: unresolvable $ref "${schema.$ref}"`);
      return;
    }
    validateSchemaNode(val, target, rootSchema, ptr, errors);
    return;
  }

  if (Array.isArray(schema.allOf)) {
    for (const sub of schema.allOf) {
      validateSchemaNode(val, sub, rootSchema, ptr, errors);
    }
  }

  if (schema.if) {
    const condErrors = [];
    validateSchemaNode(val, schema.if, rootSchema, ptr, condErrors);
    if (condErrors.length === 0) {
      if (schema.then) {
        validateSchemaNode(val, schema.then, rootSchema, ptr, errors);
      }
    } else if (schema.else) {
      validateSchemaNode(val, schema.else, rootSchema, ptr, errors);
    }
  }

  if (Array.isArray(schema.anyOf)) {
    const anyPassed = schema.anyOf.some((sub) => {
      const subErrors = [];
      validateSchemaNode(val, sub, rootSchema, ptr, subErrors);
      return subErrors.length === 0;
    });
    if (!anyPassed) {
      errors.push(`${ptr}: value does not match anyOf schema`);
      return;
    }
  }

  if (Array.isArray(schema.oneOf)) {
    let passCount = 0;
    for (const sub of schema.oneOf) {
      const subErrors = [];
      validateSchemaNode(val, sub, rootSchema, ptr, subErrors);
      if (subErrors.length === 0) passCount += 1;
    }
    if (passCount !== 1) {
      errors.push(`${ptr}: value matched ${passCount} oneOf branches (expected 1)`);
      return;
    }
  }

  if (schema.type !== undefined) {
    const allowedTypes = Array.isArray(schema.type) ? schema.type : [schema.type];
    if (!allowedTypes.some((t) => matchesJsonType(val, t))) {
      errors.push(`${ptr}: expected type ${allowedTypes.join('|')}, got ${val === null ? 'null' : (Array.isArray(val) ? 'array' : typeof val)}`);
      return;
    }
  }

  if (schema.const !== undefined && JSON.stringify(val) !== JSON.stringify(schema.const)) {
    errors.push(`${ptr}: expected const ${JSON.stringify(schema.const)}, got ${JSON.stringify(val)}`);
  }

  if (Array.isArray(schema.enum) && !schema.enum.some((e) => JSON.stringify(e) === JSON.stringify(val))) {
    errors.push(`${ptr}: value ${JSON.stringify(val)} not in enum [${schema.enum.join(', ')}]`);
  }

  if (typeof val === 'string') {
    if (Number.isFinite(schema.minLength) && val.length < schema.minLength) {
      errors.push(`${ptr}: string length ${val.length} < minLength ${schema.minLength}`);
    }
    if (Number.isFinite(schema.maxLength) && val.length > schema.maxLength) {
      errors.push(`${ptr}: string length ${val.length} > maxLength ${schema.maxLength}`);
    }
    if (schema.pattern && !(new RegExp(schema.pattern)).test(val)) {
      errors.push(`${ptr}: string does not match pattern ${schema.pattern}`);
    }
  }

  if (typeof val === 'number') {
    if (Number.isFinite(schema.minimum) && val < schema.minimum) {
      errors.push(`${ptr}: number ${val} < minimum ${schema.minimum}`);
    }
    if (Number.isFinite(schema.maximum) && val > schema.maximum) {
      errors.push(`${ptr}: number ${val} > maximum ${schema.maximum}`);
    }
  }

  if (Array.isArray(val)) {
    if (Number.isFinite(schema.minItems) && val.length < schema.minItems) {
      errors.push(`${ptr}: array length ${val.length} < minItems ${schema.minItems}`);
    }
    if (Number.isFinite(schema.maxItems) && val.length > schema.maxItems) {
      errors.push(`${ptr}: array length ${val.length} > maxItems ${schema.maxItems}`);
    }
    if (schema.items) {
      val.forEach((item, idx) => {
        validateSchemaNode(item, schema.items, rootSchema, `${ptr}[${idx}]`, errors);
      });
    }
  }

  if (val !== null && typeof val === 'object' && !Array.isArray(val)) {
    if (Array.isArray(schema.required)) {
      for (const reqKey of schema.required) {
        if (!Object.prototype.hasOwnProperty.call(val, reqKey) || val[reqKey] === undefined) {
          errors.push(`${ptr}: missing required property "${reqKey}"`);
        }
      }
    }

    const props = schema.properties || {};
    for (const [k, propSchema] of Object.entries(props)) {
      if (Object.prototype.hasOwnProperty.call(val, k) && val[k] !== undefined) {
        validateSchemaNode(val[k], propSchema, rootSchema, `${ptr}.${k}`, errors);
      }
    }

    if (schema.additionalProperties === false) {
      for (const k of Object.keys(val)) {
        if (!Object.prototype.hasOwnProperty.call(props, k)) {
          errors.push(`${ptr}: unexpected additionalProperty "${k}"`);
        }
      }
    } else if (schema.additionalProperties && typeof schema.additionalProperties === 'object') {
      for (const k of Object.keys(val)) {
        if (!Object.prototype.hasOwnProperty.call(props, k)) {
          validateSchemaNode(val[k], schema.additionalProperties, rootSchema, `${ptr}.${k}`, errors);
        }
      }
    }
  }
}

function loadDefaultHsiSchemaIfPresent() {
  const schemaPath = path.resolve(__dirname, '..', '..', 'schemas', 'hsi_solution.schema.json');
  if (fs.existsSync(schemaPath)) {
    try {
      return JSON.parse(fs.readFileSync(schemaPath, 'utf8'));
    } catch {
      return null;
    }
  }
  return null;
}

function validateAgainstHsiSchema(obj, schemaObj) {
  const errors = [];
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    return { valid: false, errors: ['$: HSI solution must be a non-null object.'] };
  }

  const effectiveSchema = schemaObj || loadDefaultHsiSchemaIfPresent();
  if (effectiveSchema) {
    validateSchemaNode(obj, effectiveSchema, effectiveSchema, '$', errors);
  } else {
    // Baseline contract checks when schemaObj is omitted
    const requiredTop = [
      'schema_version',
      'question_id',
      'subject',
      'question_type',
      'difficulty',
      'pedagogical_mode',
      'verification_status',
      'diagnosis',
      'solution_steps',
      'final_answer',
      'validation_dimensions',
      'critical_errors',
    ];
    for (const req of requiredTop) {
      if (obj[req] === undefined) errors.push(`$: missing required property "${req}"`);
    }
  }

  // Enforce HSI v1.0 domain invariants
  if (Array.isArray(obj.critical_errors) && obj.critical_errors.length > 0 && obj.verification_status === 'VERIFIED') {
    errors.push('Invariant violation: non-empty critical_errors cannot have verification_status === "VERIFIED".');
  }

  if (obj.validation_dimensions && typeof obj.validation_dimensions === 'object') {
    for (const dimName of ['structural', 'domain', 'pedagogical', 'exam_alignment']) {
      const dim = obj.validation_dimensions[dimName];
      if (!dim) continue;
      if (dim.status === 'NOT_CHECKED' && obj.verification_status === 'VERIFIED') {
        errors.push(`Invariant violation: dimension "${dimName}" is NOT_CHECKED so verification_status cannot be "VERIFIED".`);
      }
      if (dim.status === 'FAILED' && obj.verification_status === 'VERIFIED') {
        errors.push(`Invariant violation: dimension "${dimName}" is FAILED so verification_status cannot be "VERIFIED".`);
      }
    }
  }

  if (obj.pedagogical_mode === 'diagnostic_refusal') {
    if (obj.verification_status === 'VERIFIED') {
      errors.push('Invariant violation: diagnostic_refusal cannot have verification_status === "VERIFIED".');
    }
    if (!obj.final_answer || obj.final_answer.refused_forced_choice !== true) {
      errors.push('Invariant violation: diagnostic_refusal requires final_answer.refused_forced_choice === true.');
    }
    if (obj.final_answer && obj.final_answer.value !== null) {
      errors.push('Invariant violation: diagnostic_refusal requires final_answer.value === null.');
    }
    if (obj.final_answer && obj.final_answer.is_deterministic !== false) {
      errors.push('Invariant violation: diagnostic_refusal requires final_answer.is_deterministic === false.');
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

function assertMatchesHsiSchema(obj, schemaObj) {
  const res = validateAgainstHsiSchema(obj, schemaObj);
  if (!res.valid) {
    throw new Error(`HSI schema validation failed:\n - ${res.errors.join('\n - ')}`);
  }
  return true;
}

// ============================================================================
// KaTeX Compilation Helper (respecting escaped \$)
// ============================================================================

function countTrailingBackslashes(str, idx) {
  let count = 0;
  let pos = idx - 1;
  while (pos >= 0 && str[pos] === '\\') {
    count += 1;
    pos -= 1;
  }
  return count;
}

function extractMathSegments(markdownText) {
  const text = String(markdownText || '');
  const segments = [];
  let i = 0;

  while (i < text.length) {
    if (text[i] === '$' && countTrailingBackslashes(text, i) % 2 === 0) {
      const isDisplay = text[i + 1] === '$';
      const delimLen = isDisplay ? 2 : 1;
      let j = i + delimLen;
      let foundClose = false;

      while (j < text.length) {
        if (text[j] === '$' && countTrailingBackslashes(text, j) % 2 === 0) {
          if (isDisplay) {
            if (text[j + 1] === '$') {
              segments.push({ latex: text.slice(i + 2, j), displayMode: true });
              i = j + 2;
              foundClose = true;
              break;
            }
          } else {
            segments.push({ latex: text.slice(i + 1, j), displayMode: false });
            i = j + 1;
            foundClose = true;
            break;
          }
        }
        j += 1;
      }

      if (!foundClose) {
        throw new Error(`Unbalanced ${isDisplay ? '$$' : '$'} math delimiter near: ${text.slice(i, i + 60)}`);
      }
      continue;
    }
    i += 1;
  }

  return segments;
}

function assertKatexCompiles(latexOrMarkdown, options = {}) {
  const input = String(latexOrMarkdown || '');
  if (!input.trim()) {
    throw new Error('assertKatexCompiles received empty LaTeX/Markdown input.');
  }

  const hasUnescapedDollar = /(?:^|[^\\])(?:\\\\)*\$/.test(input);
  if (!hasUnescapedDollar || options.rawLatex === true) {
    katex.renderToString(input, {
      displayMode: Boolean(options.displayMode),
      throwOnError: true,
      strict: false,
    });
    return { compiledCount: 1 };
  }

  const segments = extractMathSegments(input);
  for (const seg of segments) {
    if (!seg.latex.trim()) {
      throw new Error('Empty math expression $$ or $...$ detected.');
    }
    katex.renderToString(seg.latex, {
      displayMode: seg.displayMode,
      throwOnError: true,
      strict: false,
    });
  }

  return { compiledCount: segments.length };
}

// ============================================================================
// Pure Vietnamese + Zero Emoji + No AI-Slop Helper
// ============================================================================

function assertPureVietnameseNoEmoji(text) {
  const s = String(text || '');
  if (!s.trim()) {
    throw new Error('Expected non-empty Vietnamese pedagogical text.');
  }

  const emojiMatch = s.match(EMOJI_PATTERN);
  if (emojiMatch) {
    throw new Error(`Forbidden emoji/icon detected in text: "${emojiMatch[0]}"`);
  }

  for (const re of BANNED_SLOP_PATTERNS) {
    const m = s.match(re);
    if (m) {
      throw new Error(`Forbidden English jargon / AI-slop detected: "${m[0]}"`);
    }
  }

  if (/\*\*\s+\*\*\s+\*\*/.test(s)) {
    throw new Error('OCR garbage "** ** **" detected in text.');
  }

  return true;
}

// ============================================================================
// Secret Scanner Helper
// ============================================================================

function collectFilesRecursive(targetPath, out = []) {
  const stat = fs.statSync(targetPath);
  if (stat.isFile()) {
    out.push(targetPath);
    return out;
  }
  const entries = fs.readdirSync(targetPath, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name === 'node_modules' || entry.name === '.git' || entry.name === '.next') continue;
    const full = path.join(targetPath, entry.name);
    if (entry.isDirectory()) {
      collectFilesRecursive(full, out);
    } else if (entry.isFile() && TEXT_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
      out.push(full);
    }
  }
  return out;
}

function scanTextForSecrets(text, locationLabel = 'inline') {
  const findings = [];
  const s = String(text || '');
  for (const rule of SECRET_RULES) {
    const re = new RegExp(rule.regex.source, rule.regex.flags);
    let m;
    while ((m = re.exec(s)) !== null) {
      const raw = m[0];
      const preview = raw.length > 10 ? `${raw.slice(0, 6)}...${raw.slice(-3)}` : '***';
      findings.push({
        location: locationLabel,
        rule: rule.name,
        previewRedacted: preview,
      });
    }
  }
  return findings;
}

function scanForSecrets(textOrDir) {
  if (typeof textOrDir === 'string' && textOrDir.length < 400 && fs.existsSync(textOrDir)) {
    const files = collectFilesRecursive(textOrDir);
    const findings = [];
    for (const f of files) {
      const content = fs.readFileSync(f, 'utf8');
      findings.push(...scanTextForSecrets(content, f));
    }
    return {
      clean: findings.length === 0,
      scannedFiles: files.length,
      findings,
    };
  }

  const findings = scanTextForSecrets(textOrDir, 'text');
  return {
    clean: findings.length === 0,
    scannedFiles: 0,
    findings,
  };
}

function assertNoSecrets(textOrDir) {
  const res = scanForSecrets(textOrDir);
  if (!res.clean) {
    throw new Error(
      `Secret leak detected:\n - ${res.findings.map((f) => `${f.location} [${f.rule}] (${f.previewRedacted})`).join('\n - ')}`
    );
  }
  return res;
}

module.exports = {
  EMOJI_PATTERN,
  BANNED_SLOP_PATTERNS,
  sha256File,
  assertImmutableChecksums,
  withTempDir,
  validateAgainstHsiSchema,
  assertMatchesHsiSchema,
  extractMathSegments,
  assertKatexCompiles,
  assertPureVietnameseNoEmoji,
  scanForSecrets,
  assertNoSecrets,
};
