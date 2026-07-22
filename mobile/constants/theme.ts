import { useThemeStore } from '../store/themeStore';

export const DarkColors = {
  bg: '#0B0F17',
  card: '#151D2A',
  cardSub: '#0F172A',
  border: '#1E293B',
  borderSub: '#334155',
  primary: '#3B82F6',
  primaryMuted: 'rgba(59, 130, 246, 0.15)',
  accent: '#8B5CF6',
  danger: '#EF4444',
  dangerMuted: 'rgba(239, 68, 68, 0.15)',
  success: '#10B981',
  text: '#F8FAFC',
  textSub: '#E2E8F0',
  textMuted: '#94A3B8',
  textSubtle: '#64748B',
  statusBarStyle: 'light' as const,
};

export const LightColors = {
  bg: '#F1F5F9',
  card: '#FFFFFF',
  cardSub: '#F8FAFC',
  border: '#E2E8F0',
  borderSub: '#CBD5E1',
  primary: '#2563EB',
  primaryMuted: 'rgba(37, 99, 235, 0.12)',
  accent: '#7C3AED',
  danger: '#EF4444',
  dangerMuted: 'rgba(239, 68, 68, 0.12)',
  success: '#10B981',
  text: '#0F172A',
  textSub: '#1E293B',
  textMuted: '#475569',
  textSubtle: '#94A3B8',
  statusBarStyle: 'dark' as const,
};

export const Colors = DarkColors;

export const useThemeColors = () => {
  const mode = useThemeStore((state) => state.mode);
  return mode === 'light' ? LightColors : DarkColors;
};
