'use strict';

/**
 * platform_ts_bridge.js — Isolated child-process TS/TSX & React SSR execution bridge
 * for E:\hsa-practice-platform without mutating either repository.
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const Module = require('module');
const { spawnSync } = require('child_process');

const PLATFORM_ROOT = 'E:\\hsa-practice-platform';
const PLATFORM_SRC = path.join(PLATFORM_ROOT, 'src');
const PLATFORM_NODE_MODULES = path.join(PLATFORM_ROOT, 'node_modules');
const RESULT_START = '__HSI_BRIDGE_RESULT_START__';
const RESULT_END = '__HSI_BRIDGE_RESULT_END__';

// ============================================================================
// Child-Process Worker Execution Mode (`HSI_BRIDGE_CHILD === '1'`)
// ============================================================================
if (process.env.HSI_BRIDGE_CHILD === '1' && require.main === module) {
  (async () => {
    const payloadFile = process.env.HSI_BRIDGE_PAYLOAD_FILE;
    const rawInput = payloadFile ? fs.readFileSync(payloadFile, 'utf8') : '{}';
    const payload = JSON.parse(rawInput || '{}');
    const { script, isFunction, args = {}, stubs = {} } = payload;

    const ts = require(path.join(PLATFORM_NODE_MODULES, 'typescript'));
    const React = require(path.join(PLATFORM_NODE_MODULES, 'react'));
    const ReactDOMServer = require(path.join(PLATFORM_NODE_MODULES, 'react-dom/server'));

    // 1. Register .css no-op handler
    require.extensions['.css'] = (m) => {
      m.exports = {};
    };

    // 2. Register .ts / .tsx transpileModule handler
    const compileTs = (m, fileName) => {
      const source = fs.readFileSync(fileName, 'utf8');
      const { outputText } = ts.transpileModule(source, {
        fileName,
        compilerOptions: {
          module: ts.ModuleKind.CommonJS,
          target: ts.ScriptTarget.ES2020,
          jsx: ts.JsxEmit.ReactJSX,
          esModuleInterop: true,
          allowJs: true,
          resolveJsonModule: true,
        },
      });
      return m._compile(outputText, fileName);
    };
    require.extensions['.ts'] = compileTs;
    require.extensions['.tsx'] = compileTs;

    // 3. Rewrite @/* -> PLATFORM_SRC/* and fallback bare imports to PLATFORM_NODE_MODULES
    const origResolveFilename = Module._resolveFilename;
    const stubVirtualMap = new Map();

    Module._resolveFilename = function patchedResolveFilename(request, parent, isMain, options) {
      if (stubVirtualMap.has(request)) {
        return stubVirtualMap.get(request);
      }
      let target = request;
      if (typeof request === 'string' && request.startsWith('@/')) {
        target = path.join(PLATFORM_SRC, request.slice(2));
      }
      try {
        return origResolveFilename.call(this, target, parent, isMain, options);
      } catch (err) {
        if (err && err.code === 'MODULE_NOT_FOUND' && !path.isAbsolute(target) && !target.startsWith('.')) {
          const fallbackParent = {
            ...(parent || {}),
            paths: [PLATFORM_NODE_MODULES, ...((parent && parent.paths) || [])],
          };
          return origResolveFilename.call(this, target, fallbackParent, isMain, options);
        }
        throw err;
      }
    };

    function installCacheStub(requestOrResolved, exportsObj) {
      let resolvedId;
      try {
        resolvedId = Module._resolveFilename(requestOrResolved, module, false);
      } catch {
        resolvedId = `virtual-stub:${requestOrResolved}`;
        stubVirtualMap.set(requestOrResolved, resolvedId);
      }
      const mod = new Module(resolvedId);
      mod.filename = resolvedId;
      mod.loaded = true;
      mod.exports = exportsObj;
      require.cache[resolvedId] = mod;
    }

    // 4. Deterministic Next.js stubs (always active in bridge child)
    const cookieStore = (stubs.cookies && typeof stubs.cookies === 'object') ? stubs.cookies : {};
    installCacheStub('next/headers', {
      async cookies() {
        return {
          get(name) {
            return cookieStore[name] !== undefined ? { name, value: String(cookieStore[name]) } : undefined;
          },
          getAll() {
            return Object.entries(cookieStore).map(([name, value]) => ({ name, value: String(value) }));
          },
          has(name) {
            return Object.prototype.hasOwnProperty.call(cookieStore, name);
          },
          set() {},
          delete() {},
        };
      },
      async headers() {
        return new Map(Object.entries(stubs.headers || {}));
      },
    });

    installCacheStub('next/navigation', {
      notFound() {
        const err = new Error('NEXT_NOT_FOUND');
        err.digest = 'NEXT_NOT_FOUND';
        throw err;
      },
      redirect(url) {
        const err = new Error(`NEXT_REDIRECT:${url}`);
        err.digest = `NEXT_REDIRECT;replace;${url};307;`;
        err.url = url;
        throw err;
      },
      useRouter() {
        return { push() {}, replace() {}, back() {}, prefetch() {}, refresh() {} };
      },
      usePathname() {
        return '/';
      },
      useSearchParams() {
        return new URLSearchParams();
      },
    });

    installCacheStub('next/link', {
      __esModule: true,
      default: function MockNextLink({ href, children, ...rest }) {
        return React.createElement('a', { href: typeof href === 'string' ? href : '#', ...rest }, children);
      },
    });

    installCacheStub('next/cache', {
      revalidatePath() {},
      revalidateTag() {},
    });

    // 5. Optional platform stubs selectable via options.stubs
    if (stubs.accessibleDialog) {
      installCacheStub('@/components/ui/AccessibleDialog', {
        __esModule: true,
        AccessibleDialog({ open, children, srOnlyTitle }) {
          if (!open) return null;
          return React.createElement(
            'div',
            { 'data-mock-accessible-dialog': 'true' },
            srOnlyTitle ? React.createElement('h2', { className: 'sr-only' }, srOnlyTitle) : null,
            children
          );
        },
        AccessibleDialogTitle: ({ children, ...props }) => React.createElement('h2', props, children),
        AccessibleDialogDescription: ({ children, ...props }) => React.createElement('p', props, children),
        AccessibleDialogClose: ({ children, ...props }) => React.createElement('button', props, children),
      });
    }

    if (stubs.auth !== undefined && stubs.auth !== false) {
      const sessionVal = stubs.auth === true
        ? { userId: 'e2e-user-1', role: 'student', email: 'e2e@example.local' }
        : stubs.auth;
      installCacheStub('@/lib/auth', {
        __esModule: true,
        getCurrentSession: async () => sessionVal,
        getSession: async () => sessionVal,
      });
    }

    if (stubs.db !== undefined && stubs.db !== false) {
      const dbCfg = typeof stubs.db === 'object' ? stubs.db : {};
      const seededAttempts = Array.isArray(dbCfg.attempts) ? [...dbCfg.attempts] : [];
      const createdAttempts = [];
      const recordedStats = [];

      installCacheStub('@/lib/db', {
        __esModule: true,
        db: {
          attempts: {
            async create(data) {
              const rec = { id: `mock-attempt-${createdAttempts.length + 1}`, ...data };
              createdAttempts.push(rec);
              seededAttempts.push(rec);
              return rec;
            },
            async findByUserId(userId) {
              return seededAttempts.filter((a) => !userId || a.userId === userId);
            },
            async findById(id) {
              return seededAttempts.find((a) => a.id === id) || null;
            },
          },
          questionStats: {
            async recordAttemptResults(results) {
              recordedStats.push(...(results || []));
            },
          },
          _getCreatedAttempts: () => createdAttempts,
          _getRecordedStats: () => recordedStats,
        },
      });
    }

    if (stubs.examEngine) {
      installCacheStub('@/components/exam/ExamEngine', {
        __esModule: true,
        ExamEngine: function MockExamEngine(props) {
          return React.createElement('div', {
            'data-mock-exam-engine': 'true',
            'data-exam-id': props.exam?.id || '',
            'data-initial-mode': props.initialMode || '',
            'data-review-keys-count': String(Object.keys(props.initialSubmitResult?.reviewKeys || {}).length),
          });
        },
      });
    }

    // 6. Execute caller script/function
    const requirePlatform = (relOrAbsPath) => {
      if (relOrAbsPath.startsWith('@/')) {
        return require(relOrAbsPath);
      }
      const resolved = path.isAbsolute(relOrAbsPath)
        ? relOrAbsPath
        : path.join(PLATFORM_ROOT, relOrAbsPath);
      return require(resolved);
    };

    const renderToStaticMarkup = (ComponentOrElement, props) => {
      const el = React.isValidElement(ComponentOrElement)
        ? ComponentOrElement
        : React.createElement(ComponentOrElement, props || {});
      return ReactDOMServer.renderToStaticMarkup(el);
    };

    const ctx = {
      React,
      ReactDOMServer,
      requirePlatform,
      renderToStaticMarkup,
      args,
      cwd: process.cwd(),
      platformRoot: PLATFORM_ROOT,
    };

    let result;
    if (isFunction) {
      const fn = eval(`(${script})`);
      result = await fn(ctx);
    } else {
      const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
      const fn = new AsyncFunction('ctx', script);
      result = await fn(ctx);
    }

    process.stdout.write(`${RESULT_START}${JSON.stringify({ ok: true, result, error: null })}${RESULT_END}`);
  })().catch((err) => {
    const serializedErr = {
      name: err?.name || 'Error',
      message: err?.message || String(err),
      digest: err?.digest || null,
      url: err?.url || null,
      stack: err?.stack || null,
    };
    process.stdout.write(`${RESULT_START}${JSON.stringify({ ok: false, result: null, error: serializedErr })}${RESULT_END}`);
    process.exitCode = 0; // Handled error returned cleanly in JSON envelope
  });
} else {
  // ============================================================================
  // Parent Helper Exports
  // ============================================================================

  function seedTempFiles(tmpDir, seedFiles) {
    if (!seedFiles || typeof seedFiles !== 'object') return;
    for (const [relPath, content] of Object.entries(seedFiles)) {
      const absTarget = path.resolve(tmpDir, relPath);
      if (!absTarget.startsWith(path.resolve(tmpDir))) {
        throw new Error(`Unsafe seedFiles path escapes tmpDir: ${relPath}`);
      }
      fs.mkdirSync(path.dirname(absTarget), { recursive: true });
      const text = typeof content === 'string' ? content : JSON.stringify(content, null, 2);
      fs.writeFileSync(absTarget, text, 'utf8');
    }
  }

  function parseBridgeStdout(stdout) {
    const startIdx = stdout.lastIndexOf(RESULT_START);
    const endIdx = stdout.lastIndexOf(RESULT_END);
    if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) {
      return null;
    }
    const jsonSlice = stdout.slice(startIdx + RESULT_START.length, endIdx);
    return JSON.parse(jsonSlice);
  }

  function runInPlatformBridge(fnOrScriptSource, options = {}) {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hsi-e2e-plat-'));
    try {
      seedTempFiles(tmpDir, options.seedFiles);

      const payload = {
        script: typeof fnOrScriptSource === 'function' ? fnOrScriptSource.toString() : String(fnOrScriptSource),
        isFunction: typeof fnOrScriptSource === 'function',
        args: options.args || {},
        stubs: options.stubs || {},
      };
      const payloadFile = path.join(tmpDir, '__hsi_bridge_payload.json');
      fs.writeFileSync(payloadFile, JSON.stringify(payload), 'utf8');

      const childEnv = {
        ...process.env,
        HSI_BRIDGE_CHILD: '1',
        HSI_BRIDGE_PAYLOAD_FILE: payloadFile,
        VERCEL: '1',
        NODE_ENV: 'test',
        TURSO_AUTH_TOKEN: '',
        TURSO_DATABASE_URL: '',
        FIREBASE_PROJECT_ID: '',
        NEXT_PUBLIC_FIREBASE_PROJECT_ID: '',
        ...(options.env || {}),
      };

      const res = spawnSync(process.execPath, [__filename], {
        cwd: tmpDir,
        encoding: 'utf8',
        maxBuffer: 25 * 1024 * 1024,
        timeout: Number.isFinite(options.timeoutMs) ? options.timeoutMs : 30000,
        env: childEnv,
      });

      const parsed = parseBridgeStdout(res.stdout || '');
      if (parsed) {
        return {
          ok: Boolean(parsed.ok),
          result: parsed.result,
          error: parsed.error || null,
          stdout: res.stdout || '',
          stderr: res.stderr || '',
          status: res.status,
        };
      }

      return {
        ok: false,
        result: null,
        error: {
          name: 'BridgeProcessError',
          message: res.error
            ? res.error.message
            : `Bridge child exited with status ${res.status} without structured output. stderr=${(res.stderr || '').slice(0, 600)}`,
          stderr: res.stderr || '',
          stdout: res.stdout || '',
          status: res.status,
        },
        stdout: res.stdout || '',
        stderr: res.stderr || '',
        status: res.status,
      };
    } finally {
      try {
        fs.rmSync(tmpDir, { recursive: true, force: true });
      } catch {
        // Best-effort cleanup; parent owns tmpDir after child exit
      }
    }
  }

  function runPlatformTscCheck(options = {}) {
    const tscScript = path.join(PLATFORM_NODE_MODULES, 'typescript', 'bin', 'tsc');
    const tsconfigPath = path.join(PLATFORM_ROOT, 'tsconfig.json');
    const res = spawnSync(process.execPath, [tscScript, '-p', tsconfigPath, '--noEmit'], {
      cwd: PLATFORM_ROOT,
      encoding: 'utf8',
      maxBuffer: 15 * 1024 * 1024,
      timeout: Number.isFinite(options.timeoutMs) ? options.timeoutMs : 60000,
    });

    return {
      ok: res.status === 0,
      status: res.status,
      stdout: res.stdout || '',
      stderr: res.stderr || '',
      error: res.error ? res.error.message : null,
    };
  }

  module.exports = {
    PLATFORM_ROOT,
    PLATFORM_SRC,
    PLATFORM_NODE_MODULES,
    runInPlatformBridge,
    runPlatformTscCheck,
  };
}
