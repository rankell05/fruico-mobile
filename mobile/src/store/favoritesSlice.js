import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';

const getFavoritesStorageKey = (ownerId) =>
  ownerId ? `fruico_mobile_favorites_${ownerId}` : null;

export const hydrateFavorites = createAsyncThunk(
  'favorites/hydrate',
  async (ownerId) => {
    const key = getFavoritesStorageKey(ownerId);
    if (!key) return { ownerId: null, items: [] };
    const saved = await AsyncStorage.getItem(key);
    return {
      ownerId,
      items: saved ? JSON.parse(saved).map(String) : [],
    };
  }
);

const favoritesSlice = createSlice({
  name: 'favorites',
  initialState: {
    ownerId: null,
    items: [],
  },
  reducers: {
    toggleFavorite: (state, action) => {
      const id = String(action.payload);
      if (state.items.includes(id)) {
        state.items = state.items.filter((item) => item !== id);
      } else {
        state.items.push(id);
      }
      const key = getFavoritesStorageKey(state.ownerId);
      if (key) {
        AsyncStorage.setItem(key, JSON.stringify(state.items)).catch(() => {});
      }
    },
    resetFavoritesSession: (state) => {
      state.ownerId = null;
      state.items = [];
    },
  },
  extraReducers: (builder) => {
    builder.addCase(hydrateFavorites.fulfilled, (state, action) => {
      state.ownerId = action.payload.ownerId;
      state.items = Array.isArray(action.payload.items) ? action.payload.items : [];
    });
  },
});

export const { toggleFavorite, resetFavoritesSession } = favoritesSlice.actions;
export default favoritesSlice.reducer;
