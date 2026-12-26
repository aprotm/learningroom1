'use strict';

/**
 * mock_transport.js — Deterministic Gemini HTTP & KeyPool mock transport + preload hook + bounded live smoke guard.
 */

const fs = require('fs');

const LIVE_SMOKE_MAX_QUESTIONS = 2;

const DEFAULT_DUMMY_KEYS = Object.freeze([
  'mock-e2e-dummy-key-0000000001',
  'mock-e2e-dummy-key-0000000002',
  'mock-e2e-dummy-key-0000000003',
]);

function assertBoundedLiveSmoke(count) {
  if (typeof count !== 'number' || !Number.isFinite(count) || count < 0 || count > LIVE_SMOKE_MAX_QUESTIONS) {
    throw new Error(
      `[MOCK_TRANSPORT] Live smoke count ${count} violates hard cap LIVE_SMOKE_MAX_QUESTIONS=${LIVE_SMOKE_MAX_QUESTIONS}.`
    );
  }
  return true;
}

function buildGeminiResponse(text, options = {}) {
  const safeText = text === undefined || text === null ? '' : String(text);
  const promptTokens = Number.isFinite(options.promptTokenCount) ? options.promptTokenCount : 128;
  const candidateTokens = Number.isFinite(options.candidatesTokenCount)
    ? options.candidatesTokenCount
    : Math.max(16, Math.ceil(safeText.length / 4));
  const totalTokens = Number.isFinite(options.totalTokenCount)
    ? options.totalTokenCount
    : promptTokens + candidateTokens;

  return {
    candidates: [
      {
        finishReason: options.finishReason || 'STOP',
        content: {
          parts: [{ text: safeText }],
        },
      },
    ],
    usageMetadata: {
      promptTokenCount: promptTokens,
      candidatesTokenCount: candidateTokens,
      totalTokenCount: totalTokens,
    },
  };
}

function normalizeHeaders(headersInit) {
  const out = {};
  if (!headersInit) return out;
  if (typeof headersInit.forEach === 'function') {
    headersInit.forEach((val, key) => {
      out[String(key).toLowerCase()] = String(val);
    });
    return out;
  }
  if (Array.isArray(headersInit)) {
    for (const [k, v] of headersInit) {
      out[String(k).toLowerCase()] = String(v);
    }
    return out;
  }
  if (typeof headersInit === 'object') {
    for (const [k, v] of Object.entries(headersInit)) {
      if (v !== undefined && v !== null) {
        out[String(k).toLowerCase()] = String(v);
      }
    }
  }
  return out;
}

function extractPromptFromPayload(payload) {
  if (!payload || typeof payload !== 'object') return '';
  const parts = payload.contents?.[0]?.parts || [];
  return parts.map((p) => (typeof p?.text === 'string' ? p.text : '')).join('\n');
}

function createFetchResponseFromSpec(spec) {
  if (spec && typeof spec.json === 'function' && typeof spec.text === 'function' && typeof spec.status === 'number') {
    return spec;
  }

  const resolved = typeof spec === 'string'
    ? { status: 200, text: spec }
    : (spec && typeof spec === 'object' ? spec : { status: 200, text: '' });

  const status = Number.isFinite(resolved.status) ? resolved.status : 200;
  const ok = status >= 200 && status < 300;
  const responseHeaders = new Map(Object.entries(resolved.headers || { 'content-type': 'application/json' }));

  if (resolved.rawBody !== undefined) {
    const rawStr = String(resolved.rawBody);
    return {
      ok,
      status,
      headers: responseHeaders,
      async text() {
        return rawStr;
      },
      async json() {
        return JSON.parse(rawStr);
      },
    };
  }

  if (!ok) {
    const errPayload = resolved.errorBody !== undefined
      ? resolved.errorBody
      : {
          error: {
            code: status,
            message: resolved.message || (status === 429 ? 'Mock HTTP 429 quota exceeded' : `Mock HTTP ${status}`),
            status: status === 429 ? 'RESOURCE_EXHAUSTED' : 'MOCK_ERROR',
          },
        };
    const errStr = typeof errPayload === 'string' ? errPayload : JSON.stringify(errPayload);
    return {
      ok: false,
      status,
      headers: responseHeaders,
      async text() {
        return errStr;
      },
      async json() {
        return typeof errPayload === 'string' ? JSON.parse(errStr) : errPayload;
      },
    };
  }

  const textValue = resolved.jsonPayload !== undefined
    ? JSON.stringify(resolved.jsonPayload)
    : (resolved.text !== undefined ? String(resolved.text) : '{"mock":true}');

  const bodyObj = buildGeminiResponse(textValue, resolved);
  const bodyStr = JSON.stringify(bodyObj);

  return {
    ok: true,
    status,
    headers: responseHeaders,
    async text() {
      return bodyStr;
    },
    async json() {
      return bodyObj;
    },
  };
}

function resolveScenarioSpec(scenario, ctx) {
  if (typeof scenario === 'function') {
    return scenario(ctx);
  }
  if (scenario instanceof Map) {
    if (scenario.has(ctx.model)) return scenario.get(ctx.model);
    if (scenario.has('*')) return scenario.get('*');
    return { status: 200, text: '{"mock":true}' };
  }
  if (!scenario || typeof scenario !== 'object') {
    return { status: 200, text: String(scenario ?? '{"mock":true}') };
  }

  // Programmable 429 by key index or key string
  const activeKeys = Array.isArray(scenario.keys) && scenario.keys.length > 0 ? scenario.keys : DEFAULT_DUMMY_KEYS;
  const keyIdx = activeKeys.indexOf(ctx.apiKey);
  if (Array.isArray(scenario.rateLimitKeyIndices) && keyIdx !== -1 && scenario.rateLimitKeyIndices.includes(keyIdx)) {
    const max429 = Number.isFinite(scenario.max429PerKey) ? scenario.max429PerKey : Infinity;
    const priorForKey = ctx.callLog.filter((c) => c.keyIndex === keyIdx && c.status === 429).length;
    if (priorForKey < max429) {
      return { status: 429, message: `Mock 429 rate limit on key index ${keyIdx}` };
    }
  }
  if (Array.isArray(scenario.rateLimitKeys) && scenario.rateLimitKeys.includes(ctx.apiKey)) {
    return { status: 429, message: 'Mock 429 rate limit on key' };
  }

  // Model-level fault injection
  if (scenario.failModels && Object.prototype.hasOwnProperty.call(scenario.failModels, ctx.model)) {
    const modelFault = scenario.failModels[ctx.model];
    if (typeof modelFault === 'number') {
      return { status: modelFault, message: `Mock HTTP ${modelFault} for model ${ctx.model}` };
    }
    return modelFault;
  }

  // Truncated JSON fault injection
  if (scenario.truncatedJson) {
    return {
      status: 200,
      rawBody: typeof scenario.truncatedJson === 'string' ? scenario.truncatedJson : '{"candidates":[{"content":{"parts":[{"text":"{"',
    };
  }

  // Rule array matching prompt/model/callIndex
  if (Array.isArray(scenario.rules)) {
    for (const rule of scenario.rules) {
      if (!rule) continue;
      if (rule.model && rule.model !== ctx.model) continue;
      if (Number.isFinite(rule.callIndex) && rule.callIndex !== ctx.callIndex) continue;
      if (rule.promptIncludes && !ctx.prompt.includes(rule.promptIncludes)) continue;
      if (rule.promptRegex) {
        const re = rule.promptRegex instanceof RegExp ? rule.promptRegex : new RegExp(rule.promptRegex);
        if (!re.test(ctx.prompt)) continue;
      }
      return typeof rule.response === 'function' ? rule.response(ctx) : (rule.response || rule);
    }
  }

  // Keyed responses map (by model or prompt match)
  if (scenario.responses && typeof scenario.responses === 'object') {
    if (Object.prototype.hasOwnProperty.call(scenario.responses, ctx.model)) {
      return scenario.responses[ctx.model];
    }
    for (const [k, v] of Object.entries(scenario.responses)) {
      if (k !== '*' && ctx.prompt.includes(k)) {
        return v;
      }
    }
    if (Object.prototype.hasOwnProperty.call(scenario.responses, '*')) {
      return scenario.responses['*'];
    }
  }

  if (scenario.defaultJson !== undefined) {
    return {
      status: 200,
      jsonPayload: scenario.defaultJson,
      usageMetadata: scenario.usageMetadata,
      promptTokenCount: scenario.promptTokenCount,
      candidatesTokenCount: scenario.candidatesTokenCount,
      totalTokenCount: scenario.totalTokenCount,
    };
  }

  return {
    status: 200,
    text: scenario.defaultText !== undefined ? scenario.defaultText : '{"mock":true}',
    usageMetadata: scenario.usageMetadata,
    promptTokenCount: scenario.promptTokenCount,
    candidatesTokenCount: scenario.candidatesTokenCount,
    totalTokenCount: scenario.totalTokenCount,
  };
}

function installMockGeminiFetch(handlerOrMap, options = {}) {
  const scenarioObj = handlerOrMap && typeof handlerOrMap === 'object' && !(handlerOrMap instanceof Map)
    ? handlerOrMap
    : {};
  const enforceHeaderAuth = Boolean(options.enforceHeaderAuth ?? scenarioObj.enforceHeaderAuth);
  const keys = Array.isArray(options.keys) && options.keys.length > 0
    ? options.keys
    : (Array.isArray(scenarioObj.keys) && scenarioObj.keys.length > 0 ? scenarioObj.keys : DEFAULT_DUMMY_KEYS);
  const callLog = Array.isArray(options.callLog) ? options.callLog : [];
  const logFile = options.logFile || process.env.HSI_E2E_MOCK_LOG_FILE || null;

  const prevFetch = globalThis.fetch;
  const prevEnvKey = process.env.GEMINI_API_KEY;
  const prevEnvKeys = process.env.GEMINI_API_KEYS;

  if (!options.preserveEnvKeys) {
    if (scenarioObj.emptyKeys) {
      delete process.env.GEMINI_API_KEY;
      delete process.env.GEMINI_API_KEYS;
    } else {
      process.env.GEMINI_API_KEY = keys.join(',');
      process.env.GEMINI_API_KEYS = keys.join(',');
    }
  }

  let callCounter = 0;

  globalThis.fetch = async function mockedGeminiFetch(url, init = {}) {
    const urlStr = String(url);
    let parsedUrl;
    try {
      parsedUrl = new URL(urlStr);
    } catch {
      throw new Error(`[MOCK_TRANSPORT] Blocked invalid non-Gemini fetch URL: ${urlStr}`);
    }

    if (parsedUrl.hostname !== 'generativelanguage.googleapis.com') {
      throw new Error(`[MOCK_TRANSPORT] Blocked non-Gemini network call to "${parsedUrl.hostname}" (${urlStr}).`);
    }

    const headers = normalizeHeaders(init.headers);
    const apiKeyHeader = headers['x-goog-api-key'] || null;
    const queryKey = parsedUrl.searchParams.get('key');
    const hasQueryKey = parsedUrl.searchParams.has('key');

    if (enforceHeaderAuth) {
      if (hasQueryKey) {
        throw new Error(`[MOCK_TRANSPORT] Forbidden "?key=" query parameter in Gemini URL (${parsedUrl.pathname}). Use x-goog-api-key header.`);
      }
      if (!apiKeyHeader) {
        throw new Error('[MOCK_TRANSPORT] Missing required "x-goog-api-key" header on Gemini request.');
      }
    }

    const modelMatch = parsedUrl.pathname.match(/\/models\/([^/:]+):/);
    const model = modelMatch ? modelMatch[1] : 'unknown-model';

    let payload = null;
    if (typeof init.body === 'string' && init.body.trim()) {
      try {
        payload = JSON.parse(init.body);
      } catch {
        payload = { rawBody: init.body };
      }
    }

    const prompt = extractPromptFromPayload(payload);
    const apiKey = apiKeyHeader || queryKey || '';
    const keyIndex = keys.indexOf(apiKey);
    const callIndex = callCounter++;

    const ctx = {
      url: urlStr,
      pathname: parsedUrl.pathname,
      init,
      headers,
      apiKey,
      apiKeyHeader,
      hasQueryKey,
      keyIndex,
      model,
      payload,
      prompt,
      callIndex,
      callLog,
    };

    const spec = await resolveScenarioSpec(handlerOrMap, ctx);
    const response = createFetchResponseFromSpec(spec);

    const latencyMs = Number.isFinite(spec?.latencyMs)
      ? spec.latencyMs
      : (Number.isFinite(scenarioObj.latencyMs) ? scenarioObj.latencyMs : 15);

    const logEntry = {
      callIndex,
      url: `${parsedUrl.origin}${parsedUrl.pathname}`,
      model,
      hasQueryKey,
      hasHeaderKey: Boolean(apiKeyHeader),
      keyIndex,
      apiKeyRedacted: apiKey ? `${apiKey.slice(0, 8)}...` : null,
      status: response.status,
      latencyMs,
    };
    callLog.push(logEntry);

    if (logFile) {
      try {
        fs.appendFileSync(logFile, JSON.stringify(logEntry) + '\n', 'utf8');
      } catch {
        // Ignore mock log write errors in restricted paths
      }
    }

    return response;
  };

  return {
    callLog,
    restore() {
      globalThis.fetch = prevFetch;
      if (prevEnvKey === undefined) delete process.env.GEMINI_API_KEY;
      else process.env.GEMINI_API_KEY = prevEnvKey;

      if (prevEnvKeys === undefined) delete process.env.GEMINI_API_KEYS;
      else process.env.GEMINI_API_KEYS = prevEnvKeys;
    },
  };
}

async function withMockGeminiFetch(handlerOrMap, fn, options = {}) {
  const handle = installMockGeminiFetch(handlerOrMap, options);
  try {
    return await fn({ callLog: handle.callLog });
  } finally {
    handle.restore();
  }
}

function createMockKeyPool(scenario = {}) {
  const keys = Array.isArray(scenario.keys) ? [...scenario.keys] : [...DEFAULT_DUMMY_KEYS];
  let currentIndex = 0;
  const exhaustedKeys = new Set();
  const callLog = [];
  let callCounter = 0;

  function hasKeys() {
    return keys.length > 0;
  }

  function getCurrentKey() {
    if (keys.length === 0) return null;
    for (let i = 0; i < keys.length; i++) {
      const idx = (currentIndex + i) % keys.length;
      if (!exhaustedKeys.has(keys[idx])) {
        currentIndex = idx;
        return keys[idx];
      }
    }
    return null;
  }

  function rotateKey() {
    if (keys.length <= 1) return;
    for (let i = 1; i <= keys.length; i++) {
      const idx = (currentIndex + i) % keys.length;
      if (!exhaustedKeys.has(keys[idx])) {
        currentIndex = idx;
        return;
      }
    }
    currentIndex = (currentIndex + 1) % keys.length;
  }

  function markExhausted(key) {
    exhaustedKeys.add(key);
    rotateKey();
  }

  async function callGeminiWithMetadata(options = {}, maxAttempts = 8) {
    if (!hasKeys()) {
      throw new Error('Không tìm thấy GEMINI_API_KEY nào trong mock KeyPoolManager!');
    }

    const candidateModels = Array.isArray(options.candidateModels) && options.candidateModels.length > 0
      ? options.candidateModels
      : ['gemini-3.5-flash-lite', 'gemini-flash-lite-latest', 'gemini-3.8-flash', 'gemini-2.5-flash'];
    const prompt = String(options.prompt || '');
    let retries = 0;
    let lastError = null;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      const apiKey = getCurrentKey();
      if (!apiKey) {
        throw lastError || new Error('Tất cả mock API keys đã bị đánh dấu hết hạn mức (429).');
      }
      const keyIndex = keys.indexOf(apiKey);
      let rotatedOn429 = false;

      for (const model of candidateModels) {
        const callIndex = callCounter++;
        const ctx = {
          model,
          prompt,
          systemInstruction: options.systemInstruction || '',
          apiKey,
          apiKeyHeader: apiKey,
          hasQueryKey: false,
          keyIndex,
          callIndex,
          callLog,
        };

        const spec = await resolveScenarioSpec(scenario, ctx);
        const resolved = typeof spec === 'string' ? { status: 200, text: spec } : (spec || { status: 200, text: '' });
        const status = Number.isFinite(resolved.status) ? resolved.status : 200;
        const latencyMs = Number.isFinite(resolved.latencyMs)
          ? resolved.latencyMs
          : (Number.isFinite(scenario.latencyMs) ? scenario.latencyMs : 25);

        callLog.push({
          callIndex,
          model,
          keyIndex,
          apiKeyRedacted: `${apiKey.slice(0, 8)}...`,
          status,
          latencyMs,
        });

        if (status === 429) {
          markExhausted(apiKey);
          rotatedOn429 = true;
          retries += 1;
          lastError = new Error(`HTTP 429 Quota Exceeded trên mock key index ${keyIndex}`);
          break;
        }

        if (status >= 400) {
          retries += 1;
          lastError = new Error(`HTTP ${status} [${model}]: ${resolved.message || 'Mock error'}`);
          continue;
        }

        if (resolved.rawBody !== undefined) {
          // Simulates truncated/invalid JSON response from API
          JSON.parse(String(resolved.rawBody));
        }

        const text = resolved.jsonPayload !== undefined
          ? JSON.stringify(resolved.jsonPayload)
          : (resolved.text !== undefined ? String(resolved.text) : '{"mock":true}');

        const usageMetadata = resolved.usageMetadata || scenario.usageMetadata || {
          promptTokenCount: Number.isFinite(resolved.promptTokenCount) ? resolved.promptTokenCount : 120,
          candidatesTokenCount: Number.isFinite(resolved.candidatesTokenCount)
            ? resolved.candidatesTokenCount
            : Math.max(16, Math.ceil(text.length / 4)),
          totalTokenCount: Number.isFinite(resolved.totalTokenCount)
            ? resolved.totalTokenCount
            : 120 + Math.max(16, Math.ceil(text.length / 4)),
        };

        return {
          text,
          model,
          usageMetadata,
          latencyMs,
          retries,
          keyIndex,
        };
      }

      if (!rotatedOn429) {
        rotateKey();
      }
    }

    throw lastError || new Error('Mock KeyPoolManager exhausted maxAttempts.');
  }

  async function callGeminiWithRetry(options = {}, maxAttempts = 8) {
    const res = await callGeminiWithMetadata(options, maxAttempts);
    return res.text;
  }

  return {
    keys,
    get currentIndex() {
      return currentIndex;
    },
    set currentIndex(val) {
      currentIndex = val;
    },
    exhaustedKeys,
    hasKeys,
    getCurrentKey,
    rotateKey,
    markExhausted,
    callGeminiWithMetadata,
    callGeminiWithRetry,
    getCallLog() {
      return [...callLog];
    },
  };
}

// Self-registering preload mode for child CLI invocations (`node -r .../mock_transport.js`)
if (process.env.HSI_E2E_MOCK_PRELOAD === '1') {
  let preloadScenario = { defaultText: '{"mock":true}' };
  if (process.env.HSI_E2E_MOCK_SCENARIO_FILE) {
    const raw = fs.readFileSync(process.env.HSI_E2E_MOCK_SCENARIO_FILE, 'utf8');
    preloadScenario = JSON.parse(raw);
  } else if (process.env.HSI_E2E_MOCK_SCENARIO) {
    preloadScenario = JSON.parse(process.env.HSI_E2E_MOCK_SCENARIO);
  }

  installMockGeminiFetch(preloadScenario, {
    enforceHeaderAuth: Boolean(preloadScenario.enforceHeaderAuth),
    logFile: process.env.HSI_E2E_MOCK_LOG_FILE || null,
  });
}

module.exports = {
  LIVE_SMOKE_MAX_QUESTIONS,
  DEFAULT_DUMMY_KEYS,
  assertBoundedLiveSmoke,
  buildGeminiResponse,
  installMockGeminiFetch,
  withMockGeminiFetch,
  createMockKeyPool,
};
