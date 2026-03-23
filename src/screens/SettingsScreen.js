import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useApp } from '../context/AppContext';
import { F } from '../theme/fonts';

const MenuItem = ({ icon, label, onPress, color = '#333', rightText }) => (
  <TouchableOpacity style={styles.menuItem} onPress={onPress}>
    <View style={[styles.menuIcon, { backgroundColor: color + '22' }]}>
      <Ionicons name={icon} size={20} color={color} />
    </View>
    <Text style={styles.menuLabel}>{label}</Text>
    <View style={styles.menuRight}>
      {rightText ? <Text style={styles.rightText}>{rightText}</Text> : null}
      <Ionicons name="chevron-forward" size={18} color="#ccc" />
    </View>
  </TouchableOpacity>
);

export default function SettingsScreen() {
  const { transactions, products } = useApp();

  const handleClearData = () => {
    Alert.alert(
      'Clear All Data',
      'This will permanently delete all transactions and products. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.multiRemove(['transactions', 'products']);
            Alert.alert('Done', 'All data has been cleared. Restart the app.');
          },
        },
      ]
    );
  };

  const showStats = () => {
    Alert.alert(
      'App Statistics',
      `Products: ${products.length}\nTransactions: ${transactions.length}\nSales: ${transactions.filter(t => t.type === 'sell').length}\nPurchases: ${transactions.filter(t => t.type === 'buy').length}`
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
      </View>

      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Ionicons name="storefront" size={36} color="#fff" />
        </View>
        <Text style={styles.appName}>Buy & Sell Manager</Text>
        <Text style={styles.version}>Version 1.0.0</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Data</Text>
        <MenuItem icon="bar-chart" label="App Statistics" onPress={showStats} color="#2196F3" />
        <MenuItem
          icon="cube-outline"
          label="Products"
          rightText={`${products.length} items`}
          onPress={() => {}}
          color="#4CAF50"
        />
        <MenuItem
          icon="swap-horizontal"
          label="Transactions"
          rightText={`${transactions.length} records`}
          onPress={() => {}}
          color="#FF9800"
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Danger Zone</Text>
        <MenuItem icon="trash" label="Clear All Data" onPress={handleClearData} color="#F44336" />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About</Text>
        <MenuItem icon="information-circle" label="App Version" rightText="1.0.0" onPress={() => {}} color="#9C27B0" />
        <MenuItem icon="code-slash" label="Built with Expo" rightText="React Native" onPress={() => {}} color="#1A237E" />
      </View>

      <Text style={styles.footer}>Buy & Sell Manager © 2026</Text>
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
  profileCard: {
    backgroundColor: '#1A237E', alignItems: 'center', paddingBottom: 30, marginBottom: 16,
  },
  avatar: {
    width: 72, height: 72, borderRadius: 36, backgroundColor: '#283593',
    justifyContent: 'center', alignItems: 'center', marginBottom: 12,
  },
  appName: { fontSize: 20, fontFamily: F.bold, color: '#fff' },
  version: { fontSize: 13, color: '#9FA8DA', marginTop: 4 },
  section: { backgroundColor: '#fff', marginHorizontal: 16, borderRadius: 14, padding: 8, elevation: 2, marginBottom: 12 },
  sectionTitle: { fontSize: 12, fontFamily: F.bold, color: '#999', paddingHorizontal: 12, paddingTop: 8, paddingBottom: 4, textTransform: 'uppercase' },
  menuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 12, borderBottomWidth: 1, borderBottomColor: '#f5f5f5' },
  menuIcon: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  menuLabel: { flex: 1, fontSize: 15, color: '#333', fontFamily: F.medium },
  menuRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  rightText: { fontSize: 13, color: '#999' },
  footer: { textAlign: 'center', color: '#aaa', fontSize: 12, marginVertical: 20 },
});
