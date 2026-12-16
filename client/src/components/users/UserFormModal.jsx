import { useState } from 'react';
import { X, UserPlus, Save, LoaderCircle } from 'lucide-react';

const initialFormData = {
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  role: 'user',
  status: 'active',
};

function UserFormModal({
  user = null,
  currentUserId,
  onSubmit,
  onClose,
  isSubmitting = false,
  error = '',
}) {
  const isEditing = Boolean(user);
  const isEditingSelf = isEditing && user._id === currentUserId;

  const [formData, setFormData] = useState(() => ({
    ...initialFormData,
    ...(user
      ? {
          firstName: user.firstName || '',
          lastName: user.lastName || '',
          email: user.email || '',
          role: user.role || 'user',
          status: user.status || 'active',
        }
      : {}),
  }));

  const [validationErrors, setValidationErrors] = useState({});

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setValidationErrors((previous) => ({
      ...previous,
      [name]: '',
    }));
  };

  const validateForm = () => {
    const errors = {};

    const firstName = formData.firstName.trim();
    const lastName = formData.lastName.trim();
    const email = formData.email.trim();

    if (firstName.length < 2 || firstName.length > 50) {
      errors.firstName = 'First name must contain 2–50 characters.';
    }

    if (lastName.length < 2 || lastName.length > 50) {
      errors.lastName = 'Last name must contain 2–50 characters.';
    }

    if (!email || email.length > 254) {
      errors.email = 'Email is required and must not exceed 254 characters.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!isEditing && !formData.password) {
      errors.password = 'Password is required when creating a user.';
    } else if (
      formData.password &&
      (formData.password.length < 8 || formData.password.length > 128)
    ) {
      errors.password = 'Password must contain 8–128 characters.';
    }

    if (!['user', 'admin'].includes(formData.role)) {
      errors.role = 'Please select a valid role.';
    }

    if (!['active', 'inactive', 'suspended'].includes(formData.status)) {
      errors.status = 'Please select a valid account status.';
    }

    setValidationErrors(errors);

    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validateForm() || isSubmitting) {
      return;
    }

    const payload = {
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      email: formData.email.trim().toLowerCase(),
      role: isEditingSelf ? 'admin' : formData.role,
      status: isEditingSelf ? 'active' : formData.status,
    };

    if (formData.password) {
      payload.password = formData.password;
    }

    await onSubmit(payload);
  };

  const inputClass = (field) =>
    `w-full rounded-xl border bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 ${
      validationErrors[field] ? 'border-red-400' : 'border-slate-200'
    }`;

  const selectClass =
    'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500';

  const fieldLabelClass =
    'mb-2 block text-sm font-medium text-slate-700';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) {
          onClose();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-form-title"
        className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              {isEditing ? <Save size={21} /> : <UserPlus size={21} />}
            </div>

            <div>
              <h2
                id="user-form-title"
                className="text-lg font-bold text-slate-900"
              >
                {isEditing ? 'Edit user' : 'Create new user'}
              </h2>
              <p className="mt-0.5 text-sm text-slate-500">
                {isEditing
                  ? 'Update the user account information.'
                  : 'Add a new account to your organization.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close form"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="max-h-[65vh] space-y-5 overflow-y-auto px-6 py-6">
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="firstName" className={fieldLabelClass}>
                  First name
                </label>
                <input
                  id="firstName"
                  name="firstName"
                  type="text"
                  autoComplete="given-name"
                  maxLength={50}
                  required
                  value={formData.firstName}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  placeholder="Enter first name"
                  className={inputClass('firstName')}
                />
                {validationErrors.firstName && (
                  <p className="mt-1.5 text-xs text-red-600">
                    {validationErrors.firstName}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="lastName" className={fieldLabelClass}>
                  Last name
                </label>
                <input
                  id="lastName"
                  name="lastName"
                  type="text"
                  autoComplete="family-name"
                  maxLength={50}
                  required
                  value={formData.lastName}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  placeholder="Enter last name"
                  className={inputClass('lastName')}
                />
                {validationErrors.lastName && (
                  <p className="mt-1.5 text-xs text-red-600">
                    {validationErrors.lastName}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="email" className={fieldLabelClass}>
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                maxLength={254}
                required
                value={formData.email}
                onChange={handleChange}
                disabled={isSubmitting}
                placeholder="name@example.com"
                className={inputClass('email')}
              />
              {validationErrors.email && (
                <p className="mt-1.5 text-xs text-red-600">
                  {validationErrors.email}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="password" className={fieldLabelClass}>
                Password {isEditing && '(optional)'}
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete={isEditing ? 'new-password' : 'new-password'}
                minLength={8}
                maxLength={128}
                required={!isEditing}
                value={formData.password}
                onChange={handleChange}
                disabled={isSubmitting}
                placeholder={
                  isEditing
                    ? 'Leave blank to keep the current password'
                    : 'Enter a password (8–128 characters)'
                }
                className={inputClass('password')}
              />
              {validationErrors.password && (
                <p className="mt-1.5 text-xs text-red-600">
                  {validationErrors.password}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="role" className={fieldLabelClass}>
                  Account role
                </label>
                <select
                  id="role"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  disabled={isSubmitting || isEditingSelf}
                  className={selectClass}
                >
                  <option value="user">User</option>
                  <option value="admin">Administrator</option>
                </select>
                {validationErrors.role && (
                  <p className="mt-1.5 text-xs text-red-600">
                    {validationErrors.role}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="status" className={fieldLabelClass}>
                  Account status
                </label>
                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  disabled={isSubmitting || isEditingSelf}
                  className={selectClass}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="suspended">Suspended</option>
                </select>
                {validationErrors.status && (
                  <p className="mt-1.5 text-xs text-red-600">
                    {validationErrors.status}
                  </p>
                )}
              </div>
            </div>

            {isEditingSelf && (
              <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
                Your administrator role and active account status cannot be
                changed from your own account.
              </p>
            )}
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50 px-6 py-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <LoaderCircle size={17} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={17} />
                  {isEditing ? 'Save changes' : 'Create user'}
                </>
              )}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default UserFormModal;
