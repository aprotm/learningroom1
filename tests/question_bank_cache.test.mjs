import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

function readSrc(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

async function loadCacheModule() {
  return await import("../src/lib/questionBankCache.ts");
}

// ---------------------------------------------------------------------------
// 1. Direct Behavioral Contract Tests for src/lib/questionBankCache.ts
// ---------------------------------------------------------------------------
test("TTL expiry triggers incremental refresh using tursoWatermark (never Date.now()) without re-running migration", async () => {
  const cache = await loadCacheModule();
  cache.invalidateQuestionBankCache(true);

  let initialSeedCalls = 0;
  let migrationCalls = 0;
  let fetchAllCalls = 0;
  const sinceWatermarks = [];

  let nowMs = 1_000_000;
  const loaders = {
    loadInitialSeed: async () => {
      initialSeedCalls++;
      return [{ id: "BEMPK0015", text: "Seed text", imageUrl: "" }];
    },
    fetchAllOverrides: async () => {
      fetchAllCalls++;
      return [
        {
          id: "BEMPK0015",
          isDeleted: false,
          updatedAt: "2027-01-02T01:00:00.000Z",
          data: { id: "BEMPK0015", text: "V1", imageUrl: "/Images/old.png" },
        },
      ];
    },
    fetchOverridesSince: async (sinceIso) => {
      sinceWatermarks.push(sinceIso);
      return [
        {
          id: "BEMPK0015",
          isDeleted: false,
          updatedAt: "2027-01-02T02:21:01.031Z",
          data: {
            id: "BEMPK0015",
            text: "V2",
            imageUrl: "/Images/svg/bempk/BEMPK0015_fig1.svg",
          },
        },
      ];
    },
    runAutoMigration: async () => {
      migrationCalls++;
    },
  };

  // 1) Initial load
  await cache.ensureQuestionBankLoaded(loaders, { now: nowMs, ttlMs: 30_000 });
  assert.equal(initialSeedCalls, 1);
  assert.equal(fetchAllCalls, 1);
  assert.equal(migrationCalls, 1);
  assert.equal(sinceWatermarks.length, 0);
  assert.equal(cache.getQuestionBankCacheState().tursoWatermark, "2027-01-02T01:00:00.000Z");
  assert.equal(cache.getCachedQuestion("BEMPK0015")?.imageUrl, "/Images/old.png");

  // 2) Before TTL expires -> served from cache, no Turso calls
  nowMs += 10_000;
  await cache.ensureQuestionBankLoaded(loaders, { now: nowMs, ttlMs: 30_000 });
  assert.equal(fetchAllCalls, 1);
  assert.equal(sinceWatermarks.length, 0);
  assert.equal(migrationCalls, 1);

  // 3) After TTL expires -> incremental refresh using Turso row watermark (NOT Date.now())
  nowMs += 25_000;
  await cache.ensureQuestionBankLoaded(loaders, { now: nowMs, ttlMs: 30_000 });
  assert.equal(initialSeedCalls, 1, "Initial seed must not re-run on TTL refresh");
  assert.equal(migrationCalls, 1, "Auto-migration must not re-run on TTL refresh");
  assert.deepEqual(sinceWatermarks, ["2027-01-02T01:00:00.000Z"]);
  assert.equal(cache.getQuestionBankCacheState().tursoWatermark, "2027-01-02T02:21:01.031Z");
  assert.equal(
    cache.getCachedQuestion("BEMPK0015")?.imageUrl,
    "/Images/svg/bempk/BEMPK0015_fig1.svg"
  );

  // 4) Subsequent empty incremental refresh preserves existing tursoWatermark (never advances to Date.now())
  nowMs += 35_000;
  await cache.ensureQuestionBankLoaded(
    {
      ...loaders,
      fetchOverridesSince: async (sinceIso) => {
        sinceWatermarks.push(sinceIso);
        return [];
      },
    },
    { now: nowMs, ttlMs: 30_000 }
  );
  assert.deepEqual(sinceWatermarks, [
    "2027-01-02T01:00:00.000Z",
    "2027-01-02T02:21:01.031Z",
  ]);
  assert.equal(cache.getQuestionBankCacheState().tursoWatermark, "2027-01-02T02:21:01.031Z");
});

test("Write-vs-refresh epoch guard prevents stale in-flight refresh from overwriting concurrent local mutation", async () => {
  const cache = await loadCacheModule();
  cache.invalidateQuestionBankCache(true);

  let nowMs = 2_000_000;
  let resolveSlowFetch;
  const slowFetchPromise = new Promise((resolve) => {
    resolveSlowFetch = resolve;
  });

  await cache.ensureQuestionBankLoaded(
    {
      loadInitialSeed: async () => [
        { id: "Q_RACE", text: "Initial", imageUrl: "/Images/v1.png" },
        { id: "Q_OTHER", text: "Other", imageUrl: "/Images/other_v1.png" },
      ],
      fetchAllOverrides: async () => [
        {
          id: "Q_RACE",
          isDeleted: false,
          updatedAt: "2027-01-02T01:00:00.000Z",
          data: { id: "Q_RACE", text: "Initial", imageUrl: "/Images/v1.png" },
        },
      ],
    },
    { now: nowMs, ttlMs: 30_000 }
  );

  // Trigger TTL refresh that stays in-flight
  nowMs += 40_000;
  const refreshPromise = cache.ensureQuestionBankLoaded(
    {
      fetchOverridesSince: async () => slowFetchPromise,
    },
    { now: nowMs, ttlMs: 30_000 }
  );

  // While refresh is in-flight, local mutation updates Q_RACE
  const localUpdated = { id: "Q_RACE", text: "Local Edit", imageUrl: "/Images/local_edit.png" };
  cache.recordLocalMutation("Q_RACE", localUpdated);

  // In-flight Turso refresh resolves with older data for Q_RACE + valid update for Q_OTHER
  resolveSlowFetch([
    {
      id: "Q_RACE",
      isDeleted: false,
      updatedAt: "2027-01-02T01:05:00.000Z",
      data: { id: "Q_RACE", text: "Stale Remote", imageUrl: "/Images/stale_remote.png" },
    },
    {
      id: "Q_OTHER",
      isDeleted: false,
      updatedAt: "2027-01-02T01:06:00.000Z",
      data: { id: "Q_OTHER", text: "Remote Other V2", imageUrl: "/Images/other_v2.png" },
    },
  ]);

  await refreshPromise;

  // Local edit must win over stale in-flight row, while non-conflicting Q_OTHER updates cleanly
  assert.equal(cache.getCachedQuestion("Q_RACE")?.imageUrl, "/Images/local_edit.png");
  assert.equal(cache.getCachedQuestion("Q_RACE")?.text, "Local Edit");
  assert.equal(cache.getCachedQuestion("Q_OTHER")?.imageUrl, "/Images/other_v2.png");
});

test("Single-flight lock deduplicates concurrent TTL refresh calls", async () => {
  const cache = await loadCacheModule();
  cache.invalidateQuestionBankCache(true);

  let nowMs = 3_000_000;
  await cache.ensureQuestionBankLoaded(
    {
      loadInitialSeed: async () => [{ id: "Q1", text: "Seed" }],
      fetchAllOverrides: async () => [
        {
          id: "Q1",
          isDeleted: false,
          updatedAt: "2027-01-02T01:00:00.000Z",
          data: { id: "Q1", text: "Seed" },
        },
      ],
    },
    { now: nowMs, ttlMs: 30_000 }
  );

  nowMs += 35_000;
  let fetchSinceCount = 0;
  let releaseFetch;
  const gate = new Promise((resolve) => {
    releaseFetch = resolve;
  });

  const loaders = {
    fetchOverridesSince: async () => {
      fetchSinceCount++;
      await gate;
      return [
        {
          id: "Q1",
          isDeleted: false,
          updatedAt: "2027-01-02T01:30:00.000Z",
          data: { id: "Q1", text: "Refreshed" },
        },
      ];
    },
  };

  const p1 = cache.ensureQuestionBankLoaded(loaders, { now: nowMs, ttlMs: 30_000 });
  const p2 = cache.ensureQuestionBankLoaded(loaders, { now: nowMs, ttlMs: 30_000 });
  const p3 = cache.ensureQuestionBankLoaded(loaders, { now: nowMs, ttlMs: 30_000 });

  releaseFetch();
  await Promise.all([p1, p2, p3]);

  assert.equal(fetchSinceCount, 1, "Concurrent refresh calls must share one single-flight request");
  assert.equal(cache.getCachedQuestion("Q1")?.text, "Refreshed");
});

test("invalidateQuestionBankCache() forces immediate refresh on next call without re-running initial migration", async () => {
  const cache = await loadCacheModule();
  cache.invalidateQuestionBankCache(true);

  let nowMs = 4_000_000;
  let migrationCalls = 0;
  let fetchSinceCalls = 0;

  const loaders = {
    loadInitialSeed: async () => [{ id: "Q_INV", text: "Initial" }],
    fetchAllOverrides: async () => [
      {
        id: "Q_INV",
        isDeleted: false,
        updatedAt: "2027-01-02T01:00:00.000Z",
        data: { id: "Q_INV", text: "Initial" },
      },
    ],
    fetchOverridesSince: async () => {
      fetchSinceCalls++;
      return [
        {
          id: "Q_INV",
          isDeleted: false,
          updatedAt: "2027-01-02T01:01:00.000Z",
          data: { id: "Q_INV", text: "Invalidated & Refreshed" },
        },
      ];
    },
    runAutoMigration: async () => {
      migrationCalls++;
    },
  };

  await cache.ensureQuestionBankLoaded(loaders, { now: nowMs, ttlMs: 30_000 });
  assert.equal(migrationCalls, 1);
  assert.equal(fetchSinceCalls, 0);

  // Even only 1s later (well within 30s TTL), invalidation forces immediate refresh
  nowMs += 1_000;
  cache.invalidateQuestionBankCache();
  await cache.ensureQuestionBankLoaded(loaders, { now: nowMs, ttlMs: 30_000 });

  assert.equal(fetchSinceCalls, 1, "invalidateQuestionBankCache must force immediate refresh");
  assert.equal(migrationCalls, 1, "Invalidation refresh must not re-run initial migration");
  assert.equal(cache.getCachedQuestion("Q_INV")?.text, "Invalidated & Refreshed");
});

test("Mid-flight invalidateQuestionBankCache() is not swallowed by an awaiting refresh", async () => {
  const cache = await loadCacheModule();
  cache.invalidateQuestionBankCache(true);

  let nowMs = 5_000_000;
  await cache.ensureQuestionBankLoaded(
    {
      loadInitialSeed: async () => [{ id: "Q_MID", text: "Seed" }],
      fetchAllOverrides: async () => [
        {
          id: "Q_MID",
          isDeleted: false,
          updatedAt: "2027-01-02T01:00:00.000Z",
          data: { id: "Q_MID", text: "V1" },
        },
      ],
    },
    { now: nowMs, ttlMs: 30_000 }
  );

  nowMs += 35_000;
  let fetchSinceCalls = 0;
  let releaseFirstRefresh;
  const firstRefreshGate = new Promise((resolve) => {
    releaseFirstRefresh = resolve;
  });

  const loaders = {
    fetchOverridesSince: async () => {
      fetchSinceCalls++;
      if (fetchSinceCalls === 1) {
        await firstRefreshGate;
        return [
          {
            id: "Q_MID",
            isDeleted: false,
            updatedAt: "2027-01-02T01:01:00.000Z",
            data: { id: "Q_MID", text: "V2" },
          },
        ];
      }
      return [
        {
          id: "Q_MID",
          isDeleted: false,
          updatedAt: "2027-01-02T01:02:00.000Z",
          data: { id: "Q_MID", text: "V3" },
        },
      ];
    },
  };

  const inFlight = cache.ensureQuestionBankLoaded(loaders, { now: nowMs, ttlMs: 30_000 });
  // Invalidate while the first refresh is awaiting fetchOverridesSince
  cache.invalidateQuestionBankCache();

  releaseFirstRefresh();
  await inFlight;

  // Immediate subsequent call at now + 1 (well within TTL) must perform a second fetchOverridesSince
  await cache.ensureQuestionBankLoaded(loaders, { now: nowMs + 1, ttlMs: 30_000 });

  assert.equal(
    fetchSinceCalls,
    2,
    "Mid-flight invalidateQuestionBankCache() must trigger a second refresh instead of being swallowed"
  );
  assert.equal(cache.getCachedQuestion("Q_MID")?.text, "V3");
});

test("Malformed updatedAt (e.g. 'invalid-date') does not poison tursoWatermark", async () => {
  const cache = await loadCacheModule();
  cache.invalidateQuestionBankCache(true);

  await cache.ensureQuestionBankLoaded(
    {
      loadInitialSeed: async () => [],
      fetchAllOverrides: async () => [
        {
          id: "Q_VALID_TS",
          isDeleted: false,
          updatedAt: "2027-01-02T01:00:00.000Z",
          data: { id: "Q_VALID_TS", text: "Valid" },
        },
        {
          id: "Q_BAD_TS",
          isDeleted: false,
          updatedAt: "invalid-date",
          data: { id: "Q_BAD_TS", text: "Bad timestamp" },
        },
      ],
    },
    { now: 6_000_000, ttlMs: 30_000 }
  );

  assert.equal(
    cache.getQuestionBankCacheState().tursoWatermark,
    "2027-01-02T01:00:00.000Z",
    "Malformed updatedAt must be ignored and must not overwrite valid tursoWatermark"
  );
});

// ---------------------------------------------------------------------------
// 2. Structural Contracts: turso.ts, questionBankService.ts, /api/questions
// ---------------------------------------------------------------------------
test("src/lib/turso.ts provides incremental updatedAt index and getQuestionOverridesSince", () => {
  const tursoSrc = readSrc("src/lib/turso.ts");
  assert.match(tursoSrc, /idx_question_overrides_updatedAt/, "Missing idx_question_overrides_updatedAt index");
  assert.match(tursoSrc, /getQuestionOverridesSince/, "Missing getQuestionOverridesSince query");
  assert.match(
    tursoSrc,
    /SELECT\s+id,\s*data,\s*isDeleted,\s*updatedAt\s+FROM\s+question_overrides/i,
    "getAllQuestionOverrides must select updatedAt"
  );
});

test("src/lib/questionBankService.ts delegates caching & incremental refresh to questionBankCache", () => {
  const serviceSrc = readSrc("src/lib/questionBankService.ts");
  assert.match(serviceSrc, /questionBankCache/, "questionBankService.ts must use questionBankCache");
  assert.match(
    serviceSrc,
    /getQuestionOverridesSince/,
    "questionBankService.ts must use tursoDb.getQuestionOverridesSince for incremental refresh"
  );
  assert.equal(
    /if\s*\(\s*isInitialized\s*\)\s*return\s*;/.test(serviceSrc),
    false,
    "questionBankService.ts must not permanently short-circuit on `if (isInitialized) return;`"
  );
});

test("src/app/api/questions/route.ts sets dynamic private Cache-Control header on 200 responses", () => {
  const routeSrc = readSrc("src/app/api/questions/route.ts");
  assert.match(routeSrc, /Cache-Control/, "/api/questions/route.ts must declare Cache-Control header");
  assert.match(
    routeSrc,
    /private,\s*no-cache,\s*no-store,\s*must-revalidate/,
    "/api/questions/route.ts must set Cache-Control: private, no-cache, no-store, must-revalidate on 200"
  );
});
