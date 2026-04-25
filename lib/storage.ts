import AsyncStorage from '@react-native-async-storage/async-storage';
import { Product, ThemeMode, Category } from './types';

const KEYS = {
  RECENTLY_VIEWED: '@fashion_recently_viewed',
  THEME: '@fashion_theme',
  ADMIN_AUTH: '@fashion_admin_auth',
  PRODUCTS: '@fashion_products',
  CATEGORIES: '@fashion_categories',
};

export async function getRecentlyViewed(): Promise<string[]> {
  try {
    const data = await AsyncStorage.getItem(KEYS.RECENTLY_VIEWED);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export async function addRecentlyViewed(productId: string): Promise<void> {
  try {
    const current = await getRecentlyViewed();
    const filtered = current.filter((id) => id !== productId);
    const updated = [productId, ...filtered].slice(0, 20);
    await AsyncStorage.setItem(KEYS.RECENTLY_VIEWED, JSON.stringify(updated));
  } catch {
    // silently fail
  }
}

export async function getThemeMode(): Promise<ThemeMode> {
  try {
    const data = await AsyncStorage.getItem(KEYS.THEME);
    return (data as ThemeMode) || 'light';
  } catch {
    return 'light';
  }
}

export async function setThemeMode(mode: ThemeMode): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.THEME, mode);
  } catch {
    // silently fail
  }
}

export async function isAdminAuthenticated(): Promise<boolean> {
  try {
    const data = await AsyncStorage.getItem(KEYS.ADMIN_AUTH);
    return data === 'true';
  } catch {
    return false;
  }
}

export async function setAdminAuth(authenticated: boolean): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.ADMIN_AUTH, authenticated ? 'true' : 'false');
  } catch {
    // silently fail
  }
}

export async function getStoredProducts(): Promise<Product[] | null> {
  try {
    const data = await AsyncStorage.getItem(KEYS.PRODUCTS);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

export async function setStoredProducts(products: Product[]): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.PRODUCTS, JSON.stringify(products));
  } catch {
    // silently fail
  }
}

export async function getStoredCategories(): Promise<Category[] | null> {
  try {
    const data = await AsyncStorage.getItem(KEYS.CATEGORIES);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

export async function setStoredCategories(categories: Category[]): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.CATEGORIES, JSON.stringify(categories));
  } catch {
    // silently fail
  }
}
