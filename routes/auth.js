const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const auth = require('../middleware/auth');

const tokenFor = user => jwt.sign({ id: user._id, email: user.email }, process.env.JWT_SECRET || 'development-secret', { expiresIn: '7d' });
const safeUser = user => { const data = user.toObject(); delete data.password; return data; };

router.post('/register', async (req, res, next) => {
  try {
    if (await User.findOne({ email: req.body.email })) return res.status(409).json({ message: 'An account already uses this email.' });
    const user = await User.create({ ...req.body, password: await bcrypt.hash(req.body.password, 12) });
    res.status(201).json({ token: tokenFor(user), user: safeUser(user) });
  } catch (error) { next(error); }
});

router.post('/login', async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user || !await bcrypt.compare(req.body.password, user.password)) return res.status(401).json({ message: 'Incorrect email or password.' });
    res.json({ token: tokenFor(user), user: safeUser(user) });
  } catch (error) { next(error); }
});

router.get('/me', auth, async (req, res, next) => {
  try { res.json(safeUser(await User.findById(req.user.id).populate('favorites'))); } catch (error) { next(error); }
});

router.patch('/me', auth, async (req, res, next) => {
  try {
    delete req.body.password; delete req.body.email;
    const user = await User.findByIdAndUpdate(req.user.id, req.body, { new: true, runValidators: true });
    res.json(safeUser(user));
  } catch (error) { next(error); }
});

module.exports = router;
