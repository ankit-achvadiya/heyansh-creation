import React from 'react';
import { ScrollView, Pressable, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import Animated, { FadeInRight } from 'react-native-reanimated';
import { useApp } from '../lib/context';
import { CategoryType } from '../lib/types';

interface CategoryChipsProps {
  selected: CategoryType;
  onSelect: (category: CategoryType) => void;
}

export function CategoryChips({ selected, onSelect }: CategoryChipsProps) {
  const { theme, categories, getCategoryColor, getCategoryIcon } = useApp();

  const allChips = [{ name: 'All' as CategoryType, color: '#E8A0BF', icon: 'apps' }, ...categories.map(c => ({ name: c.name, color: c.color, icon: c.icon }))];

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
      bounces={true}
    >
      {allChips.map((cat, index) => {
        const isActive = selected === cat.name;
        const color = cat.color;
        const iconName = cat.icon as keyof typeof Ionicons.glyphMap;

        return (
          <Animated.View key={cat.name} entering={FadeInRight.delay(index * 40).duration(300)}>
            <Pressable
              onPress={() => onSelect(cat.name)}
              style={({ pressed }) => [
                styles.chip,
                {
                  backgroundColor: isActive ? color : theme.surface,
                  borderColor: isActive ? color : theme.border,
                  transform: [{ scale: pressed ? 0.95 : 1 }],
                },
              ]}
            >
              <Ionicons
                name={iconName}
                size={14}
                color={isActive ? '#FFF' : color}
                style={styles.icon}
              />
              <Animated.Text
                style={[
                  styles.label,
                  {
                    color: isActive ? '#FFF' : theme.textPrimary,
                    fontWeight: isActive ? '700' : '500',
                  },
                ]}
              >
                {cat.name}
              </Animated.Text>
            </Pressable>
          </Animated.View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 4,
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
    marginRight: 8,
    gap: 5,
  },
  icon: {
    marginRight: 0,
  },
  label: {
    fontSize: 12,
    fontFamily: 'System',
  },
});
