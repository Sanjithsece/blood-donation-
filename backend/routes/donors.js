const express = require('express');
const router = express.Router();
const Donor = require('../models/Donor');
const { protect } = require('../middleware/auth');

// GET /api/donors/nearby?lat=&lng=&bloodGroup=&radius=
router.get('/nearby', async (req, res) => {
  try {
    const { lat, lng, bloodGroup, radius = 10 } = req.query;
    if (!lat || !lng) return res.status(400).json({ message: 'lat and lng required' });

    const radiusInMeters = parseFloat(radius) * 1000;

    const query = {
      isAvailable: true,
      location: {
        $near: {
          $geometry: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
          $maxDistance: radiusInMeters
        }
      }
    };

    if (bloodGroup) query.bloodGroup = bloodGroup;

    const donors = await Donor.find(query)
      .select('name bloodGroup location phone isAvailable donationCount lastDonated')
      .limit(50);

    res.json(donors);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/donors/compatible?bloodGroup= — returns compatible blood groups
router.get('/compatible', async (req, res) => {
  try {
    const { bloodGroup, lat, lng, radius = 25 } = req.query;

    const compatibility = {
      'A+':  ['A+', 'A-', 'O+', 'O-'],
      'A-':  ['A-', 'O-'],
      'B+':  ['B+', 'B-', 'O+', 'O-'],
      'B-':  ['B-', 'O-'],
      'AB+': ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
      'AB-': ['A-', 'B-', 'AB-', 'O-'],
      'O+':  ['O+', 'O-'],
      'O-':  ['O-']
    };

    const compatibleGroups = compatibility[bloodGroup] || [];
    const radiusInMeters = parseFloat(radius) * 1000;

    const donors = await Donor.find({
      isAvailable: true,
      bloodGroup: { $in: compatibleGroups },
      location: {
        $near: {
          $geometry: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
          $maxDistance: radiusInMeters
        }
      }
    })
    .select('name bloodGroup location phone donationCount')
    .limit(100);

    res.json({ donors, compatibleGroups });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/donors/profile — get own profile
router.get('/profile', protect, async (req, res) => {
  try {
    const donor = await Donor.findById(req.user._id).select('-password');
    res.json(donor);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/donors/profile — update profile
router.put('/profile', protect, async (req, res) => {
  try {
    const { name, phone, isAvailable, notifications, lat, lng, address } = req.body;
    const donor = await Donor.findById(req.user._id);
    if (!donor) return res.status(404).json({ message: 'Donor not found' });

    if (name) donor.name = name;
    if (phone) donor.phone = phone;
    if (isAvailable !== undefined) donor.isAvailable = isAvailable;
    if (notifications !== undefined) donor.notifications = notifications;
    if (lat && lng) {
      donor.location.coordinates = [parseFloat(lng), parseFloat(lat)];
      if (address) donor.location.address = address;
    }

    await donor.save();
    res.json({ message: 'Profile updated', donor });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/donors/stats — blood group distribution
router.get('/stats', async (req, res) => {
  try {
    const stats = await Donor.aggregate([
      { $group: { _id: '$bloodGroup', count: { $sum: 1 }, available: { $sum: { $cond: ['$isAvailable', 1, 0] } } } },
      { $sort: { count: -1 } }
    ]);
    const total = await Donor.countDocuments();
    res.json({ stats, total });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
