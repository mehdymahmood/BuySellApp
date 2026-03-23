import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Modal, TextInput, Alert, ScrollView, KeyboardAvoidingView, Platform,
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

const ACCOUNT_TYPES = [
  { key: 'cash',   label: 'Cash',         icon: 'cash',           color: '#10B981' },
  { key: 'bank',   label: 'Bank',         icon: 'business',       color: '#3B82F6' },
  { key: 'mobile', label: 'Mobile Money', icon: 'phone-portrait', color: '#8B5CF6' },
  { key: 'other',  label: 'Other',        icon: 'wallet',         color: '#FF6B35' },
];

const getTypeInfo = (type) => ACCOUNT_TYPES.find(t => t.key === type) || ACCOUNT_TYPES[3];

export default function AccountsScreen() {
  const { accounts, transactions, addAccount, deleteAccount, updateAccount } = useApp();
  const [modalVisible, setModalVisible] = useState(false);
  const [adjustModal, setAdjustModal] = useState(false);
  const [selectedAcc, setSelectedAcc] = useState(null);
  const [adjustAmount, setAdjustAmount] = useState('');
  const [adjustNote, setAdjustNote] = useState('');
  const [adjustType, setAdjustType] = useState('add');
  const [form, setForm] = useState({ name: '', type: 'cash', balance: '' });

  const totalBalance = accounts.reduce((sum, a) => sum + a.balance, 0);

  const handleAdd = async () => {
    if (!form.name.trim()) { Alert.alert('Error', 'Account name is required'); return; }
    const saved = { name: form.name.trim(), type: form.type, balance: parseFloat(form.balance) || 0 };
    setForm({ name: '', type: 'cash', balance: '' });
    setModalVisible(false);
    await addAccount(saved);
  };

  const handleDelete = (acc) => {
    Alert.alert('Delete Account', `Delete "${acc.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteAccount(acc.id) },
    ]);
  };

  const openAdjust = (acc) => {
    setSelectedAcc(acc);
    setAdjustAmount('');
    setAdjustNote('');
    setAdjustType('add');
    setAdjustModal(true);
  };

  const handleAdjust = async () => {
    const amount = parseFloat(adjustAmount);
    if (!amount || isNaN(amount)) { Alert.alert('Error', 'Enter a valid amount'); return; }
    const newBalance = adjustType === 'add'
      ? selectedAcc.balance + amount
      : selectedAcc.balance - amount;
    const id = selectedAcc.id;
    setAdjustModal(false);
    await updateAccount(id, { balance: newBalance });
  };

  const getAccountTransactions = (accId) =>
    transactions.filter(t => t.accountId === accId).slice(0, 3);

  const renderAccount = ({ item }) => {
    const typeInfo = getTypeInfo(item.type);
    const recentTx = getAccountTransactions(item.id);

    return (
      <View style={[styles.card, CARD_SHADOW]}>
        {/* Card Header */}
        <View style={styles.cardHeader}>
          <View style={[styles.iconBox, { backgroundColor: typeInfo.color + '18' }]}>
            <Ionicons name={typeInfo.icon} size={24} color={typeInfo.color} />
          </View>
          <View style={styles.cardInfo}>
            <Text style={styles.accName}>{item.name}</Text>
            <View style={[styles.typePill, { backgroundColor: typeInfo.color + '18' }]}>
              <Text style={[styles.typePillText, { color: typeInfo.color }]}>{typeInfo.label}</Text>
            </View>
          </View>
          <View style={styles.cardActions}>
            <TouchableOpacity
              testID={`adjust-btn-${item.id}`}
              style={[styles.actionPill, { backgroundColor: '#1A237E18' }]}
              onPress={() => openAdjust(item)}
            >
              <Ionicons name="add" size={16} color="#1A237E" />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionPill, { backgroundColor: '#EF444418' }]}
              onPress={() => handleDelete(item)}
            >
              <Ionicons name="trash-outline" size={16} color="#EF4444" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Balance Display */}
        <View style={[styles.balanceBox, { backgroundColor: typeInfo.color + '10', borderColor: typeInfo.color + '30' }]}>
          <Text style={styles.balanceLabel}>Current Balance</Text>
          <Text style={[styles.balanceVal, { color: item.balance >= 0 ? typeInfo.color : '#EF4444' }]}>
            {item.balance >= 0 ? '' : '-'}${Math.abs(item.balance).toFixed(2)}
          </Text>
        </View>

        {/* Recent Transactions */}
        {recentTx.length > 0 && (
          <View style={styles.recentTx}>
            <Text style={styles.recentTitle}>Recent Transactions</Text>
            {recentTx.map(tx => (
              <View key={tx.id} style={styles.txRow}>
                <View style={[styles.txDot, { backgroundColor: tx.type === 'sell' ? '#10B98120' : '#EF444420' }]}>
                  <Ionicons
                    name={tx.type === 'sell' ? 'arrow-up' : 'arrow-down'}
                    size={12}
                    color={tx.type === 'sell' ? '#10B981' : '#EF4444'}
                  />
                </View>
                <Text style={styles.txName} numberOfLines={1}>{tx.productName}</Text>
                <Text style={[styles.txAmt, { color: tx.type === 'sell' ? '#10B981' : '#EF4444' }]}>
                  {tx.type === 'sell' ? '+' : '-'}${(tx.price * tx.quantity).toFixed(2)}
                </Text>
              </View>
            ))}
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* ── Header ── */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Accounts</Text>
          <Text style={styles.sub}>Financial Accounts</Text>
        </View>
        <TouchableOpacity testID="add-account-btn" style={styles.addBtn} onPress={() => setModalVisible(true)}>
          <Ionicons name="add" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* ── Total Balance Card ── */}
      <View style={styles.totalCardWrap}>
        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>Total Balance</Text>
          <Text style={[styles.totalVal, { color: totalBalance >= 0 ? '#10B981' : '#EF4444' }]}>
            {totalBalance >= 0 ? '' : '-'}${Math.abs(totalBalance).toFixed(2)}
          </Text>
          <View style={styles.accountCountRow}>
            {ACCOUNT_TYPES.map(type => {
              const count = accounts.filter(a => a.type === type.key).length;
              if (!count) return null;
              return (
                <View key={type.key} style={styles.typeCount}>
                  <Ionicons name={type.icon} size={13} color={type.color} />
                  <Text style={styles.typeCountText}>{count} {type.label}</Text>
                </View>
              );
            })}
          </View>
          {/* Decorative circles */}
          <View style={styles.deco1} />
          <View style={styles.deco2} />
        </View>
      </View>

      <FlatList
        data={accounts}
        renderItem={renderAccount}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="wallet-outline" size={56} color="#CBD5E1" />
            <Text style={styles.emptyText}>No accounts yet</Text>
            <TouchableOpacity style={styles.emptyBtn} onPress={() => setModalVisible(true)}>
              <Text style={styles.emptyBtnText}>Add Account</Text>
            </TouchableOpacity>
          </View>
        }
      />

      {/* ── Add Account Modal ── */}
      <Modal visible={modalVisible} animationType="fade" transparent>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={styles.overlay}>
            <View style={styles.modal}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>New Account</Text>
                <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.closeBtn}>
                  <Ionicons name="close" size={22} color="#64748B" />
                </TouchableOpacity>
              </View>

              <Text style={styles.label}>Account Name *</Text>
              <TextInput
                testID="account-name-input"
                style={styles.input}
                value={form.name}
                onChangeText={v => setForm({ ...form, name: v })}
                placeholder="e.g. My Cash, Bank Al Rajhi"
                placeholderTextColor="#94A3B8"
              />

              <Text style={styles.label}>Type</Text>
              <View style={styles.typeRow}>
                {ACCOUNT_TYPES.map(type => (
                  <TouchableOpacity
                    key={type.key}
                    style={[
                      styles.typeChip,
                      form.type === type.key && { backgroundColor: type.color, borderColor: type.color },
                    ]}
                    onPress={() => setForm({ ...form, type: type.key })}
                  >
                    <Ionicons name={type.icon} size={14} color={form.type === type.key ? '#fff' : type.color} />
                    <Text style={[styles.typeChipText, form.type === type.key && { color: '#fff' }]}>{type.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.label}>Opening Balance</Text>
              <TextInput
                testID="account-balance-input"
                style={styles.input}
                value={form.balance}
                onChangeText={v => setForm({ ...form, balance: v })}
                placeholder="0.00"
                placeholderTextColor="#94A3B8"
                keyboardType="decimal-pad"
              />

              <View style={styles.modalActions}>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity testID="save-account-btn" style={styles.saveBtn} onPress={handleAdd}>
                  <Ionicons name="checkmark" size={18} color="#fff" />
                  <Text style={styles.saveText}>Add Account</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* ── Adjust Balance Modal ── */}
      <Modal visible={adjustModal} animationType="fade" transparent>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={styles.overlay}>
            <View style={styles.modal}>
              <View style={styles.modalHeader}>
                <View>
                  <Text style={styles.modalTitle}>Adjust Balance</Text>
                  <Text style={styles.adjustAccName}>{selectedAcc?.name}</Text>
                </View>
                <TouchableOpacity onPress={() => setAdjustModal(false)} style={styles.closeBtn}>
                  <Ionicons name="close" size={22} color="#64748B" />
                </TouchableOpacity>
              </View>

              <View style={styles.typeToggle}>
                <TouchableOpacity
                  style={[styles.toggleBtn, adjustType === 'add' && styles.toggleBtnAdd]}
                  onPress={() => setAdjustType('add')}
                >
                  <Ionicons name="add" size={16} color={adjustType === 'add' ? '#fff' : '#64748B'} />
                  <Text style={[styles.toggleText, adjustType === 'add' && { color: '#fff' }]}>Add Money</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.toggleBtn, adjustType === 'subtract' && styles.toggleBtnSub]}
                  onPress={() => setAdjustType('subtract')}
                >
                  <Ionicons name="remove" size={16} color={adjustType === 'subtract' ? '#fff' : '#64748B'} />
                  <Text style={[styles.toggleText, adjustType === 'subtract' && { color: '#fff' }]}>Withdraw</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.label}>Amount</Text>
              <TextInput
                testID="adjust-amount-input"
                style={styles.input}
                value={adjustAmount}
                onChangeText={setAdjustAmount}
                placeholder="0.00"
                placeholderTextColor="#94A3B8"
                keyboardType="decimal-pad"
                autoFocus
              />

              {adjustAmount && selectedAcc && (
                <View style={styles.newBalPreviewBox}>
                  <Text style={styles.newBalPreviewLabel}>New Balance</Text>
                  <Text style={styles.newBalPreviewVal}>
                    ${(
                      adjustType === 'add'
                        ? selectedAcc.balance + parseFloat(adjustAmount || 0)
                        : selectedAcc.balance - parseFloat(adjustAmount || 0)
                    ).toFixed(2)}
                  </Text>
                </View>
              )}

              <View style={styles.modalActions}>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => setAdjustModal(false)}>
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  testID="confirm-adjust-btn"
                  style={[styles.saveBtn, { backgroundColor: adjustType === 'add' ? '#10B981' : '#EF4444' }]}
                  onPress={handleAdjust}
                >
                  <Ionicons name="checkmark" size={18} color="#fff" />
                  <Text style={styles.saveText}>Confirm</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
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
  title: { fontSize: 28, fontFamily: F.bold, color: '#fff' },
  sub: { fontSize: 13, color: '#9FA8DA', marginTop: 3, fontFamily: F.medium },
  addBtn: {
    backgroundColor: '#FF6B35',
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Total Balance Card
  totalCardWrap: { paddingHorizontal: 16, marginTop: 16, marginBottom: 4 },
  totalCard: {
    backgroundColor: '#1A237E',
    borderRadius: 20,
    padding: 22,
    overflow: 'hidden',
  },
  totalLabel: { fontSize: 13, color: '#9FA8DA', fontFamily: F.medium },
  totalVal: { fontSize: 38, fontFamily: F.extraBold, marginTop: 4, marginBottom: 14 },
  accountCountRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  typeCount: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#ffffff18',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  typeCountText: { color: '#fff', fontSize: 12, fontFamily: F.medium },
  deco1: {
    position: 'absolute',
    right: -20,
    top: -20,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#ffffff08',
  },
  deco2: {
    position: 'absolute',
    right: 40,
    bottom: -30,
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#ffffff06',
  },

  // List
  list: { padding: 16, paddingBottom: 24 },

  // Account Card
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  cardInfo: { flex: 1 },
  accName: { fontSize: 16, fontFamily: F.bold, color: '#0F172A' },
  typePill: {
    marginTop: 4,
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 10,
  },
  typePillText: { fontSize: 11, fontFamily: F.bold },
  cardActions: { flexDirection: 'row', gap: 8 },
  actionPill: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Balance Box
  balanceBox: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    marginBottom: 12,
  },
  balanceLabel: { fontSize: 11, color: '#94A3B8', fontFamily: F.semiBold, textTransform: 'uppercase', letterSpacing: 0.5 },
  balanceVal: { fontSize: 30, fontFamily: F.extraBold, marginTop: 4 },

  // Recent Tx
  recentTx: { borderTopWidth: 1, borderTopColor: '#F1F5F9', paddingTop: 12 },
  recentTitle: { fontSize: 10, color: '#94A3B8', marginBottom: 8, textTransform: 'uppercase', fontFamily: F.bold, letterSpacing: 0.5 },
  txRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 5, gap: 10 },
  txDot: { width: 24, height: 24, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  txName: { flex: 1, fontSize: 13, color: '#475569', fontFamily: F.medium },
  txAmt: { fontSize: 13, fontFamily: F.bold },

  // Empty
  empty: { alignItems: 'center', marginTop: 80 },
  emptyText: { fontSize: 17, fontFamily: F.bold, color: '#94A3B8', marginTop: 12, marginBottom: 16 },
  emptyBtn: {
    backgroundColor: '#1A237E',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  emptyBtnText: { color: '#fff', fontFamily: F.bold },

  // Modal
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
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  modalTitle: { fontSize: 20, fontFamily: F.extraBold, color: '#0F172A' },
  adjustAccName: { fontSize: 13, color: '#94A3B8', marginTop: 2, fontFamily: F.regular },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  label: { fontSize: 13, fontFamily: F.semiBold, color: '#64748B', marginBottom: 6, marginTop: 16 },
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
  typeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  typeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  typeChipText: { fontSize: 13, color: '#64748B', fontFamily: F.semiBold },
  typeToggle: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 14,
    padding: 4,
    marginTop: 16,
  },
  toggleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 11,
    borderRadius: 11,
    gap: 6,
  },
  toggleBtnAdd: { backgroundColor: '#10B981' },
  toggleBtnSub: { backgroundColor: '#EF4444' },
  toggleText: { fontFamily: F.bold, color: '#64748B', fontSize: 14 },
  newBalPreviewBox: {
    backgroundColor: '#F0F2FF',
    borderRadius: 12,
    padding: 14,
    marginTop: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  newBalPreviewLabel: { fontSize: 13, fontFamily: F.semiBold, color: '#64748B' },
  newBalPreviewVal: { fontSize: 20, fontFamily: F.extraBold, color: '#1A237E' },
  modalActions: { flexDirection: 'row', gap: 12, marginTop: 20, marginBottom: 4 },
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
