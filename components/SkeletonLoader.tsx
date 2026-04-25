import React from 'react';
import { View, StyleSheet, useWindowDimensions } from 'react-native';
import Animated, { useAnimatedStyle, withRepeat, withTiming, useSharedValue, withSequence } from 'react-native-reanimated';
import { useApp } from '../lib/context';

export function ProductCardSkeleton() {
  const { theme } = useApp();
  const opacity = useSharedValue(0.3);

  React.useEffect(() => {
    opacity.value = withSequence(
      withTiming(0.6, { duration: 800 }),
      withTiming(0.3, { duration: 800 })
    );
    const interval = setInterval(() => {
      opacity.value = withSequence(
        withTiming(0.6, { duration: 800 }),
        withTiming(0.3, { duration: 800 })
      );
    }, 1600);
    return () => clearInterval(interval);
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <Animated.View style={[styles.imageSkeleton, animatedStyle, { backgroundColor: theme.border }]} />
      <View style={styles.textArea}>
        <Animated.View style={[styles.line1, animatedStyle, { backgroundColor: theme.border }]} />
        <Animated.View style={[styles.line2, animatedStyle, { backgroundColor: theme.border }]} />
        <Animated.View style={[styles.line3, animatedStyle, { backgroundColor: theme.border }]} />
      </View>
    </View>
  );
}

export function CategoryChipsSkeleton() {
  const { theme } = useApp();
  const opacity = useSharedValue(0.3);

  React.useEffect(() => {
    opacity.value = withSequence(
      withTiming(0.6, { duration: 800 }),
      withTiming(0.3, { duration: 800 })
    );
    const interval = setInterval(() => {
      opacity.value = withSequence(
        withTiming(0.6, { duration: 800 }),
        withTiming(0.3, { duration: 800 })
      );
    }, 1600);
    return () => clearInterval(interval);
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <View style={styles.chipsRow}>
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <Animated.View
          key={i}
          style={[styles.chipSkeleton, animatedStyle, { backgroundColor: theme.border }]}
        />
      ))}
    </View>
  );
}

export function GallerySkeleton() {
  const { theme } = useApp();
  const { width } = useWindowDimensions();
  const opacity = useSharedValue(0.3);

  React.useEffect(() => {
    opacity.value = withSequence(
      withTiming(0.6, { duration: 800 }),
      withTiming(0.3, { duration: 800 })
    );
    const interval = setInterval(() => {
      opacity.value = withSequence(
        withTiming(0.6, { duration: 800 }),
        withTiming(0.3, { duration: 800 })
      );
    }, 1600);
    return () => clearInterval(interval);
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        styles.gallerySkeleton,
        { width: width, height: width * 1.1 },
        animatedStyle,
        { backgroundColor: theme.border },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  imageSkeleton: {
    height: 180,
    width: '100%',
  },
  textArea: {
    padding: 12,
    gap: 8,
  },
  line1: {
    height: 14,
    width: '70%',
    borderRadius: 7,
  },
  line2: {
    height: 12,
    width: '50%',
    borderRadius: 6,
  },
  line3: {
    height: 16,
    width: '40%',
    borderRadius: 8,
  },
  chipsRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
  },
  chipSkeleton: {
    width: 80,
    height: 36,
    borderRadius: 18,
  },
  gallerySkeleton: {
    borderRadius: 0,
  },
});
