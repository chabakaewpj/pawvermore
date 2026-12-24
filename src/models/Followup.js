const mongoose = require('mongoose');
const options = require('./base');

const followupSchema = new mongoose.Schema(
  {
    petId: { type: mongoose.Schema.Types.ObjectId, ref: 'Pet', required: true },
    petName: { type: String, required: true },
    note: { type: String, required: true, trim: true, maxlength: 1000 },
  },
  options
);

module.exports = mongoose.model('Followup', followupSchema);
