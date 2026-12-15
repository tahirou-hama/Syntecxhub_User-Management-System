import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: [true, 'First name is required.'],
      trim: true,
      minlength: [2, 'First name must contain at least 2 characters.'],
      maxlength: [50, 'First name cannot exceed 50 characters.'],
    },

    lastName: {
      type: String,
      required: [true, 'Last name is required.'],
      trim: true,
      minlength: [2, 'Last name must contain at least 2 characters.'],
      maxlength: [50, 'Last name cannot exceed 50 characters.'],
    },

    email: {
      type: String,
      required: [true, 'Email address is required.'],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: [254, 'Email address is too long.'],
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'Please provide a valid email address.',
      ],
    },

    password: {
      type: String,
      required: [true, 'Password is required.'],
      minlength: [8, 'Password must contain at least 8 characters.'],
      select: false,
    },

    role: {
      type: String,
      enum: {
        values: ['user', 'admin'],
        message: 'Role must be either user or admin.',
      },
      default: 'user',
    },

    status: {
      type: String,
      enum: {
        values: ['active', 'inactive', 'suspended'],
        message: 'Invalid account status.',
      },
      default: 'active',
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Hash passwords before saving new or modified passwords.
userSchema.pre('save', async function () {
  if (!this.isModified('password')) {
    return;
  }

  this.password = await bcrypt.hash(this.password, 12);
});

// Compare a candidate password with the stored hash.
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Support efficient role and status filtering.
userSchema.index({ role: 1, status: 1 });

const User = mongoose.model('User', userSchema);

export default User;
