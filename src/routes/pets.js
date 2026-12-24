const router = require('express').Router();
const Pet = require('../models/Pet');
const Application = require('../models/Application');
const Followup = require('../models/Followup');
const Log = require('../models/Log');
const HttpError = require('../utils/HttpError');
const pick = require('../utils/pick');
const validateId = require('../middleware/validateId');
const { requireAuth, requireRole } = require('../middleware/auth');

const FIELDS = ['name', 'type', 'breed', 'age', 'gender', 'status', 'health', 'vaccine', 'desc', 'image'];
const staffOnly = [requireAuth, requireRole('admin', 'staff')];

router.param('id', validateId);

async function findPet(id) {
  const pet = await Pet.findById(id);
  if (!pet) throw new HttpError(404, 'Pet not found');
  return pet;
}

router.get('/', async (req, res) => {
  res.json(await Pet.find().sort({ createdAt: -1, _id: 1 }));
});

router.get('/:id', async (req, res) => {
  res.json(await findPet(req.params.id));
});

router.post('/', staffOnly, async (req, res) => {
  const pet = await Pet.create(pick(req.body, FIELDS));
  await Log.add(`CREATE PET: เพิ่มสัตว์เลี้ยงใหม่ ${pet.name}`);
  res.status(201).json(pet);
});

router.put('/:id', staffOnly, async (req, res) => {
  const pet = await findPet(req.params.id);
  const data = pick(req.body, FIELDS);
  if (data.status && data.status !== pet.status) {
    if (await Application.exists({ petId: pet._id, status: 'Pending' })) {
      throw new HttpError(409, 'Approve or reject the pending application before changing the status');
    }
  }
  pet.set(data);
  await pet.save();
  await Log.add(`UPDATE PET: แก้ไขข้อมูล ${pet.name}`);
  res.json(pet);
});

router.delete('/:id', staffOnly, async (req, res) => {
  const pet = await findPet(req.params.id);
  await Application.updateMany({ petId: pet._id, status: 'Pending' }, { status: 'Rejected' });
  await Followup.deleteMany({ petId: pet._id });
  await pet.deleteOne();
  await Log.add(`DELETE PET: ลบข้อมูล ${pet.name}`);
  res.json({ deleted: true });
});

module.exports = router;
