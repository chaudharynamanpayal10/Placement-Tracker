const express = require('express');
const { getPublicDepartments } = require('../controllers/adminController');

const router = express.Router();

router.get('/', getPublicDepartments);

module.exports = router;
