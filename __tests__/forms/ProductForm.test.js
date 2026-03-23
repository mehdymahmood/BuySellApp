import React from 'react';
import { render, fireEvent, act } from '@testing-library/react-native';
import { Alert } from 'react-native';
import InventoryScreen from '../../src/screens/InventoryScreen';
import { useApp } from '../../src/context/AppContext';

jest.mock('../../src/context/AppContext');
jest.useFakeTimers(); // needed for setTimeout in handleAdd

const mockAddProduct = jest.fn();
const mockDeleteProduct = jest.fn();

const baseContext = {
  products: [],
  stock: [],
  addProduct: mockAddProduct,
  deleteProduct: mockDeleteProduct,
};

beforeEach(() => {
  jest.clearAllMocks();
  useApp.mockReturnValue(baseContext);
  jest.spyOn(Alert, 'alert');
});

// ─── helpers ──────────────────────────────────────────────────────────────────
const renderAndOpen = () => {
  const utils = render(<InventoryScreen />);
  fireEvent.press(utils.getByTestId('add-product-fab'));
  return utils;
};

// ─── tests ────────────────────────────────────────────────────────────────────
describe('Product Form', () => {
  it('opens the add-product modal when FAB is pressed', () => {
    const { getByTestId, getAllByText } = renderAndOpen();
    // Modal title "Add Product" appears + button text "Add Product" → use getByTestId to confirm modal opened
    expect(getByTestId('product-name-input')).toBeTruthy();
    expect(getAllByText('Add Product').length).toBeGreaterThanOrEqual(1);
  });

  it('shows validation error when name is empty', () => {
    const { getByTestId } = renderAndOpen();
    fireEvent.press(getByTestId('save-product-btn'));
    expect(Alert.alert).toHaveBeenCalledWith('Error', 'Product name is required');
    expect(mockAddProduct).not.toHaveBeenCalled();
  });

  it('calls addProduct with correct data on valid submit', () => {
    const { getByTestId } = renderAndOpen();
    fireEvent.changeText(getByTestId('product-name-input'), 'Test Phone');
    fireEvent.press(getByTestId('save-product-btn'));
    act(() => { jest.runAllTimers(); });
    expect(mockAddProduct).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Test Phone', category: 'Other', unit: 'pcs' })
    );
  });

  it('resets form fields after successful submit', () => {
    const { getByTestId } = renderAndOpen();
    fireEvent.changeText(getByTestId('product-name-input'), 'Some Product');
    fireEvent.press(getByTestId('save-product-btn'));
    act(() => { jest.runAllTimers(); });
    // Re-open modal — form should be blank
    fireEvent.press(getByTestId('add-product-fab'));
    expect(getByTestId('product-name-input').props.value).toBe('');
  });

  it('does not call addProduct when Cancel is pressed', () => {
    const { getByTestId } = renderAndOpen();
    fireEvent.changeText(getByTestId('product-name-input'), 'Temp');
    fireEvent.press(getByTestId('cancel-product-btn'));
    act(() => { jest.runAllTimers(); });
    expect(mockAddProduct).not.toHaveBeenCalled();
  });

  it('passes selected category to addProduct', () => {
    const { getByText, getByTestId } = renderAndOpen();
    fireEvent.changeText(getByTestId('product-name-input'), 'Laptop');
    fireEvent.press(getByText('Electronics'));
    fireEvent.press(getByTestId('save-product-btn'));
    act(() => { jest.runAllTimers(); });
    expect(mockAddProduct).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Laptop', category: 'Electronics' })
    );
  });

  it('passes custom unit to addProduct', () => {
    const { getByTestId, getByPlaceholderText } = renderAndOpen();
    fireEvent.changeText(getByTestId('product-name-input'), 'Sugar');
    fireEvent.changeText(getByPlaceholderText('pcs, kg, liter...'), 'kg');
    fireEvent.press(getByTestId('save-product-btn'));
    act(() => { jest.runAllTimers(); });
    expect(mockAddProduct).toHaveBeenCalledWith(
      expect.objectContaining({ unit: 'kg' })
    );
  });

  it('renders existing products in the list', () => {
    useApp.mockReturnValue({
      ...baseContext,
      products: [
        { id: '1', name: 'Galaxy S24', category: 'Electronics', unit: 'pcs', description: '' },
      ],
    });
    const { getByText } = render(<InventoryScreen />);
    expect(getByText('Galaxy S24')).toBeTruthy();
    expect(getByText('Electronics • pcs')).toBeTruthy();
  });

  it('shows delete confirmation alert', () => {
    useApp.mockReturnValue({
      ...baseContext,
      products: [
        { id: '1', name: 'Galaxy S24', category: 'Electronics', unit: 'pcs', description: '' },
      ],
    });
    const { getByText } = render(<InventoryScreen />);
    fireEvent.press(getByText('trash-outline'));
    expect(Alert.alert).toHaveBeenCalledWith(
      'Delete Product', 'Delete "Galaxy S24"?', expect.any(Array)
    );
  });

  it('calls deleteProduct when delete is confirmed', () => {
    Alert.alert.mockImplementation((title, msg, buttons) => {
      buttons.find(b => b.style === 'destructive').onPress();
    });
    useApp.mockReturnValue({
      ...baseContext,
      products: [{ id: 'abc', name: 'Old Phone', category: 'Electronics', unit: 'pcs', description: '' }],
    });
    const { getByText } = render(<InventoryScreen />);
    fireEvent.press(getByText('trash-outline'));
    expect(mockDeleteProduct).toHaveBeenCalledWith('abc');
  });
});
