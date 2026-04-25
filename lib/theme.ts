import { ThemeColors, ThemeMode } from './types';

export const lightTheme: ThemeColors = {
  background: '#FDF6F0',
  surface: '#FFFFFF',
  surfaceElevated: '#FFF8F5',
  primary: '#E8A0BF',
  primaryDark: '#D4789C',
  primaryLight: '#F5D0E4',
  secondary: '#B8D4E3',
  accent: '#C9B8E8',
  textPrimary: '#2D2D3A',
  textSecondary: '#8E8E9A',
  textTertiary: '#B8B8C4',
  border: '#F0E8E4',
  error: '#E87070',
  success: '#70C8A0',
  shadowColor: '#E8C0D0',
  cardGradientStart: '#FFF5F8',
  cardGradientEnd: '#F5F0FF',
  headerGradientStart: '#FDE8F0',
  headerGradientEnd: '#EDE4F8',
};

export const darkTheme: ThemeColors = {
  background: '#1A1A2E',
  surface: '#252540',
  surfaceElevated: '#2E2E50',
  primary: '#E8A0BF',
  primaryDark: '#F0B8D0',
  primaryLight: '#4A3050',
  secondary: '#7EB8D4',
  accent: '#B8A0E8',
  textPrimary: '#F0F0F5',
  textSecondary: '#A0A0B8',
  textTertiary: '#707088',
  border: '#3A3A58',
  error: '#F08080',
  success: '#80D8B0',
  shadowColor: '#000000',
  cardGradientStart: '#2A2545',
  cardGradientEnd: '#252540',
  headerGradientStart: '#252545',
  headerGradientEnd: '#2A2540',
};

export function getTheme(mode: ThemeMode): ThemeColors {
  return mode === 'light' ? lightTheme : darkTheme;
}
