require('dotenv').config();
const mongoose = require('mongoose');
const Place = require('../models/Place');
const places = require('../data/places');

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/nawwar');
  await Place.deleteMany({});
  await Place.insertMany(places);
  console.log(`Seeded ${places.length} places.`);
  await mongoose.disconnect();
}
seed().catch(error => { console.error(error); process.exit(1); });
