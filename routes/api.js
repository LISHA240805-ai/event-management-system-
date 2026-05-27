const express = require('express');
const router = express.Router();
const Package = require('../models/Package');
const Order = require('../models/Order');
const ContactRequest = require('../models/ContactRequest');
const nodemailer = require('nodemailer');

// GET /api/packages
// Supports optional query param `eventTypes` as comma-separated values to filter packages.
router.get('/packages', async (req, res) => {
  try {
    const { eventTypes } = req.query;
    const q = {};
    if (eventTypes) {
      const arr = String(eventTypes).split(',').map(s => s.trim()).filter(Boolean);
      if (arr.length) q.eventTypes = { $in: arr };
    }
    const items = await Package.find(q).limit(200).sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch packages' });
  }
});

// GET single package
router.get('/packages/:id', async (req, res) => {
  const item = await Package.findById(req.params.id);
  if (!item) return res.status(404).json({ error: 'Not found' });
  res.json(item);
});

// POST /api/contact -> store request in Mongo + send email using nodemailer
router.post('/contact', async (req, res) => {
  const { name, email, message, source } = req.body;
  if (!name || !email || !message) return res.status(400).json({ error: 'Missing fields' });
  try {
    // 1) Save to MongoDB so you can track all enquiries
    const saved = await ContactRequest.create({
      name,
      email,
      message,
      source: source === 'custom' ? 'custom' : 'contact'
    });

    // 2) Optionally send an email notification
    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: process.env.SMTP_PORT || 587,
        secure: false,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS
        }
      });
      await transporter.sendMail({
        from: process.env.FROM_EMAIL || process.env.SMTP_USER,
        to: process.env.FROM_EMAIL || process.env.SMTP_USER,
        subject: `Contact from ${name}`,
        text: `From: ${name} <${email}>\nSource: ${saved.source}\n\n${message}`
      });
    }

    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Email / save failed' });
  }
});

// POST /api/order -> create a basic order (no payment integration)
router.post('/order', async (req, res) => {
  const { packageId, name, email, phone, address, eventTypes, eventDate, eventTime, notes } = req.body;
  if (!packageId || !name || !email) return res.status(400).json({ error: 'Missing fields' });
  try {
    const pkg = await Package.findById(packageId);
    // normalize eventTypes: accept array or comma-separated string
    let types = [];
    if (Array.isArray(eventTypes)) types = eventTypes;
    else if (typeof eventTypes === 'string' && eventTypes.trim()) types = eventTypes.split(',').map(s => s.trim()).filter(Boolean);

    const userId = req.user ? req.user._id : undefined;
    const order = new Order({
      packageId,
      userId,
      name,
      email,
      phone,
      address,
      eventTypes: types,
      eventDate: eventDate ? new Date(eventDate) : undefined,
      eventTime,
      notes,
      total: pkg ? pkg.price : 0
    });

    await order.save();
    res.json({ ok: true, orderId: order._id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Order failed' });
  }
});

module.exports = router;
