const allowedFields = [
  'firstName',
  'lastName',
  'email',
  'password',
  'role',
  'status',
];

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateUser = (req, res, next, isUpdate = false) => {
  const body = req.body;

  if (
    !body ||
    typeof body !== 'object' ||
    Array.isArray(body)
  ) {
    return res.status(400).json({
      success: false,
      message: 'Request body must be a valid object.',
    });
  }

  const errors = [];
  const fields = Object.keys(body);

  const unexpectedFields = fields.filter(
    (field) => !allowedFields.includes(field)
  );

  if (unexpectedFields.length > 0) {
    errors.push(
      `Unexpected field(s): ${unexpectedFields.join(', ')}.`
    );
  }

  if (isUpdate && fields.length === 0) {
    errors.push('At least one field must be provided for an update.');
  }

  const requiredFields = isUpdate
    ? []
    : ['firstName', 'lastName', 'email', 'password'];

  for (const field of requiredFields) {
    if (
      typeof body[field] !== 'string' ||
      !body[field].trim()
    ) {
      errors.push(`${field} is required.`);
    }
  }

  if (
    Object.hasOwn(body, 'firstName') &&
    (
      typeof body.firstName !== 'string' ||
      body.firstName.trim().length < 2 ||
      body.firstName.trim().length > 50
    )
  ) {
    errors.push('First name must contain between 2 and 50 characters.');
  }

  if (
    Object.hasOwn(body, 'lastName') &&
    (
      typeof body.lastName !== 'string' ||
      body.lastName.trim().length < 2 ||
      body.lastName.trim().length > 50
    )
  ) {
    errors.push('Last name must contain between 2 and 50 characters.');
  }

  if (Object.hasOwn(body, 'email')) {
    if (
      typeof body.email !== 'string' ||
      body.email.trim().length > 254 ||
      !emailPattern.test(body.email.trim())
    ) {
      errors.push('Please provide a valid email address.');
    }
  }

  if (Object.hasOwn(body, 'password')) {
    if (
      typeof body.password !== 'string' ||
      body.password.length < 8 ||
      body.password.length > 128
    ) {
      errors.push('Password must contain between 8 and 128 characters.');
    }
  }

  if (
    Object.hasOwn(body, 'role') &&
    !['user', 'admin'].includes(body.role)
  ) {
    errors.push('Role must be either user or admin.');
  }

  if (
    Object.hasOwn(body, 'status') &&
    !['active', 'inactive', 'suspended'].includes(body.status)
  ) {
    errors.push('Status must be active, inactive, or suspended.');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'User validation failed.',
      errors,
    });
  }

  req.body = Object.fromEntries(
    Object.entries(body).map(([field, value]) => [
      field,
      typeof value === 'string' && field !== 'password'
        ? (
            field === 'email'
              ? value.trim().toLowerCase()
              : value.trim()
          )
        : value,
    ])
  );

  next();
};

export const validateCreateUser = (req, res, next) => {
  return validateUser(req, res, next);
};

export const validateUpdateUser = (req, res, next) => {
  return validateUser(req, res, next, true);
};
