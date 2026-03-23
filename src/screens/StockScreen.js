import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  TextInput, Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';

const { width } = Dimensions.get('window');

const STATUS_COLOR = (remaining) => {
  if (remaining <= 0) return '#F44336';
  if (remaining <= 3) return '#FF9800';
  return '#4CAF50';
};

const STATUS_LABEL = (remaining) => {
  if (remaining <= 0) return 'Out of Stock';
  if (remaining <= 3) return 'Low Stock';
  return 'In Stock';
};

export default function StockScreen() {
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

    return (
      <View style={styles.card}>
        <View style={styles.cardTop}>
          <View style={styles.cardLeft}>
            <View style={[styles.avatar, { backgroundColor: color + '22' }]}>
              <Text style={[styles.avatarText, { color }]}>{item.product.name[0].toUpperCase()}</Text>
            </View>
            <View style={styles.info}>
              <Text style={styles.name} numberOfLines={1}>{item.product.name}</Text>
              <Text style={styles.category}>{item.product.category} • {item.product.unit}</Text>
            </View>
          </View>
          <View style={[styles.badge, { backgroundColor: color + '22' }]}>
            <Text style={[styles.badgeText, { color }]}>{label}</Text>
          </View>
        </View>

        {/* Progress bar */}
        <View style={styles.progressBg}>
          <View style={[styles.progressFill, { width: `${Math.min(pct * 100, 100)}%`, backgroundColor: color }]} />
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{item.bought}</Text>
            <Text style={styles.statLbl}>Bought</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{item.sold}</Text>
            <Text style={styles.statLbl}>Sold</Text>
          </View>
          <View style={[styles.statBox, styles.statBoxHighlight]}>
            <Text style={[styles.statNum, { color, fontWeight: 'bold' }]}>{item.remaining}</Text>
            <Text style={styles.statLbl}>Remaining</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>${(item.avgBuyPrice || 0).toFixed(0)}</Text>
            <Text style={styles.statLbl}>Avg Cost</Text>
          </View>
        </View>

        {item.remaining > 0 && item.avgBuyPrice > 0 && (
          <Text style={styles.stockValue}>
            Stock Value: ${(item.avgBuyPrice * item.remaining).toFixed(2)}
          </Text>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Stock</Text>
        <Text style={styles.sub}>Inventory Overview</Text>
      </View>

      {/* Summary */}
      <View style={styles.summaryRow}>
        <View style={styles.summaryCard}>
          <Text style={styles.sumNum}>{totalItems}</Text>
          <Text style={styles.sumLbl}>Products</Text>
        </View>
        <View style={[styles.summaryCard, { borderTopColor: '#F44336' }]}>
          <Text style={[styles.sumNum, { color: '#F44336' }]}>{outOfStock}</Text>
          <Text style={styles.sumLbl}>Out of Stock</Text>
        </View>
        <View style={[styles.summaryCard, { borderTopColor: '#FF9800' }]}>
          <Text style={[styles.sumNum, { color: '#FF9800' }]}>{lowStock}</Text>
          <Text style={styles.sumLbl}>Low Stock</Text>
        </View>
        <View style={[styles.summaryCard, { borderTopColor: '#4CAF50' }]}>
          <Text style={[styles.sumNum, { color: '#4CAF50' }]}>${totalValue >= 1000 ? (totalValue / 1000).toFixed(1) + 'k' : totalValue.toFixed(0)}</Text>
          <Text style={styles.sumLbl}>Value</Text>
        </View>
      </View>

      {/* Search */}
      <View style={styles.searchBox}>
        <Ionicons name="search" size={18} color="#999" style={{ marginRight: 8 }} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search products..."
          value={search}
          onChangeText={setSearch}
          placeholderTextColor="#999"
        />
      </View>

      {/* Filter */}
      <View style={styles.filterRow}>
        {[
          { key: 'all', label: 'All' },
          { key: 'instock', label: 'In Stock' },
          { key: 'low', label: 'Low' },
          { key: 'out', label: 'Out' },
        ].map(f => (
          <TouchableOpacity
            key={f.key}
            style={[styles.chip, filter === f.key && styles.chipActive]}
            onPress={() => setFilter(f.key)}
          >
            <Text style={[styles.chipText, filter === f.key && styles.chipTextActive]}>{f.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filtered}
        renderItem={renderItem}
        keyExtractor={item => item.product.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="archive-outline" size={56} color="#ccc" />
            <Text style={styles.emptyText}>No stock data yet</Text>
            <Text style={styles.emptySub}>Add buy transactions to track stock</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F6FA' },
  header: { backgroundColor: '#1A237E', paddingTop: 50, paddingBottom: 16, paddingHorizontal: 20 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#fff' },
  sub: { fontSize: 13, color: '#9FA8DA', marginTop: 4 },
  summaryRow: { flexDirection: 'row', padding: 12, gap: 8 },
  summaryCard: {
    flex: 1, backgroundColor: '#fff', borderRadius: 10, padding: 10,
    alignItems: 'center', borderTopWidth: 3, borderTopColor: '#1A237E', elevation: 2,
  },
  sumNum: { fontSize: 18, fontWeight: 'bold', color: '#1A237E' },
  sumLbl: { fontSize: 10, color: '#999', marginTop: 2, textAlign: 'center' },
  searchBox: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff',
    marginHorizontal: 12, borderRadius: 12, paddingHorizontal: 14, elevation: 2, marginBottom: 8,
  },
  searchInput: { flex: 1, height: 42, fontSize: 14, color: '#333' },
  filterRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 12, marginBottom: 8 },
  chip: { paddingHorizontal: 16, paddingVertical: 7, borderRadius: 20, backgroundColor: '#fff', elevation: 1 },
  chipActive: { backgroundColor: '#1A237E' },
  chipText: { color: '#666', fontWeight: '600', fontSize: 13 },
  chipTextActive: { color: '#fff' },
  list: { paddingHorizontal: 12, paddingBottom: 20 },
  card: {
    backgroundColor: '#fff', borderRadius: 14, padding: 14,
    marginBottom: 10, elevation: 2,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  cardLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  avatar: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  avatarText: { fontSize: 16, fontWeight: 'bold' },
  info: { flex: 1 },
  name: { fontSize: 14, fontWeight: '700', color: '#333' },
  category: { fontSize: 11, color: '#999', marginTop: 2 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, marginLeft: 8 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  progressBg: { height: 6, backgroundColor: '#f0f0f0', borderRadius: 3, marginBottom: 10 },
  progressFill: { height: 6, borderRadius: 3 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between' },
  statBox: { flex: 1, alignItems: 'center' },
  statBoxHighlight: { backgroundColor: '#F5F6FA', borderRadius: 8, paddingVertical: 4 },
  statNum: { fontSize: 16, fontWeight: '700', color: '#333' },
  statLbl: { fontSize: 10, color: '#999', marginTop: 2 },
  stockValue: { fontSize: 12, color: '#666', marginTop: 8, textAlign: 'right', fontStyle: 'italic' },
  empty: { alignItems: 'center', marginTop: 80 },
  emptyText: { fontSize: 17, fontWeight: '600', color: '#aaa', marginTop: 12 },
  emptySub: { fontSize: 12, color: '#ccc', marginTop: 4 },
});
