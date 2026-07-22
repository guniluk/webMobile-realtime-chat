import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type ThemeMode = 'dark' | 'light';

interface ThemeState {
  mode: ThemeMode;
  toggleTheme: () => void;
  setMode: (mode: ThemeMode) => void;
}

const THEME_STORAGE_KEY = 'app_theme_mode';

export const useThemeStore = create<ThemeState>((set, get) => ({
  mode: 'dark',
  toggleTheme: async () => {
    const newMode: ThemeMode = get().mode === 'dark' ? 'light' : 'dark';
    set({ mode: newMode });
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, newMode);
    } catch {}
  },
  setMode: (mode: ThemeMode) => {
    set({ mode });
  },
}));

// Load persisted theme on startup
AsyncStorage.getItem(THEME_STORAGE_KEY).then((savedMode) => {
  if (savedMode === 'dark' || savedMode === 'light') {
    useThemeStore.getState().setMode(savedMode);
  }
});

export default useThemeStore;
