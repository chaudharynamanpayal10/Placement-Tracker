const express = require('express');
const {
  getOverview,
  getDepartmentWise,
  getCompanyWise,
} = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorize('officer', 'super_admin'));

router.get('/overview', getOverview);
router.get('/department-wise', getDepartmentWise);
router.get('/company-wise', getCompanyWise);

module.exports = router;
