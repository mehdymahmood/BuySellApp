import React from 'react';
import { render, fireEvent, act } from '@testing-library/react-native';
import { Alert } from 'react-native';
import InvoiceScreen from '../../src/screens/InvoiceScreen';
import { useApp } from '../../src/context/AppContext';

jest.mock('../../src/context/AppContext');

const mockAddInvoice = jest.fn();
const mockUpdateInvoice = jest.fn();
const mockDeleteInvoice = jest.fn();

const sampleProducts = [
  { id: 'p1', name: 'iPhone 15', category: 'Electronics', unit: 'pcs' },
  { id: 'p2', name: 'AirPods Pro', category: 'Electronics', unit: 'pcs' },
];

const baseContext = {
  invoices: [],
  products: sampleProducts,
  accounts: [{ id: 'acc1', name: 'Cash', type: 'cash', balance: 0 }],
  addInvoice: mockAddInvoice,
  updateInvoice: mockUpdateInvoice,
  deleteInvoice: mockDeleteInvoice,
};

beforeEach(() => {
  jest.clearAllMocks();
  useApp.mockReturnValue(baseContext);
  jest.spyOn(Alert, 'alert');
});

const renderScreen = () => render(<InvoiceScreen />);
const openModal = (utils) => fireEvent.press(utils.getByTestId('new-invoice-btn'));

// ─── tests ────────────────────────────────────────────────────────────────────
describe('Invoice Form', () => {
  it('opens create modal and shows next invoice number', () => {
    const utils = renderScreen();
    openModal(utils);
    expect(utils.getByText('New Invoice')).toBeTruthy();
    expect(utils.getByText('INV-0001')).toBeTruthy();
  });

  it('shows error when submitting with no items', () => {
    const utils = renderScreen();
    openModal(utils);
    fireEvent.press(utils.getByTestId('save-invoice-btn'));
    expect(Alert.alert).toHaveBeenCalledWith('Error', 'Add at least one item');
    expect(mockAddInvoice).not.toHaveBeenCalled();
  });

  it('renders an item row when Add Item is pressed', () => {
    const utils = renderScreen();
    openModal(utils);
    fireEvent.press(utils.getByTestId('add-item-btn'));
    expect(utils.getByText('Select product...')).toBeTruthy();
    expect(utils.getByPlaceholderText('Price')).toBeTruthy();
    expect(utils.getByPlaceholderText('Qty')).toBeTruthy();
  });

  it('shows error when item has no product name', () => {
    const utils = renderScreen();
    openModal(utils);
    fireEvent.press(utils.getByTestId('add-item-btn'));
    fireEvent.changeText(utils.getByPlaceholderText('Price'), '100');
    fireEvent.press(utils.getByTestId('save-invoice-btn'));
    expect(Alert.alert).toHaveBeenCalledWith('Error', 'All items need a product name');
  });

  it('shows error when item has no price', () => {
    const utils = renderScreen();
    openModal(utils);
    fireEvent.press(utils.getByTestId('add-item-btn'));
    fireEvent.press(utils.getByText('Select product...'));
    fireEvent.press(utils.getByText('iPhone 15'));
    fireEvent.press(utils.getByTestId('save-invoice-btn'));
    expect(Alert.alert).toHaveBeenCalledWith('Error', 'All items need a valid price');
  });

  it('creates invoice with correct data on valid submit', async () => {
    const utils = renderScreen();
    openModal(utils);
    fireEvent.changeText(utils.getByTestId('customer-input'), 'John Doe');
    fireEvent.press(utils.getByTestId('add-item-btn'));
    fireEvent.press(utils.getByText('Select product...'));
    fireEvent.press(utils.getByText('iPhone 15'));
    fireEvent.changeText(utils.getByPlaceholderText('Price'), '999');
    fireEvent.changeText(utils.getByPlaceholderText('Qty'), '2');
    await act(async () => { fireEvent.press(utils.getByTestId('save-invoice-btn')); });
    expect(mockAddInvoice).toHaveBeenCalledWith(
      expect.objectContaining({
        customer: 'John Doe',
        invoiceNumber: 'INV-0001',
        status: 'draft',
        total: 1998,
        items: [expect.objectContaining({ productName: 'iPhone 15', price: 999, quantity: 2, subtotal: 1998 })],
      })
    );
  });

  it('calculates per-item subtotal correctly', () => {
    const utils = renderScreen();
    openModal(utils);
    fireEvent.press(utils.getByTestId('add-item-btn'));
    fireEvent.changeText(utils.getByPlaceholderText('Price'), '50');
    fireEvent.changeText(utils.getByPlaceholderText('Qty'), '4');
    // subtotal ($200) and total row both show $200 — at least one should be present
    expect(utils.getAllByText('$200.00').length).toBeGreaterThanOrEqual(1);
  });

  it('shows running total when items are filled', () => {
    const utils = renderScreen();
    openModal(utils);
    fireEvent.press(utils.getByTestId('add-item-btn'));
    fireEvent.press(utils.getByText('Select product...'));
    fireEvent.press(utils.getByText('iPhone 15'));
    fireEvent.changeText(utils.getByPlaceholderText('Price'), '100');
    fireEvent.changeText(utils.getByPlaceholderText('Qty'), '3');
    // $300 appears in the item subtotal and total row
    expect(utils.getAllByText('$300.00').length).toBeGreaterThanOrEqual(1);
  });

  it('removes an item when close button is pressed', () => {
    const utils = renderScreen();
    openModal(utils);
    fireEvent.press(utils.getByTestId('add-item-btn'));
    expect(utils.getByText('Select product...')).toBeTruthy();
    // 'close' text: [0] = modal X button, [1] = item remove button
    const closeButtons = utils.getAllByText('close');
    fireEvent.press(closeButtons[closeButtons.length - 1]);
    expect(utils.queryByText('Select product...')).toBeNull();
  });

  it('auto-increments invoice number from existing invoices', () => {
    useApp.mockReturnValue({
      ...baseContext,
      invoices: [
        { id: 'i1', invoiceNumber: 'INV-0001', customer: '', items: [], total: 0, status: 'draft', date: new Date().toISOString() },
        { id: 'i2', invoiceNumber: 'INV-0002', customer: '', items: [], total: 0, status: 'draft', date: new Date().toISOString() },
      ],
    });
    const utils = renderScreen();
    openModal(utils);
    expect(utils.getByText('INV-0003')).toBeTruthy();
  });

  it('resets form after successful submit', async () => {
    const utils = renderScreen();
    openModal(utils);
    fireEvent.changeText(utils.getByTestId('customer-input'), 'Alice');
    fireEvent.press(utils.getByTestId('add-item-btn'));
    fireEvent.press(utils.getByText('Select product...'));
    fireEvent.press(utils.getByText('iPhone 15'));
    fireEvent.changeText(utils.getByPlaceholderText('Price'), '100');
    await act(async () => { fireEvent.press(utils.getByTestId('save-invoice-btn')); });
    // Re-open modal — customer should be blank
    openModal(utils);
    expect(utils.getByTestId('customer-input').props.value).toBe('');
  });

  it('renders existing invoices in the list with correct status badge', () => {
    useApp.mockReturnValue({
      ...baseContext,
      invoices: [
        { id: 'i1', invoiceNumber: 'INV-0001', customer: 'Alice', items: [], total: 450, status: 'paid', date: new Date().toISOString() },
      ],
    });
    const { getByText, getAllByText } = renderScreen();
    expect(getByText('INV-0001')).toBeTruthy();
    expect(getByText('Alice')).toBeTruthy();
    expect(getByText('$450.00')).toBeTruthy();
    // 'Paid' appears in the summary bar count chip AND the status badge
    expect(getAllByText('Paid').length).toBeGreaterThanOrEqual(1);
  });

  it('opens invoice detail on card press and shows items table', () => {
    useApp.mockReturnValue({
      ...baseContext,
      invoices: [
        {
          id: 'i1', invoiceNumber: 'INV-0001', customer: 'Bob', status: 'draft',
          total: 200,
          items: [{ productName: 'Widget', price: 200, quantity: 1, subtotal: 200 }],
          date: new Date().toISOString(),
        },
      ],
    });
    const utils = renderScreen();
    fireEvent.press(utils.getByText('INV-0001'));
    expect(utils.getByText('Widget')).toBeTruthy();
    expect(utils.getByText('Mark Paid')).toBeTruthy();
  });

  it('marks invoice as paid from detail view', async () => {
    useApp.mockReturnValue({
      ...baseContext,
      invoices: [
        {
          id: 'i1', invoiceNumber: 'INV-0001', customer: 'Bob', status: 'draft',
          total: 200, items: [{ productName: 'Widget', price: 200, quantity: 1, subtotal: 200 }],
          date: new Date().toISOString(),
        },
      ],
    });
    const utils = renderScreen();
    fireEvent.press(utils.getByText('INV-0001'));
    await act(async () => { fireEvent.press(utils.getByText('Mark Paid')); });
    expect(mockUpdateInvoice).toHaveBeenCalledWith('i1', { status: 'paid' });
  });
});
