import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Alert, Modal, TextInput, ScrollView, KeyboardAvoidingView, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { F } from '../theme/fonts';

const CARD_SHADOW = {
  elevation: 4,
  shadowColor: '#1A237E',
  shadowOpacity: 0.08,
  shadowOffset: { width: 0, height: 4 },
  shadowRadius: 12,
};

const EMPTY_FORM = (type, accountId) => ({
  type, productName: '', productId: '',
  quantity: '1', price: '', note: '', accountId,
});

export default function TransactionsScreen({ navigation, route }) {
  const { transactions, products, accounts, addTransaction, deleteTransaction } = useApp();
  const [filter, setFilter] = useState('all');
  const [modalVisible, setModalVisible] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM('sell', ''));
  const [productSearch, setProductSearch] = useState('');
  const [showProductPicker, setShowProductPicker] = useState(false);
  const handledParam = useRef(null);

  useEffect(() => {
    const type = route?.params?.openModal;
    if (type && type !== handledParam.current) {
      handledParam.current = type;
      setForm(EMPTY_FORM(type, accounts[0]?.id || ''));
      setModalVisible(true);
    }
  }, [route?.params?.openModal]);

  const filtered = useMemo(
    () => transactions.filter(t => filter === 'all' || t.type === filter),
    [transactions, filter]
  );

  const openModal = useCallback((type = 'sell') => {
    setForm(EMPTY_FORM(type, accounts[0]?.id || ''));
    setModalVisible(true);
  }, [accounts]);

  const handleSave = async () => {
    if (!form.productName.trim()) { Alert.alert('Error', 'Product name is required'); return; }
    if (!form.price || isNaN(parseFloat(form.price))) { Alert.alert('Error', 'Valid price is required'); return; }
    if (!form.quantity || isNaN(parseInt(form.quantity))) { Alert.alert('Error', 'Valid quantity is required'); return; }

    await addTransaction({
      ...form,
      price: parseFloat(form.price),
      quantity: parseInt(form.quantity),
    });
    setModalVisible(false);
  };

  const handleDelete = (id) => {
    Alert.alert('Delete', 'Remove this transaction?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteTransaction(id) },
    ]);
  };

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(productSearch.toLowerCase())
  );

  const FILTER_LABELS = { all: 'All', sell: 'Sales', buy: 'Purchases' };

  const renderItem = ({ item }) => {
    const isSell = item.type === 'sell';
    return (
      <View style={[styles.card, CARD_SHADOW]}>
        <View style={[styles.leftBar, { backgroundColor: isSell ? '#10B981' : '#3B82F6' }]} />
        <View style={[styles.typeBadge, { backgroundColor: isSell ? '#10B98118' : '#3B82F618' }]}>
          <Ionicons
            name={isSell ? 'trending-up' : 'trending-down'}
            size={20}
            color={isSell ? '#10B981' : '#3B82F6'}
          />
        </View>
        <View style={styles.info}>
          <Text style={styles.prodName}>{item.productName}</Text>
          <Text style={styles.meta}>
            {isSell ? 'Sold' : 'Bought'} • Qty: {item.quantity} • ${item.price}/unit
          </Text>
          <Text style={styles.date}>{new Date(item.date).toLocaleString()}</Text>
          {item.note ? <Text style={styles.note}>{item.note}</Text> : null}
        </View>
        <View style={styles.right}>
          <Text style={[styles.amount, { color: isSell ? '#10B981' : '#EF4444' }]}>
            {isSell ? '+' : '-'}${(item.price * item.quantity).toFixed(2)}
          </Text>
          <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.deleteBtn}>
            <Ionicons name="trash-outline" size={16} color="#EF4444" />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* ── Header ── */}
      <View style={styles.header}>
        <Text style={styles.title}>Transactions</Text>
        <View style={styles.headerBtns}>
          <TouchableOpacity
            testID="open-sell-btn"
            style={[styles.headerBtn, { backgroundColor: '#10B981' }]}
            onPress={() => openModal('sell')}
          >
            <Ionicons name="add" size={16} color="#fff" />
            <Text style={styles.headerBtnText}>Sell</Text>
          </TouchableOpacity>
          <TouchableOpacity
            testID="open-buy-btn"
            style={[styles.headerBtn, { backgroundColor: '#3B82F6' }]}
            onPress={() => openModal('buy')}
          >
            <Ionicons name="add" size={16} color="#fff" />
            <Text style={styles.headerBtnText}>Buy</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ── Filter Row ── */}
      <View style={styles.filterRow}>
        {['all', 'sell', 'buy'].map(f => (
          <TouchableOpacity
            key={f}
            style={[styles.filterChip, filter === f && styles.filterChipActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {FILTER_LABELS[f]}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filtered}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="swap-horizontal-outline" size={56} color="#CBD5E1" />
            <Text style={styles.emptyText}>No transactions yet</Text>
            <Text style={styles.emptySub}>Tap + Sell or + Buy to get started</Text>
          </View>
        }
      />

      {/* ── Add Transaction Modal ── */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={styles.overlay}>
            <View style={styles.modal}>
              <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                {/* Modal Header */}
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>
                    New {form.type === 'sell' ? 'Sale' : 'Purchase'}
                  </Text>
                  <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.closeBtn}>
                    <Ionicons name="close" size={22} color="#64748B" />
                  </TouchableOpacity>
                </View>

                {/* Type Toggle */}
                <View style={styles.typeToggle}>
                  <TouchableOpacity
                    testID="type-toggle-sell"
                    style={[styles.typeBtn, form.type === 'sell' && styles.typeBtnSell]}
                    onPress={() => setForm({ ...form, type: 'sell' })}
                  >
                    <Ionicons name="trending-up" size={15} color={form.type === 'sell' ? '#fff' : '#94A3B8'} />
                    <Text style={[styles.typeBtnText, form.type === 'sell' && { color: '#fff' }]}>Sell</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    testID="type-toggle-buy"
                    style={[styles.typeBtn, form.type === 'buy' && styles.typeBtnBuy]}
                    onPress={() => setForm({ ...form, type: 'buy' })}
                  >
                    <Ionicons name="cart" size={15} color={form.type === 'buy' ? '#fff' : '#94A3B8'} />
                    <Text style={[styles.typeBtnText, form.type === 'buy' && { color: '#fff' }]}>Buy</Text>
                  </TouchableOpacity>
                </View>

                <Text style={styles.label}>Product *</Text>
                <TouchableOpacity
                  testID="product-picker-btn"
                  style={[styles.input, styles.inputTouchable]}
                  onPress={() => setShowProductPicker(true)}
                >
                  <Text style={{ color: form.productName ? '#0F172A' : '#94A3B8', fontSize: 15 }}>
                    {form.productName || 'Select or type product...'}
                  </Text>
                  <Ionicons name="chevron-down" size={16} color="#94A3B8" />
                </TouchableOpacity>

                <Text style={styles.label}>Price per Unit *</Text>
                <TextInput
                  testID="price-input"
                  style={styles.input}
                  value={form.price}
                  onChangeText={v => setForm({ ...form, price: v })}
                  placeholder="0.00"
                  placeholderTextColor="#94A3B8"
                  keyboardType="decimal-pad"
                />

                <Text style={styles.label}>Quantity *</Text>
                <TextInput
                  testID="qty-input"
                  style={styles.input}
                  value={form.quantity}
                  onChangeText={v => setForm({ ...form, quantity: v })}
                  placeholder="1"
                  placeholderTextColor="#94A3B8"
                  keyboardType="number-pad"
                />

                {form.price && form.quantity ? (
                  <View style={styles.totalPreviewBox}>
                    <Text style={styles.totalPreviewLabel}>Total Amount</Text>
                    <Text style={[styles.totalPreviewAmount, { color: form.type === 'sell' ? '#10B981' : '#3B82F6' }]}>
                      ${(parseFloat(form.price || 0) * parseInt(form.quantity || 0)).toFixed(2)}
                    </Text>
                  </View>
                ) : null}

                <Text style={styles.label}>Note</Text>
                <TextInput
                  style={[styles.input, { height: 70, textAlignVertical: 'top', paddingTop: 12 }]}
                  value={form.note}
                  onChangeText={v => setForm({ ...form, note: v })}
                  placeholder="Optional note"
                  placeholderTextColor="#94A3B8"
                  multiline
                />

                {accounts.length > 0 && (
                  <>
                    <Text style={styles.label}>Account</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                      <View style={{ flexDirection: 'row', gap: 8 }}>
                        <TouchableOpacity
                          style={[styles.accChip, !form.accountId && styles.accChipActive]}
                          onPress={() => setForm({ ...form, accountId: '' })}
                        >
                          <Text style={[styles.accChipText, !form.accountId && { color: '#fff' }]}>None</Text>
                        </TouchableOpacity>
                        {accounts.map(a => (
                          <TouchableOpacity
                            key={a.id}
                            style={[styles.accChip, form.accountId === a.id && styles.accChipActive]}
                            onPress={() => setForm({ ...form, accountId: a.id })}
                          >
                            <Text style={[styles.accChipText, form.accountId === a.id && { color: '#fff' }]}>{a.name}</Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </ScrollView>
                  </>
                )}

                <View style={styles.modalActions}>
                  <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
                    <Text style={styles.cancelText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    testID="save-transaction-btn"
                    style={[styles.saveBtn, { backgroundColor: form.type === 'sell' ? '#10B981' : '#3B82F6' }]}
                    onPress={handleSave}
                  >
                    <Ionicons name="checkmark" size={18} color="#fff" />
                    <Text style={styles.saveText}>Save</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* ── Product Picker Modal ── */}
      <Modal visible={showProductPicker} animationType="fade" transparent>
        <View style={styles.overlay}>
          <View style={[styles.modal, { maxHeight: '70%' }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Product</Text>
              <TouchableOpacity onPress={() => setShowProductPicker(false)} style={styles.closeBtn}>
                <Ionicons name="close" size={22} color="#64748B" />
              </TouchableOpacity>
            </View>
            <View style={[styles.input, styles.inputTouchable, { marginBottom: 8 }]}>
              <Ionicons name="search" size={16} color="#94A3B8" />
              <TextInput
                style={{ flex: 1, fontSize: 15, color: '#0F172A', marginLeft: 8, fontFamily: F.regular }}
                placeholder="Search products..."
                value={productSearch}
                onChangeText={setProductSearch}
                placeholderTextColor="#94A3B8"
              />
            </View>
            <ScrollView style={{ marginTop: 4 }}>
              {productSearch.trim() && (
                <TouchableOpacity
                  style={styles.productItem}
                  onPress={() => {
                    setForm({ ...form, productName: productSearch.trim(), productId: '' });
                    setProductSearch('');
                    setShowProductPicker(false);
                  }}
                >
                  <View style={[styles.productAvatar, { backgroundColor: '#1A237E18' }]}>
                    <Ionicons name="add-circle-outline" size={18} color="#1A237E" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.productItemText, { color: '#1A237E' }]}>Use "{productSearch.trim()}"</Text>
                    <Text style={styles.productItemSub}>Custom entry</Text>
                  </View>
                </TouchableOpacity>
              )}
              {filteredProducts.map(p => (
                <TouchableOpacity
                  key={p.id}
                  style={styles.productItem}
                  onPress={() => {
                    setForm({ ...form, productName: p.name, productId: p.id });
                    setProductSearch('');
                    setShowProductPicker(false);
                  }}
                >
                  <View style={[styles.productAvatar, { backgroundColor: '#64748B18' }]}>
                    <Text style={styles.productAvatarText}>{p.name[0].toUpperCase()}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.productItemText}>{p.name}</Text>
                    <Text style={styles.productItemSub}>{p.category}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color="#CBD5E1" />
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F2FF' },

  // Header
  header: {
    backgroundColor: '#1A237E',
    paddingTop: 52,
    paddingBottom: 24,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: { fontSize: 26, fontFamily: F.bold, color: '#fff' },
  headerBtns: { flexDirection: 'row', gap: 8 },
  headerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 4,
  },
  headerBtnText: { color: '#fff', fontFamily: F.bold, fontSize: 13 },

  // Filter
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#F0F2FF',
  },
  filterChip: {
    paddingHorizontal: 20,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: '#fff',
    elevation: 2,
    shadowColor: '#1A237E',
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
  },
  filterChipActive: { backgroundColor: '#1A237E' },
  filterText: { color: '#64748B', fontFamily: F.semiBold, fontSize: 13 },
  filterTextActive: { color: '#fff' },

  // List
  list: { paddingHorizontal: 16, paddingBottom: 24 },

  // Transaction Card
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'flex-start',
    overflow: 'hidden',
  },
  leftBar: { width: 4, alignSelf: 'stretch', minHeight: 72 },
  typeBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
    marginTop: 14,
  },
  info: { flex: 1, paddingVertical: 14, paddingLeft: 10, paddingRight: 4 },
  prodName: { fontSize: 15, fontFamily: F.bold, color: '#0F172A' },
  meta: { fontSize: 12, color: '#64748B', marginTop: 3, fontFamily: F.regular },
  date: { fontSize: 11, color: '#94A3B8', marginTop: 2, fontFamily: F.regular },
  note: { fontSize: 12, color: '#94A3B8', marginTop: 4, fontStyle: 'italic', fontFamily: F.regular },
  right: { alignItems: 'flex-end', paddingVertical: 14, paddingRight: 14, paddingLeft: 4 },
  amount: { fontFamily: F.extraBold, fontSize: 15 },
  deleteBtn: {
    marginTop: 8,
    padding: 4,
    backgroundColor: '#FEE2E2',
    borderRadius: 8,
  },

  // Empty
  empty: { alignItems: 'center', marginTop: 80 },
  emptyText: { fontSize: 18, fontFamily: F.bold, color: '#94A3B8', marginTop: 12 },
  emptySub: { fontSize: 13, color: '#CBD5E1', marginTop: 4, fontFamily: F.regular },

  // Modal
  overlay: { flex: 1, backgroundColor: '#00000066', justifyContent: 'flex-end' },
  modal: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    maxHeight: '92%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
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

  // Type Toggle
  typeToggle: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 14,
    padding: 4,
    marginBottom: 4,
  },
  typeBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 11,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  typeBtnSell: { backgroundColor: '#10B981' },
  typeBtnBuy: { backgroundColor: '#3B82F6' },
  typeBtnText: { fontFamily: F.bold, color: '#94A3B8', fontSize: 14 },

  // Form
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
  inputTouchable: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalPreviewBox: {
    backgroundColor: '#F0F2FF',
    borderRadius: 12,
    padding: 14,
    marginTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalPreviewLabel: { fontSize: 13, fontFamily: F.semiBold, color: '#64748B' },
  totalPreviewAmount: { fontSize: 20, fontFamily: F.extraBold },

  // Modal Actions
  modalActions: { flexDirection: 'row', gap: 12, marginTop: 20, marginBottom: 8 },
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
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  saveText: { color: '#fff', fontFamily: F.bold, fontSize: 15 },

  // Product Picker
  productItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    gap: 12,
  },
  productAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
  },
  productAvatarText: { fontSize: 16, fontFamily: F.extraBold, color: '#64748B' },
  productItemText: { fontSize: 15, fontFamily: F.bold, color: '#0F172A' },
  productItemSub: { fontSize: 12, color: '#94A3B8', marginTop: 1, fontFamily: F.regular },

  // Account Chips
  accChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    marginBottom: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  accChipActive: { backgroundColor: '#1A237E', borderColor: '#1A237E' },
  accChipText: { fontSize: 13, color: '#64748B', fontFamily: F.semiBold },
});
