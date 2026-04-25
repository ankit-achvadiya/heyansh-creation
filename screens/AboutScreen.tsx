import React from 'react';
import { View, ScrollView, StyleSheet, Linking, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useApp } from '../lib/context';

export function AboutScreen() {
  const { theme } = useApp();

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      showsVerticalScrollIndicator={false}
    >
      <LinearGradient
        colors={[theme.headerGradientStart, theme.headerGradientEnd] as unknown as string[]}
        style={styles.hero}
      >
        <Animated.View entering={FadeInDown.duration(500)} style={styles.heroContent}>
          <View style={[styles.logoCircle, { backgroundColor: theme.primary + '25' }]}>
            <Ionicons name="sparkles" size={40} color={theme.primaryDark} />
          </View>
          <Animated.Text
            entering={FadeInDown.delay(100).duration(400)}
            style={[styles.heroTitle, { color: theme.textPrimary }]}
          >
            Heyansh Creation
          </Animated.Text>
          <Animated.Text
            entering={FadeInDown.delay(200).duration(400)}
            style={[styles.heroSubtitle, { color: theme.textSecondary }]}
          >
            Where Elegance Meets Tradition
          </Animated.Text>
        </Animated.View>
      </LinearGradient>

      <View style={styles.content}>
        {/* About Section */}
        <Animated.View entering={FadeInDown.delay(300).duration(400)} style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <View style={styles.cardHeader}>
            <Ionicons name="heart" size={20} color={theme.primaryDark} />
            <Animated.Text style={[styles.cardTitle, { color: theme.textPrimary }]}>
              Our Story
            </Animated.Text>
          </View>
          <Animated.Text style={[styles.cardText, { color: theme.textSecondary }]}>
            Heyansh Creation is a premium women's fashion brand that celebrates the beauty of Indian craftsmanship with modern aesthetics. Each piece is thoughtfully designed to blend traditional artistry with contemporary silhouettes, creating timeless fashion for the modern woman.
          </Animated.Text>
        </Animated.View>

        {/* Values */}
        <Animated.View entering={FadeInDown.delay(400).duration(400)} style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <View style={styles.cardHeader}>
            <Ionicons name="diamond" size={20} color={theme.primaryDark} />
            <Animated.Text style={[styles.cardTitle, { color: theme.textPrimary }]}>
              Our Values
            </Animated.Text>
          </View>
          {[
            { icon: 'leaf', title: 'Sustainable Fashion', desc: 'Eco-conscious materials and ethical production practices' },
            { icon: 'hand-right', title: 'Handcrafted Details', desc: 'Every piece features intricate hand-finished elements' },
            { icon: 'globe', title: 'Made in India', desc: 'Proudly supporting local artisans and textile heritage' },
            { icon: 'ribbon', title: 'Premium Quality', desc: 'Only the finest fabrics and materials make the cut' },
          ].map((value, i) => (
            <View key={i} style={styles.valueRow}>
              <View style={[styles.valueIcon, { backgroundColor: theme.primary + '15' }]}>
                <Ionicons name={value.icon as any} size={18} color={theme.primaryDark} />
              </View>
              <View style={styles.valueText}>
                <Animated.Text style={[styles.valueTitle, { color: theme.textPrimary }]}>
                  {value.title}
                </Animated.Text>
                <Animated.Text style={[styles.valueDesc, { color: theme.textSecondary }]}>
                  {value.desc}
                </Animated.Text>
              </View>
            </View>
          ))}
        </Animated.View>

        {/* Contact */}
        <Animated.View entering={FadeInDown.delay(500).duration(400)} style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <View style={styles.cardHeader}>
            <Ionicons name="chatbubbles" size={20} color={theme.primaryDark} />
            <Animated.Text style={[styles.cardTitle, { color: theme.textPrimary }]}>
              Get In Touch
            </Animated.Text>
          </View>
          <Animated.Text style={[styles.cardText, { color: theme.textSecondary }]}>
            We'd love to hear from you! Reach out for custom orders, collaborations, or just to say hello.
          </Animated.Text>
          <View style={styles.contactRow}>
            <Pressable
              style={[styles.contactButton, { backgroundColor: '#25D366' }]}
              onPress={() => Linking.openURL('https://wa.me/919999999999').catch(() => {})}
            >
              <Ionicons name="logo-whatsapp" size={20} color="#FFF" />
              <Animated.Text style={styles.contactButtonText}>WhatsApp</Animated.Text>
            </Pressable>
            <Pressable
              style={[styles.contactButton, { backgroundColor: theme.primaryDark }]}
              onPress={() => Linking.openURL('mailto:hello@heyanshcreation.com').catch(() => {})}
            >
              <Ionicons name="mail" size={20} color="#FFF" />
              <Animated.Text style={styles.contactButtonText}>Email</Animated.Text>
            </Pressable>
          </View>
        </Animated.View>

        {/* Social */}
        <Animated.View entering={FadeInDown.delay(600).duration(400)} style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <View style={styles.cardHeader}>
            <Ionicons name="share-social" size={20} color={theme.primaryDark} />
            <Animated.Text style={[styles.cardTitle, { color: theme.textPrimary }]}>
              Follow Us
            </Animated.Text>
          </View>
          <View style={styles.socialRow}>
            {[
              { icon: 'logo-instagram', color: '#E1306C', label: 'Instagram' },
              { icon: 'logo-facebook', color: '#4267B2', label: 'Facebook' },
              { icon: 'logo-pinterest', color: '#E60023', label: 'Pinterest' },
            ].map((social) => (
              <Pressable
                key={social.label}
                style={[styles.socialButton, { backgroundColor: social.color + '15' }]}
              >
                <Ionicons name={social.icon as any} size={22} color={social.color} />
              </Pressable>
            ))}
          </View>
        </Animated.View>

        <View style={{ height: 32 }} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  hero: {
    paddingTop: 60,
    paddingBottom: 28,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  heroContent: {
    alignItems: 'center',
  },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '800',
    fontFamily: 'System',
    letterSpacing: -0.5,
  },
  heroSubtitle: {
    fontSize: 15,
    fontWeight: '500',
    marginTop: 6,
    fontFamily: 'System',
    textAlign: 'center',
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 14,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 18,
    gap: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '700',
    fontFamily: 'System',
  },
  cardText: {
    fontSize: 14,
    lineHeight: 21,
    fontFamily: 'System',
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 6,
  },
  valueIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  valueText: {
    flex: 1,
    gap: 1,
  },
  valueTitle: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'System',
  },
  valueDesc: {
    fontSize: 12,
    fontFamily: 'System',
  },
  contactRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  contactButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  contactButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'System',
  },
  socialRow: {
    flexDirection: 'row',
    gap: 12,
  },
  socialButton: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
