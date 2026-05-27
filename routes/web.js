const express = require('express');
const router = express.Router();
const path = require('path');

router.get('/', (req, res) => res.sendFile(path.join(__dirname, '..', 'public', 'index.html')));
// Packages listing (uses Tailwind-based eventpackages.html)
router.get('/packages', (req, res) => res.sendFile(path.join(__dirname, '..', 'public', 'eventpackages.html')));
router.get('/package', (req, res) => res.sendFile(path.join(__dirname, '..', 'public', 'package.html')));
router.get('/about', (req, res) => res.sendFile(path.join(__dirname, '..', 'public', 'about.html')));
router.get('/signup', (req, res) => res.sendFile(path.join(__dirname, '..', 'public', 'signup.html')));
router.get('/login', (req, res) => res.sendFile(path.join(__dirname, '..', 'public', 'login.html')));
router.get('/custom', (req, res) => res.sendFile(path.join(__dirname, '..', 'public', 'custom.html')));
router.get('/checkout', (req, res) => res.sendFile(path.join(__dirname, '..', 'public', 'checkout.html')));

module.exports = router;
