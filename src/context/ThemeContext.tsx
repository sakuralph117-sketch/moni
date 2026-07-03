import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const THEME_KEY = 'moni_theme_color';

export interface ThemePreset {
  key: string;
  label: string;
  primary: string;
  bgLight: string; // 薄い背景色（チップ等）
}

export const THEME_PRESETS: ThemePreset[] = [
  { key: 'pink',     label: 'ピンク',       primary: '#FF6CAB', bgLight: '#FFE0F0' },
  { key: 'coral',    label: 'コーラル',     primary: '#FF6B6B', bgLight: '#FFE8E8' },
  { key: 'lavender', label: 'ラベンダー',   primary: '#BB8FCE', bgLight: '#F3E8FF' },
  { key: 'sky',      label: 'スカイブルー', primary: '#5B8DEF', bgLight: '#E0ECFF' },
  { key: 'mint',     label: 'ミント',       primary: '#4ECDC4', bgLight: '#E0F7F6' },
  { key: 'sunset',   label: 'サンセット',   primary: '#F0A500', bgLight: '#FFF3D0' },
];

interface ThemeContextValue {
  theme: ThemePreset;
  setThemeKey: (key: string) => Promise<void>;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: THEME_PRESETS[0],
  setThemeKey: async () => {},
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemePreset>(THEME_PRESETS[0]);

  useEffect(() => {
    AsyncStorage.getItem(THEME_KEY).then((key) => {
      if (key) {
        const found = THEME_PRESETS.find((p) => p.key === key);
        if (found) setTheme(found);
      }
    });
  }, []);

  const setThemeKey = async (key: string) => {
    const found = THEME_PRESETS.find((p) => p.key === key);
    if (found) {
      setTheme(found);
      await AsyncStorage.setItem(THEME_KEY, key);
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, setThemeKey }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
