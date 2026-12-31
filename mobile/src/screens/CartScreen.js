import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  TextInput,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useScrollToTop } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';
import { FREE_SHIPPING_THRESHOLD, formatDZD } from '../constants/catalog';
import { resolveProductImage } from '../utils/productImages';
import {
  updateQuantity,
  removeFromCart,
  applyPromoCode,
  removePromoCode,
  clearCart,
} from '../store/cartSlice';

export default function CartScreen({ navigation }) {
  const dispatch = useDispatch();
  const listRef = useRef(null);
  useScrollToTop(listRef);
  const { items, promoCode, discountPercent, promoError } = useSelector(
    (state) => state.cart
  );
  const [promoInput, setPromoInput] = useState('');

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountAmount = Math.round((subtotal * discountPercent) / 100);
  const totalAfterDiscount = Math.max(0, subtotal - discountAmount);
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const shippingProgress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  if (items.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Mon Panier</Text>
        </View>
        <View style={styles.body}>
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconBox}>
            <Ionicons name="cart-outline" size={52} color={COLORS.royal} />
          </View>
          <Text style={styles.emptyTitle}>Votre panier est vide</Text>
          <Text style={styles.emptySubtitle}>
            Découvrez nos fruits surgelés IQF à -18°C et profitez de la livraison gratuite dès{' '}
            {formatDZD(FREE_SHIPPING_THRESHOLD)}.
          </Text>
          <TouchableOpacity
            style={styles.browseBtn}
            onPress={() => navigation.navigate('ProduitsTab')}
          >
            <Text style={styles.browseBtnText}>Explorer le catalogue</Text>
          </TouchableOpacity>
        </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Mon Panier ({items.length})</Text>
        <TouchableOpacity onPress={() => dispatch(clearCart())}>
          <Text style={styles.clearLink}>Vider</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.body}>
      {/* Free shipping progress */}
      <View style={styles.shippingCard}>
        <View style={styles.shippingRow}>
          <Ionicons name="snow" size={16} color={COLORS.royal} />
          <Text style={styles.shippingText}>
            {remainingForFreeShipping === 0
              ? '🎉 Livraison réfrigérée gratuite débloquée !'
              : `Ajoutez ${formatDZD(remainingForFreeShipping)} pour la livraison gratuite`}
          </Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${shippingProgress}%` }]} />
        </View>
      </View>

      <FlatList
        ref={listRef}
        data={items}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          const thumbSource = resolveProductImage(item.imageUrl);
          return (
            <View style={styles.cartRow}>
              {thumbSource ? (
                <Image
                  source={thumbSource}
                  style={styles.thumb}
                  resizeMode="cover"
                />
              ) : (
                <View style={[styles.thumb, styles.missingThumb]}>
                  <Ionicons name="image-outline" size={24} color={COLORS.textMuted} />
                </View>
              )}
            <View style={styles.itemInfo}>
              <Text style={styles.itemTitle} numberOfLines={2}>
                {item.name}
              </Text>
              <Text style={styles.itemMeta}>{item.weight}</Text>
              <Text style={styles.itemPrice}>
                {formatDZD(item.price * item.quantity)}
              </Text>
            </View>

            <View style={styles.itemActions}>
              <TouchableOpacity
                onPress={() => dispatch(removeFromCart(item.id))}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons name="trash-outline" size={18} color={COLORS.red} />
              </TouchableOpacity>

              <View style={styles.stepper}>
                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() =>
                    dispatch(updateQuantity({ id: item.id, quantity: item.quantity - 1 }))
                  }
                >
                  <Ionicons name="remove" size={15} color={COLORS.midnight} />
                </TouchableOpacity>
                <Text style={styles.stepValue}>{item.quantity}</Text>
                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() =>
                    dispatch(updateQuantity({ id: item.id, quantity: item.quantity + 1 }))
                  }
                >
                  <Ionicons name="add" size={15} color={COLORS.midnight} />
                </TouchableOpacity>
              </View>
            </View>
          </View>
          );
        }}
        ListFooterComponent={
          <View style={styles.footerCard}>
            {/* Promo code */}
            <Text style={styles.promoLabel}>Code promo (ex: ENSTA2026 ou FRUICO10)</Text>
            <View style={styles.promoRow}>
              <TextInput
                style={styles.promoInput}
                placeholder="Entrer un code..."
                placeholderTextColor={COLORS.textLight}
                value={promoInput}
                onChangeText={setPromoInput}
                autoCapitalize="characters"
              />
              <TouchableOpacity
                style={styles.promoApplyBtn}
                onPress={() => dispatch(applyPromoCode(promoInput))}
              >
                <Text style={styles.promoApplyText}>Appliquer</Text>
              </TouchableOpacity>
            </View>

            {promoError ? <Text style={styles.promoError}>{promoError}</Text> : null}

            {promoCode ? (
              <View style={styles.promoActivePill}>
                <Text style={styles.promoActiveText}>
                  Code {promoCode} appliqué (-{discountPercent}%)
                </Text>
                <TouchableOpacity onPress={() => dispatch(removePromoCode())}>
                  <Ionicons name="close-circle" size={18} color={COLORS.green} />
                </TouchableOpacity>
              </View>
            ) : null}

            {/* Totals */}
            <View style={styles.summaryLine}>
              <Text style={styles.summaryLabel}>Sous-total</Text>
              <Text style={styles.summaryVal}>{formatDZD(subtotal)}</Text>
            </View>
            {discountAmount > 0 && (
              <View style={styles.summaryLine}>
                <Text style={[styles.summaryLabel, { color: COLORS.green }]}>
                  Remise ({promoCode})
                </Text>
                <Text style={[styles.summaryVal, { color: COLORS.green }]}>
                  -{formatDZD(discountAmount)}
                </Text>
              </View>
            )}
            <View style={styles.divider} />
            <View style={styles.summaryLine}>
              <Text style={styles.totalLabel}>Total estimé (hors livraison)</Text>
              <Text style={styles.totalVal}>{formatDZD(totalAfterDiscount)}</Text>
            </View>

            <TouchableOpacity
              style={styles.checkoutBtn}
              onPress={() => navigation.navigate('Checkout')}
              activeOpacity={0.85}
            >
              <Text style={styles.checkoutText}>Passer la commande</Text>
              <Ionicons name="arrow-forward" size={18} color={COLORS.white} />
            </TouchableOpacity>
          </View>
        }
      />
      </View>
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
    paddingVertical: SPACING.md + 2,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.white,
  },
  clearLink: {
    color: COLORS.ice,
    fontSize: 13.5,
    fontWeight: '700',
  },
  shippingCard: {
    backgroundColor: COLORS.white,
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.md,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  shippingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  shippingText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.textDark,
    flex: 1,
  },
  progressTrack: {
    height: 6,
    backgroundColor: COLORS.iceLight,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.royal,
  },
  listContent: {
    padding: SPACING.lg,
    paddingBottom: 32,
  },
  cartRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    gap: SPACING.md,
    ...SHADOWS.card,
  },
  thumb: {
    width: 72,
    height: 72,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.iceLight,
  },
  missingThumb: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  itemMeta: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  itemPrice: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.royal,
  },
  itemActions: {
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.iceUltra,
    borderRadius: RADIUS.xs,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  stepBtn: {
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  stepValue: {
    minWidth: 22,
    textAlign: 'center',
    fontWeight: '700',
    fontSize: 13.5,
    color: COLORS.textDark,
  },
  footerCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    marginTop: SPACING.sm,
  },
  promoLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.textBody,
    marginBottom: 6,
  },
  promoRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: 8,
  },
  promoInput: {
    flex: 1,
    height: 42,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.md,
    fontSize: 13.5,
    color: COLORS.textDark,
    backgroundColor: COLORS.iceUltra,
  },
  promoApplyBtn: {
    backgroundColor: COLORS.midnight,
    paddingHorizontal: 14,
    borderRadius: RADIUS.sm,
    justifyContent: 'center',
  },
  promoApplyText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 13,
  },
  promoError: {
    color: COLORS.red,
    fontSize: 12,
    marginBottom: 8,
  },
  promoActivePill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.greenLight,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.sm,
    marginBottom: SPACING.md,
  },
  promoActiveText: {
    color: '#065f46',
    fontWeight: '700',
    fontSize: 12.5,
  },
  summaryLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  summaryLabel: {
    fontSize: 13.5,
    color: COLORS.textMuted,
  },
  summaryVal: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.md,
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  totalVal: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.royal,
  },
  checkoutBtn: {
    marginTop: SPACING.lg,
    backgroundColor: COLORS.royal,
    height: 48,
    borderRadius: RADIUS.sm,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  checkoutText: {
    color: COLORS.white,
    fontSize: 15.5,
    fontWeight: '800',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  emptyIconBox: {
    width: 94,
    height: 94,
    borderRadius: 47,
    backgroundColor: COLORS.iceLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  emptyTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.textDark,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: SPACING.xl,
  },
  browseBtn: {
    backgroundColor: COLORS.royal,
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: RADIUS.sm,
  },
  browseBtnText: {
    color: COLORS.white,
    fontWeight: '800',
    fontSize: 14.5,
  },
});
