const mongoose = require('mongoose');

// Strip query operators such as { $ne: null } from user-supplied filters.
mongoose.set('sanitizeFilter', true);

async function connectDB(uri) {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  await Promise.all(Object.values(mongoose.models).map((model) => model.init())); // build indexes
  console.log('MongoDB connected:', mongoose.connection.name);
}

module.exports = connectDB;
