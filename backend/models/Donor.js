const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const donorSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  phone: { type: String, required: true },
  bloodGroup: {
    type: String,
    required: true,
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true
    },
    address: { type: String }
  },
  isAvailable: { type: Boolean, default: true },
  lastDonated: { type: Date, default: null },
  donationCount: { type: Number, default: 0 },
  notifications: { type: Boolean, default: true },
  role: { type: String, default: 'donor' },
  createdAt: { type: Date, default: Date.now }
});

// Geo-spatial index for location-based queries
donorSchema.index({ location: '2dsphere' });
donorSchema.index({ bloodGroup: 1 });

// Hash password before save
donorSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

donorSchema.methods.matchPassword = async function (entered) {
  return await bcrypt.compare(entered, this.password);
};

module.exports = mongoose.model('Donor', donorSchema);
