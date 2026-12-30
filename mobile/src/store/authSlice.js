import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authAPI } from '../api/services';
import { TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from '../api/client';

export const hydrateAuth = createAsyncThunk('auth/hydrate', async () => {
  const [token, userJson] = await Promise.all([
    AsyncStorage.getItem(TOKEN_STORAGE_KEY),
    AsyncStorage.getItem(USER_STORAGE_KEY),
  ]);
  const user = userJson ? JSON.parse(userJson) : null;
  if (!token || !user) {
    return { token: null, user: null };
  }
  return { token, user };
});

export const loginUser = createAsyncThunk(
  'auth/login',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const data = await authAPI.login(email, password);
      await Promise.all([
        AsyncStorage.setItem(TOKEN_STORAGE_KEY, data.token),
        AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user)),
      ]);
      return { token: data.token, user: data.user };
    } catch (err) {
      return rejectWithValue(err.message || 'Échec de la connexion.');
    }
  }
);

export const registerUser = createAsyncThunk(
  'auth/register',
  async ({ name, email, password }, { rejectWithValue }) => {
    try {
      const data = await authAPI.register(name, email, password);
      await Promise.all([
        AsyncStorage.setItem(TOKEN_STORAGE_KEY, data.token),
        AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user)),
      ]);
      return { token: data.token, user: data.user };
    } catch (err) {
      return rejectWithValue(err.message || "Échec de l'inscription.");
    }
  }
);

export const fetchCurrentUser = createAsyncThunk(
  'auth/me',
  async (_, { rejectWithValue }) => {
    try {
      const data = await authAPI.getMe();
      if (data?.user) {
        await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user));
        return data.user;
      }
      return rejectWithValue('Profil introuvable.');
    } catch (err) {
      if (err.status === 401) {
        await Promise.all([
          AsyncStorage.removeItem(TOKEN_STORAGE_KEY),
          AsyncStorage.removeItem(USER_STORAGE_KEY),
        ]);
      }
      return rejectWithValue(err.message || 'Impossible de vérifier la session JWT.');
    }
  }
);

export const logoutUser = createAsyncThunk('auth/logout', async () => {
  await Promise.all([
    AsyncStorage.removeItem(TOKEN_STORAGE_KEY),
    AsyncStorage.removeItem(USER_STORAGE_KEY),
  ]);
  return true;
});

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    token: null,
    user: null,
    hydrated: false,
    loading: false,
    verifying: false,
    error: null,
  },
  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydrateAuth.fulfilled, (state, action) => {
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.hydrated = true;
      })
      .addCase(hydrateAuth.rejected, (state) => {
        state.hydrated = true;
      })
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.token;
        state.user = action.payload.user;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.token;
        state.user = action.payload.user;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchCurrentUser.pending, (state) => {
        state.verifying = true;
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.verifying = false;
        state.user = action.payload;
      })
      .addCase(fetchCurrentUser.rejected, (state, action) => {
        state.verifying = false;
        if (action.payload?.includes('expirée') || action.payload?.includes('autorisée')) {
          state.token = null;
          state.user = null;
        }
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.token = null;
        state.user = null;
        state.error = null;
      });
  },
});

export const { clearAuthError } = authSlice.actions;
export default authSlice.reducer;
