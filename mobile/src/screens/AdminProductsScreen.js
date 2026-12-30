import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Modal,
  TextInput,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SPACING } from '../theme/theme';
import { CATEGORIES, formatDZD } from '../constants/catalog';
import { AVAILABLE_IMAGE_OPTIONS } from '../utils/productImages';
import { productAPI } from '../api/services';
import { fetchProducts } from '../store/productsSlice';

const ADMIN_CATEGORIES = CATEGORIES.filter((c) => c.id !== 'all');

export default function AdminProductsScreen() {
  const dispatch = useDispatch();
  const products = useSelector((state) => state.products.items);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [name, setName] = useState('');
  const [category, setCategory] = useState('fruits-rouges');
  const [price, setPrice] = useState('850');
  const [stock, setStock] = useState('25');
  const [imageUrl, setImageUrl] = useState('');
  const [description, setDescription] = useState('');

  const openCreate = () => {
    setEditing(null);
    setName('');
    setCategory('fruits-rouges');
    setPrice('850');
    setStock('25');
    setImageUrl('');
    setDescription('');
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setName(item.name || '');
    setCategory(item.category || 'fruits-rouges');
    setPrice(String(item.price || ''));
    setStock(String(item.stock ?? item.stockCount ?? 10));
    setImageUrl(item.imageUrl || item.image || '');
    setDescription(item.description || '');
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!name.trim() || !description.trim() || !imageUrl.trim()) {
      setFormError('Nom, image et description requis.');
      return;
    }
    setSaving(true);
    setFormError('');
    const catMeta = ADMIN_CATEGORIES.find((c) => c.id === category);
    const payload = {
      name: name.trim(),
      category,
      categoryName: catMeta ? catMeta.label : category,
      price: Number(price) || 0,
      stock: Number(stock) || 0,
      description: description.trim(),
      imageUrl: imageUrl.trim(),
    };

    try {
      if (editing) {
        await productAPI.update(editing.id || editing._id, payload);
      } else {
        await productAPI.create(payload);
      }
      setModalOpen(false);
      dispatch(fetchProducts());
    } catch (err) {
      setFormError(err.message || 'Erreur lors de la sauvegarde (JWT requis).');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (item) => {
    Alert.alert(
      'Supprimer le produit',
      `Voulez-vous supprimer "${item.name}" ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            try {
              await productAPI.delete(item.id || item._id);
              dispatch(fetchProducts());
            } catch (err) {
              Alert.alert('Erreur', err.message);
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <View style={styles.topBar}>
        <Text style={styles.countText}>{products.length} produits en base</Text>
        <TouchableOpacity style={styles.addBtn} onPress={openCreate}>
          <Ionicons name="add" size={18} color={COLORS.white} />
          <Text style={styles.addBtnText}>Nouveau</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={products}
        keyExtractor={(item) => String(item.id || item._id)}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title} numberOfLines={1}>
                {item.name}
              </Text>
              <Text style={styles.meta}>
                {formatDZD(item.price)} · Stock : {item.stock ?? item.stockCount ?? 0}
              </Text>
            </View>
            <View style={styles.actions}>
              <TouchableOpacity style={styles.iconBtn} onPress={() => openEdit(item)}>
                <Ionicons name="create-outline" size={18} color={COLORS.royal} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconBtn} onPress={() => handleDelete(item)}>
                <Ionicons name="trash-outline" size={18} color={COLORS.red} />
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      <Modal visible={modalOpen} transparent animationType="slide">
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>
                {editing ? 'Modifier le produit' : 'Ajouter un produit'}
              </Text>
              <TouchableOpacity onPress={() => setModalOpen(false)}>
                <Ionicons name="close" size={24} color={COLORS.midnight} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {formError ? <Text style={styles.errText}>{formError}</Text> : null}

              <Text style={styles.label}>Nom du produit</Text>
              <TextInput style={styles.input} value={name} onChangeText={setName} />

              <Text style={styles.label}>Catégorie</Text>
              <View style={styles.chipWrap}>
                {ADMIN_CATEGORIES.map((cat) => (
                  <TouchableOpacity
                    key={cat.id}
                    style={[styles.chip, category === cat.id && styles.chipActive]}
                    onPress={() => setCategory(cat.id)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        category === cat.id && styles.chipTextActive,
                      ]}
                    >
                      {cat.icon} {cat.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.label}>Prix (DZD)</Text>
              <TextInput
                style={styles.input}
                value={price}
                onChangeText={setPrice}
                keyboardType="numeric"
              />

              <Text style={styles.label}>Stock</Text>
              <TextInput
                style={styles.input}
                value={stock}
                onChangeText={setStock}
                keyboardType="numeric"
              />

              <Text style={styles.label}>Photo du produit</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.imagePickerScroll}
              >
                {AVAILABLE_IMAGE_OPTIONS.map((opt) => (
                  <TouchableOpacity
                    key={opt.value}
                    style={[
                      styles.chip,
                      styles.imageChip,
                      imageUrl === opt.value && styles.chipActive,
                    ]}
                    onPress={() => setImageUrl(opt.value)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        imageUrl === opt.value && styles.chipTextActive,
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              <TextInput
                style={styles.input}
                placeholder="/images/products/... ou https://..."
                placeholderTextColor={COLORS.textLight}
                value={imageUrl}
                onChangeText={setImageUrl}
                autoCapitalize="none"
              />

              <Text style={styles.label}>Description</Text>
              <TextInput
                style={[styles.input, { height: 80, textAlignVertical: 'top', paddingTop: 10 }]}
                value={description}
                onChangeText={setDescription}
                multiline
              />

              <TouchableOpacity
                style={styles.saveBtn}
                onPress={handleSave}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator color={COLORS.white} />
                ) : (
                  <Text style={styles.saveText}>Enregistrer (JWT Protégé)</Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.iceUltra },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.lg,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  countText: { fontSize: 14, fontWeight: '700', color: COLORS.textDark },
  addBtn: {
    backgroundColor: COLORS.royal,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.sm,
  },
  addBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 13 },
  list: { padding: SPACING.lg },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: SPACING.md,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.sm,
  },
  title: { fontSize: 14, fontWeight: '700', color: COLORS.textDark },
  meta: { fontSize: 12.5, color: COLORS.textMuted, marginTop: 2 },
  actions: { flexDirection: 'row', gap: 10 },
  iconBtn: { padding: 6 },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(9,21,64,0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: RADIUS.lg,
    borderTopRightRadius: RADIUS.lg,
    padding: SPACING.lg,
    maxHeight: '88%',
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  sheetTitle: { fontSize: 17, fontWeight: '800', color: COLORS.textDark },
  errText: { color: COLORS.red, fontSize: 13, fontWeight: '600', marginBottom: 8 },
  label: { fontSize: 13, fontWeight: '700', color: COLORS.textBody, marginTop: 10, marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.md,
    height: 44,
    fontSize: 14,
    backgroundColor: COLORS.iceUltra,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  imagePickerScroll: {
    marginBottom: 8,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.iceUltra,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  imageChip: {
    marginRight: 6,
  },
  chipActive: {
    backgroundColor: COLORS.royal,
    borderColor: COLORS.royal,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textBody,
  },
  chipTextActive: {
    color: COLORS.white,
  },
  saveBtn: {
    marginTop: SPACING.lg,
    marginBottom: SPACING.md,
    backgroundColor: COLORS.royal,
    height: 46,
    borderRadius: RADIUS.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveText: { color: COLORS.white, fontWeight: '800', fontSize: 14.5 },
});
