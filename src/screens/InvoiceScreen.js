import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  TextInput, Alert, Modal, KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';

const CARD_SHADOW = {
  elevation: 4,
  shadowColor: '#1A237E',
  shadowOpacity: 0.08,
  shadowOffset: { width: 0, height: 4 },
  shadowRadius: 12,
};

const STATUS_CONFIG = {
  draft: { label: 'Draft', color: '#94A3B8', bg: '#F1F5F9' },
  sent:  { label: 'Sent',  color: '#3B82F6', bg: '#EFF6FF' },
  paid:  { label: 'Paid',  color: '#10B981', bg: '#ECFDF5' },
};

const EMPTY_FORM = () => ({ customer: '', items: [], note: '', accountId: '' });
const EMPTY_ITEM = () => ({ productId: '', productName: '', quantity: '1', price: '' });

const computeTotal = (items) =>
  items.reduce((sum, it) => sum + (parseFloat(it.price || 0) * parseInt(it.quantity || 0, 10)), 0);

export default function InvoiceScreen() {
  const { invoices, addInvoice, updateInvoice, deleteInvoice, products, accounts } = useApp();

  const [modalVisible, setModalVisible] = useState(false);
  const [detailInvoice, setDetailInvoice] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM());
  const [showProductPicker, setShowProductPicker] = useState(false);
  const [pickerItemIndex, setPickerItemIndex] = useState(null);
  const [productSearch, setProductSearch] = useState('');

  const nextNumber = `INV-${String(invoices.length + 1).padStart(4, '0')}`;

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(productSearch.toLowerCase())
  );

  // ── Item helpers ──────────────────────────────────────────────────────────
  const addItem = () => setForm(f => ({ ...f, items: [...f.items, EMPTY_ITEM()] }));

  const removeItem = (index) =>
    setForm(f => ({ ...f, items: f.items.filter((_, i) => i !== index) }));

  const changeItem = (index, field, value) =>
    setForm(f => {
      const items = [...f.items];
      items[index] = { ...items[index], [field]: value };
      return { ...f, items };
    });

  const openProductPicker = (index) => {
    setPickerItemIndex(index);
    setProductSearch('');
    setShowProductPicker(true);
  };

  const selectProduct = (p) => {
    if (pickerItemIndex !== null) {
      changeItem(pickerItemIndex, 'productId', p.id || '');
      changeItem(pickerItemIndex, 'productName', p.name);
    }
    setShowProductPicker(false);
    setPickerItemIndex(null);
    setProductSearch('');
  };

  // ── Save ──────────────────────────────────────────────────────────────────
  const handleSave = async () => {
    if (form.items.length === 0) {
      Alert.alert('Error', 'Add at least one item');
      return;
    }
    for (const it of form.items) {
      if (!it.productName.trim()) { Alert.alert('Error', 'All items need a product name'); return; }
      if (!it.price || isNaN(parseFloat(it.price))) { Alert.alert('Error', 'All items need a valid price'); return; }
    }
    const items = form.items.map(it => ({
      ...it,
      price: parseFloat(it.price),
      quantity: parseInt(it.quantity || 1, 10),
      subtotal: parseFloat(it.price) * parseInt(it.quantity || 1, 10),
    }));
    const total = items.reduce((s, i) => s + i.subtotal, 0);
    const saved = { ...form, invoiceNumber: nextNumber, items, total, status: 'draft' };
    setModalVisible(false);
    setForm(EMPTY_FORM());
    await addInvoice(saved);
  };

  const handleDelete = (id, number) => {
    Alert.alert('Delete Invoice', `Delete ${number}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteInvoice(id) },
    ]);
  };

  const handleMarkPaid = async (invoice) => {
    await updateInvoice(invoice.id, { status: 'paid' });
    setDetailInvoice(prev => prev ? { ...prev, status: 'paid' } : null);
  };

  const handleMarkSent = async (invoice) => {
    await updateInvoice(invoice.id, { status: 'sent' });
    setDetailInvoice(prev => prev ? { ...prev, status: 'sent' } : null);
  };

  // ── Render invoice card ───────────────────────────────────────────────────
  const renderItem = ({ item }) => {
    const status = STATUS_CONFIG[item.status] || STATUS_CONFIG.draft;
    return (
      <TouchableOpacity
        style={[s.card, CARD_SHADOW]}
        onPress={() => setDetailInvoice(item)}
        onLongPress={() => handleDelete(item.id, item.invoiceNumber)}
        activeOpacity={0.88}
      >
        <View style={s.cardLeft}>
          <View style={s.invoiceIcon}>
            <Ionicons name="document-text" size={22} color="#1A237E" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.invoiceNum}>{item.invoiceNumber}</Text>
            {item.customer ? <Text style={s.customer} numberOfLines={1}>{item.customer}</Text> : null}
            <Text style={s.date}>{new Date(item.date).toLocaleDateString()}</Text>
          </View>
        </View>
        <View style={s.cardRight}>
          <Text style={s.total}>${item.total.toFixed(2)}</Text>
          <View style={[s.statusBadge, { backgroundColor: status.bg }]}>
            <Text style={[s.statusText, { color: status.color }]}>{status.label}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <View style={s.container}>
      {/* Header */}
      <View style={s.header}>
        <View>
          <Text style={s.headerSub}>Documents</Text>
          <Text style={s.title}>Invoices</Text>
        </View>
        <TouchableOpacity
          testID="new-invoice-btn"
          style={s.newBtn}
          onPress={() => { setForm(EMPTY_FORM()); setModalVisible(true); }}
        >
          <Ionicons name="add" size={20} color="#fff" />
          <Text style={s.newBtnText}>New</Text>
        </TouchableOpacity>
      </View>

      {/* Summary Bar */}
      <View style={s.summaryRow}>
        {[
          { label: 'Total',  val: invoices.length,                                   color: '#1A237E' },
          { label: 'Draft',  val: invoices.filter(i => i.status === 'draft').length,  color: '#94A3B8' },
          { label: 'Sent',   val: invoices.filter(i => i.status === 'sent').length,   color: '#3B82F6' },
          { label: 'Paid',   val: invoices.filter(i => i.status === 'paid').length,   color: '#10B981' },
        ].map(({ label, val, color }) => (
          <View key={label} style={[s.summaryCard, CARD_SHADOW]}>
            <Text style={[s.sumNum, { color }]}>{val}</Text>
            <Text style={s.sumLbl}>{label}</Text>
          </View>
        ))}
      </View>

      <FlatList
        data={invoices}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        contentContainerStyle={s.list}
        ListEmptyComponent={
          <View style={s.empty}>
            <Ionicons name="document-text-outline" size={64} color="#CBD5E1" />
            <Text style={s.emptyText}>No invoices yet</Text>
            <Text style={s.emptySub}>Tap "New" to create your first invoice</Text>
          </View>
        }
      />

      {/* ── Create Invoice Modal ── */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={s.overlay}>
            <View style={s.modal}>
              <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                <View style={s.modalHeader}>
                  <Text style={s.modalTitle}>New Invoice</Text>
                  <TouchableOpacity onPress={() => setModalVisible(false)} style={s.closeBtn}>
                    <Ionicons name="close" size={22} color="#64748B" />
                  </TouchableOpacity>
                </View>

                {/* Invoice number preview */}
                <View style={s.numRow}>
                  <Ionicons name="document-text" size={15} color="#1A237E" />
                  <Text style={s.numLabel}>{nextNumber}</Text>
                </View>

                <Text style={s.label}>Customer Name</Text>
                <TextInput
                  testID="customer-input"
                  style={s.input}
                  value={form.customer}
                  onChangeText={v => setForm(f => ({ ...f, customer: v }))}
                  placeholder="Optional customer name"
                  placeholderTextColor="#94A3B8"
                />

                {/* Items section */}
                <View style={s.sectionRow}>
                  <Text style={s.sectionTitle}>Items</Text>
                  <TouchableOpacity testID="add-item-btn" style={s.addItemBtn} onPress={addItem}>
                    <Ionicons name="add" size={15} color="#1A237E" />
                    <Text style={s.addItemText}>Add Item</Text>
                  </TouchableOpacity>
                </View>

                {form.items.length === 0 && (
                  <View style={s.noItems}>
                    <Text style={s.noItemsText}>No items yet — tap Add Item</Text>
                  </View>
                )}

                {form.items.map((item, index) => (
                  <View key={index} style={s.itemCard}>
                    {/* Product row */}
                    <View style={s.itemRow}>
                      <TouchableOpacity
                        style={s.itemPickerBtn}
                        onPress={() => openProductPicker(index)}
                      >
                        <Text
                          style={{ color: item.productName ? '#0F172A' : '#94A3B8', fontSize: 14, flex: 1 }}
                          numberOfLines={1}
                        >
                          {item.productName || 'Select product...'}
                        </Text>
                        <Ionicons name="chevron-down" size={14} color="#94A3B8" />
                      </TouchableOpacity>
                      <TouchableOpacity style={s.removeBtn} onPress={() => removeItem(index)}>
                        <Ionicons name="close" size={16} color="#EF4444" />
                      </TouchableOpacity>
                    </View>
                    {/* Qty / Price / Subtotal row */}
                    <View style={s.itemRow}>
                      <TextInput
                        style={s.itemTextInput}
                        value={item.quantity}
                        onChangeText={v => changeItem(index, 'quantity', v)}
                        placeholder="Qty"
                        placeholderTextColor="#94A3B8"
                        keyboardType="number-pad"
                      />
                      <TextInput
                        style={[s.itemTextInput, { flex: 1.5 }]}
                        value={item.price}
                        onChangeText={v => changeItem(index, 'price', v)}
                        placeholder="Price"
                        placeholderTextColor="#94A3B8"
                        keyboardType="decimal-pad"
                      />
                      <View style={s.subtotalBox}>
                        <Text style={s.subtotalText}>
                          ${(parseFloat(item.price || 0) * parseInt(item.quantity || 0, 10)).toFixed(2)}
                        </Text>
                      </View>
                    </View>
                  </View>
                ))}

                {form.items.length > 0 && (
                  <View style={s.totalRow}>
                    <Text style={s.totalLabel}>Total</Text>
                    <Text style={s.totalAmount}>${computeTotal(form.items).toFixed(2)}</Text>
                  </View>
                )}

                <Text style={s.label}>Note</Text>
                <TextInput
                  style={[s.input, s.textarea]}
                  value={form.note}
                  onChangeText={v => setForm(f => ({ ...f, note: v }))}
                  placeholder="Optional note"
                  placeholderTextColor="#94A3B8"
                  multiline
                />

                {accounts.length > 0 && (
                  <>
                    <Text style={s.label}>Account</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                      <View style={{ flexDirection: 'row', gap: 8 }}>
                        <TouchableOpacity
                          style={[s.accChip, !form.accountId && s.accChipActive]}
                          onPress={() => setForm(f => ({ ...f, accountId: '' }))}
                        >
                          <Text style={[s.accChipText, !form.accountId && { color: '#fff' }]}>None</Text>
                        </TouchableOpacity>
                        {accounts.map(a => (
                          <TouchableOpacity
                            key={a.id}
                            style={[s.accChip, form.accountId === a.id && s.accChipActive]}
                            onPress={() => setForm(f => ({ ...f, accountId: a.id }))}
                          >
                            <Text style={[s.accChipText, form.accountId === a.id && { color: '#fff' }]}>{a.name}</Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </ScrollView>
                  </>
                )}

                <View style={s.modalActions}>
                  <TouchableOpacity style={s.cancelBtn} onPress={() => setModalVisible(false)}>
                    <Text style={s.cancelText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity testID="save-invoice-btn" style={s.saveBtn} onPress={handleSave}>
                    <Ionicons name="checkmark" size={18} color="#fff" />
                    <Text style={s.saveText}>Create Invoice</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* ── Product Picker Modal ── */}
      <Modal visible={showProductPicker} animationType="fade" transparent>
        <View style={s.overlay}>
          <View style={[s.modal, { maxHeight: '70%' }]}>
            <View style={s.modalHeader}>
              <Text style={s.modalTitle}>Select Product</Text>
              <TouchableOpacity onPress={() => setShowProductPicker(false)} style={s.closeBtn}>
                <Ionicons name="close" size={22} color="#64748B" />
              </TouchableOpacity>
            </View>
            <View style={[s.input, { flexDirection: 'row', alignItems: 'center', marginBottom: 10, height: 46 }]}>
              <Ionicons name="search" size={16} color="#94A3B8" />
              <TextInput
                style={{ flex: 1, fontSize: 15, color: '#0F172A', marginLeft: 8 }}
                placeholder="Search products..."
                value={productSearch}
                onChangeText={setProductSearch}
                placeholderTextColor="#94A3B8"
                autoFocus
              />
            </View>
            <ScrollView>
              {productSearch.trim() && (
                <TouchableOpacity
                  style={s.productItem}
                  onPress={() => selectProduct({ id: '', name: productSearch.trim() })}
                >
                  <Text style={[s.productItemText, { color: '#1A237E' }]}>Use "{productSearch.trim()}"</Text>
                  <Text style={s.productItemSub}>Custom entry</Text>
                </TouchableOpacity>
              )}
              {filteredProducts.map(p => (
                <TouchableOpacity key={p.id} style={s.productItem} onPress={() => selectProduct(p)}>
                  <Text style={s.productItemText}>{p.name}</Text>
                  <Text style={s.productItemSub}>{p.category}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ── Invoice Detail Modal ── */}
      <Modal visible={!!detailInvoice} animationType="slide" transparent onRequestClose={() => setDetailInvoice(null)}>
        <View style={s.overlay}>
          <View style={s.modal}>
            {detailInvoice && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={s.modalHeader}>
                  <View>
                    <Text style={s.modalTitle}>{detailInvoice.invoiceNumber}</Text>
                    {(() => { const sc = STATUS_CONFIG[detailInvoice.status] || STATUS_CONFIG.draft; return (
                      <View style={[s.statusBadge, { backgroundColor: sc.bg, alignSelf: 'flex-start', marginTop: 4 }]}>
                        <Text style={[s.statusText, { color: sc.color }]}>{sc.label}</Text>
                      </View>
                    ); })()}
                  </View>
                  <TouchableOpacity onPress={() => setDetailInvoice(null)} style={s.closeBtn}>
                    <Ionicons name="close" size={22} color="#64748B" />
                  </TouchableOpacity>
                </View>

                {detailInvoice.customer ? (
                  <Text style={s.detailCustomer}>{detailInvoice.customer}</Text>
                ) : null}
                <Text style={s.detailDate}>{new Date(detailInvoice.date).toLocaleString()}</Text>

                {/* Items table */}
                <View style={s.tableHeader}>
                  <Text style={[s.tableCol, { flex: 2 }]}>Item</Text>
                  <Text style={s.tableCol}>Qty</Text>
                  <Text style={s.tableCol}>Price</Text>
                  <Text style={[s.tableCol, { textAlign: 'right' }]}>Total</Text>
                </View>
                {detailInvoice.items.map((it, i) => (
                  <View key={i} style={s.tableRow}>
                    <Text style={[s.tableCell, { flex: 2 }]} numberOfLines={1}>{it.productName}</Text>
                    <Text style={s.tableCell}>{it.quantity}</Text>
                    <Text style={s.tableCell}>${it.price.toFixed(2)}</Text>
                    <Text style={[s.tableCell, { textAlign: 'right', fontWeight: '700' }]}>${it.subtotal.toFixed(2)}</Text>
                  </View>
                ))}

                <View style={s.detailTotalRow}>
                  <Text style={s.detailTotalLabel}>Total</Text>
                  <Text style={s.detailTotalAmount}>${detailInvoice.total.toFixed(2)}</Text>
                </View>

                {detailInvoice.note ? (
                  <Text style={s.detailNote}>"{detailInvoice.note}"</Text>
                ) : null}

                {/* Actions */}
                <View style={s.modalActions}>
                  {detailInvoice.status === 'draft' && (
                    <TouchableOpacity
                      style={[s.saveBtn, { backgroundColor: '#3B82F6' }]}
                      onPress={() => handleMarkSent(detailInvoice)}
                    >
                      <Ionicons name="send" size={16} color="#fff" />
                      <Text style={s.saveText}>Mark Sent</Text>
                    </TouchableOpacity>
                  )}
                  {detailInvoice.status !== 'paid' && (
                    <TouchableOpacity
                      style={[s.saveBtn, { backgroundColor: '#10B981' }]}
                      onPress={() => handleMarkPaid(detailInvoice)}
                    >
                      <Ionicons name="checkmark-circle" size={16} color="#fff" />
                      <Text style={s.saveText}>Mark Paid</Text>
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity
                    style={[s.cancelBtn, { borderColor: '#FEE2E2' }]}
                    onPress={() => {
                      setDetailInvoice(null);
                      handleDelete(detailInvoice.id, detailInvoice.invoiceNumber);
                    }}
                  >
                    <Ionicons name="trash-outline" size={16} color="#EF4444" />
                    <Text style={[s.cancelText, { color: '#EF4444' }]}>Delete</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F2FF' },

  // Header
  header: {
    backgroundColor: '#1A237E',
    paddingTop: 52,
    paddingBottom: 24,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  headerSub: { fontSize: 13, color: '#9FA8DA', marginBottom: 2 },
  title: { fontSize: 26, fontWeight: 'bold', color: '#fff' },
  newBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF6B35',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
    gap: 4,
  },
  newBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },

  // Summary
  summaryRow: {
    flexDirection: 'row',
    paddingHorizontal: 10,
    paddingTop: 14,
    paddingBottom: 6,
    gap: 8,
  },
  summaryCard: {
    flex: 1, backgroundColor: '#fff', borderRadius: 16, padding: 12, alignItems: 'center',
  },
  sumNum: { fontSize: 18, fontWeight: '800' },
  sumLbl: { fontSize: 10, color: '#94A3B8', marginTop: 2, fontWeight: '600' },

  // List
  list: { paddingHorizontal: 12, paddingTop: 4, paddingBottom: 24 },

  // Card
  card: {
    backgroundColor: '#fff', borderRadius: 20, padding: 16, marginBottom: 10,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  cardLeft: { flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 12 },
  invoiceIcon: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: '#1A237E12',
    justifyContent: 'center', alignItems: 'center', marginRight: 12,
  },
  invoiceNum: { fontSize: 15, fontWeight: '800', color: '#0F172A' },
  customer: { fontSize: 13, color: '#64748B', marginTop: 2 },
  date: { fontSize: 11, color: '#94A3B8', marginTop: 2 },
  cardRight: { alignItems: 'flex-end' },
  total: { fontSize: 17, fontWeight: '800', color: '#0F172A' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, marginTop: 6 },
  statusText: { fontSize: 11, fontWeight: '700' },

  // Empty
  empty: { alignItems: 'center', marginTop: 80 },
  emptyText: { fontSize: 18, fontWeight: '700', color: '#94A3B8', marginTop: 12 },
  emptySub: { fontSize: 13, color: '#CBD5E1', marginTop: 4 },

  // Modals
  overlay: { flex: 1, backgroundColor: '#00000066', justifyContent: 'flex-end' },
  modal: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    padding: 24, maxHeight: '92%',
  },
  modalHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16,
  },
  modalTitle: { fontSize: 20, fontWeight: '800', color: '#0F172A' },
  closeBtn: {
    width: 34, height: 34, borderRadius: 17,
    backgroundColor: '#F1F5F9', justifyContent: 'center', alignItems: 'center',
  },

  numRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#F0F2FF', paddingHorizontal: 14, paddingVertical: 10,
    borderRadius: 12, marginBottom: 4,
  },
  numLabel: { fontSize: 14, fontWeight: '700', color: '#1A237E' },

  label: { fontSize: 13, fontWeight: '600', color: '#64748B', marginBottom: 6, marginTop: 14 },
  input: {
    backgroundColor: '#F8FAFC', borderRadius: 12, paddingHorizontal: 14,
    height: 48, fontSize: 15, color: '#0F172A', borderWidth: 1, borderColor: '#E2E8F0',
  },
  textarea: { height: 70, textAlignVertical: 'top', paddingTop: 12 },

  sectionRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginTop: 20, marginBottom: 10,
  },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
  addItemBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#1A237E12', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20,
  },
  addItemText: { fontSize: 13, fontWeight: '700', color: '#1A237E' },

  noItems: {
    padding: 18, alignItems: 'center', backgroundColor: '#F8FAFC',
    borderRadius: 14, borderWidth: 1, borderColor: '#E2E8F0', borderStyle: 'dashed',
  },
  noItemsText: { color: '#94A3B8', fontSize: 14 },

  itemCard: {
    backgroundColor: '#F8FAFC', borderRadius: 14, padding: 10, marginBottom: 8,
    borderWidth: 1, borderColor: '#E2E8F0', gap: 8,
  },
  itemRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  itemPickerBtn: {
    flex: 2, backgroundColor: '#fff', borderRadius: 10,
    paddingHorizontal: 10, height: 40, borderWidth: 1, borderColor: '#E2E8F0',
    flexDirection: 'row', alignItems: 'center',
  },
  removeBtn: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: '#FEE2E2', justifyContent: 'center', alignItems: 'center',
  },
  itemTextInput: {
    flex: 1, backgroundColor: '#fff', borderRadius: 10,
    paddingHorizontal: 10, height: 40, fontSize: 14, color: '#0F172A',
    borderWidth: 1, borderColor: '#E2E8F0',
  },
  subtotalBox: { flex: 1, alignItems: 'flex-end' },
  subtotalText: { fontSize: 14, fontWeight: '700', color: '#10B981' },

  totalRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: '#1A237E', padding: 14, borderRadius: 14, marginTop: 4, marginBottom: 4,
  },
  totalLabel: { fontSize: 14, color: '#9FA8DA', fontWeight: '600' },
  totalAmount: { fontSize: 22, fontWeight: '800', color: '#fff' },

  modalActions: { flexDirection: 'row', gap: 10, marginTop: 20, marginBottom: 8 },
  cancelBtn: {
    flex: 1, padding: 14, borderRadius: 14,
    borderWidth: 1.5, borderColor: '#E2E8F0', alignItems: 'center',
    flexDirection: 'row', justifyContent: 'center', gap: 6,
  },
  cancelText: { color: '#64748B', fontWeight: '700', fontSize: 15 },
  saveBtn: {
    flex: 1, padding: 14, borderRadius: 14, backgroundColor: '#1A237E',
    alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 6,
  },
  saveText: { color: '#fff', fontWeight: '700', fontSize: 15 },

  accChip: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20,
    backgroundColor: '#F1F5F9', marginBottom: 4, borderWidth: 1, borderColor: '#E2E8F0',
  },
  accChipActive: { backgroundColor: '#1A237E', borderColor: '#1A237E' },
  accChipText: { fontSize: 13, color: '#64748B', fontWeight: '600' },

  productItem: {
    paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F1F5F9',
  },
  productItemText: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
  productItemSub: { fontSize: 12, color: '#94A3B8', marginTop: 1 },

  // Detail view
  detailCustomer: { fontSize: 17, fontWeight: '700', color: '#0F172A', marginBottom: 2 },
  detailDate: { fontSize: 12, color: '#94A3B8', marginBottom: 16 },
  tableHeader: {
    flexDirection: 'row', paddingBottom: 8,
    borderBottomWidth: 1, borderBottomColor: '#E2E8F0', marginBottom: 2,
  },
  tableCol: { flex: 1, fontSize: 11, fontWeight: '700', color: '#94A3B8' },
  tableRow: {
    flexDirection: 'row', paddingVertical: 9,
    borderBottomWidth: 1, borderBottomColor: '#F1F5F9', alignItems: 'center',
  },
  tableCell: { flex: 1, fontSize: 14, color: '#0F172A' },
  detailTotalRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingTop: 14, marginTop: 4, borderTopWidth: 2, borderTopColor: '#1A237E',
  },
  detailTotalLabel: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
  detailTotalAmount: { fontSize: 26, fontWeight: '800', color: '#1A237E' },
  detailNote: { fontSize: 13, color: '#64748B', marginTop: 12, fontStyle: 'italic' },
});
