import { LevelBestRecord, LevelId, ProgressData, TOTAL_LEVELS, TouchControlsMode } from './types';

const STORAGE_KEY = 'cogsworth_workshop_progress_v2';

const DEFAULT_PROGRESS: ProgressData = {
  highestUnlockedLevel: 1,
  completedLevels: [],
  records: {},
  muted: false,
  touchControlsMode: 'auto',
};

export function loadProgress(): ProgressData {
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ??
      window.localStorage.getItem('cogsworth_workshop_progress_v1');
    if (!raw) return { ...DEFAULT_PROGRESS, records: {}, completedLevels: [] };
    const parsed = JSON.parse(raw) as Partial<ProgressData>;
    const highest =
      typeof parsed.highestUnlockedLevel === 'number' &&
      parsed.highestUnlockedLevel >= 1 &&
      parsed.highestUnlockedLevel <= TOTAL_LEVELS
        ? Math.floor(parsed.highestUnlockedLevel)
        : 1;
    const completed = Array.isArray(parsed.completedLevels)
      ? parsed.completedLevels.filter(
          (v): v is number => typeof v === 'number' && v >= 1 && v <= TOTAL_LEVELS,
        )
      : [];
    const mode: TouchControlsMode =
      parsed.touchControlsMode === 'show' || parsed.touchControlsMode === 'hide'
        ? parsed.touchControlsMode
        : 'auto';

    return {
      highestUnlockedLevel: highest,
      completedLevels: completed,
      records: parsed.records && typeof parsed.records === 'object' ? parsed.records : {},
      muted: Boolean(parsed.muted),
      touchControlsMode: mode,
    };
  } catch {
    return { ...DEFAULT_PROGRESS, records: {}, completedLevels: [] };
  }
}

export function saveProgress(progress: ProgressData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function recordLevelCompletion(
  current: ProgressData,
  levelId: LevelId,
  score: number,
  timeSeconds: number,
  gearsCollected: number,
  totalGears: number,
): ProgressData {
  const nextUnlock = Math.min(TOTAL_LEVELS, Math.max(current.highestUnlockedLevel, levelId + 1));

  const completedLevels = current.completedLevels.includes(levelId)
    ? [...current.completedLevels]
    : [...current.completedLevels, levelId];

  const prev = current.records[levelId];
  const updatedRecord: LevelBestRecord = {
    bestScore: prev ? Math.max(prev.bestScore, score) : score,
    bestTime: prev ? Math.min(prev.bestTime, timeSeconds) : timeSeconds,
    bestGears: prev ? Math.max(prev.bestGears, gearsCollected) : gearsCollected,
    totalGears,
  };

  const next: ProgressData = {
    ...current,
    highestUnlockedLevel: nextUnlock,
    completedLevels,
    records: {
      ...current.records,
      [levelId]: updatedRecord,
    },
  };
  saveProgress(next);
  return next;
}
