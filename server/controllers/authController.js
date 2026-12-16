const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const { asyncHandler, isValidEmail, createError } = require('../middleware/validateMiddleware');

const formatUserResponse = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone || '',
  address: user.address || { street: '', city: '', state: '', postalCode: '' },
  preferences: user.preferences || { orderUpdates: true, newsletter: false },
  createdAt: user.createdAt,
});

// @desc    Register a new customer account
// @route   POST /api/auth/register
// @access  Public
const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || String(name).trim().length < 2) {
    throw createError('Full name must be at least 2 characters.', 400);
  }
  if (!isValidEmail(email)) {
    throw createError('Please provide a valid email address.', 400);
  }
  if (!password || String(password).length < 6) {
    throw createError('Password must be at least 6 characters long.', 400);
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw createError('An account with this email already exists.', 409);
  }

  const user = await User.create({
    name: String(name).trim(),
    email: normalizedEmail,
    password: String(password),
    role: 'customer',
  });

  const token = generateToken(user._id, user.role);

  res.status(201).json({
    success: true,
    message: 'Account created successfully.',
    token,
    user: formatUserResponse(user),
  });
});

// @desc    Authenticate user and return JWT
// @route   POST /api/auth/login
// @access  Public
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!isValidEmail(email) || !password) {
    throw createError('Please provide both a valid email and password.', 400);
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select('+password');

  if (!user || !(await user.matchPassword(String(password)))) {
    throw createError('Invalid email or password.', 401);
  }

  const token = generateToken(user._id, user.role);

  res.status(200).json({
    success: true,
    message: 'Logged in successfully.',
    token,
    user: formatUserResponse(user),
  });
});

// @desc    Get current authenticated user
// @route   GET /api/auth/me
// @access  Private
const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: formatUserResponse(req.user),
  });
});

// @desc    Update current user profile
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  if (!user) {
    throw createError('User not found.', 404);
  }

  const { name, phone, address, preferences, currentPassword, newPassword } = req.body;

  if (name !== undefined) {
    if (String(name).trim().length < 2) {
      throw createError('Name must be at least 2 characters.', 400);
    }
    user.name = String(name).trim();
  }

  if (phone !== undefined) {
    user.phone = String(phone).trim();
  }

  if (address && typeof address === 'object') {
    user.address = {
      street: address.street !== undefined ? String(address.street).trim() : user.address?.street || '',
      city: address.city !== undefined ? String(address.city).trim() : user.address?.city || '',
      state: address.state !== undefined ? String(address.state).trim() : user.address?.state || '',
      postalCode: address.postalCode !== undefined ? String(address.postalCode).trim() : user.address?.postalCode || '',
    };
  }

  if (preferences && typeof preferences === 'object') {
    user.preferences = {
      orderUpdates:
        preferences.orderUpdates !== undefined
          ? Boolean(preferences.orderUpdates)
          : user.preferences?.orderUpdates ?? true,
      newsletter:
        preferences.newsletter !== undefined
          ? Boolean(preferences.newsletter)
          : user.preferences?.newsletter ?? false,
    };
  }

  if (newPassword) {
    if (!currentPassword) {
      throw createError('Please enter your current password to set a new password.', 400);
    }
    const isMatch = await user.matchPassword(String(currentPassword));
    if (!isMatch) {
      throw createError('Current password is incorrect.', 400);
    }
    if (String(newPassword).length < 6) {
      throw createError('New password must be at least 6 characters long.', 400);
    }
    user.password = String(newPassword);
  }

  const updatedUser = await user.save();

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    user: formatUserResponse(updatedUser),
  });
});

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
};
