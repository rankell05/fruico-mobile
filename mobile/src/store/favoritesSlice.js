import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';

const FAVORITES_STORAGE_KEY = 'fruico_mobile_favorites';

export const hydrateFavorites = createAsyncThunk('favorites/hydrate', async () => {
  const saved = await AsyncStorage.getItem(FAVORITES_STORAGE_KEY);
  return saved ? JSON.parse(saved) : [];
});

const favoritesSlice = createSlice({
  name: 'favorites',
  initialState: {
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
      AsyncStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(state.items)).catch(() => {});
    },
  },
  extraReducers: (builder) => {
    builder.addCase(hydrateFavorites.fulfilled, (state, action) => {
      if (Array.isArray(action.payload)) {
        state.items = action.payload.map(String);
      }
    });
  },
});

export const { toggleFavorite } = favoritesSlice.actions;
export default favoritesSlice.reducer;
