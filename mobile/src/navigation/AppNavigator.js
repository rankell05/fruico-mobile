import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSelector } from 'react-redux';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING } from '../theme/theme';

import ProductsScreen from '../screens/ProductsScreen';
import ProductDetailsScreen from '../screens/ProductDetailsScreen';
import FavoritesScreen from '../screens/FavoritesScreen';
import CartScreen from '../screens/CartScreen';
import CheckoutScreen from '../screens/CheckoutScreen';
import AccountScreen from '../screens/AccountScreen';
import AdminProductsScreen from '../screens/AdminProductsScreen';
import LoginScreen from '../screens/LoginScreen';

const Tab = createBottomTabNavigator();
const RootStack = createNativeStackNavigator();

const sharedHeaderOptions = {
  headerStyle: { backgroundColor: COLORS.midnight },
  headerTintColor: COLORS.white,
  headerTitleStyle: { fontWeight: '800' },
};

function AuthGateScreen() {
  return (
    <SafeAreaView style={styles.authGateSafeArea} edges={['top', 'bottom']}>
      <View style={styles.authGateHeader}>
        <Text style={styles.authGateLogo}>❄️ FRUICO</Text>
        <Text style={styles.authGateSub}>Fruits surgelés premium · -18°C</Text>
      </View>
      <View style={styles.authGateBody}>
        <LoginScreen />
      </View>
    </SafeAreaView>
  );
}

function MainTabs() {
  const insets = useSafeAreaInsets();
  const cartItems = useSelector((state) => state.cart.items);
  const favorites = useSelector((state) => state.favorites.items);

  const totalCartCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);
  const bottomInset = Math.max(insets.bottom, 8);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: COLORS.royal,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarStyle: {
          backgroundColor: COLORS.white,
          borderTopColor: COLORS.border,
          height: 58 + bottomInset,
          paddingBottom: bottomInset,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 11.5,
          fontWeight: '700',
        },
        tabBarIcon: ({ focused, color, size }) => {
          let iconName = 'snow';
          if (route.name === 'ProduitsTab') {
            iconName = focused ? 'storefront' : 'storefront-outline';
          } else if (route.name === 'FavorisTab') {
            iconName = focused ? 'heart' : 'heart-outline';
          } else if (route.name === 'PanierTab') {
            iconName = focused ? 'cart' : 'cart-outline';
          } else if (route.name === 'ProfilTab') {
            iconName = focused ? 'person' : 'person-outline';
          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="ProduitsTab"
        component={ProductsScreen}
        options={{ title: 'Produits' }}
      />
      <Tab.Screen
        name="FavorisTab"
        component={FavoritesScreen}
        options={{
          title: 'Favoris',
          tabBarBadge: favorites.length > 0 ? favorites.length : undefined,
        }}
      />
      <Tab.Screen
        name="PanierTab"
        component={CartScreen}
        options={{
          title: 'Panier',
          tabBarBadge: totalCartCount > 0 ? totalCartCount : undefined,
        }}
      />
      <Tab.Screen
        name="ProfilTab"
        component={AccountScreen}
        options={{ title: 'Profil' }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const user = useSelector((state) => state.auth.user);

  if (!user) {
    return <AuthGateScreen />;
  }

  return (
    <NavigationContainer>
      <RootStack.Navigator screenOptions={sharedHeaderOptions}>
        <RootStack.Screen
          name="MainTabs"
          component={MainTabs}
          options={{ headerShown: false }}
        />
        <RootStack.Screen
          name="ProductDetails"
          component={ProductDetailsScreen}
          options={{ title: 'Détails du produit' }}
        />
        <RootStack.Screen
          name="Checkout"
          component={CheckoutScreen}
          options={{ title: 'Finaliser la commande' }}
        />
        <RootStack.Screen
          name="AdminProducts"
          component={AdminProductsScreen}
          options={{ title: 'Tableau de Bord Admin' }}
        />
      </RootStack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  authGateSafeArea: {
    flex: 1,
    backgroundColor: COLORS.midnight,
  },
  authGateHeader: {
    backgroundColor: COLORS.midnight,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
  authGateLogo: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.white,
    letterSpacing: 0.6,
  },
  authGateSub: {
    fontSize: 12,
    color: COLORS.ice,
    marginTop: 2,
  },
  authGateBody: {
    flex: 1,
    backgroundColor: COLORS.iceUltra,
  },
});
