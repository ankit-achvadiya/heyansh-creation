import React, { useEffect, useCallback } from 'react';
import {
  View,
  ScrollView,
  Pressable,
  StyleSheet,
  Share,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useApp } from '../lib/context';
import { ImageGallery } from '../components/ImageGallery';
import { ShareActions } from '../components/ShareActions';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../lib/types';
import { RouteProp } from '@react-navigation/native';

interface ProductDetailScreenProps {
  navigation: NativeStackNavigationProp<RootStackParamList, 'ProductDetail'>;
  route: RouteProp<RootStackParamList, 'ProductDetail'>;
}

export function ProductDetailScreen({ navigation, route }: ProductDetailScreenProps) {
  const { theme, products, addToRecentlyViewed, getCategoryColor } = useApp();
  const { productId } = route.params;
  const product = products.find((p) => p.id === productId);

  useEffect(() => {
    if (productId) {
      addToRecentlyViewed(productId);
    }
  }, [productId]);

  const handleShare = useCallback(async () => {
    if (!product) return;
    try {
      await Share.share({
        message: `✨ ${product.name} by ${product.brand} — ₹${product.price.toLocaleString('en-IN')}`,
        url: product.images[0],
      });
    } catch {
      // silently fail
    }
  }, [product]);

  if (!product) {
    return (
      <View style={[styles.container, styles.center, { backgroundColor: theme.background }]}>
        <Ionicons name="alert-circle-outline" size={48} color={theme.textTertiary} />
        <Animated.Text style={[styles.notFound, { color: theme.textPrimary }]}>
          Product not found
        </Animated.Text>
        <Pressable onPress={() => navigation.goBack()}>
          <Animated.Text style={[styles.goBack, { color: theme.primaryDark }]}>
            Go Back
          </Animated.Text>
        </Pressable>
      </View>
    );
  }

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;
  const catColor = getCategoryColor(product.category);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} bounces={true}>
        {/* Back Button & Share */}
        <View style={styles.floatingHeader}>
          <Pressable
            onPress={() => navigation.goBack()}
            style={[styles.floatingButton, { backgroundColor: theme.surface }]}
            hitSlop={8}
          >
            <Ionicons name="chevron-back" size={22} color={theme.textPrimary} />
          </Pressable>
          <Pressable
            onPress={handleShare}
            style={[styles.floatingButton, { backgroundColor: theme.surface }]}
            hitSlop={8}
          >
            <Ionicons name="share-social" size={20} color={theme.textPrimary} />
          </Pressable>
        </View>

        {/* Image Carousel */}
        <ImageGallery images={product.images} />

        {/* Product Info */}
        <View style={styles.infoSection}>
          {/* Brand */}
          <Animated.View entering={FadeInDown.delay(100).duration(400)}>
            <View style={styles.brandRow}>
              <View style={[styles.categoryDot, { backgroundColor: catColor }]} />
              <Animated.Text style={[styles.brand, { color: theme.primaryDark }]}>
                {product.brand}
              </Animated.Text>
              <Animated.Text style={[styles.category, { color: theme.textSecondary }]}>
                • {product.category}
              </Animated.Text>
            </View>
          </Animated.View>

          {/* Name */}
          <Animated.Text
            entering={FadeInDown.delay(150).duration(400)}
            style={[styles.name, { color: theme.textPrimary }]}
          >
            {product.name}
          </Animated.Text>

          {/* Rating */}
          {product.rating !== undefined && (
            <Animated.View entering={FadeInDown.delay(200).duration(400)} style={styles.ratingRow}>
              <View style={styles.stars}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Ionicons
                    key={star}
                    name={star <= Math.round(product.rating!) ? 'star' : 'star-outline'}
                    size={16}
                    color="#FFD700"
                  />
                ))}
              </View>
              <Animated.Text style={[styles.ratingText, { color: theme.textSecondary }]}>
                {product.rating} ({product.reviews} reviews)
              </Animated.Text>
            </Animated.View>
          )}

          {/* Price */}
          <Animated.View entering={FadeInDown.delay(250).duration(400)} style={styles.priceRow}>
            <Animated.Text style={[styles.price, { color: theme.primaryDark }]}>
              ₹{product.price.toLocaleString('en-IN')}
            </Animated.Text>
            {product.originalPrice && (
              <>
                <Animated.Text style={[styles.originalPrice, { color: theme.textTertiary }]}>
                  ₹{product.originalPrice.toLocaleString('en-IN')}
                </Animated.Text>
                <View style={[styles.discountPill, { backgroundColor: theme.error + '18' }]}>
                  <Animated.Text style={[styles.discountPillText, { color: theme.error }]}>
                    -{discount}% OFF
                  </Animated.Text>
                </View>
              </>
            )}
          </Animated.View>

          {/* Divider */}
          <View style={[styles.divider, { backgroundColor: theme.border }]} />

          {/* Description */}
          <Animated.View entering={FadeInDown.delay(300).duration(400)}>
            <Animated.Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
              Description
            </Animated.Text>
            <Animated.Text style={[styles.description, { color: theme.textPrimary }]}>
              {product.description}
            </Animated.Text>
          </Animated.View>

          {/* Tags */}
          {product.tags.length > 0 && (
            <Animated.View entering={FadeInDown.delay(350).duration(400)}>
              <Animated.Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
                Tags
              </Animated.Text>
              <View style={styles.tagsRow}>
                {product.tags.map((tag) => (
                  <View
                    key={tag}
                    style={[styles.tagChip, { backgroundColor: theme.surface, borderColor: theme.border }]}
                  >
                    <Animated.Text style={[styles.tagText, { color: theme.textSecondary }]}>
                      #{tag}
                    </Animated.Text>
                  </View>
                ))}
              </View>
            </Animated.View>
          )}

          {/* Divider */}
          <View style={[styles.divider, { backgroundColor: theme.border }]} />

          {/* Share Actions */}
          <Animated.Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
            Share this product
          </Animated.Text>
          <ShareActions product={product} />
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  notFound: {
    fontSize: 18,
    fontWeight: '700',
    marginTop: 12,
    fontFamily: 'System',
  },
  goBack: {
    fontSize: 15,
    fontWeight: '600',
    marginTop: 8,
    fontFamily: 'System',
  },
  floatingHeader: {
    position: 'absolute',
    top: 50,
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    zIndex: 10,
  },
  floatingButton: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 5,
  },
  infoSection: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  categoryDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  brand: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    fontFamily: 'System',
  },
  category: {
    fontSize: 12,
    fontWeight: '500',
    fontFamily: 'System',
  },
  name: {
    fontSize: 24,
    fontWeight: '800',
    lineHeight: 30,
    marginTop: 6,
    letterSpacing: -0.3,
    fontFamily: 'System',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 8,
  },
  stars: {
    flexDirection: 'row',
    gap: 2,
  },
  ratingText: {
    fontSize: 13,
    fontWeight: '500',
    fontFamily: 'System',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 12,
  },
  price: {
    fontSize: 28,
    fontWeight: '800',
    fontFamily: 'System',
  },
  originalPrice: {
    fontSize: 17,
    fontWeight: '400',
    textDecorationLine: 'line-through',
    fontFamily: 'System',
  },
  discountPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  discountPillText: {
    fontSize: 11,
    fontWeight: '700',
    fontFamily: 'System',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: 16,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: 8,
    fontFamily: 'System',
  },
  description: {
    fontSize: 15,
    lineHeight: 23,
    fontWeight: '400',
    fontFamily: 'System',
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  tagChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '500',
    fontFamily: 'System',
  },
});
