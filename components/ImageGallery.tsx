import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  View,
  ScrollView,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  NativeScrollEvent,
} from 'react-native';
import { Image } from 'expo-image';
import Ionicons from '@expo/vector-icons/Ionicons';
import Animated, { FadeIn, useAnimatedStyle, withSpring, useSharedValue } from 'react-native-reanimated';
import { useApp } from '../lib/context';

interface ImageGalleryProps {
  images: string[];
}

export function ImageGallery({ images }: ImageGalleryProps) {
  const { theme } = useApp();
  const { width } = useWindowDimensions();
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollRef = useRef<ScrollView>(null);
  const autoPlayRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const dotScales = images.map(() => useSharedValue(1));

  const handleScroll = (event: { nativeEvent: NativeScrollEvent }) => {
    const index = Math.round(event.nativeEvent.contentOffset.x / width);
    if (index !== activeIndex) {
      setActiveIndex(index);
    }
  };

  const scrollTo = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(index, images.length - 1));
      scrollRef.current?.scrollTo({ x: clamped * width, animated: true });
      setActiveIndex(clamped);
    },
    [width, images.length]
  );

  // Auto-play carousel
  useEffect(() => {
    if (images.length <= 1) return;
    autoPlayRef.current = setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % images.length;
        scrollRef.current?.scrollTo({ x: next * width, animated: true });
        return next;
      });
    }, 4000);
    return () => {
      if (autoPlayRef.current) clearInterval(autoPlayRef.current);
    };
  }, [width, images.length]);

  // Pause auto-play on user interaction
  const handleTouchStart = () => {
    if (autoPlayRef.current) clearInterval(autoPlayRef.current);
  };
  const handleTouchEnd = () => {
    if (images.length <= 1) return;
    autoPlayRef.current = setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % images.length;
        scrollRef.current?.scrollTo({ x: next * width, animated: true });
        return next;
      });
    }, 4000);
  };

  return (
    <View>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        decelerationRate="fast"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {images.map((uri, index) => (
          <Animated.View key={index} entering={FadeIn.delay(index * 100).duration(400)}>
            <Image
              source={{ uri }}
              style={{ width, height: width * 1.1 }}
              contentFit="cover"
              transition={400}
              // placeholder={require('../../assets/splash-icon.png')}
            />
          </Animated.View>
        ))}
      </ScrollView>

      {/* Navigation Arrows */}
      {images.length > 1 && (
        <>
          {activeIndex > 0 && (
            <Pressable
              style={[styles.navArrow, styles.navLeft, { backgroundColor: theme.surface }]}
              onPress={() => scrollTo(activeIndex - 1)}
              hitSlop={8}
            >
              <Ionicons name="chevron-back" size={20} color={theme.textPrimary} />
            </Pressable>
          )}
          {activeIndex < images.length - 1 && (
            <Pressable
              style={[styles.navArrow, styles.navRight, { backgroundColor: theme.surface }]}
              onPress={() => scrollTo(activeIndex + 1)}
              hitSlop={8}
            >
              <Ionicons name="chevron-forward" size={20} color={theme.textPrimary} />
            </Pressable>
          )}
        </>
      )}

      {/* Image Counter */}
      {images.length > 1 && (
        <View style={[styles.counterBadge, { backgroundColor: theme.surface }]}>
          <Animated.Text style={[styles.counterText, { color: theme.textSecondary }]}>
            {activeIndex + 1} / {images.length}
          </Animated.Text>
        </View>
      )}

      {/* Dots */}
      {images.length > 1 && (
        <View style={styles.dotsContainer}>
          {images.map((_, index) => (
            <Pressable key={index} onPress={() => scrollTo(index)}>
              <View
                style={[
                  styles.dot,
                  {
                    backgroundColor:
                      index === activeIndex ? theme.primaryDark : theme.border,
                    width: index === activeIndex ? 24 : 8,
                  },
                ]}
              />
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  navArrow: {
    position: 'absolute',
    top: '45%',
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 5,
  },
  navLeft: {
    left: 12,
  },
  navRight: {
    right: 12,
  },
  counterBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  counterText: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'System',
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 6,
  },
  dot: {
    height: 8,
    borderRadius: 4,
    transition: 'all 0.2s',
  },
});
