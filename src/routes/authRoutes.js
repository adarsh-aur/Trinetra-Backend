const express = require('express');
const router = express.Router();

const { register, login, getMe } = require('../controllers/authController');
const { protect }                 = require('../middleware/authMiddleware');
const { authLimiter }             = require('../middleware/rateLimiter');
const { registerRules, loginRules, sanitizeBody, handleValidation } = require('../middleware/validator');

router.post('/register', authLimiter, registerRules, handleValidation, sanitizeBody, register);
router.post('/login',    authLimiter, loginRules,    handleValidation, sanitizeBody, login);
router.get('/me',        protect, getMe);

module.exports = router;