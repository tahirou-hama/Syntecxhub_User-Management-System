import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';

import DeleteUserModal from './DeleteUserModal';

const user = {
  _id: 'user-1',
  firstName: 'Amina',
  lastName: 'Moussa',
  email: 'amina@example.com',
  role: 'user',
  status: 'active',
};

const defaultProps = {
  user,
  onConfirm: vi.fn(),
  onClose: vi.fn(),
  isDeleting: false,
  error: '',
};

describe('DeleteUserModal', () => {
  it('renders nothing when no user is selected', () => {
    const { container } = render(
      <DeleteUserModal
        {...defaultProps}
        user={null}
      />,
    );

    expect(container.firstChild).toBeNull();
  });

  it('displays the selected user information', () => {
    render(<DeleteUserModal {...defaultProps} />);

    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
    expect(screen.getByText('Amina Moussa')).toBeInTheDocument();
    expect(screen.getByText('amina@example.com')).toBeInTheDocument();
    expect(screen.getByText(/user\s*·\s*active/i)).toBeInTheDocument();
  });

  it('calls onClose when cancel is clicked', () => {
    const onClose = vi.fn();

    render(
      <DeleteUserModal
        {...defaultProps}
        onClose={onClose}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /cancel/i }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('calls onConfirm when deletion is confirmed', () => {
    const onConfirm = vi.fn();

    render(
      <DeleteUserModal
        {...defaultProps}
        onConfirm={onConfirm}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /delete user/i }));

    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('disables confirmation while deletion is in progress', () => {
    render(
      <DeleteUserModal
        {...defaultProps}
        isDeleting
      />,
    );

    expect(screen.getByRole('button', { name: /deleting/i })).toBeDisabled();
  });

  it('displays deletion errors', () => {
    render(
      <DeleteUserModal
        {...defaultProps}
        error="Unable to delete this account."
      />,
    );

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Unable to delete this account.',
    );
  });
});
