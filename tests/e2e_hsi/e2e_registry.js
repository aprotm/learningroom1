'use strict';

/**
 * e2e_registry.js — Canonical test registry & invariant validator for HSI v1.0 E2E suite.
 */

const FEATURES = Object.freeze({
  F1: { id: 'F1', name: 'Phase 0 Audit Deliverables & Protected Scope', source: 'ORIGINAL_REQUEST R1, AC1-AC2' },
  F2: { id: 'F2', name: 'Multi-Subject Benchmark (hsi_benchmark_v1.json)', source: 'ORIGINAL_REQUEST R2, AC3' },
  F3: { id: 'F3', name: 'Adversarial & Broken-Prompt Benchmark Cases', source: 'ORIGINAL_REQUEST R2, AC3' },
  F4: { id: 'F4', name: 'Baseline Runner & Report (hsi_benchmark_runner.js)', source: 'ORIGINAL_REQUEST R2, AC3' },
  F5: { id: 'F5', name: 'Structured Solution Schema (hsi_solution.schema.json)', source: 'ORIGINAL_REQUEST R3, AC4' },
  F6: { id: 'F6', name: 'Backward-Compatible Schema Adapters (schema_adapter.js, hsiSolutionAdapter.ts)', source: 'ORIGINAL_REQUEST R3, AC4' },
  F7: { id: 'F7', name: 'Adaptive Pedagogy Redesign (hsa-solution-pedagogy.md § 6, rules, prompts, templates)', source: 'ORIGINAL_REQUEST R3, AC4' },
  F8: { id: 'F8', name: 'Structural Validator & Linter Parity', source: 'ORIGINAL_REQUEST R4, AC5' },
  F9: { id: 'F9', name: 'Deterministic Domain Validators (math, physics, language_review)', source: 'ORIGINAL_REQUEST R4, AC5' },
  F10: { id: 'F10', name: 'Pedagogical, Exam Alignment & Validation Orchestrator', source: 'ORIGINAL_REQUEST R4, AC5' },
  F11: { id: 'F11', name: 'Key Pool Hardening & Secret-Free Observability (run_logger.js)', source: 'ORIGINAL_REQUEST R1, R5, AC2, AC6' },
  F12: { id: 'F12', name: 'Benchmark-Driven Model Evaluation & Routing (model_routing_config.js)', source: 'ORIGINAL_REQUEST R5, AC6' },
  F13: { id: 'F13', name: 'Solver Integration & Cross-Repo Sync (pedagogical_solver_engine.js, golden_benchmark_runner.js)', source: 'ORIGINAL_REQUEST R1, R3-R5' },
  F14: { id: 'F14', name: 'Solution UI Integration & Honest Status Display (SolutionRenderer.tsx, SolutionStatusBanner.tsx, consumers)', source: 'ORIGINAL_REQUEST R6, AC7' },
  F15: { id: 'F15', name: 'Platform Data Safety & Review Pass-Through (sanitizeExamForClient, reviewKeys, questionBankService.ts)', source: 'ORIGINAL_REQUEST R4, R6, AC7' },
  F16: { id: 'F16', name: 'Release Readiness, Rollback & Version Traceability', source: 'ORIGINAL_REQUEST R6, AC8' },
});

const FEATURE_IDS = Object.freeze(Object.keys(FEATURES));
const VALID_TIERS = Object.freeze([1, 2, 3, 4]);

const THRESHOLDS = Object.freeze({
  tier1PerFeature: 5,
  tier1Total: 80,
  tier2PerFeature: 5,
  tier2Total: 80,
  tier3Total: 16,
  tier4Total: 8,
  totalMin: 184,
});

function normalizeTestDef(testDef) {
  if (!testDef || typeof testDef !== 'object') {
    throw new TypeError('Test definition must be a non-null object.');
  }
  const id = typeof testDef.id === 'string' ? testDef.id.trim() : '';
  const tier = Number(testDef.tier);
  const title = typeof testDef.title === 'string' ? testDef.title.trim() : '';
  const run = testDef.run;

  const featureSet = new Set();
  if (typeof testDef.feature === 'string' && testDef.feature.trim()) {
    featureSet.add(testDef.feature.trim());
  }
  if (Array.isArray(testDef.features)) {
    for (const f of testDef.features) {
      if (typeof f === 'string' && f.trim()) {
        featureSet.add(f.trim());
      }
    }
  }

  const features = Array.from(featureSet);
  const primaryFeature = typeof testDef.feature === 'string' && testDef.feature.trim()
    ? testDef.feature.trim()
    : (features[0] || '');

  return {
    id,
    tier,
    feature: primaryFeature,
    features,
    title,
    run,
  };
}

function validateSingleTestDef(t, seenIds) {
  const errors = [];
  if (!t.id) {
    errors.push('Test is missing a non-empty string id.');
  } else if (seenIds.has(t.id)) {
    errors.push(`Duplicate test id detected: "${t.id}".`);
  } else {
    seenIds.add(t.id);
  }

  if (!VALID_TIERS.includes(t.tier)) {
    errors.push(`Test "${t.id || '(unknown)'}" has invalid tier "${t.tier}" (expected 1|2|3|4).`);
  }

  if (!t.title) {
    errors.push(`Test "${t.id || '(unknown)'}" is missing a non-empty title.`);
  }

  if (typeof t.run !== 'function') {
    errors.push(`Test "${t.id || '(unknown)'}" is missing a callable run() function.`);
  }

  if (t.features.length === 0) {
    errors.push(`Test "${t.id || '(unknown)'}" must specify at least one valid feature (F1..F16).`);
  } else {
    for (const f of t.features) {
      if (!Object.prototype.hasOwnProperty.call(FEATURES, f)) {
        errors.push(`Test "${t.id || '(unknown)'}" references unknown feature "${f}".`);
      }
    }
  }

  if ((t.tier === 1 || t.tier === 2) && (!t.feature || !Object.prototype.hasOwnProperty.call(FEATURES, t.feature))) {
    errors.push(`Tier ${t.tier} test "${t.id || '(unknown)'}" must specify a valid primary feature in F1..F16.`);
  }

  return errors;
}

function validateRegistryCounts(testsOrRegistry) {
  const rawTests = Array.isArray(testsOrRegistry)
    ? testsOrRegistry
    : (testsOrRegistry && Array.isArray(testsOrRegistry.tests) ? testsOrRegistry.tests : null);

  if (!rawTests) {
    return {
      valid: false,
      errors: ['validateRegistryCounts expects an array of tests or a registry with .tests array.'],
      counts: null,
    };
  }

  const errors = [];
  const seenIds = new Set();
  const counts = {
    total: 0,
    tier1: 0,
    tier2: 0,
    tier3: 0,
    tier4: 0,
    tier1ByFeature: Object.fromEntries(FEATURE_IDS.map((f) => [f, 0])),
    tier2ByFeature: Object.fromEntries(FEATURE_IDS.map((f) => [f, 0])),
    tier3ByFeature: Object.fromEntries(FEATURE_IDS.map((f) => [f, 0])),
    tier4ByFeature: Object.fromEntries(FEATURE_IDS.map((f) => [f, 0])),
  };

  for (const item of rawTests) {
    let normalized;
    try {
      normalized = normalizeTestDef(item);
    } catch (err) {
      errors.push(err.message);
      continue;
    }

    const itemErrors = validateSingleTestDef(normalized, seenIds);
    if (itemErrors.length > 0) {
      errors.push(...itemErrors);
      continue;
    }

    counts.total += 1;
    if (normalized.tier === 1) {
      counts.tier1 += 1;
      counts.tier1ByFeature[normalized.feature] += 1;
    } else if (normalized.tier === 2) {
      counts.tier2 += 1;
      counts.tier2ByFeature[normalized.feature] += 1;
    } else if (normalized.tier === 3) {
      counts.tier3 += 1;
      for (const f of normalized.features) {
        counts.tier3ByFeature[f] += 1;
      }
    } else if (normalized.tier === 4) {
      counts.tier4 += 1;
      for (const f of normalized.features) {
        counts.tier4ByFeature[f] += 1;
      }
    }
  }

  for (const f of FEATURE_IDS) {
    if (counts.tier1ByFeature[f] < THRESHOLDS.tier1PerFeature) {
      errors.push(`Feature ${f} has ${counts.tier1ByFeature[f]} Tier 1 tests (minimum ${THRESHOLDS.tier1PerFeature} required).`);
    }
    if (counts.tier2ByFeature[f] < THRESHOLDS.tier2PerFeature) {
      errors.push(`Feature ${f} has ${counts.tier2ByFeature[f]} Tier 2 tests (minimum ${THRESHOLDS.tier2PerFeature} required).`);
    }
  }

  if (counts.tier1 < THRESHOLDS.tier1Total) {
    errors.push(`Tier 1 total is ${counts.tier1} (minimum ${THRESHOLDS.tier1Total} required).`);
  }
  if (counts.tier2 < THRESHOLDS.tier2Total) {
    errors.push(`Tier 2 total is ${counts.tier2} (minimum ${THRESHOLDS.tier2Total} required).`);
  }
  if (counts.tier3 < THRESHOLDS.tier3Total) {
    errors.push(`Tier 3 total is ${counts.tier3} (minimum ${THRESHOLDS.tier3Total} required).`);
  }
  if (counts.tier4 < THRESHOLDS.tier4Total) {
    errors.push(`Tier 4 total is ${counts.tier4} (minimum ${THRESHOLDS.tier4Total} required).`);
  }
  if (counts.total < THRESHOLDS.totalMin) {
    errors.push(`Total test count is ${counts.total} (minimum ${THRESHOLDS.totalMin} required).`);
  }

  return {
    valid: errors.length === 0,
    errors,
    counts,
  };
}

function assertRegistryCounts(testsOrRegistry) {
  const result = validateRegistryCounts(testsOrRegistry);
  if (!result.valid) {
    throw new Error(`Registry validation failed:\n - ${result.errors.join('\n - ')}`);
  }
  return result;
}

function createRegistry() {
  const tests = [];
  const seenIds = new Set();

  function add(testDef) {
    const normalized = normalizeTestDef(testDef);
    const errs = validateSingleTestDef(normalized, new Set(seenIds));
    if (errs.length > 0) {
      throw new Error(`Invalid test registration (${normalized.id || 'unknown'}): ${errs.join('; ')}`);
    }
    seenIds.add(normalized.id);
    tests.push(normalized);
    return normalized;
  }

  function listTests(filter = {}) {
    return tests.filter((t) => {
      if (filter.tier !== undefined && filter.tier !== null && t.tier !== Number(filter.tier)) {
        return false;
      }
      if (filter.feature) {
        const f = String(filter.feature).trim().toUpperCase();
        if (filter.tier === 3 || filter.tier === 4) {
          if (t.feature !== f && !t.features.includes(f)) {
            return false;
          }
        } else {
          if (t.tier !== 1 && t.tier !== 2) {
            return false;
          }
          if (t.feature !== f) {
            return false;
          }
        }
      }
      return true;
    });
  }

  function validate() {
    return validateRegistryCounts(tests);
  }

  return {
    tests,
    registerTest: add,
    listTests,
    validate,
  };
}

const defaultRegistry = createRegistry();

/**
 * Supports both:
 *   registerTest(registry, testDef)
 *   registerTest(testDef)  // registers on shared defaultRegistry
 */
function registerTest(registryOrTestDef, maybeTestDef) {
  if (maybeTestDef !== undefined) {
    if (!registryOrTestDef || typeof registryOrTestDef.registerTest !== 'function') {
      throw new TypeError('First argument to registerTest(registry, testDef) must be a registry.');
    }
    return registryOrTestDef.registerTest(maybeTestDef);
  }
  return defaultRegistry.registerTest(registryOrTestDef);
}

function getDefaultRegistry() {
  return defaultRegistry;
}

module.exports = {
  FEATURES,
  FEATURE_IDS,
  VALID_TIERS,
  THRESHOLDS,
  createRegistry,
  registerTest,
  getDefaultRegistry,
  normalizeTestDef,
  validateRegistryCounts,
  assertRegistryCounts,
};
