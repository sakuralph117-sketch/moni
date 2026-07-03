import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { TagDef, loadTags, addTag, deleteTag } from '../utils/tagStorage';

interface TagContextValue {
  tags: TagDef[];
  addNewTag: (label: string) => Promise<void>;
  removeTag: (key: string) => Promise<void>;
  reload: () => Promise<void>;
}

const TagContext = createContext<TagContextValue>({
  tags: [],
  addNewTag: async () => {},
  removeTag: async () => {},
  reload: async () => {},
});

export function TagProvider({ children }: { children: ReactNode }) {
  const [tags, setTags] = useState<TagDef[]>([]);

  const reload = async () => {
    const loaded = await loadTags();
    setTags(loaded);
  };

  useEffect(() => { reload(); }, []);

  const addNewTag = async (label: string) => {
    const updated = await addTag(label);
    setTags(updated);
  };

  const removeTag = async (key: string) => {
    const updated = await deleteTag(key);
    setTags(updated);
  };

  return (
    <TagContext.Provider value={{ tags, addNewTag, removeTag, reload }}>
      {children}
    </TagContext.Provider>
  );
}

export function useTags() {
  return useContext(TagContext);
}
