// const express = require('express');
// const router = express.Router();

// const { getSummary, getNodes, getNode, getAlerts, getMetrics } = require('../controllers/dashboardController');
// const { protect } = require('../middleware/authMiddleware');

// router.get('/summary',        protect, getSummary);
// router.get('/nodes',          protect, getNodes);
// router.get('/nodes/:nodeId',  protect, getNode);
// router.get('/alerts',         protect, getAlerts);
// router.get('/metrics',        protect, getMetrics);

// module.exports = router;

const express = require('express');
const router = express.Router();

const {
  getGraph,
  getGraphSummary,
  getNodeDetail,
  getStatus,
} = require('../controllers/graphController');

const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getGraph);

router.get('/summary', protect, getGraphSummary);

router.get('/nodes/:nodeId', protect, getNodeDetail);

router.get('/status', protect, getStatus);

module.exports = router;