import type { BankQuestion } from "../types/questionBank";

export const QUESTION_BANK_CACHE_TTL_MS = 30_000;

export interface TursoOverrideRow {
  id: string;
  data: BankQuestion | null;
  isDeleted: boolean;
  updatedAt?: string | null;
}

export interface QuestionBankLoaders {
  loadInitialSeed?: () => Promise<BankQuestion[]>;
  fetchAllOverrides?: () => Promise<TursoOverrideRow[]>;
  fetchOverridesSince?: (sinceIso: string) => Promise<TursoOverrideRow[]>;
  runAutoMigration?: () => Promise<void>;
}

export interface EnsureLoadedOptions {
  now?: number;
  ttlMs?: number;
  forceRefresh?: boolean;
}

export interface QuestionBankCacheState {
  initialized: boolean;
  size: number;
  lastTursoSyncAt: number;
  tursoWatermark: string | null;
  writeEpoch: number;
  inFlightInit: boolean;
  inFlightRefresh: boolean;
}

const questionsCache = new Map<string, BankQuestion>();
const localWriteEpochs = new Map<string, number>();

let initialized = false;
let initPromise: Promise<void> | null = null;
let refreshPromise: Promise<void> | null = null;
let lastTursoSyncAt = 0;
let forceNextRefresh = false;
let invalidationSeq = 0;
let tursoWatermark: string | null = null;
let writeEpoch = 0;

function isNewerIsoTimestamp(candidate: string, current: string | null): boolean {
  const candidateMs = Date.parse(candidate);
  if (Number.isNaN(candidateMs)) return false;
  if (!current) return true;
  const currentMs = Date.parse(current);
  if (Number.isNaN(currentMs)) return true;
  if (candidateMs !== currentMs) return candidateMs > currentMs;
  return candidate > current;
}

function resolveSnapshotEpoch(
  id: string,
  snapshotEpochs?: Map<string, number> | number
): number {
  if (typeof snapshotEpochs === "number") return snapshotEpochs;
  if (snapshotEpochs instanceof Map) return snapshotEpochs.get(id) ?? 0;
  return 0;
}

export function getQuestionsCacheMap(): Map<string, BankQuestion> {
  return questionsCache;
}

export function getAllCachedQuestions(): BankQuestion[] {
  return Array.from(questionsCache.values());
}

export function getCachedQuestion(id: string): BankQuestion | undefined {
  return questionsCache.get(id);
}

export function getLocalWriteEpoch(id: string): number {
  return localWriteEpochs.get(id) ?? 0;
}

export function getQuestionBankCacheState(): QuestionBankCacheState {
  return {
    initialized,
    size: questionsCache.size,
    lastTursoSyncAt,
    tursoWatermark,
    writeEpoch,
    inFlightInit: initPromise !== null,
    inFlightRefresh: refreshPromise !== null,
  };
}

export function recordLocalMutation(id: string, updatedQuestion?: BankQuestion): number {
  const epoch = ++writeEpoch;
  localWriteEpochs.set(id, epoch);
  if (updatedQuestion !== undefined) {
    questionsCache.set(id, updatedQuestion);
  }
  return epoch;
}

export function recordLocalDelete(id: string): number {
  const epoch = ++writeEpoch;
  localWriteEpochs.set(id, epoch);
  questionsCache.delete(id);
  return epoch;
}

export function applyTursoOverrides(
  rows: TursoOverrideRow[],
  snapshotEpochs?: Map<string, number> | number
): void {
  if (!Array.isArray(rows) || rows.length === 0) {
    return;
  }

  for (const row of rows) {
    if (!row || !row.id) continue;

    if (typeof row.updatedAt === "string" && row.updatedAt.trim().length > 0) {
      const candidateTs = row.updatedAt.trim();
      if (isNewerIsoTimestamp(candidateTs, tursoWatermark)) {
        tursoWatermark = candidateTs;
      }
    }

    const currentLocalEpoch = localWriteEpochs.get(row.id) ?? 0;
    const snapEpoch = resolveSnapshotEpoch(row.id, snapshotEpochs);
    if (currentLocalEpoch > snapEpoch) {
      continue;
    }

    if (row.isDeleted) {
      questionsCache.delete(row.id);
    } else if (row.data) {
      questionsCache.set(row.id, row.data);
    }
  }
}

export function invalidateQuestionBankCache(fullReset = false): void {
  invalidationSeq++;
  lastTursoSyncAt = 0;
  forceNextRefresh = true;
  if (fullReset) {
    questionsCache.clear();
    localWriteEpochs.clear();
    initialized = false;
    initPromise = null;
    refreshPromise = null;
    forceNextRefresh = false;
    tursoWatermark = null;
    writeEpoch = 0;
  }
}

export async function ensureQuestionBankLoaded(
  loaders: QuestionBankLoaders,
  options: EnsureLoadedOptions = {}
): Promise<void> {
  const now = options.now ?? Date.now();
  const ttlMs = options.ttlMs ?? QUESTION_BANK_CACHE_TTL_MS;
  const forceRefresh = Boolean(options.forceRefresh);

  if (!initialized) {
    if (!initPromise) {
      initPromise = (async () => {
        const initEpoch = writeEpoch;
        const startInvalidationSeq = invalidationSeq;

        if (loaders.loadInitialSeed) {
          const seedList = await loaders.loadInitialSeed();
          for (const q of seedList) {
            if (!q || !q.id) continue;
            const localEpoch = localWriteEpochs.get(q.id) ?? 0;
            if (localEpoch > initEpoch) continue;
            questionsCache.set(q.id, q);
          }
        }

        if (loaders.fetchAllOverrides) {
          const overrideStartEpoch = writeEpoch;
          const overrides = await loaders.fetchAllOverrides();
          applyTursoOverrides(overrides, overrideStartEpoch);
        }

        if (loaders.runAutoMigration) {
          await loaders.runAutoMigration();
        }

        initialized = true;
        if (invalidationSeq === startInvalidationSeq) {
          lastTursoSyncAt = now;
          forceNextRefresh = false;
        } else {
          lastTursoSyncAt = 0;
          forceNextRefresh = true;
        }
      })().finally(() => {
        initPromise = null;
      });
    }

    await initPromise;
    if (!forceRefresh) {
      return;
    }
  }

  const shouldRefresh =
    forceRefresh || forceNextRefresh || now - lastTursoSyncAt >= ttlMs;

  if (!shouldRefresh) {
    return;
  }

  if (refreshPromise) {
    await refreshPromise;
    return;
  }

  refreshPromise = (async () => {
    const fetchStartEpoch = writeEpoch;
    const startInvalidationSeq = invalidationSeq;

    if (tursoWatermark !== null && loaders.fetchOverridesSince) {
      const rows = await loaders.fetchOverridesSince(tursoWatermark);
      applyTursoOverrides(rows, fetchStartEpoch);
    } else if (loaders.fetchAllOverrides) {
      const rows = await loaders.fetchAllOverrides();
      applyTursoOverrides(rows, fetchStartEpoch);
    }

    if (invalidationSeq === startInvalidationSeq) {
      lastTursoSyncAt = now;
      forceNextRefresh = false;
    } else {
      lastTursoSyncAt = 0;
      forceNextRefresh = true;
    }
  })().finally(() => {
    refreshPromise = null;
  });

  await refreshPromise;
}
