import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Dashboard } from './Dashboard';
import { PrivacyProvider } from '../../context/PrivacyContext';
import { mockAccounts, mockCategories, mockTransactions } from '../../test/mockContexts';

const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({
    currentUser: { uid: 'u1', email: 'test@example.com', displayName: 'Alex' },
    userProfile: { fullName: 'Alex', avatar: 'male' },
  }),
}));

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
  }),
}));

describe('Dashboard Page', () => {
  it('renders time-based greeting, metrics, and quick-action Add Transaction', () => {
    render(
      <MemoryRouter>
        <PrivacyProvider>
          <Dashboard />
        </PrivacyProvider>
      </MemoryRouter>
    );

    expect(screen.getByText(/Good (Morning|Afternoon|Evening)/i)).toBeInTheDocument();
    expect(screen.getByText(/Alex/i)).toBeInTheDocument();

    const addBtn = screen.getByRole('button', { name: /add transaction/i });
    fireEvent.click(addBtn);
    expect(mockNavigate).toHaveBeenCalledWith('/transactions', expect.objectContaining({ state: { openAddModal: true } }));
  });
});
