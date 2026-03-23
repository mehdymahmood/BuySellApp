import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  TextInput, Alert, Modal, KeyboardAvoidingView, Platform, Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { F } from '../theme/fonts';

const { width } = Dimensions.get('window');

const CATEGORIES = ['Electronics', 'Clothing', 'Food', 'Furniture', 'Other'];

const STATUS_COLOR = (r) => r <= 0 ? '#EF4444' : r <= 3 ? '#FF6B35' : '#10B981';
const STATUS_LABEL = (r) => r <= 0 ? 'Out of Stock' : r <= 3 ? 'Low Stock' : 'In Stock';

const CARD_SHADOW = {
  elevation: 4,
  shadowColor: '#1A237E',
  shadowOpacity: 0.08,
  shadowOffset: { width: 0, height: 4 },
  shadowRadius: 12,
};

const AVATAR_COLORS = ['#3B82F6', '#8B5CF6', '#10B981', '#FF6B35', '#EF4444', '#1A237E'];
const getAvatarColor = (name) => AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length];

// ─── Products sub-view ───────────────────────────────────────────────────────
function ProductsView() {
  const { products, addProduct, deleteProduct } = useApp();
  const [search, setSearch] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [form, setForm] = useState({ name: '', category: 'Other', unit: 'pcs', description: '' });

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleAdd = () => {
    if (!form.name.trim()) { Alert.alert('Error', 'Product name is required'); return; }
    const productData = { ...form };
    setModalVisible(false);
    setForm({ name: '', category: 'Other', unit: 'pcs', description: '' });
    // Defer state update until modal dismiss animation fully completes → eliminates flicker
    setTimeout(() => addProduct(productData), 0);
  };

  const handleDelete = (id, name) => {
    Alert.alert('Delete Product', `Delete "${name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteProduct(id) },
    ]);
  };

  const renderItem = ({ item }) => {
    const avatarColor = getAvatarColor(item.name);
    return (
      <View style={[ps.card, CARD_SHADOW]}>
        <View style={[ps.avatar, { backgroundColor: avatarColor }]}>
          <Text style={ps.avatarText}>{item.name[0].toUpperCase()}</Text>
        </View>
        <View style={ps.info}>
          <Text style={ps.name}>{item.name}</Text>
          <Text style={ps.category}>{item.category} • {item.unit}</Text>
          {item.description ? <Text style={ps.desc} numberOfLines={1}>{item.description}</Text> : null}
        </View>
        <TouchableOpacity onPress={() => handleDelete(item.id, item.name)} style={ps.deleteBtn}>
          <Ionicons name="trash-outline" size={18} color="#EF4444" />
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={{ flex: 1 }}>
      {/* Search Bar */}
      <View style={ps.searchWrap}>
        <View style={[ps.searchBox, CARD_SHADOW]}>
          <Ionicons name="search" size={18} color="#94A3B8" style={{ marginRight: 8 }} />
          <TextInput
            style={ps.searchInput}
            placeholder="Search products..."
            value={search}
            onChangeText={setSearch}
            placeholderTextColor="#94A3B8"
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={18} color="#CBD5E1" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <FlatList
        data={filtered}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        contentContainerStyle={ps.list}
        ListEmptyComponent={
          <View style={ps.empty}>
            <Ionicons name="cube-outline" size={56} color="#CBD5E1" />
            <Text style={ps.emptyText}>No products found</Text>
            <Text style={ps.emptySub}>Tap + to add your first product</Text>
          </View>
        }
      />

      {/* FAB */}
      <TouchableOpacity testID="add-product-fab" style={ps.fab} onPress={() => setModalVisible(true)}>
        <Ionicons name="add" size={26} color="#fff" />
      </TouchableOpacity>

      {/* Add Product Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={ps.overlay}>
            <View style={ps.modal}>
              <View style={ps.modalHeader}>
                <Text style={ps.modalTitle}>Add Product</Text>
                <TouchableOpacity onPress={() => setModalVisible(false)} style={ps.closeBtn}>
                  <Ionicons name="close" size={22} color="#64748B" />
                </TouchableOpacity>
              </View>

              <Text style={ps.label}>Name *</Text>
              <TextInput
                testID="product-name-input"
                style={ps.input}
                value={form.name}
                onChangeText={v => setForm(prev => ({ ...prev, name: v }))}
                placeholder="Product name"
                placeholderTextColor="#94A3B8"
              />

              <Text style={ps.label}>Category</Text>
              <View style={ps.categoryRow}>
                {CATEGORIES.map(cat => (
                  <TouchableOpacity
                    key={cat}
                    style={[ps.catChip, form.category === cat && ps.catChipActive]}
                    onPress={() => setForm({ ...form, category: cat })}
                  >
                    <Text style={[ps.catText, form.category === cat && ps.catTextActive]}>{cat}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={ps.label}>Unit</Text>
              <TextInput
                style={ps.input}
                value={form.unit}
                onChangeText={v => setForm(prev => ({ ...prev, unit: v }))}
                placeholder="pcs, kg, liter..."
                placeholderTextColor="#94A3B8"
              />

              <Text style={ps.label}>Description</Text>
              <TextInput
                style={[ps.input, ps.textarea]}
                value={form.description}
                onChangeText={v => setForm(prev => ({ ...prev, description: v }))}
                placeholder="Optional description"
                placeholderTextColor="#94A3B8"
                multiline
                numberOfLines={3}
              />

              <View style={ps.modalActions}>
                <TouchableOpacity testID="cancel-product-btn" style={ps.cancelBtn} onPress={() => setModalVisible(false)}>
                  <Text style={ps.cancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity testID="save-product-btn" style={ps.saveBtn} onPress={handleAdd}>
                  <Ionicons name="checkmark" size={18} color="#fff" />
                  <Text style={ps.saveText}>Add Product</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

// ─── Stock sub-view ──────────────────────────────────────────────────────────
function StockView() {
  const { stock } = useApp();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  const filtered = stock.filter(s => {
    const matchSearch = s.product.name.toLowerCase().includes(search.toLowerCase());
    if (!matchSearch) return false;
    if (filter === 'instock') return s.remaining > 3;
    if (filter === 'low') return s.remaining > 0 && s.remaining <= 3;
    if (filter === 'out') return s.remaining <= 0;
    return true;
  });

  const totalItems = stock.length;
  const outOfStock = stock.filter(s => s.remaining <= 0).length;
  const lowStock = stock.filter(s => s.remaining > 0 && s.remaining <= 3).length;
  const totalValue = stock.reduce((sum, s) => sum + (s.avgBuyPrice * Math.max(s.remaining, 0)), 0);

  const renderItem = ({ item }) => {
    const color = STATUS_COLOR(item.remaining);
    const label = STATUS_LABEL(item.remaining);
    const pct = item.bought > 0 ? Math.max(0, item.remaining / item.bought) : 0;
    const avatarColor = getAvatarColor(item.product.name);

    return (
      <View style={[ss.card, CARD_SHADOW]}>
        <View style={ss.cardTop}>
          <View style={ss.cardLeft}>
            <View style={[ss.avatar, { backgroundColor: avatarColor }]}>
              <Text style={ss.avatarText}>{item.product.name[0].toUpperCase()}</Text>
            </View>
            <View style={ss.info}>
              <Text style={ss.name} numberOfLines={1}>{item.product.name}</Text>
              <Text style={ss.category}>{item.product.category} • {item.product.unit}</Text>
            </View>
          </View>
          <View style={[ss.badge, { backgroundColor: color + '18' }]}>
            <Text style={[ss.badgeText, { color }]}>{label}</Text>
          </View>
        </View>

        {/* Progress Bar */}
        <View style={ss.progressBg}>
          <View style={[ss.progressFill, { width: `${Math.min(pct * 100, 100)}%`, backgroundColor: color }]} />
        </View>

        {/* Stats Row */}
        <View style={ss.statsRow}>
          <View style={ss.statBox}>
            <Text style={ss.statNum}>{item.bought}</Text>
            <Text style={ss.statLbl}>Bought</Text>
          </View>
          <View style={ss.statDivider} />
          <View style={ss.statBox}>
            <Text style={ss.statNum}>{item.sold}</Text>
            <Text style={ss.statLbl}>Sold</Text>
          </View>
          <View style={ss.statDivider} />
          <View style={[ss.statBox, ss.statHighlight, { borderColor: color + '40' }]}>
            <Text style={[ss.statNum, { color, fontWeight: '800' }]}>{item.remaining}</Text>
            <Text style={ss.statLbl}>Remaining</Text>
          </View>
          <View style={ss.statDivider} />
          <View style={ss.statBox}>
            <Text style={ss.statNum}>${(item.avgBuyPrice || 0).toFixed(0)}</Text>
            <Text style={ss.statLbl}>Avg Cost</Text>
          </View>
        </View>

        {item.remaining > 0 && item.avgBuyPrice > 0 && (
          <View style={ss.stockValueRow}>
            <Ionicons name="pricetag-outline" size={12} color="#94A3B8" />
            <Text style={ss.stockValue}>
              Stock Value: ${(item.avgBuyPrice * item.remaining).toFixed(2)}
            </Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={{ flex: 1 }}>
      {/* Summary Cards */}
      <View style={ss.summaryRow}>
        <View style={[ss.summaryCard, CARD_SHADOW]}>
          <View style={[ss.summaryIcon, { backgroundColor: '#1A237E18' }]}>
            <Ionicons name="layers" size={16} color="#1A237E" />
          </View>
          <Text style={[ss.sumNum, { color: '#1A237E' }]}>{totalItems}</Text>
          <Text style={ss.sumLbl}>Products</Text>
        </View>
        <View style={[ss.summaryCard, CARD_SHADOW]}>
          <View style={[ss.summaryIcon, { backgroundColor: '#EF444418' }]}>
            <Ionicons name="close-circle" size={16} color="#EF4444" />
          </View>
          <Text style={[ss.sumNum, { color: '#EF4444' }]}>{outOfStock}</Text>
          <Text style={ss.sumLbl}>Out of Stock</Text>
        </View>
        <View style={[ss.summaryCard, CARD_SHADOW]}>
          <View style={[ss.summaryIcon, { backgroundColor: '#FF6B3518' }]}>
            <Ionicons name="warning" size={16} color="#FF6B35" />
          </View>
          <Text style={[ss.sumNum, { color: '#FF6B35' }]}>{lowStock}</Text>
          <Text style={ss.sumLbl}>Low Stock</Text>
        </View>
        <View style={[ss.summaryCard, CARD_SHADOW]}>
          <View style={[ss.summaryIcon, { backgroundColor: '#10B98118' }]}>
            <Ionicons name="cash" size={16} color="#10B981" />
          </View>
          <Text style={[ss.sumNum, { color: '#10B981' }]}>
            ${totalValue >= 1000 ? (totalValue / 1000).toFixed(1) + 'k' : totalValue.toFixed(0)}
          </Text>
          <Text style={ss.sumLbl}>Value</Text>
        </View>
      </View>

      {/* Search */}
      <View style={ss.searchWrap}>
        <View style={[ss.searchBox, CARD_SHADOW]}>
          <Ionicons name="search" size={18} color="#94A3B8" style={{ marginRight: 8 }} />
          <TextInput
            style={ss.searchInput}
            placeholder="Search products..."
            value={search}
            onChangeText={setSearch}
            placeholderTextColor="#94A3B8"
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={18} color="#CBD5E1" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Filter Chips */}
      <View style={ss.filterRow}>
        {[
          { key: 'all', label: 'All' },
          { key: 'instock', label: 'In Stock' },
          { key: 'low', label: 'Low' },
          { key: 'out', label: 'Out' },
        ].map(f => (
          <TouchableOpacity
            key={f.key}
            style={[ss.chip, filter === f.key && ss.chipActive]}
            onPress={() => setFilter(f.key)}
          >
            <Text style={[ss.chipText, filter === f.key && ss.chipTextActive]}>{f.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filtered}
        renderItem={renderItem}
        keyExtractor={item => item.product.id}
        contentContainerStyle={ss.list}
        ListEmptyComponent={
          <View style={ss.empty}>
            <Ionicons name="archive-outline" size={56} color="#CBD5E1" />
            <Text style={ss.emptyText}>No stock data yet</Text>
            <Text style={ss.emptySub}>Add buy transactions to track stock</Text>
          </View>
        }
      />
    </View>
  );
}

// ─── Main Inventory Screen ───────────────────────────────────────────────────
export default function InventoryScreen() {
  const [tab, setTab] = useState('products');

  return (
    <View style={styles.container}>
      {/* ── Header ── */}
      <View style={styles.header}>
        <Text style={styles.title}>Inventory</Text>
        <View style={styles.segmentRow}>
          <TouchableOpacity
            style={[styles.seg, tab === 'products' && styles.segActive]}
            onPress={() => setTab('products')}
          >
            <Ionicons
              name="cube-outline"
              size={15}
              color={tab === 'products' ? '#1A237E' : '#9FA8DA'}
            />
            <Text style={[styles.segText, tab === 'products' && styles.segTextActive]}>Products</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.seg, tab === 'stock' && styles.segActive]}
            onPress={() => setTab('stock')}
          >
            <Ionicons
              name="layers-outline"
              size={15}
              color={tab === 'stock' ? '#1A237E' : '#9FA8DA'}
            />
            <Text style={[styles.segText, tab === 'stock' && styles.segTextActive]}>Stock</Text>
          </TouchableOpacity>
        </View>
      </View>

      {tab === 'products' ? <ProductsView /> : <StockView />}
    </View>
  );
}

// ─── Shared styles ───────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F2FF' },
  header: {
    backgroundColor: '#1A237E',
    paddingTop: 52,
    paddingBottom: 16,
    paddingHorizontal: 20,
  },
  title: { fontSize: 26, fontFamily: F.bold, color: '#fff', marginBottom: 14 },
  segmentRow: {
    flexDirection: 'row',
    backgroundColor: '#ffffff22',
    borderRadius: 12,
    padding: 4,
  },
  seg: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    borderRadius: 9,
    gap: 6,
  },
  segActive: { backgroundColor: '#fff' },
  segText: { fontSize: 13, fontFamily: F.bold, color: '#9FA8DA' },
  segTextActive: { color: '#1A237E' },
});

// Products sub-styles
const ps = StyleSheet.create({
  searchWrap: { padding: 12, paddingBottom: 6 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 48,
  },
  searchInput: { flex: 1, fontSize: 14, color: '#0F172A', fontFamily: F.regular },
  list: { paddingHorizontal: 12, paddingBottom: 100, paddingTop: 6 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 14,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: { color: '#fff', fontSize: 18, fontFamily: F.extraBold },
  info: { flex: 1 },
  name: { fontSize: 15, fontFamily: F.bold, color: '#0F172A' },
  category: { fontSize: 12, color: '#64748B', marginTop: 3, fontFamily: F.regular },
  desc: { fontSize: 12, color: '#94A3B8', marginTop: 2, fontFamily: F.regular },
  deleteBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FEE2E2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fab: {
    position: 'absolute',
    bottom: 28,
    right: 20,
    zIndex: 10,
    backgroundColor: '#FF6B35',
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#FF6B35',
    shadowOpacity: 0.4,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
  },
  empty: { alignItems: 'center', marginTop: 80 },
  emptyText: { fontSize: 18, fontFamily: F.bold, color: '#94A3B8', marginTop: 12 },
  emptySub: { fontSize: 13, color: '#CBD5E1', marginTop: 4, fontFamily: F.regular },
  overlay: { flex: 1, backgroundColor: '#00000066', justifyContent: 'flex-end' },
  modal: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  modalTitle: { fontSize: 20, fontFamily: F.extraBold, color: '#0F172A' },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  label: { fontSize: 13, fontFamily: F.semiBold, color: '#64748B', marginBottom: 6, marginTop: 14 },
  input: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 48,
    fontSize: 15,
    color: '#0F172A',
    fontFamily: F.regular,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  textarea: { height: 80, paddingTop: 12, textAlignVertical: 'top' },
  categoryRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  catChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  catChipActive: { backgroundColor: '#1A237E', borderColor: '#1A237E' },
  catText: { fontSize: 13, color: '#64748B', fontFamily: F.semiBold },
  catTextActive: { color: '#fff' },
  modalActions: { flexDirection: 'row', gap: 12, marginTop: 22, marginBottom: 4 },
  cancelBtn: {
    flex: 1,
    padding: 15,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    alignItems: 'center',
  },
  cancelText: { color: '#64748B', fontFamily: F.bold, fontSize: 15 },
  saveBtn: {
    flex: 1,
    padding: 15,
    borderRadius: 14,
    backgroundColor: '#1A237E',
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  saveText: { color: '#fff', fontFamily: F.bold, fontSize: 15 },
});

// Stock sub-styles
const ss = StyleSheet.create({
  summaryRow: {
    flexDirection: 'row',
    paddingHorizontal: 10,
    paddingTop: 12,
    paddingBottom: 4,
    gap: 8,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 10,
    alignItems: 'center',
  },
  summaryIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  sumNum: { fontSize: 15, fontFamily: F.extraBold },
  sumLbl: { fontSize: 9, color: '#94A3B8', marginTop: 2, textAlign: 'center', fontFamily: F.semiBold },
  searchWrap: { paddingHorizontal: 10, paddingTop: 8, paddingBottom: 4 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 46,
  },
  searchInput: { flex: 1, height: 46, fontSize: 14, color: '#0F172A', fontFamily: F.regular },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 10,
    paddingBottom: 6,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#fff',
    elevation: 2,
    shadowColor: '#1A237E',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
  },
  chipActive: { backgroundColor: '#1A237E' },
  chipText: { color: '#64748B', fontFamily: F.bold, fontSize: 12 },
  chipTextActive: { color: '#fff' },
  list: { paddingHorizontal: 10, paddingBottom: 24 },
  card: { backgroundColor: '#fff', borderRadius: 20, padding: 14, marginBottom: 10 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  cardLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  avatar: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  avatarText: { fontSize: 16, fontFamily: F.extraBold, color: '#fff' },
  info: { flex: 1 },
  name: { fontSize: 14, fontFamily: F.bold, color: '#0F172A' },
  category: { fontSize: 11, color: '#94A3B8', marginTop: 2, fontFamily: F.regular },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 8,
  },
  badgeText: { fontSize: 11, fontFamily: F.bold },
  progressBg: { height: 6, backgroundColor: '#F1F5F9', borderRadius: 3, marginBottom: 10 },
  progressFill: { height: 6, borderRadius: 3 },
  statsRow: { flexDirection: 'row', alignItems: 'center' },
  statBox: { flex: 1, alignItems: 'center', paddingVertical: 4 },
  statDivider: { width: 1, height: 28, backgroundColor: '#F1F5F9' },
  statHighlight: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 4,
  },
  statNum: { fontSize: 14, fontFamily: F.bold, color: '#0F172A' },
  statLbl: { fontSize: 9, color: '#94A3B8', marginTop: 2, fontFamily: F.semiBold },
  stockValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 8,
    justifyContent: 'flex-end',
  },
  stockValue: { fontSize: 11, color: '#94A3B8', fontStyle: 'italic' },
  empty: { alignItems: 'center', marginTop: 80 },
  emptyText: { fontSize: 17, fontFamily: F.bold, color: '#94A3B8', marginTop: 12 },
  emptySub: { fontSize: 12, color: '#CBD5E1', marginTop: 4, fontFamily: F.regular },
});
