import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CART_STORAGE_KEY = 'fruico_mobile_cart';

const persistCart = (items) => {
  AsyncStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items)).catch(() => {});
};

export const hydrateCart = createAsyncThunk('cart/hydrate', async () => {
  const saved = await AsyncStorage.getItem(CART_STORAGE_KEY);
  return saved ? JSON.parse(saved) : [];
});

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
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
      persistCart(state.items);
    },
    removeFromCart: (state, action) => {
      const productId = String(action.payload);
      state.items = state.items.filter((item) => item.id !== productId);
      persistCart(state.items);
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
      persistCart(state.items);
    },
    clearCart: (state) => {
      state.items = [];
      state.promoCode = '';
      state.discountPercent = 0;
      state.promoError = '';
      AsyncStorage.removeItem(CART_STORAGE_KEY).catch(() => {});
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
      if (Array.isArray(action.payload)) {
        state.items = action.payload;
      }
    });
  },
});

export const {
  addToCart,
  removeFromCart,
  updateQuantity,
  clearCart,
  applyPromoCode,
  removePromoCode,
} = cartSlice.actions;

export default cartSlice.reducer;
