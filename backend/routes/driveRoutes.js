const express = require('express');
const { body } = require('express-validator');
const {
  getDrives,
  getDriveById,
  createDrive,
  updateDrive,
  deleteDrive,
  checkDriveEligibilityController,
} = require('../controllers/driveController');
const { protect, authorize } = require('../middleware/authMiddleware');
const handleValidationErrors = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', getDrives);
router.get('/:id', getDriveById);
router.get('/:id/eligibility', authorize('student'), checkDriveEligibilityController);

const driveValidation = [
  body('company').notEmpty().withMessage('Company ID is required.'),
  body('jobRole').trim().notEmpty().withMessage('Job role is required.'),
  body('jobDescription').trim().notEmpty().withMessage('Job description is required.'),
  body('jobLocation').trim().notEmpty().withMessage('Job location is required.'),
  body('packageCTC').isFloat({ min: 0 }).withMessage('Package CTC must be non-negative.'),
  body('eligibility.eligibleBranches')
    .isArray({ min: 1 })
    .withMessage('At least one eligible branch is required.'),
  body('eligibility.passingYear').isInt({ min: 2020, max: 2035 }).withMessage('Valid passing year required.'),
  body('applicationDeadline').isISO8601().withMessage('Valid application deadline required.'),
  body('driveDate').isISO8601().withMessage('Valid drive date required.'),
  handleValidationErrors,
];

router.post('/', authorize('officer', 'super_admin'), driveValidation, createDrive);
router.put('/:id', authorize('officer', 'super_admin'), driveValidation, updateDrive);
router.delete('/:id', authorize('officer', 'super_admin'), deleteDrive);

module.exports = router;
