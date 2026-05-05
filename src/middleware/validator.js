const { body, validationResult } = require('express-validator');
const xss = require('xss');

// Sanitize all string fields in request body
const sanitizeBody = (req, res, next) => {
  for (const key in req.body) {
    if (typeof req.body[key] === 'string') {
      req.body[key] = xss(req.body[key].trim());
    }
  }
  next();
};

// Check validation results and return first error
const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg });
  }
  next();
};

const registerRules = [
  body('name')
    .notEmpty().withMessage('Name is required')
    .isLength({ max: 60 }).withMessage('Name cannot exceed 60 characters'),
  body('email')
    .isEmail().withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
];

const loginRules = [
  body('email')
    .isEmail().withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required'),
];

const cloudRules = [
  body('provider')
    .isIn(['aws', 'azure', 'gcp'])
    .withMessage('Provider must be one of: aws, azure, gcp'),
  body('label')
    .notEmpty().withMessage('Connection label is required')
    .isLength({ max: 60 }).withMessage('Label cannot exceed 60 characters'),
];

module.exports = {
  sanitizeBody,
  handleValidation,
  registerRules,
  loginRules,
  cloudRules,
};