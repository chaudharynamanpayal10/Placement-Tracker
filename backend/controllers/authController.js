const jwt = require('jsonwebtoken');
const config = require('../config/env');
const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const SystemSetting = require('../models/SystemSetting');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

function signToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });
}

function formatUserResponse(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    isActive: user.isActive,
    lastLogin: user.lastLogin,
    createdAt: user.createdAt,
  };
}

const register = asyncHandler(async (req, res) => {
  const settings = await SystemSetting.findOne({ key: 'global' });
  if (settings && settings.allowRegistrations === false) {
    throw new ApiError(403, 'Student self-registration is currently disabled by the administrator.');
  }

  const { name, email, password, phone, rollNumber, branch, currentSemester, passingYear } = req.body;

  const normalizedEmail = String(email).trim().toLowerCase();
  const normalizedRoll = String(rollNumber).trim().toUpperCase();

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw new ApiError(409, 'An account with this email address already exists.');
  }

  const existingProfile = await StudentProfile.findOne({ rollNumber: normalizedRoll });
  if (existingProfile) {
    throw new ApiError(409, 'A student with this roll number is already registered.');
  }

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password,
    phone: phone.trim(),
    role: 'student',
    lastLogin: new Date(),
  });

  try {
    await StudentProfile.create({
      user: user._id,
      rollNumber: normalizedRoll,
      branch: String(branch).trim().toUpperCase(),
      currentSemester: Number(currentSemester),
      passingYear: Number(passingYear),
    });
  } catch (err) {
    await User.findByIdAndDelete(user._id);
    throw err;
  }

  const token = signToken(user);

  res.status(201).json({
    success: true,
    message: 'Student registered successfully.',
    token,
    user: formatUserResponse(user),
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = String(email).trim().toLowerCase();

  const user = await User.findOne({ email: normalizedEmail }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been suspended. Please contact the Placement Cell.');
  }

  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  const token = signToken(user);

  res.json({
    success: true,
    token,
    user: formatUserResponse(user),
  });
});

const getMe = asyncHandler(async (req, res) => {
  let profile = null;
  if (req.user.role === 'student') {
    profile = await StudentProfile.findOne({ user: req.user._id });
  }
  res.json({
    success: true,
    user: formatUserResponse(req.user),
    profile,
  });
});

const logout = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    message: 'Logged out successfully.',
  });
});

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new ApiError(400, 'Current password is incorrect.');
  }

  user.password = newPassword;
  await user.save();

  const token = signToken(user);

  res.json({
    success: true,
    message: 'Password updated successfully.',
    token,
  });
});

module.exports = { register, login, getMe, logout, changePassword };
