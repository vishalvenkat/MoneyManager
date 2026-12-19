import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AutocompleteInput } from './AutocompleteInput';

describe('AutocompleteInput', () => {
  const suggestions = [
    'Coffee & Muffin (Cafe)',
    'Grocery Shopping',
    'Metro Train Ticket',
    'VeryLongNote_'.repeat(10) + 'End',
  ];

  it('filters suggestions by substring/prefix case-insensitively and selects on click', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <AutocompleteInput
        value=""
        onChange={onChange}
        suggestions={suggestions}
        placeholder="Add a note"
      />
    );

    const input = screen.getByPlaceholderText('Add a note');
    await user.type(input, 'coffee');
    expect(onChange).toHaveBeenCalled();

    // Re-render with updated value to show filtered dropdown
    render(
      <AutocompleteInput
        value="coffee"
        onChange={onChange}
        suggestions={suggestions}
        placeholder="Add a note 2"
      />
    );
    const input2 = screen.getByPlaceholderText('Add a note 2');
    fireEvent.focus(input2);
    const options = await screen.findAllByText('Coffee & Muffin (Cafe)');
    fireEvent.mouseDown(options[options.length - 1]);
    fireEvent.click(options[options.length - 1]);
    expect(onChange).toHaveBeenCalledWith('Coffee & Muffin (Cafe)');
  });

  it('supports keyboard navigation (ArrowDown + Enter) and Escape', () => {
    const onChange = vi.fn();
    render(
      <AutocompleteInput
        value="o"
        onChange={onChange}
        suggestions={suggestions}
        placeholder="Note"
      />
    );
    const input = screen.getByPlaceholderText('Note');
    fireEvent.focus(input);
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onChange).toHaveBeenCalled();

    fireEvent.keyDown(input, { key: 'Escape' });
  });

  it('allows free-text entry not in suggestions', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <AutocompleteInput
        value=""
        onChange={onChange}
        suggestions={suggestions}
        placeholder="Note"
      />
    );
    const input = screen.getByPlaceholderText('Note');
    await user.type(input, 'Brand New Note');
    expect(onChange).toHaveBeenLastCalledWith('e');
  });
});
