import { describe, it, expect } from 'vitest';
import {
  compareTransactionsAsc,
  compareTransactionsDesc,
  getAccountStartingBalance,
  formatCurrencyINR,
  calculateAccountClosingBalances,
  getFormattedClosingBalance,
} from './balanceUtils';
import type { Account, Transaction } from '../types';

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

const makeAccount = (overrides: Partial<Account> = {}): Account => ({
  id: 'acc-1',
  name: 'Main Bank',
  group: 'bank',
  initialBalance: 1000,
  currentBalance: 1000,
  includeInNetWorth: true,
  ...overrides,
});

describe('balanceUtils', () => {
  describe('compareTransactionsAsc / Desc', () => {
    it('sorts chronologically ascending and descending', () => {
      const a = makeTx({ id: 'a', date: '2026-03-01T10:00:00.000Z' });
      const b = makeTx({ id: 'b', date: '2026-03-02T10:00:00.000Z' });
      expect(compareTransactionsAsc(a, b)).toBeLessThan(0);
      expect(compareTransactionsDesc(a, b)).toBeGreaterThan(0);
    });

    it('breaks ties by transaction id', () => {
      const a = makeTx({ id: 'tx-a', date: '2026-03-01T10:00:00.000Z' });
      const b = makeTx({ id: 'tx-b', date: '2026-03-01T10:00:00.000Z' });
      expect(compareTransactionsAsc(a, b)).toBeLessThan(0);
    });

    it('handles invalid dates gracefully', () => {
      const invalid = makeTx({ id: 'tx-1', date: 'invalid-date' });
      const valid = makeTx({ id: 'tx-2', date: '2026-03-01T10:00:00.000Z' });
      expect(compareTransactionsAsc(invalid, valid)).toBe(-1);
      expect(compareTransactionsAsc(valid, invalid)).toBe(1);
    });
  });

  describe('getAccountStartingBalance', () => {
    it('returns 0 for null or undefined account', () => {
      expect(getAccountStartingBalance(null)).toBe(0);
      expect(getAccountStartingBalance(undefined)).toBe(0);
    });

    it('prefers initialBalance over currentBalance', () => {
      expect(getAccountStartingBalance(makeAccount({ initialBalance: 500, currentBalance: 900 }))).toBe(500);
    });

    it('falls back to currentBalance when initialBalance is missing or NaN', () => {
      expect(
        getAccountStartingBalance(makeAccount({ initialBalance: undefined as unknown as number, currentBalance: 750 }))
      ).toBe(750);
    });

    it('returns 0 when both balances are missing', () => {
      expect(
        getAccountStartingBalance(
          makeAccount({
            initialBalance: undefined as unknown as number,
            currentBalance: undefined as unknown as number,
          })
        )
      ).toBe(0);
    });
  });

  describe('formatCurrencyINR', () => {
    it('formats INR without decimals', () => {
      const formatted = formatCurrencyINR(12500);
      expect(formatted).toContain('12,500');
      expect(formatted).toContain('₹');
    });
  });

  describe('calculateAccountClosingBalances', () => {
    it('returns empty map for empty transactions or missing account id', () => {
      expect(calculateAccountClosingBalances([], 'acc-1').size).toBe(0);
      expect(calculateAccountClosingBalances([makeTx({})], '').size).toBe(0);
    });

    it('calculates chronological running balance for income, expense, and backdated transactions', () => {
      const acc = makeAccount({ id: 'acc-1', initialBalance: 1000 });
      // Out-of-order array: Mar 15 expense, Mar 05 income, Mar 10 expense
      const txs: Transaction[] = [
        makeTx({ id: 'tx-3', type: 'expense', amount: 200, date: '2026-03-15T10:00:00.000Z', accountId: 'acc-1' }),
        makeTx({ id: 'tx-1', type: 'income', amount: 500, date: '2026-03-05T10:00:00.000Z', accountId: 'acc-1' }),
        makeTx({ id: 'tx-2', type: 'expense', amount: 300, date: '2026-03-10T10:00:00.000Z', accountId: 'acc-1' }),
        // Unrelated account should be ignored
        makeTx({ id: 'tx-other', type: 'expense', amount: 999, date: '2026-03-06T10:00:00.000Z', accountId: 'acc-2' }),
      ];

      const map = calculateAccountClosingBalances(txs, acc);
      expect(map.get('tx-1')).toBe(1500); // 1000 + 500
      expect(map.get('tx-2')).toBe(1200); // 1500 - 300
      expect(map.get('tx-3')).toBe(1000); // 1200 - 200
      expect(map.has('tx-other')).toBe(false);
    });

    it('handles transfers into and out of the target account', () => {
      const acc = makeAccount({ id: 'acc-1', initialBalance: 2000 });
      const txs: Transaction[] = [
        makeTx({
          id: 'tr-out',
          type: 'transfer',
          amount: 400,
          date: '2026-03-01T10:00:00.000Z',
          fromAccountId: 'acc-1',
          toAccountId: 'acc-2',
        }),
        makeTx({
          id: 'tr-in',
          type: 'transfer',
          amount: 250,
          date: '2026-03-02T10:00:00.000Z',
          fromAccountId: 'acc-2',
          toAccountId: 'acc-1',
        }),
      ];

      const map = calculateAccountClosingBalances(txs, acc);
      expect(map.get('tr-out')).toBe(1600);
      expect(map.get('tr-in')).toBe(1850);
    });
  });

  describe('getFormattedClosingBalance', () => {
    it('returns null when closingBal is undefined or has no balances', () => {
      expect(getFormattedClosingBalance(undefined)).toBeNull();
      expect(getFormattedClosingBalance({})).toBeNull();
    });

    it('formats standard closing balance (positive, negative, and masked)', () => {
      const pos = getFormattedClosingBalance({ closingBalance: 500, accountName: 'Bank' });
      expect(pos?.text).toContain('Closing Balance:');
      expect(pos?.isNegative).toBe(false);

      const neg = getFormattedClosingBalance({ closingBalance: -200 });
      expect(neg?.isNegative).toBe(true);

      const masked = getFormattedClosingBalance({ closingBalance: -200 }, 'all', true);
      expect(masked?.text).toBe('Closing Balance: ***');
      expect(masked?.tooltip).toBe('Closing Balance: Hidden');
      expect(masked?.isNegative).toBe(false);
    });

    it('formats transfer closing balances for all accounts and filtered accounts', () => {
      const transferBal = {
        fromClosingBalance: 800,
        toClosingBalance: 1200,
        fromAccountId: 'acc-1',
        toAccountId: 'acc-2',
        fromAccountName: 'Bank',
        toAccountName: 'Cash',
      };

      const allView = getFormattedClosingBalance(transferBal, 'all', false);
      expect(allView?.text).toContain('→');

      const allMasked = getFormattedClosingBalance(transferBal, 'all', true);
      expect(allMasked?.text).toBe('Closing: *** → ***');

      const fromView = getFormattedClosingBalance(transferBal, 'acc-1', false);
      expect(fromView?.balanceValue).toBe(800);

      const toView = getFormattedClosingBalance(transferBal, 'acc-2', false);
      expect(toView?.balanceValue).toBe(1200);

      const onlyFrom = getFormattedClosingBalance({ fromClosingBalance: 300 }, 'all', false);
      expect(onlyFrom?.balanceValue).toBe(300);

      const onlyTo = getFormattedClosingBalance({ toClosingBalance: 400 }, 'all', false);
      expect(onlyTo?.balanceValue).toBe(400);
    });
  });
});
