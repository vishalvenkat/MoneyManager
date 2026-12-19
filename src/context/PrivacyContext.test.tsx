import { describe, it, expect } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import { PrivacyProvider, usePrivacy } from './PrivacyContext';

const TestConsumer = () => {
  const { isNumbersHidden, toggleHideNumbers, formatCurrency, maskAmount } = usePrivacy();
  return (
    <div>
      <span data-testid="hidden-state">{String(isNumbersHidden)}</span>
      <span data-testid="formatted">{formatCurrency(1500)}</span>
      <span data-testid="compact">{formatCurrency(2500, true)}</span>
      <span data-testid="null-val">{formatCurrency(null)}</span>
      <span data-testid="masked">{maskAmount(500, '₹500')}</span>
      <span data-testid="non-financial-date">2026-03-15</span>
      <button onClick={toggleHideNumbers}>Toggle</button>
    </div>
  );
};

describe('PrivacyContext', () => {
  it('defaults to visible numbers and masks with *** when toggled', () => {
    render(
      <PrivacyProvider>
        <TestConsumer />
      </PrivacyProvider>
    );

    expect(screen.getByTestId('hidden-state')).toHaveTextContent('false');
    expect(screen.getByTestId('formatted')).toHaveTextContent('₹1,500');
    expect(screen.getByTestId('compact')).toHaveTextContent('₹2.5k');
    expect(screen.getByTestId('null-val')).toHaveTextContent('₹0');
    expect(screen.getByTestId('masked')).toHaveTextContent('₹500');
    expect(screen.getByTestId('non-financial-date')).toHaveTextContent('2026-03-15');

    act(() => {
      screen.getByText('Toggle').click();
    });

    expect(screen.getByTestId('hidden-state')).toHaveTextContent('true');
    expect(screen.getByTestId('formatted')).toHaveTextContent('***');
    expect(screen.getByTestId('compact')).toHaveTextContent('***');
    expect(screen.getByTestId('masked')).toHaveTextContent('***');
    // Non-financial numbers remain intact
    expect(screen.getByTestId('non-financial-date')).toHaveTextContent('2026-03-15');
    expect(localStorage.getItem('money_manager_privacy_hide_numbers')).toBe('true');
  });

  it('restores persisted hidden state from localStorage', () => {
    localStorage.setItem('money_manager_privacy_hide_numbers', 'true');
    render(
      <PrivacyProvider>
        <TestConsumer />
      </PrivacyProvider>
    );
    expect(screen.getByTestId('hidden-state')).toHaveTextContent('true');
    expect(screen.getByTestId('formatted')).toHaveTextContent('***');
  });

  it('throws when usePrivacy is used outside PrivacyProvider', () => {
    const BadConsumer = () => {
      usePrivacy();
      return null;
    };
    expect(() => render(<BadConsumer />)).toThrow('usePrivacy must be used within a PrivacyProvider');
  });
});
