import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import Animated, { useAnimatedStyle, withTiming, useSharedValue } from 'react-native-reanimated';
import { useApp } from '../lib/context';

export function ThemeToggle() {
  const { theme, themeMode, toggleTheme } = useApp();
  const scale = useSharedValue(1);

  const handlePress = () => {
    scale.value = withTiming(0.85, { duration: 100 }, () => {
      scale.value = withTiming(1, { duration: 150 });
    });
    toggleTheme();
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Pressable onPress={handlePress} hitSlop={8}>
      <Animated.View
        style={[
          styles.container,
          {
            backgroundColor: theme.surface,
            borderColor: theme.border,
            shadowColor: theme.shadowColor,
          },
          animatedStyle,
        ]}
      >
        <Ionicons
          name={themeMode === 'light' ? 'moon' : 'sunny'}
          size={18}
          color={theme.primaryDark}
        />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
});
