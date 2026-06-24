const router = require('express').Router();
const Place = require('../models/Place');
const User = require('../models/User');
const auth = require('../middleware/auth');

const budgets = { 'Very Low': 200, Low: 500, Medium: 1000, High: 3000, Luxury: Infinity };
const ageBand = age => age < 18 ? 'Under 18' : age <= 30 ? '18–30' : age <= 55 ? '30–55' : 'Above 55';
function score(place, profile = {}) {
  let value = 45;
  const reasons = [];
  if (place.recommendedAges.includes(ageBand(profile.age || 25))) { value += 12; reasons.push('fits your age group'); }
  if (place.recommendedFor.includes(profile.relationshipStatus || 'Single')) { value += 12; reasons.push('great for your company'); }
  if (place.moods.includes(profile.mood)) { value += 14; reasons.push(`matches your ${profile.mood?.toLowerCase()} mood`); }
  if (place.estimatedCost <= budgets[profile.budget || 'Medium']) { value += 12; reasons.push('within your budget'); }
  if ((profile.favoriteCategories || []).includes(place.category)) { value += 8; reasons.push('one of your favorite categories'); }
  value += Math.round((place.rating - 4) * 5);
  return { score: Math.min(99, value), reasons: reasons.slice(0, 2) };
}

router.get('/', async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.category && req.query.category !== 'All') filter.category = req.query.category;
    if (req.query.search) filter.$or = [{ name: new RegExp(req.query.search, 'i') }, { district: new RegExp(req.query.search, 'i') }, { subcategory: new RegExp(req.query.search, 'i') }];
    if (req.query.indoor === 'true') filter.indoor = true;
    if (req.query.outdoor === 'true') filter.outdoor = true;
    if (req.query.openNow === 'true') {} // Opening times can be made timezone-aware in production.
    let places = await Place.find(filter).lean();
    if (req.query.maxDistance) places = places.filter(p => p.distance <= Number(req.query.maxDistance));
    if (req.query.budget) places = places.filter(p => p.estimatedCost <= budgets[req.query.budget]);
    const profile = req.query.profile ? JSON.parse(req.query.profile) : {};
    places = places.map(p => ({ ...p, match: score(p, profile) })).sort((a, b) => b.match.score - a.match.score);
    res.json(places);
  } catch (error) { next(error); }
});

router.get('/:id', async (req, res, next) => {
  try { const place = await Place.findById(req.params.id); place ? res.json(place) : res.status(404).json({ message: 'Place not found.' }); } catch (error) { next(error); }
});

router.post('/:id/favorite', auth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    const exists = user.favorites.some(id => id.toString() === req.params.id);
    exists ? user.favorites.pull(req.params.id) : user.favorites.push(req.params.id);
    await user.save();
    res.json({ favorite: !exists, favorites: user.favorites });
  } catch (error) { next(error); }
});

router.post('/:id/reviews', auth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    const place = await Place.findById(req.params.id);
    place.reviews.push({ user: user._id, author: user.fullName, rating: req.body.rating, comment: req.body.comment });
    place.reviewCount += 1;
    place.rating = Number(((place.rating * (place.reviewCount - 1) + Number(req.body.rating)) / place.reviewCount).toFixed(1));
    await place.save();
    res.status(201).json(place);
  } catch (error) { next(error); }
});

module.exports = router;
