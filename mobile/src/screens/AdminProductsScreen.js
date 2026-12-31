import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  Image,
  FlatList,
  TouchableOpacity,
  Modal,
  TextInput,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
  RefreshControl,
  Keyboard,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';
import { CATEGORIES, formatDZD } from '../constants/catalog';
import { resolveProductImage } from '../utils/productImages';
import { productAPI, orderAPI, authAPI } from '../api/services';
import { fetchProducts } from '../store/productsSlice';

const ADMIN_CATEGORIES = CATEGORIES.filter((c) => c.id !== 'all');
const ORDER_STATUSES = [
  'En attente',
  'Confirmée',
  'En cours de livraison',
  'Livrée',
  'Annulée',
];

const DASHBOARD_TABS = [
  { id: 'overview', label: 'Aperçu', icon: 'stats-chart' },
  { id: 'products', label: 'Produits', icon: 'cube' },
  { id: 'orders', label: 'Commandes', icon: 'bag-handle' },
  { id: 'users', label: 'Clients', icon: 'people' },
];

export default function AdminProductsScreen() {
  const dispatch = useDispatch();
  const products = useSelector((state) => state.products.items);

  const [activeTab, setActiveTab] = useState('overview');
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  const [productSearch, setProductSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [name, setName] = useState('');
  const [category, setCategory] = useState('fruits-rouges');
  const [price, setPrice] = useState('850');
  const [stock, setStock] = useState('25');
  const [imageUrl, setImageUrl] = useState('');
  const [pickingImage, setPickingImage] = useState(false);
  const [description, setDescription] = useState('');
  const [calories, setCalories] = useState('');
  const [vitamineC, setVitamineC] = useState('');
  const [sucre, setSucre] = useState('');
  const [fibres, setFibres] = useState('');
  const [prepTip, setPrepTip] = useState('');
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const onShow = Keyboard.addListener(showEvent, (e) => {
      setKeyboardHeight(e?.endCoordinates?.height || 0);
    });
    const onHide = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
    });
    return () => {
      onShow.remove();
      onHide.remove();
    };
  }, []);

  const loadAdminData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [ordersRes, usersRes] = await Promise.all([
        orderAPI.getAll().catch(() => []),
        authAPI.getUsers().catch(() => []),
      ]);
      if (Array.isArray(ordersRes)) setOrders(ordersRes);
      if (Array.isArray(usersRes)) setUsers(usersRes);
      dispatch(fetchProducts({ silentRefresh: true }));
    } finally {
      setLoadingData(false);
    }
  }, [dispatch]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const kpis = useMemo(() => {
    const totalRevenue = orders.reduce(
      (sum, o) => sum + (Number(o.totalAmount) || 0),
      0
    );
    const pendingCount = orders.filter((o) => o.status === 'En attente').length;
    const lowStockItems = products.filter(
      (p) => Number(p.stock ?? p.stockCount ?? 0) < 20
    );
    return {
      totalRevenue,
      totalOrders: orders.length,
      pendingCount,
      totalProducts: products.length,
      lowStockItems,
      totalUsers: users.length,
    };
  }, [orders, products, users]);

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        (p.name || '').toLowerCase().includes(q) ||
        (p.categoryName || p.category || '').toLowerCase().includes(q)
    );
  }, [products, productSearch]);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setCategory('fruits-rouges');
    setPrice('850');
    setStock('25');
    setImageUrl('');
    setDescription('');
    setCalories('');
    setVitamineC('');
    setSucre('');
    setFibres('');
    setPrepTip('');
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setName(item.name || '');
    setCategory(item.category || 'fruits-rouges');
    setPrice(String(item.price || ''));
    setStock(String(item.stock ?? item.stockCount ?? 10));
    setImageUrl(item.imageUrl || item.image || '');
    setDescription(item.description || '');
    setCalories(item.nutrition?.calories || '');
    setVitamineC(item.nutrition?.vitamineC || '');
    setSucre(item.nutrition?.sucre || '');
    setFibres(item.nutrition?.fibres || '');
    setPrepTip(item.prepTip || '');
    setFormError('');
    setModalOpen(true);
  };

  const handlePickImageFromDevice = async () => {
    setFormError('');
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setFormError(
          "Permission d'accès aux photos refusée. Autorisez l'accès dans les paramètres."
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
        base64: true,
      });

      if (result.canceled || !result.assets || result.assets.length === 0) {
        return;
      }

      setPickingImage(true);
      const asset = result.assets[0];

      try {
        const saved = await manipulateAsync(
          asset.uri,
          [{ resize: { width: 480 } }],
          { compress: 0.65, format: SaveFormat.JPEG, base64: true }
        );

        if (saved?.base64) {
          setImageUrl(`data:image/jpeg;base64,${saved.base64}`);
        } else if (asset.base64) {
          setImageUrl(`data:image/jpeg;base64,${asset.base64}`);
        } else {
          setFormError("Impossible de convertir l'image sélectionnée.");
        }
      } catch {
        if (asset.base64) {
          setImageUrl(`data:image/jpeg;base64,${asset.base64}`);
        } else {
          setFormError("Impossible de traiter l'image sélectionnée.");
        }
      }
    } catch (err) {
      setFormError(err.message || "Impossible d'importer l'image.");
    } finally {
      setPickingImage(false);
    }
  };

  const handleSave = async () => {
    if (!name.trim() || !description.trim() || !imageUrl.trim()) {
      setFormError('Nom, image et description requis.');
      return;
    }
    setSaving(true);
    setFormError('');
    const catMeta = ADMIN_CATEGORIES.find((c) => c.id === category);
    const payload = {
      name: name.trim(),
      category,
      categoryName: catMeta ? catMeta.label : category,
      price: Number(price) || 0,
      stock: Number(stock) || 0,
      description: description.trim(),
      imageUrl: imageUrl.trim(),
      nutrition: {
        calories: calories.trim(),
        vitamineC: vitamineC.trim(),
        sucre: sucre.trim(),
        fibres: fibres.trim(),
      },
      prepTip: prepTip.trim(),
    };

    try {
      if (editing) {
        await productAPI.update(editing.id || editing._id, payload);
      } else {
        await productAPI.create(payload);
      }
      setModalOpen(false);
      await dispatch(fetchProducts());
      Alert.alert(
        'Succès',
        editing ? 'Produit mis à jour avec succès.' : 'Produit ajouté avec succès.'
      );
    } catch (err) {
      setFormError(err.message || 'Erreur lors de la sauvegarde.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (item) => {
    Alert.alert(
      'Supprimer le produit',
      `Voulez-vous supprimer "${item.name}" ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            try {
              await productAPI.delete(item.id || item._id);
              dispatch(fetchProducts());
            } catch (err) {
              Alert.alert('Erreur', err.message);
            }
          },
        },
      ]
    );
  };

  const handleChangeOrderStatus = async (order, nextStatus) => {
    const orderId = order._id || order.orderRef;
    setUpdatingOrderId(orderId);
    try {
      await orderAPI.updateStatus(orderId, nextStatus);
      setOrders((prev) =>
        prev.map((o) =>
          (o._id || o.orderRef) === orderId ? { ...o, status: nextStatus } : o
        )
      );
    } catch (err) {
      Alert.alert('Erreur', err.message || 'Impossible de mettre à jour le statut.');
    } finally {
      setUpdatingOrderId(null);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      {/* Sub-Tabs Navigation */}
      <View style={styles.tabBar}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabScroll}
        >
          {DASHBOARD_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                style={[styles.tabPill, active && styles.tabPillActive]}
                onPress={() => setActiveTab(tab.id)}
              >
                <Ionicons
                  name={tab.icon}
                  size={15}
                  color={active ? COLORS.white : COLORS.textBody}
                />
                <Text style={[styles.tabText, active && styles.tabTextActive]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={loadingData}
              onRefresh={loadAdminData}
              colors={[COLORS.royal]}
            />
          }
        >
          <View style={styles.kpiGrid}>
            <View style={styles.kpiCard}>
              <Text style={styles.kpiLabel}>Chiffre d'affaires</Text>
              <Text style={styles.kpiValue}>{formatDZD(kpis.totalRevenue)}</Text>
            </View>
            <View style={styles.kpiCard}>
              <Text style={styles.kpiLabel}>Commandes</Text>
              <Text style={styles.kpiValue}>{kpis.totalOrders}</Text>
              <Text style={styles.kpiHint}>{kpis.pendingCount} en attente</Text>
            </View>
            <View style={styles.kpiCard}>
              <Text style={styles.kpiLabel}>Produits actifs</Text>
              <Text style={styles.kpiValue}>{kpis.totalProducts}</Text>
            </View>
            <View style={styles.kpiCard}>
              <Text style={styles.kpiLabel}>Utilisateurs</Text>
              <Text style={styles.kpiValue}>{kpis.totalUsers}</Text>
            </View>
          </View>

          <View style={styles.alertCard}>
            <View style={styles.alertHeader}>
              <Ionicons name="warning" size={18} color={COLORS.amber} />
              <Text style={styles.alertTitle}>
                Alertes stock faible ({kpis.lowStockItems.length})
              </Text>
            </View>
            {kpis.lowStockItems.length === 0 ? (
              <Text style={styles.emptySubText}>
                Tous les produits ont un stock suffisant.
              </Text>
            ) : (
              kpis.lowStockItems.map((p) => (
                <View key={String(p.id || p._id)} style={styles.alertRow}>
                  <Text style={styles.alertName} numberOfLines={1}>
                    {p.name}
                  </Text>
                  <Text style={styles.alertQty}>
                    {p.stock ?? p.stockCount ?? 0} restants
                  </Text>
                </View>
              ))
            )}
          </View>
        </ScrollView>
      )}

      {/* TAB 2: PRODUCTS */}
      {activeTab === 'products' && (
        <View style={styles.flex}>
          <View style={styles.topBar}>
            <View style={styles.searchBox}>
              <Ionicons name="search" size={16} color={COLORS.textMuted} />
              <TextInput
                style={styles.searchInput}
                placeholder="Rechercher un produit..."
                placeholderTextColor={COLORS.textLight}
                value={productSearch}
                onChangeText={setProductSearch}
              />
            </View>
            <TouchableOpacity style={styles.addBtn} onPress={openCreate}>
              <Ionicons name="add" size={18} color={COLORS.white} />
              <Text style={styles.addBtnText}>Nouveau</Text>
            </TouchableOpacity>
          </View>

          <FlatList
            data={filteredProducts}
            keyExtractor={(item) => String(item.id || item._id)}
            contentContainerStyle={styles.list}
            renderItem={({ item }) => (
              <View style={styles.row}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.title} numberOfLines={1}>
                    {item.name}
                  </Text>
                  <Text style={styles.meta}>
                    {formatDZD(item.price)} · Stock : {item.stock ?? item.stockCount ?? 0}
                  </Text>
                </View>
                <View style={styles.actions}>
                  <TouchableOpacity style={styles.iconBtn} onPress={() => openEdit(item)}>
                    <Ionicons name="create-outline" size={18} color={COLORS.royal} />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.iconBtn} onPress={() => handleDelete(item)}>
                    <Ionicons name="trash-outline" size={18} color={COLORS.red} />
                  </TouchableOpacity>
                </View>
              </View>
            )}
          />
        </View>
      )}

      {/* TAB 3: ORDERS */}
      {activeTab === 'orders' && (
        <FlatList
          data={orders}
          keyExtractor={(item) => String(item._id || item.orderRef)}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={loadingData}
              onRefresh={loadAdminData}
              colors={[COLORS.royal]}
            />
          }
          ListEmptyComponent={
            <Text style={styles.emptyListText}>Aucune commande trouvée.</Text>
          }
          renderItem={({ item }) => {
            const ordId = item._id || item.orderRef;
            const isUpdating = updatingOrderId === ordId;
            return (
              <View style={styles.orderCard}>
                <View style={styles.orderTop}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.orderRef}>{item.orderRef}</Text>
                    <Text style={styles.meta}>
                      {item.customer?.fullName} · {item.customer?.phone}
                    </Text>
                    <Text style={styles.meta}>
                      {item.customer?.wilayaName} — {item.customer?.address}
                    </Text>
                  </View>
                  <Text style={styles.orderAmount}>{formatDZD(item.totalAmount)}</Text>
                </View>

                <Text style={styles.statusHeader}>
                  Statut {isUpdating ? '(mise à jour...)' : ':'}
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={styles.statusScroll}
                >
                  {ORDER_STATUSES.map((st) => {
                    const active = item.status === st;
                    return (
                      <TouchableOpacity
                        key={st}
                        style={[styles.chip, styles.imageChip, active && styles.chipActive]}
                        onPress={() => handleChangeOrderStatus(item, st)}
                        disabled={isUpdating}
                      >
                        <Text
                          style={[
                            styles.chipText,
                            active && styles.chipTextActive,
                          ]}
                        >
                          {st}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>
            );
          }}
        />
      )}

      {/* TAB 4: USERS */}
      {activeTab === 'users' && (
        <FlatList
          data={users}
          keyExtractor={(item) => String(item._id || item.id || item.email)}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={loadingData}
              onRefresh={loadAdminData}
              colors={[COLORS.royal]}
            />
          }
          ListEmptyComponent={
            <Text style={styles.emptyListText}>Aucun utilisateur trouvé.</Text>
          }
          renderItem={({ item }) => (
            <View style={styles.row}>
              <View style={styles.userAvatar}>
                <Text style={styles.userAvatarText}>
                  {item.name ? item.name[0].toUpperCase() : 'U'}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.title}>{item.name}</Text>
                <Text style={styles.meta}>{item.email}</Text>
              </View>
              <View
                style={[
                  styles.roleBadge,
                  item.role === 'admin' && styles.roleBadgeAdmin,
                ]}
              >
                <Text
                  style={[
                    styles.roleBadgeText,
                    item.role === 'admin' && styles.roleBadgeTextAdmin,
                  ]}
                >
                  {item.role || 'customer'}
                </Text>
              </View>
            </View>
          )}
        />
      )}

      {/* Product Create/Edit Modal */}
      <Modal visible={modalOpen} transparent animationType="slide">
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>
                {editing ? 'Modifier le produit' : 'Ajouter un produit'}
              </Text>
              <TouchableOpacity onPress={() => setModalOpen(false)}>
                <Ionicons name="close" size={24} color={COLORS.midnight} />
              </TouchableOpacity>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ paddingBottom: keyboardHeight + 16 }}
            >
              {formError ? <Text style={styles.errText}>{formError}</Text> : null}

              <Text style={styles.label}>Nom du produit</Text>
              <TextInput style={styles.input} value={name} onChangeText={setName} />

              <Text style={styles.label}>Catégorie</Text>
              <View style={styles.chipWrap}>
                {ADMIN_CATEGORIES.map((cat) => (
                  <TouchableOpacity
                    key={cat.id}
                    style={[styles.chip, category === cat.id && styles.chipActive]}
                    onPress={() => setCategory(cat.id)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        category === cat.id && styles.chipTextActive,
                      ]}
                    >
                      {cat.icon} {cat.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.label}>Prix (DZD)</Text>
              <TextInput
                style={styles.input}
                value={price}
                onChangeText={setPrice}
                keyboardType="numeric"
              />

              <Text style={styles.label}>Stock</Text>
              <TextInput
                style={styles.input}
                value={stock}
                onChangeText={setStock}
                keyboardType="numeric"
              />

              <Text style={styles.label}>Photo du produit</Text>
              <View style={styles.imagePickerBox}>
                {resolveProductImage(imageUrl) ? (
                  <Image
                    source={resolveProductImage(imageUrl)}
                    style={styles.previewImage}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={[styles.previewImage, styles.previewPlaceholder]}>
                    <Ionicons name="image-outline" size={28} color={COLORS.textMuted} />
                    <Text style={styles.previewPlaceholderText}>Aucune photo</Text>
                  </View>
                )}

                <View style={styles.imagePickerActions}>
                  <TouchableOpacity
                    style={styles.importBtn}
                    onPress={handlePickImageFromDevice}
                    disabled={pickingImage}
                    activeOpacity={0.85}
                  >
                    {pickingImage ? (
                      <ActivityIndicator size="small" color={COLORS.white} />
                    ) : (
                      <>
                        <Ionicons name="cloud-upload-outline" size={18} color={COLORS.white} />
                        <Text style={styles.importBtnText}>
                          {imageUrl ? 'Changer la photo' : "Importer depuis l'appareil"}
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>
                  <Text style={styles.importHint}>
                    Sélectionnez une image depuis votre galerie.
                  </Text>
                </View>
              </View>

              <Text style={styles.label}>Description</Text>
              <TextInput
                style={[styles.input, { height: 80, textAlignVertical: 'top', paddingTop: 10 }]}
                value={description}
                onChangeText={setDescription}
                multiline
              />

              <Text style={styles.sectionSubLabel}>Valeurs nutritionnelles (pour 100g)</Text>
              <View style={styles.nutriGrid}>
                <View style={styles.nutriCol}>
                  <Text style={styles.subFieldLabel}>Énergie</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Ex: 32 kcal / 100g"
                    placeholderTextColor={COLORS.textLight}
                    value={calories}
                    onChangeText={setCalories}
                  />
                </View>
                <View style={styles.nutriCol}>
                  <Text style={styles.subFieldLabel}>Vitamine C</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Ex: 58.8 mg"
                    placeholderTextColor={COLORS.textLight}
                    value={vitamineC}
                    onChangeText={setVitamineC}
                  />
                </View>
                <View style={styles.nutriCol}>
                  <Text style={styles.subFieldLabel}>Sucres</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Ex: 4.9 g naturel"
                    placeholderTextColor={COLORS.textLight}
                    value={sucre}
                    onChangeText={setSucre}
                  />
                </View>
                <View style={styles.nutriCol}>
                  <Text style={styles.subFieldLabel}>Fibres</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Ex: 2.0 g"
                    placeholderTextColor={COLORS.textLight}
                    value={fibres}
                    onChangeText={setFibres}
                  />
                </View>
              </View>

              <Text style={styles.label}>Conseil de préparation</Text>
              <TextInput
                style={[styles.input, { height: 76, textAlignVertical: 'top', paddingTop: 10 }]}
                placeholder="Ex: Utilisez-les directement congelées pour vos smoothies..."
                placeholderTextColor={COLORS.textLight}
                value={prepTip}
                onChangeText={setPrepTip}
                multiline
              />

              <TouchableOpacity
                style={styles.saveBtn}
                onPress={handleSave}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator color={COLORS.white} />
                ) : (
                  <Text style={styles.saveText}>Enregistrer</Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.iceUltra },
  flex: { flex: 1 },
  tabBar: {
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingVertical: SPACING.sm,
  },
  tabScroll: {
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
  },
  tabPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.iceUltra,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tabPillActive: {
    backgroundColor: COLORS.royal,
    borderColor: COLORS.royal,
  },
  tabText: { fontSize: 13, fontWeight: '700', color: COLORS.textBody },
  tabTextActive: { color: COLORS.white },
  scrollContent: {
    padding: SPACING.lg,
    paddingBottom: 28,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  kpiCard: {
    width: '48.5%',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    ...SHADOWS.card,
  },
  kpiLabel: { fontSize: 12, color: COLORS.textMuted, fontWeight: '600' },
  kpiValue: { fontSize: 19, fontWeight: '900', color: COLORS.royal, marginTop: 4 },
  kpiHint: { fontSize: 11.5, color: COLORS.amber, fontWeight: '700', marginTop: 2 },
  alertCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
  },
  alertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: SPACING.sm,
  },
  alertTitle: { fontSize: 15, fontWeight: '800', color: COLORS.textDark },
  alertRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.iceLight,
    gap: 8,
  },
  alertName: { flex: 1, fontSize: 13, fontWeight: '600', color: COLORS.textBody },
  alertQty: { fontSize: 12.5, fontWeight: '800', color: COLORS.red },
  emptySubText: { fontSize: 13, color: COLORS.textMuted },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    padding: SPACING.lg,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.iceUltra,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.md,
    height: 40,
  },
  searchInput: { flex: 1, fontSize: 13.5, color: COLORS.textDark },
  addBtn: {
    backgroundColor: COLORS.royal,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    height: 40,
    borderRadius: RADIUS.sm,
  },
  addBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 13 },
  list: { padding: SPACING.lg },
  emptyListText: {
    textAlign: 'center',
    color: COLORS.textMuted,
    marginTop: 32,
    fontSize: 14,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: SPACING.md,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.sm,
    gap: 10,
  },
  title: { fontSize: 14, fontWeight: '700', color: COLORS.textDark },
  meta: { fontSize: 12.5, color: COLORS.textMuted, marginTop: 2 },
  actions: { flexDirection: 'row', gap: 10 },
  iconBtn: { padding: 6 },
  orderCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  orderTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: SPACING.sm,
  },
  orderRef: { fontSize: 14.5, fontWeight: '800', color: COLORS.textDark },
  orderAmount: { fontSize: 15, fontWeight: '900', color: COLORS.royal },
  statusHeader: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textBody,
    marginBottom: 6,
  },
  statusScroll: { flexDirection: 'row' },
  userAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.iceLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  userAvatarText: { fontSize: 15, fontWeight: '800', color: COLORS.royal },
  roleBadge: {
    backgroundColor: COLORS.iceLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  roleBadgeAdmin: { backgroundColor: COLORS.royal },
  roleBadgeText: { fontSize: 11.5, fontWeight: '700', color: COLORS.royal },
  roleBadgeTextAdmin: { color: COLORS.white },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(9,21,64,0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: RADIUS.lg,
    borderTopRightRadius: RADIUS.lg,
    padding: SPACING.lg,
    maxHeight: '88%',
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  sheetTitle: { fontSize: 17, fontWeight: '800', color: COLORS.textDark },
  errText: { color: COLORS.red, fontSize: 13, fontWeight: '600', marginBottom: 8 },
  label: { fontSize: 13, fontWeight: '700', color: COLORS.textBody, marginTop: 10, marginBottom: 4 },
  sectionSubLabel: {
    fontSize: 13.5,
    fontWeight: '800',
    color: COLORS.textDark,
    marginTop: 14,
    marginBottom: 6,
  },
  nutriGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  nutriCol: {
    width: '48.5%',
  },
  subFieldLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.textMuted,
    marginBottom: 3,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.md,
    height: 44,
    fontSize: 14,
    backgroundColor: COLORS.iceUltra,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  imagePickerBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    backgroundColor: COLORS.iceUltra,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    padding: SPACING.sm + 2,
  },
  previewImage: {
    width: 82,
    height: 82,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.iceLight,
  },
  previewPlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
  },
  previewPlaceholderText: {
    fontSize: 10.5,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  imagePickerActions: {
    flex: 1,
    gap: 6,
  },
  importBtn: {
    backgroundColor: COLORS.royal,
    borderRadius: RADIUS.sm,
    paddingVertical: 10,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  importBtnText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
  },
  importHint: {
    fontSize: 11.5,
    color: COLORS.textMuted,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.iceUltra,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  imageChip: {
    marginRight: 6,
  },
  chipActive: {
    backgroundColor: COLORS.royal,
    borderColor: COLORS.royal,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textBody,
  },
  chipTextActive: {
    color: COLORS.white,
  },
  saveBtn: {
    marginTop: SPACING.lg,
    marginBottom: SPACING.md,
    backgroundColor: COLORS.royal,
    height: 46,
    borderRadius: RADIUS.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveText: { color: COLORS.white, fontWeight: '800', fontSize: 14.5 },
});
