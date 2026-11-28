const express = require('express');
const { body } = require('express-validator');
const {
  applyToDrive,
  getMyApplications,
  getAllApplications,
  updateApplicationStatus,
} = require('../controllers/applicationController');
const { APPLICATION_STATUSES } = require('../models/Application');
const { protect, authorize } = require('../middleware/authMiddleware');
const handleValidationErrors = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);

router.get('/my-applications', authorize('student'), getMyApplications);
router.post('/:driveId', authorize('student'), applyToDrive);

router.get('/', authorize('officer', 'super_admin'), getAllApplications);
router.patch(
  '/:id/status',
  authorize('officer', 'super_admin'),
  [
    body('status').isIn(APPLICATION_STATUSES).withMessage('Invalid application status.'),
    handleValidationErrors,
  ],
  updateApplicationStatus
);

module.exports = router;
