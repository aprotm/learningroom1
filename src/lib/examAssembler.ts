import type { BankQuestion } from "@/types/questionBank";
import type { Context, Exam, Section } from "@/types/exam";

/**
 * Unbiased Fisher-Yates shuffle.
 */
export function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export interface StratifiedPickOptions {
  /** Question IDs already placed in the current exam (hard excluded). */
  usedIds?: Set<string>;
  /** Question IDs the student has already attempted (soft deprioritized). */
  seenIds?: Set<string>;
  /** Maximum questions allowed from the same topic before relaxing. */
  maxPerTopic?: number;
}

/**
 * Picks up to `count` unique questions while:
 * 1. Hard-excluding `usedIds`.
 * 2. Prioritizing unseen questions over `seenIds`.
 * 3. Capping questions per `topic` at `maxPerTopic` (relaxes only if pool cannot meet `count`).
 */
export function pickStratifiedQuestions<T extends Pick<BankQuestion, "id" | "topic">>(
  pool: T[],
  count: number,
  options: StratifiedPickOptions = {}
): T[] {
  if (count <= 0 || pool.length === 0) return [];

  const usedIds = options.usedIds ?? new Set<string>();
  const seenIds = options.seenIds ?? new Set<string>();
  const maxPerTopic = options.maxPerTopic ?? Math.max(4, Math.ceil(count / 8));

  const available = pool.filter((q) => q.id && !usedIds.has(q.id));
  const unseen = shuffleArray(available.filter((q) => !seenIds.has(q.id)));
  const seen = shuffleArray(available.filter((q) => seenIds.has(q.id)));
  const ordered = [...unseen, ...seen];

  const picked: T[] = [];
  const topicCounts = new Map<string, number>();
  const deferred: T[] = [];

  for (const item of ordered) {
    if (picked.length >= count) break;
    const topicKey = (item.topic || "__uncategorized__").trim().toLowerCase();
    const current = topicCounts.get(topicKey) ?? 0;

    if (current < maxPerTopic) {
      picked.push(item);
      topicCounts.set(topicKey, current + 1);
      usedIds.add(item.id);
    } else {
      deferred.push(item);
    }
  }

  // Graceful relaxation: fill remaining slots from deferred items if topic caps prevented reaching `count`.
  if (picked.length < count) {
    for (const item of deferred) {
      if (picked.length >= count) break;
      if (usedIds.has(item.id)) continue;
      picked.push(item);
      usedIds.add(item.id);
    }
  }

  return picked;
}

export interface PartitionedPool {
  validGroups: BankQuestion[][];
  singles: BankQuestion[];
}

/**
 * Splits a section pool into exact-size clusters (`validGroups`) and standalone questions (`singles`).
 * When a malformed cluster is dissolved into singles, any `sharedPassage` / `groupInstruction`
 * is prepended directly to each question's `text` so reading context is never lost.
 */
export function partitionClustersAndSingles(
  pool: BankQuestion[],
  validGroupSizes: number[]
): PartitionedPool {
  const validSizeSet = new Set(validGroupSizes);
  const groupBuckets = new Map<string, BankQuestion[]>();
  const singles: BankQuestion[] = [];

  for (const q of pool) {
    if (q.groupId) {
      const list = groupBuckets.get(q.groupId) || [];
      list.push(q);
      groupBuckets.set(q.groupId, list);
    } else {
      singles.push(q);
    }
  }

  const validGroups: BankQuestion[][] = [];

  for (const [, list] of groupBuckets.entries()) {
    if (validSizeSet.has(list.length)) {
      validGroups.push(list);
      continue;
    }

    // Dissolve malformed cluster safely while preserving shared passage text
    for (const item of list) {
      const cleaned: BankQuestion = { ...item };
      const passage = (item.sharedPassage || "").trim();
      const instruction = (item.groupInstruction || "").trim();
      const baseText = (item.text || "").trim();

      if (passage && !baseText.includes(passage)) {
        const header =
          instruction && instruction !== passage && !passage.startsWith(instruction)
            ? `**${instruction}**\n\n${passage}`
            : passage;
        cleaned.text = `${header}\n\n${baseText}`;
      }

      delete (cleaned as Partial<BankQuestion>).groupId;
      delete (cleaned as Partial<BankQuestion>).isGroup;
      delete (cleaned as Partial<BankQuestion>).contextId;
      delete (cleaned as Partial<BankQuestion>).sharedPassage;
      delete (cleaned as Partial<BankQuestion>).groupInstruction;
      singles.push(cleaned);
    }
  }

  return { validGroups, singles };
}

/**
 * Returns an image URL intended strictly for the shared passage context,
 * avoiding duplicating the first sub-question's own `imageUrl`.
 */
export function resolveContextImageUrl(firstQuestion: BankQuestion): string | undefined {
  const explicit = (firstQuestion as { contextImageUrl?: string }).contextImageUrl;
  if (explicit && explicit.trim()) return explicit.trim();
  return undefined;
}

/**
 * Deterministically assigns sequential `questionNumber` (1..N) across all sections
 * after assembly finishes (prevents parallel counter races).
 */
export function renumberExamSections(sections: Section[]): Section[] {
  let num = 1;
  return sections.map((section) => ({
    ...section,
    questions: (section.questions || []).map((q) => ({
      ...q,
      questionNumber: num++,
    })),
  }));
}

/**
 * Normalizes an Exam payload before serving:
 * 1. Ensures strictly sequential `questionNumber` (1..N) across all sections (zero duplicates/gaps).
 * 2. Synthesizes missing `Context` entries from question-level `sharedPassage` when `contextId` is
 *    missing or dangling, so reading clusters never lose their passage.
 */
export function normalizeExamIntegrity(exam: Exam): Exam {
  if (!exam || !Array.isArray(exam.sections)) return exam;

  let num = 1;
  const normalizedSections: Section[] = exam.sections.map((section, secIdx) => {
    const contexts: Context[] = Array.isArray(section.contexts) ? [...section.contexts] : [];
    const contextIds = new Set(contexts.map((c) => c.id));
    const passageToId = new Map<string, string>();
    for (const c of contexts) {
      if (c.text && c.text.trim()) {
        passageToId.set(c.text.trim(), c.id);
      }
    }

    let synthSeq = 0;
    const questions = (section.questions || []).map((q) => {
      const nextQ = { ...q, questionNumber: num++ };
      const rawSharedPassage = (
        (q as unknown as { sharedPassage?: string; shared_passage?: string }).sharedPassage ||
        (q as unknown as { shared_passage?: string }).shared_passage ||
        ""
      ).trim();

      if (rawSharedPassage && (!nextQ.contextId || !contextIds.has(nextQ.contextId))) {
        let targetId = passageToId.get(rawSharedPassage);
        if (!targetId) {
          synthSeq += 1;
          targetId = `ctx_norm_s${secIdx + 1}_${synthSeq}`;
          contexts.push({ id: targetId, text: rawSharedPassage });
          contextIds.add(targetId);
          passageToId.set(rawSharedPassage, targetId);
        }
        nextQ.contextId = targetId;
      }

      return nextQ;
    });

    return {
      ...section,
      contexts,
      questions,
    };
  });

  return {
    ...exam,
    sections: normalizedSections,
    totalQuestions: num - 1,
  };
}

export function matchScienceSubject(qSub: string | undefined, targetKey: string): boolean {
  const s = (qSub || "").toLowerCase();
  const t = targetKey.toLowerCase();
  if (t.includes("vat") || t.includes("lý") || t.includes("lí")) {
    return s.includes("vật lí") || s.includes("vật lý");
  }
  if (t.includes("hoa") || t.includes("hóa")) return s.includes("hóa");
  if (t.includes("sinh")) return s.includes("sinh");
  if (t.includes("su") || t.includes("sử")) return s.includes("sử") || s.includes("lịch");
  if (t.includes("dia") || t.includes("địa")) return s.includes("địa");
  return false;
}

export function isNaturalScienceSubject(targetKey: string): boolean {
  const t = targetKey.toLowerCase();
  return (
    t.includes("vat") ||
    t.includes("lý") ||
    t.includes("lí") ||
    t.includes("hoa") ||
    t.includes("hóa") ||
    t.includes("sinh")
  );
}

export interface ScienceSelectionResult {
  groups: BankQuestion[][];
  singles: BankQuestion[];
}

/**
 * Selects questions for a single Science subject quota:
 * 1. Preserves valid 3-question clusters when available.
 * 2. Guarantees at least 1 fill-in-the-blank / short-answer question for Natural Sciences.
 * 3. Fills remaining slots with topic-balanced single questions.
 */
export function selectQuestionsForScienceSubject(
  pool: BankQuestion[],
  subjectKey: string,
  quota: number,
  options: { usedIds: Set<string>; seenIds?: Set<string> }
): ScienceSelectionResult {
  const subPool = pool.filter(
    (q) => !options.usedIds.has(q.id) && matchScienceSubject(q.subject, subjectKey)
  );
  const { validGroups, singles } = partitionClustersAndSingles(subPool, [3]);

  const pickedGroups: BankQuestion[][] = [];
  const pickedSingles: BankQuestion[] = [];
  let count = 0;

  // Pick at most 1 valid 3-question cluster if quota allows
  const shuffledGroups = shuffleArray(validGroups);
  for (const grp of shuffledGroups) {
    if (pickedGroups.length >= 1) break;
    if (count + grp.length <= quota) {
      pickedGroups.push(grp);
      grp.forEach((q) => options.usedIds.add(q.id));
      count += grp.length;
    }
  }

  // Ensure at least 1 fill-in-the-blank question for Natural Science subjects
  if (isNaturalScienceSubject(subjectKey) && count < quota) {
    const fibPool = singles.filter(
      (q) => q.type === "fill-in-the-blank" || (q as { type: string }).type === "short_answer"
    );
    const fibPicked = pickStratifiedQuestions(fibPool, 1, {
      usedIds: options.usedIds,
      seenIds: options.seenIds,
      maxPerTopic: 1,
    });
    if (fibPicked.length > 0) {
      pickedSingles.push(...fibPicked);
      count += fibPicked.length;
    }
  }

  // Fill remainder with topic-balanced singles
  const remaining = quota - count;
  if (remaining > 0) {
    const rest = pickStratifiedQuestions(singles, remaining, {
      usedIds: options.usedIds,
      seenIds: options.seenIds,
      maxPerTopic: 4,
    });
    pickedSingles.push(...rest);
  }

  return { groups: pickedGroups, singles: pickedSingles };
}
