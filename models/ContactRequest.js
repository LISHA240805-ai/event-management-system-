const mongoose = require('mongoose');

const ContactRequestSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  message: { type: String, required: true },
  source: { type: String, enum: ['contact', 'custom'], default: 'contact' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('ContactRequest', ContactRequestSchema);
