export interface ModuleMasteryRecord {
  challengesSolved: string[];
  playgroundPassed: boolean;
}

export type MasteryState = Record<string, ModuleMasteryRecord>;

export const MASTERY_STORAGE_KEY = 'dsa_engineering_manual_mastery_v1';

export function createEmptyMastery(): MasteryState {
  const state: MasteryState = {};
  for (let i = 1; i <= 8; i++) {
    const id = String(i).padStart(2, '0');
    state[id] = { challengesSolved: [], playgroundPassed: false };
  }
  return state;
}

export function loadMasteryState(): MasteryState {
  if (typeof window === 'undefined') return createEmptyMastery();
  try {
    const raw = window.localStorage.getItem(MASTERY_STORAGE_KEY);
    if (!raw) return createEmptyMastery();
    const parsed = JSON.parse(raw) as MasteryState;
    const base = createEmptyMastery();
    for (const key of Object.keys(base)) {
      if (parsed[key]) {
        base[key] = {
          challengesSolved: Array.isArray(parsed[key].challengesSolved)
            ? parsed[key].challengesSolved
            : [],
          playgroundPassed: Boolean(parsed[key].playgroundPassed),
        };
      }
    }
    return base;
  } catch {
    return createEmptyMastery();
  }
}

const SERVER_EMPTY_MASTERY: MasteryState = createEmptyMastery();
let cachedRawMastery: string | null | undefined;
let cachedParsedMastery: MasteryState = SERVER_EMPTY_MASTERY;

export const MASTERY_CHANGE_EVENT = 'dsa_mastery_change_event';

export function getMasteryServerSnapshot(): MasteryState {
  return SERVER_EMPTY_MASTERY;
}

export function getMasteryClientSnapshot(): MasteryState {
  if (typeof window === 'undefined') return SERVER_EMPTY_MASTERY;
  try {
    const raw = window.localStorage.getItem(MASTERY_STORAGE_KEY);
    if (raw === cachedRawMastery) {
      return cachedParsedMastery;
    }
    cachedRawMastery = raw;
    cachedParsedMastery = loadMasteryState();
    return cachedParsedMastery;
  } catch {
    return SERVER_EMPTY_MASTERY;
  }
}

export function subscribeMastery(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => listener();
  window.addEventListener('storage', handler);
  window.addEventListener(MASTERY_CHANGE_EVENT, handler);
  return () => {
    window.removeEventListener('storage', handler);
    window.removeEventListener(MASTERY_CHANGE_EVENT, handler);
  };
}

export function saveMasteryState(state: MasteryState): void {
  if (typeof window === 'undefined') return;
  try {
    const serialized = JSON.stringify(state);
    window.localStorage.setItem(MASTERY_STORAGE_KEY, serialized);
    cachedRawMastery = serialized;
    cachedParsedMastery = state;
    window.dispatchEvent(new Event(MASTERY_CHANGE_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

export function getModuleCompletionPercent(
  record: ModuleMasteryRecord | undefined,
  totalChallenges: number
): number {
  if (!record) return 0;
  const totalTasks = totalChallenges + 1; // challenges + playground
  const done =
    Math.min(record.challengesSolved.length, totalChallenges) +
    (record.playgroundPassed ? 1 : 0);
  return Math.round((done / totalTasks) * 100);
}
