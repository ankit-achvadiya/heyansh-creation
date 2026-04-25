import React, { memo } from 'react';
import { View, StyleSheet, Pressable, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import Animated from 'react-native-reanimated';
import { useApp } from '../lib/context';
import { Product } from '../lib/types';

interface ProductCardProps {
  product: Product;
  index: number;
  onPress: (id: string) => void;
}

export const ProductCard = memo(function ProductCard({ product, index, onPress }: ProductCardProps) {
  const { theme, getCategoryColor } = useApp();
  const { width } = useWindowDimensions();
  const cardWidth = (width - 48) / 2;
  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;
  const catColor = getCategoryColor(product.category);

  return (
    <Animated.View>
      <Pressable
        onPress={() => onPress(product.id)}
        style={({ pressed }) => [
          styles.card,
          {
            backgroundColor: theme.surface,
            borderColor: theme.border,
            width: cardWidth,
            transform: [{ scale: pressed ? 0.97 : 1 }],
          },
        ]}
        android_ripple={{ color: theme.primaryLight, borderless: false }}
      >
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: product.images[0] }}
            style={[styles.image, { width: cardWidth }]}
            contentFit="cover"
            transition={300}
            placeholder={require('../assets/splash-icon.png')}
          />
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.15)']}
            style={styles.imageGradient}
          />
          {discount > 0 && (
            <View style={[styles.discountBadge, { backgroundColor: theme.error }]}>
              <Animated.Text style={styles.discountText}>-{discount}%</Animated.Text>
            </View>
          )}
          {product.isTrending && (
            <View style={[styles.trendingBadge, { backgroundColor: catColor }]}>
              <Ionicons name="flame" size={10} color="#FFF" />
              <Animated.Text style={styles.trendingText}>HOT</Animated.Text>
            </View>
          )}
        </View>
        <View style={styles.info}>
          <Animated.Text
            style={[styles.brand, { color: theme.primaryDark }]}
            numberOfLines={1}
          >
            {product.brand}
          </Animated.Text>
          <Animated.Text
            style={[styles.name, { color: theme.textPrimary }]}
            numberOfLines={2}
          >
            {product.name}
          </Animated.Text>
          <View style={styles.priceRow}>
            <Animated.Text style={[styles.price, { color: theme.primaryDark }]}>
              ₹{product.price.toLocaleString('en-IN')}
            </Animated.Text>
            {product.originalPrice && (
              <Animated.Text style={[styles.originalPrice, { color: theme.textTertiary }]}>
                ₹{product.originalPrice.toLocaleString('en-IN')}
              </Animated.Text>
            )}
          </View>
          {product.rating !== undefined && (
            <View style={styles.ratingRow}>
              <Ionicons name="star" size={11} color="#FFD700" />
              <Animated.Text style={[styles.rating, { color: theme.textSecondary }]}>
                {product.rating} ({product.reviews})
              </Animated.Text>
            </View>
          )}
        </View>
      </Pressable>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 16,
  },
  imageContainer: {
    position: 'relative',
    height: 180,
  },
  image: {
    height: 180,
  },
  imageGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 40,
  },
  discountBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  discountText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: '700',
    fontFamily: 'System',
  },
  trendingBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    gap: 3,
  },
  trendingText: {
    color: '#FFF',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
    fontFamily: 'System',
  },
  info: {
    padding: 10,
    gap: 3,
  },
  brand: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontFamily: 'System',
  },
  name: {
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 17,
    fontFamily: 'System',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  price: {
    fontSize: 15,
    fontWeight: '700',
    fontFamily: 'System',
  },
  originalPrice: {
    fontSize: 12,
    fontWeight: '400',
    textDecorationLine: 'line-through',
    fontFamily: 'System',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: 2,
  },
  rating: {
    fontSize: 10,
    fontWeight: '500',
    fontFamily: 'System',
  },
});
