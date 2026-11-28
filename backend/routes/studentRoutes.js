const express = require('express');
const { body } = require('express-validator');
const {
  getMyProfile,
  updateMyProfile,
  uploadMyResume,
  downloadStudentResume,
  getStudentDashboard,
  getAllStudents,
  exportStudentsCsv,
  toggleStudentAccountStatus,
} = require('../controllers/studentController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { uploadResume } = require('../middleware/uploadMiddleware');
const handleValidationErrors = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);

// Student endpoints
router.get('/profile', authorize('student'), getMyProfile);
router.put(
  '/profile',
  authorize('student'),
  [
    body('cgpa').optional({ nullable: true }).isFloat({ min: 0, max: 10 }).withMessage('CGPA must be 0 to 10.'),
    body('tenthPercentage')
      .optional({ nullable: true })
      .isFloat({ min: 0, max: 100 })
      .withMessage('10th percentage must be 0 to 100.'),
    body('twelfthPercentage')
      .optional({ nullable: true })
      .isFloat({ min: 0, max: 100 })
      .withMessage('12th percentage must be 0 to 100.'),
    body('activeBacklogs')
      .optional()
      .isInt({ min: 0 })
      .withMessage('Active backlogs cannot be negative.'),
    body('totalBacklogs')
      .optional()
      .isInt({ min: 0 })
      .withMessage('Total backlogs cannot be negative.'),
    handleValidationErrors,
  ],
  updateMyProfile
);
router.post('/resume', authorize('student'), uploadResume.single('resume'), uploadMyResume);
router.get('/dashboard', authorize('student'), getStudentDashboard);

// Resume download (authorized owner student OR officer/super_admin)
router.get('/resume/:studentId', authorize('student', 'officer', 'super_admin'), downloadStudentResume);

// Officer & Super Admin endpoints
router.get('/', authorize('officer', 'super_admin'), getAllStudents);
router.get('/export/csv', authorize('officer', 'super_admin'), exportStudentsCsv);
router.patch('/:studentId/status', authorize('officer', 'super_admin'), toggleStudentAccountStatus);

module.exports = router;
