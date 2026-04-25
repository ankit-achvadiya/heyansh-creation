import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  StyleSheet,
  Modal,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import Animated, { SlideInUp } from 'react-native-reanimated';
import { useApp } from '../lib/context';
import { Product, CategoryType } from '../lib/types';

interface AdminProductModalProps {
  visible: boolean;
  onClose: () => void;
  product?: Product | null;
}

export function AdminProductModal({ visible, onClose, product }: AdminProductModalProps) {
  const { theme, addProduct, updateProduct, categories } = useApp();
  const isEditing = !!product;

  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [price, setPrice] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<CategoryType>(categories[0]?.name || '');
  const [tags, setTags] = useState('');
  const [images, setImages] = useState('');

  useEffect(() => {
    if (product) {
      setName(product.name);
      setBrand(product.brand);
      setPrice(product.price.toString());
      setOriginalPrice(product.originalPrice?.toString() || '');
      setDescription(product.description);
      setCategory(product.category);
      setTags(product.tags.join(', '));
      setImages(product.images.join(', '));
    } else {
      setName('');
      setBrand('');
      setPrice('');
      setOriginalPrice('');
      setDescription('');
      setCategory(categories[0]?.name || '');
      setTags('');
      setImages('');
    }
  }, [product, visible, categories]);

  const handleSave = () => {
    if (!name.trim() || !brand.trim() || !price.trim()) {
      Alert.alert('Validation Error', 'Name, brand, and price are required.');
      return;
    }

    const productData = {
      name: name.trim(),
      brand: brand.trim(),
      price: parseFloat(price),
      originalPrice: originalPrice ? parseFloat(originalPrice) : undefined,
      description: description.trim(),
      category,
      tags: tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      images: images
        .split(',')
        .map((i) => i.trim())
        .filter(Boolean),
      isTrending: product?.isTrending || false,
      rating: product?.rating,
      reviews: product?.reviews,
    };

    if (isEditing && product) {
      updateProduct({ ...productData, id: product.id });
    } else {
      addProduct({
        ...productData,
        images:
          productData.images.length > 0
            ? productData.images
            : ['https://picsum.photos/seed/new-product/400/500'],
      });
    }
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <KeyboardAvoidingView
        style={[styles.modal, { backgroundColor: theme.background }]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Animated.View entering={SlideInUp.duration(300)} style={styles.header}>
          <Pressable onPress={onClose} hitSlop={8}>
            <Ionicons name="close" size={24} color={theme.textPrimary} />
          </Pressable>
          <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>
            {isEditing ? 'Edit Product' : 'Add Product'}
          </Text>
          <Pressable onPress={handleSave} hitSlop={8}>
            <Ionicons name="checkmark" size={24} color={theme.primaryDark} />
          </Pressable>
        </Animated.View>

        <ScrollView style={styles.form} showsVerticalScrollIndicator={false}>
          <View style={styles.field}>
            <Text style={[styles.label, { color: theme.textSecondary }]}>Product Name *</Text>
            <TextInput
              style={[styles.input, { color: theme.textPrimary, backgroundColor: theme.surface, borderColor: theme.border }]}
              value={name}
              onChangeText={setName}
              placeholder="e.g. Silk Wrap Dress"
              placeholderTextColor={theme.textTertiary}
            />
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { color: theme.textSecondary }]}>Brand *</Text>
            <TextInput
              style={[styles.input, { color: theme.textPrimary, backgroundColor: theme.surface, borderColor: theme.border }]}
              value={brand}
              onChangeText={setBrand}
              placeholder="e.g. Heyansh Creation"
              placeholderTextColor={theme.textTertiary}
            />
          </View>

          <View style={styles.row}>
            <View style={[styles.field, { flex: 1 }]}>
              <Text style={[styles.label, { color: theme.textSecondary }]}>Price (₹) *</Text>
              <TextInput
                style={[styles.input, { color: theme.textPrimary, backgroundColor: theme.surface, borderColor: theme.border }]}
                value={price}
                onChangeText={setPrice}
                placeholder="1899"
                placeholderTextColor={theme.textTertiary}
                keyboardType="decimal-pad"
              />
            </View>
            <View style={{ width: 12 }} />
            <View style={[styles.field, { flex: 1 }]}>
              <Text style={[styles.label, { color: theme.textSecondary }]}>Original Price (₹)</Text>
              <TextInput
                style={[styles.input, { color: theme.textPrimary, backgroundColor: theme.surface, borderColor: theme.border }]}
                value={originalPrice}
                onChangeText={setOriginalPrice}
                placeholder="2499"
                placeholderTextColor={theme.textTertiary}
                keyboardType="decimal-pad"
              />
            </View>
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { color: theme.textSecondary }]}>Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryRow}>
              {categories.map((cat) => (
                <Pressable
                  key={cat.id}
                  onPress={() => setCategory(cat.name)}
                  style={[
                    styles.categoryChip,
                    {
                      backgroundColor: category === cat.name ? cat.color : theme.surface,
                      borderColor: category === cat.name ? cat.color : theme.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.categoryChipText,
                      { color: category === cat.name ? '#FFF' : theme.textPrimary },
                    ]}
                  >
                    {cat.name}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { color: theme.textSecondary }]}>Description</Text>
            <TextInput
              style={[
                styles.input,
                styles.textArea,
                { color: theme.textPrimary, backgroundColor: theme.surface, borderColor: theme.border },
              ]}
              value={description}
              onChangeText={setDescription}
              placeholder="Product description..."
              placeholderTextColor={theme.textTertiary}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { color: theme.textSecondary }]}>Tags (comma-separated)</Text>
            <TextInput
              style={[styles.input, { color: theme.textPrimary, backgroundColor: theme.surface, borderColor: theme.border }]}
              value={tags}
              onChangeText={setTags}
              placeholder="silk, elegant, midi"
              placeholderTextColor={theme.textTertiary}
            />
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { color: theme.textSecondary }]}>Image URLs (comma-separated)</Text>
            <TextInput
              style={[
                styles.input,
                styles.textArea,
                { color: theme.textPrimary, backgroundColor: theme.surface, borderColor: theme.border },
              ]}
              value={images}
              onChangeText={setImages}
              placeholder="https://picsum.photos/seed/my-img/400/500"
              placeholderTextColor={theme.textTertiary}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modal: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E0E0E0',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    fontFamily: 'System',
  },
  form: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  field: {
    marginBottom: 16,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    fontFamily: 'System',
  },
  input: {
    fontSize: 15,
    borderRadius: 12,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: 'System',
  },
  textArea: {
    minHeight: 80,
    paddingTop: 12,
  },
  row: {
    flexDirection: 'row',
  },
  categoryRow: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 4,
  },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1.5,
  },
  categoryChipText: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'System',
  },
});
