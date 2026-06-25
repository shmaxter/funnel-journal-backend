require('dotenv').config();

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const authRoutes = require('./routes/auth');
const objectiveRoutes = require('./routes/objectives');
const questRoutes = require('./routes/quests');
const aiRoutes = require('./routes/ai');

const app = express();
const port = process.env.PORT || 5001;

const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map(origin => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, cb) {
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
    return cb(new Error(`Origin not allowed: ${origin}`));
  },
  credentials: true,
}));
app.use(express.json({ limit: '1mb' }));

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'funnel-journal-backend', time: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/objectives', objectiveRoutes);
app.use('/api/quests', questRoutes);
app.use('/api/ai', aiRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({
    error: err.publicMessage || 'Server error',
  });
});

async function start() {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    throw new Error('MONGODB_URI is required');
  }

  await mongoose.connect(mongoUri);
  app.listen(port, () => {
    console.log(`Journal API listening on ${port}`);
  });
}

start().catch(error => {
  console.error(error);
  process.exit(1);
});
