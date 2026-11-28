const jwt = require('jsonwebtoken');
const config = require('../config/env');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const protect = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    throw new ApiError(401, 'Authentication required. Please log in.');
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    throw new ApiError(401, 'Invalid authentication token.');
  }

  let decoded;
  try {
    decoded = jwt.verify(token, config.jwtSecret);
  } catch (err) {
    throw new ApiError(401, 'Session expired or invalid token. Please log in again.');
  }

  const user = await User.findById(decoded.id);
  if (!user) {
    throw new ApiError(401, 'User account no longer exists.');
  }
  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been suspended. Contact the Placement Cell.');
  }

  if (user.passwordChangedAt && decoded.iat) {
    const changedTs = Math.floor(user.passwordChangedAt.getTime() / 1000);
    if (decoded.iat < changedTs) {
      throw new ApiError(401, 'Password recently changed. Please log in again.');
    }
  }

  req.user = user;
  next();
});

const authorize = (...allowedRoles) => (req, res, next) => {
  if (!req.user || !allowedRoles.includes(req.user.role)) {
    return next(
      new ApiError(403, 'Access denied. You do not have permission to perform this action.')
    );
  }
  return next();
};

module.exports = { protect, authorize };
