"use client";

import { MistakeItem } from "@/types/mistake";

const STORAGE_KEY = "hsa_student_mistakes_v1";

export function getLocalMistakes(): MistakeItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (err) {
    console.error("Failed to load mistakes from localStorage:", err);
    return [];
  }
}

export function saveLocalMistakes(items: MistakeItem[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new Event("hsa_mistakes_updated"));
  } catch (err) {
    console.error("Failed to save mistakes to localStorage:", err);
  }
}

export function recordExamMistakes(newMistakes: Omit<MistakeItem, "failedCount" | "isMastered" | "createdAt">[]) {
  if (typeof window === "undefined" || newMistakes.length === 0) return;

  const current = getLocalMistakes();
  const map = new Map<string, MistakeItem>();
  
  current.forEach(item => map.set(item.questionId, item));

  newMistakes.forEach(item => {
    const existing = map.get(item.questionId);
    if (existing) {
      map.set(item.questionId, {
        ...existing,
        ...item,
        failedCount: existing.failedCount + 1,
        isMastered: false, // Reset mastered status if failed again
        lastReviewedAt: new Date().toISOString(),
      });
    } else {
      map.set(item.questionId, {
        ...item,
        failedCount: 1,
        isMastered: false,
        createdAt: new Date().toISOString(),
      });
    }
  });

  saveLocalMistakes(Array.from(map.values()));
}

export function toggleMistakeMastered(questionId: string) {
  const current = getLocalMistakes();
  const updated = current.map(item => {
    if (item.questionId === questionId) {
      return { ...item, isMastered: !item.isMastered, lastReviewedAt: new Date().toISOString() };
    }
    return item;
  });
  saveLocalMistakes(updated);
}

export function deleteMistakeItem(questionId: string) {
  const current = getLocalMistakes();
  const updated = current.filter(item => item.questionId !== questionId);
  saveLocalMistakes(updated);
}

export function clearAllMasteredMistakes() {
  const current = getLocalMistakes();
  const updated = current.filter(item => !item.isMastered);
  saveLocalMistakes(updated);
}

export function addMistakeItem(item: Omit<MistakeItem, "failedCount" | "isMastered" | "createdAt">) {
  recordExamMistakes([item]);
}
