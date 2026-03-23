import React, { useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Dimensions,
} from 'react-native';
import { useApp } from '../context/AppContext';
import { Ionicons } from '@expo/vector-icons';
import { F } from '../theme/fonts';

const { width } = Dimensions.get('window');

const CARD_SHADOW = {
  elevation: 4,
  shadowColor: '#1A237E',
  shadowOpacity: 0.08,
  shadowOffset: { width: 0, height: 4 },
  shadowRadius: 12,
};

const StatCard = ({ title, value, icon, color, prefix = '$' }) => (
  <View style={[styles.statCard, CARD_SHADOW]}>
    <View style={[styles.statIconCircle, { backgroundColor: color + '18' }]}>
      <Ionicons name={icon} size={22} color={color} />
    </View>
    <Text style={[styles.statValue, { color }]}>
      {prefix}{typeof value === 'number' ? value.toFixed(2) : value}
    </Text>
    <Text style={styles.statTitle}>{title}</Text>
  </View>
);

export default function DashboardScreen({ navigation }) {
  const { transactions, stats } = useApp();
  const recent = useMemo(() => transactions.slice(0, 5), [transactions]);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* ── Header ── */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerGreeting}>👋 Good Day</Text>
          <Text style={styles.headerTitle}>Dashboard</Text>
        </View>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarText}>B&S</Text>
        </View>
      </View>

      {/* ── Overview Card ── */}
      <View style={styles.overviewWrap}>
        <View style={[styles.overviewCard, CARD_SHADOW]}>
          <Text style={styles.overviewLabel}>Total Balance</Text>
          <Text style={styles.overviewAmount}>
            ${(stats.totalAccountBalance || 0).toFixed(2)}
          </Text>
          <View style={styles.overviewPills}>
            <View style={styles.pillGreen}>
              <Text style={styles.pillTextGreen}>↑ Sales ${(stats.totalSales || 0).toFixed(0)}</Text>
            </View>
            <View style={styles.pillRed}>
              <Text style={styles.pillTextRed}>↓ Purchases ${(stats.totalPurchases || 0).toFixed(0)}</Text>
            </View>
          </View>
        </View>
      </View>

      {/* ── Stats Grid ── */}
      <View style={styles.gridWrap}>
        <View style={styles.statsGrid}>
          <StatCard
            title="Total Sales"
            value={stats.totalSales}
            icon="trending-up"
            color="#10B981"
          />
          <StatCard
            title="Purchases"
            value={stats.totalPurchases}
            icon="cart"
            color="#3B82F6"
          />
          <StatCard
            title="Net Profit"
            value={stats.profit}
            icon="cash"
            color={stats.profit >= 0 ? '#FF6B35' : '#EF4444'}
          />
          <StatCard
            title="Transactions"
            value={stats.sellCount + stats.buyCount}
            icon="swap-horizontal"
            color="#8B5CF6"
            prefix=""
          />
        </View>
      </View>

      {/* ── Quick Actions ── */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: '#10B981' }]}
            onPress={() => navigation.navigate('Transactions', { openModal: 'sell' })}
            activeOpacity={0.85}
          >
            <Ionicons name="trending-up" size={20} color="#fff" />
            <Text style={styles.actionText}>New Sale</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: '#3B82F6' }]}
            onPress={() => navigation.navigate('Transactions', { openModal: 'buy' })}
            activeOpacity={0.85}
          >
            <Ionicons name="cart" size={20} color="#fff" />
            <Text style={styles.actionText}>New Purchase</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ── Recent Transactions ── */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Transactions</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Transactions')}>
            <Text style={styles.seeAll}>See All →</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.recentCard, CARD_SHADOW]}>
          {recent.length === 0 ? (
            <View style={styles.empty}>
              <Ionicons name="receipt-outline" size={48} color="#CBD5E1" />
              <Text style={styles.emptyText}>No transactions yet</Text>
              <TouchableOpacity
                style={styles.addBtn}
                onPress={() => navigation.navigate('Transactions', { openModal: 'sell' })}
              >
                <Text style={styles.addBtnText}>Add Transaction</Text>
              </TouchableOpacity>
            </View>
          ) : (
            recent.map((tx, index) => (
              <View
                key={tx.id}
                style={[
                  styles.txItem,
                  index === recent.length - 1 && { borderBottomWidth: 0 },
                ]}
              >
                <View
                  style={[
                    styles.txColorBar,
                    { backgroundColor: tx.type === 'sell' ? '#10B981' : '#3B82F6' },
                  ]}
                />
                <View style={[styles.txIcon, { backgroundColor: tx.type === 'sell' ? '#10B98118' : '#3B82F618' }]}>
                  <Ionicons
                    name={tx.type === 'sell' ? 'arrow-up' : 'arrow-down'}
                    size={16}
                    color={tx.type === 'sell' ? '#10B981' : '#3B82F6'}
                  />
                </View>
                <View style={styles.txInfo}>
                  <Text style={styles.txName} numberOfLines={1}>{tx.productName}</Text>
                  <Text style={styles.txDate}>{new Date(tx.date).toLocaleDateString()}</Text>
                </View>
                <View style={styles.txRight}>
                  <Text style={[styles.txAmount, { color: tx.type === 'sell' ? '#10B981' : '#EF4444' }]}>
                    {tx.type === 'sell' ? '+' : '-'}${(tx.price * tx.quantity).toFixed(2)}
                  </Text>
                  <Text style={styles.txQty}>Qty: {tx.quantity}</Text>
                </View>
              </View>
            ))
          )}
        </View>
      </View>

      <View style={{ height: 20 }} />
    </ScrollView>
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
  headerLeft: {},
  headerGreeting: { fontSize: 13, color: '#9FA8DA', marginBottom: 2, fontFamily: F.medium },
  headerTitle: { fontSize: 28, fontFamily: F.bold, color: '#fff' },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FF6B35',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: { color: '#fff', fontFamily: F.extraBold, fontSize: 12 },

  // Overview
  overviewWrap: { paddingHorizontal: 16, marginTop: 20 },
  overviewCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 22,
  },
  overviewLabel: { fontSize: 13, color: '#64748B', fontFamily: F.medium },
  overviewAmount: { fontSize: 36, fontFamily: F.extraBold, color: '#0F172A', marginTop: 4, marginBottom: 14 },
  overviewPills: { flexDirection: 'row', gap: 10 },
  pillGreen: {
    backgroundColor: '#10B98115',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  pillTextGreen: { color: '#10B981', fontFamily: F.bold, fontSize: 12 },
  pillRed: {
    backgroundColor: '#EF444415',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  pillTextRed: { color: '#EF4444', fontFamily: F.bold, fontSize: 12 },

  // Stats Grid
  gridWrap: { paddingHorizontal: 16, marginTop: 16 },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 16,
    width: (width - 44) / 2,
    alignItems: 'flex-start',
  },
  statIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statValue: { fontSize: 20, fontFamily: F.extraBold, marginBottom: 4 },
  statTitle: { fontSize: 12, color: '#64748B', fontFamily: F.medium },

  // Section
  section: { paddingHorizontal: 16, marginTop: 20 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 17, fontFamily: F.bold, color: '#0F172A' },
  seeAll: { color: '#3B82F6', fontSize: 13, fontFamily: F.semiBold },

  // Quick Actions
  actionRow: { flexDirection: 'row', gap: 12 },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 16,
    gap: 8,
  },
  actionText: { color: '#fff', fontFamily: F.bold, fontSize: 15 },

  // Recent Card
  recentCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    overflow: 'hidden',
  },

  // Transaction Items
  txItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  txColorBar: {
    width: 4,
    height: 36,
    borderRadius: 2,
    marginRight: 12,
  },
  txIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  txInfo: { flex: 1 },
  txName: { fontFamily: F.bold, color: '#0F172A', fontSize: 14 },
  txDate: { color: '#94A3B8', fontSize: 11, marginTop: 2, fontFamily: F.regular },
  txRight: { alignItems: 'flex-end' },
  txAmount: { fontFamily: F.extraBold, fontSize: 14 },
  txQty: { color: '#94A3B8', fontSize: 11, marginTop: 2, fontFamily: F.regular },

  // Empty
  empty: { alignItems: 'center', paddingVertical: 32 },
  emptyText: { color: '#94A3B8', marginTop: 10, marginBottom: 16, fontSize: 14, fontFamily: F.medium },
  addBtn: {
    backgroundColor: '#1A237E',
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: 12,
  },
  addBtnText: { color: '#fff', fontFamily: F.bold, fontSize: 14 },
});
