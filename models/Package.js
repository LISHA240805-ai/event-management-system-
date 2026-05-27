const mongoose = require('mongoose');

const PackageSchema = new mongoose.Schema({
  title: { type: String, required: true },
  short: String,
  description: String,
  price: { type: Number, default: 0 },
  images: [String],
  eventTypes: [String],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Package', PackageSchema);
