import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { TransactionModal } from './TransactionModal';
import { PrivacyProvider } from '../../context/PrivacyContext';
import { mockAccounts, mockCategories, mockTransactions } from '../../test/mockContexts';

const mockAddTransaction = vi.fn();
const mockUpdateTransaction = vi.fn();

vi.mock('../../context/AccountContext', () => ({
  useAccounts: () => ({ accounts: mockAccounts }),
}));

vi.mock('../../context/CategoryContext', () => ({
  useCategories: () => ({ categories: mockCategories }),
}));

vi.mock('../../context/TransactionContext', () => ({
  useTransactions: () => ({
    transactions: mockTransactions,
    addTransaction: mockAddTransaction,
    updateTransaction: mockUpdateTransaction,
  }),
}));

describe('TransactionModal', () => {
  beforeEach(() => {
    mockAddTransaction.mockReset().mockResolvedValue(undefined);
    mockUpdateTransaction.mockReset().mockResolvedValue(undefined);
  });

  it('switches between Expense, Income, and Transfer tabs', () => {
    render(
      <PrivacyProvider>
        <TransactionModal isOpen={true} onClose={vi.fn()} />
      </PrivacyProvider>
    );

    expect(screen.getByRole('button', { name: /expense/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /income/i }));
    fireEvent.click(screen.getByRole('button', { name: /transfer/i }));
    expect(screen.getByText(/from account/i)).toBeInTheDocument();
  });

  it('validates amount and submits a new expense transaction', async () => {
    const onClose = vi.fn();
    render(
      <PrivacyProvider>
        <TransactionModal isOpen={true} onClose={onClose} defaultDate="2026-03-15" />
      </PrivacyProvider>
    );

    const amountInput = screen.getByPlaceholderText('0.00');
    fireEvent.change(amountInput, { target: { value: '250' } });

    const submitBtn = screen.getByRole('button', { name: /add|save/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(mockAddTransaction).toHaveBeenCalledTimes(1);
    });
  });

  it('pre-fills fields when editing an existing transaction', async () => {
    render(
      <PrivacyProvider>
        <TransactionModal
          isOpen={true}
          onClose={vi.fn()}
          transaction={mockTransactions[0]}
        />
      </PrivacyProvider>
    );

    expect(screen.getByDisplayValue('500')).toBeInTheDocument();
    const submitBtn = screen.getByRole('button', { name: /update|save/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(mockUpdateTransaction).toHaveBeenCalledTimes(1);
    });
  });
});
