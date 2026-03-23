import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AppContext = createContext();

export const useApp = () => useContext(AppContext);

const generateInvoiceNumber = (count) => `INV-${String(count + 1).padStart(4, '0')}`;

const generateId = () => Math.random().toString(36).substr(2, 9) + Date.now().toString(36);

const DEFAULT_PRODUCTS = [
  { id: 'default_01', name: 'Samsung Galaxy S24', category: 'Electronics', unit: 'pcs', description: '6.2" AMOLED, 256GB, Android 14', createdAt: new Date().toISOString() },
  { id: 'default_02', name: 'iPhone 15 Pro', category: 'Electronics', unit: 'pcs', description: '6.1" Super Retina XDR, 128GB', createdAt: new Date().toISOString() },
  { id: 'default_03', name: 'Dell XPS 15 Laptop', category: 'Electronics', unit: 'pcs', description: '15.6" 4K OLED, Intel i7, 16GB RAM', createdAt: new Date().toISOString() },
  { id: 'default_04', name: 'Sony WH-1000XM5 Headphones', category: 'Electronics', unit: 'pcs', description: 'Noise Cancelling Wireless Headphones', createdAt: new Date().toISOString() },
  { id: 'default_05', name: 'Apple iPad Pro 12.9"', category: 'Electronics', unit: 'pcs', description: 'M2 chip, 256GB, Wi-Fi + Cellular', createdAt: new Date().toISOString() },
  { id: 'default_06', name: 'LG 4K Smart TV 55"', category: 'Electronics', unit: 'pcs', description: 'OLED, webOS, Dolby Vision', createdAt: new Date().toISOString() },
  { id: 'default_07', name: 'Canon EOS R50 Camera', category: 'Electronics', unit: 'pcs', description: '24.2MP Mirrorless, 4K Video', createdAt: new Date().toISOString() },
  { id: 'default_08', name: 'PlayStation 5', category: 'Electronics', unit: 'pcs', description: 'Gaming Console, 825GB SSD', createdAt: new Date().toISOString() },
  { id: 'default_09', name: 'Apple Watch Series 9', category: 'Electronics', unit: 'pcs', description: '45mm GPS + Cellular, Always-On Display', createdAt: new Date().toISOString() },
  { id: 'default_10', name: 'TP-Link WiFi 6 Router', category: 'Electronics', unit: 'pcs', description: 'AX3000, Dual Band, 4 Antennas', createdAt: new Date().toISOString() },
  { id: 'default_11', name: 'Samsung 65W USB-C Charger', category: 'Electronics', unit: 'pcs', description: 'Fast Charging, Universal', createdAt: new Date().toISOString() },
  { id: 'default_12', name: 'SanDisk 1TB Portable SSD', category: 'Electronics', unit: 'pcs', description: 'USB 3.2, 1050MB/s Read Speed', createdAt: new Date().toISOString() },
];

const DEFAULT_ACCOUNTS = [
  { id: 'acc_01', name: 'Cash', type: 'cash', balance: 0, createdAt: new Date().toISOString() },
  { id: 'acc_02', name: 'Bank Account', type: 'bank', balance: 0, createdAt: new Date().toISOString() },
];

export const AppProvider = ({ children }) => {
  const [transactions, setTransactions] = useState([]);
  const [products, setProducts] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [txData, prodData, accData, invData] = await Promise.all([
        AsyncStorage.getItem('transactions'),
        AsyncStorage.getItem('products'),
        AsyncStorage.getItem('accounts'),
        AsyncStorage.getItem('invoices'),
      ]);
      if (txData) setTransactions(JSON.parse(txData));
      if (prodData) {
        setProducts(JSON.parse(prodData));
      } else {
        await AsyncStorage.setItem('products', JSON.stringify(DEFAULT_PRODUCTS));
        setProducts(DEFAULT_PRODUCTS);
      }
      if (accData) {
        setAccounts(JSON.parse(accData));
      } else {
        await AsyncStorage.setItem('accounts', JSON.stringify(DEFAULT_ACCOUNTS));
        setAccounts(DEFAULT_ACCOUNTS);
      }
      if (invData) setInvoices(JSON.parse(invData));
    } catch (e) {
      console.error('Load error:', e);
    } finally {
      setLoading(false);
    }
  };

  const saveTransactions = useCallback(async (data) => {
    await AsyncStorage.setItem('transactions', JSON.stringify(data));
    setTransactions(data);
  }, []);

  const saveProducts = useCallback(async (data) => {
    await AsyncStorage.setItem('products', JSON.stringify(data));
    setProducts(data);
  }, []);

  const saveAccounts = useCallback(async (data) => {
    await AsyncStorage.setItem('accounts', JSON.stringify(data));
    setAccounts(data);
  }, []);

  const addProduct = useCallback(async (product) => {
    const newProduct = { id: generateId(), ...product, createdAt: new Date().toISOString() };
    setProducts(prev => {
      const updated = [newProduct, ...prev];
      AsyncStorage.setItem('products', JSON.stringify(updated));
      return updated;
    });
    return newProduct;
  }, []);

  const updateProduct = useCallback(async (id, updates) => {
    setProducts(prev => {
      const updated = prev.map(p => p.id === id ? { ...p, ...updates } : p);
      AsyncStorage.setItem('products', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const deleteProduct = useCallback(async (id) => {
    setProducts(prev => {
      const updated = prev.filter(p => p.id !== id);
      AsyncStorage.setItem('products', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const addTransaction = useCallback(async (transaction) => {
    const newTx = { id: generateId(), ...transaction, date: new Date().toISOString() };
    setTransactions(prev => {
      const updated = [newTx, ...prev];
      AsyncStorage.setItem('transactions', JSON.stringify(updated));
      return updated;
    });
    if (transaction.accountId) {
      const amount = transaction.price * transaction.quantity;
      setAccounts(prev => {
        const updated = prev.map(a => a.id === transaction.accountId
          ? { ...a, balance: transaction.type === 'sell' ? a.balance + amount : a.balance - amount }
          : a);
        AsyncStorage.setItem('accounts', JSON.stringify(updated));
        return updated;
      });
    }
    return newTx;
  }, []);

  const deleteTransaction = useCallback(async (id) => {
    setTransactions(prev => {
      const tx = prev.find(t => t.id === id);
      const updated = prev.filter(t => t.id !== id);
      AsyncStorage.setItem('transactions', JSON.stringify(updated));
      if (tx && tx.accountId) {
        const amount = tx.price * tx.quantity;
        setAccounts(prev2 => {
          const updatedAcc = prev2.map(a => a.id === tx.accountId
            ? { ...a, balance: tx.type === 'sell' ? a.balance - amount : a.balance + amount }
            : a);
          AsyncStorage.setItem('accounts', JSON.stringify(updatedAcc));
          return updatedAcc;
        });
      }
      return updated;
    });
  }, []);

  const addAccount = useCallback(async (account) => {
    const newAcc = { id: generateId(), ...account, createdAt: new Date().toISOString() };
    setAccounts(prev => {
      const updated = [...prev, newAcc];
      AsyncStorage.setItem('accounts', JSON.stringify(updated));
      return updated;
    });
    return newAcc;
  }, []);

  const updateAccount = useCallback(async (id, updates) => {
    setAccounts(prev => {
      const updated = prev.map(a => a.id === id ? { ...a, ...updates } : a);
      AsyncStorage.setItem('accounts', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const deleteAccount = useCallback(async (id) => {
    setAccounts(prev => {
      const updated = prev.filter(a => a.id !== id);
      AsyncStorage.setItem('accounts', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const addInvoice = useCallback(async (invoice) => {
    setInvoices(prev => {
      const newInv = { id: generateId(), ...invoice, date: new Date().toISOString() };
      const updated = [newInv, ...prev];
      AsyncStorage.setItem('invoices', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const updateInvoice = useCallback(async (id, updates) => {
    setInvoices(prev => {
      const updated = prev.map(inv => inv.id === id ? { ...inv, ...updates } : inv);
      AsyncStorage.setItem('invoices', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const deleteInvoice = useCallback(async (id) => {
    setInvoices(prev => {
      const updated = prev.filter(inv => inv.id !== id);
      AsyncStorage.setItem('invoices', JSON.stringify(updated));
      return updated;
    });
  }, []);

  // Memoized computed values
  const stats = useMemo(() => {
    const totalSales = transactions.filter(t => t.type === 'sell').reduce((sum, t) => sum + t.price * t.quantity, 0);
    const totalPurchases = transactions.filter(t => t.type === 'buy').reduce((sum, t) => sum + t.price * t.quantity, 0);
    const profit = totalSales - totalPurchases;
    const sellCount = transactions.filter(t => t.type === 'sell').length;
    const buyCount = transactions.filter(t => t.type === 'buy').length;
    const totalAccountBalance = accounts.reduce((sum, a) => sum + a.balance, 0);
    return { totalSales, totalPurchases, profit, sellCount, buyCount, totalAccountBalance };
  }, [transactions, accounts]);

  const monthlyData = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentYear = new Date().getFullYear();
    const monthlySales = new Array(12).fill(0);
    const monthlyBuys = new Array(12).fill(0);
    transactions.forEach(t => {
      const date = new Date(t.date);
      if (date.getFullYear() === currentYear) {
        const month = date.getMonth();
        const amount = t.price * t.quantity;
        if (t.type === 'sell') monthlySales[month] += amount;
        else monthlyBuys[month] += amount;
      }
    });
    return { months, monthlySales, monthlyBuys };
  }, [transactions]);

  const stock = useMemo(() => {
    const stockMap = {};
    products.forEach(p => {
      stockMap[p.id] = { product: p, bought: 0, sold: 0, remaining: 0, avgBuyPrice: 0, totalBuyValue: 0 };
    });
    transactions.forEach(t => {
      const key = t.productId && stockMap[t.productId] ? t.productId : null;
      if (!key) {
        if (!stockMap[t.productName]) {
          stockMap[t.productName] = {
            product: { id: t.productName, name: t.productName, category: 'Other', unit: 'pcs' },
            bought: 0, sold: 0, remaining: 0, avgBuyPrice: 0, totalBuyValue: 0,
          };
        }
      }
      const entry = stockMap[key || t.productName];
      if (!entry) return;
      if (t.type === 'buy') {
        entry.bought += t.quantity;
        entry.totalBuyValue += t.price * t.quantity;
        entry.avgBuyPrice = entry.totalBuyValue / entry.bought;
      } else {
        entry.sold += t.quantity;
      }
    });
    return Object.values(stockMap).map(s => ({ ...s, remaining: s.bought - s.sold }));
  }, [products, transactions]);

  const value = useMemo(() => ({
    transactions, products, accounts, invoices, loading,
    stats, monthlyData, stock,
    addProduct, updateProduct, deleteProduct,
    addTransaction, deleteTransaction,
    addAccount, updateAccount, deleteAccount,
    addInvoice, updateInvoice, deleteInvoice,
  }), [transactions, products, accounts, invoices, loading, stats, monthlyData, stock,
      addProduct, updateProduct, deleteProduct,
      addTransaction, deleteTransaction,
      addAccount, updateAccount, deleteAccount,
      addInvoice, updateInvoice, deleteInvoice]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
