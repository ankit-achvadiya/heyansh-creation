import React, { useCallback, useMemo, useRef } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  Pressable,
  useWindowDimensions,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import Animated, { FadeInDown, useAnimatedStyle, withTiming, useSharedValue } from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useApp } from '../lib/context';
import { ProductCard } from '../components/ProductCard';
import { CategoryChips } from '../components/CategoryChips';
import { SearchBar } from '../components/SearchBar';
import { ThemeToggle } from '../components/ThemeToggle';
import { RootStackParamList, Product } from '../lib/types';

type NavProp = NativeStackNavigationProp<RootStackParamList>;

// Stable product grid that only re-renders when filteredProducts changes
const ProductGrid = React.memo(function ProductGrid({
  products,
  numColumns,
  onProductPress,
}: {
  products: Product[];
  numColumns: number;
  onProductPress: (id: string) => void;
}) {
  const { theme } = useApp();

  const renderItem = useCallback(
    ({ item, index }: { item: Product; index: number }) => (
      <ProductCard product={item} index={index} onPress={onProductPress} />
    ),
    [onProductPress]
  );

  const keyExtractor = useCallback((item: Product) => item.id, []);

  const listKey = useMemo(() => numColumns, [numColumns]);

  if (products.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="search-outline" size={48} color={theme.textTertiary} />
        <Animated.Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>
          No products found
        </Animated.Text>
        <Animated.Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
          Try adjusting your search or category filter
        </Animated.Text>
      </View>
    );
  }

  return (
    <FlatList
      data={products}
      key={listKey}
      keyExtractor={keyExtractor}
      renderItem={renderItem}
      numColumns={numColumns}
      columnWrapperStyle={numColumns > 1 ? styles.row : undefined}
      scrollEnabled={false}
      initialNumToRender={12}
      maxToRenderPerBatch={8}
      windowSize={3}
      removeClippedSubviews={true}
      getItemType={() => 'product'}
    />
  );
});

export function HomeScreen() {
  const {
    theme,
    filteredProducts,
    products,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    recentlyViewed,
  } = useApp();
  const navigation = useNavigation<NavProp>();
  const { width } = useWindowDimensions();
  const numColumns = width > 768 ? 4 : width > 480 ? 3 : 2;
  const scrollRef = useRef<ScrollView>(null);

  const trendingProducts = useMemo(
    () => products.filter((p) => p.isTrending).slice(0, 6),
    [products]
  );

  const recentProducts = useMemo(
    () =>
      recentlyViewed
        .slice(0, 4)
        .map((id) => products.find((p) => p.id === id))
        .filter(Boolean) as Product[],
    [recentlyViewed, products]
  );

  const handleProductPress = useCallback(
    (id: string) => {
      navigation.navigate('ProductDetail', { productId: id });
    },
    [navigation]
  );

  // Determine if we're in search/filter mode
  const isFiltering = searchQuery.length > 0 || selectedCategory !== 'All';

  // Section opacity for smooth transitions
  const sectionOpacity = useSharedValue(isFiltering ? 0 : 1);
  sectionOpacity.value = withTiming(isFiltering ? 0 : 1, { duration: 200 });

  const sectionAnimStyle = useAnimatedStyle(() => ({
    opacity: sectionOpacity.value,
    height: sectionOpacity.value === 0 ? 0 : undefined,
    overflow: 'hidden' as const,
  }));

  // Grid title text
  const gridTitle = useMemo(() => {
    if (searchQuery) return `Results for "${searchQuery}"`;
    if (selectedCategory !== 'All') return selectedCategory;
    return 'All Collection';
  }, [searchQuery, selectedCategory]);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[1]}
        bounces={true}
      >
        {/* ── STABLE HEADER: Never re-renders during search ── */}
        <LinearGradient
          colors={[theme.headerGradientStart, theme.headerGradientEnd] as unknown as string[]}
          style={styles.headerGradient}
        >
          <View style={styles.headerRow}>
            <View>
              <Animated.Text
                style={[styles.greeting, { color: theme.textSecondary }]}
              >
                Welcome back ✨
              </Animated.Text>
              <Animated.Text
                style={[styles.title, { color: theme.textPrimary }]}
              >
                Heyansh Creation
              </Animated.Text>
            </View>
            <ThemeToggle />
          </View>
        </LinearGradient>

        {/* ── STICKY: Search + Categories stay pinned while scrolling ── */}
        <View style={[styles.stickySection, { backgroundColor: theme.background }]}>
          <SearchBar value={searchQuery} onChangeText={setSearchQuery} />
          <CategoryChips selected={selectedCategory} onSelect={setSelectedCategory} />
        </View>

        {/* ── TRENDING: Fades out smoothly during search, no layout jump ── */}
        {trendingProducts.length > 0 && (
          <Animated.View style={sectionAnimStyle}>
            <View style={styles.sectionHeader}>
              <Animated.Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
                🔥 Trending Now
              </Animated.Text>
              <Pressable
                onPress={() => {
                  navigation.getParent()?.navigate('Trending' as never);
                }}
              >
                <Animated.Text style={[styles.seeAll, { color: theme.primaryDark }]}>
                  See All
                </Animated.Text>
              </Pressable>
            </View>
            <FlatList
              data={trendingProducts}
              keyExtractor={(item) => item.id}
              renderItem={({ item, index }) => (
                <ProductCard product={item} index={index} onPress={handleProductPress} />
              )}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.carouselList}
              ItemSeparatorComponent={() => <View style={{ width: 14 }} />}
              scrollEnabled={true}
              initialNumToRender={6}
            />
          </Animated.View>
        )}

        {/* ── RECENTLY VIEWED: Fades out smoothly during search ── */}
        {recentProducts.length > 0 && (
          <Animated.View style={sectionAnimStyle}>
            <View style={styles.sectionHeader}>
              <Animated.Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
                👁 Recently Viewed
              </Animated.Text>
            </View>
            <FlatList
              data={recentProducts}
              keyExtractor={(item) => item.id}
              renderItem={({ item, index }) => (
                <ProductCard product={item} index={index} onPress={handleProductPress} />
              )}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.carouselList}
              ItemSeparatorComponent={() => <View style={{ width: 14 }} />}
              scrollEnabled={true}
              initialNumToRender={4}
            />
          </Animated.View>
        )}

        {/* ── PRODUCT GRID HEADER: Always visible, shows filter state ── */}
        <View style={styles.sectionHeader}>
          <Animated.Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
            {gridTitle}
          </Animated.Text>
          <Animated.Text style={[styles.productCount, { color: theme.textSecondary }]}>
            {filteredProducts.length} items
          </Animated.Text>
        </View>

        {/* ── PRODUCT GRID: Only this section updates during search ── */}
        <ProductGrid
          products={filteredProducts}
          numColumns={numColumns}
          onProductPress={handleProductPress}
        />

        <View style={{ height: 24 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerGradient: {
    paddingTop: 50,
    paddingBottom: 16,
    paddingHorizontal: 16,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    fontSize: 13,
    fontWeight: '500',
    fontFamily: 'System',
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    fontFamily: 'System',
    letterSpacing: -0.5,
    marginTop: 2,
  },
  stickySection: {
    paddingBottom: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    fontFamily: 'System',
  },
  productCount: {
    fontSize: 13,
    fontWeight: '500',
    fontFamily: 'System',
  },
  seeAll: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: 'System',
  },
  carouselList: {
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  row: {
    paddingHorizontal: 16,
    gap: 14,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
    paddingHorizontal: 40,
    paddingBottom: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginTop: 16,
    fontFamily: 'System',
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 20,
    fontFamily: 'System',
  },
});
