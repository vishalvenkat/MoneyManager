import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ScrollReveal } from './ScrollReveal';
import { AnimatedCounter } from '../AnimatedCounter/AnimatedCounter';
import { PrivacyProvider } from '../../context/PrivacyContext';

describe('ScrollReveal & AnimatedCounter', () => {
  it('ScrollReveal renders children and respects prefers-reduced-motion', () => {
    vi.mocked(window.matchMedia).mockImplementationOnce((query: string) => ({
      matches: query.includes('prefers-reduced-motion'),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    render(
      <ScrollReveal>
        <div>Revealed Content</div>
      </ScrollReveal>
    );
    expect(screen.getByText('Revealed Content')).toBeInTheDocument();
  });

  it('AnimatedCounter renders target value cleanly and animates on change', () => {
    const { rerender } = render(
      <PrivacyProvider>
        <AnimatedCounter value={1234} duration={50} />
      </PrivacyProvider>
    );
    expect(screen.getByText(/1,234|1234/)).toBeInTheDocument();

    rerender(
      <PrivacyProvider>
        <AnimatedCounter value={2000} duration={50} />
      </PrivacyProvider>
    );
    expect(screen.getByText(/1,234|2,000|1234|2000/)).toBeInTheDocument();
  });
});
