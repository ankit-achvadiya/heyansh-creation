import React, { useState } from 'react';
import { View, Pressable, StyleSheet, Alert, Linking } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import * as Clipboard from 'expo-clipboard';
import Animated, { FadeInUp, useAnimatedStyle, withSequence, withTiming, useSharedValue } from 'react-native-reanimated';
import { useApp } from '../lib/context';
import { Product } from '../lib/types';

interface ShareActionsProps {
  product: Product;
}

export function ShareActions({ product }: ShareActionsProps) {
  const { theme } = useApp();
  const [copied, setCopied] = useState(false);
  const scale = useSharedValue(1);

  const shareText = `✨ Check out ${product.name} by ${product.brand} — ₹${product.price.toLocaleString('en-IN')}. ${product.images[0]}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  const handleCopyLink = async () => {
    scale.value = withSequence(
      withTiming(0.9, { duration: 80 }),
      withTiming(1, { duration: 120 })
    );
    await Clipboard.setStringAsync(shareText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View entering={FadeInUp.duration(400)} style={[styles.container, { gap: 10 }]}>
      <Pressable
        style={[styles.button, { backgroundColor: '#25D366', flex: 1 }]}
        onPress={() => {
          Linking.openURL(whatsappUrl).catch(() => {
            Alert.alert('Error', 'Could not open WhatsApp');
          });
        }}
        android_ripple={{ color: 'rgba(255,255,255,0.2)' }}
      >
        <Ionicons name="logo-whatsapp" size={20} color="#FFF" />
        <Animated.Text style={styles.buttonText}>WhatsApp</Animated.Text>
      </Pressable>

      <Animated.View style={animatedStyle}>
        <Pressable
          style={[
            styles.button,
            {
              backgroundColor: copied ? theme.success : theme.surface,
              borderColor: copied ? theme.success : theme.border,
              borderWidth: 1.5,
              flex: 1,
            },
          ]}
          onPress={handleCopyLink}
          android_ripple={{ color: theme.primaryLight }}
        >
          <Ionicons
            name={copied ? 'checkmark-circle' : 'link'}
            size={20}
            color={copied ? '#FFF' : theme.textPrimary}
          />
          <Animated.Text style={[styles.buttonText, { color: copied ? '#FFF' : theme.textPrimary }]}>
            {copied ? 'Copied!' : 'Copy Link'}
          </Animated.Text>
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    gap: 8,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'System',
  },
});
