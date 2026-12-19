import { describe, it, expect } from 'vitest';
import {
  MONTHS,
  QUARTERS,
  getAvailableYears,
  filterTransactionsByPeriod,
} from './reportUtils';
import type { Transaction } from '../types';

const makeTx = (date: string, id = 'tx-1'): Transaction => ({
  id,
  type: 'expense',
  amount: 100,
  date,
  accountId: 'acc-1',
  categoryId: 'cat-1',
  notes: '',
});

describe('reportUtils', () => {
  it('exports MONTHS and QUARTERS constants', () => {
    expect(MONTHS).toHaveLength(12);
    expect(QUARTERS).toHaveLength(4);
  });

  it('getAvailableYears extracts unique descending years and falls back to current year', () => {
    const currentYear = new Date().getFullYear();
    expect(getAvailableYears([])).toEqual([currentYear]);

    const txs = [
      makeTx('2023-05-01T10:00:00Z', '1'),
      makeTx('2025-01-15T10:00:00Z', '2'),
      makeTx('2023-11-20T10:00:00Z', '3'),
      makeTx('invalid-date', '4'),
    ];
    const years = getAvailableYears(txs);
    expect(years).toContain(currentYear);
    expect(years).toContain(2025);
    expect(years).toContain(2023);
    expect(years[0]).toBeGreaterThanOrEqual(years[years.length - 1]);
  });

  it('filterTransactionsByPeriod filters by month, quarter, and year', () => {
    const txs = [
      makeTx('2025-02-10T10:00:00Z', 'feb'),
      makeTx('2025-05-10T10:00:00Z', 'may'),
      makeTx('2024-02-10T10:00:00Z', 'prev-year'),
      makeTx('invalid', 'bad'),
    ];

    expect(filterTransactionsByPeriod(txs, 'month', 2025, 1, 1).map(t => t.id)).toEqual(['feb']);
    expect(filterTransactionsByPeriod(txs, 'quarter', 2025, 0, 2).map(t => t.id)).toEqual(['may']);
    expect(filterTransactionsByPeriod(txs, 'year', 2025, 0, 1).map(t => t.id)).toEqual(['feb', 'may']);
  });
});
