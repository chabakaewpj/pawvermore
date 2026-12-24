const router = require('express').Router();
const mongoose = require('mongoose');
const User = require('../models/User');
const Log = require('../models/Log');
const { requireAuth, requireRole } = require('../middleware/auth');

router.get('/health', (req, res) => {
  const up = mongoose.connection.readyState === 1;
  res.status(up ? 200 : 503).json({ status: up ? 'ok' : 'database unavailable' });
});

// Public home-page counter (a number only, no personal data).
router.get('/stats', async (req, res) => {
  res.json({ members: await User.countDocuments() });
});

router.get('/logs', requireAuth, requireRole('admin', 'staff'), async (req, res) => {
  res.json(await Log.find().sort({ createdAt: -1 }).limit(20));
});

module.exports = router;
