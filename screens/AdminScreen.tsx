import React, { useState } from 'react';
import {
  View,
  FlatList,
  Pressable,
  StyleSheet,
  Alert,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Modal,
  Text,
} from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useApp } from '../lib/context';
import { AdminProductModal } from '../components/AdminProductModal';
import { Product, Category } from '../lib/types';

const ICON_OPTIONS: { key: string; label: string }[] = [
  { key: 'shirt', label: 'Shirt' },
  { key: 'color-filter', label: 'Top' },
  { key: 'reorder-four', label: 'Bars' },
  { key: 'sparkles', label: 'Sparkle' },
  { key: 'walk', label: 'Walk' },
  { key: 'bag-handle', label: 'Bag' },
  { key: 'diamond', label: 'Gem' },
  { key: 'snow', label: 'Snow' },
  { key: 'sunny', label: 'Sun' },
  { key: 'flower', label: 'Flower' },
  { key: 'heart', label: 'Heart' },
  { key: 'star', label: 'Star' },
  { key: 'pricetag', label: 'Tag' },
  { key: 'glasses', label: 'Glasses' },
  { key: 'ribbon', label: 'Ribbon' },
];

const COLOR_OPTIONS = [
  '#F5A0C0', '#A0D8EF', '#B8E8C8', '#F0D0A0', '#D4B8E8',
  '#F5C6AA', '#FFE0A0', '#A0C8E0', '#E8A0BF', '#C9B8E8',
  '#F0B8D0', '#A0E8D0', '#E8D0A0', '#B8C8E8', '#D0A0E8',
];

export function AdminScreen() {
  const {
    theme, products, deleteProduct, isAdmin, loginAdmin, logoutAdmin,
    categories, addCategory, updateCategory, deleteCategory, getCategoryColor,
  } = useApp();

  // Login state
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState(false);

  // Product modal state
  const [productModalVisible, setProductModalVisible] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Tab state
  const [activeTab, setActiveTab] = useState<'products' | 'categories'>('products');

  // Category modal state
  const [catModalVisible, setCatModalVisible] = useState(false);
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [editingCatOldName, setEditingCatOldName] = useState('');
  const [catName, setCatName] = useState('');
  const [catColor, setCatColor] = useState(COLOR_OPTIONS[0]);
  const [catIcon, setCatIcon] = useState(ICON_OPTIONS[0].key);

  // ─── LOGIN ────────────────────────────────────────────────
  const handleLogin = () => {
    const success = loginAdmin(password);
    if (!success) {
      setLoginError(true);
      setTimeout(() => setLoginError(false), 2000);
    }
    setPassword('');
  };

  // ─── PRODUCT CRUD ─────────────────────────────────────────
  const handleAddProduct = () => {
    setEditingProduct(null);
    setProductModalVisible(true);
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setProductModalVisible(true);
  };

  const handleDeleteProduct = (product: Product) => {
    Alert.alert(
      'Delete Product',
      `Are you sure you want to delete "${product.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deleteProduct(product.id) },
      ]
    );
  };

  // ─── CATEGORY CRUD ────────────────────────────────────────
  const openAddCategory = () => {
    setEditingCat(null);
    setEditingCatOldName('');
    setCatName('');
    setCatColor(COLOR_OPTIONS[0]);
    setCatIcon(ICON_OPTIONS[0].key);
    setCatModalVisible(true);
  };

  const openEditCategory = (cat: Category) => {
    setEditingCat(cat);
    setEditingCatOldName(cat.name); // save the old name for cascade update
    setCatName(cat.name);
    setCatColor(cat.color);
    setCatIcon(cat.icon);
    setCatModalVisible(true);
  };

  const handleSaveCategory = () => {
    const trimmedName = catName.trim();

    if (!trimmedName) {
      Alert.alert('Validation Error', 'Category name is required.');
      return;
    }

    // Check for duplicate name (skip if editing the same category)
    const duplicate = categories.find(
      (c) => c.name.toLowerCase() === trimmedName.toLowerCase() && c.id !== editingCat?.id
    );
    if (duplicate) {
      Alert.alert('Duplicate', `A category named "${trimmedName}" already exists.`);
      return;
    }

    if (editingCat) {
      // UPDATE existing category — pass old name so products can be cascade-updated
      updateCategory(editingCatOldName, {
        id: editingCat.id,
        name: trimmedName,
        color: catColor,
        icon: catIcon,
      });
    } else {
      // ADD new category
      addCategory({ name: trimmedName, color: catColor, icon: catIcon });
    }

    // Close modal and go back to category list immediately
    setCatModalVisible(false);
    setEditingCat(null);
    setEditingCatOldName('');
    setActiveTab('categories');
  };

  const handleDeleteCategory = (cat: Category) => {
    const productsInCat = products.filter((p) => p.category === cat.name).length;
    const msg = productsInCat > 0
      ? `Are you sure you want to delete "${cat.name}"?\n\n⚠️ ${productsInCat} product(s) are in this category. They will become uncategorized.`
      : `Are you sure you want to delete "${cat.name}"?`;

    Alert.alert('Delete Category', msg, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteCategory(cat.id);
          // Close modal if open and go back to category list
          setCatModalVisible(false);
          setEditingCat(null);
          setEditingCatOldName('');
          setActiveTab('categories');
        },
      },
    ]);
  };

  const closeCatModal = () => {
    setCatModalVisible(false);
    setEditingCat(null);
    setEditingCatOldName('');
  };

  // ─── LOGIN SCREEN ─────────────────────────────────────────
  if (!isAdmin) {
    return (
      <KeyboardAvoidingView
        style={[styles.loginContainer, { backgroundColor: theme.background }]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <LinearGradient
          colors={[theme.headerGradientStart, theme.headerGradientEnd] as unknown as string[]}
          style={styles.loginGradient}
        >
          <Animated.View entering={FadeInDown.duration(500)} style={styles.loginContent}>
            <View style={[styles.lockIcon, { backgroundColor: theme.primary + '20' }]}>
              <Ionicons name="lock-closed" size={32} color={theme.primaryDark} />
            </View>
            <Animated.Text style={[styles.loginTitle, { color: theme.textPrimary }]}>
              Admin Dashboard
            </Animated.Text>
            <Animated.Text style={[styles.loginSubtitle, { color: theme.textSecondary }]}>
              Enter password to manage products
            </Animated.Text>

            <View
              style={[
                styles.passwordContainer,
                {
                  backgroundColor: theme.surface,
                  borderColor: loginError ? theme.error : theme.border,
                },
              ]}
            >
              <Ionicons name="key" size={18} color={theme.textTertiary} />
              <TextInput
                style={[styles.passwordInput, { color: theme.textPrimary }]}
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  setLoginError(false);
                }}
                placeholder="Enter password"
                placeholderTextColor={theme.textTertiary}
                secureTextEntry={!showPassword}
                returnKeyType="go"
                onSubmitEditing={handleLogin}
              />
              <Pressable onPress={() => setShowPassword(!showPassword)} hitSlop={8}>
                <Ionicons
                  name={showPassword ? 'eye-off' : 'eye'}
                  size={18}
                  color={theme.textTertiary}
                />
              </Pressable>
            </View>

            {loginError && (
              <Animated.Text entering={FadeInUp.duration(300)} style={[styles.errorText, { color: theme.error }]}>
                Incorrect password. Try again.
              </Animated.Text>
            )}

            <Pressable
              style={[styles.loginButton, { backgroundColor: theme.primaryDark }]}
              onPress={handleLogin}
            >
              <Animated.Text style={styles.loginButtonText}>Unlock Dashboard</Animated.Text>
            </Pressable>

            <Animated.Text style={[styles.hint, { color: theme.textTertiary }]}>
              Hint: admin123
            </Animated.Text>
          </Animated.View>
        </LinearGradient>
      </KeyboardAvoidingView>
    );
  }

  // ─── ADMIN DASHBOARD ──────────────────────────────────────
  const renderProductItem = ({ item }: { item: Product; index: number }) => {
    const catColor = getCategoryColor(item.category);
    return (
      <View style={[styles.productRow, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Image
          source={{ uri: item.images[0] }}
          style={styles.productImage}
          contentFit="cover"
          transition={200}
        />
        <View style={styles.productInfo}>
          <Text style={[styles.productBrand, { color: theme.primaryDark }]} numberOfLines={1}>
            {item.brand}
          </Text>
          <Text style={[styles.productName, { color: theme.textPrimary }]} numberOfLines={1}>
            {item.name}
          </Text>
          <View style={styles.productMeta}>
            <View style={[styles.categoryBadge, { backgroundColor: catColor + '20' }]}>
              <Text style={[styles.categoryBadgeText, { color: catColor }]}>
                {item.category}
              </Text>
            </View>
            <Text style={[styles.productPrice, { color: theme.primaryDark }]}>
              ₹{item.price.toLocaleString('en-IN')}
            </Text>
          </View>
        </View>
        <View style={styles.rowActions}>
          <Pressable
            onPress={() => handleEditProduct(item)}
            style={[styles.actionBtn, { backgroundColor: theme.primaryLight }]}
          >
            <Ionicons name="create" size={16} color={theme.primaryDark} />
          </Pressable>
          <Pressable
            onPress={() => handleDeleteProduct(item)}
            style={[styles.actionBtn, { backgroundColor: theme.error + '15' }]}
          >
            <Ionicons name="trash" size={16} color={theme.error} />
          </Pressable>
        </View>
      </View>
    );
  };

  const renderCategoryItem = ({ item }: { item: Category; index: number }) => (
    <View style={[styles.catRow, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <View style={[styles.catIconBox, { backgroundColor: item.color + '20' }]}>
        <Ionicons name={item.icon as any} size={18} color={item.color} />
      </View>
      <View style={styles.catInfo}>
        <Text style={[styles.catName, { color: theme.textPrimary }]}>
          {item.name}
        </Text>
        <Text style={[styles.catCount, { color: theme.textSecondary }]}>
          {products.filter((p) => p.category === item.name).length} products
        </Text>
      </View>
      <View style={[styles.colorDot, { backgroundColor: item.color }]} />
      <View style={styles.rowActions}>
        <Pressable
          onPress={() => openEditCategory(item)}
          style={[styles.actionBtn, { backgroundColor: theme.primaryLight }]}
        >
          <Ionicons name="create" size={16} color={theme.primaryDark} />
        </Pressable>
        <Pressable
          onPress={() => handleDeleteCategory(item)}
          style={[styles.actionBtn, { backgroundColor: theme.error + '15' }]}
        >
          <Ionicons name="trash" size={16} color={theme.error} />
        </Pressable>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <LinearGradient
        colors={[theme.headerGradientStart, theme.headerGradientEnd] as unknown as string[]}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View>
            <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>
              Admin Panel
            </Text>
            <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
              {activeTab === 'products'
                ? `${products.length} products`
                : `${categories.length} categories`}
            </Text>
          </View>
          <View style={styles.headerActions}>
            <Pressable
              onPress={activeTab === 'products' ? handleAddProduct : openAddCategory}
              style={[styles.addButton, { backgroundColor: theme.primaryDark }]}
            >
              <Ionicons name="add" size={20} color="#FFF" />
              <Text style={styles.addButtonText}>
                {activeTab === 'products' ? 'Add Product' : 'Add Category'}
              </Text>
            </Pressable>
            <Pressable
              onPress={logoutAdmin}
              style={[styles.logoutButton, { borderColor: theme.border }]}
            >
              <Ionicons name="log-out" size={18} color={theme.error} />
            </Pressable>
          </View>
        </View>
      </LinearGradient>

      {/* Tab Switcher */}
      <View style={[styles.tabSwitcher, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Pressable
          style={[
            styles.tab,
            activeTab === 'products' && { backgroundColor: theme.primaryDark },
          ]}
          onPress={() => setActiveTab('products')}
        >
          <Ionicons name="shirt" size={14} color={activeTab === 'products' ? '#FFF' : theme.textSecondary} />
          <Text style={[styles.tabText, { color: activeTab === 'products' ? '#FFF' : theme.textSecondary }]}>
            Products
          </Text>
        </Pressable>
        <Pressable
          style={[
            styles.tab,
            activeTab === 'categories' && { backgroundColor: theme.primaryDark },
          ]}
          onPress={() => setActiveTab('categories')}
        >
          <Ionicons name="pricetags" size={14} color={activeTab === 'categories' ? '#FFF' : theme.textSecondary} />
          <Text style={[styles.tabText, { color: activeTab === 'categories' ? '#FFF' : theme.textSecondary }]}>
            Categories
          </Text>
        </Pressable>
      </View>

      {/* List */}
      {activeTab === 'products' ? (
        <FlatList
          data={products}
          keyExtractor={(item) => item.id}
          renderItem={renderProductItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <FlatList
          data={categories}
          keyExtractor={(item) => item.id}
          renderItem={renderCategoryItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Product Modal */}
      <AdminProductModal
        visible={productModalVisible}
        onClose={() => {
          setProductModalVisible(false);
          setEditingProduct(null);
        }}
        product={editingProduct}
      />

      {/* ── Category Modal ── */}
      <Modal
        visible={catModalVisible}
        animationType="slide"
        onRequestClose={closeCatModal}
      >
        <View style={[styles.catModal, { backgroundColor: theme.background }]}>
          {/* Modal Header */}
          <View style={[styles.catModalHeader, { borderBottomColor: theme.border }]}>
            <Pressable onPress={closeCatModal} hitSlop={12} style={styles.headerBtn}>
              <Ionicons name="close" size={24} color={theme.textPrimary} />
            </Pressable>
            <Text style={[styles.catModalTitle, { color: theme.textPrimary }]}>
              {editingCat ? 'Edit Category' : 'New Category'}
            </Text>
            <Pressable onPress={handleSaveCategory} hitSlop={12} style={styles.headerBtn}>
              <Ionicons name="checkmark-circle" size={26} color={theme.primaryDark} />
            </Pressable>
          </View>

          <ScrollView
            style={styles.catForm}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Category Name */}
            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>
                Category Name *
              </Text>
              <TextInput
                style={[
                  styles.fieldInput,
                  { color: theme.textPrimary, backgroundColor: theme.surface, borderColor: theme.border },
                ]}
                value={catName}
                onChangeText={setCatName}
                placeholder="e.g. Ethnic Wear"
                placeholderTextColor={theme.textTertiary}
                autoFocus={true}
                returnKeyType="done"
              />
            </View>

            {/* Color Picker */}
            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>
                Color
              </Text>
              <View style={styles.colorGrid}>
                {COLOR_OPTIONS.map((c) => {
                  const selected = catColor === c;
                  return (
                    <Pressable
                      key={c}
                      onPress={() => setCatColor(c)}
                      style={[
                        styles.colorCircle,
                        { backgroundColor: c },
                        selected && styles.colorCircleSelected,
                      ]}
                    >
                      {selected && <Ionicons name="checkmark" size={16} color="#FFF" />}
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Icon Picker */}
            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>
                Icon
              </Text>
              <View style={styles.iconGrid}>
                {ICON_OPTIONS.map((opt) => {
                  const selected = catIcon === opt.key;
                  return (
                    <Pressable
                      key={opt.key}
                      onPress={() => setCatIcon(opt.key)}
                      style={[
                        styles.iconBox,
                        {
                          backgroundColor: selected ? theme.primaryLight : theme.surface,
                          borderColor: selected ? theme.primaryDark : theme.border,
                        },
                      ]}
                    >
                      <Ionicons
                        name={opt.key as any}
                        size={20}
                        color={selected ? theme.primaryDark : theme.textSecondary}
                      />
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Live Preview */}
            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>
                Preview
              </Text>
              <View style={[styles.previewChip, { backgroundColor: catColor }]}>
                <Ionicons name={catIcon as any} size={14} color="#FFF" />
                <Text style={styles.previewChipText}>
                  {catName || 'Category Name'}
                </Text>
              </View>
            </View>

            {/* Save Button */}
            <Pressable
              style={[styles.saveBtn, { backgroundColor: theme.primaryDark }]}
              onPress={handleSaveCategory}
            >
              <Ionicons name={editingCat ? 'save' : 'add-circle'} size={20} color="#FFF" />
              <Text style={styles.saveBtnText}>
                {editingCat ? 'Update Category' : 'Create Category'}
              </Text>
            </Pressable>

            {/* Delete Button (only when editing) */}
            {editingCat && (
              <Pressable
                style={[styles.deleteBtn, { borderColor: theme.error }]}
                onPress={() => {
                  handleDeleteCategory(editingCat);
                }}
              >
                <Ionicons name="trash-outline" size={18} color={theme.error} />
                <Text style={[styles.deleteBtnText, { color: theme.error }]}>
                  Delete Category
                </Text>
              </Pressable>
            )}

            <View style={{ height: 50 }} />
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  // ── Login ──
  loginContainer: { flex: 1 },
  loginGradient: { flex: 1, justifyContent: 'center', paddingHorizontal: 24 },
  loginContent: { alignItems: 'center' },
  lockIcon: {
    width: 72, height: 72, borderRadius: 24,
    alignItems: 'center', justifyContent: 'center', marginBottom: 20,
  },
  loginTitle: { fontSize: 24, fontWeight: '800' },
  loginSubtitle: { fontSize: 14, fontWeight: '500', marginTop: 6 },
  passwordContainer: {
    flexDirection: 'row', alignItems: 'center', width: '100%',
    marginTop: 24, paddingHorizontal: 14, paddingVertical: 4,
    borderRadius: 14, borderWidth: 1.5, gap: 10,
  },
  passwordInput: { flex: 1, fontSize: 15, paddingVertical: 12 },
  errorText: { fontSize: 13, fontWeight: '600', marginTop: 8 },
  loginButton: {
    width: '100%', paddingVertical: 14, borderRadius: 14,
    alignItems: 'center', marginTop: 16,
  },
  loginButtonText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  hint: { fontSize: 12, marginTop: 12 },

  // ── Header ──
  header: { paddingTop: 50, paddingBottom: 16, paddingHorizontal: 16 },
  headerContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerTitle: { fontSize: 24, fontWeight: '800' },
  headerSubtitle: { fontSize: 13, fontWeight: '500', marginTop: 2 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  addButton: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, gap: 6,
  },
  addButtonText: { color: '#FFF', fontSize: 14, fontWeight: '700' },
  logoutButton: {
    width: 38, height: 38, borderRadius: 12, borderWidth: 1.5,
    alignItems: 'center', justifyContent: 'center',
  },

  // ── Tabs ──
  tabSwitcher: {
    flexDirection: 'row', marginHorizontal: 16, marginTop: 8, marginBottom: 4,
    borderRadius: 12, borderWidth: 1.5, padding: 3, gap: 3,
  },
  tab: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 8, borderRadius: 10, gap: 6,
  },
  tabText: { fontSize: 13, fontWeight: '600' },

  // ── List ──
  listContent: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 24, gap: 10 },

  // ── Product Row ──
  productRow: {
    flexDirection: 'row', alignItems: 'center', padding: 10,
    borderRadius: 14, borderWidth: 1, gap: 12,
  },
  productImage: { width: 56, height: 56, borderRadius: 12 },
  productInfo: { flex: 1, gap: 2 },
  productBrand: {
    fontSize: 10, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.8,
  },
  productName: { fontSize: 14, fontWeight: '600' },
  productMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 2 },
  categoryBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  categoryBadgeText: { fontSize: 10, fontWeight: '600' },
  productPrice: { fontSize: 14, fontWeight: '700' },

  // ── Shared Actions ──
  rowActions: { flexDirection: 'row', gap: 8 },
  actionBtn: {
    width: 34, height: 34, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },

  // ── Category Row ──
  catRow: {
    flexDirection: 'row', alignItems: 'center', padding: 10,
    borderRadius: 14, borderWidth: 1, gap: 10,
  },
  catIconBox: {
    width: 40, height: 40, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  catInfo: { flex: 1, gap: 1 },
  catName: { fontSize: 14, fontWeight: '600' },
  catCount: { fontSize: 11 },
  colorDot: { width: 16, height: 16, borderRadius: 8 },

  // ── Category Modal ──
  catModal: { flex: 1 },
  catModalHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerBtn: { padding: 4 },
  catModalTitle: { fontSize: 17, fontWeight: '700' },
  catForm: { flex: 1, paddingHorizontal: 16, paddingTop: 16 },
  fieldGroup: { marginBottom: 24 },
  fieldLabel: {
    fontSize: 12, fontWeight: '700', marginBottom: 8,
    textTransform: 'uppercase', letterSpacing: 0.8,
  },
  fieldInput: {
    fontSize: 15, borderRadius: 12, borderWidth: 1.5,
    paddingHorizontal: 14, paddingVertical: 12,
  },

  // Color grid
  colorGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  colorCircle: {
    width: 40, height: 40, borderRadius: 20,
    alignItems: 'center', justifyContent: 'center',
  },
  colorCircleSelected: {
    borderWidth: 3, borderColor: '#2D2D3A',
    transform: [{ scale: 1.1 }],
  },

  // Icon grid
  iconGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  iconBox: {
    width: 44, height: 44, borderRadius: 12, borderWidth: 1.5,
    alignItems: 'center', justifyContent: 'center',
  },

  // Preview chip
  previewChip: {
    flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start',
    paddingHorizontal: 16, paddingVertical: 9, borderRadius: 20, gap: 6,
  },
  previewChipText: { color: '#FFF', fontSize: 13, fontWeight: '600' },

  // Buttons
  saveBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 14, borderRadius: 14, gap: 8, marginTop: 4,
  },
  saveBtnText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  deleteBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 13, borderRadius: 14, gap: 8, marginTop: 12,
    borderWidth: 1.5,
  },
  deleteBtnText: { fontSize: 15, fontWeight: '600' },
});
