import React from 'react';
import { render, fireEvent, act } from '@testing-library/react-native';
import { Alert } from 'react-native';
import TransactionsScreen from '../../src/screens/TransactionsScreen';
import { useApp } from '../../src/context/AppContext';

jest.mock('../../src/context/AppContext');

const mockAddTransaction = jest.fn();
const mockDeleteTransaction = jest.fn();

const sampleProducts = [
  { id: 'p1', name: 'iPhone 15', category: 'Electronics', unit: 'pcs' },
  { id: 'p2', name: 'Samsung TV', category: 'Electronics', unit: 'pcs' },
];

const sampleAccounts = [
  { id: 'acc1', name: 'Cash', type: 'cash', balance: 100 },
];

const baseContext = {
  transactions: [],
  products: sampleProducts,
  accounts: sampleAccounts,
  addTransaction: mockAddTransaction,
  deleteTransaction: mockDeleteTransaction,
};

const navMock = { navigate: jest.fn() };
const routeMock = { params: {} };

beforeEach(() => {
  jest.clearAllMocks();
  useApp.mockReturnValue(baseContext);
  jest.spyOn(Alert, 'alert');
});

const renderScreen = () =>
  render(<TransactionsScreen navigation={navMock} route={routeMock} />);

// ─── tests ────────────────────────────────────────────────────────────────────
describe('Transaction Form', () => {
  it('opens "New Sale" modal when Sell button pressed', () => {
    const utils = renderScreen();
    fireEvent.press(utils.getByTestId('open-sell-btn'));
    expect(utils.getByText('New Sale')).toBeTruthy();
  });

  it('opens "New Purchase" modal when Buy button pressed', () => {
    const utils = renderScreen();
    fireEvent.press(utils.getByTestId('open-buy-btn'));
    expect(utils.getByText('New Purchase')).toBeTruthy();
  });

  it('shows error when no product is selected', () => {
    const utils = renderScreen();
    fireEvent.press(utils.getByTestId('open-sell-btn'));
    fireEvent.press(utils.getByTestId('save-transaction-btn'));
    expect(Alert.alert).toHaveBeenCalledWith('Error', 'Product name is required');
    expect(mockAddTransaction).not.toHaveBeenCalled();
  });

  it('shows error when price is missing', async () => {
    const utils = renderScreen();
    fireEvent.press(utils.getByTestId('open-sell-btn'));
    fireEvent.press(utils.getByTestId('product-picker-btn'));
    fireEvent.press(utils.getByText('iPhone 15'));
    fireEvent.press(utils.getByTestId('save-transaction-btn'));
    expect(Alert.alert).toHaveBeenCalledWith('Error', 'Valid price is required');
  });

  it('shows error when quantity is invalid', () => {
    const utils = renderScreen();
    fireEvent.press(utils.getByTestId('open-sell-btn'));
    fireEvent.press(utils.getByTestId('product-picker-btn'));
    fireEvent.press(utils.getByText('iPhone 15'));
    fireEvent.changeText(utils.getByTestId('price-input'), '999');
    fireEvent.changeText(utils.getByTestId('qty-input'), 'abc');
    fireEvent.press(utils.getByTestId('save-transaction-btn'));
    expect(Alert.alert).toHaveBeenCalledWith('Error', 'Valid quantity is required');
  });

  it('submits a valid sell transaction', async () => {
    const utils = renderScreen();
    fireEvent.press(utils.getByTestId('open-sell-btn'));
    fireEvent.press(utils.getByTestId('product-picker-btn'));
    fireEvent.press(utils.getByText('iPhone 15'));
    fireEvent.changeText(utils.getByTestId('price-input'), '999.99');
    fireEvent.changeText(utils.getByTestId('qty-input'), '2');
    await act(async () => {
      fireEvent.press(utils.getByTestId('save-transaction-btn'));
    });
    expect(mockAddTransaction).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'sell',
        productName: 'iPhone 15',
        productId: 'p1',
        price: 999.99,
        quantity: 2,
      })
    );
  });

  it('submits a valid buy transaction', async () => {
    const utils = renderScreen();
    fireEvent.press(utils.getByTestId('open-buy-btn'));
    fireEvent.press(utils.getByTestId('product-picker-btn'));
    fireEvent.press(utils.getByText('Samsung TV'));
    fireEvent.changeText(utils.getByTestId('price-input'), '450');
    fireEvent.changeText(utils.getByTestId('qty-input'), '1');
    await act(async () => {
      fireEvent.press(utils.getByTestId('save-transaction-btn'));
    });
    expect(mockAddTransaction).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'buy', productName: 'Samsung TV', price: 450, quantity: 1 })
    );
  });

  it('shows total preview when price and quantity are filled', () => {
    const utils = renderScreen();
    fireEvent.press(utils.getByTestId('open-sell-btn'));
    fireEvent.changeText(utils.getByTestId('price-input'), '100');
    fireEvent.changeText(utils.getByTestId('qty-input'), '3');
    expect(utils.getByText('$300.00')).toBeTruthy();
  });

  it('switches transaction type via toggle', async () => {
    const utils = renderScreen();
    fireEvent.press(utils.getByTestId('open-sell-btn')); // opens as sell
    fireEvent.press(utils.getByTestId('type-toggle-buy')); // toggle to buy
    fireEvent.press(utils.getByTestId('product-picker-btn'));
    fireEvent.press(utils.getByText('iPhone 15'));
    fireEvent.changeText(utils.getByTestId('price-input'), '800');
    await act(async () => {
      fireEvent.press(utils.getByTestId('save-transaction-btn'));
    });
    expect(mockAddTransaction).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'buy' })
    );
  });

  it('can enter a custom product name not in the list', async () => {
    const utils = renderScreen();
    fireEvent.press(utils.getByTestId('open-sell-btn'));
    fireEvent.press(utils.getByTestId('product-picker-btn'));
    fireEvent.changeText(utils.getByPlaceholderText('Search products...'), 'Custom Widget');
    fireEvent.press(utils.getByText('Use "Custom Widget"'));
    fireEvent.changeText(utils.getByTestId('price-input'), '25');
    await act(async () => {
      fireEvent.press(utils.getByTestId('save-transaction-btn'));
    });
    expect(mockAddTransaction).toHaveBeenCalledWith(
      expect.objectContaining({ productName: 'Custom Widget', productId: '' })
    );
  });

  it('renders existing transactions in the list', () => {
    useApp.mockReturnValue({
      ...baseContext,
      transactions: [
        { id: 't1', type: 'sell', productName: 'Galaxy S24', price: 800, quantity: 1, date: new Date().toISOString() },
      ],
    });
    const { getByText } = renderScreen();
    expect(getByText('Galaxy S24')).toBeTruthy();
    expect(getByText('+$800.00')).toBeTruthy();
  });

  it('shows delete confirmation for a transaction', () => {
    useApp.mockReturnValue({
      ...baseContext,
      transactions: [
        { id: 't1', type: 'sell', productName: 'Galaxy S24', price: 800, quantity: 1, date: new Date().toISOString() },
      ],
    });
    const { getByText } = renderScreen();
    fireEvent.press(getByText('trash-outline'));
    expect(Alert.alert).toHaveBeenCalledWith('Delete', 'Remove this transaction?', expect.any(Array));
  });
});
