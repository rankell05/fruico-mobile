import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useScrollToTop, useFocusEffect } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';
import { fetchCurrentUser, logoutUser } from '../store/authSlice';
import { orderAPI } from '../api/services';
import { formatDZD } from '../constants/catalog';
import { getUserOrderRecords } from '../utils/userOrdersStorage';

function getStatusBadgeColors(status) {
  const s = (status || '').toLowerCase();
  if (s.includes('livr') && !s.includes('cours')) {
    return { bg: COLORS.greenLight, text: '#065f46' };
  }
  if (s.includes('cours') || s.includes('confir')) {
    return { bg: COLORS.iceLight, text: COLORS.royal };
  }
  if (s.includes('annul')) {
    return { bg: COLORS.redLight, text: '#991b1b' };
  }
  return { bg: COLORS.amberLight, text: '#92400e' };
}

export default function AccountScreen({ navigation }) {
  const dispatch = useDispatch();
  const scrollRef = useRef(null);
  useScrollToTop(scrollRef);

  const { user, verifying } = useSelector((state) => state.auth);
  const [sessionStatus, setSessionStatus] = useState('');
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  const userId = user ? String(user.id || user._id || user.email) : null;

  const loadOrders = useCallback(async () => {
    if (!userId) return;
    setOrdersLoading(true);
    try {
      const [localOrders, remoteOrders] = await Promise.all([
        getUserOrderRecords(userId),
        orderAPI.getAll().catch(() => []),
      ]);

      const remoteMap = new Map();
      if (Array.isArray(remoteOrders)) {
        remoteOrders.forEach((ord) => {
          if (ord?.orderRef) remoteMap.set(ord.orderRef, ord);
        });
      }

      // Show only orders placed by this connected account, enriched with live server status
      const merged = localOrders.map((localOrd) => {
        const live = remoteMap.get(localOrd.orderRef);
        return live ? { ...localOrd, ...live } : localOrd;
      });
      setOrders(merged);
    } finally {
      setOrdersLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  useFocusEffect(
    useCallback(() => {
      loadOrders();
    }, [loadOrders])
  );

  const handleVerifySession = async () => {
    setSessionStatus('');
    const result = await dispatch(fetchCurrentUser());
    if (result.meta.requestStatus === 'fulfilled') {
      setSessionStatus(`✓ Profil synchronisé (${result.payload.email})`);
    } else {
      setSessionStatus(`✕ ${result.payload || 'Impossible de rafraîchir le profil'}`);
    }
  };

  if (!user) return null;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Mon Profil</Text>
      </View>

      <View style={styles.body}>
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={ordersLoading}
              onRefresh={loadOrders}
              colors={[COLORS.royal]}
            />
          }
        >
          {/* Profile Card */}
          <View style={styles.profileCard}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {user.name ? user.name[0].toUpperCase() : 'U'}
              </Text>
            </View>
            <Text style={styles.userName}>{user.name}</Text>
            <Text style={styles.userEmail}>{user.email}</Text>
            <View style={styles.rolePill}>
              <Ionicons name="shield-checkmark" size={14} color={COLORS.royal} />
              <Text style={styles.roleText}>
                Rôle : {user.role === 'admin' ? 'Administrateur' : 'Client'}
              </Text>
            </View>

            <TouchableOpacity
              style={styles.verifyBtn}
              onPress={handleVerifySession}
              disabled={verifying}
            >
              {verifying ? (
                <ActivityIndicator size="small" color={COLORS.royal} />
              ) : (
                <>
                  <Ionicons name="refresh-outline" size={16} color={COLORS.royal} />
                  <Text style={styles.verifyText}>Actualiser mon profil</Text>
                </>
              )}
            </TouchableOpacity>

            {sessionStatus ? <Text style={styles.jwtStatus}>{sessionStatus}</Text> : null}
          </View>

          {/* Admin Panel Shortcut */}
          {user.role === 'admin' && (
            <TouchableOpacity
              style={styles.adminBanner}
              onPress={() => navigation.navigate('AdminProducts')}
              activeOpacity={0.85}
            >
              <View style={styles.adminLeft}>
                <Ionicons name="stats-chart" size={24} color={COLORS.white} />
                <View>
                  <Text style={styles.adminTitle}>Tableau de Bord Admin</Text>
                  <Text style={styles.adminSub}>
                    Statistiques, produits, commandes et clients
                  </Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={20} color={COLORS.white} />
            </TouchableOpacity>
          )}

          {/* Mes Commandes Section */}
          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <View style={styles.ordersTitleRow}>
                <Ionicons name="receipt-outline" size={18} color={COLORS.royal} />
                <Text style={styles.cardTitle}>Mes Commandes ({orders.length})</Text>
              </View>
              <TouchableOpacity onPress={loadOrders}>
                <Ionicons name="refresh" size={18} color={COLORS.royal} />
              </TouchableOpacity>
            </View>

            {ordersLoading && orders.length === 0 ? (
              <ActivityIndicator color={COLORS.royal} style={{ marginVertical: 14 }} />
            ) : orders.length === 0 ? (
              <View style={styles.emptyOrdersBox}>
                <Text style={styles.emptyOrders}>
                  Vous n'avez encore passé aucune commande avec ce compte.
                </Text>
              </View>
            ) : (
              orders.map((ord) => {
                const badgeColors = getStatusBadgeColors(ord.status);
                const itemsSummary = Array.isArray(ord.items)
                  ? ord.items.map((it) => `${it.quantity}× ${it.name}`).join(', ')
                  : '';
                return (
                  <View key={ord._id || ord.orderRef} style={styles.orderCard}>
                    <View style={styles.orderTopRow}>
                      <Text style={styles.orderRef}>{ord.orderRef}</Text>
                      <View
                        style={[
                          styles.statusBadge,
                          { backgroundColor: badgeColors.bg },
                        ]}
                      >
                        <Text
                          style={[styles.statusText, { color: badgeColors.text }]}
                        >
                          {ord.status || 'En attente'}
                        </Text>
                      </View>
                    </View>

                    {itemsSummary ? (
                      <Text style={styles.orderItems} numberOfLines={2}>
                        {itemsSummary}
                      </Text>
                    ) : null}

                    <View style={styles.orderBottomRow}>
                      <Text style={styles.orderMeta}>
                        {ord.customer?.wilayaName || 'Livraison'}
                      </Text>
                      <Text style={styles.orderPrice}>
                        {formatDZD(ord.totalAmount)}
                      </Text>
                    </View>
                  </View>
                );
              })
            )}
          </View>

          <TouchableOpacity
            style={styles.logoutBtn}
            onPress={() => dispatch(logoutUser())}
          >
            <Ionicons name="log-out-outline" size={18} color={COLORS.red} />
            <Text style={styles.logoutText}>Se déconnecter</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.midnight,
  },
  header: {
    backgroundColor: COLORS.midnight,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md + 2,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.white,
  },
  body: {
    flex: 1,
    backgroundColor: COLORS.iceUltra,
  },
  scroll: {
    padding: SPACING.lg,
    paddingBottom: 36,
  },
  profileCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    alignItems: 'center',
    marginBottom: SPACING.md,
    ...SHADOWS.card,
  },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: COLORS.royal,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  avatarText: {
    color: COLORS.white,
    fontSize: 26,
    fontWeight: '900',
  },
  userName: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  userEmail: {
    fontSize: 13.5,
    color: COLORS.textMuted,
    marginBottom: SPACING.sm,
  },
  rolePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.iceLight,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    marginBottom: SPACING.md,
  },
  roleText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.royal,
  },
  verifyBtn: {
    width: '100%',
    borderWidth: 1,
    borderColor: COLORS.royal,
    borderRadius: RADIUS.sm,
    paddingVertical: 10,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  verifyText: {
    color: COLORS.royal,
    fontSize: 13,
    fontWeight: '700',
  },
  jwtStatus: {
    marginTop: 8,
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  adminBanner: {
    backgroundColor: COLORS.royal,
    borderRadius: RADIUS.md,
    padding: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
    ...SHADOWS.card,
  },
  adminLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  adminTitle: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '800',
  },
  adminSub: {
    color: COLORS.ice,
    fontSize: 12,
    marginTop: 2,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  ordersTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  cardTitle: {
    fontSize: 15.5,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  emptyOrdersBox: {
    paddingVertical: 10,
  },
  emptyOrders: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  orderCard: {
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.iceLight,
    gap: 5,
  },
  orderTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderRef: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  statusBadge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  statusText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  orderItems: {
    fontSize: 12.5,
    color: COLORS.textBody,
  },
  orderBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderMeta: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  orderPrice: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.royal,
  },
  logoutBtn: {
    backgroundColor: COLORS.redLight,
    borderRadius: RADIUS.sm,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  logoutText: {
    color: '#991b1b',
    fontSize: 14.5,
    fontWeight: '800',
  },
});
