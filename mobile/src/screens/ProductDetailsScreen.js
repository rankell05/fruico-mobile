import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';
import { formatDZD } from '../constants/catalog';
import { resolveProductImage } from '../utils/productImages';
import { fetchProductById } from '../store/productsSlice';
import { addToCart } from '../store/cartSlice';
import { toggleFavorite } from '../store/favoritesSlice';

export default function ProductDetailsScreen({ route, navigation }) {
  const dispatch = useDispatch();
  const initialProduct = route.params?.product;
  const productId = String(route.params?.productId || initialProduct?.id || initialProduct?._id || '');

  const { selectedProduct, detailLoading } = useSelector((state) => state.products);
  const favoriteIds = useSelector((state) => state.favorites.items);

  const [quantity, setQuantity] = useState(1);
  const [addedBanner, setAddedBanner] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (productId) {
      dispatch(fetchProductById(productId));
    }
  }, [dispatch, productId]);

  const product =
    selectedProduct && String(selectedProduct.id || selectedProduct._id) === productId
      ? selectedProduct
      : initialProduct;

  if (!product) {
    return (
      <View style={styles.centerFallback}>
        <ActivityIndicator size="large" color={COLORS.royal} />
      </View>
    );
  }

  const imageSource = resolveProductImage(product.imageUrl || product.image);
  const isFavorite = favoriteIds.includes(productId);
  const stockCount = product.stock ?? product.stockCount ?? 0;
  const inStock = product.inStock !== false && stockCount > 0;
  const hasDiscount = Number(product.oldPrice) > Number(product.price);
  const total = product.price * quantity;

  const handleAddToCart = () => {
    dispatch(addToCart({ product, quantity }));
    setAddedBanner(true);
    setTimeout(() => setAddedBanner(false), 2500);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Hero Image */}
        <View style={styles.imageBox}>
          {imageSource && !imgError ? (
            <Image
              source={imageSource}
              style={styles.heroImage}
              resizeMode="cover"
              onError={() => setImgError(true)}
            />
          ) : (
            <View style={styles.missingHero}>
              <Ionicons name="image-outline" size={44} color={COLORS.textMuted} />
              <Text style={styles.missingHeroText}>Image manquante</Text>
            </View>
          )}

          <TouchableOpacity
            style={styles.favoriteBtn}
            onPress={() => dispatch(toggleFavorite(productId))}
            activeOpacity={0.85}
          >
            <Ionicons
              name={isFavorite ? 'heart' : 'heart-outline'}
              size={22}
              color={isFavorite ? COLORS.red : COLORS.midnight}
            />
          </TouchableOpacity>

          <View style={styles.coldChainPill}>
            <Ionicons name="snow" size={14} color={COLORS.royal} />
            <Text style={styles.coldChainText}>
              Chaîne du froid {product.temperature || '-18°C'}
            </Text>
          </View>
        </View>

        {/* Main Details */}
        <View style={styles.content}>
          {detailLoading && (
            <View style={styles.syncRow}>
              <ActivityIndicator size="small" color={COLORS.royal} />
              <Text style={styles.syncText}>Synchronisation API MongoDB...</Text>
            </View>
          )}

          {/* Labels */}
          <View style={styles.chipsRow}>
            <View style={styles.chip}>
              <Text style={styles.chipText}>{product.categoryName || product.category}</Text>
            </View>
            {product.isAlgerian && (
              <View style={[styles.chip, styles.chipDz]}>
                <Text style={styles.chipText}>🇩🇿 Terroir Algérien</Text>
              </View>
            )}
            {product.isOrganic && (
              <View style={[styles.chip, styles.chipBio]}>
                <Text style={[styles.chipText, { color: '#065f46' }]}>🌿 100% Bio</Text>
              </View>
            )}
          </View>

          <Text style={styles.title}>{product.name}</Text>

          {/* Rating & Origin */}
          <View style={styles.ratingRow}>
            <View style={styles.starsBox}>
              <Ionicons name="star" size={16} color={COLORS.amber} />
              <Text style={styles.ratingValue}>
                {Number(product.rating || 4.8).toFixed(1)}
              </Text>
              <Text style={styles.reviewsCount}>
                ({product.reviewsCount || 0} avis)
              </Text>
            </View>
            <Text style={styles.originText}>Origine : {product.origin || 'Algérie'}</Text>
          </View>

          {/* Price Card */}
          <View style={styles.priceCard}>
            <View>
              <View style={styles.priceLine}>
                <Text style={styles.price}>{formatDZD(product.price)}</Text>
                {hasDiscount && (
                  <Text style={styles.oldPrice}>{formatDZD(product.oldPrice)}</Text>
                )}
              </View>
              <Text style={styles.unitDesc}>
                Sachet {product.weight || '1 kg'} · {product.unitPriceDesc || formatDZD(product.price)}
              </Text>
            </View>

            <View
              style={[
                styles.stockBadge,
                { backgroundColor: inStock ? COLORS.greenLight : COLORS.redLight },
              ]}
            >
              <Ionicons
                name={inStock ? 'checkmark-circle' : 'close-circle'}
                size={15}
                color={inStock ? COLORS.green : COLORS.red}
              />
              <Text
                style={[
                  styles.stockText,
                  { color: inStock ? '#065f46' : '#991b1b' },
                ]}
              >
                {inStock ? `En stock (${stockCount})` : 'Rupture'}
              </Text>
            </View>
          </View>

          {/* Description */}
          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.description}>{product.description}</Text>

          {/* Nutrition Facts */}
          {product.nutrition && (
            <View style={styles.sectionBox}>
              <Text style={styles.sectionTitle}>Valeurs Nutritionnelles (pour 100g)</Text>
              <View style={styles.nutritionGrid}>
                <View style={styles.nutriCard}>
                  <Text style={styles.nutriLabel}>Énergie</Text>
                  <Text style={styles.nutriValue}>{product.nutrition.calories || '—'}</Text>
                </View>
                <View style={styles.nutriCard}>
                  <Text style={styles.nutriLabel}>Vitamine C</Text>
                  <Text style={styles.nutriValue}>{product.nutrition.vitamineC || '—'}</Text>
                </View>
                <View style={styles.nutriCard}>
                  <Text style={styles.nutriLabel}>Sucres</Text>
                  <Text style={styles.nutriValue}>{product.nutrition.sucre || '—'}</Text>
                </View>
                <View style={styles.nutriCard}>
                  <Text style={styles.nutriLabel}>Fibres</Text>
                  <Text style={styles.nutriValue}>{product.nutrition.fibres || '—'}</Text>
                </View>
              </View>
            </View>
          )}

          {/* Prep Tip */}
          {product.prepTip ? (
            <View style={styles.tipBox}>
              <View style={styles.tipHeader}>
                <Ionicons name="sparkles" size={16} color={COLORS.royal} />
                <Text style={styles.tipTitle}>Conseil de préparation</Text>
              </View>
              <Text style={styles.tipText}>{product.prepTip}</Text>
            </View>
          ) : null}

          {addedBanner && (
            <TouchableOpacity
              style={styles.addedBanner}
              onPress={() =>
                navigation.navigate('MainTabs', { screen: 'PanierTab' })
              }
            >
              <Ionicons name="checkmark-circle" size={18} color={COLORS.white} />
              <Text style={styles.addedBannerText}>
                Ajouté au panier ! Voir mon panier →
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>

      {/* Bottom Sticky Purchase Bar */}
      <View style={styles.bottomBar}>
        <View style={styles.qtyBox}>
          <TouchableOpacity
            style={styles.qtyBtn}
            onPress={() => setQuantity((q) => Math.max(1, q - 1))}
          >
            <Ionicons name="remove" size={18} color={COLORS.midnight} />
          </TouchableOpacity>
          <Text style={styles.qtyValue}>{quantity}</Text>
          <TouchableOpacity
            style={styles.qtyBtn}
            onPress={() => setQuantity((q) => q + 1)}
          >
            <Ionicons name="add" size={18} color={COLORS.midnight} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.ctaBtn, !inStock && styles.ctaBtnDisabled]}
          onPress={handleAddToCart}
          disabled={!inStock}
          activeOpacity={0.85}
        >
          <Ionicons name="cart" size={18} color={COLORS.white} />
          <Text style={styles.ctaText}>
            {inStock ? `Ajouter · ${formatDZD(total)}` : 'Indisponible'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.iceUltra,
  },
  centerFallback: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scroll: {
    paddingBottom: 24,
  },
  imageBox: {
    height: 270,
    backgroundColor: COLORS.iceLight,
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  missingHero: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.iceLight,
    gap: 6,
  },
  missingHeroText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  favoriteBtn: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 42,
    height: 42,
    borderRadius: RADIUS.full,
    backgroundColor: 'rgba(255,255,255,0.95)',
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.card,
  },
  coldChainPill: {
    position: 'absolute',
    bottom: 14,
    left: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.95)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    ...SHADOWS.card,
  },
  coldChainText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.midnight,
  },
  content: {
    padding: SPACING.lg,
  },
  syncRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: SPACING.sm,
  },
  syncText: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: SPACING.sm,
  },
  chip: {
    backgroundColor: COLORS.iceLight,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
  },
  chipDz: {
    backgroundColor: '#e0f2fe',
  },
  chipBio: {
    backgroundColor: COLORS.greenLight,
  },
  chipText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.royal,
  },
  title: {
    fontSize: 21,
    fontWeight: '800',
    color: COLORS.textDark,
    lineHeight: 27,
    marginBottom: SPACING.sm,
  },
  ratingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: SPACING.lg,
  },
  starsBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingValue: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  reviewsCount: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  originText: {
    fontSize: 12.5,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  priceCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  priceLine: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  price: {
    fontSize: 23,
    fontWeight: '900',
    color: COLORS.royal,
  },
  oldPrice: {
    fontSize: 14,
    color: COLORS.textLight,
    textDecorationLine: 'line-through',
  },
  unitDesc: {
    fontSize: 12.5,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  stockBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
  },
  stockText: {
    fontSize: 12,
    fontWeight: '700',
  },
  sectionTitle: {
    fontSize: 15.5,
    fontWeight: '800',
    color: COLORS.textDark,
    marginBottom: SPACING.sm,
  },
  description: {
    fontSize: 14,
    color: COLORS.textBody,
    lineHeight: 21,
    marginBottom: SPACING.lg,
  },
  sectionBox: {
    marginBottom: SPACING.lg,
  },
  nutritionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  nutriCard: {
    width: '48.5%',
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    padding: SPACING.md,
  },
  nutriLabel: {
    fontSize: 11.5,
    color: COLORS.textMuted,
    fontWeight: '600',
    marginBottom: 2,
  },
  nutriValue: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  tipBox: {
    backgroundColor: COLORS.iceLight,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.royal,
  },
  tipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  tipTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: COLORS.midnight,
  },
  tipText: {
    fontSize: 13,
    color: COLORS.textBody,
    lineHeight: 19,
  },
  addedBanner: {
    marginTop: SPACING.lg,
    backgroundColor: COLORS.green,
    padding: SPACING.md,
    borderRadius: RADIUS.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  addedBannerText: {
    color: COLORS.white,
    fontWeight: '800',
    fontSize: 14,
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    backgroundColor: COLORS.white,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  qtyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.iceUltra,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    height: 46,
  },
  qtyBtn: {
    width: 38,
    height: 46,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qtyValue: {
    minWidth: 28,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  ctaBtn: {
    flex: 1,
    height: 46,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.royal,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  ctaBtnDisabled: {
    backgroundColor: COLORS.textLight,
  },
  ctaText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '800',
  },
});
