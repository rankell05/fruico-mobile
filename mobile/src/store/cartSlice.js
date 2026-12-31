import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';

const getCartStorageKey = (ownerId) =>
  ownerId ? `fruico_mobile_cart_${ownerId}` : null;

const persistCart = (ownerId, items) => {
  const key = getCartStorageKey(ownerId);
  if (!key) return;
  AsyncStorage.setItem(key, JSON.stringify(items)).catch(() => {});
};

export const hydrateCart = createAsyncThunk('cart/hydrate', async (ownerId) => {
  const key = getCartStorageKey(ownerId);
  if (!key) return { ownerId: null, items: [] };
  const saved = await AsyncStorage.getItem(key);
  return {
    ownerId,
    items: saved ? JSON.parse(saved) : [],
  };
});

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    ownerId: null,
    items: [],
    promoCode: '',
    discountPercent: 0,
    promoError: '',
  },
  reducers: {
    addToCart: (state, action) => {
      const { product, quantity = 1 } = action.payload;
      const productId = String(product.id || product._id);
      const existingItem = state.items.find((item) => item.id === productId);

      if (existingItem) {
        existingItem.quantity += quantity;
      } else {
        state.items.push({
          id: productId,
          name: product.name,
          price: product.price,
          oldPrice: product.oldPrice,
          weight: product.weight || '1 kg',
          imageUrl: product.imageUrl || product.image,
          categoryName: product.categoryName,
          origin: product.origin,
          quantity,
        });
      }
      persistCart(state.ownerId, state.items);
    },
    removeFromCart: (state, action) => {
      const productId = String(action.payload);
      state.items = state.items.filter((item) => item.id !== productId);
      persistCart(state.ownerId, state.items);
    },
    updateQuantity: (state, action) => {
      const id = String(action.payload.id);
      const { quantity } = action.payload;
      if (quantity <= 0) {
        state.items = state.items.filter((item) => item.id !== id);
      } else {
        const item = state.items.find((i) => i.id === id);
        if (item) {
          item.quantity = quantity;
        }
      }
      persistCart(state.ownerId, state.items);
    },
    clearCart: (state) => {
      state.items = [];
      state.promoCode = '';
      state.discountPercent = 0;
      state.promoError = '';
      const key = getCartStorageKey(state.ownerId);
      if (key) {
        AsyncStorage.removeItem(key).catch(() => {});
      }
    },
    resetCartSession: (state) => {
      state.ownerId = null;
      state.items = [];
      state.promoCode = '';
      state.discountPercent = 0;
      state.promoError = '';
    },
    applyPromoCode: (state, action) => {
      const code = String(action.payload || '').trim().toUpperCase();
      if (code === 'ENSTA2026') {
        state.promoCode = code;
        state.discountPercent = 15;
        state.promoError = '';
      } else if (code === 'FRUICO10') {
        state.promoCode = code;
        state.discountPercent = 10;
        state.promoError = '';
      } else {
        state.promoError = 'Code invalide. Essayez "ENSTA2026" (-15%) ou "FRUICO10" (-10%).';
      }
    },
    removePromoCode: (state) => {
      state.promoCode = '';
      state.discountPercent = 0;
      state.promoError = '';
    },
  },
  extraReducers: (builder) => {
    builder.addCase(hydrateCart.fulfilled, (state, action) => {
      state.ownerId = action.payload.ownerId;
      state.items = Array.isArray(action.payload.items) ? action.payload.items : [];
      state.promoCode = '';
      state.discountPercent = 0;
      state.promoError = '';
    });
  },
});

export const {
  addToCart,
  removeFromCart,
  updateQuantity,
  clearCart,
  resetCartSession,
  applyPromoCode,
  removePromoCode,
} = cartSlice.actions;

export default cartSlice.reducer;
