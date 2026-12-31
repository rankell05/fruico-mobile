import React, { useEffect, useMemo, useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Modal,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useScrollToTop } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';
import {
  CATEGORIES,
  ORIGIN_OPTIONS,
  PACKAGING_OPTIONS,
  SORT_OPTIONS,
} from '../constants/catalog';
import { fetchProducts } from '../store/productsSlice';
import { addToCart } from '../store/cartSlice';
import { toggleFavorite } from '../store/favoritesSlice';
import ProductCard from '../components/ProductCard';
import LoadingState from '../components/LoadingState';
import ErrorBanner from '../components/ErrorBanner';

export default function ProductsScreen({ navigation }) {
  const dispatch = useDispatch();
  const listRef = useRef(null);
  useScrollToTop(listRef);
  const { items, loading, refreshing, error, isBackendConnected } = useSelector(
    (state) => state.products
  );
  const favoriteIds = useSelector((state) => state.favorites.items);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedOrigin, setSelectedOrigin] = useState('all');
  const [selectedPackaging, setSelectedPackaging] = useState('all');
  const [onlyOrganic, setOnlyOrganic] = useState(false);
  const [onlyDiscounted, setOnlyDiscounted] = useState(false);
  const [sortBy, setSortBy] = useState('featured');
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? '' : prev));
    }, 2400);
  }, []);

  const handleRefresh = useCallback(() => {
    dispatch(fetchProducts({ silentRefresh: true }));
  }, [dispatch]);

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (selectedOrigin !== 'all') count++;
    if (selectedPackaging !== 'all') count++;
    if (onlyOrganic) count++;
    if (onlyDiscounted) count++;
    if (sortBy !== 'featured') count++;
    return count;
  }, [selectedOrigin, selectedPackaging, onlyOrganic, onlyDiscounted, sortBy]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = items.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      if (selectedOrigin === 'dz' && !item.isAlgerian) return false;
      if (selectedOrigin === 'import' && item.isAlgerian) return false;
      if (selectedPackaging !== 'all' && item.packaging !== selectedPackaging) return false;
      if (onlyOrganic && !item.isOrganic) return false;
      if (onlyDiscounted && !(Number(item.oldPrice) > Number(item.price))) return false;

      if (q) {
        const hay = `${item.name || ''} ${item.categoryName || ''} ${item.origin || ''} ${
          item.description || ''
        }`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (sortBy === 'rating') {
      return [...list].sort((a, b) => (b.rating || 0) - (a.rating || 0));
    }
    return list;
  }, [
    items,
    searchQuery,
    selectedCategory,
    selectedOrigin,
    selectedPackaging,
    onlyOrganic,
    onlyDiscounted,
    sortBy,
  ]);

  const resetAllFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedOrigin('all');
    setSelectedPackaging('all');
    setOnlyOrganic(false);
    setOnlyDiscounted(false);
    setSortBy('featured');
  };

  const renderProduct = ({ item, index }) => {
    const id = String(item.id || item._id);
    const isFav = favoriteIds.includes(id);
    return (
      <View style={[styles.gridItem, index % 2 === 0 ? styles.gridLeft : styles.gridRight]}>
        <ProductCard
          product={item}
          isFavorite={isFav}
          onPress={() => navigation.navigate('ProductDetails', { product: item })}
          onAddToCart={() => {
            dispatch(addToCart({ product: item, quantity: 1 }));
            showToast(`❄️ ${item.name} ajouté au panier`);
          }}
          onToggleFavorite={() => {
            dispatch(toggleFavorite(id));
            showToast(isFav ? 'Retiré des favoris' : '❤️ Ajouté aux favoris');
          }}
        />
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Branded FRUICO Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <View style={styles.brandRow}>
              <Text style={styles.brandLogo}>❄️ FRUICO</Text>
              <View style={styles.tempBadge}>
                <Text style={styles.tempBadgeText}>-18°C IQF</Text>
              </View>
            </View>
            <Text style={styles.brandSubtitle}>
              Fruits surgelés premium · Algérie
            </Text>
          </View>

          <View
            style={[
              styles.apiBadge,
              isBackendConnected ? styles.apiBadgeOnline : styles.apiBadgeOffline,
            ]}
          >
            <View
              style={[
                styles.apiDot,
                { backgroundColor: isBackendConnected ? COLORS.green : COLORS.red },
              ]}
            />
            <Text style={styles.apiBadgeText}>
              {isBackendConnected ? 'API Live' : 'Hors ligne'}
            </Text>
          </View>
        </View>

        {/* Search + Filter row */}
        <View style={styles.searchRow}>
          <View style={styles.searchBox}>
            <Ionicons name="search" size={18} color={COLORS.textMuted} />
            <TextInput
              style={styles.searchInput}
              placeholder="Rechercher fraises, mangue, bio..."
              placeholderTextColor={COLORS.textLight}
              value={searchQuery}
              onChangeText={setSearchQuery}
              returnKeyType="search"
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Ionicons name="close-circle" size={18} color={COLORS.textLight} />
              </TouchableOpacity>
            )}
          </View>

          <TouchableOpacity
            style={[
              styles.filterBtn,
              activeFiltersCount > 0 && styles.filterBtnActive,
            ]}
            onPress={() => setFilterModalVisible(true)}
            activeOpacity={0.85}
          >
            <Ionicons
              name="options-outline"
              size={20}
              color={activeFiltersCount > 0 ? COLORS.white : COLORS.midnight}
            />
            {activeFiltersCount > 0 && (
              <View style={styles.filterCountBadge}>
                <Text style={styles.filterCountText}>{activeFiltersCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.body}>
      {/* Categories horizontal strip */}
      <View style={styles.categoriesWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesContent}
        >
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <TouchableOpacity
                key={cat.id}
                style={[styles.categoryChip, active && styles.categoryChipActive]}
                onPress={() => setSelectedCategory(cat.id)}
                activeOpacity={0.8}
              >
                <Text style={styles.categoryIcon}>{cat.icon}</Text>
                <Text
                  style={[
                    styles.categoryLabel,
                    active && styles.categoryLabelActive,
                  ]}
                >
                  {cat.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Results count */}
      {!loading && !error && (
        <View style={styles.resultsBar}>
          <Text style={styles.resultsText}>
            {filteredProducts.length} produit{filteredProducts.length > 1 ? 's' : ''}
          </Text>
          {(activeFiltersCount > 0 || selectedCategory !== 'all' || searchQuery) && (
            <TouchableOpacity onPress={resetAllFilters}>
              <Text style={styles.resetLink}>Réinitialiser</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Main Content */}
      {loading && items.length === 0 ? (
        <LoadingState message="Chargement du catalogue FRUICO..." />
      ) : error && items.length === 0 ? (
        <View style={styles.errorWrapper}>
          <ErrorBanner message={error} onRetry={() => dispatch(fetchProducts())} />
        </View>
      ) : (
        <FlatList
          ref={listRef}
          data={filteredProducts}
          keyExtractor={(item) => String(item.id || item._id)}
          renderItem={renderProduct}
          numColumns={2}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[COLORS.royal]}
              tintColor={COLORS.royal}
            />
          }
          ListHeaderComponent={
            error ? (
              <ErrorBanner message={error} onRetry={handleRefresh} compact />
            ) : null
          }
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Ionicons name="snow-outline" size={48} color={COLORS.frost} />
              <Text style={styles.emptyTitle}>Aucun fruit trouvé</Text>
              <Text style={styles.emptyDesc}>
                Essayez de modifier vos filtres ou votre recherche.
              </Text>
              <TouchableOpacity style={styles.emptyBtn} onPress={resetAllFilters}>
                <Text style={styles.emptyBtnText}>Voir tout le catalogue</Text>
              </TouchableOpacity>
            </View>
          }
        />
      )}

      {/* Toast Feedback */}
      {toastMsg ? (
        <View style={styles.toast}>
          <Text style={styles.toastText}>{toastMsg}</Text>
        </View>
      ) : null}
      </View>

      {/* Filter & Sort Modal */}
      <Modal
        visible={filterModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setFilterModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filtres & Tri</Text>
              <TouchableOpacity onPress={() => setFilterModalVisible(false)}>
                <Ionicons name="close" size={24} color={COLORS.midnight} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.filterGroupLabel}>Trier par</Text>
              <View style={styles.chipWrap}>
                {SORT_OPTIONS.map((opt) => (
                  <TouchableOpacity
                    key={opt.id}
                    style={[
                      styles.optionChip,
                      sortBy === opt.id && styles.optionChipActive,
                    ]}
                    onPress={() => setSortBy(opt.id)}
                  >
                    <Text
                      style={[
                        styles.optionChipText,
                        sortBy === opt.id && styles.optionChipTextActive,
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.filterGroupLabel}>Provenance</Text>
              <View style={styles.chipWrap}>
                {ORIGIN_OPTIONS.map((opt) => (
                  <TouchableOpacity
                    key={opt.id}
                    style={[
                      styles.optionChip,
                      selectedOrigin === opt.id && styles.optionChipActive,
                    ]}
                    onPress={() => setSelectedOrigin(opt.id)}
                  >
                    <Text
                      style={[
                        styles.optionChipText,
                        selectedOrigin === opt.id && styles.optionChipTextActive,
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.filterGroupLabel}>Format du sachet</Text>
              <View style={styles.chipWrap}>
                {PACKAGING_OPTIONS.map((opt) => (
                  <TouchableOpacity
                    key={opt.id}
                    style={[
                      styles.optionChip,
                      selectedPackaging === opt.id && styles.optionChipActive,
                    ]}
                    onPress={() => setSelectedPackaging(opt.id)}
                  >
                    <Text
                      style={[
                        styles.optionChipText,
                        selectedPackaging === opt.id && styles.optionChipTextActive,
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.filterGroupLabel}>Labels & Offres</Text>
              <View style={styles.chipWrap}>
                <TouchableOpacity
                  style={[styles.optionChip, onlyOrganic && styles.optionChipActive]}
                  onPress={() => setOnlyOrganic((v) => !v)}
                >
                  <Text
                    style={[
                      styles.optionChipText,
                      onlyOrganic && styles.optionChipTextActive,
                    ]}
                  >
                    🌿 100% Bio / Naturel
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.optionChip, onlyDiscounted && styles.optionChipActive]}
                  onPress={() => setOnlyDiscounted((v) => !v)}
                >
                  <Text
                    style={[
                      styles.optionChipText,
                      onlyDiscounted && styles.optionChipTextActive,
                    ]}
                  >
                    🏷️ Promotions uniquement
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalResetBtn}
                onPress={resetAllFilters}
              >
                <Text style={styles.modalResetText}>Tout effacer</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalApplyBtn}
                onPress={() => setFilterModalVisible(false)}
              >
                <Text style={styles.modalApplyText}>
                  Voir ({filteredProducts.length})
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.midnight,
  },
  body: {
    flex: 1,
    backgroundColor: COLORS.iceUltra,
  },
  header: {
    backgroundColor: COLORS.midnight,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.lg,
    borderBottomLeftRadius: RADIUS.lg,
    borderBottomRightRadius: RADIUS.lg,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandLogo: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.white,
    letterSpacing: 0.5,
  },
  tempBadge: {
    backgroundColor: 'rgba(171, 210, 250, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: 'rgba(171, 210, 250, 0.4)',
  },
  tempBadgeText: {
    color: COLORS.ice,
    fontSize: 10,
    fontWeight: '800',
  },
  brandSubtitle: {
    color: COLORS.ice,
    fontSize: 12,
    marginTop: 2,
  },
  apiBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
  },
  apiBadgeOnline: {
    backgroundColor: 'rgba(16, 185, 129, 0.16)',
  },
  apiBadgeOffline: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
  },
  apiDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  apiBadgeText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '700',
  },
  searchRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    alignItems: 'center',
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.md,
    height: 44,
    gap: SPACING.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: COLORS.textDark,
  },
  filterBtn: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.iceLight,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  filterBtnActive: {
    backgroundColor: COLORS.royal,
  },
  filterCountBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: COLORS.red,
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterCountText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '800',
  },
  categoriesWrapper: {
    paddingVertical: SPACING.md,
  },
  categoriesContent: {
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
  },
  categoryChipActive: {
    backgroundColor: COLORS.royal,
    borderColor: COLORS.royal,
  },
  categoryIcon: {
    fontSize: 14,
  },
  categoryLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textBody,
  },
  categoryLabelActive: {
    color: COLORS.white,
  },
  resultsBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.xs,
  },
  resultsText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  resetLink: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.royal,
  },
  listContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xs,
    paddingBottom: 24,
  },
  gridItem: {
    flex: 0.5,
  },
  gridLeft: {
    paddingRight: 6,
  },
  gridRight: {
    paddingLeft: 6,
  },
  errorWrapper: {
    flex: 1,
    justifyContent: 'center',
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 50,
    paddingHorizontal: SPACING.xl,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textDark,
    marginTop: SPACING.md,
  },
  emptyDesc: {
    fontSize: 13.5,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: SPACING.lg,
  },
  emptyBtn: {
    backgroundColor: COLORS.royal,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: RADIUS.sm,
  },
  emptyBtnText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 13.5,
  },
  toast: {
    position: 'absolute',
    bottom: 16,
    left: SPACING.lg,
    right: SPACING.lg,
    backgroundColor: COLORS.midnight,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: RADIUS.md,
    ...SHADOWS.floating,
  },
  toastText: {
    color: COLORS.white,
    fontSize: 13.5,
    fontWeight: '600',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(9, 21, 64, 0.5)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: RADIUS.lg,
    borderTopRightRadius: RADIUS.lg,
    padding: SPACING.lg,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  filterGroupLabel: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.textDark,
    marginTop: SPACING.md,
    marginBottom: SPACING.sm,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  optionChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.iceUltra,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  optionChipActive: {
    backgroundColor: COLORS.royal,
    borderColor: COLORS.royal,
  },
  optionChipText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.textBody,
  },
  optionChipTextActive: {
    color: COLORS.white,
  },
  modalActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.xl,
  },
  modalResetBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  modalResetText: {
    color: COLORS.textBody,
    fontWeight: '700',
  },
  modalApplyBtn: {
    flex: 2,
    paddingVertical: 13,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.royal,
    alignItems: 'center',
  },
  modalApplyText: {
    color: COLORS.white,
    fontWeight: '800',
  },
});
