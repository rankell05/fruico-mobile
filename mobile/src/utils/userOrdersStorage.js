import AsyncStorage from '@react-native-async-storage/async-storage';

const getOrdersKey = (userId) =>
  userId ? `fruico_mobile_orders_${userId}` : null;

export async function saveUserOrderRecord(userId, order) {
  const key = getOrdersKey(userId);
  if (!key || !order?.orderRef) return;
  try {
    const raw = await AsyncStorage.getItem(key);
    const existing = raw ? JSON.parse(raw) : [];
    const filtered = existing.filter((o) => o.orderRef !== order.orderRef);
    const next = [order, ...filtered];
    await AsyncStorage.setItem(key, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
}

export async function getUserOrderRecords(userId) {
  const key = getOrdersKey(userId);
  if (!key) return [];
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}
