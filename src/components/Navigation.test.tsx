import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { PrivacyProvider } from '../context/PrivacyContext';

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    currentUser: { uid: 'u1', email: 'test@example.com', displayName: 'Test User' },
    userProfile: { fullName: 'Test User', avatar: 'male' },
    logout: vi.fn(),
  }),
}));

describe('Sidebar & Topbar Navigation', () => {
  it('Sidebar calls onClose when a navigation link is clicked', () => {
    const onClose = vi.fn();
    render(
      <MemoryRouter>
        <Sidebar isOpen={true} onClose={onClose} />
      </MemoryRouter>
    );
    const links = screen.getAllByRole('link');
    expect(links.length).toBeGreaterThan(0);
    fireEvent.click(links[0]);
    expect(onClose).toHaveBeenCalled();
  });

  it('Topbar toggles privacy mode when Hide/Show button is clicked', () => {
    render(
      <MemoryRouter>
        <PrivacyProvider>
          <Topbar onToggleSidebar={vi.fn()} />
        </PrivacyProvider>
      </MemoryRouter>
    );
    const toggleBtn = screen.getByRole('button', { name: /hide|show|privacy/i });
    expect(toggleBtn).toBeInTheDocument();
    fireEvent.click(toggleBtn);
    expect(localStorage.getItem('money_manager_privacy_hide_numbers')).toBe('true');
  });
});
