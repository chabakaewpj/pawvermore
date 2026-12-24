const router = require('express').Router();
const Application = require('../models/Application');
const Pet = require('../models/Pet');
const Log = require('../models/Log');
const HttpError = require('../utils/HttpError');
const pick = require('../utils/pick');
const validateId = require('../middleware/validateId');
const { requireAuth, isStaff } = require('../middleware/auth');

router.use(requireAuth);
router.param('id', validateId);

// Customers may only touch their own applications; staff may see all.
async function findAllowed(req) {
  const application = await Application.findById(req.params.id);
  if (!application || (!isStaff(req.user) && !application.userId.equals(req.user._id))) {
    throw new HttpError(404, 'Application not found');
  }
  return application;
}

const releasePet = (petId) => Pet.updateOne({ _id: petId, status: 'Pending' }, { status: 'Available' });

router.get('/', async (req, res) => {
  const filter = isStaff(req.user) ? {} : { userId: req.user._id };
  res.json(await Application.find(filter).sort({ createdAt: -1 }));
});

// "My applications" for any logged-in user, including staff.
router.get('/mine', async (req, res) => {
  res.json(await Application.find({ userId: req.user._id }).sort({ createdAt: -1 }));
});

router.get('/:id', async (req, res) => {
  res.json(await findAllowed(req));
});

router.post('/', async (req, res) => {
  const { petId } = req.body || {};
  if (typeof petId !== 'string' || !/^[a-f\d]{24}$/i.test(petId)) throw new HttpError(400, 'Invalid petId');

  const data = pick(req.body, ['housing', 'reason']);
  const draft = new Application({ ...data, userId: req.user._id, userName: req.user.name, petId, petName: '-' });
  await draft.validate(); // fail before touching the pet

  // Atomic: only one request can move the pet from Available to Pending.
  const pet = await Pet.findOneAndUpdate(
    { _id: petId, status: 'Available' },
    { status: 'Pending' },
    { returnDocument: 'after' }
  );
  if (!pet) throw new HttpError(409, 'This pet is no longer available');

  try {
    draft.petName = pet.name;
    draft.petImage = pet.image;
    await draft.save();
  } catch (err) {
    await releasePet(pet._id);
    throw err;
  }
  await Log.add(`APPLY: ${req.user.name} ยื่นคำขอรับเลี้ยง ${pet.name}`);
  res.status(201).json(draft);
});

// Owner: edit housing/reason while pending. Staff: approve or reject.
router.put('/:id', async (req, res) => {
  const application = await findAllowed(req);
  if (application.status !== 'Pending') throw new HttpError(409, 'This application has already been processed');

  const isOwner = application.userId.equals(req.user._id);
  const { status } = req.body || {};

  if (status !== undefined) {
    if (!isStaff(req.user)) throw new HttpError(403, 'Only staff can approve or reject');
    if (!['Approved', 'Rejected'].includes(status)) throw new HttpError(400, 'status must be Approved or Rejected');
    application.status = status;
    await application.save();
    await Pet.updateOne({ _id: application.petId }, { status: status === 'Approved' ? 'Adopted' : 'Available' });
    await Log.add(`APP ${status.toUpperCase()}: คำขอของ ${application.userName} (${application.petName})`);
  } else {
    if (!isOwner) throw new HttpError(403, 'Only the applicant can edit the application text');
    application.set(pick(req.body, ['housing', 'reason']));
    await application.save();
    await Log.add(`APP EDIT: ${application.userName} แก้ไขคำขอ ${application.petName}`);
  }
  res.json(application);
});

// Owner can cancel a pending application; admin can delete any record.
router.delete('/:id', async (req, res) => {
  const application = await findAllowed(req);
  const ownPending = application.userId.equals(req.user._id) && application.status === 'Pending';
  if (!ownPending && req.user.role !== 'admin') {
    throw new HttpError(403, 'Only pending applications can be cancelled');
  }
  await application.deleteOne();
  if (application.status === 'Pending') await releasePet(application.petId);
  await Log.add(`APP DELETE: ลบคำขอของ ${application.userName} (${application.petName})`);
  res.json({ deleted: true });
});

module.exports = router;
