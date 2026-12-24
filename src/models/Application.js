const mongoose = require('mongoose');
const options = require('./base');

const applicationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    userName: { type: String, required: true },
    petId: { type: mongoose.Schema.Types.ObjectId, ref: 'Pet', required: true },
    // Snapshots, so history stays readable even if the pet record is deleted.
    petName: { type: String, required: true },
    petImage: { type: String, default: '' },
    housing: { type: String, required: true, trim: true, maxlength: 200 },
    reason: { type: String, required: true, trim: true, maxlength: 1000 },
    status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
  },
  options
);

// The database itself guarantees at most one pending application per pet.
applicationSchema.index({ petId: 1 }, { unique: true, partialFilterExpression: { status: 'Pending' } });

module.exports = mongoose.model('Application', applicationSchema);
