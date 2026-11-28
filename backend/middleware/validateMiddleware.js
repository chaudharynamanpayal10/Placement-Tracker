const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

function handleValidationErrors(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const errors = result.array().map((e) => ({
      field: e.path,
      msg: e.msg,
    }));
    return next(new ApiError(400, errors[0].msg, errors));
  }
  return next();
}

module.exports = handleValidationErrors;
