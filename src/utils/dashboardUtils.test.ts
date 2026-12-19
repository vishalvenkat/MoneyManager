import { describe, it, expect } from 'vitest';
import {
  calculateMonthlyExpense,
  calculateDailyAverageExpense,
  calculateLast6CompletedMonthsAverage,
  getWeeklyExpenditureData,
  getCategoryExpenseBreakdown,
  getRecentExpenses,
} from './dashboardUtils';
import type { Category, Transaction } from '../types';

const makeTx = (overrides: Partial<Transaction>): Transaction => ({
  id: 'tx-1',
  type: 'expense',
  amount: 100,
  date: '2026-03-10T10:00:00.000Z',
  accountId: 'acc-1',
  categoryId: 'cat-1',
  notes: '',
  ...overrides,
});

describe('dashboardUtils', () => {
  it('calculateMonthlyExpense sums only expenses in the reference month', () => {
    const ref = new Date(2026, 2, 15); // March 2026
    const txs = [
      makeTx({ id: '1', type: 'expense', amount: 250, date: '2026-03-01T10:00:00.000Z' }),
      makeTx({ id: '2', type: 'expense', amount: 150, date: '2026-03-20T10:00:00.000Z' }),
      makeTx({ id: '3', type: 'income', amount: 5000, date: '2026-03-10T10:00:00.000Z' }),
      makeTx({ id: '4', type: 'expense', amount: 999, date: '2026-02-28T10:00:00.000Z' }),
    ];
    expect(calculateMonthlyExpense(txs, ref)).toBe(400);
    expect(calculateMonthlyExpense([], ref)).toBe(0);
  });

  it('calculateDailyAverageExpense divides by days in month including leap year Feb 29', () => {
    const leapFeb = new Date(2024, 1, 15); // Feb 2024 -> 29 days
    const nonLeapFeb = new Date(2026, 1, 15); // Feb 2026 -> 28 days
    expect(calculateDailyAverageExpense(2900, leapFeb)).toBe(100);
    expect(calculateDailyAverageExpense(2800, nonLeapFeb)).toBe(100);
    expect(calculateDailyAverageExpense(0, leapFeb)).toBe(0);
  });

  it('calculateLast6CompletedMonthsAverage excludes current month and crosses year boundaries', () => {
    // Reference: Feb 2026 -> 6 completed months are Aug 2025..Jan 2026
    const ref = new Date(2026, 1, 15);
    const txs = [
      // Current month (Feb 2026) - must be excluded
      makeTx({ id: 'cur', amount: 9999, date: '2026-02-10T10:00:00.000Z' }),
      // Jan 2026
      makeTx({ id: 'm1', amount: 600, date: '2026-01-15T10:00:00.000Z' }),
      // Dec 2025 (year boundary)
      makeTx({ id: 'm2', amount: 600, date: '2025-12-15T10:00:00.000Z' }),
      // Aug 2025 (oldest of the 6)
      makeTx({ id: 'm6', amount: 600, date: '2025-08-15T10:00:00.000Z' }),
      // Jul 2025 (too old - excluded)
      makeTx({ id: 'old', amount: 5000, date: '2025-07-15T10:00:00.000Z' }),
    ];

    const res = calculateLast6CompletedMonthsAverage(txs, ref);
    expect(res.monthsCount).toBe(6);
    expect(res.total).toBe(1800);
    expect(res.average).toBe(300);
    expect(res.monthlyBreakdown).toHaveLength(6);
  });

  it('getWeeklyExpenditureData aggregates Sunday-to-Saturday for the reference week', () => {
    // Wednesday March 11, 2026 -> week is Sun Mar 8 to Sat Mar 14
    const ref = new Date(2026, 2, 11);
    const txs = [
      makeTx({ id: 'sun', amount: 100, date: new Date(2026, 2, 8, 12, 0).toISOString() }),
      makeTx({ id: 'wed', amount: 250, date: new Date(2026, 2, 11, 12, 0).toISOString() }),
      makeTx({ id: 'next-sun', amount: 999, date: new Date(2026, 2, 15, 12, 0).toISOString() }),
    ];
    const { weeklyData } = getWeeklyExpenditureData(txs, ref);
    expect(weeklyData).toHaveLength(7);
    expect(weeklyData[0].day).toBe('Sun');
    expect(weeklyData[0].amount).toBe(100);
    expect(weeklyData[3].day).toBe('Wed');
    expect(weeklyData[3].amount).toBe(250);
    expect(weeklyData[6].day).toBe('Sat');
    expect(weeklyData[6].amount).toBe(0);
  });

  it('getCategoryExpenseBreakdown computes percentages and handles empty state', () => {
    const ref = new Date(2026, 2, 15);
    const categories: Category[] = [
      { id: 'cat-1', name: 'Food', type: 'expense', color: '#ff0000', icon: 'utensils' },
      { id: 'cat-2', name: 'Travel', type: 'expense', color: '#00ff00', icon: 'car' },
    ];
    const txs = [
      makeTx({ id: '1', categoryId: 'cat-1', amount: 300, date: '2026-03-05T10:00:00.000Z' }),
      makeTx({ id: '2', categoryId: 'cat-2', amount: 100, date: '2026-03-06T10:00:00.000Z' }),
    ];
    const { breakdown } = getCategoryExpenseBreakdown(txs, categories, ref);
    expect(breakdown).toHaveLength(2);
    expect(breakdown[0].name).toBe('Food');
    expect(breakdown[0].percentage).toBe(75);
    expect(breakdown[1].percentage).toBe(25);
    expect(getCategoryExpenseBreakdown([], categories, ref).breakdown).toEqual([]);
  });

  it('getRecentExpenses caps results to limit', () => {
    const txs = Array.from({ length: 10 }, (_, i) =>
      makeTx({ id: `tx-${i}`, date: `2026-03-${String(i + 1).padStart(2, '0')}T10:00:00.000Z` })
    );
    const recent = getRecentExpenses(txs, 5);
    expect(recent).toHaveLength(5);
  });
});
