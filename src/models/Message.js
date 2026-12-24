const mongoose = require('mongoose');
const options = require('./base');

const messageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
      match: [/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/, 'email is not valid'],
    },
    subject: { type: String, required: true, trim: true, maxlength: 150 },
    message: { type: String, required: true, trim: true, maxlength: 2000 },
  },
  options
);

module.exports = mongoose.model('Message', messageSchema);
