const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const options = require('./base');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 150,
      match: [/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/, 'email is not valid'],
    },
    phone: { type: String, trim: true, default: '', match: [/^$|^[0-9+\- ]{9,20}$/, 'phone is not valid'] },
    address: { type: String, trim: true, maxlength: 300, default: '' },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['customer', 'staff', 'admin'], default: 'customer' },
  },
  options
);

userSchema.statics.hashPassword = (password) => bcrypt.hash(password, 12);
userSchema.methods.checkPassword = function (password) {
  return bcrypt.compare(password, this.passwordHash);
};

module.exports = mongoose.model('User', userSchema);
