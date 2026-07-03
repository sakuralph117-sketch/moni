import AsyncStorage from '@react-native-async-storage/async-storage';

const SAVE_KEY = 'beads_art_save_v1';

export async function loadAllSaves(): Promise<Record<string, number[][]>> {
  try {
    const raw = await AsyncStorage.getItem(SAVE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, number[][]>;
  } catch {
    return {};
  }
}

export async function saveProgress(patternId: string, grid: number[][]): Promise<void> {
  try {
    const all = await loadAllSaves();
    all[patternId] = grid;
    await AsyncStorage.setItem(SAVE_KEY, JSON.stringify(all));
  } catch {
    // ignore
  }
}

export async function loadProgress(patternId: string): Promise<number[][] | null> {
  const all = await loadAllSaves();
  return all[patternId] ?? null;
}

export async function resetProgress(patternId: string): Promise<void> {
  const all = await loadAllSaves();
  delete all[patternId];
  await AsyncStorage.setItem(SAVE_KEY, JSON.stringify(all));
}
