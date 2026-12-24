const router = require('express').Router();
const Followup = require('../models/Followup');
const Pet = require('../models/Pet');
const Log = require('../models/Log');
const HttpError = require('../utils/HttpError');
const validateId = require('../middleware/validateId');
const { requireAuth, requireRole } = require('../middleware/auth');

router.use(requireAuth, requireRole('admin', 'staff'));
router.param('id', validateId);

async function findFollowup(id) {
  const followup = await Followup.findById(id);
  if (!followup) throw new HttpError(404, 'Follow-up not found');
  return followup;
}

router.get('/', async (req, res) => {
  res.json(await Followup.find().sort({ createdAt: -1 }));
});

router.get('/:id', async (req, res) => {
  res.json(await findFollowup(req.params.id));
});

router.post('/', async (req, res) => {
  const { petId, note } = req.body || {};
  if (typeof petId !== 'string' || !/^[a-f\d]{24}$/i.test(petId)) throw new HttpError(400, 'Invalid petId');
  const pet = await Pet.findById(petId);
  if (!pet || pet.status !== 'Adopted') throw new HttpError(409, 'Follow-ups are only for adopted pets');
  const followup = await Followup.create({ petId: pet._id, petName: pet.name, note });
  await Log.add(`FOLLOW-UP: บันทึกการติดตาม ${pet.name}`);
  res.status(201).json(followup);
});

router.put('/:id', async (req, res) => {
  const followup = await findFollowup(req.params.id);
  followup.note = req.body?.note;
  await followup.save();
  res.json(followup);
});

router.delete('/:id', async (req, res) => {
  const followup = await findFollowup(req.params.id);
  await followup.deleteOne();
  res.json({ deleted: true });
});

module.exports = router;
