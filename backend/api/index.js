const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });

const app = express();

// Connect to MongoDB
const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/petresq';
mongoose.connect(mongoUri)
  .then(() => console.log('MongoDB connected to', mongoUri))
  .catch(err => console.error('MongoDB connection error:', err));

// Middleware
// Production CORS configuration
const allowedOrigins = [
  'http://localhost:5173',
  process.env.FRONTEND_URL // Will be injected in Vercel environment variables
];
app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  }
}));
app.use(express.json());

// Routes
app.use('/api/auth', require('../routes/authRoutes'));
app.use('/api/reports', require('../routes/reportRoutes'));
app.use('/api/volunteers', require('../routes/volunteerRoutes'));
app.use('/api/dispatch', require('../routes/dispatchRoutes'));
app.use('/api/admin', require('../routes/adminRoutes'));

// Basic health check route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'Serverless backend is running'
  });
});

// Global Error Handler (Production Safe)
app.use((err, req, res, next) => {
  console.error('Unhandled Error:', err.message);
  res.status(err.status || 500).json({
    message: 'An unexpected error occurred.',
    // Only send stack trace if NOT in production
    error: process.env.NODE_ENV === 'production' ? {} : err.stack
  });
});

// For local development, start the server
if (process.env.NODE_ENV !== 'production') {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

// Export the app for Vercel serverless functions
module.exports = app;
