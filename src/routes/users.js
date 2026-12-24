const router = require('express').Router();
const mongoose = require('mongoose');
const User = require('../models/User');
const Application = require('../models/Application');
const Pet = require('../models/Pet');
const Log = require('../models/Log');
const HttpError = require('../utils/HttpError');
const pick = require('../utils/pick');
const validateId = require('../middleware/validateId');
const { requireAuth, requireRole } = require('../middleware/auth');

router.use(requireAuth);
router.param('id', validateId);

async function findUser(id) {
  const user = await User.findById(id);
  if (!user) throw new HttpError(404, 'User not found');
  return user;
}

router.get('/', requireRole('admin', 'staff'), async (req, res) => {
  res.json(await User.find().sort({ createdAt: 1 }));
});

router.get('/:id', requireRole('admin', 'staff'), async (req, res) => {
  res.json(await findUser(req.params.id));
});

// Only admins may change roles. Admins cannot change or delete themselves here,
// which also guarantees that at least one admin always remains.
router.put('/:id', requireRole('admin'), async (req, res) => {
  const user = await findUser(req.params.id);
  const data = pick(req.body, ['name', 'phone', 'address', 'role']);
  if (user._id.equals(req.user._id) && data.role && data.role !== user.role) {
    throw new HttpError(409, 'You cannot change your own role');
  }
  user.set(data);
  await user.save();
  await Log.add(`USER UPDATE: ${user.name} (${user.role})`);
  res.json(user);
});

router.delete('/:id', requireRole('admin'), async (req, res) => {
  const user = await findUser(req.params.id);
  if (user._id.equals(req.user._id)) throw new HttpError(409, 'You cannot delete your own account');

  const pending = await Application.find({ userId: user._id, status: 'Pending' });
  await Pet.updateMany(
    { _id: mongoose.trusted({ $in: pending.map((a) => a.petId) }), status: 'Pending' },
    { status: 'Available' }
  );
  await Application.deleteMany({ userId: user._id, status: 'Pending' });
  await user.deleteOne();
  await Log.add(`USER DELETE: ${user.name}`);
  res.json({ deleted: true });
});

module.exports = router;
