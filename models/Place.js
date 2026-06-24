const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  author: String,
  rating: { type: Number, min: 1, max: 5 },
  comment: String
}, { timestamps: true });

const placeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  tagline: String,
  category: { type: String, required: true },
  subcategory: String,
  city: { type: String, default: 'Cairo' },
  district: String,
  description: String,
  image: String,
  gallery: [String],
  rating: { type: Number, default: 4.5 },
  reviewCount: { type: Number, default: 0 },
  priceLevel: { type: String, enum: ['Very Low', 'Low', 'Medium', 'High', 'Luxury'] },
  estimatedCost: Number,
  distance: Number,
  travelTime: Number,
  duration: Number,
  openingHours: String,
  closingHours: String,
  phone: String,
  website: String,
  bestTime: String,
  recommendedAges: [String],
  recommendedFor: [String],
  moods: [String],
  features: [String],
  indoor: Boolean,
  outdoor: Boolean,
  crowdedness: { type: String, enum: ['Low', 'Moderate', 'Busy'], default: 'Moderate' },
  popularity: { type: Number, default: 75 },
  coordinates: { lat: Number, lng: Number },
  reviews: [reviewSchema]
}, { timestamps: true });

module.exports = mongoose.model('Place', placeSchema);
