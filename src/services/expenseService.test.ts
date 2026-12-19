import { describe, it, expect, vi, beforeEach } from 'vitest';
import { expenseService } from './expenseService';
import * as firestore from 'firebase/firestore';

describe('expenseService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('performs account CRUD and getAccountRef', async () => {
    await expenseService.addAccount('u1', { id: 'a1', name: 'Bank' });
    await expenseService.updateAccount('u1', 'a1', { name: 'Bank 2' });
    await expenseService.deleteAccount('u1', 'a1');
    expenseService.getAccountRef('u1', 'a1');

    expect(firestore.setDoc).toHaveBeenCalledTimes(1);
    expect(firestore.updateDoc).toHaveBeenCalledTimes(1);
    expect(firestore.deleteDoc).toHaveBeenCalledTimes(1);
  });

  it('performs accountGroup, category, and transaction CRUD', async () => {
    await expenseService.addAccountGroup('u1', { id: 'g1' });
    await expenseService.updateAccountGroup('u1', 'g1', { name: 'G2' });
    await expenseService.deleteAccountGroup('u1', 'g1');

    await expenseService.addCategory('u1', { id: 'c1' });
    await expenseService.updateCategory('u1', 'c1', { name: 'C2' });
    await expenseService.deleteCategory('u1', 'c1');

    await expenseService.addTransaction('u1', { id: 't1' });
    await expenseService.updateTransaction('u1', 't1', { amount: 50 });
    await expenseService.deleteTransaction('u1', 't1');

    expect(firestore.setDoc).toHaveBeenCalledTimes(3);
    expect(firestore.updateDoc).toHaveBeenCalledTimes(3);
    expect(firestore.deleteDoc).toHaveBeenCalledTimes(3);
  });

  it('gets and saves user profile', async () => {
    vi.mocked(firestore.getDoc).mockResolvedValueOnce({
      exists: () => true,
      data: () => ({ fullName: 'Jane' }),
    } as never);
    const profile = await expenseService.getUserProfile('u1');
    expect(profile).toEqual({ fullName: 'Jane' });

    vi.mocked(firestore.getDoc).mockResolvedValueOnce({
      exists: () => false,
      data: () => null,
    } as never);
    const missing = await expenseService.getUserProfile('u1');
    expect(missing).toBeNull();

    await expenseService.saveUserProfile('u1', { fullName: 'Jane 2' });
    expect(firestore.setDoc).toHaveBeenCalled();
  });

  it('resets user data across all collections in batches', async () => {
    const mockDelete = vi.fn();
    const mockCommit = vi.fn(async () => undefined);
    vi.mocked(firestore.writeBatch).mockReturnValue({
      delete: mockDelete,
      commit: mockCommit,
      set: vi.fn(),
      update: vi.fn(),
    } as never);

    vi.mocked(firestore.getDocs).mockResolvedValue({
      empty: false,
      docs: [{ ref: 'ref-1' }, { ref: 'ref-2' }],
    } as never);

    await expenseService.resetUserData('u1');
    expect(firestore.getDocs).toHaveBeenCalledTimes(4);
    expect(mockDelete).toHaveBeenCalledTimes(8);
    expect(mockCommit).toHaveBeenCalledTimes(4);
  });
});
