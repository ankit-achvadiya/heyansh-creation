import React, { createContext, useContext, useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { Product, ThemeMode, CategoryType, Category, DEFAULT_CATEGORIES } from './types';
import { SAMPLE_PRODUCTS } from './data';
import { getThemeMode, setThemeMode as saveThemeMode, getRecentlyViewed, addRecentlyViewed as addRecent, getStoredProducts, setStoredProducts, isAdminAuthenticated, setAdminAuth, getStoredCategories, setStoredCategories } from './storage';
import { getTheme } from './theme';
import { ThemeColors } from './types';
// import { REACT_APP_ADMIN_PASSWORD } from '@env';

interface AppContextType {
  theme: ThemeColors;
  themeMode: ThemeMode;
  toggleTheme: () => void;
  products: Product[];
  addProduct: (product: Omit<Product, 'id'>) => void;
  updateProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  recentlyViewed: string[];
  addToRecentlyViewed: (id: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedCategory: CategoryType;
  setSelectedCategory: (c: CategoryType) => void;
  filteredProducts: Product[];
  isFiltering: boolean;
  categories: Category[];
  addCategory: (category: Omit<Category, 'id'>) => void;
  updateCategory: (oldName: string, category: Category) => void;
  deleteCategory: (id: string) => void;
  getCategoryColor: (name: CategoryType) => string;
  getCategoryIcon: (name: CategoryType) => string;
  isAdmin: boolean;
  loginAdmin: (password: string) => boolean;
  logoutAdmin: () => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function useApp(): AppContextType {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [themeMode, setThemeModeState] = useState<ThemeMode>('light');
  const [products, setProducts] = useState<Product[]>(SAMPLE_PRODUCTS);
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryType>('All');
  const [isAdmin, setIsAdmin] = useState(false);
  const [initialized, setInitialized] = useState(false);
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const theme = getTheme(themeMode);

  useEffect(() => {
    (async () => {
      const [mode, recent, stored, storedCats, admin] = await Promise.all([
        getThemeMode(),
        getRecentlyViewed(),
        getStoredProducts(),
        getStoredCategories(),
        isAdminAuthenticated(),
      ]);
      setThemeModeState(mode);
      setRecentlyViewed(recent);
      if (stored && stored.length > 0) setProducts(stored);
      if (storedCats && storedCats.length > 0) setCategories(storedCats);
      setIsAdmin(admin);
      setInitialized(true);
    })();
  }, []);

  // Persist products whenever they change
  useEffect(() => {
    if (initialized) {
      setStoredProducts(products);
    }
  }, [products, initialized]);

  // Persist categories whenever they change
  useEffect(() => {
    if (initialized) {
      setStoredCategories(categories);
    }
  }, [categories, initialized]);

  const handleSetSearchQuery = useCallback((q: string) => {
    setSearchQuery(q);
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => {
      setDebouncedSearch(q);
    }, 250);
  }, []);

  const toggleTheme = useCallback(() => {
    const next = themeMode === 'light' ? 'dark' : 'light';
    setThemeModeState(next);
    saveThemeMode(next);
  }, [themeMode]);

  const addProduct = useCallback((product: Omit<Product, 'id'>) => {
    const newProduct: Product = { ...product, id: Date.now().toString() };
    setProducts((prev) => [newProduct, ...prev]);
  }, []);

  const updateProduct = useCallback((product: Product) => {
    setProducts((prev) => prev.map((p) => (p.id === product.id ? product : p)));
  }, []);

  const deleteProduct = useCallback((id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  }, []);

  // ADD category
  const addCategory = useCallback((category: Omit<Category, 'id'>) => {
    const newCategory: Category = { ...category, id: Date.now().toString() };
    setCategories((prev) => [...prev, newCategory]);
  }, []);

  // UPDATE category — also cascade rename to all products using the old name
  const updateCategory = useCallback((oldName: string, category: Category) => {
    setCategories((prev) => prev.map((c) => (c.id === category.id ? category : c)));
    // If name changed, update all products that reference the old category name
    if (oldName !== category.name) {
      setProducts((prev) =>
        prev.map((p) =>
          p.category === oldName ? { ...p, category: category.name } : p
        )
      );
    }
  }, []);

  // DELETE category
  const deleteCategory = useCallback((id: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const getCategoryColor = useCallback((name: CategoryType): string => {
    const cat = categories.find((c) => c.name === name);
    return cat?.color || '#E8A0BF';
  }, [categories]);

  const getCategoryIcon = useCallback((name: CategoryType): string => {
    const cat = categories.find((c) => c.name === name);
    return cat?.icon || 'pricetag';
  }, [categories]);

  const addToRecentlyViewed = useCallback((id: string) => {
    addRecent(id);
    setRecentlyViewed((prev) => {
      const filtered = prev.filter((pid) => pid !== id);
      return [id, ...filtered].slice(0, 20);
    });
  }, []);

  const loginAdmin = useCallback((password: string): boolean => {
    if (password === 'Heyansh@sejal#nitin') {
      setIsAdmin(true);
      setAdminAuth(true);
      return true;
    }
    return false;
  }, []);

  const logoutAdmin = useCallback(() => {
    setIsAdmin(false);
    setAdminAuth(false);
  }, []);

  const isFiltering = searchQuery.length > 0 || selectedCategory !== 'All';

  const filteredProducts = useMemo(() => {
    let result = products;
    if (selectedCategory !== 'All') {
      result = result.filter((p) => p.category === selectedCategory);
    }
    if (debouncedSearch.trim()) {
      const q = debouncedSearch.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q)) ||
          p.category.toLowerCase().includes(q)
      );
    }
    return result;
  }, [products, selectedCategory, debouncedSearch]);

  if (!initialized) return null;

  return (
    <AppContext.Provider
      value={{
        theme,
        themeMode,
        toggleTheme,
        products,
        addProduct,
        updateProduct,
        deleteProduct,
        recentlyViewed,
        addToRecentlyViewed,
        searchQuery,
        setSearchQuery: handleSetSearchQuery,
        selectedCategory,
        setSelectedCategory,
        filteredProducts,
        isFiltering,
        categories,
        addCategory,
        updateCategory,
        deleteCategory,
        getCategoryColor,
        getCategoryIcon,
        isAdmin,
        loginAdmin,
        logoutAdmin,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
