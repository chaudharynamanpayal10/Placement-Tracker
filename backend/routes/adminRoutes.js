const express = require('express');
const { body } = require('express-validator');
const {
  getUsers,
  createOfficer,
  toggleUserStatus,
  deleteUser,
  getDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  getSettings,
  updateSettings,
  getActivityLogs,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');
const handleValidationErrors = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect, authorize('super_admin'));

router.get('/users', getUsers);
router.post(
  '/users/officer',
  [
    body('name').trim().isLength({ min: 2 }).withMessage('Officer name is required.'),
    body('email').isEmail().withMessage('Valid email is required.'),
    body('phone').trim().isLength({ min: 10, max: 15 }).withMessage('Valid phone is required.'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters.'),
    handleValidationErrors,
  ],
  createOfficer
);
router.patch('/users/:id/status', toggleUserStatus);
router.delete('/users/:id', deleteUser);

router.get('/departments', getDepartments);
router.post(
  '/departments',
  [
    body('code').trim().notEmpty().withMessage('Branch code is required.'),
    body('name').trim().notEmpty().withMessage('Department name is required.'),
    handleValidationErrors,
  ],
  createDepartment
);
router.put('/departments/:id', updateDepartment);
router.delete('/departments/:id', deleteDepartment);

router.get('/settings', getSettings);
router.put('/settings', updateSettings);
router.get('/activity-logs', getActivityLogs);

module.exports = router;
