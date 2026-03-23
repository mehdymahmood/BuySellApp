import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { F } from '../theme/fonts';

const { width } = Dimensions.get('window');

const BAR_MAX_HEIGHT = 120;

const BarChart = ({ data, labels, color, maxVal }) => {
  const max = maxVal || Math.max(...data, 1);
  return (
    <View style={bc.container}>
      <View style={bc.chart}>
        {data.map((val, i) => (
          <View key={i} style={bc.barCol}>
            <Text style={bc.valLabel}>{val > 0 ? `$${val >= 1000 ? (val / 1000).toFixed(1) + 'k' : val.toFixed(0)}` : ''}</Text>
            <View style={[bc.bar, { height: Math.max((val / max) * BAR_MAX_HEIGHT, 2), backgroundColor: color }]} />
            <Text style={bc.label}>{labels[i]}</Text>
          </View>
        ))}
      </View>
    </View>
  );
};

const bc = StyleSheet.create({
  container: { marginTop: 8 },
  chart: { flexDirection: 'row', alignItems: 'flex-end', height: BAR_MAX_HEIGHT + 40, paddingBottom: 20 },
  barCol: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
  bar: { width: '60%', borderRadius: 4, minHeight: 2 },
  label: { fontSize: 9, color: '#999', marginTop: 4 },
  valLabel: { fontSize: 8, color: '#666', marginBottom: 2 },
});

export default function ReportScreen() {
  const { transactions, stats, monthlyData } = useApp();
  const { months, monthlySales, monthlyBuys } = monthlyData;
  const [period, setPeriod] = useState('month');

  // Filter by period
  const now = new Date();
  const filterDate = (date) => {
    const d = new Date(date);
    if (period === 'today') return d.toDateString() === now.toDateString();
    if (period === 'week') return (now - d) / 86400000 <= 7;
    if (period === 'month') return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    if (period === 'year') return d.getFullYear() === now.getFullYear();
    return true;
  };

  const periodTx = transactions.filter(t => filterDate(t.date));
  const periodSales = periodTx.filter(t => t.type === 'sell');
  const periodBuys = periodTx.filter(t => t.type === 'buy');
  const totalSales = periodSales.reduce((s, t) => s + t.price * t.quantity, 0);
  const totalBuys = periodBuys.reduce((s, t) => s + t.price * t.quantity, 0);
  const profit = totalSales - totalBuys;

  // Top products
  const productTotals = {};
  periodTx.forEach(t => {
    if (!productTotals[t.productName]) productTotals[t.productName] = { sell: 0, buy: 0, count: 0 };
    productTotals[t.productName][t.type] += t.price * t.quantity;
    productTotals[t.productName].count += 1;
  });
  const topProducts = Object.entries(productTotals)
    .map(([name, v]) => ({ name, ...v }))
    .sort((a, b) => (b.sell + b.buy) - (a.sell + a.buy))
    .slice(0, 5);

  // Last 6 months for chart
  const last6 = [];
  const last6Labels = [];
  const last6Sales = [];
  const last6Buys = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    last6Labels.push(months[d.getMonth()]);
    last6Sales.push(monthlySales[d.getMonth()]);
    last6Buys.push(monthlyBuys[d.getMonth()]);
  }

  const PERIODS = [
    { key: 'today', label: 'Today' },
    { key: 'week', label: 'Week' },
    { key: 'month', label: 'Month' },
    { key: 'year', label: 'Year' },
    { key: 'all', label: 'All' },
  ];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Reports</Text>
        <Text style={styles.sub}>Financial Overview</Text>
      </View>

      {/* Period Filter */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.periodScroll}>
        <View style={styles.periodRow}>
          {PERIODS.map(p => (
            <TouchableOpacity
              key={p.key}
              style={[styles.periodChip, period === p.key && styles.periodChipActive]}
              onPress={() => setPeriod(p.key)}
            >
              <Text style={[styles.periodText, period === p.key && styles.periodTextActive]}>{p.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Summary Cards */}
      <View style={styles.summaryRow}>
        <View style={[styles.summaryCard, { borderColor: '#4CAF50' }]}>
          <Ionicons name="trending-up" size={20} color="#4CAF50" />
          <Text style={styles.summaryLabel}>Sales</Text>
          <Text style={[styles.summaryVal, { color: '#4CAF50' }]}>${totalSales.toFixed(2)}</Text>
          <Text style={styles.summaryCount}>{periodSales.length} txns</Text>
        </View>
        <View style={[styles.summaryCard, { borderColor: '#2196F3' }]}>
          <Ionicons name="cart" size={20} color="#2196F3" />
          <Text style={styles.summaryLabel}>Purchases</Text>
          <Text style={[styles.summaryVal, { color: '#2196F3' }]}>${totalBuys.toFixed(2)}</Text>
          <Text style={styles.summaryCount}>{periodBuys.length} txns</Text>
        </View>
      </View>

      <View style={styles.profitCard}>
        <View>
          <Text style={styles.profitLabel}>Net Profit / Loss</Text>
          <Text style={[styles.profitVal, { color: profit >= 0 ? '#4CAF50' : '#F44336' }]}>
            {profit >= 0 ? '+' : ''}${profit.toFixed(2)}
          </Text>
        </View>
        <View style={[styles.profitIcon, { backgroundColor: profit >= 0 ? '#4CAF5022' : '#F4433622' }]}>
          <Ionicons name={profit >= 0 ? 'arrow-up-circle' : 'arrow-down-circle'} size={32} color={profit >= 0 ? '#4CAF50' : '#F44336'} />
        </View>
      </View>

      {/* Monthly Sales Chart */}
      <View style={styles.chartCard}>
        <Text style={styles.chartTitle}>Monthly Sales (Last 6 Months)</Text>
        <BarChart data={last6Sales} labels={last6Labels} color="#4CAF50" />
      </View>

      <View style={styles.chartCard}>
        <Text style={styles.chartTitle}>Monthly Purchases (Last 6 Months)</Text>
        <BarChart data={last6Buys} labels={last6Labels} color="#2196F3" />
      </View>

      {/* Top Products */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Top Products</Text>
        {topProducts.length === 0 ? (
          <Text style={styles.noData}>No data for this period</Text>
        ) : (
          topProducts.map((p, i) => (
            <View key={p.name} style={styles.topItem}>
              <View style={styles.rank}>
                <Text style={styles.rankText}>#{i + 1}</Text>
              </View>
              <View style={styles.topInfo}>
                <Text style={styles.topName}>{p.name}</Text>
                <Text style={styles.topMeta}>{p.count} transaction{p.count !== 1 ? 's' : ''}</Text>
              </View>
              <View style={styles.topAmounts}>
                <Text style={{ color: '#4CAF50', fontSize: 12 }}>+${p.sell.toFixed(2)}</Text>
                <Text style={{ color: '#F44336', fontSize: 12 }}>-${p.buy.toFixed(2)}</Text>
              </View>
            </View>
          ))
        )}
      </View>

      {/* Transaction Breakdown */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Breakdown</Text>
        <View style={styles.breakdown}>
          <View style={styles.breakdownItem}>
            <Text style={styles.bLabel}>Total Transactions</Text>
            <Text style={styles.bVal}>{periodTx.length}</Text>
          </View>
          <View style={styles.breakdownItem}>
            <Text style={styles.bLabel}>Avg Sale Value</Text>
            <Text style={styles.bVal}>${periodSales.length ? (totalSales / periodSales.length).toFixed(2) : '0.00'}</Text>
          </View>
          <View style={styles.breakdownItem}>
            <Text style={styles.bLabel}>Avg Purchase Value</Text>
            <Text style={styles.bVal}>${periodBuys.length ? (totalBuys / periodBuys.length).toFixed(2) : '0.00'}</Text>
          </View>
          <View style={styles.breakdownItem}>
            <Text style={styles.bLabel}>Profit Margin</Text>
            <Text style={[styles.bVal, { color: profit >= 0 ? '#4CAF50' : '#F44336' }]}>
              {totalSales > 0 ? ((profit / totalSales) * 100).toFixed(1) : '0.0'}%
            </Text>
          </View>
        </View>
      </View>

      <View style={{ height: 20 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F6FA' },
  header: {
    backgroundColor: '#1A237E', paddingTop: 50, paddingBottom: 20,
    paddingHorizontal: 20,
  },
  title: { fontSize: 28, fontFamily: F.bold, color: '#fff' },
  sub: { fontSize: 14, color: '#9FA8DA', marginTop: 4, fontFamily: F.medium },
  periodScroll: { marginTop: 8 },
  periodRow: { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  periodChip: { paddingHorizontal: 18, paddingVertical: 8, borderRadius: 20, backgroundColor: '#fff', elevation: 1 },
  periodChipActive: { backgroundColor: '#1A237E' },
  periodText: { color: '#666', fontFamily: F.semiBold },
  periodTextActive: { color: '#fff' },
  summaryRow: { flexDirection: 'row', gap: 12, paddingHorizontal: 16, marginBottom: 12 },
  summaryCard: {
    flex: 1, backgroundColor: '#fff', borderRadius: 14, padding: 14,
    borderTopWidth: 3, elevation: 2, alignItems: 'center',
  },
  summaryLabel: { fontSize: 12, color: '#777', marginTop: 6 },
  summaryVal: { fontSize: 18, fontFamily: F.bold, marginTop: 4 },
  summaryCount: { fontSize: 11, color: '#aaa', marginTop: 2 },
  profitCard: {
    backgroundColor: '#fff', marginHorizontal: 16, borderRadius: 14, padding: 18,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    elevation: 2, marginBottom: 12,
  },
  profitLabel: { fontSize: 13, color: '#666' },
  profitVal: { fontSize: 28, fontFamily: F.bold, marginTop: 4 },
  profitIcon: { width: 56, height: 56, borderRadius: 28, justifyContent: 'center', alignItems: 'center' },
  chartCard: {
    backgroundColor: '#fff', marginHorizontal: 16, borderRadius: 14, padding: 16,
    elevation: 2, marginBottom: 12,
  },
  chartTitle: { fontSize: 15, fontFamily: F.bold, color: '#333', marginBottom: 4 },
  section: {
    backgroundColor: '#fff', marginHorizontal: 16, borderRadius: 14, padding: 16,
    elevation: 2, marginBottom: 12,
  },
  sectionTitle: { fontSize: 16, fontFamily: F.bold, color: '#1A237E', marginBottom: 12 },
  noData: { color: '#aaa', textAlign: 'center', paddingVertical: 20 },
  topItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  rank: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#1A237E22', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  rankText: { fontSize: 12, fontFamily: F.bold, color: '#1A237E' },
  topInfo: { flex: 1 },
  topName: { fontFamily: F.semiBold, color: '#333', fontSize: 14 },
  topMeta: { fontSize: 11, color: '#aaa' },
  topAmounts: { alignItems: 'flex-end' },
  breakdown: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  breakdownItem: { width: (width - 64) / 2, backgroundColor: '#F5F6FA', borderRadius: 10, padding: 12 },
  bLabel: { fontSize: 11, color: '#888' },
  bVal: { fontSize: 16, fontFamily: F.bold, color: '#333', marginTop: 4 },
});
