// One-time setup: creates the first admin and loads the 20 starter pets into MongoDB.
// Safe to run again: it never overwrites or duplicates existing data.
const { mongoUri } = require('../src/config/env');
const mongoose = require('mongoose');
const connectDB = require('../src/config/db');
const User = require('../src/models/User');
const Pet = require('../src/models/Pet');
const Log = require('../src/models/Log');
const pets = require('./pets.seed.json');

async function seed() {
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';
  if (!email || password.length < 8) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (8+ characters) in .env');
  }

  await connectDB(mongoUri);

  if (await User.exists({ email })) {
    console.log(`User ${email} already exists, left unchanged`);
  } else {
    const passwordHash = await User.hashPassword(password);
    await User.create({ name: 'Admin Pawvermore', email, passwordHash, role: 'admin' });
    console.log(`Admin created: ${email}`);
  }

  if (await Pet.estimatedDocumentCount()) {
    console.log('Pets already present, skipping');
  } else {
    // Keep the original display order (the list is sorted newest first).
    const now = Date.now();
    const docs = pets.map((pet, i) => ({ ...pet, createdAt: new Date(now - i * 1000), updatedAt: new Date(now - i * 1000) }));
    await Pet.insertMany(docs, { timestamps: false });
    await Log.add(`SYSTEM INIT: โหลดข้อมูลเริ่มต้น ${pets.length} สัตว์เลี้ยงลงฐานข้อมูลเรียบร้อย`);
    console.log(`Inserted ${pets.length} pets`);
  }
}

seed()
  .catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
