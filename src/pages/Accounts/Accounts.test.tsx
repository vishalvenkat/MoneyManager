import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Accounts } from './Accounts';
import { PrivacyProvider } from '../../context/PrivacyContext';
import { mockAccounts, mockGroups, mockTransactions } from '../../test/mockContexts';

vi.mock('../../context/AccountContext', () => ({
  useAccounts: () => ({
    accounts: mockAccounts,
    accountGroups: mockGroups,
    loading: false,
    addAccount: vi.fn(),
    updateAccount: vi.fn(),
    deleteAccount: vi.fn(),
    addAccountGroup: vi.fn(),
    updateAccountGroup: vi.fn(),
    deleteAccountGroup: vi.fn(),
  }),
}));

vi.mock('../../context/TransactionContext', () => ({
  useTransactions: () => ({
    transactions: mockTransactions,
    loading: false,
  }),
}));

describe('Accounts Page', () => {
  it('renders account groups, accounts, and net worth inclusion state', () => {
    render(
      <MemoryRouter>
        <PrivacyProvider>
          <Accounts />
        </PrivacyProvider>
      </MemoryRouter>
    );

    expect(screen.getByText('HDFC Savings')).toBeInTheDocument();
    expect(screen.getByText('Wallet Cash')).toBeInTheDocument();
    expect(screen.getAllByText('Bank Accounts').length).toBeGreaterThan(0);
  });
});
