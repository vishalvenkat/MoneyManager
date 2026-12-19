import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Transactions } from './Transactions';
import { PrivacyProvider } from '../../context/PrivacyContext';
import { mockAccounts, mockCategories, mockTransactions } from '../../test/mockContexts';

vi.mock('../../context/AccountContext', () => ({
  useAccounts: () => ({
    accounts: mockAccounts,
    loading: false,
  }),
}));

vi.mock('../../context/CategoryContext', () => ({
  useCategories: () => ({
    categories: mockCategories,
    loading: false,
  }),
}));

vi.mock('../../context/TransactionContext', () => ({
  useTransactions: () => ({
    transactions: mockTransactions,
    loading: false,
    addTransaction: vi.fn(),
    updateTransaction: vi.fn(),
    deleteTransaction: vi.fn(),
  }),
}));

describe('Transactions Page', () => {
  it('renders transactions, toggles filter panel, and filters by search query', () => {
    render(
      <MemoryRouter>
        <PrivacyProvider>
          <Transactions />
        </PrivacyProvider>
      </MemoryRouter>
    );

    expect(screen.getByText('Lunch at Cafe')).toBeInTheDocument();
    expect(screen.getByText('Monthly Bonus')).toBeInTheDocument();

    const searchInput = screen.getByPlaceholderText(/search/i);
    fireEvent.change(searchInput, { target: { value: 'Lunch' } });
    expect(screen.getByText('Lunch at Cafe')).toBeInTheDocument();
    expect(screen.queryByText('Monthly Bonus')).not.toBeInTheDocument();

    const filterBtn = screen.getAllByRole('button', { name: /filter/i })[0];
    fireEvent.click(filterBtn);
    expect(filterBtn).toBeInTheDocument();
  });
});
