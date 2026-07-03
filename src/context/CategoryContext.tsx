import React, {
  createContext, useContext, useState, useCallback, useEffect, ReactNode,
} from 'react';
import { Category } from '../types';
import { DEFAULT_CATEGORIES } from '../constants/categories';
import {
  loadCategories, addCategory as addCat, updateCategory as updCat,
  deleteCategory as delCat, generateCategoryKey,
} from '../utils/categoryStorage';

type CategoryContextValue = {
  categories: Category[];
  ready: boolean;
  reload: () => Promise<void>;
  addCategory: (data: Omit<Category, 'key'>) => Promise<Category>;
  updateCategory: (cat: Category) => Promise<void>;
  removeCategory: (key: string) => Promise<void>;
  getCategory: (key: string) => Category;
};

const fallbackOther = DEFAULT_CATEGORIES.find((c) => c.key === 'other')!;

const CategoryContext = createContext<CategoryContextValue>({
  categories: DEFAULT_CATEGORIES,
  ready: false,
  reload: async () => {},
  addCategory: async () => fallbackOther,
  updateCategory: async () => {},
  removeCategory: async () => {},
  getCategory: () => fallbackOther,
});

export function CategoryProvider({ children }: { children: ReactNode }) {
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [ready, setReady] = useState(false);

  const reload = useCallback(async () => {
    const list = await loadCategories();
    setCategories(list);
    setReady(true);
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const addCategory = useCallback(async (data: Omit<Category, 'key'>) => {
    const cat: Category = { ...data, key: generateCategoryKey() };
    const next = await addCat(cat);
    setCategories(next);
    return cat;
  }, []);

  const updateCategory = useCallback(async (cat: Category) => {
    const next = await updCat(cat);
    setCategories(next);
  }, []);

  const removeCategory = useCallback(async (key: string) => {
    const next = await delCat(key);
    setCategories(next);
  }, []);

  const getCategory = useCallback(
    (key: string) => categories.find((c) => c.key === key)
      ?? categories.find((c) => c.key === 'other')
      ?? fallbackOther,
    [categories]
  );

  return (
    <CategoryContext.Provider
      value={{ categories, ready, reload, addCategory, updateCategory, removeCategory, getCategory }}
    >
      {children}
    </CategoryContext.Provider>
  );
}

export function useCategories() {
  return useContext(CategoryContext);
}
