const express = require('express');
const { body } = require('express-validator');
const {
  getAnnouncements,
  createAnnouncement,
  deleteAnnouncement,
} = require('../controllers/notificationController');
const { protect, authorize } = require('../middleware/authMiddleware');
const handleValidationErrors = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', getAnnouncements);
router.post(
  '/',
  authorize('officer', 'super_admin'),
  [
    body('title').trim().notEmpty().withMessage('Announcement title is required.'),
    body('content').trim().notEmpty().withMessage('Announcement content is required.'),
    body('priority')
      .optional()
      .isIn(['normal', 'important', 'urgent'])
      .withMessage('Invalid priority.'),
    handleValidationErrors,
  ],
  createAnnouncement
);
router.delete('/:id', authorize('officer', 'super_admin'), deleteAnnouncement);

module.exports = router;
