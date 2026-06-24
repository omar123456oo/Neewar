const router = require('express').Router();
const Place = require('../models/Place');

router.post('/', async (req, res, next) => {
  try {
    const budget = Number(req.body.budget) || 2000;
    const maxHours = Number(req.body.hours) || 5;
    const places = await Place.find({ estimatedCost: { $lte: budget } }).sort({ rating: -1 }).lean();
    let cost = 0, minutes = 0;
    const plan = [];
    for (const place of places) {
      if (cost + place.estimatedCost <= budget && minutes + place.duration + place.travelTime <= maxHours * 60) {
        plan.push(place); cost += place.estimatedCost; minutes += place.duration + place.travelTime;
      }
      if (plan.length === 3) break;
    }
    res.json({ plan, totalCost: cost, totalMinutes: minutes, remaining: budget - cost });
  } catch (error) { next(error); }
});

router.post('/assistant', async (req, res, next) => {
  try {
    const text = String(req.body.message || '').toLowerCase();
    const amount = text.match(/\d+/)?.[0];
    const query = {};
    if (amount) query.estimatedCost = { $lte: Number(amount) };
    if (/romantic|wife|girlfriend|husband|date/.test(text)) query.moods = 'Romantic';
    if (/kid|children|family/.test(text)) query.features = 'Kids Friendly';
    if (/quiet|not crowded|relax/.test(text)) query.crowdedness = 'Low';
    if (/music|concert/.test(text)) query.subcategory = /music/.test(text) ? /music/i : /live/i;
    const suggestions = await Place.find(query).sort({ rating: -1 }).limit(3).lean();
    const intro = suggestions.length ? `I found ${suggestions.length} ideas that fit. ${amount ? `I kept them under ${amount} EGP. ` : ''}My first pick is ${suggestions[0].name}.` : 'That is a wonderfully specific mood, but I need a little more room. Try increasing your budget or distance.';
    res.json({ reply: intro, suggestions });
  } catch (error) { next(error); }
});

module.exports = router;
