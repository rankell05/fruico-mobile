import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Modal,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Keyboard,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SPACING } from '../theme/theme';
import {
  WILAYAS_ALGERIE,
  FREE_SHIPPING_THRESHOLD,
  formatDZD,
} from '../constants/catalog';
import { orderAPI } from '../api/services';
import { clearCart } from '../store/cartSlice';
import { saveUserOrderRecord } from '../utils/userOrdersStorage';

export default function CheckoutScreen({ navigation }) {
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();
  const scrollRef = useRef(null);
  const phoneRef = useRef(null);
  const addressRef = useRef(null);
  const notesRef = useRef(null);

  const { items, discountPercent } = useSelector((state) => state.cart);
  const { user } = useSelector((state) => state.auth);

  const [fullName, setFullName] = useState(user?.name || '');
  const [phone, setPhone] = useState('');
  const [wilayaCode, setWilayaCode] = useState('16');
  const [address, setAddress] = useState('');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [wilayaModalVisible, setWilayaModalVisible] = useState(false);

  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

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

  const selectedWilaya =
    WILAYAS_ALGERIE.find((w) => w.code === wilayaCode) || WILAYAS_ALGERIE[0];

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountAmount = Math.round((subtotal * discountPercent) / 100);
  const shippingFee =
    subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : selectedWilaya.deliveryFee;
  const totalAmount = Math.max(0, subtotal - discountAmount + shippingFee);

  const handleSubmit = async () => {
    Keyboard.dismiss();
    setErrorMsg('');
    if (!fullName.trim() || !phone.trim() || !address.trim()) {
      setErrorMsg('Veuillez renseigner votre nom complet, téléphone et adresse.');
      scrollRef.current?.scrollTo({ y: 0, animated: true });
      return;
    }

    setSubmitting(true);
    const orderRef = `FRU-DZ-${Math.floor(1000 + Math.random() * 9000)}`;
    const payload = {
      orderRef,
      customer: {
        fullName: fullName.trim(),
        phone: phone.trim(),
        wilayaCode: selectedWilaya.code,
        wilayaName: selectedWilaya.name,
        address: address.trim(),
        deliveryNotes: deliveryNotes.trim(),
      },
      items: items.map((item) => ({
        productId: String(item.id),
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        imageUrl: item.imageUrl,
      })),
      subtotal,
      shippingFee,
      discountAmount,
      totalAmount,
    };

    try {
      const response = await orderAPI.create(payload);
      const savedOrder = response?.order || payload;
      const userId = user ? String(user.id || user._id || user.email) : null;
      await saveUserOrderRecord(userId, savedOrder);
      dispatch(clearCart());
      setConfirmedOrder(savedOrder);
    } catch (err) {
      setErrorMsg(err.message || 'Impossible de valider la commande.');
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <View style={[styles.container, { paddingBottom: insets.bottom }]}>
        <View style={styles.confirmBox}>
          <View style={styles.confirmIcon}>
            <Ionicons name="checkmark-circle" size={64} color={COLORS.green} />
          </View>
          <Text style={styles.confirmTitle}>Commande confirmée !</Text>
          <Text style={styles.confirmRef}>Référence : {confirmedOrder.orderRef}</Text>
          <Text style={styles.confirmDesc}>
            Votre commande est bien enregistrée. Paiement à la livraison en camion frigorifique -18°C ({selectedWilaya.delay}).
          </Text>

          <View style={styles.confirmSummary}>
            <Text style={styles.confirmSummaryText}>
              Total à payer : {formatDZD(confirmedOrder.totalAmount)}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.doneBtn}
            onPress={() =>
              navigation.reset({
                index: 0,
                routes: [{ name: 'MainTabs', params: { screen: 'ProduitsTab' } }],
              })
            }
          >
            <Text style={styles.doneBtnText}>Retour au catalogue</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollRef}
        style={styles.container}
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: 36 + insets.bottom + keyboardHeight },
        ]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sectionTitle}>Coordonnées de livraison</Text>

        {errorMsg ? (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle" size={18} color={COLORS.red} />
            <Text style={styles.errorText}>{errorMsg}</Text>
          </View>
        ) : null}

        <Text style={styles.label}>Nom complet *</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex: Sara Benali"
          placeholderTextColor={COLORS.textLight}
          value={fullName}
          onChangeText={setFullName}
          returnKeyType="next"
          onSubmitEditing={() => phoneRef.current?.focus()}
        />

        <Text style={styles.label}>Numéro de téléphone *</Text>
        <TextInput
          ref={phoneRef}
          style={styles.input}
          placeholder="Ex: 0550 12 34 56"
          placeholderTextColor={COLORS.textLight}
          keyboardType="phone-pad"
          value={phone}
          onChangeText={setPhone}
          returnKeyType="next"
          onSubmitEditing={() => addressRef.current?.focus()}
        />

        <Text style={styles.label}>Wilaya de livraison *</Text>
        <TouchableOpacity
          style={styles.selectBtn}
          onPress={() => {
            Keyboard.dismiss();
            setWilayaModalVisible(true);
          }}
        >
          <View>
            <Text style={styles.selectText}>
              {selectedWilaya.code} - {selectedWilaya.name}
            </Text>
            <Text style={styles.selectSub}>
              {selectedWilaya.delay} ·{' '}
              {shippingFee === 0 ? 'Gratuit' : formatDZD(selectedWilaya.deliveryFee)}
            </Text>
          </View>
          <Ionicons name="chevron-down" size={20} color={COLORS.textMuted} />
        </TouchableOpacity>

        <Text style={styles.label}>Adresse précise *</Text>
        <TextInput
          ref={addressRef}
          style={styles.input}
          placeholder="Rue, cité, bâtiment..."
          placeholderTextColor={COLORS.textLight}
          value={address}
          onChangeText={setAddress}
          returnKeyType="next"
          onSubmitEditing={() => notesRef.current?.focus()}
        />

        <Text style={styles.label}>Instructions (optionnel)</Text>
        <TextInput
          ref={notesRef}
          style={[styles.input, styles.textArea]}
          placeholder="Code porte, disponibilités..."
          placeholderTextColor={COLORS.textLight}
          multiline
          value={deliveryNotes}
          onChangeText={setDeliveryNotes}
        />

        <View style={styles.summaryCard}>
          <Text style={styles.summaryHeading}>Récapitulatif</Text>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Articles ({items.length})</Text>
            <Text style={styles.rowVal}>{formatDZD(subtotal)}</Text>
          </View>
          {discountAmount > 0 && (
            <View style={styles.row}>
              <Text style={[styles.rowLabel, { color: COLORS.green }]}>Remise</Text>
              <Text style={[styles.rowVal, { color: COLORS.green }]}>
                -{formatDZD(discountAmount)}
              </Text>
            </View>
          )}
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Livraison frigorifique -18°C</Text>
            <Text style={styles.rowVal}>
              {shippingFee === 0 ? 'Gratuite' : formatDZD(shippingFee)}
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.row}>
            <Text style={styles.totalLabel}>Total à la livraison</Text>
            <Text style={styles.totalVal}>{formatDZD(totalAmount)}</Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.submitBtn, submitting && { opacity: 0.7 }]}
          onPress={handleSubmit}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <>
              <Ionicons name="checkmark-done" size={20} color={COLORS.white} />
              <Text style={styles.submitText}>
                Confirmer · {formatDZD(totalAmount)}
              </Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>

      {/* Wilaya Picker Modal */}
      <Modal
        visible={wilayaModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setWilayaModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalSheet, { paddingBottom: Math.max(insets.bottom, SPACING.lg) }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Choisir une Wilaya</Text>
              <TouchableOpacity onPress={() => setWilayaModalVisible(false)}>
                <Ionicons name="close" size={24} color={COLORS.midnight} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={WILAYAS_ALGERIE}
              keyExtractor={(w) => w.code}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.wilayaRow,
                    item.code === wilayaCode && styles.wilayaRowActive,
                  ]}
                  onPress={() => {
                    setWilayaCode(item.code);
                    setWilayaModalVisible(false);
                  }}
                >
                  <View>
                    <Text style={styles.wilayaName}>
                      {item.code} - {item.name}
                    </Text>
                    <Text style={styles.wilayaDelay}>{item.delay}</Text>
                  </View>
                  <Text style={styles.wilayaFee}>{formatDZD(item.deliveryFee)}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.iceUltra,
  },
  scroll: {
    padding: SPACING.lg,
    flexGrow: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textDark,
    marginBottom: SPACING.md,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.redLight,
    padding: SPACING.md,
    borderRadius: RADIUS.sm,
    marginBottom: SPACING.md,
  },
  errorText: {
    color: '#991b1b',
    fontSize: 13,
    flex: 1,
    fontWeight: '600',
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textBody,
    marginBottom: 6,
    marginTop: SPACING.sm,
  },
  input: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.md,
    height: 46,
    fontSize: 14,
    color: COLORS.textDark,
  },
  textArea: {
    height: 78,
    paddingTop: 10,
    textAlignVertical: 'top',
  },
  selectBtn: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: 11,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  selectText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  selectSub: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  summaryCard: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.lg,
    marginTop: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  summaryHeading: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textDark,
    marginBottom: SPACING.sm,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  rowLabel: {
    fontSize: 13.5,
    color: COLORS.textMuted,
  },
  rowVal: {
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
  submitBtn: {
    backgroundColor: COLORS.royal,
    height: 50,
    borderRadius: RADIUS.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  submitText: {
    color: COLORS.white,
    fontSize: 15.5,
    fontWeight: '800',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(9,21,64,0.5)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: RADIUS.lg,
    borderTopRightRadius: RADIUS.lg,
    padding: SPACING.lg,
    maxHeight: '75%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  wilayaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.iceLight,
    borderRadius: RADIUS.xs,
  },
  wilayaRowActive: {
    backgroundColor: COLORS.iceLight,
  },
  wilayaName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  wilayaDelay: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  wilayaFee: {
    fontSize: 13.5,
    fontWeight: '800',
    color: COLORS.royal,
  },
  confirmBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  confirmIcon: {
    marginBottom: SPACING.md,
  },
  confirmTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.textDark,
    marginBottom: 6,
  },
  confirmRef: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.royal,
    backgroundColor: COLORS.iceLight,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    marginBottom: SPACING.md,
  },
  confirmDesc: {
    fontSize: 14,
    color: COLORS.textBody,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: SPACING.lg,
  },
  confirmSummary: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    padding: SPACING.md,
    marginBottom: SPACING.xl,
  },
  confirmSummaryText: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  doneBtn: {
    backgroundColor: COLORS.royal,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: RADIUS.sm,
  },
  doneBtnText: {
    color: COLORS.white,
    fontWeight: '800',
    fontSize: 15,
  },
});
