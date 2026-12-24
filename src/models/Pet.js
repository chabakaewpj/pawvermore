const mongoose = require('mongoose');
const options = require('./base');

const text = (max) => ({ type: String, required: true, trim: true, maxlength: max });

const petSchema = new mongoose.Schema(
  {
    name: text(80),
    type: { type: String, required: true, enum: ['Dog', 'Cat'] },
    breed: text(80),
    age: { type: Number, required: true, min: 0.1, max: 40 },
    gender: { type: String, required: true, enum: ['Male', 'Female'] },
    status: { type: String, enum: ['Available', 'Pending', 'Adopted'], default: 'Available' },
    health: text(200),
    vaccine: text(200),
    desc: text(1000),
    image: { ...text(600), match: [/^https?:\/\/[^\s"'<>]+$/i, 'image must be an http(s) URL'] },
  },
  options
);

module.exports = mongoose.model('Pet', petSchema);
