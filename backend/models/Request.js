const mongoose = require('mongoose');

const requestSchema = new mongoose.Schema({
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
  hospitalName: { type: String, required: true },
  patientName: { type: String, required: true },
  bloodGroup: {
    type: String,
    required: true,
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
  },
  units: { type: Number, required: true, min: 1 },
  urgency: {
    type: String,
    enum: ['critical', 'urgent', 'normal'],
    default: 'normal'
  },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: true },
    address: { type: String }
  },
  status: {
    type: String,
    enum: ['open', 'fulfilled', 'cancelled'],
    default: 'open'
  },
  respondedDonors: [{
    donor: { type: mongoose.Schema.Types.ObjectId, ref: 'Donor' },
    respondedAt: { type: Date, default: Date.now },
    status: { type: String, enum: ['pending', 'confirmed', 'rejected'], default: 'pending' }
  }],
  neededBy: { type: Date },
  notes: { type: String },
  alertsSent: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

requestSchema.index({ location: '2dsphere' });
requestSchema.index({ bloodGroup: 1, status: 1 });
requestSchema.index({ urgency: 1, status: 1 });

module.exports = mongoose.model('Request', requestSchema);
