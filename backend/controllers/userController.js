/**
 * User auth & profile handlers — all async routes wrapped with express-async-handler
 * so thrown errors flow into the global error middleware.
 */
const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');

/**
 * @desc    Register a new user (Student or Public)
 * @route   POST /api/users/register
 * @access  Public
 */
const registerUser = asyncHandler(async (req, res) => {
  const {
    name,
    email,
    password,
    userType,
    institution,
    area,
    contactNumber,
    profilePicture,
  } = req.body;

  if (!name || !email || !password || !userType || !institution || !area || !contactNumber) {
    res.status(400);
    throw new Error(
      'Please provide name, email, password, userType, institution, area, and contactNumber'
    );
  }

  if (!['Student', 'Public'].includes(userType)) {
    res.status(400);
    throw new Error('userType must be Student or Public');
  }

  const exists = await User.findOne({ email: email.toLowerCase().trim() });
  if (exists) {
    res.status(400);
    throw new Error('Email already registered');
  }

  // role is never taken from the client — prevents privilege escalation on register
  const user = await User.create({
    name: name.trim(),
    email,
    password,
    userType,
    institution: institution.trim(),
    area: area.trim(),
    contactNumber: contactNumber.trim(),
    profilePicture: profilePicture ? String(profilePicture).trim() : '',
    role: 'user',
  });

  res.status(201).json({
    success: true,
    token: generateToken(user._id.toString()),
    user,
  });
});

/**
 * @desc    Login — returns JWT for Authorization header on later requests
 * @route   POST /api/users/login
 * @access  Public
 */
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error('Please provide email and password');
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!user) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  const match = await user.comparePassword(password);
  if (!match) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  if (user.isSuspended) {
    res.status(403);
    throw new Error('Account suspended. Contact support if you believe this is a mistake.');
  }

  res.json({
    success: true,
    token: generateToken(user._id.toString()),
    user: user.toJSON(),
  });
});

/**
 * @desc    Current user profile
 * @route   GET /api/users/profile
 * @access  Private (JWT)
 */
const getUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  res.json({ success: true, user });
});

/**
 * @desc    Update profile fields + optional password change
 * @route   PUT /api/users/profile
 * @access  Private
 *
 * Body (all optional except password change pair):
 * name, institution, area, contactNumber, profilePicture,
 * currentPassword + newPassword (both required together to change password)
 */
const updateUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  const {
    name,
    institution,
    area,
    contactNumber,
    profilePicture,
    currentPassword,
    newPassword,
  } = req.body;

  if (name !== undefined) user.name = String(name).trim();
  if (institution !== undefined) user.institution = String(institution).trim();
  if (area !== undefined) user.area = String(area).trim();
  if (contactNumber !== undefined) user.contactNumber = String(contactNumber).trim();
  if (profilePicture !== undefined) user.profilePicture = String(profilePicture).trim();

  const wantsPasswordChange = currentPassword !== undefined || newPassword !== undefined;
  if (wantsPasswordChange) {
    if (!currentPassword || !newPassword) {
      res.status(400);
      throw new Error('To change password, send both currentPassword and newPassword');
    }
    const ok = await user.comparePassword(currentPassword);
    if (!ok) {
      res.status(400);
      throw new Error('Current password is incorrect');
    }
    if (String(newPassword).length < 6) {
      res.status(400);
      throw new Error('New password must be at least 6 characters');
    }
    user.password = newPassword;
  }

  const updated = await user.save();

  res.json({
    success: true,
    user: updated,
  });
});

/**
 * @desc    Book ids linked on the user document (denormalized for quick profile views)
 * @route   GET /api/users/my-books
 * @access  Private
 *
 * Full book documents (with populate) live at GET /api/books/my/books
 */
const getMyUploadedBooks = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('uploadedBooks');
  res.json({
    success: true,
    uploadedBooks: user.uploadedBooks,
    message: 'For full book listings with owner populate, use GET /api/books/my/books',
  });
});

/**
 * @desc    Logout (JWT is stateless — client must discard the token)
 * @route   POST /api/users/logout
 * @access  Private
 *
 * There is no server-side session to destroy unless you add a token blacklist (Redis).
 * This endpoint is useful for consistent API design and future refresh-token revocation.
 */
const logoutUser = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    message: 'Logged out. Remove the JWT from client storage (memory/localStorage).',
  });
});

/**
 * Example protected route handler — demonstrates req.user is set after `protect`
 */
const protectedDemo = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    message: 'This response proves your JWT was accepted.',
    user: {
      id: req.user._id,
      email: req.user.email,
      userType: req.user.userType,
    },
  });
});

module.exports = {
  registerUser,
  loginUser,
  getUserProfile,
  updateUserProfile,
  getMyUploadedBooks,
  logoutUser,
  protectedDemo,
};
