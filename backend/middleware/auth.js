const jwt = require('jsonwebtoken');
const Donor = require('../models/Donor');
const Hospital = require('../models/Hospital');

const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Try donor first, then hospital
      let user = await Donor.findById(decoded.id).select('-password');
      if (!user) user = await Hospital.findById(decoded.id).select('-password');

      if (!user) return res.status(401).json({ message: 'User not found' });

      req.user = user;
      next();
    } catch (err) {
      return res.status(401).json({ message: 'Token invalid' });
    }
  } else {
    return res.status(401).json({ message: 'No token provided' });
  }
};

const hospitalOnly = (req, res, next) => {
  if (req.user && req.user.role === 'hospital') return next();
  return res.status(403).json({ message: 'Hospital access only' });
};

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

module.exports = { protect, hospitalOnly, generateToken };
