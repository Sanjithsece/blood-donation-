const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();

// ── Middleware ──
app.use(cors());
app.use(express.json());

// ── DB Connection ──
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => { console.error('❌ MongoDB error:', err.message); process.exit(1); });

// ── Routes ──
app.use('/api/auth',     require('./routes/auth'));
app.use('/api/donors',   require('./routes/donors'));
app.use('/api/requests', require('./routes/requests'));

// ── Health Check ──
app.get('/', (req, res) => {
  res.json({ status: 'Blood Donation Platform API running 🩸', version: '1.0.0' });
});

// ── Error Handler ──
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Server error', error: err.message });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🩸 Blood Donation Platform API`);
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`📦 MongoDB: ${process.env.MONGO_URI}\n`);
});
