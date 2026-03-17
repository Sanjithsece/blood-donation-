const express = require('express');
const router = express.Router();
const Request = require('../models/Request');
const Donor = require('../models/Donor');
const { protect, hospitalOnly } = require('../middleware/auth');

// POST /api/requests — create blood request + broadcast alerts
router.post('/', protect, hospitalOnly, async (req, res) => {
  try {
    const { patientName, bloodGroup, units, urgency, neededBy, notes, lat, lng, address } = req.body;

    const request = await Request.create({
      hospital: req.user._id,
      hospitalName: req.user.name,
      patientName, bloodGroup, units, urgency, neededBy, notes,
      location: {
        type: 'Point',
        coordinates: [parseFloat(lng), parseFloat(lat)],
        address
      }
    });

    // ── Emergency Alert Broadcasting ──
    // Find nearby compatible donors within radius based on urgency
    const radiusMap = { critical: 50, urgent: 25, normal: 10 };
    const radius = radiusMap[urgency] * 1000;

    const compatibilityMap = {
      'A+':  ['A+', 'A-', 'O+', 'O-'],
      'A-':  ['A-', 'O-'],
      'B+':  ['B+', 'B-', 'O+', 'O-'],
      'B-':  ['B-', 'O-'],
      'AB+': ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
      'AB-': ['A-', 'B-', 'AB-', 'O-'],
      'O+':  ['O+', 'O-'],
      'O-':  ['O-']
    };

    const compatibleGroups = compatibilityMap[bloodGroup] || [bloodGroup];

    const nearbyDonors = await Donor.find({
      isAvailable: true,
      notifications: true,
      bloodGroup: { $in: compatibleGroups },
      location: {
        $near: {
          $geometry: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
          $maxDistance: radius
        }
      }
    }).select('name email phone bloodGroup').limit(200);

    // Update alert count
    await Request.findByIdAndUpdate(request._id, { alertsSent: nearbyDonors.length });

    res.status(201).json({
      request,
      alertsSent: nearbyDonors.length,
      notifiedDonors: nearbyDonors.map(d => ({
        name: d.name, bloodGroup: d.bloodGroup, phone: d.phone
      }))
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/requests — get all open requests (public, with filters)
router.get('/', async (req, res) => {
  try {
    const { status = 'open', bloodGroup, urgency, lat, lng, radius = 50 } = req.query;

    let query = { status };
    if (bloodGroup) query.bloodGroup = bloodGroup;
    if (urgency) query.urgency = urgency;

    let requests;

    if (lat && lng) {
      requests = await Request.find({
        ...query,
        location: {
          $near: {
            $geometry: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
            $maxDistance: parseFloat(radius) * 1000
          }
        }
      }).populate('hospital', 'name phone address').sort({ urgency: 1, createdAt: -1 }).limit(100);
    } else {
      requests = await Request.find(query)
        .populate('hospital', 'name phone address')
        .sort({ urgency: 1, createdAt: -1 })
        .limit(100);
    }

    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/requests/hospital — get hospital's own requests
router.get('/hospital', protect, hospitalOnly, async (req, res) => {
  try {
    const requests = await Request.find({ hospital: req.user._id })
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/requests/:id
router.get('/:id', async (req, res) => {
  try {
    const request = await Request.findById(req.params.id)
      .populate('hospital', 'name phone address location')
      .populate('respondedDonors.donor', 'name bloodGroup phone');
    if (!request) return res.status(404).json({ message: 'Request not found' });
    res.json(request);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/requests/:id/respond — donor responds to request
router.post('/:id/respond', protect, async (req, res) => {
  try {
    const request = await Request.findById(req.params.id);
    if (!request) return res.status(404).json({ message: 'Request not found' });
    if (request.status !== 'open') return res.status(400).json({ message: 'Request is no longer open' });

    const alreadyResponded = request.respondedDonors.find(
      r => r.donor.toString() === req.user._id.toString()
    );
    if (alreadyResponded) return res.status(400).json({ message: 'Already responded' });

    request.respondedDonors.push({ donor: req.user._id });
    await request.save();

    res.json({ message: 'Response recorded successfully', request });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/requests/:id/status — hospital updates request status
router.put('/:id/status', protect, hospitalOnly, async (req, res) => {
  try {
    const { status } = req.body;
    const request = await Request.findOneAndUpdate(
      { _id: req.params.id, hospital: req.user._id },
      { status },
      { new: true }
    );
    if (!request) return res.status(404).json({ message: 'Request not found' });
    res.json(request);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/requests/stats/overview
router.get('/stats/overview', async (req, res) => {
  try {
    const total   = await Request.countDocuments();
    const open    = await Request.countDocuments({ status: 'open' });
    const fulfilled = await Request.countDocuments({ status: 'fulfilled' });
    const critical  = await Request.countDocuments({ status: 'open', urgency: 'critical' });
    const byBlood = await Request.aggregate([
      { $match: { status: 'open' } },
      { $group: { _id: '$bloodGroup', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    res.json({ total, open, fulfilled, critical, byBlood });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
