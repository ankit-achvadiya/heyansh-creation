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
} from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useApp } from '../lib/context';
import { AdminProductModal } from '../components/AdminProductModal';
import { Product, Category } from '../lib/types';

const ICON_OPTIONS = [
  'shirt', 'color-filter', 'reorder-four', 'sparkles', 'walk',
  'bag-handle', 'diamond', 'snow', 'sunny', 'flower',
  'heart', 'star', 'pricetag', 'glasses', 'ribbon',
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
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [activeTab, setActiveTab] = useState<'products' | 'categories'>('products');

  // Category form state
  const [catModalVisible, setCatModalVisible] = useState(false);
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [catName, setCatName] = useState('');
  const [catColor, setCatColor] = useState(COLOR_OPTIONS[0]);
  const [catIcon, setCatIcon] = useState(ICON_OPTIONS[0]);

  const handleLogin = () => {
    const success = loginAdmin(password);
    if (!success) {
      setLoginError(true);
      setTimeout(() => setLoginError(false), 2000);
    }
    setPassword('');
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setModalVisible(true);
  };

  const handleAdd = () => {
    setEditingProduct(null);
    setModalVisible(true);
  };

  const handleDelete = (product: Product) => {
    Alert.alert(
      'Delete Product',
      `Are you sure you want to delete "${product.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deleteProduct(product.id) },
      ]
    );
  };

  // Category handlers
  const openAddCategory = () => {
    setEditingCat(null);
    setCatName('');
    setCatColor(COLOR_OPTIONS[0]);
    setCatIcon(ICON_OPTIONS[0]);
    setCatModalVisible(true);
  };

  const openEditCategory = (cat: Category) => {
    setEditingCat(cat);
    setCatName(cat.name);
    setCatColor(cat.color);
    setCatIcon(cat.icon);
    setCatModalVisible(true);
  };

  const handleSaveCategory = () => {
    if (!catName.trim()) {
      Alert.alert('Validation Error', 'Category name is required.');
      return;
    }
    if (editingCat) {
      updateCategory({ id: editingCat.id, name: catName.trim(), color: catColor, icon: catIcon });
    } else {
      addCategory({ name: catName.trim(), color: catColor, icon: catIcon });
    }
    setCatModalVisible(false);
  };

  const handleDeleteCategory = (cat: Category) => {
    const productsInCat = products.filter((p) => p.category === cat.name).length;
    Alert.alert(
      'Delete Category',
      `Are you sure you want to delete "${cat.name}"?${productsInCat > 0 ? `\n\n⚠️ ${productsInCat} product(s) are in this category.` : ''}`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deleteCategory(cat.id) },
      ]
    );
  };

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
              android_ripple={{ color: 'rgba(255,255,255,0.2)' }}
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

  const renderProduct = ({ item, index }: { item: Product; index: number }) => {
    const catColor = getCategoryColor(item.category);
    return (
      <Animated.View entering={FadeInDown.delay(index * 50).duration(300)}>
        <View style={[styles.productRow, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Image
            source={{ uri: item.images[0] }}
            style={styles.productImage}
            contentFit="cover"
            transition={200}
          />
          <View style={styles.productInfo}>
            <Animated.Text style={[styles.productBrand, { color: theme.primaryDark }]} numberOfLines={1}>
              {item.brand}
            </Animated.Text>
            <Animated.Text style={[styles.productName, { color: theme.textPrimary }]} numberOfLines={1}>
              {item.name}
            </Animated.Text>
            <View style={styles.productMeta}>
              <View style={[styles.categoryBadge, { backgroundColor: catColor + '20' }]}>
                <Animated.Text style={[styles.categoryBadgeText, { color: catColor }]}>
                  {item.category}
                </Animated.Text>
              </View>
              <Animated.Text style={[styles.productPrice, { color: theme.primaryDark }]}>
                ₹{item.price.toLocaleString('en-IN')}
              </Animated.Text>
            </View>
          </View>
          <View style={styles.productActions}>
            <Pressable
              onPress={() => handleEdit(item)}
              style={[styles.actionButton, { backgroundColor: theme.primaryLight }]}
              hitSlop={4}
            >
              <Ionicons name="create" size={16} color={theme.primaryDark} />
            </Pressable>
            <Pressable
              onPress={() => handleDelete(item)}
              style={[styles.actionButton, { backgroundColor: theme.error + '15' }]}
              hitSlop={4}
            >
              <Ionicons name="trash" size={16} color={theme.error} />
            </Pressable>
          </View>
        </View>
      </Animated.View>
    );
  };

  const renderCategory = ({ item, index }: { item: Category; index: number }) => (
    <Animated.View entering={FadeInDown.delay(index * 50).duration(300)}>
      <View style={[styles.catRow, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={[styles.catIcon, { backgroundColor: item.color + '20' }]}>
          <Ionicons name={item.icon as any} size={18} color={item.color} />
        </View>
        <View style={styles.catInfo}>
          <Animated.Text style={[styles.catName, { color: theme.textPrimary }]}>
            {item.name}
          </Animated.Text>
          <Animated.Text style={[styles.catCount, { color: theme.textSecondary }]}>
            {products.filter((p) => p.category === item.name).length} products
          </Animated.Text>
        </View>
        <View style={styles.catColorDot}>
          <View style={[styles.colorSwatch, { backgroundColor: item.color }]} />
        </View>
        <View style={styles.productActions}>
          <Pressable
            onPress={() => openEditCategory(item)}
            style={[styles.actionButton, { backgroundColor: theme.primaryLight }]}
            hitSlop={4}
          >
            <Ionicons name="create" size={16} color={theme.primaryDark} />
          </Pressable>
          <Pressable
            onPress={() => handleDeleteCategory(item)}
            style={[styles.actionButton, { backgroundColor: theme.error + '15' }]}
            hitSlop={4}
          >
            <Ionicons name="trash" size={16} color={theme.error} />
          </Pressable>
        </View>
      </View>
    </Animated.View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <LinearGradient
        colors={[theme.headerGradientStart, theme.headerGradientEnd] as unknown as string[]}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View>
            <Animated.Text style={[styles.headerTitle, { color: theme.textPrimary }]}>
              Admin Panel
            </Animated.Text>
            <Animated.Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
              {activeTab === 'products' ? `${products.length} products` : `${categories.length} categories`}
            </Animated.Text>
          </View>
          <View style={styles.headerActions}>
            <Pressable
              onPress={activeTab === 'products' ? handleAdd : openAddCategory}
              style={[styles.addButton, { backgroundColor: theme.primaryDark }]}
              android_ripple={{ color: 'rgba(255,255,255,0.2)' }}
            >
              <Ionicons name="add" size={20} color="#FFF" />
              <Animated.Text style={styles.addButtonText}>Add</Animated.Text>
            </Pressable>
            <Pressable
              onPress={logoutAdmin}
              style={[styles.logoutButton, { borderColor: theme.border }]}
              hitSlop={8}
            >
              <Ionicons name="log-out" size={18} color={theme.error} />
            </Pressable>
          </View>
        </View>
      </LinearGradient>

      {/* Tab Switcher */}
      <View style={[styles.tabSwitcher, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Pressable
          style={[styles.tab, activeTab === 'products' && [styles.tabActive, { backgroundColor: theme.primaryDark }]]}
          onPress={() => setActiveTab('products')}
        >
          <Ionicons name="shirt" size={14} color={activeTab === 'products' ? '#FFF' : theme.textSecondary} />
          <Animated.Text style={[styles.tabText, { color: activeTab === 'products' ? '#FFF' : theme.textSecondary }]}>
            Products
          </Animated.Text>
        </Pressable>
        <Pressable
          style={[styles.tab, activeTab === 'categories' && [styles.tabActive, { backgroundColor: theme.primaryDark }]]}
          onPress={() => setActiveTab('categories')}
        >
          <Ionicons name="pricetags" size={14} color={activeTab === 'categories' ? '#FFF' : theme.textSecondary} />
          <Animated.Text style={[styles.tabText, { color: activeTab === 'categories' ? '#FFF' : theme.textSecondary }]}>
            Categories
          </Animated.Text>
        </Pressable>
      </View>

      {activeTab === 'products' ? (
        <FlatList
          data={products}
          keyExtractor={(item) => item.id}
          renderItem={renderProduct}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <FlatList
          data={categories}
          keyExtractor={(item) => item.id}
          renderItem={renderCategory}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      <AdminProductModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        product={editingProduct}
      />

      {/* Category Modal */}
      <KeyboardAvoidingView>
        {catModalVisible && (
          <View style={styles.catModalOverlay}>
            <Pressable style={styles.catModalBackdrop} onPress={() => setCatModalVisible(false)} />
            <View style={[styles.catModal, { backgroundColor: theme.background }]}>
              <View style={[styles.catModalHeader, { borderBottomColor: theme.border }]}>
                <Pressable onPress={() => setCatModalVisible(false)} hitSlop={8}>
                  <Ionicons name="close" size={24} color={theme.textPrimary} />
                </Pressable>
                <Animated.Text style={[styles.catModalTitle, { color: theme.textPrimary }]}>
                  {editingCat ? 'Edit Category' : 'Add Category'}
                </Animated.Text>
                <Pressable onPress={handleSaveCategory} hitSlop={8}>
                  <Ionicons name="checkmark" size={24} color={theme.primaryDark} />
                </Pressable>
              </View>

              <ScrollView style={styles.catModalForm} showsVerticalScrollIndicator={false}>
                <View style={styles.field}>
                  <Animated.Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>
                    Category Name *
                  </Animated.Text>
                  <TextInput
                    style={[styles.fieldInput, { color: theme.textPrimary, backgroundColor: theme.surface, borderColor: theme.border }]}
                    value={catName}
                    onChangeText={setCatName}
                    placeholder="e.g. Ethnic Wear"
                    placeholderTextColor={theme.textTertiary}
                  />
                </View>

                <View style={styles.field}>
                  <Animated.Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>
                    Color
                  </Animated.Text>
                  <View style={styles.colorGrid}>
                    {COLOR_OPTIONS.map((c) => (
                      <Pressable
                        key={c}
                        onPress={() => setCatColor(c)}
                        style={[
                          styles.colorOption,
                          { backgroundColor: c },
                          catColor === c && styles.colorOptionSelected,
                        ]}
                      >
                        {catColor === c && (
                          <Ionicons name="checkmark" size={16} color="#FFF" />
                        )}
                      </Pressable>
                    ))}
                  </View>
                </View>

                <View style={styles.field}>
                  <Animated.Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>
                    Icon
                  </Animated.Text>
                  <View style={styles.iconGrid}>
                    {ICON_OPTIONS.map((ic) => (
                      <Pressable
                        key={ic}
                        onPress={() => setCatIcon(ic)}
                        style={[
                          styles.iconOption,
                          { backgroundColor: catIcon === ic ? theme.primaryLight : theme.surface, borderColor: catIcon === ic ? theme.primaryDark : theme.border },
                        ]}
                      >
                        <Ionicons name={ic as any} size={18} color={catIcon === ic ? theme.primaryDark : theme.textSecondary} />
                      </Pressable>
                    ))}
                  </View>
                </View>

                {/* Preview */}
                <View style={styles.field}>
                  <Animated.Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>
                    Preview
                  </Animated.Text>
                  <View style={[styles.previewChip, { backgroundColor: catColor }]}>
                    <Ionicons name={catIcon as any} size={14} color="#FFF" />
                    <Animated.Text style={styles.previewText}>
                      {catName || 'Category Name'}
                    </Animated.Text>
                  </View>
                </View>

                <View style={{ height: 30 }} />
              </ScrollView>
            </View>
          </View>
        )}
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loginContainer: {
    flex: 1,
  },
  loginGradient: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  loginContent: {
    alignItems: 'center',
  },
  lockIcon: {
    width: 72,
    height: 72,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  loginTitle: {
    fontSize: 24,
    fontWeight: '800',
    fontFamily: 'System',
  },
  loginSubtitle: {
    fontSize: 14,
    fontWeight: '500',
    marginTop: 6,
    fontFamily: 'System',
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginTop: 24,
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 14,
    borderWidth: 1.5,
    gap: 10,
  },
  passwordInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 12,
    fontFamily: 'System',
  },
  errorText: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 8,
    fontFamily: 'System',
  },
  loginButton: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 16,
  },
  loginButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
    fontFamily: 'System',
  },
  hint: {
    fontSize: 12,
    marginTop: 12,
    fontFamily: 'System',
  },
  header: {
    paddingTop: 50,
    paddingBottom: 16,
    paddingHorizontal: 16,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    fontFamily: 'System',
  },
  headerSubtitle: {
    fontSize: 13,
    fontWeight: '500',
    marginTop: 2,
    fontFamily: 'System',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    gap: 6,
  },
  addButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '700',
    fontFamily: 'System',
  },
  logoutButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabSwitcher: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 4,
    borderRadius: 12,
    borderWidth: 1.5,
    padding: 3,
    gap: 3,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 10,
    gap: 6,
  },
  tabActive: {
    // backgroundColor set inline
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: 'System',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 24,
    gap: 10,
  },
  productRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
  },
  productImage: {
    width: 56,
    height: 56,
    borderRadius: 12,
  },
  productInfo: {
    flex: 1,
    gap: 2,
  },
  productBrand: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    fontFamily: 'System',
  },
  productName: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'System',
  },
  productMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  categoryBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    fontFamily: 'System',
  },
  productPrice: {
    fontSize: 14,
    fontWeight: '700',
    fontFamily: 'System',
  },
  productActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Category row styles
  catRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 14,
    borderWidth: 1,
    gap: 10,
  },
  catIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catInfo: {
    flex: 1,
    gap: 1,
  },
  catName: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'System',
  },
  catCount: {
    fontSize: 11,
    fontFamily: 'System',
  },
  catColorDot: {
    marginRight: 4,
  },
  colorSwatch: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  // Category modal
  catModalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 100,
  },
  catModalBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  catModal: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    maxHeight: '80%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
  },
  catModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  catModalTitle: {
    fontSize: 17,
    fontWeight: '700',
    fontFamily: 'System',
  },
  catModalForm: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  field: {
    marginBottom: 16,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    fontFamily: 'System',
  },
  fieldInput: {
    fontSize: 15,
    borderRadius: 12,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: 'System',
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  colorOption: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorOptionSelected: {
    borderWidth: 3,
    borderColor: '#2D2D3A',
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  iconOption: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewChip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 5,
  },
  previewText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'System',
  },
});
