import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { store } from './src/store/store';
import { hydrateAuth } from './src/store/authSlice';
import { hydrateCart, resetCartSession } from './src/store/cartSlice';
import { hydrateFavorites, resetFavoritesSession } from './src/store/favoritesSlice';
import { initializeApiBaseUrl } from './src/api/client';
import AppNavigator from './src/navigation/AppNavigator';
import LoadingState from './src/components/LoadingState';

function BootstrapApp() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function init() {
      await initializeApiBaseUrl();
      await dispatch(hydrateAuth());
      if (mounted) {
        setReady(true);
      }
    }
    init();
    return () => {
      mounted = false;
    };
  }, [dispatch]);

  useEffect(() => {
    if (!ready) return;
    const userId = user ? String(user.id || user._id || user.email) : null;
    if (userId) {
      dispatch(hydrateCart(userId));
      dispatch(hydrateFavorites(userId));
    } else {
      dispatch(resetCartSession());
      dispatch(resetFavoritesSession());
    }
  }, [dispatch, user, ready]);

  if (!ready) {
    return <LoadingState message="Initialisation de FRUICO Mobile..." />;
  }

  return (
    <>
      <StatusBar style="light" backgroundColor="#091540" />
      <AppNavigator />
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <Provider store={store}>
        <BootstrapApp />
      </Provider>
    </SafeAreaProvider>
  );
}
