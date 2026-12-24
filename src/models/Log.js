const mongoose = require('mongoose');
const options = require('./base');

const logSchema = new mongoose.Schema({ action: { type: String, required: true } }, options);

logSchema.statics.add = function (action) {
  return this.create({ action }).catch((err) => console.error('Log failed:', err.message));
};

module.exports = mongoose.model('Log', logSchema);
