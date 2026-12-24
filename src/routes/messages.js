const router = require('express').Router();
const { rateLimit } = require('express-rate-limit');
const Message = require('../models/Message');
const HttpError = require('../utils/HttpError');
const pick = require('../utils/pick');
const validateId = require('../middleware/validateId');
const { requireAuth, requireRole } = require('../middleware/auth');

const FIELDS = ['name', 'email', 'subject', 'message'];
const staffOnly = [requireAuth, requireRole('admin', 'staff')];
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many messages, please try again later' },
});

router.param('id', validateId);

async function findMessage(id) {
  const message = await Message.findById(id);
  if (!message) throw new HttpError(404, 'Message not found');
  return message;
}

// Anyone can send a message; only staff can read or manage them.
router.post('/', limiter, async (req, res) => {
  const message = await Message.create(pick(req.body, FIELDS));
  res.status(201).json({ id: message.id });
});

router.get('/', staffOnly, async (req, res) => {
  res.json(await Message.find().sort({ createdAt: -1 }));
});

router.get('/:id', staffOnly, async (req, res) => {
  res.json(await findMessage(req.params.id));
});

router.put('/:id', staffOnly, async (req, res) => {
  const message = await findMessage(req.params.id);
  message.set(pick(req.body, FIELDS));
  await message.save();
  res.json(message);
});

router.delete('/:id', staffOnly, async (req, res) => {
  const message = await findMessage(req.params.id);
  await message.deleteOne();
  res.json({ deleted: true });
});

module.exports = router;
