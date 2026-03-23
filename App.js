import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFonts, Poppins_400Regular, Poppins_500Medium, Poppins_600SemiBold, Poppins_700Bold, Poppins_800ExtraBold } from '@expo-google-fonts/poppins';
import { F } from './src/theme/fonts';

import { AppProvider } from './src/context/AppContext';
import DashboardScreen from './src/screens/DashboardScreen';
import TransactionsScreen from './src/screens/TransactionsScreen';
import InventoryScreen from './src/screens/InventoryScreen';
import AccountsScreen from './src/screens/AccountsScreen';
import ReportScreen from './src/screens/ReportScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import InvoiceScreen from './src/screens/InvoiceScreen';

const Tab = createBottomTabNavigator();
const MoreStack = createStackNavigator();

// ─── More menu screen ────────────────────────────────────────────────────────
function MoreMenuScreen({ navigation }) {
  const items = [
    {
      label: 'Invoices',
      icon: 'document-text',
      screen: 'Invoices',
      bgColor: '#FF6B35',
      description: 'Create & manage invoices',
    },
    {
      label: 'Reports',
      icon: 'bar-chart',
      screen: 'Reports',
      bgColor: '#1A237E',
      description: 'View sales & profit reports',
    },
    {
      label: 'Settings',
      icon: 'settings',
      screen: 'Settings',
      bgColor: '#8B5CF6',
      description: 'App preferences & data',
    },
  ];

  return (
    <View style={more.container}>
      {/* Header */}
      <View style={more.header}>
        <Text style={more.headerSub}>Buy & Sell Manager</Text>
        <Text style={more.title}>More</Text>
      </View>

      <ScrollView contentContainerStyle={more.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Menu Cards */}
        <View style={more.grid}>
          {items.map(item => (
            <TouchableOpacity
              key={item.screen}
              style={[more.tile, { backgroundColor: item.bgColor }]}
              onPress={() => navigation.navigate(item.screen)}
              activeOpacity={0.88}
            >
              {/* Decorative circle */}
              <View style={more.tileDecoCircle} />
              <View style={more.tileDecoCircle2} />

              <View style={more.tileIconWrap}>
                <Ionicons name={item.icon} size={30} color="#fff" />
              </View>
              <Text style={more.tileText}>{item.label}</Text>
              <Text style={more.tileDesc}>{item.description}</Text>
              <View style={more.tileArrow}>
                <Ionicons name="arrow-forward" size={16} color="#ffffff80" />
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* App Info */}
        <View style={more.appInfo}>
          <View style={more.appIconCircle}>
            <Text style={more.appIconText}>B&S</Text>
          </View>
          <Text style={more.appName}>Buy & Sell Manager</Text>
          <Text style={more.appVersion}>Version 1.0.0</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const more = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F2FF' },
  header: {
    backgroundColor: '#1A237E',
    paddingTop: 52,
    paddingBottom: 24,
    paddingHorizontal: 20,
  },
  headerSub: { fontSize: 13, color: '#9FA8DA', marginBottom: 2, fontFamily: F.medium },
  title: { fontSize: 28, fontFamily: F.bold, color: '#fff' },
  scrollContent: { padding: 16, paddingBottom: 32 },
  grid: { gap: 14 },
  tile: {
    borderRadius: 20,
    padding: 22,
    overflow: 'hidden',
    elevation: 6,
    shadowColor: '#1A237E',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 14,
    minHeight: 140,
    justifyContent: 'flex-end',
  },
  tileDecoCircle: {
    position: 'absolute',
    right: -20,
    top: -20,
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: '#ffffff12',
  },
  tileDecoCircle2: {
    position: 'absolute',
    right: 40,
    top: 10,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#ffffff08',
  },
  tileIconWrap: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#ffffff20',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  tileText: { fontSize: 20, fontFamily: F.extraBold, color: '#fff', marginBottom: 4 },
  tileDesc: { fontSize: 13, color: '#ffffffaa', fontFamily: F.regular },
  tileArrow: {
    position: 'absolute',
    bottom: 20,
    right: 20,
  },
  appInfo: { alignItems: 'center', marginTop: 32, paddingTop: 24, borderTopWidth: 1, borderTopColor: '#E2E8F0' },
  appIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#1A237E',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  appIconText: { color: '#fff', fontFamily: F.extraBold, fontSize: 14 },
  appName: { fontSize: 16, fontFamily: F.bold, color: '#0F172A', marginBottom: 4 },
  appVersion: { fontSize: 13, color: '#94A3B8', fontFamily: F.regular },
});

// ─── More stack navigator ────────────────────────────────────────────────────
function MoreNavigator() {
  return (
    <MoreStack.Navigator screenOptions={{ headerShown: false }}>
      <MoreStack.Screen name="MoreMenu"  component={MoreMenuScreen} />
      <MoreStack.Screen name="Invoices" component={InvoiceScreen} />
      <MoreStack.Screen name="Reports"  component={ReportScreen} />
      <MoreStack.Screen name="Settings" component={SettingsScreen} />
    </MoreStack.Navigator>
  );
}

// ─── Tab icons ───────────────────────────────────────────────────────────────
const TAB_ICONS = {
  Dashboard:    { active: 'home',            inactive: 'home-outline' },
  Transactions: { active: 'swap-horizontal', inactive: 'swap-horizontal-outline' },
  Inventory:    { active: 'layers',          inactive: 'layers-outline' },
  Accounts:     { active: 'wallet',          inactive: 'wallet-outline' },
  More:         { active: 'grid',            inactive: 'grid-outline' },
};

function MainTabs() {
  const insets = useSafeAreaInsets();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        animation: 'none',
        lazy: false,
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopWidth: 0,
          elevation: 16,
          shadowColor: '#1A237E',
          shadowOpacity: 0.12,
          shadowOffset: { width: 0, height: -4 },
          shadowRadius: 16,
          height: 62 + insets.bottom,
          paddingBottom: insets.bottom + 8,
          paddingTop: 8,
        },
        tabBarActiveTintColor: '#1A237E',
        tabBarInactiveTintColor: '#94A3B8',
        tabBarLabelStyle: { fontSize: 11, fontFamily: F.bold },
        tabBarIcon: ({ focused, color }) => {
          const icons = TAB_ICONS[route.name];
          return (
            <View style={focused ? tabStyles.activeIconWrap : null}>
              <Ionicons name={focused ? icons.active : icons.inactive} size={22} color={color} />
            </View>
          );
        },
      })}
    >
      <Tab.Screen name="Dashboard"    component={DashboardScreen} />
      <Tab.Screen name="Transactions" component={TransactionsScreen} />
      <Tab.Screen name="Inventory"    component={InventoryScreen} />
      <Tab.Screen name="Accounts"     component={AccountsScreen} />
      <Tab.Screen name="More"         component={MoreNavigator} />
    </Tab.Navigator>
  );
}

const tabStyles = StyleSheet.create({
  activeIconWrap: {
    backgroundColor: '#1A237E12',
    borderRadius: 10,
    padding: 4,
    marginBottom: 2,
  },
});

export default function App() {
  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
    Poppins_800ExtraBold,
  });

  if (!fontsLoaded) return null;

  return (
    <SafeAreaProvider>
      <AppProvider>
        <NavigationContainer>
          <StatusBar style="light" />
          <MainTabs />
        </NavigationContainer>
      </AppProvider>
    </SafeAreaProvider>
  );
}
