export interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
}

export type CategoryType = string;

export interface Product {
  id: string;
  name: string;
  brand: string;
  price: number;
  originalPrice?: number;
  description: string;
  images: string[];
  category: CategoryType;
  tags: string[];
  isTrending?: boolean;
  rating?: number;
  reviews?: number;
}

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceElevated: string;
  primary: string;
  primaryDark: string;
  primaryLight: string;
  secondary: string;
  accent: string;
  textPrimary: string;
  textSecondary: string;
  textTertiary: string;
  border: string;
  error: string;
  success: string;
  shadowColor: string;
  cardGradientStart: string;
  cardGradientEnd: string;
  headerGradientStart: string;
  headerGradientEnd: string;
}

export type ThemeMode = 'light' | 'dark';

export type RootStackParamList = {
  Main: undefined;
  ProductDetail: { productId: string };
};

export type TabParamList = {
  Home: undefined;
  Trending: undefined;
  About: undefined;
  Admin: undefined;
};

export const DEFAULT_CATEGORIES: Category[] = [
  { id: '1', name: 'Dresses', color: '#F5A0C0', icon: 'shirt' },
  { id: '2', name: 'Tops', color: '#A0D8EF', icon: 'color-filter' },
  { id: '3', name: 'Bottoms', color: '#B8E8C8', icon: 'reorder-four' },
  { id: '4', name: 'Accessories', color: '#F0D0A0', icon: 'sparkles' },
  { id: '5', name: 'Shoes', color: '#D4B8E8', icon: 'walk' },
  { id: '6', name: 'Bags', color: '#F5C6AA', icon: 'bag-handle' },
  { id: '7', name: 'Jewelry', color: '#FFE0A0', icon: 'diamond' },
  { id: '8', name: 'Outerwear', color: '#A0C8E0', icon: 'snow' },
];

