const express = require('express');
const { body } = require('express-validator');
const {
  getCompanies,
  getCompanyById,
  createCompany,
  updateCompany,
  deleteCompany,
} = require('../controllers/companyController');
const { protect, authorize } = require('../middleware/authMiddleware');
const handleValidationErrors = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', getCompanies);
router.get('/:id', getCompanyById);

const companyRules = [
  body('name').trim().notEmpty().withMessage('Company name is required.'),
  body('industry').trim().notEmpty().withMessage('Industry is required.'),
  body('location').trim().notEmpty().withMessage('Location is required.'),
  body('description').trim().notEmpty().withMessage('Description is required.'),
  handleValidationErrors,
];

router.post('/', authorize('officer', 'super_admin'), companyRules, createCompany);
router.put('/:id', authorize('officer', 'super_admin'), companyRules, updateCompany);
router.delete('/:id', authorize('officer', 'super_admin'), deleteCompany);

module.exports = router;
