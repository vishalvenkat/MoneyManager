import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { UserProfileModal } from './UserProfileModal';

const mockUpdateUserProfile = vi.fn();
const mockCurrentUser = { uid: 'u1', email: 'user@example.com', displayName: 'Jane Doe' };
const mockUserProfile = {
  fullName: 'Jane Doe',
  email: 'user@example.com',
  mobileNumber: '',
  dateOfBirth: '1995-05-10',
  avatar: 'female',
};

vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({
    currentUser: mockCurrentUser,
    userProfile: mockUserProfile,
    updateUserProfile: mockUpdateUserProfile,
  }),
}));

describe('UserProfileModal', () => {
  beforeEach(() => {
    mockUpdateUserProfile.mockReset();
    mockUpdateUserProfile.mockResolvedValue(undefined);
  });

  it('blocks submission when mandatory mobile number is missing', async () => {
    render(<UserProfileModal isOpen={true} onClose={vi.fn()} />);

    const saveBtn = screen.getByRole('button', { name: /save|update/i });
    fireEvent.click(saveBtn);

    expect(mockUpdateUserProfile).not.toHaveBeenCalled();
  });

  it('allows selecting male/female avatar and submitting valid profile', async () => {
    const onSuccess = vi.fn();
    render(<UserProfileModal isOpen={true} onClose={vi.fn()} onSuccess={onSuccess} />);

    const mobileInput = screen.getByLabelText(/mobile number/i);
    fireEvent.change(mobileInput, { target: { value: '9876543210' } });

    const maleBtn = screen.getByRole('button', { name: /^male$/i });
    fireEvent.click(maleBtn);

    const saveBtn = screen.getByRole('button', { name: /save|update/i });
    fireEvent.click(saveBtn);

    await waitFor(() => {
      expect(mockUpdateUserProfile).toHaveBeenCalledTimes(1);
    });
  });
});
