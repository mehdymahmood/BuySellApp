import React from 'react';
import { render, fireEvent, act } from '@testing-library/react-native';
import { Alert } from 'react-native';
import AccountsScreen from '../../src/screens/AccountsScreen';
import { useApp } from '../../src/context/AppContext';

jest.mock('../../src/context/AppContext');

const mockAddAccount = jest.fn();
const mockUpdateAccount = jest.fn();
const mockDeleteAccount = jest.fn();

const sampleAccount = { id: 'acc1', name: 'Cash Wallet', type: 'cash', balance: 500 };

const baseContext = {
  accounts: [],
  transactions: [],
  addAccount: mockAddAccount,
  updateAccount: mockUpdateAccount,
  deleteAccount: mockDeleteAccount,
};

beforeEach(() => {
  jest.clearAllMocks();
  useApp.mockReturnValue(baseContext);
  jest.spyOn(Alert, 'alert');
});

const renderScreen = () => render(<AccountsScreen />);
const openAddModal = (utils) => fireEvent.press(utils.getByTestId('add-account-btn'));

// ─── Add Account ──────────────────────────────────────────────────────────────
describe('Add Account Form', () => {
  it('opens modal when + button is pressed', () => {
    const utils = renderScreen();
    openAddModal(utils);
    expect(utils.getByText('New Account')).toBeTruthy();
    expect(utils.getByTestId('account-name-input')).toBeTruthy();
  });

  it('shows error when name is empty', () => {
    const utils = renderScreen();
    openAddModal(utils);
    fireEvent.press(utils.getByTestId('save-account-btn'));
    expect(Alert.alert).toHaveBeenCalledWith('Error', 'Account name is required');
    expect(mockAddAccount).not.toHaveBeenCalled();
  });

  it('calls addAccount with name and default cash type', async () => {
    const utils = renderScreen();
    openAddModal(utils);
    fireEvent.changeText(utils.getByTestId('account-name-input'), 'My Cash');
    await act(async () => { fireEvent.press(utils.getByTestId('save-account-btn')); });
    expect(mockAddAccount).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'My Cash', type: 'cash', balance: 0 })
    );
  });

  it('passes opening balance correctly', async () => {
    const utils = renderScreen();
    openAddModal(utils);
    fireEvent.changeText(utils.getByTestId('account-name-input'), 'Bank Al Rajhi');
    fireEvent.changeText(utils.getByTestId('account-balance-input'), '2500.50');
    await act(async () => { fireEvent.press(utils.getByTestId('save-account-btn')); });
    expect(mockAddAccount).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Bank Al Rajhi', balance: 2500.50 })
    );
  });

  it('passes selected account type', async () => {
    const utils = renderScreen();
    openAddModal(utils);
    fireEvent.changeText(utils.getByTestId('account-name-input'), 'Wallet');
    fireEvent.press(utils.getByText('Mobile Money'));
    await act(async () => { fireEvent.press(utils.getByTestId('save-account-btn')); });
    expect(mockAddAccount).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'mobile' })
    );
  });

  it('defaults to 0 balance when left blank', async () => {
    const utils = renderScreen();
    openAddModal(utils);
    fireEvent.changeText(utils.getByTestId('account-name-input'), 'Savings');
    // balance left empty
    await act(async () => { fireEvent.press(utils.getByTestId('save-account-btn')); });
    expect(mockAddAccount).toHaveBeenCalledWith(
      expect.objectContaining({ balance: 0 })
    );
  });

  it('resets form after successful save', async () => {
    const utils = renderScreen();
    openAddModal(utils);
    fireEvent.changeText(utils.getByTestId('account-name-input'), 'Temp');
    await act(async () => { fireEvent.press(utils.getByTestId('save-account-btn')); });
    openAddModal(utils);
    expect(utils.getByTestId('account-name-input').props.value).toBe('');
  });
});

// ─── Adjust Balance ───────────────────────────────────────────────────────────
describe('Adjust Balance Form', () => {
  beforeEach(() => {
    useApp.mockReturnValue({ ...baseContext, accounts: [sampleAccount] });
  });

  const openAdjust = (utils) =>
    fireEvent.press(utils.getByTestId('adjust-btn-acc1'));

  it('opens adjust modal for an account', () => {
    const utils = renderScreen();
    openAdjust(utils);
    expect(utils.getByText('Adjust Balance')).toBeTruthy();
    expect(utils.getByTestId('adjust-amount-input')).toBeTruthy();
  });

  it('shows error when amount is empty', () => {
    const utils = renderScreen();
    openAdjust(utils);
    fireEvent.press(utils.getByTestId('confirm-adjust-btn'));
    expect(Alert.alert).toHaveBeenCalledWith('Error', 'Enter a valid amount');
    expect(mockUpdateAccount).not.toHaveBeenCalled();
  });

  it('adds amount to balance in "add" mode', async () => {
    const utils = renderScreen();
    openAdjust(utils);
    fireEvent.changeText(utils.getByTestId('adjust-amount-input'), '200');
    await act(async () => { fireEvent.press(utils.getByTestId('confirm-adjust-btn')); });
    expect(mockUpdateAccount).toHaveBeenCalledWith('acc1', { balance: 700 }); // 500 + 200
  });

  it('subtracts amount from balance in "subtract" mode', async () => {
    const utils = renderScreen();
    openAdjust(utils);
    fireEvent.press(utils.getByText('Withdraw'));
    fireEvent.changeText(utils.getByTestId('adjust-amount-input'), '100');
    await act(async () => { fireEvent.press(utils.getByTestId('confirm-adjust-btn')); });
    expect(mockUpdateAccount).toHaveBeenCalledWith('acc1', { balance: 400 }); // 500 - 100
  });

  it('shows new balance preview while typing', () => {
    const utils = renderScreen();
    openAdjust(utils);
    fireEvent.changeText(utils.getByTestId('adjust-amount-input'), '50');
    expect(utils.getByText('$550.00')).toBeTruthy(); // 500 + 50
  });

  it('shows subtracted preview in subtract mode', () => {
    const utils = renderScreen();
    openAdjust(utils);
    fireEvent.press(utils.getByText('Withdraw'));
    fireEvent.changeText(utils.getByTestId('adjust-amount-input'), '150');
    expect(utils.getByText('$350.00')).toBeTruthy(); // 500 - 150
  });

  it('shows delete confirmation alert', () => {
    const utils = renderScreen();
    fireEvent.press(utils.getByText('trash-outline'));
    expect(Alert.alert).toHaveBeenCalledWith(
      'Delete Account', 'Delete "Cash Wallet"?', expect.any(Array)
    );
  });

  it('calls deleteAccount when deletion is confirmed', () => {
    Alert.alert.mockImplementation((title, msg, buttons) => {
      buttons.find(b => b.style === 'destructive').onPress();
    });
    const utils = renderScreen();
    fireEvent.press(utils.getByText('trash-outline'));
    expect(mockDeleteAccount).toHaveBeenCalledWith('acc1');
  });
});
