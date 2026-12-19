import { describe, it, expect } from 'vitest';
import { matchesFiltersExcept, getAvailableFilterCounts, type ActiveFilters } from './filterUtils';
import type { Account, Category, Transaction } from '../types';

const baseFilters: ActiveFilters = {
  startDate: '',
  endDate: '',
  filterAccount: 'all',
  filterCategory: 'all',
  filterSubcategory: 'all',
  filterType: 'all',
  searchQuery: '',
};

const makeTx = (overrides: Partial<Transaction>): Transaction => ({
  id: 'tx-1',
  type: 'expense',
  amount: 100,
  date: '2026-03-10T12:00:00.000Z',
  accountId: 'acc-1',
  categoryId: 'cat-1',
  subcategory: 'Dining',
  notes: 'Coffee & Muffin (Cafe)',
  ...overrides,
});

describe('filterUtils', () => {
  it('matches note search combined with account, category, date, and type filters', () => {
    const tx = makeTx({});
    const filters: ActiveFilters = {
      startDate: '2026-03-01',
      endDate: '2026-03-31',
      filterAccount: 'acc-1',
      filterCategory: 'cat-1',
      filterSubcategory: 'Dining',
      filterType: 'expense',
      searchQuery: 'COFFEE & MUFFIN',
    };
    expect(matchesFiltersExcept(tx, filters)).toBe(true);
    expect(matchesFiltersExcept(tx, { ...filters, searchQuery: 'pizza' })).toBe(false);
    expect(matchesFiltersExcept(tx, { ...filters, filterType: 'income' })).toBe(false);
  });

  it('matches transfer transactions by either fromAccountId or toAccountId', () => {
    const transfer = makeTx({
      type: 'transfer',
      accountId: undefined,
      fromAccountId: 'acc-1',
      toAccountId: 'acc-2',
    });
    expect(matchesFiltersExcept(transfer, { ...baseFilters, filterAccount: 'acc-1' })).toBe(true);
    expect(matchesFiltersExcept(transfer, { ...baseFilters, filterAccount: 'acc-2' })).toBe(true);
    expect(matchesFiltersExcept(transfer, { ...baseFilters, filterAccount: 'acc-3' })).toBe(false);
  });

  it('computes dynamic filter counts', () => {
    const accounts: Account[] = [
      { id: 'acc-1', name: 'Bank', group: 'bank', initialBalance: 0, currentBalance: 0 },
    ];
    const categories: Category[] = [
      { id: 'cat-1', name: 'Food', type: 'expense', color: '#000', icon: 'utensils' },
    ];
    const txs = [makeTx({ id: '1' }), makeTx({ id: '2', categoryId: 'cat-2' })];
    const counts = getAvailableFilterCounts(txs, accounts, categories, ['Dining'], baseFilters);
    expect(counts.accountCounts['acc-1']).toBe(2);
    expect(counts.categoryCounts['cat-1']).toBe(1);
  });
});
