import { useEffect, useState } from 'react';

interface AutoSaveState {
  examId: string;
  currentSectionIndex: number;
  answers: Record<string, string>;
  flagged: Record<string, boolean>;
  timeRemainingSeconds: number;
  timestamp: number;
}

const getStorageKey = (examId: string) => `hsa_exam_state_${examId}`;

export function useAutoSave(examId: string) {
  const [savedState, setSavedState] = useState<AutoSaveState | null>(null);
  const [isRestored, setIsRestored] = useState(false);

  // Initial load
  useEffect(() => {
    try {
      const stored = localStorage.getItem(getStorageKey(examId));
      if (stored) {
        const parsed: AutoSaveState = JSON.parse(stored);
        // Only load if it's less than 24 hours old (optional check)
        if (Date.now() - parsed.timestamp < 24 * 60 * 60 * 1000) {
          setSavedState(parsed);
        } else {
          localStorage.removeItem(getStorageKey(examId));
        }
      }
    } catch (e) {
      console.error("Failed to parse auto-save state", e);
    } finally {
      setIsRestored(true);
    }
  }, [examId]);

  const saveState = (
    currentSectionIndex: number,
    answers: Record<string, string>,
    flagged: Record<string, boolean>,
    timeRemainingSeconds: number
  ) => {
    const state: AutoSaveState = {
      examId,
      currentSectionIndex,
      answers,
      flagged,
      timeRemainingSeconds,
      timestamp: Date.now(),
    };
    try {
      localStorage.setItem(getStorageKey(examId), JSON.stringify(state));
    } catch (e) {
      console.error("Failed to auto-save exam state", e);
    }
  };

  const clearSavedState = () => {
    try {
      localStorage.removeItem(getStorageKey(examId));
    } catch (e) {
      // ignore
    }
  };

  return { savedState, isRestored, saveState, clearSavedState };
}
