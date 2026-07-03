import AsyncStorage from '@react-native-async-storage/async-storage';

const TAGS_KEY = 'moni_tags';

export interface TagDef {
  key: string;   // 一意なキー
  label: string; // 表示名
}

const DEFAULT_TAGS: TagDef[] = [
  { key: 'credit',    label: 'クレジット' },
  { key: 'cash',      label: '現金' },
  { key: 'emoney',    label: '電子マネー' },
  { key: 'expense',   label: '必要経費' },
];

export async function loadTags(): Promise<TagDef[]> {
  try {
    const raw = await AsyncStorage.getItem(TAGS_KEY);
    if (!raw) {
      await AsyncStorage.setItem(TAGS_KEY, JSON.stringify(DEFAULT_TAGS));
      return DEFAULT_TAGS;
    }
    return JSON.parse(raw) as TagDef[];
  } catch {
    return DEFAULT_TAGS;
  }
}

export async function saveTags(tags: TagDef[]): Promise<void> {
  await AsyncStorage.setItem(TAGS_KEY, JSON.stringify(tags));
}

export async function addTag(label: string): Promise<TagDef[]> {
  const tags = await loadTags();
  const key = `tag_${Date.now()}`;
  const updated = [...tags, { key, label }];
  await saveTags(updated);
  return updated;
}

export async function deleteTag(key: string): Promise<TagDef[]> {
  const tags = await loadTags();
  const updated = tags.filter((t) => t.key !== key);
  await saveTags(updated);
  return updated;
}

export function generateTagKey(): string {
  return `tag_${Date.now()}`;
}
