const express = require('express');
const { body } = require('express-validator');
const {
  register,
  login,
  getMe,
  logout,
  changePassword,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { authLimiter } = require('../middleware/rateLimitMiddleware');
const handleValidationErrors = require('../middleware/validateMiddleware');

const router = express.Router();

router.post(
  '/register',
  authLimiter,
  [
    body('name').trim().isLength({ min: 2 }).withMessage('Full name is required (min 2 chars).'),
    body('email').isEmail().withMessage('Valid email address is required.'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters.'),
    body('phone').trim().isLength({ min: 10, max: 15 }).withMessage('Valid phone number is required.'),
    body('rollNumber').trim().notEmpty().withMessage('Roll number is required.'),
    body('branch').trim().notEmpty().withMessage('Branch is required.'),
    body('currentSemester').isInt({ min: 1, max: 8 }).withMessage('Semester must be 1 to 8.'),
    body('passingYear').isInt({ min: 2020, max: 2035 }).withMessage('Valid passing year required.'),
    handleValidationErrors,
  ],
  register
);

router.post(
  '/login',
  authLimiter,
  [
    body('email').isEmail().withMessage('Valid email address is required.'),
    body('password').notEmpty().withMessage('Password is required.'),
    handleValidationErrors,
  ],
  login
);

router.get('/me', protect, getMe);
router.post('/logout', protect, logout);
router.patch(
  '/change-password',
  protect,
  [
    body('currentPassword').notEmpty().withMessage('Current password is required.'),
    body('newPassword')
      .isLength({ min: 6 })
      .withMessage('New password must be at least 6 characters.'),
    handleValidationErrors,
  ],
  changePassword
);

module.exports = router;
