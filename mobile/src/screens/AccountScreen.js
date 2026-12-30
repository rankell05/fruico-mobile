import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';
import { fetchCurrentUser, logoutUser } from '../store/authSlice';
import { orderAPI } from '../api/services';
import { formatDZD } from '../constants/catalog';
import LoginScreen from './LoginScreen';

export default function AccountScreen({ navigation }) {
  const dispatch = useDispatch();
  const { user, token, verifying } = useSelector((state) => state.auth);

  const [jwtStatus, setJwtStatus] = useState('');
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  const loadOrders = async () => {
    setOrdersLoading(true);
    try {
      const list = await orderAPI.getAll();
      setOrders(Array.isArray(list) ? list.slice(0, 5) : []);
    } catch {
      setOrders([]);
    } finally {
      setOrdersLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadOrders();
    }
  }, [user]);

  const handleVerifyJwt = async () => {
    setJwtStatus('');
    const result = await dispatch(fetchCurrentUser());
    if (result.meta.requestStatus === 'fulfilled') {
      setJwtStatus(`✓ Jeton JWT valide (${result.payload.email})`);
    } else {
      setJwtStatus(`✕ ${result.payload || 'Échec de vérification JWT'}`);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          {user ? 'Mon Espace Client' : 'Authentification'}
        </Text>
      </View>

      <View style={styles.body}>
        {!user ? (
          <LoginScreen />
        ) : (
          <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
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

              <View style={styles.tokenBox}>
                <Text style={styles.tokenLabel}>JWT Bearer Token</Text>
                <Text style={styles.tokenValue} numberOfLines={1}>
                  {token ? `${token.slice(0, 32)}...` : 'Non présent'}
                </Text>
              </View>

              <TouchableOpacity
                style={styles.verifyBtn}
                onPress={handleVerifyJwt}
                disabled={verifying}
              >
                {verifying ? (
                  <ActivityIndicator size="small" color={COLORS.royal} />
                ) : (
                  <>
                    <Ionicons name="key-outline" size={16} color={COLORS.royal} />
                    <Text style={styles.verifyText}>Vérifier session (GET /api/auth/me)</Text>
                  </>
                )}
              </TouchableOpacity>

              {jwtStatus ? <Text style={styles.jwtStatus}>{jwtStatus}</Text> : null}
            </View>

            {/* Admin Panel Shortcut */}
            {user.role === 'admin' && (
              <TouchableOpacity
                style={styles.adminBanner}
                onPress={() => navigation.navigate('AdminProducts')}
                activeOpacity={0.85}
              >
                <View style={styles.adminLeft}>
                  <Ionicons name="cube" size={24} color={COLORS.white} />
                  <View>
                    <Text style={styles.adminTitle}>Gestion Catalogue (JWT Admin)</Text>
                    <Text style={styles.adminSub}>
                      Ajouter, modifier ou supprimer des produits MongoDB
                    </Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={20} color={COLORS.white} />
              </TouchableOpacity>
            )}

            {/* Recent Orders */}
            <View style={styles.card}>
              <View style={styles.cardHeaderRow}>
                <Text style={styles.cardTitle}>Dernières commandes (MongoDB)</Text>
                <TouchableOpacity onPress={loadOrders}>
                  <Ionicons name="refresh" size={18} color={COLORS.royal} />
                </TouchableOpacity>
              </View>

              {ordersLoading ? (
                <ActivityIndicator color={COLORS.royal} style={{ marginVertical: 12 }} />
              ) : orders.length === 0 ? (
                <Text style={styles.emptyOrders}>Aucune commande enregistrée.</Text>
              ) : (
                orders.map((ord) => (
                  <View key={ord._id || ord.orderRef} style={styles.orderRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.orderRef}>{ord.orderRef}</Text>
                      <Text style={styles.orderMeta}>
                        {ord.customer?.fullName} · {ord.customer?.wilayaName}
                      </Text>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={styles.orderPrice}>{formatDZD(ord.totalAmount)}</Text>
                      <Text style={styles.orderStatus}>{ord.status || 'En attente'}</Text>
                    </View>
                  </View>
                ))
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
        )}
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
  tokenBox: {
    width: '100%',
    backgroundColor: COLORS.iceUltra,
    borderRadius: RADIUS.sm,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  tokenLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textMuted,
    marginBottom: 2,
  },
  tokenValue: {
    fontSize: 12,
    color: COLORS.midnight,
    fontFamily: 'monospace',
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
  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textDark,
    marginBottom: 4,
  },
  emptyOrders: {
    fontSize: 13,
    color: COLORS.textMuted,
    paddingVertical: 8,
  },
  orderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.iceLight,
  },
  orderRef: {
    fontSize: 13.5,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  orderMeta: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  orderPrice: {
    fontSize: 13.5,
    fontWeight: '800',
    color: COLORS.royal,
  },
  orderStatus: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.green,
    marginTop: 2,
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
