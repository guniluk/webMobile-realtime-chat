import { StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '../store/themeStore';
import { useThemeColors } from '../constants/theme';
import { triggerHaptic } from '../lib/utils';

interface ThemeToggleButtonProps {
  size?: number;
  style?: any;
}

export default function ThemeToggleButton({ size = 18, style }: ThemeToggleButtonProps) {
  const { mode, toggleTheme } = useThemeStore();
  const colors = useThemeColors();

  const handlePress = () => {
    triggerHaptic('light');
    toggleTheme();
  };

  const isDark = mode === 'dark';

  return (
    <TouchableOpacity
      style={[
        styles.button,
        {
          backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
          borderColor: colors.border,
        },
        style,
      ]}
      onPress={handlePress}
      activeOpacity={0.7}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
    >
      <Ionicons
        name={isDark ? 'sunny' : 'moon'}
        size={size}
        color={isDark ? '#F59E0B' : '#6366F1'}
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
});
