import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import UserFormModal from './UserFormModal';

const defaultProps = {
  user: null,
  currentUserId: 'admin-1',
  onSubmit: vi.fn().mockResolvedValue(undefined),
  onClose: vi.fn(),
  isSubmitting: false,
  error: '',
};

function fillValidForm() {
  fireEvent.change(screen.getByLabelText('First name'), {
    target: { value: '  Amina  ' },
  });

  fireEvent.change(screen.getByLabelText('Last name'), {
    target: { value: '  Moussa  ' },
  });

  fireEvent.change(screen.getByLabelText('Email address'), {
    target: { value: '  AMINA@example.com  ' },
  });

  fireEvent.change(screen.getByLabelText(/^Password/), {
    target: { value: 'StrongPass123!' },
  });
}

describe('UserFormModal', () => {
  it('renders the create-user form', () => {
    render(<UserFormModal {...defaultProps} />);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Create new user')).toBeInTheDocument();
    expect(screen.getByLabelText('First name')).toBeInTheDocument();
    expect(screen.getByLabelText('Last name')).toBeInTheDocument();
    expect(screen.getByLabelText('Email address')).toBeInTheDocument();
    expect(screen.getByLabelText(/^Password/)).toBeRequired();
    expect(screen.getByRole('button', { name: /create user/i })).toBeInTheDocument();
  });

  it('shows validation errors when required fields are empty', async () => {
    render(<UserFormModal {...defaultProps} />);

    fireEvent.click(screen.getByRole('button', { name: /create user/i }));

    expect(
      await screen.findByText('First name must contain 2–50 characters.'),
    ).toBeInTheDocument();

    expect(
      screen.getByText('Last name must contain 2–50 characters.'),
    ).toBeInTheDocument();

    expect(
      screen.getByText('Email is required and must not exceed 254 characters.'),
    ).toBeInTheDocument();

    expect(
      screen.getByText('Password is required when creating a user.'),
    ).toBeInTheDocument();

    expect(defaultProps.onSubmit).not.toHaveBeenCalled();
  });

  it('rejects an invalid email address', async () => {
    render(<UserFormModal {...defaultProps} />);

    fireEvent.change(screen.getByLabelText('First name'), {
      target: { value: 'Amina' },
    });

    fireEvent.change(screen.getByLabelText('Last name'), {
      target: { value: 'Moussa' },
    });

    fireEvent.change(screen.getByLabelText('Email address'), {
      target: { value: 'invalid-email' },
    });

    fireEvent.change(screen.getByLabelText(/^Password/), {
      target: { value: 'StrongPass123!' },
    });

    fireEvent.click(screen.getByRole('button', { name: /create user/i }));

    expect(
      await screen.findByText('Please enter a valid email address.'),
    ).toBeInTheDocument();

    expect(defaultProps.onSubmit).not.toHaveBeenCalled();
  });

  it('submits trimmed names and a normalized email when creating a user', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    render(
      <UserFormModal
        {...defaultProps}
        onSubmit={onSubmit}
      />,
    );

    fillValidForm();

    fireEvent.click(screen.getByRole('button', { name: /create user/i }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        firstName: 'Amina',
        lastName: 'Moussa',
        email: 'amina@example.com',
        role: 'user',
        status: 'active',
        password: 'StrongPass123!',
      });
    });
  });

  it('allows editing without entering a new password', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    const user = {
      _id: 'user-2',
      firstName: 'Amina',
      lastName: 'Moussa',
      email: 'amina@example.com',
      role: 'user',
      status: 'active',
    };

    render(
      <UserFormModal
        {...defaultProps}
        user={user}
        onSubmit={onSubmit}
      />,
    );

    expect(screen.getByText('Edit user')).toBeInTheDocument();
    expect(screen.getByLabelText(/^Password/)).not.toBeRequired();

    fireEvent.change(screen.getByLabelText('First name'), {
      target: { value: 'Amina Updated' },
    });

    fireEvent.click(screen.getByRole('button', { name: /save changes/i }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        firstName: 'Amina Updated',
        lastName: 'Moussa',
        email: 'amina@example.com',
        role: 'user',
        status: 'active',
      });
    });
  });

  it('prevents an administrator from changing their own role and status', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    const admin = {
      _id: 'admin-1',
      firstName: 'Bilan',
      lastName: 'Toudou',
      email: 'bilan@example.com',
      role: 'admin',
      status: 'active',
    };

    render(
      <UserFormModal
        {...defaultProps}
        user={admin}
        onSubmit={onSubmit}
      />,
    );

    expect(screen.getByLabelText('Account role')).toBeDisabled();
    expect(screen.getByLabelText('Account status')).toBeDisabled();

    expect(
      screen.getByText(/cannot be changed from your own account/i),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /save changes/i }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        firstName: 'Bilan',
        lastName: 'Toudou',
        email: 'bilan@example.com',
        role: 'admin',
        status: 'active',
      });
    });
  });

  it('displays an API error', () => {
    render(
      <UserFormModal
        {...defaultProps}
        error="Email address already exists."
      />,
    );

    expect(
      screen.getByRole('alert'),
    ).toHaveTextContent('Email address already exists.');
  });

  it('disables form submission while saving', () => {
    render(
      <UserFormModal
        {...defaultProps}
        isSubmitting
      />,
    );

    expect(screen.getByRole('button', { name: /saving/i })).toBeDisabled();
    expect(screen.getByLabelText('First name')).toBeDisabled();
    expect(screen.getByRole('button', { name: /cancel/i })).toBeDisabled();
  });
});
