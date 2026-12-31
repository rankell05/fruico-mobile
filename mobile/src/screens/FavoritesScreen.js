import React, { useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useScrollToTop } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SPACING } from '../theme/theme';
import { addToCart } from '../store/cartSlice';
import { toggleFavorite } from '../store/favoritesSlice';
import ProductCard from '../components/ProductCard';

export default function FavoritesScreen({ navigation }) {
  const dispatch = useDispatch();
  const listRef = useRef(null);
  useScrollToTop(listRef);
  const products = useSelector((state) => state.products.items);
  const favoriteIds = useSelector((state) => state.favorites.items);

  const favoriteProducts = products.filter((p) =>
    favoriteIds.includes(String(p.id || p._id))
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Mes Favoris ({favoriteProducts.length})</Text>
      </View>

      <View style={styles.body}>

      {favoriteProducts.length === 0 ? (
        <View style={styles.emptyBox}>
          <View style={styles.iconCircle}>
            <Ionicons name="heart-outline" size={46} color={COLORS.red} />
          </View>
          <Text style={styles.emptyTitle}>Aucun favori pour le moment</Text>
          <Text style={styles.emptySubtitle}>
            Touchez le cœur sur n'importe quel fruit surgelé pour le retrouver rapidement ici.
          </Text>
          <TouchableOpacity
            style={styles.browseBtn}
            onPress={() => navigation.navigate('ProduitsTab')}
          >
            <Text style={styles.browseText}>Parcourir les produits</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          ref={listRef}
          data={favoriteProducts}
          keyExtractor={(item) => String(item.id || item._id)}
          numColumns={2}
          contentContainerStyle={styles.list}
          renderItem={({ item, index }) => {
            const id = String(item.id || item._id);
            return (
              <View style={[styles.col, index % 2 === 0 ? styles.left : styles.right]}>
                <ProductCard
                  product={item}
                  isFavorite
                  onPress={() =>
                    navigation.navigate('ProductDetails', { product: item })
                  }
                  onAddToCart={() => dispatch(addToCart({ product: item, quantity: 1 }))}
                  onToggleFavorite={() => dispatch(toggleFavorite(id))}
                />
              </View>
            );
          }}
        />
      )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.midnight,
  },
  body: {
    flex: 1,
    backgroundColor: COLORS.iceUltra,
  },
  header: {
    backgroundColor: COLORS.midnight,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md + 2,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.white,
  },
  list: {
    padding: SPACING.lg,
  },
  col: {
    flex: 0.5,
  },
  left: {
    paddingRight: 6,
  },
  right: {
    paddingLeft: 6,
  },
  emptyBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  iconCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: COLORS.redLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textDark,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 13.5,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: SPACING.xl,
  },
  browseBtn: {
    backgroundColor: COLORS.royal,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: RADIUS.sm,
  },
  browseText: {
    color: COLORS.white,
    fontWeight: '800',
  },
});
