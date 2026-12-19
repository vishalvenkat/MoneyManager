import type { Account, AccountGroup, Category, Transaction } from '../types';

export const mockGroups: AccountGroup[] = [
  { id: 'grp-bank', name: 'Bank Accounts', icon: 'landmark', isDefault: true },
  { id: 'grp-cash', name: 'Cash & Wallets', icon: 'wallet', isDefault: false },
];

export const mockAccounts: Account[] = [
  {
    id: 'acc-1',
    name: 'HDFC Savings',
    group: 'grp-bank',
    initialBalance: 10000,
    currentBalance: 9500,
    includeInNetWorth: true,
  },
  {
    id: 'acc-2',
    name: 'Wallet Cash',
    group: 'grp-cash',
    initialBalance: 1000,
    currentBalance: 1000,
    includeInNetWorth: false,
  },
];

export const mockCategories: Category[] = [
  { id: 'cat-food', name: 'Food', type: 'expense', color: '#EF4444', icon: 'utensils', subcategories: ['Dining', 'Groceries'] },
  { id: 'cat-salary', name: 'Salary', type: 'income', color: '#10B981', icon: 'briefcase', subcategories: [] },
];

export const mockTransactions: Transaction[] = [
  {
    id: 'tx-1',
    type: 'expense',
    amount: 500,
    date: new Date().toISOString(),
    accountId: 'acc-1',
    categoryId: 'cat-food',
    subcategory: 'Dining',
    notes: 'Lunch at Cafe',
  },
  {
    id: 'tx-2',
    type: 'income',
    amount: 5000,
    date: new Date().toISOString(),
    accountId: 'acc-1',
    categoryId: 'cat-salary',
    notes: 'Monthly Bonus',
  },
];
