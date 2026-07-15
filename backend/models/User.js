/**
 * User model for BoiGhor – supports Student / Public registration,
 * institution & area for future book-exchange matching.
 */
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add a name'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Please add an email'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please add a valid email'],
    },
    /**
     * Stored only as a bcrypt hash — never plain text.
     * Hashing protects users if the database is leaked: attackers cannot read real passwords.
     */
    password: {
      type: String,
      required: [true, 'Please add a password'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    userType: {
      type: String,
      required: [true, 'Please specify user type'],
      enum: {
        values: ['Student', 'Public'],
        message: 'userType must be Student or Public',
      },
    },
    /** Used to match users from the same school/college for exchanges */
    institution: {
      type: String,
      required: [true, 'Please add institution name'],
      trim: true,
      index: true,
    },
    /** Used to match users from the same locality for exchanges */
    area: {
      type: String,
      required: [true, 'Please add area name'],
      trim: true,
      index: true,
    },
    contactNumber: {
      type: String,
      required: [true, 'Please add contact number'],
      trim: true,
    },
    profilePicture: {
      type: String,
      default: '',
      trim: true,
    },
    /**
     * Role-based access: "admin" unlocks /api/admin/* via adminMiddleware.
     * Never accept role from public register/login body — set only via trusted ops.
     * Future: add "moderator" with scoped permissions.
     */
    role: {
      type: String,
      enum: {
        values: ['user', 'admin'],
        message: 'role must be user or admin',
      },
      default: 'user',
      index: true,
    },
    /** Account moderation — suspended users cannot use protected routes */
    isSuspended: {
      type: Boolean,
      default: false,
      index: true,
    },
    suspendedAt: {
      type: Date,
      default: null,
    },
    suspendedReason: {
      type: String,
      trim: true,
      default: '',
      maxlength: 500,
    },
    /**
     * Placeholder for book listings this user owns.
     * Future: replace with refs to a Book model, e.g.
     * [{ type: mongoose.Schema.Types.ObjectId, ref: 'Book' }]
     * and populate when returning profile or exchange listings.
     */
    uploadedBooks: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Book' }],
      default: [],
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform(_doc, ret) {
        delete ret.password;
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      transform(_doc, ret) {
        delete ret.password;
        return ret;
      },
    },
  }
);

/**
 * Before save: hash password if it was created or changed.
 * Skips re-hashing when updating unrelated profile fields (efficiency + avoids double-hash bugs).
 */
userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

/**
 * Instance method for login: compare plain password from request with stored hash.
 */
userSchema.methods.comparePassword = async function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
