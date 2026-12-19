import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Modal } from './Modal';
import { ConfirmDialog } from './ConfirmDialog';

describe('Modal & ConfirmDialog', () => {
  it('renders Modal when open and calls onClose on Escape or close button', () => {
    const onClose = vi.fn();
    render(
      <Modal isOpen={true} onClose={onClose} title="Test Modal">
        <p>Modal Body</p>
      </Modal>
    );
    expect(screen.getByText('Test Modal')).toBeInTheDocument();
    expect(screen.getByText('Modal Body')).toBeInTheDocument();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalled();
  });

  it('does not render Modal when closed', () => {
    render(
      <Modal isOpen={false} onClose={vi.fn()} title="Hidden Modal">
        <p>Hidden</p>
      </Modal>
    );
    expect(screen.queryByText('Hidden Modal')).not.toBeInTheDocument();
  });

  it('renders ConfirmDialog and handles confirm and cancel', () => {
    const onConfirm = vi.fn();
    const onClose = vi.fn();
    render(
      <ConfirmDialog
        isOpen={true}
        title="Delete Item"
        message="Are you sure?"
        confirmLabel="Delete"
        cancelLabel="Cancel"
        onConfirm={onConfirm}
        onClose={onClose}
      />
    );
    expect(screen.getByText('Delete Item')).toBeInTheDocument();
    expect(screen.getByText('Are you sure?')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Delete'));
    expect(onConfirm).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByText('Cancel'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('renders ConfirmDialog variants (warning, info, success) and loading state', () => {
    const { rerender } = render(
      <ConfirmDialog
        isOpen={true}
        title="Warning"
        message="Be careful"
        variant="warning"
        showCancel={false}
        onConfirm={vi.fn()}
        onClose={vi.fn()}
      />
    );
    expect(screen.queryByText('Cancel')).not.toBeInTheDocument();

    rerender(
      <ConfirmDialog
        isOpen={true}
        title="Info"
        message="FYI"
        variant="info"
        isLoading={true}
        onConfirm={vi.fn()}
        onClose={vi.fn()}
      />
    );
    expect(screen.getByText('Info')).toBeInTheDocument();

    rerender(
      <ConfirmDialog
        isOpen={true}
        title="Success"
        message="Done"
        variant="success"
        onConfirm={vi.fn()}
        onClose={vi.fn()}
      />
    );
    expect(screen.getByText('Success')).toBeInTheDocument();
  });
});
