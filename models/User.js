const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  age: { type: Number, min: 13, max: 100, default: 25 },
  gender: { type: String, enum: ['Male', 'Female'], default: 'Male' },
  dateOfBirth: Date,
  country: { type: String, default: 'Egypt' },
  city: { type: String, default: 'Cairo' },
  relationshipStatus: { type: String, enum: ['Single', 'Dating', 'Engaged', 'Married', 'Married with Children'], default: 'Single' },
  preferredRadius: { type: Number, default: 10 },
  preferredLanguage: { type: String, default: 'English' },
  budget: { type: String, enum: ['Very Low', 'Low', 'Medium', 'High', 'Luxury'], default: 'Medium' },
  mood: { type: String, default: 'Friends Gathering' },
  favoriteCategories: [String],
  location: { lat: Number, lng: Number },
  favorites: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Place' }]
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
