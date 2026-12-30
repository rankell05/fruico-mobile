import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSelector } from 'react-redux';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/theme';

import ProductsScreen from '../screens/ProductsScreen';
import ProductDetailsScreen from '../screens/ProductDetailsScreen';
import FavoritesScreen from '../screens/FavoritesScreen';
import CartScreen from '../screens/CartScreen';
import CheckoutScreen from '../screens/CheckoutScreen';
import AccountScreen from '../screens/AccountScreen';
import AdminProductsScreen from '../screens/AdminProductsScreen';

const Tab = createBottomTabNavigator();
const ProductsStack = createNativeStackNavigator();
const CartStack = createNativeStackNavigator();
const AccountStack = createNativeStackNavigator();

const sharedHeaderOptions = {
  headerStyle: { backgroundColor: COLORS.midnight },
  headerTintColor: COLORS.white,
  headerTitleStyle: { fontWeight: '800' },
};

function ProductsNavigator() {
  return (
    <ProductsStack.Navigator screenOptions={sharedHeaderOptions}>
      <ProductsStack.Screen
        name="Products"
        component={ProductsScreen}
        options={{ headerShown: false }}
      />
      <ProductsStack.Screen
        name="ProductDetails"
        component={ProductDetailsScreen}
        options={{ title: 'Détails du produit' }}
      />
    </ProductsStack.Navigator>
  );
}

function CartNavigator() {
  return (
    <CartStack.Navigator screenOptions={sharedHeaderOptions}>
      <CartStack.Screen
        name="Cart"
        component={CartScreen}
        options={{ headerShown: false }}
      />
      <CartStack.Screen
        name="Checkout"
        component={CheckoutScreen}
        options={{ title: 'Finaliser la commande' }}
      />
    </CartStack.Navigator>
  );
}

function AccountNavigator() {
  return (
    <AccountStack.Navigator screenOptions={sharedHeaderOptions}>
      <AccountStack.Screen
        name="Account"
        component={AccountScreen}
        options={{ headerShown: false }}
      />
      <AccountStack.Screen
        name="AdminProducts"
        component={AdminProductsScreen}
        options={{ title: 'Gestion Stock (JWT Admin)' }}
      />
    </AccountStack.Navigator>
  );
}

export default function AppNavigator() {
  const insets = useSafeAreaInsets();
  const cartItems = useSelector((state) => state.cart.items);
  const favorites = useSelector((state) => state.favorites.items);
  const user = useSelector((state) => state.auth.user);

  const totalCartCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);
  const bottomInset = Math.max(insets.bottom, 8);

  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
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
            } else if (route.name === 'CompteTab') {
              iconName = focused ? 'person' : 'person-outline';
            }
            return <Ionicons name={iconName} size={size} color={color} />;
          },
        })}
      >
        <Tab.Screen
          name="ProduitsTab"
          component={ProductsNavigator}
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
          component={CartNavigator}
          options={{
            title: 'Panier',
            tabBarBadge: totalCartCount > 0 ? totalCartCount : undefined,
          }}
        />
        <Tab.Screen
          name="CompteTab"
          component={AccountNavigator}
          options={{
            title: user ? 'Compte' : 'Connexion',
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
