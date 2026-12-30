import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Provider, useDispatch } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { store } from './src/store/store';
import { hydrateAuth } from './src/store/authSlice';
import { hydrateCart } from './src/store/cartSlice';
import { hydrateFavorites } from './src/store/favoritesSlice';
import { initializeApiBaseUrl } from './src/api/client';
import AppNavigator from './src/navigation/AppNavigator';
import LoadingState from './src/components/LoadingState';

function BootstrapApp() {
  const dispatch = useDispatch();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function init() {
      await initializeApiBaseUrl();
      await Promise.all([
        dispatch(hydrateAuth()),
        dispatch(hydrateCart()),
        dispatch(hydrateFavorites()),
      ]);
      if (mounted) {
        setReady(true);
      }
    }
    init();
    return () => {
      mounted = false;
    };
  }, [dispatch]);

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
