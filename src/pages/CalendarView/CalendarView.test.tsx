import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { CalendarView } from './CalendarView';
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

describe('CalendarView Page', () => {
  it('renders calendar grid with weekday headers', () => {
    render(
      <MemoryRouter>
        <PrivacyProvider>
          <CalendarView />
        </PrivacyProvider>
      </MemoryRouter>
    );

    expect(screen.getByText('Sun')).toBeInTheDocument();
    expect(screen.getByText('Mon')).toBeInTheDocument();
    expect(screen.getByText('Sat')).toBeInTheDocument();
  });
});
