import React, { useCallback } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useApp } from '../lib/context';
import { ProductCard } from '../components/ProductCard';
import { RootStackParamList } from '../lib/types';

type NavProp = NativeStackNavigationProp<RootStackParamList>;

export function RecentScreen() {
  const { theme, products, recentlyViewed } = useApp();
  const navigation = useNavigation<NavProp>();

  const recentProducts = recentlyViewed
    .map((id) => products.find((p) => p.id === id))
    .filter(Boolean) as typeof products;

  const handleProductPress = useCallback(
    (id: string) => {
      navigation.navigate('ProductDetail', { productId: id });
    },
    [navigation]
  );

  const renderHeader = () => (
    <View>
      <LinearGradient
        colors={[theme.headerGradientStart, theme.headerGradientEnd] as unknown as string[]}
        style={styles.header}
      >
        <Animated.Text entering={FadeInDown.duration(400)} style={[styles.emoji]}>👁</Animated.Text>
        <Animated.Text
          entering={FadeInDown.delay(100).duration(400)}
          style={[styles.title, { color: theme.textPrimary }]}
        >
          Recently Viewed
        </Animated.Text>
        <Animated.Text
          entering={FadeInDown.delay(200).duration(400)}
          style={[styles.subtitle, { color: theme.textSecondary }]}
        >
          Your browsing history
        </Animated.Text>
      </LinearGradient>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="eye-outline" size={48} color={theme.textTertiary} />
      <Animated.Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>
        No recently viewed items
      </Animated.Text>
      <Animated.Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
        Products you view will appear here
      </Animated.Text>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <FlatList
        data={recentProducts}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <ProductCard product={item} index={index} onPress={handleProductPress} />
        )}
        numColumns={2}
        columnWrapperStyle={styles.row}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  emoji: {
    fontSize: 36,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    marginTop: 8,
    fontFamily: 'System',
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '500',
    marginTop: 4,
    fontFamily: 'System',
  },
  row: {
    paddingHorizontal: 16,
    gap: 14,
  },
  listContent: {
    paddingBottom: 24,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '600',
    marginTop: 12,
    fontFamily: 'System',
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 6,
    fontFamily: 'System',
  },
});
