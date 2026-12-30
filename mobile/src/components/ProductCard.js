import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';
import { formatDZD } from '../constants/catalog';
import { resolveProductImage } from '../utils/productImages';

export default function ProductCard({
  product,
  isFavorite,
  onPress,
  onAddToCart,
  onToggleFavorite,
}) {
  const [imgError, setImgError] = useState(false);
  const imageSource = resolveProductImage(product.imageUrl || product.image);
  const inStock = product.inStock !== false && (product.stock ?? product.stockCount ?? 1) > 0;
  const hasDiscount = Number(product.oldPrice) > Number(product.price);

  const badgeBg =
    product.badgeType === 'promo'
      ? COLORS.red
      : product.badgeType === 'bio'
      ? COLORS.green
      : product.badgeType === 'hot'
      ? COLORS.amber
      : COLORS.royal;

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.88}
    >
      <View style={styles.imageWrapper}>
        {imageSource && !imgError ? (
          <Image
            source={imageSource}
            style={styles.image}
            resizeMode="cover"
            onError={() => setImgError(true)}
          />
        ) : (
          <View style={styles.missingImage}>
            <Ionicons name="image-outline" size={28} color={COLORS.textMuted} />
            <Text style={styles.missingImageText}>Image manquante</Text>
          </View>
        )}

        {product.badge ? (
          <View style={[styles.badge, { backgroundColor: badgeBg }]}>
            <Text style={styles.badgeText} numberOfLines={1}>
              {product.badge}
            </Text>
          </View>
        ) : null}

        <TouchableOpacity
          style={styles.heartBtn}
          onPress={onToggleFavorite}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons
            name={isFavorite ? 'heart' : 'heart-outline'}
            size={18}
            color={isFavorite ? COLORS.red : COLORS.midnight}
          />
        </TouchableOpacity>

        <View style={styles.tempPill}>
          <Ionicons name="snow" size={11} color={COLORS.royal} />
          <Text style={styles.tempText}>{product.temperature || '-18°C'}</Text>
        </View>
      </View>

      <View style={styles.body}>
        <View style={styles.metaRow}>
          <Text style={styles.category} numberOfLines={1}>
            {product.isAlgerian ? '🇩🇿 ' : ''}
            {product.weight || '1 kg'}
          </Text>
          <View style={styles.ratingBox}>
            <Ionicons name="star" size={12} color={COLORS.amber} />
            <Text style={styles.ratingText}>
              {Number(product.rating || 4.8).toFixed(1)}
            </Text>
          </View>
        </View>

        <Text style={styles.title} numberOfLines={2}>
          {product.name}
        </Text>

        <View style={styles.priceRow}>
          <Text style={styles.price}>{formatDZD(product.price)}</Text>
          {hasDiscount && (
            <Text style={styles.oldPrice}>{formatDZD(product.oldPrice)}</Text>
          )}
        </View>

        <TouchableOpacity
          style={[styles.addBtn, !inStock && styles.addBtnDisabled]}
          onPress={onAddToCart}
          disabled={!inStock}
          activeOpacity={0.8}
        >
          <Ionicons
            name={inStock ? 'cart-outline' : 'close-circle-outline'}
            size={15}
            color={inStock ? COLORS.white : COLORS.textMuted}
          />
          <Text style={[styles.addBtnText, !inStock && styles.addBtnTextDisabled]}>
            {inStock ? 'Ajouter' : 'Épuisé'}
          </Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    marginBottom: SPACING.md,
    ...SHADOWS.card,
  },
  imageWrapper: {
    position: 'relative',
    height: 136,
    backgroundColor: COLORS.iceLight,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  missingImage: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.iceLight,
    gap: 4,
  },
  missingImageText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  badge: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: RADIUS.xs,
    maxWidth: '68%',
  },
  badgeText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '800',
  },
  heartBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 30,
    height: 30,
    borderRadius: RADIUS.full,
    backgroundColor: 'rgba(255,255,255,0.92)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  tempPill: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(255,255,255,0.92)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
  },
  tempText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.midnight,
  },
  body: {
    padding: SPACING.sm + 2,
    flex: 1,
    justifyContent: 'space-between',
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  category: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '600',
    flex: 1,
  },
  ratingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  ratingText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  title: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.textDark,
    lineHeight: 18,
    minHeight: 36,
    marginBottom: 6,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    marginBottom: 8,
    flexWrap: 'wrap',
  },
  price: {
    fontSize: 14.5,
    fontWeight: '800',
    color: COLORS.royal,
  },
  oldPrice: {
    fontSize: 11,
    color: COLORS.textLight,
    textDecorationLine: 'line-through',
  },
  addBtn: {
    backgroundColor: COLORS.royal,
    borderRadius: RADIUS.sm,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  addBtnDisabled: {
    backgroundColor: COLORS.iceLight,
  },
  addBtnText: {
    color: COLORS.white,
    fontSize: 12.5,
    fontWeight: '700',
  },
  addBtnTextDisabled: {
    color: COLORS.textMuted,
  },
});
