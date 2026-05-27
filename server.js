require('dotenv').config();
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const bcrypt = require('bcrypt');
const cors = require('cors');

const User = require('./models/User');

const app = express();
const PORT = process.env.PORT || 3000;

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/surprise_planner', {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => console.log('MongoDB connected'))
.catch(err => console.error('MongoDB connection error', err));

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Sessions
app.use(session({
  secret: process.env.SESSION_SECRET || 'devsecret',
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({ mongoUrl: process.env.MONGODB_URI || 'mongodb://localhost:27017/surprise_planner' })
}));

// Passport
app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy({ usernameField: 'email' }, async (email, password, done) => {
  try {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return done(null, false, { message: 'Incorrect email.' });
    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) return done(null, false, { message: 'Incorrect password.' });
    return done(null, user);
  } catch (err) {
    return done(err);
  }
}));

passport.serializeUser((user, done) => done(null, user.id));
passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id).select('-passwordHash');
    done(null, user);
  } catch (err) {
    done(err);
  }
});

// Static frontend
app.use(express.static(path.join(__dirname, 'public')));
// Serve photos directory so images in `/photos/...` are accessible
app.use('/photos', express.static(path.join(__dirname, 'photos')));

// Serve renamed packages page at /packages
app.get('/packages', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'eventpackages.html'));
});

// Routes
app.use('/auth', require('./routes/auth'));
app.use('/api', require('./routes/api'));
app.use('/', require('./routes/web'));

// Seed route for packages (for development/testing)
app.get('/__seed', async (req, res) => {
  const Package = require('./models/Package');
  const count = await Package.countDocuments();
  if (count === 0) {
    await Package.insertMany([
      {
        title: 'Birthday Surprise Deluxe',
        price: 150,
        short: 'Balloon arches, cake stand, and table styling',
        images: ['/photos/birthday_decoration.jpg'],
        eventTypes: ['birthday']
      },
      {
        title: 'Romantic Proposal Setup',
        price: 499,
        short: 'Lights, rose petals and proposal signage',
        images: ['/photos/proposal_light_work.jpg'],
        eventTypes: ['engagement','wedding']
      },
      {
        title: 'Marriage Stage Design',
        price: 1200,
        short: 'Full stage and chair setup for ceremonies',
        images: ['/photos/marriage_chair.jpg','/photos/stage_design_sample.jpg'],
        eventTypes: ['wedding']
      },
      {
        title: 'Anniversary Romantic Styling',
        price: 350,
        short: 'Intimate anniversary setup with lighting and florals',
        images: ['/photos/anniversary_decoration.jpg'],
        eventTypes: ['anniversary']
      },
      {
        title: 'Surprise Event Full Setup',
        price: 800,
        short: 'Complete surprise party execution and decor',
        images: ['/photos/surprise_event.jpg'],
        eventTypes: ['surprise','party']
      },
      {
        title: 'Stage Production Pack',
        price: 1800,
        short: 'Large stage design for concerts or festivals',
        images: ['/photos/stage_sample_2.jpg','/photos/stage_sample_design_3.jpg'],
        eventTypes: ['concert','festival']
      }
    ]);
    return res.json({ seeded: true });
  }
  res.json({ seeded: false, count });
});

// Fix images route: convert any package images ending with .jpg to .svg counterpart
app.get('/__fix-images', async (req, res) => {
  try {
    const Package = require('./models/Package');
    const packages = await Package.find();
    const ops = packages.map(p => {
      const updated = p.images.map(img => img.replace('.jpg', '.svg'));
      p.images = updated;
      return p.save();
    });
    await Promise.all(ops);
    res.json({ ok: true, updated: packages.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed' });
  }
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
