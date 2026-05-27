const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const passport = require('passport');
const User = require('../models/User');

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!email || !password || !name) return res.status(400).json({ error: 'Missing fields' });
  try {
    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) return res.status(400).json({ error: 'User exists' });
    const hash = await bcrypt.hash(password, 10);
    const user = new User({ name, email: email.toLowerCase(), passwordHash: hash });
    await user.save();
    req.login(user, err => {
      if (err) return res.status(500).json({ error: 'Login after register failed' });
      res.json({ ok: true, user: { id: user._id, name: user.name, email: user.email } });
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/login', (req, res, next) => {
  passport.authenticate('local', (err, user, info) => {
    if (err) return next(err);
    if (!user) return res.status(400).json({ error: info && info.message ? info.message : 'Login failed' });
    req.login(user, err => {
      if (err) return next(err);
      res.json({ ok: true, user: { id: user._id, name: user.name, email: user.email } });
    });
  })(req, res, next);
});

router.post('/logout', (req, res) => {
  req.logout(() => {});
  req.session.destroy(() => res.json({ ok: true }));
});

module.exports = router;
