const express = require('express');
const router = express.Router();

const { getConnections, addConnection, removeConnection, syncConnection } = require('../controllers/cloudController');
const { protect }                                                          = require('../middleware/authMiddleware');
const { cloudRules, sanitizeBody, handleValidation }                       = require('../middleware/validator');

router.get('/',           protect, getConnections);
router.post('/',          protect, cloudRules, handleValidation, sanitizeBody, addConnection);
router.delete('/:id',     protect, removeConnection);
router.patch('/:id/sync', protect, syncConnection);

module.exports = router;