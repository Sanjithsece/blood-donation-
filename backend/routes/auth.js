const express = require('express');
const router = express.Router();
const Donor = require('../models/Donor');
const Hospital = require('../models/Hospital');
const { generateToken } = require('../middleware/auth');

// POST /api/auth/register/donor
router.post('/register/donor', async (req, res) => {
  try {
    const { name, email, password, phone, bloodGroup, lat, lng, address } = req.body;

    const exists = await Donor.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email already registered' });

    const donor = await Donor.create({
      name, email, password, phone, bloodGroup,
      location: {
        type: 'Point',
        coordinates: [parseFloat(lng), parseFloat(lat)],
        address
      }
    });

    res.status(201).json({
      _id: donor._id, name: donor.name, email: donor.email,
      bloodGroup: donor.bloodGroup, role: 'donor',
      token: generateToken(donor._id)
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/register/hospital
router.post('/register/hospital', async (req, res) => {
  try {
    const { name, email, password, phone, address, lat, lng, registrationNumber, bloodBank } = req.body;

    const exists = await Hospital.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email already registered' });

    const hospital = await Hospital.create({
      name, email, password, phone, address,
      registrationNumber, bloodBank,
      location: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] }
    });

    res.status(201).json({
      _id: hospital._id, name: hospital.name, email: hospital.email,
      role: 'hospital', token: generateToken(hospital._id)
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password, role } = req.body;
    let user;

    if (role === 'hospital') {
      user = await Hospital.findOne({ email });
    } else {
      user = await Donor.findOne({ email });
    }

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.json({
      _id: user._id, name: user.name, email: user.email,
      role: user.role, bloodGroup: user.bloodGroup || null,
      token: generateToken(user._id)
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
